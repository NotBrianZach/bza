from __future__ import annotations

import re
import textwrap
from dataclasses import dataclass, field
from enum import Enum
from typing import Any


class BlockType(str, Enum):
    HEADING = 'heading'
    PARAGRAPH = 'paragraph'
    LIST = 'list'
    BLOCKQUOTE = 'blockquote'
    CODE = 'code'
    TABLE = 'table'
    IMAGE = 'image'
    HTML = 'html'
    MATH = 'math'
    HR = 'horizontal_rule'
    UNKNOWN = 'unknown'


@dataclass
class ReadabilityProfile:
    name: str = 'default'
    line_width: int = 72
    ideal_line_width: int = 66
    min_paragraph_words: int = 25
    ideal_paragraph_min_words: int = 40
    ideal_paragraph_max_words: int = 90
    max_paragraph_words: int = 120
    min_chunk_words: int = 80
    target_chunk_words: int = 160
    max_chunk_words: int = 240
    add_html_comments: bool = False
    separator: str = '\n\n'


PROFILES: dict[str, ReadabilityProfile] = {
    'default': ReadabilityProfile(name='default'),
    'study': ReadabilityProfile(
        name='study',
        line_width=68,
        ideal_line_width=62,
        min_paragraph_words=20,
        ideal_paragraph_min_words=30,
        ideal_paragraph_max_words=75,
        max_paragraph_words=90,
        min_chunk_words=60,
        target_chunk_words=130,
        max_chunk_words=200,
        add_html_comments=True,
        separator='\n\n---\n\n',
    ),
    'mobile': ReadabilityProfile(
        name='mobile',
        line_width=60,
        ideal_line_width=56,
        min_paragraph_words=15,
        ideal_paragraph_min_words=25,
        ideal_paragraph_max_words=65,
        max_paragraph_words=80,
        min_chunk_words=50,
        target_chunk_words=110,
        max_chunk_words=170,
    ),
    'dense': ReadabilityProfile(
        name='dense',
        line_width=78,
        ideal_line_width=72,
        min_paragraph_words=35,
        ideal_paragraph_min_words=60,
        ideal_paragraph_max_words=120,
        max_paragraph_words=150,
        min_chunk_words=110,
        target_chunk_words=220,
        max_chunk_words=320,
    ),
}


@dataclass
class MdBlock:
    type: BlockType
    text: str
    source_index: int = 0
    heading_level: int | None = None
    word_count: int = 0
    metadata: dict[str, Any] = field(default_factory=dict)


@dataclass
class ReadableChunk:
    blocks: list[MdBlock]
    chunk_index: int
    heading_path: list[str]
    word_count: int


WORD_RE = re.compile(r"[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)?")
HEADING_RE = re.compile(r'^(#{1,6})\s+(.+?)\s*$')
LIST_RE = re.compile(r'^\s*(?:[-*+]\s+|\d+[.)]\s+)')
HR_RE = re.compile(r'^\s{0,3}(?:---+|\*\*\*+|___+)\s*$')
IMAGE_ONLY_RE = re.compile(r'^\s*!\[[^\]]*\]\([^)]+\)\s*$')
TABLE_SEPARATOR_RE = re.compile(r'^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$')
HTML_START_RE = re.compile(r'^\s*</?[A-Za-z][^>]*>\s*$')
CAPTION_RE = re.compile(r'^\s*(?:Figure|Fig\.|Table|Image|Diagram)\s+\d+[.:]', re.IGNORECASE)

ABBREVIATIONS = [
    'Dr.', 'Mr.', 'Mrs.', 'Ms.', 'Prof.', 'Sr.', 'Jr.', 'St.', 'Mt.',
    'e.g.', 'i.e.', 'etc.', 'Fig.', 'Eq.', 'No.', 'vs.', 'U.S.', 'U.K.',
    'Inc.', 'Ltd.', 'Co.', 'Jan.', 'Feb.', 'Mar.', 'Apr.', 'Jun.', 'Jul.',
    'Aug.', 'Sep.', 'Sept.', 'Oct.', 'Nov.', 'Dec.',
]

