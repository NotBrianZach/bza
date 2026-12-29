'use client'

import { useCallback, useEffect, useState } from 'react'
import { acrossQueries, type KeptBook } from '@/lib/queries/knowledgeAcross'
import { MOST_BOOKS, type AcrossCard } from '@/lib/knowledge/across'
import Across from './AcrossCards'

/** Pick books, look for connections between what was kept from them, and decide. */
export default function AcrossBooks({ onOpen }: { onOpen: (id: string | null) => void }) {
  const [books, setBooks] = useState<KeptBook[] | null>(null)
  const [cards, setCards] = useState<AcrossCard[] | null>(null)
  const [picked, setPicked] = useState<number[]>([])
  const [status, setStatus] = useState<string | null>(null)
  const [said, setSaid] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try { setCards(await acrossQueries.cards()) } catch { setError('Your connections could not be loaded. Check your connection.') }
  }, [])
  useEffect(() => {
    void load()
    acrossQueries.books().then(setBooks, () => setError('Your books could not be loaded. Check your connection.'))
  }, [load])

  const find = async () => {
    setError(null); setSaid(null); setStatus('Starting…')
    try {
      const n = await acrossQueries.find(picked, setStatus)
      setSaid(n ? null : 'Nothing that held up. Keep more ideas from these, or try other books.')
    } catch (e) { setError((e as Error).message) }
    setStatus(null)
    await load()
  }
  const toggle = (id: number) => setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]))
  const asks = (c: AcrossCard) => c.status === 'kept' && !c.supported && c.origin === 'model'
  const groups: [string, AcrossCard[]][] = cards ? [
    ['Look at these again', cards.filter(asks)],
    ['Suggested', cards.filter(c => c.status === 'pending')],
    ['Kept', cards.filter(c => c.status === 'kept' && !asks(c))],
  ] : []
  const no = cards?.filter(c => c.status === 'rejected') ?? []

  return (
    <div className="space-y-5">
      <button type="button" onClick={() => onOpen(null)} className="text-sm text-blue-600 hover:underline dark:text-blue-400 lg:hidden">All ideas</button>
      <section aria-label="Find connections" className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Across books</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Looks for connections between ideas you have kept, up to three at a time. The ideas and the passages you kept go to an online AI model.</p>
        </div>
        {books && books.length < 2 ? <p className="text-sm">Keep ideas from at least two books to connect them.</p> : books && (
          <fieldset disabled={!!status} className="max-h-56 space-y-1 overflow-y-auto text-sm">
            <legend className="sr-only">Books to look across</legend>
            {books.map(b => (
              <label key={b.id} className="flex items-center gap-2 py-1">
                <input type="checkbox" checked={picked.includes(b.id)} disabled={!picked.includes(b.id) && picked.length >= MOST_BOOKS} onChange={() => toggle(b.id)} />
                <span>{b.title} <span className="text-xs text-gray-500 dark:text-gray-400">{b.ideas} kept</span></span>
              </label>
            ))}
          </fieldset>
        )}
        {books && books.length > 1 && (
          <button type="button" disabled={!!status || picked.length < 2} onClick={() => void find()} className="btn btn-primary text-sm">Find connections</button>
        )}
        {status && <p role="status" className="text-sm">{status}</p>}
        {said && <p role="status" className="text-sm">{said}</p>}
        {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
      </section>
      {groups.map(([name, list]) => list.length > 0 && (
        <section key={name} aria-label={name} className="space-y-2">
          <h2 className="text-sm font-semibold">{name}</h2>
          {list.map(c => <Across key={c.id} card={c} onOpen={onOpen} onChanged={load} />)}
        </section>
      ))}
      {no.length > 0 && (
        <details>
          <summary className="cursor-pointer text-sm text-gray-500 dark:text-gray-400">Turned down ({no.length})</summary>
          <div className="mt-2 space-y-2">{no.map(c => <Across key={c.id} card={c} onChanged={load} />)}</div>
        </details>
      )}
    </div>
  )
}
