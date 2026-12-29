'use client'

import { useState } from 'react'
import { companionQueries, type Belief, type Line } from '@/lib/queries/companion'
import { unmarked } from '@/lib/knowledge/connections'

const small = 'inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors disabled:opacity-50'
const quiet = `${small} text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700`
const muted = 'text-xs leading-relaxed text-gray-500 dark:text-gray-400'

/** What changed its mind, in the words that did. */
const why = (b: Belief) => (b.credit === 'reader' ? <>You said: “{b.credit_words}”</> : <>What I read changed it: “{unmarked(b.credit_words ?? '')}”</>)

/** One thing the companion thinks, how it got there, and what the reader makes of it. */
export default function CompanionNote({ line, onPage, onChanged }: {
  line: Line
  /** Opens a page of the book this came from. */
  onPage?: (page: number) => void
  onChanged: () => Promise<void> | void
}) {
  const { now: b, before } = line
  const [arguing, setArguing] = useState(false)
  const [words, setWords] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const act = async (work: () => Promise<void>) => {
    setBusy(true); setError(null)
    try {
      await work()
      await onChanged()
      setArguing(false); setWords('')
    } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }
  /** An earlier wording may be the one on their map. It stays theirs, and comes off from here. */
  const kept = [b, ...before].find(x => x.entity_id)
  const last = b.reply ? b : before[0]?.reply ? before[0] : null

  return (
    <li className="rounded-xl border border-gray-200 p-3 dark:border-gray-700">
      {b.state === 'withdrawn'
        ? <p className="text-sm text-gray-500 dark:text-gray-400">I no longer think this: <s>{b.statement}</s></p>
        : <p className="text-sm font-medium leading-snug">{b.statement}</p>}
      {b.state === 'withdrawn' && <p className={`mt-1 ${muted}`}>{why(b)}</p>}
      {b.state === 'held' && (
        <>
          <p className="mt-1 text-sm leading-relaxed text-gray-700 dark:text-gray-300">{b.because}</p>
          <p className={`mt-1 ${muted}`}>I would change my mind if: {b.doubt}</p>
        </>
      )}
      <blockquote className={`mt-2 border-l-2 border-gray-300 pl-2.5 dark:border-gray-600 ${muted}`}>
        {unmarked(b.excerpt)}{' '}
        {onPage && <button type="button" onClick={() => onPage(b.page)} className="font-medium text-blue-600 hover:underline dark:text-blue-400">p. {b.page}</button>}
      </blockquote>

      {before.length > 0 && (
        <div className={`mt-2 space-y-1 ${muted}`}>
          {before.map((old, i) => <p key={old.id}>I used to think: {old.statement} {why(i ? before[i - 1] : b)}</p>)}
        </div>
      )}
      {last && (
        <div className="mt-2 space-y-1 rounded-lg bg-gray-100 px-2.5 py-2 text-sm dark:bg-gray-800">
          <p><span className="text-gray-500 dark:text-gray-400">You:</span> {last.reader_words}</p>
          <p><span className="text-gray-500 dark:text-gray-400">Companion:</span> {last.reply}</p>
        </div>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">{error}</p>}

      {arguing ? (
        <form className="mt-2 space-y-2" onSubmit={e => { e.preventDefault(); void act(() => companionQueries.disagree(b.id, words.trim())) }}>
          <textarea autoFocus required rows={3} maxLength={2000} value={words} onChange={e => setWords(e.target.value)} disabled={busy}
            aria-label="How you see it" placeholder="How do you see it, and why?"
            className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100" />
          <button disabled={busy || !words.trim()} className={`${small} bg-blue-600 text-white hover:bg-blue-700`}>{busy ? 'Thinking it over…' : 'Send'}</button>
          <button type="button" disabled={busy} onClick={() => setArguing(false)} className={quiet}>Cancel</button>
        </form>
      ) : (
        <div className="-ml-1 mt-2 flex flex-wrap items-center gap-0.5">
          {b.state === 'held' && (
            <>
              <button type="button" disabled={busy} aria-pressed={b.response === 'agree'} onClick={() => void act(() => companionQueries.review(b.id, b.response === 'agree' && !b.entity_id ? 'undo' : 'agree'))}
                className={b.response === 'agree' ? `${small} bg-gray-200 text-gray-900 dark:bg-gray-600 dark:text-gray-100` : quiet}>I agree</button>
              <button type="button" disabled={busy} onClick={() => setArguing(true)} className={quiet}>I see it differently</button>
            </>
          )}
          {kept ? (
            <>
              <a href={`/knowledge?idea=${kept.entity_id}`} className={`${small} text-blue-600 hover:underline dark:text-blue-400`}>{kept === b ? 'On your map' : 'Earlier version on your map'}</a>
              <button type="button" disabled={busy} onClick={() => void act(() => companionQueries.review(kept.id, 'undo'))} className={quiet}>Take it off</button>
            </>
          ) : b.state === 'held' && (
            <button type="button" disabled={busy} onClick={() => void act(() => companionQueries.review(b.id, 'keep'))} className={quiet}>Add to my map</button>
          )}
        </div>
      )}
    </li>
  )
}
