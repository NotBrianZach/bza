/**
 * Which stretch of a text "this chapter" means.
 *
 * Shared by the reader, which names it on the button, and the server, which
 * reads it. Both run this over the same text, so they cannot disagree.
 */

export interface TocLike { title: string; level: number; page: number }

export interface Section {
  title: string
  startPage: number
  endPage: number
  /** Character offsets into the whole text. */
  start: number
  end: number
  kind: 'whole' | 'chapter' | 'pages'
}

/** About 7,500 tokens: enough for a chapter, small enough to be read closely. */
export const MAX_SECTION = 30_000
/** Below this a "chapter" is a title page or a one-paragraph heading. */
const MIN_SECTION = 8_000

interface Piece { title: string; startPage: number; endPage: number; titled: boolean }

export function readingSections(toc: TocLike[], breaks: number[], length: number): Section[] {
  const pages = breaks.length
  if (!pages || !length) return []
  const at = (page: number) => (page > pages ? length : breaks[page - 1])
  const size = (p: Piece) => at(p.endPage + 1) - at(p.startPage)

  /** Cut a run of pages at the headings of one level. */
  const cut = (from: Piece, level: number): Piece[] => {
    const marks: { page: number; title: string }[] = []
    for (const e of toc) {
      if (e.level > level || e.page < from.startPage || e.page > from.endPage) continue
      if (marks.length && marks[marks.length - 1].page === e.page) continue
      marks.push({ page: e.page, title: e.title })
    }
    if (!marks.length) return [from]
    const out: Piece[] = []
    if (marks[0].page > from.startPage) {
      out.push({ title: from.title, titled: from.titled, startPage: from.startPage, endPage: marks[0].page - 1 })
    }
    marks.forEach((m, i) => out.push({
      title: m.title, titled: true, startPage: m.page,
      endPage: i + 1 < marks.length ? marks[i + 1].page - 1 : from.endPage,
    }))
    return out
  }

  /** Join neighbours while `join` says so. The larger piece names the result. */
  const merge = (pieces: Piece[], join: (a: Piece, b: Piece) => boolean): Piece[] => {
    const out: Piece[] = []
    let named = 0
    for (const p of pieces) {
      const last = out[out.length - 1]
      if (last && join(last, p)) {
        if (size(p) > named && p.titled) { last.title = p.title; last.titled = true; named = size(p) }
        last.endPage = p.endPage
      } else {
        out.push({ ...p })
        named = size(p)
      }
    }
    return out
  }

  const byPages = (p: Piece): Piece[] => {
    const parts: Piece[] = []
    let start = p.startPage
    for (let page = p.startPage; page <= p.endPage; page++) {
      if (page > start && at(page + 1) - at(start) > MAX_SECTION) {
        parts.push({ ...p, startPage: start, endPage: page - 1 })
        start = page
      }
    }
    parts.push({ ...p, startPage: start, endPage: p.endPage })
    return parts.length === 1 ? parts
      : parts.map((x, i) => ({ ...x, title: p.titled ? `${p.title} (part ${i + 1} of ${parts.length})` : p.title }))
  }

  const deepest = Math.max(0, ...toc.map(e => e.level))
  const shrink = (p: Piece, level: number): Piece[] => {
    if (size(p) <= MAX_SECTION) return [p]
    for (let l = level + 1; l <= deepest; l++) {
      const pieces = cut(p, l)
      if (pieces.length < 2) continue
      const joined = merge(pieces, (a, b) => size(a) + size(b) <= MAX_SECTION)
      return joined.flatMap(x => {
        const name = p.titled && x.titled && x.title !== p.title ? `${p.title}: ${x.title}` : x.title
        return shrink({ ...x, title: name }, l)
      })
    }
    return byPages(p)
  }

  const whole: Piece = { title: '', titled: false, startPage: 1, endPage: pages }
  if (length <= MAX_SECTION) {
    return [{ title: 'this text', kind: 'whole', startPage: 1, endPage: pages, start: 0, end: length }]
  }

  // The chapters are the shallowest level with more than one heading: a lone
  // top-level heading is the title of the book.
  const levels = [...new Set(toc.map(e => e.level))].sort((a, b) => a - b)
  const level = levels.find(l => new Set(toc.filter(e => e.level <= l).map(e => e.page)).size > 1)
  const chapters = level === undefined ? [whole]
    : merge(cut(whole, level), (a, b) => size(a) < MIN_SECTION && size(a) + size(b) <= MAX_SECTION)

  return chapters.flatMap(c => shrink(c, level ?? deepest)).map(p => ({
    title: p.titled ? p.title : `pages ${p.startPage}–${p.endPage}`,
    kind: p.titled ? 'chapter' as const : 'pages' as const,
    startPage: p.startPage, endPage: p.endPage,
    start: at(p.startPage), end: at(p.endPage + 1),
  }))
}

export function sectionAt(sections: Section[], page: number): Section | null {
  return sections.find(s => page >= s.startPage && page <= s.endPage) ?? sections[0] ?? null
}
