from __future__ import annotations

import logging
import mimetypes
import os
import re
import shutil
import subprocess
import tempfile
import threading
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Iterable

from .config import Settings

logger = logging.getLogger(__name__)

# Matches tqdm-style "123/580" progress tokens in stderr output.
_PROGRESS_RE = re.compile(r'\b(\d+)/(\d+)\b')

# Digital PDFs with fewer chars than this are probably scanned — fall back to marker.
_DIGITAL_PDF_MIN_CHARS = 500


@dataclass
class MarkerAsset:
    local_path: Path
    relative_path: str
    content_type: str


@dataclass
class MarkerResult:
    markdown: str
    assets: list[MarkerAsset]
    output_dir: Path
    # Pages Nougat converted. None for every other converter, which is what makes
    # a job that fell back to one of them free.
    nougat_pages: int | None = None


IMAGE_LINK_RE = re.compile(r'!\[([^\]]*)\]\(([^)]+)\)')


def guess_content_type(path: Path) -> str:
    return mimetypes.guess_type(path.name)[0] or 'application/octet-stream'


def find_first_markdown_file(output_dir: Path) -> Path:
    candidates = sorted(output_dir.rglob('*.md'))
    if not candidates:
        raise RuntimeError(f'Marker completed but no .md file was found in {output_dir}')
    # Marker usually writes exactly one markdown file. Choose the largest if there are multiple.
    return max(candidates, key=lambda p: p.stat().st_size)


def collect_assets(markdown_file: Path) -> list[MarkerAsset]:
    root = markdown_file.parent
    assets: list[MarkerAsset] = []
    for path in root.rglob('*'):
        if not path.is_file() or path == markdown_file:
            continue
        if path.suffix.lower() in {'.json', '.md'}:
            continue
        assets.append(
            MarkerAsset(
                local_path=path,
                relative_path=path.relative_to(root).as_posix(),
                content_type=guess_content_type(path),
            )
        )
    return assets


def rewrite_image_links_to_assets(markdown: str, uploaded_asset_relpaths: set[str]) -> str:
    """Rewrite Marker image links to stable relative links under ./assets when possible.

    This does not embed signed URLs into Markdown. Signed URLs expire, so the durable output
    should keep relative paths and let your UI generate signed URLs as needed.
    """

    def repl(match: re.Match[str]) -> str:
        alt = match.group(1)
        link = match.group(2).strip()
        if link.startswith(('http://', 'https://', 'data:', '#')):
            return match.group(0)
        clean = link.lstrip('./')
        if clean in uploaded_asset_relpaths:
            return f'![{alt}](assets/{clean})'
        return match.group(0)

    return IMAGE_LINK_RE.sub(repl, markdown)


def _try_digital_pdf_extract(input_path: Path) -> MarkerResult | None:
    """Try to extract text from a digital PDF using pdftext (no ML models).

    Returns a MarkerResult if the PDF has substantial selectable text, or None
    if the PDF appears to be scanned/image-based (marker fallback required).
    """
    try:
        from pdftext.extraction import plain_text_output  # type: ignore[import]
    except ImportError:
        logger.warning('pdftext not available; falling back to marker_single')
        return None

    try:
        text: str = plain_text_output(str(input_path), sort=True)
    except Exception as exc:
        logger.warning('pdftext extraction failed (%s); falling back to marker_single', exc)
        return None

    if not text or len(text.strip()) < _DIGITAL_PDF_MIN_CHARS:
        logger.info('pdftext returned <500 chars — PDF appears to be scanned; falling back to marker_single')
        return None

    logger.info('pdftext extracted %d chars — skipping marker_single (digital PDF fast path)', len(text))

    # Wrap in a temp dir so cleanup_paths works the same as the marker path.
    output_dir = Path(tempfile.mkdtemp(prefix='pdftext-output-'))
    return MarkerResult(markdown=text, assets=[], output_dir=output_dir)


