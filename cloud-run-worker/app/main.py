from __future__ import annotations

import logging
import time
import traceback
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

logger = logging.getLogger(__name__)

from fastapi import BackgroundTasks, FastAPI, Header, HTTPException
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from pydantic import BaseModel, Field

from .cloud_tasks import enqueue_document_job
from .config import Settings, get_settings
from .marker_adapter import (
    _try_digital_pdf_extract,
    cleanup_paths,
    rewrite_image_links_to_assets,
    run_marker,
    write_temp_input,
)
from .nougat_adapter import run_nougat
from .readable_md import markdown_to_readable_markdown
from .supabase_io import (
    bill_nougat,
    download_storage_bytes,
    get_job,
    get_supabase,
    update_job,
    upload_bytes,
    upload_json,
    upload_text,
)

# Centralized defaults — keep in sync with app_config DB table
DEFAULT_CHAT_MODEL = 'gpt-4o-mini'
DEFAULT_TRANSLATE_MODEL = 'deepseek/deepseek-chat-v3'
DEFAULT_IMAGE_MODEL = 'fal-ai/flux-dev'
DEFAULT_ANALYSIS_MODEL = 'deepseek/deepseek-chat-v3'
DEFAULT_ANALYSIS_MODEL_UNCENSORED = 'nousresearch/hermes-3-llama-3.1-405b'
DEFAULT_TTS_MODEL = 'tts-1'

app = FastAPI(title='Marker Readable Markdown Worker', version='0.2.0-cloud-tasks')


class TTSRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5000)
    persona_id: str | None = Field(default=None)

class ConvertRequest(BaseModel):
    book_id: int
    user_id: str
    mode: str = Field(pattern='^(translate|audiobook|picturebook)$')
    prompt: str | None = Field(default=None)
    persona_id: str | None = Field(default=None)
    # Translation options
    translate_model: str | None = Field(default=None)  # OpenRouter model ID
    # Audiobook options
    tts_model: str | None = Field(default=None)  # tts-1 or tts-1-hd
    tts_voice: str | None = Field(default=None)  # alloy, echo, fable, onyx, nova, shimmer
    # Picturebook options
    preset: str | None = Field(default='literary')
    content_filter: str | None = Field(default='moderate')
    image_model: str | None = Field(default=None)
    images_per_1000_words: float | None = Field(default=3.0)

class ProcessRequest(BaseModel):
    job_id: str = Field(min_length=1)


class SweepRequest(BaseModel):
    limit: int = Field(default=1, ge=1, le=10)


class PermanentJobError(RuntimeError):
    """The input/job is invalid and should not be retried by Cloud Tasks."""


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def assert_worker_secret(x_worker_secret: str | None) -> None:
    settings = get_settings()
    if not x_worker_secret or x_worker_secret != settings.worker_secret:
        raise HTTPException(status_code=401, detail='Invalid worker secret')


def _parse_int_header(value: str | None, default: int = 0) -> int:
    if value is None or value == '':
        return default
    try:
        return int(value)
    except ValueError:
        return default


def assert_cloud_tasks_oidc(
    settings: Settings,
    authorization: str | None,
    x_worker_secret: str | None = None,
) -> dict[str, Any]:
    """Verify that /process-task was called by Cloud Tasks.

    In production, Cloud Tasks sends a Google-signed OIDC ID token. For local
    development only, ALLOW_PROCESS_TASK_WITH_WORKER_SECRET=true permits the
    legacy X-Worker-Secret path.
    """
    if settings.allow_process_task_with_worker_secret and x_worker_secret == settings.worker_secret:
        return {'auth': 'worker_secret_dev_bypass'}

    if not authorization or not authorization.lower().startswith('bearer '):
        raise HTTPException(status_code=401, detail='Missing Cloud Tasks OIDC bearer token')

    token = authorization.split(' ', 1)[1].strip()
    try:
        claims = id_token.verify_oauth2_token(
            token,
            google_requests.Request(),
            audience=settings.process_task_audience(),
        )
    except Exception as exc:
        raise HTTPException(status_code=401, detail=f'Invalid Cloud Tasks OIDC token: {exc}') from exc

    expected_email = settings.cloud_tasks_invoker_service_account
    token_email = claims.get('email')
    if expected_email and token_email != expected_email:
        raise HTTPException(
            status_code=403,
            detail=f'Unexpected Cloud Tasks service account: {token_email}',
        )

    return claims


@app.get('/healthz')
def healthz() -> dict[str, str]:
    return {'ok': 'true'}


VOICE_MAP = {
    'sensei': 'onyx',
    'buddy': 'nova',
    'rival': 'echo',
    'professor': 'fable',
    'coach': 'alloy',
    'librarian': 'shimmer',
    'tsundere': 'nova',
    'custom': 'nova',
}


