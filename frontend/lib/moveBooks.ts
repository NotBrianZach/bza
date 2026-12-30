import { supabase } from './supabase'
import { booksQueries } from './queries/books'
import { deleteBookContent, deleteLocalBook, getBookContent, getLocalBooks, getLocalProgress } from './localStorage'
import { DEFAULT_CHAR_PAGE_LENGTH } from '@/components/reader/textPipeline'
import type { Book } from '@/types'

const MOVED = 'bza-moved-books'
const DECLINED = 'bza-books-declined'
const CLASSIC = 'bza-classic-book-id-'
const place = (id: number) => `bza-scroll-frac-${id}`

type Moved = Record<string, { id: number; user: string }>
const read = <T,>(key: string, none: T): T => { try { return (JSON.parse(localStorage.getItem(key) ?? 'null') as T | null) ?? none } catch { return none } }

/** Where a book that used to be in this browser went, for old links to it. */
export const movedTo = (localId: number): number | null => read<Moved>(MOVED, {})[localId]?.id ?? null

/** Books in this browser that their reader has not already said to leave here. */
export function booksToOffer(): Book[] {
  const no = read<number[]>(DECLINED, [])
  return getLocalBooks().filter(b => !no.includes(b.id))
}
export function declineBooks(): void {
  try { localStorage.setItem(DECLINED, JSON.stringify(getLocalBooks().map(b => b.id))) } catch { /* asked again next time */ }
}

export interface MoveResult { moved: number[]; left: string[] }

/**
 * Move the books saved in this browser into the signed-in account, each with the
 * page it was left on. A book leaves the browser only once it is in the account.
 *
 * No cover is drawn and nothing is scored: that costs money nobody asked to spend.
 * Null when another tab is already doing it.
 */
export async function moveLocalBooks(): Promise<MoveResult | null> {
  if (!navigator.locks) return move()
  return navigator.locks.request('bza-move-books', { ifAvailable: true }, lock => lock ? move() : null)
}

async function move(): Promise<MoveResult> {
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user
  if (!user?.email) throw new Error('Not signed in')
  const done: MoveResult = { moved: [], left: [] }
  for (const book of getLocalBooks()) {
    try { done.moved.push(await moveOne(book, user.id)) }
    catch (e) { console.error('Moving a book:', e); done.left.push(book.title) }
  }
  return done
}

async function moveOne(book: Book, user: string): Promise<number> {
  // Already uploaded, by a visit that ended before it could tidy up.
  const before = read<Moved>(MOVED, {})[book.id]
  let id = before?.user === user ? before.id : null
  if (!id) {
    const text = await getBookContent(book.id)
    if (!text) throw new Error('Its text is not in this browser')
    const added = await booksQueries.upload(new File([text], `${book.title.slice(0, 80)}.md`, { type: 'text/markdown' }), {
      title: book.title,
      articleType: book.content_type,
      // The same page length, so the same page numbers.
      charPageLength: book.char_page_length ?? DEFAULT_CHAR_PAGE_LENGTH,
      sourceUrl: book.source_url,
      wikiRevid: book.wiki_revid,
    })
    id = added.id
    localStorage.setItem(MOVED, JSON.stringify({ ...read<Moved>(MOVED, {}), [book.id]: { id, user } }))
    if (book.cover_url) {
      const { error } = await supabase.from('page_images').insert({
        user_id: user, book_id: id, page_num: 0, prompt: `Cover for ${book.title}`, image_url: book.cover_url, model: 'static', size: 'static',
      })
      if (error) console.error('Its cover:', error)
    }
  }

  const page = getLocalProgress(book.id)?.current_page ?? 0
  if (page > 1) {
    const { error } = await supabase.from('reading_progress').upsert({ user_id: user, book_id: id, current_page: page, updated_at: new Date().toISOString() })
    if (error) throw error
  }
  const at = localStorage.getItem(place(book.id))
  if (at) localStorage.setItem(place(id), at)
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(CLASSIC) && localStorage.getItem(key) === String(book.id)) localStorage.setItem(key, String(id))
  }

  deleteLocalBook(book.id)
  localStorage.removeItem(place(book.id))
  await deleteBookContent(book.id).catch(e => console.error('Its old copy:', e))
  return id
}
