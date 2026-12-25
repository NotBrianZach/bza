import { createClient } from '@supabase/supabase-js'
import { serverData } from '@/lib/supabaseSchema'

const BOOK_LIMIT = 100
const CONCEPT_SCAN_LIMIT = 500
const CONCEPT_LIMIT = 25
type ShelfBook = { id: number; title: string; summary: string | null; content_type: string | null }
type Note = { book_id: number; term: string; concept_type: string; explanation: string | null; first_page: number }

/**
 * Called only when Library is in the resolved scope. The verified user id,
 * not a client-supplied book list, bounds all service-role reads.
 */
export async function loadLibraryContext(
  userId: string, question: string, reading?: { bookId: number; page?: number },
): Promise<string> {
  try {
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      ...serverData, auth: { persistSession: false, autoRefreshToken: false },
    })
    const owned = () => db.from('books').select('id, title, summary, content_type')
      .eq('user_id', userId).is('deleted_at', null)
    const { data, error, count } = await db.from('books')
      .select('id, title, summary, content_type', { count: 'exact' })
      .eq('user_id', userId).is('deleted_at', null)
      .order('last_read_at', { ascending: false, nullsFirst: false })
      .order('id').limit(BOOK_LIMIT)
    if (error) throw error
    const books = (data ?? []) as ShelfBook[]
    const total = count ?? books.length
    const lines = [`LIBRARY: ${total} non-deleted texts; showing up to ${BOOK_LIMIT} most recently read. This is metadata, not full text.`]
    let open = reading && books.find(b => b.id === reading.bookId)
    if (reading && !open && Number.isSafeInteger(reading.bookId)) {
      const result = await owned().eq('id', reading.bookId).maybeSingle()
      if (!result.error && result.data) open = result.data as ShelfBook
    }
    if (open) {
      lines.push(`CURRENTLY READING: "${open.title.slice(0, 200)}"${reading?.page && Number.isSafeInteger(reading.page) && reading.page > 0 ? `, page ${reading.page}` : ''}. No page text is loaded.`)
    }
    if (!books.length) return [...lines, 'No texts on the shelf.'].join('\n')
    for (const b of books) {
      lines.push(`- "${b.title.slice(0, 200)}"${b.content_type ? ` (${b.content_type})` : ''}${b.summary ? `: ${b.summary.slice(0, 200)}` : ''}`)
    }
    const ids = [...new Set([...books.map(b => b.id), ...(open ? [open.id] : [])])]
    const titles = new Map([...books, ...(open ? [open] : [])].map(b => [b.id, b.title]))
    try {
      const notes = await db.from('key_concepts').select('book_id, term, concept_type, explanation, first_page')
        .in('book_id', ids).order('book_id').order('first_page').limit(CONCEPT_SCAN_LIMIT)
      if (notes.error) throw notes.error
      const words = [...new Set(question.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) ?? [])].slice(0, 40)
      const relevant = ((notes.data ?? []) as Note[]).map(n => {
        const hay = (n.term + ' ' + (n.explanation ?? '')).toLowerCase()
        return { n, score: words.filter(w => hay.includes(w)).length }
      }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, CONCEPT_LIMIT)
      lines.push(`CONCEPT NOTES (keyword matches from up to ${CONCEPT_SCAN_LIMIT} notes across the loaded books; not exhaustive):`)
      if (!relevant.length) lines.push('No matching notes in this sample; this does not prove the topic is absent.')
      for (const { n } of relevant) {
        lines.push(`- ${n.term.slice(0, 150)} [${n.concept_type}] in "${titles.get(n.book_id)}" p.${n.first_page}${n.explanation ? `: ${n.explanation.slice(0, 400)}` : ''}`)
      }
    } catch {
      lines.push('Concept notes could not be loaded; do not infer that none exist.')
    }
    return lines.join('\n')
  } catch {
    return 'LIBRARY: could not be loaded. Do not say that it is empty or invent books.'
  }
}