@app.post('/tts')
async def tts(payload: TTSRequest, x_worker_secret: str | None = Header(default=None)):
    """Text-to-speech via OpenAI TTS API. Returns MP3 audio."""
    assert_worker_secret(x_worker_secret)
    settings = get_settings()
    if not settings.openai_api_key:
        raise HTTPException(status_code=501, detail='OPENAI_API_KEY not configured')

    import re
    clean = payload.text
    clean = re.sub(r'\$\$[\s\S]*?\$\$', ' math expression ', clean)
    clean = re.sub(r'\$[^$]+\$', ' math ', clean)
    clean = re.sub(r'```[\s\S]*?```', ' code block ', clean)
    clean = re.sub(r'[#*_~`>|]', '', clean)
    clean = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', clean)
    clean = re.sub(r'\n{2,}', '. ', clean)
    clean = re.sub(r'\n', ' ', clean)
    clean = clean.strip()[:4096]

    voice = VOICE_MAP.get(payload.persona_id or '', 'nova')

    import httpx
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(
            'https://api.openai.com/v1/audio/speech',
            headers={'Authorization': f'Bearer {settings.openai_api_key}'},
            json={'model': 'tts-1', 'input': clean, 'voice': voice, 'response_format': 'mp3'},
        )
    if resp.status_code != 200:
        raise HTTPException(status_code=502, detail=f'OpenAI TTS error: {resp.status_code}')

    from fastapi.responses import Response
    return Response(content=resp.content, media_type='audio/mpeg')


@app.post('/convert', status_code=202)
async def convert_book(
    payload: ConvertRequest,
    background_tasks: BackgroundTasks,
    x_worker_secret: str | None = Header(default=None),
):
    """Start a book conversion job (translate or audiobook). Returns job_id for polling."""
    assert_worker_secret(x_worker_secret)
    import uuid
    job_id = str(uuid.uuid4())[:8]
    # Store job state in Supabase (persists across restarts)
    sb = get_supabase(get_settings())
    sb.table('convert_jobs').insert({
        'id': job_id, 'user_id': payload.user_id, 'book_id': payload.book_id,
        'mode': payload.mode, 'status': 'queued', 'progress': 0, 'total': 0,
    }).execute()
    background_tasks.add_task(_run_convert, job_id, payload)
    return {'job_id': job_id}


@app.get('/convert/status/{job_id}')
def convert_status(job_id: str, x_worker_secret: str | None = Header(default=None)):
    assert_worker_secret(x_worker_secret)
    sb = get_supabase(get_settings())
    result = sb.table('convert_jobs').select('status, progress, total, result, error').eq('id', job_id).single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail='Job not found')
    return result.data


def _update_job(job_id: str, **kwargs):
    """Update convert job state in Supabase."""
    sb = get_supabase(get_settings())
    sb.table('convert_jobs').update({**kwargs, 'updated_at': now_iso()}).eq('id', job_id).execute()