ATOMIC_TYPES = {BlockType.CODE, BlockType.TABLE, BlockType.HTML, BlockType.MATH}


def get_profile(name: str | None) -> ReadabilityProfile:
    return PROFILES.get(name or 'default', PROFILES['default'])


def word_count(text: str) -> int:
    return len(WORD_RE.findall(text))


def heading_text(block: MdBlock) -> str:
    if block.type != BlockType.HEADING:
        return ''
    match = HEADING_RE.match(block.text.strip())
    return match.group(2).strip() if match else block.text.strip('# ').strip()


def block_with_count(block_type: BlockType, text: str, source_index: int, heading_level: int | None = None) -> MdBlock:
    return MdBlock(
        type=block_type,
        text=text.rstrip(),
        source_index=source_index,
        heading_level=heading_level,
        word_count=word_count(text),
    )


def is_table_start(lines: list[str], i: int) -> bool:
    return (
        i + 1 < len(lines)
        and '|' in lines[i]
        and TABLE_SEPARATOR_RE.match(lines[i + 1]) is not None
    )


def parse_markdown_blocks(markdown: str) -> list[MdBlock]:
    lines = markdown.replace('\r\n', '\n').replace('\r', '\n').split('\n')
    blocks: list[MdBlock] = []
    i = 0
    source_index = 0

    while i < len(lines):
        line = lines[i]

        if not line.strip():
            i += 1
            continue

        stripped = line.strip()

        # Fenced code blocks.
        if stripped.startswith('```') or stripped.startswith('~~~'):
            fence = stripped[:3]
            start = i
            i += 1
            while i < len(lines) and not lines[i].strip().startswith(fence):
                i += 1
            if i < len(lines):
                i += 1
            text = '\n'.join(lines[start:i])
            blocks.append(block_with_count(BlockType.CODE, text, source_index))
            source_index += 1
            continue

        # Display math blocks fenced with $$.
        if stripped == '$$':
            start = i
            i += 1
            while i < len(lines) and lines[i].strip() != '$$':
                i += 1
            if i < len(lines):
                i += 1
            text = '\n'.join(lines[start:i])
            blocks.append(block_with_count(BlockType.MATH, text, source_index))
            source_index += 1
            continue

        heading_match = HEADING_RE.match(line)
        if heading_match:
            level = len(heading_match.group(1))
            blocks.append(block_with_count(BlockType.HEADING, line, source_index, level))
            source_index += 1
            i += 1
            continue

        if HR_RE.match(line):
            blocks.append(block_with_count(BlockType.HR, line, source_index))
            source_index += 1
            i += 1
            continue

        if is_table_start(lines, i):
            start = i
            i += 2
            while i < len(lines) and lines[i].strip() and '|' in lines[i]:
                i += 1
            text = '\n'.join(lines[start:i])
            blocks.append(block_with_count(BlockType.TABLE, text, source_index))
            source_index += 1
            continue

        if LIST_RE.match(line):
            start = i
            i += 1
            while i < len(lines):
                nxt = lines[i]
                if not nxt.strip():
                    # Include a single blank line in a list if the next nonblank line is indented.
                    j = i + 1
                    while j < len(lines) and not lines[j].strip():
                        j += 1
                    if j < len(lines) and (LIST_RE.match(lines[j]) or lines[j].startswith((' ', '\t'))):
                        i = j
                        continue
                    break
                if LIST_RE.match(nxt) or nxt.startswith((' ', '\t')):
                    i += 1
                    continue
                break
            text = '\n'.join(lines[start:i])
            blocks.append(block_with_count(BlockType.LIST, text, source_index))
            source_index += 1
            continue

        if line.lstrip().startswith('>'):
            start = i
            i += 1
            while i < len(lines) and lines[i].lstrip().startswith('>'):
                i += 1
            text = '\n'.join(lines[start:i])
            blocks.append(block_with_count(BlockType.BLOCKQUOTE, text, source_index))
            source_index += 1
            continue

        if IMAGE_ONLY_RE.match(line):
            blocks.append(block_with_count(BlockType.IMAGE, line, source_index))
            source_index += 1
            i += 1
            continue

        if HTML_START_RE.match(line):
            start = i
            i += 1
            while i < len(lines) and lines[i].strip():
                i += 1
            text = '\n'.join(lines[start:i])
            blocks.append(block_with_count(BlockType.HTML, text, source_index))
            source_index += 1
            continue

        # Paragraph. Join soft line breaks that came from PDF layout.
        start = i
        paragraph_lines = [line]
        i += 1
        while i < len(lines):
            nxt = lines[i]
            if not nxt.strip():
                break
            if (
                HEADING_RE.match(nxt)
                or LIST_RE.match(nxt)
                or nxt.lstrip().startswith('>')
                or IMAGE_ONLY_RE.match(nxt)
                or HR_RE.match(nxt)
                or is_table_start(lines, i)
                or nxt.strip().startswith(('```', '~~~'))
                or nxt.strip() == '$$'
            ):
                break
            paragraph_lines.append(nxt)
            i += 1

        paragraph = normalize_paragraph_text('\n'.join(paragraph_lines))
        blocks.append(block_with_count(BlockType.PARAGRAPH, paragraph, source_index))
        source_index += 1

    return blocks


