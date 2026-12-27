/**
 * "A book just arrived." — announced by whoever put it there, heard by
 * whoever is showing the shelf.
 *
 * ── THE PROBLEM ───────────────────────────────────────────────────────────
 *
 * The home page loads the library once, on mount. Everything that adds a book
 * from somewhere else on that same page — the librarian's proposal card in the
 * floating dock, the same card in the drawer, the upload modal reached from a
 * feed strip — added it to the database and to nothing the reader could see.
 * The shelf updated on the next full page load, so the honest instruction was
 * "add it, then reload", and that is what people were doing.
 *
 * Two surfaces already solved this the direct way, with an `onBookAdded` prop
 * threaded down from the page. That works where there is a prop to thread. It
 * does not work for `LibrarianDock`, which is mounted by the ROOT LAYOUT and
 * is therefore not a descendant of the page at all — there is no path for a
 * callback to travel, on any page. And it scales badly in the middle cases: a
 * card nested four components deep needs four components to know about a
 * concern none of them have.
 *
 * ── WHY A DOM EVENT AND NOT A STORE ───────────────────────────────────────
 *
 * Because the fact being communicated is a fact about the whole tab, and the
 * parties are in different React trees. A context cannot span the layout and
 * the page; a module-level emitter would work but would be a second,
 * hand-rolled copy of something the platform already provides, with its own
 * subscriber leaks to get wrong. `window` is the one object both trees share.
 *
 * ── IT CARRIES AN ID AND NOTHING ELSE ─────────────────────────────────────
 *
 * Deliberately not the new `Book` row. A listener that wanted to splice a book
 * into its list from this payload would be trusting a shape assembled at the
 * emit site, and the two emit sites create rows by different routes — the
 * markdown path and the PDF path fill different columns. Re-reading is one
 * query, it is correct by construction, and it also picks up the cover and the
 * compression score that are still being written in the background when this
 * fires. The id is here for a listener that wants to know WHICH book (to
 * highlight it, to navigate to it), not to avoid the read.
 *
 * ── SERVER-SAFE ───────────────────────────────────────────────────────────
 *
 * Both functions no-op without a `window`. `importMarkdownAsBook` is only ever
 * called from the client today, but it is an ordinary module with no
 * `'use client'` of its own, and a module that throws when imported during a
 * server render fails in a way that is very hard to read.
 */

/** The event name. Namespaced like the dock's handoff event. */
export const BOOK_ADDED_EVENT = 'bza:book-added'

export interface BookAddedDetail {
  /** The new book's id. A row id signed in, a `Date.now()` signed out. */
  id: number
}

/** Say that a book was added, from whichever surface added it. */
export function emitBookAdded(id: number): void {
  if (typeof window === 'undefined') return
  try {
    window.dispatchEvent(new CustomEvent<BookAddedDetail>(BOOK_ADDED_EVENT, { detail: { id } }))
  } catch {
    // An environment without CustomEvent is one where nothing is listening
    // either. The import itself has already succeeded, which is the part that
    // matters; a failure to announce it must never fail the add.
  }
}

/**
 * Listen for added books. Returns the unsubscribe function.
 *
 * Shaped to be returned straight out of a `useEffect`, because the common
 * mistake with a raw `addEventListener` in React is a handler that is removed
 * with a different function reference than it was added with — and then the
 * shelf re-reads itself once per remount, forever.
 */
export function onBookAdded(handler: (detail: BookAddedDetail) => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const listener = (e: Event) => {
    const detail = (e as CustomEvent<BookAddedDetail>).detail
    handler(detail ?? { id: 0 })
  }
  window.addEventListener(BOOK_ADDED_EVENT, listener)
  return () => window.removeEventListener(BOOK_ADDED_EVENT, listener)
}

/**
 * A cover finished drawing. It lands well after the book does — often after
 * the shelf has already asked for it and been told there is none — so the card
 * needs telling rather than a reload.
 */
export const COVER_READY_EVENT = 'bza:cover-ready'

/**
 * Covers being drawn right now, so a card can say so.
 *
 * Kept in localStorage rather than only announced: the drawing usually starts
 * before the card exists (a book is added, THEN the shelf re-reads), and it
 * goes on at the server across a reload or in another tab. Each entry expires,
 * because a tab closed midway never gets to clear its own.
 */
const COVER_PENDING_KEY = 'bza-covers-pending'
const COVER_PENDING_EVENT = 'bza:cover-pending'
/** Most covers take 20 to 60 seconds; the slowest measured was just under 240. */
export const COVER_PENDING_MS = 4 * 60 * 1000

function pendingCovers(): Record<string, number> {
  try {
    const all = JSON.parse(localStorage.getItem(COVER_PENDING_KEY) ?? '{}') as Record<string, number>
    return Object.fromEntries(Object.entries(all).filter(([, at]) => Date.now() - at < COVER_PENDING_MS))
  } catch { return {} }
}

export function isCoverPending(id: number): boolean {
  return typeof window !== 'undefined' && String(id) in pendingCovers()
}

export function setCoverPending(id: number, pending: boolean): void {
  if (typeof window === 'undefined') return
  const all = pendingCovers()
  if (pending) all[id] = Date.now()
  else delete all[id]
  try { localStorage.setItem(COVER_PENDING_KEY, JSON.stringify(all)) } catch { /* the event below still works */ }
  window.dispatchEvent(new CustomEvent(COVER_PENDING_EVENT, { detail: { id, pending } }))
}

export function onCoverPending(handler: (detail: { id: number; pending: boolean }) => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const listener = (e: Event) => handler((e as CustomEvent<{ id: number; pending: boolean }>).detail)
  window.addEventListener(COVER_PENDING_EVENT, listener)
  return () => window.removeEventListener(COVER_PENDING_EVENT, listener)
}

export function emitCoverReady(id: number, url: string): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(COVER_READY_EVENT, { detail: { id, url } }))
}

export function onCoverReady(handler: (detail: { id: number; url: string }) => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const listener = (e: Event) => handler((e as CustomEvent<{ id: number; url: string }>).detail)
  window.addEventListener(COVER_READY_EVENT, listener)
  return () => window.removeEventListener(COVER_READY_EVENT, listener)
}

/** The list of pinned feeds changed somewhere other than the home page. */
export const FEEDS_CHANGED_EVENT = 'bza:feeds-changed'

export function emitFeedsChanged(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(FEEDS_CHANGED_EVENT))
}

export function onFeedsChanged(handler: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener(FEEDS_CHANGED_EVENT, handler)
  return () => window.removeEventListener(FEEDS_CHANGED_EVENT, handler)
}
