'use client'

import { useEffect, useState } from 'react'
import { mapQueries, type Idea } from '@/lib/queries/knowledgeMap'
import { RELATION_NAMES } from '@/lib/knowledge/proposals'
import { PREDICATE_WORDS } from '@/lib/knowledge/types'

const field = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base dark:border-gray-600 dark:bg-gray-800'

/** The reader joins two of their ideas, in their own judgment. */
export default function Connect({ idea, onDone }: { idea: Pick<Idea, 'id' | 'title'>; onDone: () => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [relation, setRelation] = useState('supports')
  const [flipped, setFlipped] = useState(false)
  const [search, setSearch] = useState('')
  const [found, setFound] = useState<Idea[] | null>(null)
  const [other, setOther] = useState<Pick<Idea, 'id' | 'title'> | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || other) return
    let live = true
    const t = setTimeout(() => {
      mapQueries.ideas(search.trim(), 'all', 0).then(r => { if (live) { setFound(r.ideas.filter(i => i.id !== idea.id).slice(0, 8)); setError(null) } },
        () => { if (live) setError('Your ideas could not be loaded. Check your connection.') })
    }, search ? 250 : 0)
    return () => { live = false; clearTimeout(t) }
  }, [open, other, search, idea.id])

  const close = () => { setOpen(false); setOther(null); setSearch(''); setNote(''); setFlipped(false); setError(null) }
  const save = async () => {
    if (!other) return
    setBusy(true); setError(null)
    try {
      await mapQueries.connect(flipped ? other.id : idea.id, flipped ? idea.id : other.id, relation, note)
      await onDone()
      close()
    } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }

  if (!open) {
    return <button type="button" onClick={() => setOpen(true)} className="min-h-[36px] rounded-lg border border-gray-300 px-3 text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800">Connect to another idea</button>
  }
  const ends = [idea.title, other?.title ?? '…']
  const [from, to] = flipped ? [ends[1], ends[0]] : ends
  return (
    <section aria-label="Connect to another idea" className="space-y-3 rounded-xl border border-gray-200 p-3 text-sm dark:border-gray-700">
      {other
        ? <p>With <b className="font-medium">{other.title}</b> <button type="button" className="underline" onClick={() => setOther(null)}>Change</button></p>
        : (
          <div>
            <input type="search" autoFocus value={search} onChange={e => setSearch(e.target.value)} aria-label="Find the other idea" placeholder="Find the other idea" className={field} />
            <ul className="mt-1">
              {found?.map(i => (
                <li key={i.id}>
                  <button type="button" onClick={() => setOther(i)} className="w-full rounded px-2 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800">
                    {i.title} <span className="text-xs text-gray-500 dark:text-gray-400">{i.kind}</span>
                  </button>
                </li>
              ))}
            </ul>
            {found?.length === 0 && <p className="mt-1 text-gray-500 dark:text-gray-400">{search ? 'Nothing on your map matches that.' : 'There is nothing else on your map yet.'}</p>}
          </div>
        )}
      {other && (
        <>
          <label className="block">How they connect
            <select value={relation} onChange={e => setRelation(e.target.value)} className={`mt-1 ${field}`}>
              {RELATION_NAMES.map(r => <option key={r} value={r}>{PREDICATE_WORDS[r]}</option>)}
            </select>
          </label>
          <p>“<b className="font-medium">{from}</b> {PREDICATE_WORDS[relation]} <b className="font-medium">{to}</b>” <button type="button" className="underline" onClick={() => setFlipped(f => !f)}>Swap them</button></p>
          <label className="block">Why, if you like
            <textarea value={note} onChange={e => setNote(e.target.value)} maxLength={1000} rows={2} className={`mt-1 ${field}`} />
          </label>
        </>
      )}
      {error && <p role="alert" className="text-red-700 dark:text-red-300">{error}</p>}
      <div className="flex gap-2">
        {other && <button type="button" disabled={busy} onClick={() => void save()} className="btn btn-primary text-sm">{busy ? 'Saving…' : 'Connect them'}</button>}
        <button type="button" disabled={busy} onClick={close} className="px-3 py-2 text-sm underline">Cancel</button>
      </div>
    </section>
  )
}