def normalize_paragraph_text(text: str) -> str:
    text = re.sub(r'(?<=\w)-\n(?=\w)', '', text)
    text = re.sub(r'\s*\n\s*', ' ', text)
    text = re.sub(r'[ \t]+', ' ', text)
    return text.strip()


def protect_abbreviations(text: str) -> tuple[str, dict[str, str]]:
    replacements: dict[str, str] = {}
    protected = text
    for idx, abbr in enumerate(ABBREVIATIONS):
        token = f'__ABBR_{idx}__'
        replacements[token] = abbr
        protected = protected.replace(abbr, abbr.replace('.', token))
    return protected, replacements


def restore_abbreviations(text: str, replacements: dict[str, str]) -> str:
    restored = text
    for token, abbr in replacements.items():
        restored = restored.replace(abbr.replace('.', token), abbr)
    return restored


def split_sentences(text: str) -> list[str]:
    text = re.sub(r'\s+', ' ', text).strip()
    if not text:
        return []
    protected, replacements = protect_abbreviations(text)
    parts = re.split(r'(?<=[.!?])\s+(?=["“”\'\(\[]?[A-Z0-9])', protected)
    return [restore_abbreviations(part.strip(), replacements) for part in parts if part.strip()]


def split_long_sentence(sentence: str, profile: ReadabilityProfile) -> list[str]:
    if word_count(sentence) <= profile.max_paragraph_words:
        return [sentence]

    # Prefer strong punctuation boundaries.
    for delimiter in ['; ', ': ', ' - ', ' — ', ', ']:
        pieces = sentence.split(delimiter)
        if len(pieces) > 1:
            rebuilt: list[str] = []
            current = ''
            for idx, piece in enumerate(pieces):
                piece = piece.strip()
                if not piece:
                    continue
                suffix = delimiter.strip() if idx < len(pieces) - 1 else ''
                candidate = (current + delimiter + piece if current else piece) + suffix
                if current and word_count(candidate) > profile.max_paragraph_words:
                    rebuilt.append(current.strip())
                    current = piece + suffix
                else:
                    current = candidate
            if current:
                rebuilt.append(current.strip())
            if len(rebuilt) > 1:
                return rebuilt

    # Last resort: hard word split.
    words = sentence.split()
    chunks = []
    for i in range(0, len(words), profile.max_paragraph_words):
        chunks.append(' '.join(words[i:i + profile.max_paragraph_words]))
    return chunks


