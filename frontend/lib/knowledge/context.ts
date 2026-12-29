import { PREDICATE_WORDS, type Stance } from './types'
import { words } from './proposals'

/** What the librarian is told about the reader's own map. */

export interface MapEntity {
  id: string; kind: string; title: string; description: string | null; stance: Stance; book_id: number | null
}
export interface MapRow {
  predicate: string
  note: string | null
  proposed_by?: string
  subject: MapEntity
  object: MapEntity
  evidence: { excerpt: string; page: number | null }[]
}

const MOST = 30

export function renderKnowledge(rows: MapRow[], message: string, bookId: number | null): string {
  if (!rows.length) return ''
  const asked = words(message)
  const score = (r: MapRow) => {
    const named = [...words(`${r.subject.title} ${r.object.title}`)].filter(w => asked.has(w)).length
    const about = [...words(`${r.object.description ?? ''} ${r.note ?? ''}`)].filter(w => asked.has(w)).length
    return named * 3 + about + (bookId !== null && r.subject.book_id === bookId ? 2 : 0)
  }
  // Rows arrive newest first, and the sort keeps that among equals.
  const chosen = rows.map(r => ({ r, s: score(r) })).sort((a, b) => b.s - a.s).slice(0, MOST).map(x => x.r)

  const view = (e: MapEntity) => (e.stance === 'agree' ? ' (the reader agrees)' : e.stance === 'disagree' ? ' (the reader disagrees)' : '')
  const line = (r: MapRow) => {
    const e = r.evidence[0]
    const where = e ? ` [${e.page ? `p. ${e.page}: ` : ''}"${e.excerpt.slice(0, 160)}"]` : ''
    const about = r.object.description && r.subject.kind === 'work' ? ` — ${r.object.description.slice(0, 160)}` : r.note ? ` — ${r.note.slice(0, 200)}` : ''
    return `- "${r.subject.title}"${view(r.subject)} ${PREDICATE_WORDS[r.predicate] ?? r.predicate} "${r.object.title}"${view(r.object)}${about}${r.proposed_by === 'reader' ? ' (the reader drew this connection themselves)' : ''}${where}`
  }
  return `THE READER'S OWN MAP: ideas they chose to keep from what they read, with the words they came from${
    rows.length > chosen.length ? ` (${chosen.length} of ${rows.length}, nearest to this message)` : ''}.
${chosen.map(line).join('\n')}
Use it: build on what they already hold, name the text and page, and point out where this meets something else on it. That a text claims something is not proof of it, and keeping it does not mean the reader believes it, unless it says so. Keeping an idea is not evidence they have mastered it. Where the map shows no connection and you see one, say it is yours.`
}
