'use client'

import { useState } from 'react'
import { acrossQueries } from '@/lib/queries/knowledgeAcross'
import { ACROSS_WORDS, type AcrossCard, type AcrossPassage } from '@/lib/knowledge/across'
import { readingHref, unmarked } from '@/lib/knowledge/connections'

const link = 'text-blue-600 hover:underline dark:text-blue-400'
const quiet = 'min-h-[32px] rounded-lg border border-gray-300 px-2.5 text-xs disabled:opacity-50 dark:border-gray-600'
const strong = 'min-h-[32px] rounded-lg bg-blue-600 px-2.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50'

/**
 * A connection neither book makes, with both passages it rests on. Says where it
 * fails, and whose idea it is.
 */
export default function Across({ card: c, onOpen, onChanged }: { card: AcrossCard; onOpen?: (idea: string) => void; onChanged: () => Promise<void> | void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const act = async (work: () => Promise<unknown>) => {
    setBusy(true); setError(null)
    try { await work(); await onChanged() } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }
  const review = (...a: Parameters<typeof acrossQueries.review> extends [string, ...infer R] ? R : never) => act(() => acrossQueries.review(c.id, ...a))
  const end = (id: string | null, title: string) => (id && onOpen
    ? <button type="button" className={`${link} font-semibold`} onClick={() => onOpen(id)}>{title}</button> : <b className="font-semibold">{title}</b>)
  const from = c.passages.find(p => p.side === 'from')
  const to = c.passages.find(p => p.side === 'to')

  return (
    <article className="space-y-2 rounded-xl border border-gray-200 p-3 text-sm dark:border-gray-700">
      <h3 className="text-base font-normal leading-snug">{end(c.from_entity, c.from_title)} {ACROSS_WORDS[c.predicate]} {end(c.to_entity, c.to_title)}</h3>
      <p className="leading-relaxed">{c.statement}</p>
      {c.mapping.length > 0 && (
        <table className="w-full table-fixed text-left">
          <thead className="text-xs text-gray-500 dark:text-gray-400"><tr>{[from, to].map((p, i) => <th key={i} scope="col" className="pr-2 font-normal">{p?.source ?? 'A book you no longer have'}</th>)}</tr></thead>
          <tbody>{c.mapping.map((m, i) => <tr key={i} className="border-t border-gray-100 align-top dark:border-gray-800"><td className="py-1 pr-2">{m.from}</td><td className="py-1">{m.to}</td></tr>)}</tbody>
        </table>
      )}
      <dl className="space-y-1">
        {([['What carries over', c.preserves], ['Where it fails', c.limits], ['What would test it', c.question]] as const).map(([k, v]) => (
          <div key={k}><dt className="inline font-medium">{k}: </dt><dd className="inline">{v}</dd></div>
        ))}
      </dl>
      <ul className="space-y-2">{[from, to].map((p, i) => p && <Passage key={i} p={p} />)}</ul>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Neither book says this. {c.origin === 'reader' ? 'You keep it as your own view.' : 'An AI model suggested it.'}
      </p>
      {!c.supported && (c.origin === 'model' || c.status !== 'kept') && (
        <p role="status" className="rounded-lg bg-amber-50 px-2.5 py-2 dark:bg-amber-900/20">
          Something it rested on is no longer on your map{c.status === 'kept' ? ', so the librarian is not told of it. Do you still think so?' : '.'}
        </p>
      )}
      {error && <p role="alert" className="text-red-700 dark:text-red-300">{error}</p>}

      {c.status === 'kept' && (note === null ? c.comment && <p className="border-l-2 border-blue-400 pl-2.5">{c.comment}</p> : (
        <form className="space-y-1" onSubmit={e => { e.preventDefault(); void act(() => acrossQueries.comment(c.id, note)).then(() => setNote(null)) }}>
          <textarea autoFocus aria-label="Your note" rows={3} maxLength={2000} value={note} onChange={e => setNote(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 dark:border-gray-600 dark:bg-gray-900" />
          <button disabled={busy} className={strong}>Save</button> <button type="button" className={quiet} onClick={() => setNote(null)}>Cancel</button>
        </form>
      ))}
      <div className="flex flex-wrap gap-1.5">
        {c.status === 'pending' && c.supported && <>
          <button type="button" disabled={busy} className={strong} onClick={() => review('keep')}>Keep</button>
          <button type="button" disabled={busy} className={strong} onClick={() => review('keep', true)}>Keep, and the question</button>
        </>}
        {!c.supported && !(c.status === 'kept' && c.origin === 'reader') && c.status !== 'rejected' && (
          <button type="button" disabled={busy} className={strong} onClick={() => review('own')}>Keep as my own view</button>
        )}
        {c.status === 'kept' && note === null && <button type="button" className={quiet} onClick={() => setNote(c.comment ?? '')}>{c.comment ? 'Edit your note' : 'Add a note'}</button>}
        {c.status !== 'rejected' && <button type="button" disabled={busy} className={quiet} onClick={() => review('reject')}>{c.status === 'kept' ? 'Remove' : 'Reject'}</button>}
        {c.status !== 'pending' && <button type="button" disabled={busy} className={quiet} onClick={() => review('undo')}>Undo</button>}
      </div>
    </article>
  )
}

function Passage({ p }: { p: AcrossPassage }) {
  return (
    <li className="border-l-2 border-gray-300 pl-2.5 text-gray-600 dark:border-gray-600 dark:text-gray-300">
      {p.excerpt ? `“${unmarked(p.excerpt)}”` : 'You took this passage back.'}
      <span className="block text-xs">
        {p.book && p.evidence && !p.gone ? <a href={readingHref(p.book, p.page, p.evidence)} className={link}>{p.source}{p.page ? `, p. ${p.page}` : ''}</a>
          : p.source ? `${p.source}${p.gone ? ' (in the bin)' : ''}` : 'From a book you no longer have'}
        {p.stale && ' · no longer in the text'}
      </span>
    </li>
  )
}