def split_long_paragraph(text: str, profile: ReadabilityProfile) -> list[str]:
    if word_count(text) <= profile.max_paragraph_words:
        return [text]

    sentences: list[str] = []
    for sentence in split_sentences(text):
        sentences.extend(split_long_sentence(sentence, profile))

    paragraphs: list[str] = []
    current: list[str] = []

    for sentence in sentences:
        current_words = word_count(' '.join(current))
        sentence_words = word_count(sentence)
        candidate_words = current_words + sentence_words

        if current and candidate_words > profile.ideal_paragraph_max_words:
            # Avoid very tiny paragraphs unless the next sentence is huge.
            if current_words >= profile.min_paragraph_words or candidate_words > profile.max_paragraph_words:
                paragraphs.append(' '.join(current).strip())
                current = [sentence]
            else:
                current.append(sentence)
        else:
            current.append(sentence)

        if word_count(' '.join(current)) >= profile.max_paragraph_words:
            paragraphs.append(' '.join(current).strip())
            current = []

    if current:
        paragraphs.append(' '.join(current).strip())

    return paragraphs or [text]


def split_oversized_paragraphs(blocks: list[MdBlock], profile: ReadabilityProfile) -> list[MdBlock]:
    output: list[MdBlock] = []
    next_index = 0
    for block in blocks:
        if block.type != BlockType.PARAGRAPH or block.word_count <= profile.max_paragraph_words:
            output.append(block)
            continue
        for para in split_long_paragraph(block.text, profile):
            output.append(block_with_count(BlockType.PARAGRAPH, para, next_index))
            next_index += 1
    for idx, block in enumerate(output):
        block.source_index = idx
    return output


def current_heading_path(stack: dict[int, str]) -> list[str]:
    return [stack[level] for level in sorted(stack)]


def chunk_word_count(blocks: list[MdBlock]) -> int:
    return sum(block.word_count for block in blocks)


def ends_with_heading(blocks: list[MdBlock]) -> bool:
    return bool(blocks and blocks[-1].type == BlockType.HEADING)


def should_keep_with_next(block: MdBlock, next_block: MdBlock | None) -> bool:
    if next_block is None:
        return False
    if block.type == BlockType.IMAGE and next_block.type == BlockType.PARAGRAPH and CAPTION_RE.match(next_block.text):
        return True
    if block.type == BlockType.PARAGRAPH and block.text.rstrip().endswith(':') and next_block.type == BlockType.LIST:
        return True
    if block.type == BlockType.HEADING:
        return True
    return False


def should_force_new_chunk_before(block: MdBlock, current: list[MdBlock], profile: ReadabilityProfile) -> bool:
    if not current:
        return False
    if block.type == BlockType.HEADING:
        if block.heading_level in {1, 2}:
            return not ends_with_heading(current)
        if block.heading_level == 3 and chunk_word_count(current) >= profile.min_chunk_words:
            return not ends_with_heading(current)
    return False


def make_chunk(blocks: list[MdBlock], chunk_index: int, heading_stack: dict[int, str]) -> ReadableChunk:
    return ReadableChunk(
        blocks=list(blocks),
        chunk_index=chunk_index,
        heading_path=current_heading_path(heading_stack),
        word_count=chunk_word_count(blocks),
    )


def build_chunks(blocks: list[MdBlock], profile: ReadabilityProfile) -> list[ReadableChunk]:
    chunks: list[ReadableChunk] = []
    current: list[MdBlock] = []
    heading_stack: dict[int, str] = {}
    chunk_index = 1

    for idx, block in enumerate(blocks):
        next_block = blocks[idx + 1] if idx + 1 < len(blocks) else None

        if should_force_new_chunk_before(block, current, profile):
            chunks.append(make_chunk(current, chunk_index, heading_stack))
            chunk_index += 1
            current = []

        current.append(block)

        if block.type == BlockType.HEADING and block.heading_level:
            # Maintain stack after the heading is added so its own chunk has parent context.
            level = block.heading_level
            for existing in list(heading_stack):
                if existing >= level:
                    del heading_stack[existing]
            heading_stack[level] = heading_text(block)

        words = chunk_word_count(current)
        if words >= profile.target_chunk_words:
            if not ends_with_heading(current) and not should_keep_with_next(block, next_block):
                chunks.append(make_chunk(current, chunk_index, heading_stack))
                chunk_index += 1
                current = []

        if chunk_word_count(current) > profile.max_chunk_words:
            if len(current) > 1 and not ends_with_heading(current):
                chunks.append(make_chunk(current, chunk_index, heading_stack))
                chunk_index += 1
                current = []

    if current:
        chunks.append(make_chunk(current, chunk_index, heading_stack))

    return fix_orphan_headings(chunks)


