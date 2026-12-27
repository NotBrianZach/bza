/**
 * The pure half of turning a reading list into cards with buttons.
 *
 * Imports nothing, so tests/librarian-logic.mjs compiles it whole. The half
 * that reaches the network is findCopy.ts.
 */

export interface ListedWork {
  title: string
  author?: string
  url?: string
}

const STOP = new Set(['the', 'a', 'an', 'of', 'and', 'or', 'in', 'to', 'with', 'on', 'for', 'by', 'from'])

/** Words that carry a title or a name: folded, no accents, plural s dropped. */
function words(s: string): string[] {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/['’]/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(w => w && !STOP.has(w))
    .map(w => (w.length > 3 ? w.replace(/s$/, '') : w))
}

/** "Moby-Dick; or, The Whale (1851)" is "Moby-Dick" for looking things up. */
export function mainTitle(title: string): string {
  return title.replace(/\([^)]*\)/g, ' ').split(/[;:]/)[0].replace(/\s+/g, ' ').trim()
}

/** Any one name in common: "Conrad" is "Joseph Conrad", Dostoevsky is Fyodor. */
export function sameAuthor(asked: string, found?: string): boolean {
  const names = new Set(words(found ?? ''))
  return words(asked).some(w => w.length > 2 && names.has(w))
}

/**
 * Is this catalogue record the work that was asked for?
 *
 * Strict, because catalogues substitute a near neighbour rather than miss, and
 * the result becomes a button. Every word of the asked title must be there,
 * with at most two extra ("Typhoon, and Other Stories"), and the author must
 * agree when one was given.
 */
export function sameWork(
  asked: { title: string; author?: string },
  found: { title: string; author?: string },
): boolean {
  const want = words(mainTitle(asked.title))
  if (!want.length) return false
  const full = new Set(words(found.title))
  if (!want.every(w => full.has(w))) return false
  // Part of a book is not the book, unless a part is what was asked for.
  const part = /\b(selections?|abridged|extracts?|excerpts?)\b/i
  if (part.test(found.title) && !part.test(asked.title)) return false
  const by = words(asked.author ?? '')
  if (words(mainTitle(found.title)).filter(w => !want.includes(w) && !by.includes(w)).length > 2) return false
  return !asked.author || sameAuthor(asked.author, found.author)
}

/**
 * Is a link the model supplied the book it says it is?
 *
 * With an author to check, half the title's words will do, since a model's
 * title for an edition is rarely the catalogue's. Without one the title must be
 * the same: "Typhoon" went out live as Harold MacGrath's "The Yellow Typhoon".
 */
export function rightBook(
  asked: { title: string; author?: string },
  found: { title: string; author?: string },
): boolean {
  const want = words(mainTitle(asked.title))
  if (!want.length) return false
  if (!asked.author) return want.join(' ') === words(mainTitle(found.title)).join(' ')
  const have = new Set(words(found.title))
  return want.filter(w => have.has(w)).length >= want.length / 2 && sameAuthor(asked.author, found.author)
}

/** The Gutenberg book number in any of the addresses its books are served at. */
export function gutenbergId(url: string): string | null {
  const m = /^https?:\/\/(?:www\.)?gutenberg\.org\/(?:ebooks|files|cache\/epub)\/(\d+)/i.exec(url)
  return m ? m[1] : null
}

/** The title and author a Gutenberg text file states about itself. */
export function readGutenbergHeader(text: string): { title: string; author?: string } | null {
  const title = /^Title:\s*(.+?)\s*$/m.exec(text)?.[1]
  if (!title) return null
  return { title, author: /^Author:\s*(.+?)\s*$/m.exec(text)?.[1] }
}

const ITEM = /^\s*(?:#{1,6}\s+)?(\*\*|__)?(?:\d{1,2}[.)]|[-*•])\s+(.+)$/
const LINK = /\[([^\]]+)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)\)/g

/**
 * The works an answer lists, read off its numbered and bulleted lines.
 *
 * For the turn where the librarian writes a list and never calls the tool,
 * which happened live on 2026-12-27: three linked texts and no buttons. A line
 * counts only if it OPENS with a linked or emphasised title, so a list of
 * advice is mostly ignored. What gets through still has to be linked, or found
 * in a catalogue under its author, before it becomes a card.
 */
export function listedWorks(content: string): ListedWork[] {
  const out: ListedWork[] = []
  for (const line of (content ?? '').split('\n')) {
    const m = ITEM.exec(line)
    if (!m) continue
    // "**1. Typhoon** — Conrad" has its number inside the bold. Hand the
    // opening mark back to the title, unless the title brings its own.
    const item = m[1] && !/^[*_["“]/.test(m[2]) ? m[1] + m[2] : m[2]
    const links = [...item.matchAll(LINK)]
    const plain = item.replace(LINK, '$1')
    const opensWithLink = links.length > 0 && item.slice(0, links[0].index).replace(/[*_"“\s]/g, '') === ''
    const marked = /^\s*(?:\*\*\*|\*\*|\*|__|_|["“])(.+?)(?:\*\*\*|\*\*|\*|__|_|["”])/.exec(plain)?.[1]
    const title = (opensWithLink ? links[0][1] : marked ?? '').replace(/[*_"“”]/g, '').replace(/[\s,.:]+$/, '').trim()
    if (!title || title.length > 200) continue
    const after = plain.slice(plain.indexOf(title) + title.length)
    const author = /^[^\p{L}\p{N}]*(?:by\s+)?(\p{Lu}[\p{L}.'’-]*(?:\s+(?:\p{Lu}[\p{L}.'’-]*|de|van|von|of|la|le|du)){0,4})/u
      .exec(after)?.[1]?.replace(/\.$/, '')
    out.push({ title, author, url: opensWithLink || links.length === 1 ? links[0][2] : undefined })
  }
  return out
}

/** Does this read as a list of things, rather than a sentence or two? */
function isList(text: string): boolean {
  return text.split('\n').filter(l => ITEM.test(l)).length >= 2
}

/**
 * The prose to show, when a turn wrote some before a tool call and some after.
 *
 * The later text used to replace the earlier outright. Live, that threw away
 * the reading list itself and left the closing remark about it. A list is kept
 * unless the later text restates one; "let me look" is still dropped.
 */
export function joinProse(before: string, after: string): string {
  if (!after.trim()) return before
  if (isList(before) && !isList(after)) return `${before.trim()}\n\n${after.trim()}`
  return after
}
