'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { libraryQueries, type FoundBook, type Reading, type ShelfBook } from '@/lib/queries/libraryMap'
import { knowledgeQueries } from '@/lib/queries/knowledge'
import { about } from '@/lib/knowledge/estimate'
import { toKeep } from '@/lib/knowledge/library'
import { MAX_SECTION } from '@/lib/knowledge/sections'
import { PREDICATE_WORDS } from '@/lib/knowledge/types'

const FIRST = 12
/** Chapters read in a minute (scripts/plans-cron.sh). */
const A_MINUTE = 3
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
const dim = 'text-sm text-gray-500 dark:text-gray-400'

/** A first map from the reader's library: one chapter of each book is read, and what was found is kept or not in one go. */
export default function BuildMap({ onOpen, onChanged }: { onOpen: (id: string | null) => void; onChanged: () => void }) {
  const [shelf, setShelf] = useState<ShelfBook[] | null>(null)
  const [picked, setPicked] = useState<Set<number>>(new Set())
  const [reading, setReading] = useState<Reading[]>([])
  const [waiting, setWaiting] = useState<Awaited<ReturnType<typeof libraryQueries.waiting>> | null>(null)
  const [off, setOff] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState<string | null>(null)
  const [notes, setNotes] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [kept, setKept] = useState<string[]>([])
  const chosen = useRef(false)

  const load = useCallback(async (whole = true) => {
    try {
      const [r, w, s] = await Promise.all([libraryQueries.reading(), libraryQueries.waiting(), whole ? libraryQueries.shelf() : null])
      const going = new Set(r.map(x => x.bookId))
      setReading(r); setWaiting(w)
      if (s) {
        const left = s.filter(b => !going.has(b.id))
        setShelf(left)
        if (!chosen.current) { setPicked(new Set(left.slice(0, FIRST).map(b => b.id))); chosen.current = true }
      }
    } catch { setError('Your library could not be loaded. Check your connection.') }
  }, [])
  useEffect(() => { void load() }, [load])
  const active = reading.some(r => r.state === 'active')
  useEffect(() => {
    if (!active) return
    const t = setInterval(() => { if (!document.hidden && !busy) void load(false) }, 10_000)
    return () => clearInterval(t)
  }, [active, busy, load])

  const start = async () => {
    const books = shelf!.filter(b => picked.has(b.id))
    setError(null); setNotes([])
    const failed: string[] = []
    let done = 0
    const next = [...books]
    setBusy(`Opening ${count(books.length, 'text')}…`)
    // Three at a time: each has to be opened to find its chapters.
    await Promise.all([0, 1, 2].map(async () => {
      for (let b = next.shift(); b; b = next.shift()) {
        try { await libraryQueries.read(b.id) } catch (e) { failed.push(`${b.title}: ${(e as Error).message}`) }
        setBusy(`Opened ${++done} of ${books.length}. Keep this page open until they all are.`)
      }
    }))
    setNotes(failed); setPicked(new Set()); setBusy(null)
    await load()
  }
  const keep = async () => {
    setError(null); setBusy('Adding them to your map…')
    const { kept: ids, failed } = await libraryQueries.keep(waiting!.books, off, waiting!.held)
    setKept(ids)
    if (failed.length) setError(`Some from ${failed.join(', ')} could not be added. They are still here to try again.`)
    setBusy(null); onChanged()
    await load(false)
  }
  const takeBack = async () => {
    setBusy('Taking them back…')
    try { await knowledgeQueries.undo(kept); setKept([]); onChanged(); await load(false) } catch (e) { setError((e as Error).message) }
    setBusy(null)
  }
  const flip = (id: string) => setOff(o => { const n = new Set(o); if (!n.delete(id)) n.add(id); return n })

  const cost = (shelf ?? []).filter(b => picked.has(b.id)).reduce((n, b) => n + about(Math.min(MAX_SECTION, b.characters)), 0)
  const left = reading.reduce((n, r) => n + (r.state === 'active' ? r.total - r.done : 0), 0)
  const going = waiting ? waiting.books.flatMap(b => toKeep(b.found, off, waiting.held)) : []
  const ideas = going.filter(f => f.section !== 'connection').length

  return (
    <div className="space-y-6">
      <button type="button" onClick={() => onOpen(null)} className="text-sm text-blue-600 hover:underline dark:text-blue-400 lg:hidden">All ideas</button>
      <div>
        <h2 className="text-lg font-semibold">Build a map from your library</h2>
        <p className={dim}>An AI model reads one chapter from each text you pick, where you are in it if you have started, and suggests ideas and how they connect. You decide what goes on your map.</p>
      </div>
      {busy && <p role="status" className="text-sm">{busy}</p>}
      {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
      {notes.length > 0 && <details open={notes.length < 4} className="text-sm"><summary>{count(notes.length, 'text')} could not be read</summary><ul className="mt-1 list-disc pl-5">{notes.map(n => <li key={n}>{n}</li>)}</ul></details>}
      {kept.length > 0 && !busy && (
        <p role="status" className="rounded-xl border border-gray-200 p-3 text-sm dark:border-gray-700">
          Added to your map. <button type="button" className="underline" onClick={() => onOpen(null)}>See it</button>, or <Link href="/knowledge?across=1" className="underline">look for connections across your books</Link>. <button type="button" className="underline" onClick={() => void takeBack()}>Take them all back</button>
        </p>
      )}

      {reading.length > 0 && (
        <section aria-label="Being read" className="space-y-2 text-sm">
          {left > 0 && <p role="status">Reading {count(left, 'chapter')}, about {count(Math.ceil(left / A_MINUTE) + 1, 'minute')}. You can close this page and come back.</p>}
          <ul className="space-y-1">
            {reading.map(r => (
              <li key={r.batch}>
                {r.book}{r.state === 'paused' && <span className="text-gray-500 dark:text-gray-400"> · paused{r.note ? `: ${r.note}` : ''}</span>}{' '}
                <button type="button" disabled={!!busy} className="text-xs underline" onClick={() => libraryQueries.stop(r.batch).then(() => load(), e => setError((e as Error).message))}>Stop</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {waiting && waiting.books.length > 0 && (
        <section aria-label="What was found" className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-semibold">What was found</h3>
            <button type="button" disabled={!!busy || !going.length} onClick={() => void keep()} className="btn btn-primary text-sm">
              Add {count(ideas, 'idea')}{going.length > ideas ? ` and ${count(going.length - ideas, 'connection')}` : ''}
            </button>
          </div>
          <p className={dim}>Untick what you do not want. It stays waiting in its book. Open a book to see the passages.</p>
          {waiting.books.map(b => <Found key={b.id} book={b} off={off} flip={flip} disabled={!!busy} />)}
          {waiting.more && <p className={dim}>There are more. They will show once you have added these.</p>}
        </section>
      )}

      {shelf && (shelf.length ? (
        <section aria-label="Pick texts" className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <h3 className="font-semibold">{reading.length || waiting?.books.length ? 'Read more of your library' : 'Pick what to read'}</h3>
            <button type="button" className="text-sm underline" onClick={() => setPicked(new Set(shelf.map(b => b.id)))}>All {shelf.length}</button>
            <button type="button" className="text-sm underline" onClick={() => setPicked(new Set())}>None</button>
          </div>
          <fieldset disabled={!!busy} className="max-h-72 space-y-1 overflow-y-auto text-sm">
            <legend className="sr-only">Texts to read</legend>
            {shelf.map(b => (
              <label key={b.id} className="flex items-center gap-2 py-1">
                <input type="checkbox" checked={picked.has(b.id)} onChange={() => setPicked(p => { const n = new Set(p); if (!n.delete(b.id)) n.add(b.id); return n })} /> {b.title}
              </label>
            ))}
          </fieldset>
          <button type="button" disabled={!!busy || !picked.size} onClick={() => void start()} className="btn btn-primary text-sm">
            Read {count(picked.size, 'text')}{picked.size ? `, about $${Math.max(0.01, cost).toFixed(2)}` : ''}
          </button>
          <p className={dim}>It counts towards your monthly AI limit. The chapters go to an online AI model. To use a model on your own computer, or read a whole book, open the book and choose Ideas.</p>
        </section>
      ) : !reading.length && <p className="text-sm">{waiting?.books.length ? '' : 'Every text here has been looked at, or there are none yet. '}To read more of one, open it and choose Ideas.</p>)}
    </div>
  )
}

function Found({ book, off, flip, disabled }: { book: FoundBook; off: Set<string>; flip: (id: string) => void; disabled: boolean }) {
  const ideas = book.found.filter(f => f.section !== 'connection')
  const links = book.found.filter(f => f.section === 'connection')
  return (
    <fieldset disabled={disabled} className="space-y-1 rounded-xl border border-gray-200 p-3 text-sm dark:border-gray-700">
      <legend className="px-1 font-medium"><Link href={`/books/${book.id}?ideas=1`} className="hover:underline">{book.title}</Link></legend>
      {ideas.map(f => (
        <label key={f.id} className="flex items-start gap-2 py-0.5">
          <input type="checkbox" className="mt-1" checked={!off.has(f.id)} onChange={() => flip(f.id)} />
          <span>{f.payload.title ?? f.payload.target?.title}
            {f.joins && <span className="text-gray-500 dark:text-gray-400"> · joins the idea you have by that name</span>}
            {f.payload.description && <span className="line-clamp-2 text-gray-600 dark:text-gray-300">{f.payload.description}</span>}
          </span>
        </label>
      ))}
      {links.length > 0 && (
        <details>
          <summary className="cursor-pointer text-gray-600 dark:text-gray-300">{count(links.length, 'connection')} between them</summary>
          {links.map(f => (
            <label key={f.id} className="flex items-start gap-2 py-0.5">
              <input type="checkbox" className="mt-1" checked={!off.has(f.id)} onChange={() => flip(f.id)} />
              <span>{f.payload.from?.title} <i>{PREDICATE_WORDS[f.payload.predicate] ?? f.payload.predicate}</i> {f.payload.to?.title}</span>
            </label>
          ))}
        </details>
      )}
    </fieldset>
  )
}