def fix_orphan_headings(chunks: list[ReadableChunk]) -> list[ReadableChunk]:
    if not chunks:
        return chunks

    fixed: list[ReadableChunk] = []
    carry: list[MdBlock] = []

    for chunk in chunks:
        blocks = carry + chunk.blocks
        carry = []

        while blocks and blocks[-1].type == BlockType.HEADING:
            carry.insert(0, blocks.pop())

        if blocks:
            fixed.append(
                ReadableChunk(
                    blocks=blocks,
                    chunk_index=len(fixed) + 1,
                    heading_path=chunk.heading_path,
                    word_count=chunk_word_count(blocks),
                )
            )

    if carry:
        if fixed:
            fixed[-1].blocks.extend(carry)
            fixed[-1].word_count = chunk_word_count(fixed[-1].blocks)
        else:
            fixed.append(ReadableChunk(carry, 1, [], chunk_word_count(carry)))

    for idx, chunk in enumerate(fixed, start=1):
        chunk.chunk_index = idx
    return fixed


def wrap_paragraph(text: str, profile: ReadabilityProfile) -> str:
    return textwrap.fill(
        re.sub(r'\s+', ' ', text).strip(),
        width=profile.line_width,
        break_long_words=False,
        break_on_hyphens=False,
    )


def wrap_blockquote(text: str, profile: ReadabilityProfile) -> str:
    stripped_lines = [line.lstrip('> ').rstrip() for line in text.split('\n')]
    normalized = ' '.join(line for line in stripped_lines if line)
    wrapped = textwrap.fill(
        normalized,
        width=max(20, profile.line_width - 2),
        break_long_words=False,
        break_on_hyphens=False,
    )
    return '\n'.join(f'> {line}' if line else '>' for line in wrapped.split('\n'))


def wrap_list(text: str, profile: ReadabilityProfile) -> str:
    output: list[str] = []
    for line in text.split('\n'):
        match = re.match(r'^(\s*(?:[-*+]\s+|\d+[.)]\s+))(.*)$', line)
        if not match:
            output.append(line.rstrip())
            continue
        prefix, item = match.groups()
        available = max(24, profile.line_width - len(prefix))
        wrapped = textwrap.fill(
            item.strip(),
            width=available,
            initial_indent=prefix,
            subsequent_indent=' ' * len(prefix),
            break_long_words=False,
            break_on_hyphens=False,
        )
        output.append(wrapped)
    return '\n'.join(output)


def render_block(block: MdBlock, profile: ReadabilityProfile) -> str:
    if block.type == BlockType.PARAGRAPH:
        return wrap_paragraph(block.text, profile)
    if block.type == BlockType.BLOCKQUOTE:
        return wrap_blockquote(block.text, profile)
    if block.type == BlockType.LIST:
        return wrap_list(block.text, profile)
    return block.text.rstrip()


def render_chunks(chunks: list[ReadableChunk], profile: ReadabilityProfile) -> str:
    rendered_chunks: list[str] = []
    for chunk in chunks:
        block_text = '\n\n'.join(render_block(block, profile) for block in chunk.blocks if block.text.strip())
        if profile.add_html_comments:
            path = ' > '.join(chunk.heading_path)
            comment = f'<!-- chunk:{chunk.chunk_index} words:{chunk.word_count} path:{path} -->'
            block_text = f'{comment}\n\n{block_text}' if block_text else comment
        rendered_chunks.append(block_text.rstrip())
    return profile.separator.join(part for part in rendered_chunks if part).strip() + '\n'