def run_marker(
    input_path: Path,
    settings: Settings,
    on_progress: Callable[[int], None] | None = None,
) -> MarkerResult:
    """Convert one document with Marker CLI and return raw Markdown plus local assets.

    For digital PDFs (selectable text), pdftext is tried first — it loads no ML
    models and uses ~100 MB instead of 16 GB+. Only scanned / image-only PDFs
    fall back to the full marker_single subprocess.

    If ``on_progress`` is provided it is called with an integer 0-99 whenever a
    tqdm-style "current/total" token is detected in the subprocess stderr output.
    Calls come from a background thread, so the callback must be thread-safe.
    """
    # Fast path: digital PDFs don't need OCR/layout models.
    if input_path.suffix.lower() == '.pdf':
        result = _try_digital_pdf_extract(input_path)
        if result is not None:
            on_progress and on_progress(99)
            return result
    if not shutil.which('marker_single'):
        raise RuntimeError('marker_single not found on PATH. Install marker-pdf or marker-pdf[full].')

    workdir = Path(tempfile.mkdtemp(prefix='marker-output-'))

    env = os.environ.copy()
    if settings.torch_device:
        env['TORCH_DEVICE'] = settings.torch_device

    cmd = [
        'marker_single',
        str(input_path),
        '--output_format',
        'markdown',
        '--output_dir',
        str(workdir),
    ]

    if settings.marker_disable_image_extraction:
        cmd.append('--disable_image_extraction')
    if settings.marker_use_llm:
        cmd.append('--use_llm')

    process = subprocess.Popen(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        env=env,
    )

    stdout_chunks: list[str] = []
    stderr_chunks: list[str] = []

    def _read_stdout() -> None:
        assert process.stdout
        for line in process.stdout:
            stdout_chunks.append(line)

    def _read_stderr() -> None:
        """Read stderr, split on CR or LF, and emit progress when a N/M token is found."""
        assert process.stderr
        buf = ''
        while True:
            chunk = process.stderr.read(256)
            if not chunk:
                break
            buf += chunk
            parts = re.split(r'[\r\n]', buf)
            buf = parts[-1]  # keep the incomplete trailing fragment
            for part in parts[:-1]:
                stderr_chunks.append(part + '\n')
                if on_progress:
                    m = _PROGRESS_RE.search(part)
                    if m:
                        current, total = int(m.group(1)), int(m.group(2))
                        if total > 1 and current <= total:
                            on_progress(min(99, int(current * 100 / total)))
        # flush any remaining buffer
        if buf.strip():
            stderr_chunks.append(buf)

    t_out = threading.Thread(target=_read_stdout, daemon=True)
    t_err = threading.Thread(target=_read_stderr, daemon=True)
    t_out.start()
    t_err.start()

    try:
        exit_code = process.wait(timeout=settings.marker_timeout_seconds)
    except subprocess.TimeoutExpired:
        process.kill()
        t_out.join(timeout=5)
        t_err.join(timeout=5)
        raise RuntimeError(f'marker_single timed out after {settings.marker_timeout_seconds}s')

    t_out.join(timeout=10)
    t_err.join(timeout=10)

    stdout_text = ''.join(stdout_chunks)
    stderr_text = ''.join(stderr_chunks)

    if exit_code != 0:
        raise RuntimeError(
            f'marker_single failed with exit code {exit_code}\n'
            f'STDOUT:\n{stdout_text[-4000:]}\nSTDERR:\n{stderr_text[-4000:]}'
        )

    md_file = find_first_markdown_file(workdir)
    markdown = md_file.read_text(encoding='utf-8', errors='replace')
    assets = collect_assets(md_file)
    return MarkerResult(markdown=markdown, assets=assets, output_dir=workdir)


def write_temp_input(data: bytes, suffix: str) -> Path:
    suffix = suffix if suffix.startswith('.') else f'.{suffix}'
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
    tmp.write(data)
    tmp.flush()
    tmp.close()
    return Path(tmp.name)


def cleanup_paths(paths: Iterable[Path]) -> None:
    for path in paths:
        try:
            if path.is_dir():
                shutil.rmtree(path, ignore_errors=True)
            elif path.exists():
                path.unlink()
        except Exception:
            pass
