from __future__ import annotations

import logging
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Callable

from .config import Settings
from .marker_adapter import MarkerResult

logger = logging.getLogger(__name__)
NOUGAT_LIBS = '/opt/nougat-libs'

# Nougat sometimes outputs \(...\) and \[...\] — normalize to $...$ / $$...$$ for KaTeX.
_DISPLAY_MATH_RE = re.compile(r'\\\[(.+?)\\\]', re.DOTALL)
_INLINE_MATH_RE = re.compile(r'\\\((.+?)\\\)', re.DOTALL)


def normalize_math_delimiters(text: str) -> str:
    """Convert LaTeX \[...\] and \(...\) to $$...$$ and $...$ for remark-math/KaTeX."""
    text = _DISPLAY_MATH_RE.sub(lambda m: f'$$\n{m.group(1).strip()}\n$$', text)
    text = _INLINE_MATH_RE.sub(lambda m: f'${m.group(1)}$', text)
    return text


def count_pages(path: Path) -> int:
    import pypdfium2 as pdfium

    pdf = pdfium.PdfDocument(str(path))
    try:
        return len(pdf)
    finally:
        pdf.close()


def run_nougat(
    input_path: Path,
    settings: Settings,
    on_progress: Callable[[int], None] | None = None,
) -> MarkerResult:
    """Convert a PDF with Meta's Nougat model.

    Nougat is optimised for scanned scientific PDFs and outputs Mathpix Markdown
    (.mmd) with LaTeX math — ideal for academic papers and math textbooks.

    The model (~1.3 GB) is downloaded from HuggingFace on the first call and cached
    under $HF_HOME (default ~/.cache/huggingface). Pre-download at image build time
    by setting NOUGAT_PRELOAD=1 in the Dockerfile to avoid cold-start latency.
    """
    if not shutil.which('nougat'):
        raise RuntimeError(
            'nougat not found on PATH. Install nougat-ocr or set USE_NOUGAT=false.'
        )

    workdir = Path(tempfile.mkdtemp(prefix='nougat-output-'))

    env = os.environ.copy()
    # nougat-ocr breaks on the transformers version marker needs, so the Dockerfile
    # keeps an older one here, visible to this subprocess only.
    if os.path.isdir(NOUGAT_LIBS):
        env['PYTHONPATH'] = NOUGAT_LIBS + os.pathsep + env.get('PYTHONPATH', '')
    if settings.torch_device:
        env['TORCH_DEVICE'] = settings.torch_device

    cmd = [
        'nougat',
        str(input_path),
        '--out', str(workdir),
        '--checkpoint', settings.nougat_checkpoint,
        '--batchsize', str(settings.nougat_batchsize),
        '--no-skipping',
    ]

    on_progress and on_progress(5)
    logger.info('Running nougat on %s (checkpoint=%s)', input_path, settings.nougat_checkpoint)

    try:
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            env=env,
            timeout=settings.nougat_timeout_seconds,
        )
    except subprocess.TimeoutExpired:
        shutil.rmtree(workdir, ignore_errors=True)
        raise RuntimeError(f'nougat timed out after {settings.nougat_timeout_seconds}s')

    if result.returncode != 0:
        shutil.rmtree(workdir, ignore_errors=True)
        raise RuntimeError(
            f'nougat failed with exit code {result.returncode}\n'
            f'STDOUT:\n{result.stdout[-4000:]}\nSTDERR:\n{result.stderr[-4000:]}'
        )

    on_progress and on_progress(90)

    # Nougat writes one .mmd file per PDF (named after the input stem).
    mmd_files = sorted(workdir.rglob('*.mmd'), key=lambda p: p.name)
    if not mmd_files:
        shutil.rmtree(workdir, ignore_errors=True)
        raise RuntimeError(f'nougat completed but no .mmd file found in {workdir}')

    pages = [f.read_text(encoding='utf-8', errors='replace') for f in mmd_files]
    markdown = normalize_math_delimiters('\n\n'.join(pages))

    on_progress and on_progress(99)
    logger.info('nougat produced %d chars from %s', len(markdown), input_path)

    return MarkerResult(
        markdown=markdown, assets=[], output_dir=workdir, nougat_pages=count_pages(input_path),
    )