def compute_metrics(blocks: list[MdBlock], chunks: list[ReadableChunk], markdown: str) -> dict[str, Any]:
    paragraph_counts = [block.word_count for block in blocks if block.type == BlockType.PARAGRAPH]
    chunk_counts = [chunk.word_count for chunk in chunks]
    orphan_heading_count = sum(1 for chunk in chunks if chunk.blocks and chunk.blocks[-1].type == BlockType.HEADING)
    return {
        'total_words': word_count(markdown),
        'block_count': len(blocks),
        'chunk_count': len(chunks),
        'avg_chunk_words': round(sum(chunk_counts) / len(chunk_counts), 2) if chunk_counts else 0,
        'max_chunk_words': max(chunk_counts) if chunk_counts else 0,
        'paragraph_count': len(paragraph_counts),
        'avg_paragraph_words': round(sum(paragraph_counts) / len(paragraph_counts), 2) if paragraph_counts else 0,
        'max_paragraph_words': max(paragraph_counts) if paragraph_counts else 0,
        'orphan_heading_count': orphan_heading_count,
        'broken_code_fence_count': markdown.count('```') % 2,
    }


def fix_mathpix_latex(markdown: str) -> str:
    """Fix common Mathpix/Marker LaTeX artefacts so KaTeX renders correctly.

    Fixes applied:
    1. Join LaTeX commands split across a newline (e.g. ``\\frac\\n{`` → ``\\frac{``).
    2. Replace single backslash line-break ``\\ &`` with proper ``\\\\ &`` inside
       ``$$`` display math blocks.
    3. Prepend missing ``$$\\begin{aligned}`` opener to blocks that have a
       ``\\end{aligned}$$`` closer but no matching opener.
    """
    # ── 1. Join split LaTeX commands ─────────────────────────────────────────
    # Marker sometimes wraps long equations and breaks mid-command:
    #   \frac\n{2\sqrt{5}}  →  \frac{2\sqrt{5}}
    markdown = re.sub(r'(\\[a-zA-Z]+)\n(\s*\{)', r'\1\2', markdown)

    # ── 2. Fix \ & → \\ & inside display math ────────────────────────────────
    # In aligned environments ``\\`` signals a row break; Mathpix often emits
    # a single backslash instead: ``... expr \ & = ...``
    # We only touch text inside ``$$...$$`` to avoid false positives.
    def _fix_aligned_breaks(m: re.Match) -> str:
        # Replace ``\ &`` (single backslash + space + &) with ``\\ &``
        # A preceding backslash means it is already ``\\ &`` — leave it.
        return re.sub(r'(?<!\\)\\ &', r'\\\\ &', m.group(0))

    markdown = re.sub(r'\$\$[\s\S]*?\$\$', _fix_aligned_breaks, markdown)

    # ── 3. Add missing $$\begin{aligned} opener ───────────────────────────────
    # Pattern: a paragraph-level block that ends with \end{aligned}$$ but does
    # NOT start with $$ (the opener got swallowed by the previous paragraph).
    def _add_aligned_opener(m: re.Match) -> str:
        block = m.group(0)
        # Already has opener — leave it
        if re.match(r'^\s*\$\$', block):
            return block
        return '$$\\begin{aligned}\n' + block.lstrip()

    markdown = re.sub(
        r'(?:^|(?<=\n\n))(?!\s*\$\$)(?:[^\n]*(?:\\frac|\\dfrac|\\[a-zA-Z]+\s*\{)[^\n]*)(?:\n[^\n]*)*?\\end\{aligned\}\$\$',
        _add_aligned_opener,
        markdown,
        flags=re.MULTILINE,
    )

    return markdown


def markdown_to_readable_markdown(markdown: str, profile_name: str = 'default') -> tuple[str, dict[str, Any]]:
    profile = get_profile(profile_name)
    markdown = fix_mathpix_latex(markdown)
    blocks = parse_markdown_blocks(markdown)
    blocks = split_oversized_paragraphs(blocks, profile)
    chunks = build_chunks(blocks, profile)
    output = render_chunks(chunks, profile)

    metrics = compute_metrics(blocks, chunks, output)
    chunk_json = [
        {
            'chunk_index': chunk.chunk_index,
            'word_count': chunk.word_count,
            'heading_path': chunk.heading_path,
            'text': '\n\n'.join(render_block(block, profile) for block in chunk.blocks),
        }
        for chunk in chunks
    ]
    return output, {'profile': profile.name, 'metrics': metrics, 'chunks': chunk_json}
