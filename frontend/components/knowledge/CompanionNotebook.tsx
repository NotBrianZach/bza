'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { companionQueries, type Line } from '@/lib/queries/companion'
import CompanionNote from './CompanionNote'

/** The companion's own map, beside the reader's: what it thinks, book by book, and what changed. */
export default function CompanionNotebook({ onOpen }: { onOpen: (id: string | null) => void }) {
  const router = useRouter()
  const [notes, setNotes] = useState<Line[] | null>(null)
  const [failed, setFailed] = useState(false)
  const load = useCallback(async () => {
    try { setNotes(await companionQueries.beliefs()); setFailed(false) } catch { setFailed(true) }
  }, [])
  useEffect(() => { void load() }, [load])

  const books = new Map<string, Line[]>()
  for (const n of notes ?? []) {
    const m = n.now.moment
    const key = String(m.book_id ?? m.book_title)
    books.set(key, [...(books.get(key) ?? []), n])
  }
  const yours = (notes ?? []).filter(n => [n.now, ...n.before].some(b => b.credit === 'reader')).length

  return (
    <div className="space-y-5">
      <button type="button" onClick={() => onOpen(null)} className="text-sm text-blue-600 hover:underline dark:text-blue-400 lg:hidden">All ideas</button>
      <div>
        <h2 className="text-lg font-semibold">Your companion’s notebook</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Its own views, from chapters you read together. None of them is on your map unless you add it.
          {yours > 0 && ` You have changed its mind ${yours === 1 ? 'about one of these' : `about ${yours} of these`}.`}
        </p>
      </div>
      <button type="button" onClick={() => router.push('/knowledge?companion=maps', { scroll: false })}
        className="w-full rounded-xl border border-gray-300 px-3 py-2 text-left text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800">
        <span className="font-medium">Side by side</span> <span className="text-gray-500 dark:text-gray-400">How it connects your ideas, next to how you do</span>
      </button>
      {failed && <p role="alert" className="text-sm">The notebook could not be loaded. <button type="button" className="underline" onClick={() => void load()}>Try again</button></p>}
      {notes?.length === 0 && !failed && <p className="text-sm">Nothing yet. Open a book, choose Ideas, and write what you took from a chapter. Your companion will do the same.</p>}
      {[...books].map(([key, list]) => {
        const book = list[0].now.moment.book_id
        return (
          <section key={key} aria-label={list[0].now.moment.book_title} className="space-y-2">
            <h3 className="text-sm font-semibold">{list[0].now.moment.book_title}</h3>
            <ul className="space-y-2">
              {list.map(l => (
                <CompanionNote key={l.now.id} line={l} onChanged={load} onPage={book === null ? undefined : page => router.push(`/books/${book}?page=${page}`)} />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
