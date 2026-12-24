import { NextRequest, NextResponse } from 'next/server'
import { logUnitCall } from '@/lib/apiCost'
import { getUserFromToken, checkQuota } from '@/lib/apiQuota'
import { openaiVoiceFor } from '@/lib/connection/voices'

/** What we ask OpenAI for. `tts-1` and not `gpt-4o-mini-tts` because that is
 *  what the worker has always used — changing the model is a cost change and
 *  belongs in its own commit. (This used to add "and what `logUsage` below is
 *  priced against"; nothing is priced against the model here any more, since
 *  billing is per character against an operator-set rate.) */
const TTS_MODEL = 'tts-1'

/**
 * Text to speech, with the persona→voice decision made HERE.
 *
 * ── Why this stopped being a thin proxy ─────────────────────────────────────
 *
 * It used to forward `persona_id` to the Cloud Run worker and let the worker
 * choose the voice. That put an editorial table — which of eight characters
 * sounds like what — inside the one component whose source is not recoverable:
 * the deployed worker serves eight routes and the only local copies predate
 * three of them, so it cannot be edited without being reconstructed first, and
 * reconstructing it from those copies would delete `/convert` from a live
 * service. The table is now in `lib/connection/voices.ts`, where a one-line edit
 * changes it.
 *
 * The worker is still the fallback, and deliberately: it is a working TTS
 * service and the only path that existed until now. If `OPENAI_API_KEY` is
 * absent from this environment, forwarding is strictly better than failing, and
 * it keeps the old behaviour reachable if the direct call turns out to differ in
 * some way nobody predicted.
 *
 * ── The voice is resolved before the request leaves ─────────────────────────
 *
 * `openaiVoiceFor` takes what `speakingVoice` already resolved, so the
 * "whoever's on duty" sentinel never reaches this route — the caller sends a
 * real `VOICE_CHOICES` id or null, and an unknown id lands on the fallback
 * voice rather than on silence.
 */
export async function POST(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (userId) {
    const quotaErr = await checkQuota(userId)
    if (quotaErr) return NextResponse.json({ error: quotaErr }, { status: 429 })
  }

  const body = await req.json()
  const text = body.text ?? body.input ?? ''
  const personaId = body.persona_id ?? body.personaId ?? null

  const openaiKey = process.env.OPENAI_API_KEY
  const workerUrl = process.env.WORKER_URL
  const workerSecret = process.env.WORKER_SECRET

  if (!openaiKey && !(workerUrl && workerSecret)) {
    return NextResponse.json({ error: 'TTS not configured' }, { status: 501 })
  }

  let res: Response
  if (openaiKey) {
    res = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model: TTS_MODEL,
        input: text,
        // The whole point of this route changing: the voice is named here, by
        // the registry, instead of being chosen inside the worker.
        voice: openaiVoiceFor(personaId),
        response_format: 'mp3',
      }),
    })
  } else {
    // Unchanged legacy path. Still sends `persona_id`, because the worker's own
    // map is what resolves it over there.
    res = await fetch(`${workerUrl!.replace(/\/$/, '')}/tts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Worker-Secret': workerSecret!,
      },
      body: JSON.stringify({ text, persona_id: personaId }),
    })
  }

  if (!res.ok) {
    const err = await res.text().catch(() => '')
    return NextResponse.json({ error: err || `TTS error (${res.status})` }, { status: res.status })
  }

  const audioBuffer = await res.arrayBuffer()
  /*
   * Per character, which is how the upstream bills it, rather than the flat
   * 0.015 this used to record.
   *
   * That estimate was the largest in the codebase and the least defensible: a
   * one-line caption and a full page cost the same under it. The character
   * count is exact and known here, so it is always recorded; whether it is
   * PRICED depends on `TTS_CHARACTER_USD` being set, and until it is the row
   * books as `unmetered` with the units intact — so a real figure from an
   * invoice can be applied retroactively.
   *
   * Not `logProviderCall`: the response is audio. There is no usage block to
   * read, and the OpenRouter model list carries no tts entry (checked), so
   * there is no vendor price endpoint to fall back on either.
   */
  if (userId) await logUnitCall(userId, 'ttsCharacter', text.length, { model: TTS_MODEL, endpoint: 'tts' })
  return new NextResponse(audioBuffer, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Length': String(audioBuffer.byteLength),
    },
  })
}
