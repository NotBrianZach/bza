'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { libraryQueries, type FoundBook, type Reading, type ShelfBook } from '@/lib/queries/libraryMap'
import { knowledgeQueries } from '@/lib/queries/knowledge'
import { about } from '@/lib/knowledge/estimate'
import { toKeep, toRefuse } from '@/lib/knowledge/library'
import { matches, stateOf } from '@/lib/picks'
import { usePicks } from '@/components/views/usePicks'
import { MAX_SECTION } from '@/lib/knowledge/sections'
import { PREDICATE_WORDS } from '@/lib/knowledge/types'

type Item = FoundBook['found'][number]
const FIRST = 12
/** With fewer than this there is nothing to look for. */
const MANY = 10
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
  /** What was ticked before the last change to many at once. */
  const [before, setBefore] = useState<Set<string> | null>(null)
  const [typed, setTyped] = useState('')
  const [refused, setRefused] = useState<string[]>([])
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
  const change = (how: (off: Set<string>) => void, many: boolean) => {
    const next = new Set(off)
    how(next)
    setBefore(many ? off : null); setOff(next)
  }
  const refuse = async () => {
    const ids = unwanted.map(f => f.id)
    setError(null); setBusy('Turning them down…')
    try { await knowledgeQueries.reject(ids, null); setRefused(ids); setBefore(null); onChanged() } catch { setError('Those could not all be turned down. Check your connection and try again.') }
    await load(false)
    setBusy(null)
  }
  const putBack = async () => {
    setError(null); setBusy('Putting them back…')
    try { await knowledgeQueries.restore(refused); setRefused([]); onChanged() } catch { setError('Those could not all be put back. Try again.') }
    await load(false)
    setBusy(null)
  }

  const cost = (shelf ?? []).filter(b => picked.has(b.id)).reduce((n, b) => n + about(Math.min(MAX_SECTION, b.characters)), 0)
  const left = reading.reduce((n, r) => n + (r.state === 'active' ? r.total - r.done : 0), 0)
  const going = waiting ? waiting.books.flatMap(b => toKeep(b.found, off, waiting.held)) : []
  const ideas = going.filter(f => f.section !== 'connection').length
  const found = (waiting?.books ?? []).flatMap(b => b.found.map(f => ({ f, book: b.title }))).filter(x => x.f.section !== 'practice')
  const search = typed.trim()
  const shown = found.filter(({ f, book }) => !search || matches(search, nameOf(f), f.payload.description, f.payload.from?.title, f.payload.to?.title, book)).map(x => x.f)
  const unwanted = waiting ? waiting.books.flatMap(b => toRefuse(b.found, off)) : []
  const joining = found.filter(x => x.f.joins).length
  const bookRow = usePicks({
    shown: (shelf ?? []).map(b => String(b.id)), isOn: id => picked.has(Number(id)), only: id => setPicked(new Set([Number(id)])),
    set: (ids, on) => setPicked(p => { const n = new Set(p); for (const id of ids) if (on) n.add(Number(id)); else n.delete(Number(id)); return n }),
  })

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

      {refused.length > 0 && !busy && (
        <p role="status" className="rounded-xl border border-gray-200 p-3 text-sm dark:border-gray-700">
          Turned down {refused.length}. <button type="button" className="underline" onClick={() => void putBack()}>Put them back</button>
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
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <h3 className="font-semibold">What was found</h3>
            <button type="button" disabled={!!busy || !going.length} onClick={() => void keep()} className="btn btn-primary text-sm">
              Add {count(ideas, 'idea')}{going.length > ideas ? ` and ${count(going.length - ideas, 'connection')}` : ''}
            </button>
          </div>
          <p className={dim}>Untick what you do not want: it stays waiting in its book. <span className="hidden [@media(hover:hover)]:inline">Shift-click ticks or unticks everything in between, and a triple click leaves only that one in its book.</span></p>
          {(found.length >= MANY || search) && (
            <input type="search" value={typed} onChange={e => setTyped(e.target.value)} aria-label="Find in what was found" placeholder="Find in what was found"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base dark:border-gray-600 dark:bg-gray-800 sm:text-sm" />
          )}
          <div role="group" aria-label="Tick" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <button type="button" disabled={!!busy} className="py-1 underline" onClick={() => change(o => shown.forEach(f => o.delete(f.id)), true)}>{search ? `Tick the ${shown.length} shown` : 'All'}</button>
            <button type="button" disabled={!!busy} className="py-1 underline" onClick={() => change(o => shown.forEach(f => o.add(f.id)), true)}>{search ? `Untick the ${shown.length} shown` : 'None'}</button>
            {!search && joining > 0 && joining < found.length && (
              <button type="button" disabled={!!busy} className="py-1 underline" onClick={() => change(o => found.forEach(({ f }) => (f.joins ? o.add(f.id) : o.delete(f.id))), true)}>Only ideas new to me</button>
            )}
            {/* Always here, or the list would move under somebody clicking in it. */}
            <button type="button" disabled={!!busy || !before} className="py-1 underline disabled:opacity-40" onClick={() => { setOff(before!); setBefore(null) }}>Undo</button>
            <button type="button" disabled={!!busy || !unwanted.length} className="w-full py-1 text-left text-red-700 underline disabled:opacity-40 dark:text-red-300 sm:ml-auto sm:w-auto" onClick={() => void refuse()}>Turn down the {unwanted.length} not ticked</button>
          </div>
          {search && !shown.length && <p className="text-sm">Nothing found has that in it.</p>}
          {waiting.books.map(b => <Found key={b.id} book={b} typed={search} off={off} change={change} held={waiting.held} disabled={!!busy} />)}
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
              <label key={b.id} className="flex items-center gap-2 py-1" {...bookRow(String(b.id))}>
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

const nameOf = (f: Item) => f.payload.title ?? f.payload.target?.title ?? ''

function Found({ book, typed, off, change, held, disabled }: {
  book: FoundBook; typed: string; off: Set<string>; change: (how: (off: Set<string>) => void, many: boolean) => void; held: Set<string>; disabled: boolean
}) {
  const [shut, setShut] = useState(false)
  const all = book.found.filter(f => f.section !== 'practice')
  const has = (f: Item) => !typed || matches(typed, nameOf(f), f.payload.description, f.payload.from?.title, f.payload.to?.title, book.title)
  const ideas = all.filter(f => f.section !== 'connection'), links = all.filter(f => f.section === 'connection')
  const shownIdeas = ideas.filter(has), shownLinks = links.filter(has)
  const isOn = (id: string) => !off.has(id)
  const set = (ids: string[], on: boolean) => change(o => ids.forEach(id => (on ? o.delete(id) : o.add(id))), ids.length > 1)
  /** Alone in this book. A connection needs its ideas, so they stay with it. */
  const only = (id: string) => change(o => {
    all.forEach(f => o.add(f.id)); o.delete(id)
    const f = all.find(x => x.id === id)
    if (f?.section === 'connection') for (const e of [f.payload.from, f.payload.to]) if (e && 'proposal' in e) o.delete(e.proposal)
  }, true)
  const ideaRow = usePicks({ shown: shownIdeas.map(f => f.id), isOn, set, only })
  const linkRow = usePicks({ shown: shownLinks.map(f => f.id), isOn, set, only })
  const here = [...shownIdeas, ...shownLinks].map(f => f.id)
  if (!here.length) return null
  const state = stateOf(here, isOn)
  const lacks = (f: Item) => [f.payload.from, f.payload.to].find(e => e && 'proposal' in e && !held.has(e.proposal) && off.has(e.proposal))
  const row = 'group flex items-start gap-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800'
  const alone = (f: Item, name: string) => (
    <button type="button" onClick={() => only(f.id)} aria-label={`Only ${name}`} title="Tick only this one in this book"
      className="flex-shrink-0 px-2 py-0.5 text-xs text-gray-500 underline focus:opacity-100 group-hover:opacity-100 dark:text-gray-400 [@media(hover:hover)]:opacity-0">Only</button>
  )
  return (
    <fieldset disabled={disabled} className="space-y-1 rounded-xl border border-gray-200 p-3 text-sm dark:border-gray-700">
      <legend className="sr-only">{book.title}</legend>
      <div className="flex items-center gap-2">
        <input type="checkbox" aria-label={`Everything${typed ? ' shown' : ''} from ${book.title}`} checked={state === 'all'}
          ref={el => { if (el) el.indeterminate = state === 'some' }} onChange={() => set(here, state !== 'all')} />
        <Link href={`/books/${book.id}?ideas=1`} className="min-w-0 flex-1 font-medium hover:underline">{book.title}</Link>
        <span className="text-xs text-gray-500 dark:text-gray-400">{ideas.filter(f => isOn(f.id)).length} of {ideas.length}</span>
        <button type="button" aria-expanded={!shut} aria-label={`What was found in ${book.title}`} onClick={() => setShut(v => !v)} className="flex h-8 w-8 items-center justify-center rounded hover:bg-gray-100 dark:hover:bg-gray-800">
          <ChevronDown size={16} className={shut ? '-rotate-90' : ''} />
        </button>
      </div>
      {!shut && shownIdeas.map(f => (
        <div key={f.id} className={row}>
          <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2 py-1" {...ideaRow(f.id)}>
            <input type="checkbox" className="mt-1" checked={isOn(f.id)} onChange={() => set([f.id], !isOn(f.id))} />
            <span>{nameOf(f)}
              {f.joins && <span className="text-gray-500 dark:text-gray-400"> · joins the idea you have by that name</span>}
              {f.payload.description && <span className="line-clamp-2 text-gray-600 dark:text-gray-300">{f.payload.description}</span>}
            </span>
          </label>
          {alone(f, nameOf(f))}
        </div>
      ))}
      {!shut && shownLinks.length > 0 && (
        <details open={typed ? true : undefined}>
          <summary className="cursor-pointer text-gray-600 dark:text-gray-300">{count(shownLinks.length, 'connection')} between them</summary>
          {shownLinks.map(f => {
            const without = lacks(f)
            return (
              <div key={f.id} className={row}>
                <label className={`flex min-w-0 flex-1 items-start gap-2 py-1 ${without ? 'text-gray-500 dark:text-gray-400' : 'cursor-pointer'}`} {...(without ? {} : linkRow(f.id))}>
                  <input type="checkbox" className="mt-1" disabled={!!without} checked={isOn(f.id) && !without} onChange={() => set([f.id], !isOn(f.id))} />
                  <span>{f.payload.from?.title} <i>{PREDICATE_WORDS[f.payload.predicate] ?? f.payload.predicate}</i> {f.payload.to?.title}
                    {without && <span className="block text-xs">Needs “{without.title}”, which is not ticked</span>}
                  </span>
                </label>
                {alone(f, `${f.payload.from?.title} and ${f.payload.to?.title}`)}
              </div>
            )
          })}
        </details>
      )}
    </fieldset>
  )
}
