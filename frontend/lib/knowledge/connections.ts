import { gameHref, gamesForConcept } from '../games/registry'

/**
 * From an atlas concept to the games that use it and the passages a reader kept.
 *
 * Pure. The rows come from the knowledge_readings view (supabase/setup/91),
 * which has already decided whose they are and whether they were accepted. Games
 * are matched on the exact id: an `encompasses` edge is no reason to say a game
 * exercises something.
 *
 * Nothing here is a claim that the reader can do anything. Keeping a passage and
 * playing a game both leave strength alone.
 */

/** Best first: what to read when you have not met the idea. */
export const TEACHES = ['explains', 'introduces', 'demonstrates', 'proves']
const FURTHER = ['applies', 'exercises', 'assesses']
export const teaches = (predicate: string) => TEACHES.includes(predicate)

export const MAX_CONCEPTS = 50
const MAX_BOOKS = 3

export interface ReadingRow {
  concept_id: string
  book_id: number
  book_title: string
  assertion_id: string
  evidence_id: string
  predicate: string
  section: string
  section_start: number
  page: number | null
  char_offset: number
  excerpt: string
}
export interface Reading {
  assertionId: string
  evidenceId: string
  predicate: string
  section: string
  page: number | null
  offset: number
  excerpt: string
  href: string
}
export interface BookReading {
  bookId: number
  title: string
  /** Best first. The first is the one to offer. */
  passages: Reading[]
}
export interface GameLink { slug: string; title: string; href: string }
export type LibraryState = 'loaded' | 'signed-out' | 'unavailable'
export interface Connections {
  conceptId: string
  name: string
  games: GameLink[]
  /** Books that teach it. */
  readings: BookReading[]
  /** How many more books teach it than are listed. */
  more: number
  /** Books that use it or set work on it, which is not where to learn it. */
  further: BookReading[]
  practiceHref: string | null
  libraryState: LibraryState
}

/** An excerpt is kept as the book has it, marks and all. This is for showing it. */
export const unmarked = (excerpt: string) => excerpt.replace(/\*\*|__/g, '')

/** The page the passage was on, and the passage, which the reader finds again. */
export const readingHref = (bookId: number, page: number | null, evidenceId: string) =>
  `/books/${bookId}?page=${page ?? 1}&passage=${encodeURIComponent(evidenceId)}`

export const gameLinks = (conceptId: string): GameLink[] =>
  gamesForConcept(conceptId).map(g => ({ slug: g.slug, title: g.name, href: gameHref(g.slug) }))

function byBook(rows: ReadingRow[], order: string[]): BookReading[] {
  const rank = (r: ReadingRow) => order.indexOf(r.predicate)
  const sorted = rows.filter(r => rank(r) >= 0).sort((a, b) =>
    rank(a) - rank(b) || a.char_offset - b.char_offset || (a.evidence_id < b.evidence_id ? -1 : 1))
  const books = new Map<number, BookReading>()
  for (const r of sorted) {
    const book = books.get(r.book_id) ?? { bookId: r.book_id, title: r.book_title, passages: [] }
    books.set(r.book_id, book)
    book.passages.push({
      assertionId: r.assertion_id, evidenceId: r.evidence_id, predicate: r.predicate, section: r.section,
      page: r.page, offset: r.char_offset, excerpt: unmarked(r.excerpt), href: readingHref(r.book_id, r.page, r.evidence_id),
    })
  }
  return [...books.values()]
}

export interface KnownConcept { id: string; name: string; practiceHref: string | null }

/** `concepts` have been checked against the atlas, so an unknown id never gets here. */
export function connectionsForMany(
  concepts: KnownConcept[], rows: ReadingRow[], libraryState: LibraryState, all = false,
): Connections[] {
  return concepts.map(c => {
    const mine = libraryState === 'loaded' ? rows.filter(r => r.concept_id === c.id) : []
    const readings = byBook(mine, TEACHES)
    const shown = all ? readings : readings.slice(0, MAX_BOOKS)
    return {
      conceptId: c.id, name: c.name, games: gameLinks(c.id), readings: shown,
      more: readings.length - shown.length, further: byBook(mine, FURTHER).slice(0, all ? undefined : MAX_BOOKS),
      practiceHref: c.practiceHref, libraryState,
    }
  })
}

export const connectionsFor = (concept: KnownConcept, rows: ReadingRow[], libraryState: LibraryState, all = false) =>
  connectionsForMany([concept], rows, libraryState, all)[0]

// ── The other way: from a book to what it leads to ─────────────────────────

export interface BookConcept { conceptId: string; name: string; games: GameLink[]; practiceHref: string | null }
export interface BookChapter { section: string; start: number; concepts: BookConcept[] }

/** What the kept passages of one book lead to, by chapter. */
export function chaptersOf(rows: ReadingRow[], known: (id: string) => KnownConcept | null): BookChapter[] {
  const chapters = new Map<number, BookChapter>()
  for (const r of [...rows].sort((a, b) => a.char_offset - b.char_offset)) {
    const c = teaches(r.predicate) ? known(r.concept_id) : null
    if (!c) continue
    const chapter = chapters.get(r.section_start) ?? { section: r.section, start: r.section_start, concepts: [] }
    chapters.set(r.section_start, chapter)
    if (chapter.concepts.some(x => x.conceptId === c.id)) continue
    chapter.concepts.push({ conceptId: c.id, name: c.name, games: gameLinks(c.id), practiceHref: c.practiceHref })
  }
  return [...chapters.values()].sort((a, b) => a.start - b.start)
}

// ── For the librarian ──────────────────────────────────────────────────────

const plain = (s: string) => ` ${(s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
  .map(w => (w.length > 3 ? w.replace(/ies$/, 'y').replace(/s$/, '') : w)).join(' ')} `

/** Concepts whose whole name is in the message, the longest names first. */
export function namedConcepts<T extends { name: string }>(message: string, concepts: T[], most = 3): T[] {
  let left = plain(message)
  const out: T[] = []
  for (const c of [...concepts].sort((a, b) => b.name.length - a.name.length)) {
    const name = plain(c.name)
    if (name.trim().length < 3 || !left.includes(name)) continue
    out.push(c)
    // "Arithmetic sequences" is not also a question about sequences.
    left = left.split(name).join(' | ')
    if (out.length === most) break
  }
  return out
}

/** What the librarian is told about the concepts just named. */
export function describeConnections(found: Connections[]): string {
  const useful = found.filter(c => c.readings.length || c.further.length)
  if (!useful.length) return ''
  const line = (verb: string, b: BookReading) => {
    const p = b.passages[0]
    return `  - ${verb} in "${b.title}", ${p.section}${p.page ? `, p. ${p.page}` : ''}: "${p.excerpt.slice(0, 200)}" (${p.href})`
  }
  return `PASSAGES THE READER KEPT on what they just named. Suggest these first, with the page, and quote the words given.
${useful.map(c => `- ${c.name}\n${[
    ...c.readings.map(b => line(b.passages[0].predicate, b)),
    ...c.further.map(b => line(b.passages[0].predicate, b)),
  ].join('\n')}`).join('\n')}
Having read or kept a passage is not evidence they have mastered it.`
}
