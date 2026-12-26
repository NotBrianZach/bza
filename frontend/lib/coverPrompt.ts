/**
 * What to ask the image model for, given a text.
 *
 * ── WHY THE TEXT ITSELF GOES IN ───────────────────────────────────────────
 *
 * The prompt used to be the title, 120 characters of a summary almost no book
 * has, and "cinematic, dramatic illustration". A title is often no help at all
 * ("Chapter 4", "notes-final", "On Certainty"), so the cover was generic. The
 * image model reads prose perfectly well, so it is given the section headings
 * and the opening paragraphs and told to draw what they are about. No separate
 * model call to summarise first: that would add a cost and a way to fail.
 *
 * Pure, with no imports, so tests/cover-prompt.mjs can run it directly.
 */

const MAX_EXCERPT = 1400
const MAX_HEADINGS = 8

/** Front matter that says nothing about the subject. */
const BOILERPLATE = /copyright|all rights reserved|\bisbn\b|project gutenberg|table of contents|^contents$|creative commons|licen[sc]ed under|permission|cookie|subscribe|sign up|newsletter|published by|printed in/i

function plain(s: string): string {
  return s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')        // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')      // links keep their words
    .replace(/<[^>]+>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[*_`~|>#]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** The headings and the first real prose of a markdown text. */
export function coverMaterial(markdown: string): { headings: string[]; excerpt: string } {
  // The opening is enough, and a whole novel is slow to run regexes over.
  const text = markdown.slice(0, 40_000).replace(/^---\n[\s\S]*?\n---\n/, '').replace(/```[\s\S]*?```/g, '\n\n')
  const headings: string[] = []
  const prose: string[] = []
  let length = 0
  for (const block of text.split(/\n\s*\n/)) {
    const lines = block.split('\n')
    for (const line of lines) {
      const h = line.match(/^\s{0,3}#{1,4}\s+(.+)$/)
      const words = h ? plain(h[1]) : ''
      if (words && words.length <= 100 && !BOILERPLATE.test(words)
        && headings.length < MAX_HEADINGS && !headings.includes(words)) headings.push(words)
    }
    const body = plain(lines.filter(l => !/^\s{0,3}#{1,6}\s/.test(l)).join(' '))
    // Short blocks are bylines, page numbers and navigation.
    if (body.length < 60 || length >= MAX_EXCERPT || BOILERPLATE.test(body.slice(0, 300))) continue
    const piece = body.slice(0, MAX_EXCERPT - length)
    prose.push(piece)
    length += piece.length
  }
  // A poem or a very short note has no long block. Use what there is.
  return { headings, excerpt: prose.join(' ') || plain(text).slice(0, MAX_EXCERPT) }
}

const ART = 'One clear central image, rich colours, painterly illustration that still reads at thumbnail size. '
  + 'No words, letters, numbers or captions anywhere in the picture.'

export function buildCoverPrompt(title: string, summary?: string | null, markdown?: string | null): string {
  const { headings, excerpt } = markdown ? coverMaterial(markdown) : { headings: [], excerpt: '' }
  const about = summary?.trim().slice(0, 400)
  return [
    `Cover illustration for a text called ${JSON.stringify(title)}.`,
    excerpt || about
      ? 'Show the actual subject of this text: its specific people, places, objects or ideas, in its own period and mood. Do not draw a generic book or library.'
      : '',
    about ? `Summary: ${about}` : '',
    headings.length ? `Sections: ${headings.join('; ')}.` : '',
    excerpt ? `How it begins: ${JSON.stringify(excerpt)}` : '',
    ART,
  ].filter(Boolean).join('\n')
}

/** Did the image service object to the prompt, rather than fail for some other reason? */
export function isContentRefusal(message: string): boolean {
  return /safety|moderation|content.?policy|rejected/i.test(message)
}