async def _run_convert(job_id: str, payload: ConvertRequest):
    import re, httpx
    settings = get_settings()
    _update_job(job_id, status='running')

    try:
        sb = get_supabase(get_settings())
        # Download book content
        book_resp = sb.table('books').select('*').eq('id', payload.book_id).single().execute()
        book = book_resp.data
        if not book:
            _update_job(job_id, status='error', error='Book not found'); return

        storage = sb.storage.from_('books')
        file_bytes = storage.download(book['file_path'])
        full_text = file_bytes.decode('utf-8') if isinstance(file_bytes, bytes) else file_bytes

        char_page_len = book.get('char_page_length', 420)
        total_pages = max(1, -(-len(full_text) // char_page_len))  # ceil div
        _update_job(job_id, total=total_pages)

        if payload.mode == 'translate':
            prompt = payload.prompt or 'translate to English'
            translate_model = payload.translate_model or DEFAULT_CHAT_MODEL

            # Route through OpenRouter if it's not a bare OpenAI model name
            import os
            openrouter_key = os.environ.get('OPENROUTER_API_KEY')
            use_openrouter = openrouter_key and '/' in translate_model
            api_url = 'https://openrouter.ai/api/v1/chat/completions' if use_openrouter else 'https://api.openai.com/v1/chat/completions'
            api_key = openrouter_key if use_openrouter else settings.openai_api_key
            headers = {'Authorization': f'Bearer {api_key}', 'Content-Type': 'application/json'}
            if use_openrouter:
                headers['HTTP-Referer'] = 'https://aireadalong.com'
                headers['X-Title'] = 'AIReadAlong Translation'

            pages = []
            total_input_tokens = 0
            total_output_tokens = 0
            async with httpx.AsyncClient(timeout=60) as client:
                for p in range(total_pages):
                    page_text = full_text[p * char_page_len:(p + 1) * char_page_len]
                    if not page_text.strip():
                        pages.append('')
                        _update_job(job_id, progress=p + 1)
                        continue
                    try:
                        resp = await client.post(
                            api_url,
                            headers=headers,
                            json={'model': translate_model, 'max_tokens': 1200, 'messages': [
                                {'role': 'system', 'content': f'{prompt}. Preserve formatting and LaTeX. Return only the result.'},
                                {'role': 'user', 'content': page_text},
                            ]},
                        )
                        data = resp.json()
                        if resp.status_code != 200:
                            logger.error(f'Translation API error page {p}: {resp.status_code} {resp.text[:200]}')
                            pages.append(page_text)
                        else:
                            translated_text = data.get('choices', [{}])[0].get('message', {}).get('content', '')
                            pages.append(translated_text if translated_text.strip() else page_text)
                            usage = data.get('usage', {})
                            total_input_tokens += usage.get('prompt_tokens', 0)
                            total_output_tokens += usage.get('completion_tokens', 0)
                    except Exception as e:
                        logger.error(f'Translation exception page {p}: {e}')
                        pages.append(page_text)
                    _update_job(job_id, progress=p + 1)

            translated = ''.join(pages)
            new_path = f"{payload.user_id}/{int(time.time())}_translated.md"
            storage.upload(new_path, translated.encode('utf-8'), {'content-type': 'text/markdown'})

            # Log usage to api_usage for billing
            if total_input_tokens or total_output_tokens:
                # Estimate base cost from token counts (rough per-model rates)
                base_cost = (total_input_tokens / 1_000_000) * 0.15 + (total_output_tokens / 1_000_000) * 0.60
                sb.table('api_usage').insert({
                    'user_id': payload.user_id,
                    'api_provider': 'openrouter' if use_openrouter else 'openai',
                    'model': translate_model,
                    'endpoint_type': 'chat',
                    'request_type': 'book_translation',
                    'input_tokens': total_input_tokens,
                    'output_tokens': total_output_tokens,
                    'base_cost': base_cost,
                    'markup_multiplier': 2.0,
                    'book_id': payload.book_id,
                    'request_metadata': {'prompt': prompt[:100], 'pages': total_pages},
                }).execute()

            new_total_pages = max(1, -(-len(translated) // char_page_len))
            new_book = sb.table('books').insert({
                'user_id': payload.user_id,
                'file_path': new_path,
                'title': f"{book['title']} (Translation: {prompt[:30]})",
                'content_type': book.get('content_type', 'fiction'),
                'char_page_length': char_page_len,
                'total_pages': new_total_pages,
                'summary': f"Translated/transformed version of \"{book['title']}\". Prompt: \"{prompt}\"",
                'source_url': f"/books/{payload.book_id}",
            }).execute()
            new_book_id = new_book.data[0]['id'] if new_book.data else None

            _update_job(job_id, result={'book_id': new_book_id}, status='done')
            

        elif payload.mode == 'audiobook':
            voice = payload.tts_voice or VOICE_MAP.get(payload.persona_id or '', 'nova')
            tts_model = payload.tts_model or 'tts-1'
            audio_chunks = []
            total_chars = 0
            async with httpx.AsyncClient(timeout=30) as client:
                for p in range(total_pages):
                    page_text = full_text[p * char_page_len:(p + 1) * char_page_len]
                    if not page_text.strip():
                        _update_job(job_id, progress=p + 1)
                        continue
                    clean = page_text
                    clean = re.sub(r'\$\$[\s\S]*?\$\$', ' math expression ', clean)
                    clean = re.sub(r'\$[^$]+\$', ' math ', clean)
                    clean = re.sub(r'[#*_~`>|]', '', clean)
                    clean = re.sub(r'\n{2,}', '. ', clean)
                    clean = re.sub(r'\n', ' ', clean).strip()[:4096]
                    try:
                        resp = await client.post(
                            'https://api.openai.com/v1/audio/speech',
                            headers={'Authorization': f'Bearer {settings.openai_api_key}'},
                            json={'model': tts_model, 'input': clean, 'voice': voice, 'response_format': 'mp3'},
                        )
                        if resp.status_code == 200:
                            audio_chunks.append(resp.content)
                            total_chars += len(clean)
                    except Exception:
                        pass
                    _update_job(job_id, progress=p + 1)

            if not audio_chunks:
                _update_job(job_id, status='error', error='No audio generated'); return

            combined = b''.join(audio_chunks)
            slug = re.sub(r'[^a-z0-9]', '_', book['title'].lower())[:40]
            audio_path = f"{payload.user_id}/{int(time.time())}_{slug}.mp3"
            storage.upload(audio_path, combined, {'content-type': 'audio/mpeg'})

            # Log TTS usage for billing
            # tts-1: $15/1M chars, tts-1-hd: $30/1M chars
            cost_per_char = 0.000030 if tts_model == 'tts-1-hd' else 0.000015
            base_cost = total_chars * cost_per_char
            sb.table('api_usage').insert({
                'user_id': payload.user_id,
                'api_provider': 'openai',
                'model': tts_model,
                'endpoint_type': 'audio',
                'request_type': 'audiobook_generation',
                'input_tokens': total_chars,  # chars, not tokens, but stored here for tracking
                'output_tokens': 0,
                'base_cost': base_cost,
                'markup_multiplier': 2.0,
                'book_id': payload.book_id,
                'request_metadata': {'voice': voice, 'pages': total_pages, 'chunks': len(audio_chunks), 'total_chars': total_chars},
            }).execute()

            signed = storage.create_signed_url(audio_path, 7200)
            download_url = signed.get('signedURL') or signed.get('signedUrl', '')

            # Create a library entry for the audiobook with a markdown page linking to the audio
            audio_md = f"# {book['title']} (Audiobook)\n\n"
            audio_md += f"**Voice:** {voice} &middot; **Model:** {tts_model} &middot; **Pages:** {total_pages}\n\n"
            audio_md += f"[Download MP3]({download_url})\n\n"
            audio_md += f"<audio controls src=\"storage://books/{audio_path}\" style=\"width:100%\"></audio>\n\n"
            audio_md += f"---\n\n*Generated from \"{book['title']}\"*\n"

            audio_md_path = f"{payload.user_id}/{int(time.time())}_{slug}_audiobook.md"
            storage.upload(audio_md_path, audio_md.encode('utf-8'), {'content-type': 'text/markdown'})

            new_book = sb.table('books').insert({
                'user_id': payload.user_id,
                'file_path': audio_md_path,
                'title': f"{book['title']} (Audiobook: {voice})",
                'content_type': 'audiobook',
                'char_page_length': char_page_len,
                'total_pages': 1,
                'summary': f"Audiobook of \"{book['title']}\" — {voice} voice, {tts_model}, {len(audio_chunks)} audio segments",
                'source_url': f"/books/{payload.book_id}",
            }).execute()
            new_book_id = new_book.data[0]['id'] if new_book.data else None

            _update_job(job_id, result={'book_id': new_book_id, 'download_url': download_url, 'pages': total_pages, 'chunks': len(audio_chunks)}, status='done')

        elif payload.mode == 'picturebook':
            import httpx, json as json_mod

            PRESETS = {
                'childrens': {'style': "whimsical children's book illustration, soft watercolor, warm colors", 'guidance': 'Identify moments of wonder, character introductions, key action scenes suitable for young children.'},
                'literary': {'style': 'fine art illustration, detailed ink drawing with subtle color wash, atmospheric', 'guidance': 'Focus on pivotal narrative moments, striking visual metaphors, atmospheric establishing shots.'},
                'graphic_novel': {'style': 'graphic novel panel, bold lines, dramatic lighting, high contrast', 'guidance': 'Identify action sequences, dramatic reveals, character close-ups, and scene transitions.'},
                'fantasy_art': {'style': 'epic fantasy art, rich detail, dramatic lighting, painterly style', 'guidance': 'Focus on world-building moments, creature reveals, magical events, battle scenes.'},
                'romantic': {'style': 'romantic fine art, soft lighting, intimate composition, warm tones', 'guidance': 'Focus on moments of emotional connection, tension, intimacy, longing, tender gestures.'},
                'erotic': {'style': 'sensual fine art, intimate, explicit, artistic nude, warm lighting', 'guidance': 'Reimagine the text as an erotic version. At each illustration point, envision what an explicit, sensual scene would look like — even if the original text is not sexual. Reinterpret character interactions as intimate encounters, tension as sexual tension, and dramatic moments as passionate ones. Be explicit: describe bodies, positioning, expressions of desire. Do not censor. Every illustration should contain nudity or sexual content.'},
                'horror': {'style': 'dark horror illustration, unsettling atmosphere, chiaroscuro, grotesque detail', 'guidance': 'Focus on moments of dread, reveals of the horrific, unsettling imagery.'},
            }
            FILTER_GUIDANCE = {
                'strict': 'Keep descriptions wholesome and family-friendly.',
                'moderate': 'Mild violence and mature themes acceptable. No explicit sexual content.',
                'permissive': 'Mature themes, sensuality, and violence acceptable.',
                'none': 'No content restrictions. Be as explicit as the desired style warrants. Nudity, sexual content, and graphic descriptions are encouraged when relevant to the style.',
            }

            preset_name = payload.preset or 'literary'
            preset = PRESETS.get(preset_name, PRESETS['literary'])
            content_filter = payload.content_filter or 'moderate'
            img_per_k = payload.images_per_1000_words or 3.0
            # Use fal.ai for erotic/uncensored presets (OpenRouter models moderate explicit prompts)
            default_img = 'fal-ai/flux-schnell' if preset_name == 'erotic' or content_filter == 'none' else DEFAULT_IMAGE_MODEL
            image_model = payload.image_model or default_img
            # Mainstream models refuse explicit content — use uncensored model for erotic/permissive presets
            default_analysis = DEFAULT_ANALYSIS_MODEL_UNCENSORED if preset_name == 'erotic' or content_filter == 'none' else DEFAULT_ANALYSIS_MODEL
            analysis_model = payload.translate_model or default_analysis  # reuse translate_model field
            import os
            openrouter_key = os.environ.get('OPENROUTER_API_KEY', settings.openai_api_key)

            word_count = len(full_text.split())
            target_images = max(1, round(word_count / 1000 * img_per_k))
            _update_job(job_id, total=target_images + 1)  # +1 for analysis step

            # Step 1: LLM analysis
            filter_text = FILTER_GUIDANCE.get(content_filter, FILTER_GUIDANCE['moderate'])
            analysis_prompt = f"""You are an expert visual storytelling analyst and creative illustrator. Read the text and identify exactly {target_images} points for illustrations. You may reimagine or creatively extend scenes to match the desired art style — the illustrations do not need to depict only what is literally written.

For each point return:
1. after_text: exact quoted snippet (10-40 words) from the text the image follows
2. scene_description: detailed visual description for image generation — can creatively extend or reinterpret the scene
3. caption: short caption
4. mood: emotional tone

IMPORTANT: You MUST respond with ONLY a valid JSON array. No markdown, no numbering, no explanation — just the raw JSON array.

Example of the EXACT format to use:
[{{"after_text":"quoted text here","scene_description":"visual description here","caption":"short caption","mood":"emotional tone"}}]

Guidelines: Space images evenly. Each scene_description self-contained. Include characters, setting, lighting. You MUST return exactly {target_images} points — never return zero.
{preset['guidance']}
{f'Additional instructions: {payload.prompt}' if payload.prompt else ''}
Content policy: {filter_text}"""

            use_or = '/' in analysis_model
            llm_url = 'https://openrouter.ai/api/v1/chat/completions' if use_or else 'https://api.openai.com/v1/chat/completions'
            llm_key = openrouter_key if use_or else settings.openai_api_key
            llm_headers = {'Authorization': f'Bearer {llm_key}', 'Content-Type': 'application/json'}
            if use_or:
                llm_headers['HTTP-Referer'] = 'https://aireadalong.com'
            llm_body: dict = {'model': analysis_model, 'max_tokens': 8192, 'temperature': 0.7,
                  'messages': [
                      {'role': 'system', 'content': analysis_prompt},
                      {'role': 'user', 'content': f'TEXT:\n---\n{full_text[:50000]}\n---\n\nReturn a JSON array of exactly {target_images} illustration points. Output ONLY the JSON array, nothing else.'},
                  ]}
            if not use_or:
                llm_body['response_format'] = {'type': 'json_object'}
            async with httpx.AsyncClient(timeout=120) as client:
                resp = await client.post(llm_url, headers=llm_headers, json=llm_body)
            analysis = resp.json()
            raw = analysis.get('choices', [{}])[0].get('message', {}).get('content', '[]')
            # Strip markdown code fences if present
            clean = raw.strip()
            import re as _re
            fence_match = _re.search(r'```(?:json)?\s*([\s\S]*?)```', clean)
            if fence_match: clean = fence_match.group(1).strip()
            if not clean.startswith('[') and not clean.startswith('{'):
                arr_start = clean.find('[')
                obj_start = clean.find('{')
                start = min(arr_start, obj_start) if arr_start >= 0 and obj_start >= 0 else max(arr_start, obj_start)
                if start >= 0: clean = clean[start:]
            try:
                moments = json_mod.loads(clean)
                if isinstance(moments, dict):
                    for k in ('images', 'moments', 'insertion_points', 'illustrations', 'points', 'results'):
                        if k in moments and isinstance(moments[k], list):
                            moments = moments[k]; break
                    else:
                        moments = [moments]
            except Exception as parse_err:
                # Try to recover truncated JSON arrays (common with max_tokens cutoff)
                # Find the last complete object in the array
                if clean.startswith('['):
                    last_brace = clean.rfind('}')
                    if last_brace > 0:
                        truncated = clean[:last_brace + 1] + ']'
                        try:
                            moments = json_mod.loads(truncated)
                            logger.info(f'Recovered {len(moments)} moments from truncated JSON')
                        except Exception:
                            logger.error(f'JSON parse failed (including truncation recovery): {parse_err}. Raw (first 500): {raw[:500]}')
                            moments = []
                    else:
                        logger.error(f'JSON parse failed: {parse_err}. Raw (first 500): {raw[:500]}')
                        moments = []
                else:
                    logger.error(f'JSON parse failed: {parse_err}. Raw (first 500): {raw[:500]}')
                    moments = []
            _update_job(job_id, progress=1)

            if not moments:
                logger.error(f'No moments parsed. Raw: {raw[:500]}. Clean: {clean[:500]}')
                _update_job(job_id, status='error', error=f'LLM analysis returned no illustration moments. Model: {analysis_model}. Raw response (first 200): {raw[:200]}'); return

            # Step 2: Generate images in parallel (4 concurrent)
            import asyncio, base64
            image_urls = {}
            completed_count = 0

            # fal.ai config for uncensored image generation
            FAL_MODELS = {
                'fal-ai/flux-dev':     {'endpoint': 'https://fal.run/fal-ai/flux/dev',     'safety': {'enable_safety_checker': False, 'safety_tolerance': 6}},
                'fal-ai/flux-schnell': {'endpoint': 'https://fal.run/fal-ai/flux/schnell', 'safety': {'enable_safety_checker': False}},
                'fal-ai/flux-pro':     {'endpoint': 'https://fal.run/fal-ai/flux-pro/v1.1','safety': {'safety_tolerance': 5}},
            }
            fal_key = os.environ.get('FAL_API_KEY', '')
            use_fal = image_model.startswith('fal-ai/')

            async def _gen_one_image(client, i, moment):
                nonlocal completed_count
                prompt_text = f"{moment.get('scene_description', '')}. Style: {preset['style']}"
                try:
                    if use_fal:
                        # fal.ai — uncensored, returns URL
                        fal_config = FAL_MODELS.get(image_model)
                        if not fal_config:
                            logger.warning(f'Unknown fal.ai model: {image_model}'); return
                        if not fal_key:
                            logger.warning('FAL_API_KEY not set'); return
                        img_resp = await client.post(
                            fal_config['endpoint'],
                            headers={'Authorization': f'Key {fal_key}', 'Content-Type': 'application/json'},
                            json={'prompt': prompt_text, 'image_size': 'square_hd', 'num_images': 1, 'output_format': 'png', **fal_config['safety']},
                            timeout=120,
                        )
                        if img_resp.status_code != 200:
                            logger.warning(f'fal.ai image gen failed for moment {i}: {img_resp.status_code} {img_resp.text[:200]}')
                            return
                        fal_data = img_resp.json()
                        fal_images = fal_data.get('images', [])
                        if not fal_images or not fal_images[0].get('url'):
                            logger.warning(f'No image URL from fal.ai for moment {i}'); return
                        # Download image from fal.ai URL
                        dl_resp = await client.get(fal_images[0]['url'], timeout=30)
                        if dl_resp.status_code != 200:
                            logger.warning(f'Failed to download fal.ai image for moment {i}'); return
                        img_bytes = dl_resp.content
                    else:
                        # OpenRouter
                        img_resp = await client.post(
                            'https://openrouter.ai/api/v1/chat/completions',
                            headers={
                                'Authorization': f'Bearer {openrouter_key}',
                                'Content-Type': 'application/json',
                                'HTTP-Referer': 'https://aireadalong.com',
                                'X-Title': 'AIReadAlong Picturebook',
                            },
                            json={'model': image_model, 'messages': [
                                {'role': 'user', 'content': f'Generate an image: {prompt_text}. Return only the image, no text.'}
                            ]},
                            timeout=120,
                        )
                        if img_resp.status_code != 200:
                            logger.warning(f'Image gen failed for moment {i}: {img_resp.status_code} {img_resp.text[:200]}')
                            return
                        img_data = img_resp.json()
                        images = img_data.get('choices', [{}])[0].get('message', {}).get('images', [])
                        if not images:
                            logger.warning(f'No images in response for moment {i}'); return
                        data_uri = images[0].get('image_url', {}).get('url', '') or images[0].get('url', '')
                        if not data_uri.startswith('data:image'):
                            logger.warning(f'Invalid image data for moment {i}'); return
                        img_bytes = base64.b64decode(data_uri.split(',', 1)[1])

                    img_path = f"{payload.user_id}/picturebook_{payload.book_id}_m{i}_{int(time.time())}.png"
                    img_bytes_val = img_bytes if isinstance(img_bytes, bytes) else bytes(img_bytes)
                    logger.info(f'Uploading moment {i}: {len(img_bytes_val)} bytes to page-images/{img_path}')
                    img_storage = sb.storage.from_('page-images')
                    upload_result = img_storage.upload(img_path, img_bytes_val, {'content-type': 'image/png'})
                    logger.info(f'Upload result for moment {i}: {upload_result}')
                    image_urls[i] = {'url': f'storage://page-images/{img_path}', 'caption': moment.get('caption', ''), 'after_text': moment.get('after_text', '')}
                except Exception as e:
                    logger.error(f'Image gen error for moment {i}: {type(e).__name__}: {e}')
                finally:
                    completed_count += 1
                    _update_job(job_id, progress=1 + completed_count)

            CONCURRENCY = 4
            semaphore = asyncio.Semaphore(CONCURRENCY)
            async def _gen_limited(client, i, moment):
                async with semaphore:
                    await _gen_one_image(client, i, moment)

            async with httpx.AsyncClient(timeout=180) as client:
                await asyncio.gather(*[_gen_limited(client, i, m) for i, m in enumerate(moments)])

            # Step 3: Assemble picturebook markdown
            pb_text = full_text
            # Insert images at identified positions (reverse order to preserve offsets)
            insertions = []
            for i, info in sorted(image_urls.items(), key=lambda x: x[0]):
                after = info['after_text']
                pos = pb_text.find(after)
                if pos < 0:
                    pos = pb_text.lower().find(after[:40].lower())
                if pos >= 0:
                    insert_pos = pos + len(after)
                    insertions.append((insert_pos, info))
            # Sort by position descending so inserts don't shift earlier positions
            for insert_pos, info in sorted(insertions, key=lambda x: x[0], reverse=True):
                img_md = f"\n\n![{info['caption']}]({info['url']})\n*{info['caption']}*\n\n"
                pb_text = pb_text[:insert_pos] + img_md + pb_text[insert_pos:]

            # If some images couldn't be placed, append at the end
            placed_indices = {i for i, info in image_urls.items() if pb_text.find(info['url']) >= 0}
            for i, info in image_urls.items():
                if i not in placed_indices:
                    pb_text += f"\n\n![{info['caption']}]({info['url']})\n*{info['caption']}*\n"

            # Step 4: Create new book
            new_path = f"{payload.user_id}/{int(time.time())}_picturebook.md"
            storage.upload(new_path, pb_text.encode('utf-8'), {'content-type': 'text/markdown'})

            new_title = f"{book['title']} (Picturebook — {preset_name})"
            new_book = sb.table('books').insert({
                'user_id': payload.user_id,
                'file_path': new_path,
                'title': new_title,
                'content_type': book.get('content_type', 'fiction'),
                'char_page_length': char_page_len,
                'total_pages': max(1, -(-len(pb_text) // char_page_len)),
                'summary': f'Illustrated picturebook version ({preset_name} preset, {len(image_urls)} images)',
                'source_url': f"/books/{payload.book_id}",
            }).execute()
            new_book_id = new_book.data[0]['id'] if new_book.data else None

            _update_job(job_id, result={'book_id': new_book_id, 'images': len(image_urls)}, status='done')

    except Exception as e:
        logger.exception('Convert job failed')
        _update_job(job_id, status='error', error=str(e))


@app.post('/enqueue', status_code=202)
def enqueue(
    payload: ProcessRequest,
    x_worker_secret: str | None = Header(default=None),
) -> dict[str, Any]:
    """Create the durable Cloud Task for a document job.

    This endpoint is called by the Supabase Edge Function. It is intentionally
    small and fast: it only validates the job, creates a Cloud Task, and records
    task metadata in Supabase.
    """
    assert_worker_secret(x_worker_secret)

    settings = get_settings()
    client = get_supabase(settings)
    job = get_job(client, payload.job_id)

    if job.get('status') == 'done':
        return {'accepted': False, 'already_done': True, 'job_id': payload.job_id}

    result = enqueue_document_job(settings, payload.job_id)

    update_job(
        client,
        payload.job_id,
        status='enqueued',
        error=None,
        task_name=result.task_name,
        task_queue=settings.cloud_tasks_queue,
        task_target_url=result.target_url,
        enqueued_at=now_iso(),
    )

    return {
        'accepted': True,
        'job_id': payload.job_id,
        'task_name': result.task_name,
        'already_exists': result.already_exists,
        'target_url': result.target_url,
    }


@app.post('/process-task')
def process_task(
    payload: ProcessRequest,
    authorization: str | None = Header(default=None),
    x_worker_secret: str | None = Header(default=None),
    x_cloudtasks_taskname: str | None = Header(default=None, alias='X-CloudTasks-TaskName'),
    x_cloudtasks_queuename: str | None = Header(default=None, alias='X-CloudTasks-QueueName'),
    x_cloudtasks_taskretrycount: str | None = Header(default=None, alias='X-CloudTasks-TaskRetryCount'),
    x_cloudtasks_taskexecutioncount: str | None = Header(default=None, alias='X-CloudTasks-TaskExecutionCount'),
) -> dict[str, Any]:
    """Cloud Tasks target endpoint.

    Return 2xx only for success, idempotent no-op, or permanent user/input
    failures. Return non-2xx for transient failures so Cloud Tasks retries.
    """
    settings = get_settings()
    assert_cloud_tasks_oidc(settings, authorization, x_worker_secret)

    retry_count = _parse_int_header(x_cloudtasks_taskretrycount)
    execution_count = _parse_int_header(x_cloudtasks_taskexecutioncount)
    attempt_number = retry_count + 1

    client = get_supabase(settings)
    update_job(
        client,
        payload.job_id,
        last_task_attempt_at=now_iso(),
        task_retry_count=retry_count,
        task_execution_count=execution_count,
        task_name=x_cloudtasks_taskname,
        task_queue=x_cloudtasks_queuename or settings.cloud_tasks_queue,
    )

    try:
        process_job(payload.job_id)
        return {'ok': True, 'job_id': payload.job_id, 'attempt': attempt_number}
    except PermanentJobError as exc:
        update_job(
            client,
            payload.job_id,
            status='failed',
            error=f'Permanent failure: {exc}',
            finished_at=now_iso(),
        )
        return {
            'ok': False,
            'job_id': payload.job_id,
            'permanent_failure': True,
            'error': str(exc),
        }
    except Exception as exc:
        tb = traceback.format_exc(limit=20)
        error_text = f'{type(exc).__name__}: {exc}\n\n{tb[-6000:]}'
        if attempt_number >= settings.cloud_tasks_max_attempts:
            update_job(
                client,
                payload.job_id,
                status='failed',
                error=error_text,
                finished_at=now_iso(),
            )
            # Return 2xx on the last configured attempt so Supabase state is final
            # instead of leaving the row stuck in retrying after Cloud Tasks gives up.
            return {
                'ok': False,
                'job_id': payload.job_id,
                'exhausted': True,
                'attempt': attempt_number,
            }

        update_job(
            client,
            payload.job_id,
            status='retrying',
            error=error_text,
        )
        raise HTTPException(status_code=500, detail='Retryable processing failure') from exc


@app.post('/process', status_code=202)
def process(
    payload: ProcessRequest,
    background_tasks: BackgroundTasks,
    x_worker_secret: str | None = Header(default=None),
) -> dict[str, Any]:
    """Legacy/dev endpoint.

    Production should use /enqueue -> Cloud Tasks -> /process-task. This endpoint
    is kept for local testing and manual repair.
    """
    assert_worker_secret(x_worker_secret)
    background_tasks.add_task(process_job_safe, payload.job_id)
    return {'accepted': True, 'job_id': payload.job_id, 'warning': 'Use /enqueue in production'}


@app.post('/sweep', status_code=202)
def sweep(
    payload: SweepRequest,
    background_tasks: BackgroundTasks,
    x_worker_secret: str | None = Header(default=None),
) -> dict[str, Any]:
    """Manual repair endpoint for legacy queued jobs.

    For production retries, Cloud Tasks should own dispatch and retry behavior.
    """
    assert_worker_secret(x_worker_secret)
    settings = get_settings()
    client = get_supabase(settings)
    response = (
        client.table('document_jobs')
        .select('id')
        .in_('status', ['queued', 'retrying'])
        .order('created_at')
        .limit(payload.limit)
        .execute()
    )
    jobs = response.data or []
    for row in jobs:
        background_tasks.add_task(process_job_safe, row['id'])
    return {'accepted': True, 'job_ids': [row['id'] for row in jobs]}


def process_job_safe(job_id: str) -> None:
    settings = get_settings()
    client = get_supabase(settings)
    try:
        process_job(job_id)
    except Exception as exc:
        tb = traceback.format_exc(limit=20)
        try:
            update_job(
                client,
                job_id,
                status='failed',
                error=f'{type(exc).__name__}: {exc}\n\n{tb[-6000:]}',
                finished_at=now_iso(),
            )
        except Exception:
            pass
        raise


def _run_processor(
    input_path: Path,
    settings: Settings,
    profile: str,
    cleanup: list[Path],
    on_progress: Any,
    processing_method: str = 'default',
) -> Any:
    """Choose between Nougat and Marker based on settings and fall back gracefully.

    Nougat is the default for scanned PDFs (USE_NOUGAT=true). It produces Mathpix
    Markdown with LaTeX math. If Nougat fails (e.g. not installed, model unavailable),
    we fall back to run_marker which handles everything else.
    """
    # Somebody who picked Nougat picked it for the maths, which the digital fast
    # path below flattens to plain text. So it goes first, whatever USE_NOUGAT says.
    wants_nougat = processing_method == 'nougat' and input_path.suffix.lower() == '.pdf'
    if wants_nougat:
        try:
            result = run_nougat(input_path, settings, on_progress=on_progress)
            cleanup.append(result.output_dir)
            return result
        except Exception as exc:
            logger.warning('Nougat was requested and failed (%s); falling back', exc)

    # Fast path: digital PDFs don't need OCR at all.
    if input_path.suffix.lower() == '.pdf':
        result = _try_digital_pdf_extract(input_path)
        if result is not None:
            on_progress and on_progress(99)
            cleanup.append(result.output_dir)
            return result

    # Scanned PDF (or non-PDF): try Nougat first, fall back to Marker.
    if settings.use_nougat and not wants_nougat:
        try:
            result = run_nougat(input_path, settings, on_progress=on_progress)
            cleanup.append(result.output_dir)
            return result
        except Exception as exc:
            logger.warning('Nougat failed (%s); falling back to marker_single', exc)

    result = run_marker(input_path, settings, on_progress=on_progress)
    cleanup.append(result.output_dir)
    return result


def process_job(job_id: str) -> None:
    settings = get_settings()
    client = get_supabase(settings)
    job = get_job(client, job_id)

    status = job.get('status')
    if status == 'done':
        return
    if status == 'failed':
        return
    if status not in {'queued', 'enqueued', 'retrying', 'processing', 'converted', 'chunking'}:
        raise PermanentJobError(f'Job {job_id} has unsupported status {status!r}')

    update_job(
        client,
        job_id,
        status='processing',
        error=None,
        started_at=job.get('started_at') or now_iso(),
    )

    source_bucket = job['source_bucket']
    source_path = job['source_path']
    output_bucket = job.get('output_bucket') or settings.output_bucket
    user_id = job['user_id']
    profile = job.get('profile') or 'default'

    try:
        source_bytes = download_storage_bytes(client, source_bucket, source_path)
    except Exception as exc:
        raise PermanentJobError(f'Could not download source file {source_bucket}/{source_path}: {exc}') from exc

    max_bytes = settings.max_file_mb * 1024 * 1024
    if len(source_bytes) > max_bytes:
        raise PermanentJobError(
            f'Source file is {len(source_bytes)} bytes, over MAX_FILE_MB={settings.max_file_mb}',
        )

    suffix = Path(source_path).suffix or '.pdf'
    input_path = write_temp_input(source_bytes, suffix)
    cleanup: list[Path] = [input_path]

    # Throttled progress callback — called from marker_adapter's stderr-reader thread.
    # Writes to Supabase at most once every 4 seconds to avoid rate-limiting.
    _last_progress_write: list[float] = [0.0]

    def _on_progress(pct: int) -> None:
        now = time.monotonic()
        if now - _last_progress_write[0] < 4.0:
            return
        _last_progress_write[0] = now
        try:
            update_job(client, job_id, progress_pct=pct)
        except Exception:
            pass  # best-effort; don't let a Supabase hiccup break processing

    try:
        marker_result = _run_processor(
            input_path, settings, profile, cleanup, _on_progress,
            processing_method=job.get('processing_method') or 'default',
        )

        processed_prefix = f'users/{user_id}/processed/{job_id}'
        raw_path = f'{processed_prefix}/raw.md'
        readable_path = f'{processed_prefix}/readable.md'
        chunks_path = f'{processed_prefix}/chunks.json'

        uploaded_asset_relpaths: set[str] = set()
        asset_records = []
        for asset in marker_result.assets:
            asset_storage_path = f'{processed_prefix}/assets/{asset.relative_path}'
            upload_bytes(
                client,
                output_bucket,
                asset_storage_path,
                asset.local_path.read_bytes(),
                asset.content_type,
            )
            uploaded_asset_relpaths.add(asset.relative_path)
            asset_records.append(
                {
                    'relative_path': asset.relative_path,
                    'storage_path': asset_storage_path,
                    'content_type': asset.content_type,
                }
            )

        raw_markdown = rewrite_image_links_to_assets(marker_result.markdown, uploaded_asset_relpaths)
        upload_text(client, output_bucket, raw_path, raw_markdown, 'text/markdown; charset=utf-8')

        update_job(client, job_id, status='converted', raw_markdown_path=raw_path)

        readable_markdown, chunks_payload = markdown_to_readable_markdown(raw_markdown, profile)
        chunks_payload['source'] = {
            'bucket': source_bucket,
            'path': source_path,
        }
        chunks_payload['outputs'] = {
            'bucket': output_bucket,
            'raw_markdown_path': raw_path,
            'readable_markdown_path': readable_path,
            'chunks_json_path': chunks_path,
            'assets': asset_records,
        }

        update_job(client, job_id, status='chunking')

        upload_text(client, output_bucket, readable_path, readable_markdown, 'text/markdown; charset=utf-8')
        upload_json(client, output_bucket, chunks_path, chunks_payload)

        update_job(
            client,
            job_id,
            status='done',
            output_bucket=output_bucket,
            readable_markdown_path=readable_path,
            chunks_json_path=chunks_path,
            metrics=chunks_payload.get('metrics', {}),
            finished_at=now_iso(),
        )

        # After `done`: the reader has their document whatever happens here, and only
        # a document they got is charged for.
        if marker_result.nougat_pages:
            try:
                bill_nougat(client, job, marker_result.nougat_pages, settings.nougat_page_usd)
            except Exception:
                logger.exception('Could not record Nougat usage for job %s', job_id)
    finally:
        cleanup_paths(cleanup)
