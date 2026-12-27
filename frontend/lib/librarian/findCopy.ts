import { IMPORTER_UA } from '../robots'
import { spend, type Budget } from './budget'
import { gutenbergId, mainTitle, readGutenbergHeader, rightBook, sameAuthor, sameWork } from './readingList'

/**
 * Finding the text itself, for something the librarian has named.
 *
 * Free and quick, unlike the web search: Open Library says which Project
 * Gutenberg books carry a title, and Gutenberg's own file says what it is.
 * Nothing becomes a button on the strength of the first alone.
 */

const TIMEOUT_MS = 6_000

async function get(url: string, budget: Budget, range?: string): Promise<Response | null> {
  if (!spend(budget)) return null
  try {
    return await fetch(url, {
      headers: { 'User-Agent': IMPORTER_UA, ...(range ? { Range: range } : {}) },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch {
    return null
  }
}

/** The first part of a body. Gutenberg may ignore Range and send the book. */
async function head(res: Response, chars: number): Promise<string> {
  const reader = res.body?.getReader()
  if (!reader) return ''
  const decoder = new TextDecoder()
  let text = ''
  try {
    while (text.length < chars) {
      const { done, value } = await reader.read()
      if (done) break
      text += decoder.decode(value, { stream: true })
    }
  } catch { /* what arrived is enough to judge, or it is not */ }
  await reader.cancel().catch(() => {})
  return text
}

type Checked =
  | { state: 'read'; title: string; author?: string }
  | { state: 'missing' }
  /** Not answering is not evidence about the book, so callers may differ. */
  | { state: 'unknown' }

async function checkGutenberg(id: string, budget: Budget): Promise<Checked> {
  const res = await get(`https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`, budget, 'bytes=0-2047')
  if (!res) return { state: 'unknown' }
  if (res.status === 404) return { state: 'missing' }
  if (!res.ok) return { state: 'unknown' }
  const header = readGutenbergHeader(await head(res, 2048))
  return header ? { state: 'read', ...header } : { state: 'unknown' }
}

/**
 * The address of the BOOK, not the page about it.
 *
 * /ebooks/120 is a catalogue page. Adding it put 3,069 characters on the shelf
 * under the name "Treasure Island"; this address is the 367,000 of the novel.
 */
const bookUrl = (id: string) => `https://www.gutenberg.org/cache/epub/${id}/pg${id}-images.html`

/**
 * Gutenberg numbers Open Library has for a title, likeliest first.
 *
 * One search, with the author used to rank and not to filter: filtering missed
 * names spelled two ways (Dostoevsky, Dostoyevsky) or in another alphabet, and
 * the second search that covered for it doubled the cost of every title.
 */
async function candidates(name: string, author: string, budget: Budget): Promise<string[]> {
  const q = new URLSearchParams({
    // Only works Gutenberg has. Middlemarch has 197 records and the one that
    // carries its number is not among the first twenty.
    q: `${name} id_project_gutenberg:*`, limit: '20', fields: 'author_name,id_project_gutenberg',
  })
  const res = await get(`https://openlibrary.org/search.json?${q}`, budget)
  const data = res?.ok ? await res.json().catch(() => null) as {
    docs?: { author_name?: string[]; id_project_gutenberg?: string[] }[]
  } | null : null
  const docs = data?.docs ?? []
  const theirs = docs.filter(d => d.author_name?.some(n => sameAuthor(author, n)))
  return [...new Set([...theirs, ...docs].flatMap(d => d.id_project_gutenberg ?? []))]
    .filter(id => /^\d+$/.test(id)).slice(0, theirs.length ? 6 : 2)
}

/**
 * A free full text of this work, or null. Never a near neighbour, which is why
 * the author is required: a title alone finds somebody else's "Typhoon".
 */
export async function findCopy(title: string, author: string, budget: Budget): Promise<string | null> {
  // Letters and digits only: the query has its own syntax, and a title's colon
  // or bracket would be read as part of it. The title is left unfielded so a
  // translation is found under its English name.
  const name = mainTitle(title).replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase()
  if (!name || !author.trim()) return null
  const ids = await candidates(name, author, budget)
  // The first alone, since it is usually right, then two at a time. Checking
  // them all at once spent the whole turn's requests.
  for (let i = 0; i < ids.length; i += i ? 2 : 1) {
    const checked = await Promise.all(
      ids.slice(i, i + (i ? 2 : 1)).map(async id => ({ id, found: await checkGutenberg(id, budget) })))
    const hit = checked.find(c => c.found.state === 'read' && sameWork({ title, author }, c.found))
    if (hit) return bookUrl(hit.id)
  }
  return null
}

/**
 * The best address for a work: the one offered if it stands up, otherwise one
 * that can be found, otherwise ''.
 */
export async function settleUrl(
  work: { url?: string; title: string; author?: string }, budget: Budget,
): Promise<string> {
  const url = work.url?.trim() ?? ''
  const id = gutenbergId(url)
  if (url && !id) return url
  if (id) {
    // Out of requests is our failing, not the site's, and an unchecked number is
    // often another book.
    if (budget.left < 1) return ''
    const found = await checkGutenberg(id, budget)
    if (found.state === 'unknown') return bookUrl(id)
    if (found.state === 'read' && rightBook(work, found)) return bookUrl(id)
  }
  return work.title && work.author ? (await findCopy(work.title, work.author, budget)) ?? '' : ''
}
