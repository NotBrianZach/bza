'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Loader2, Pause, Play, RotateCcw, X } from 'lucide-react'
import { knowledgeQueries } from '@/lib/queries/knowledge'
import { about, MAX_BUDGET, suggestedBudget } from '@/lib/knowledge/estimate'
import type { Batch, BookQueueState } from '@/lib/knowledge/types'

/**
 * Reading the rest of the book, a chapter at a time.
 *
 * Says what it will cost and where the text goes before anything is sent, and
 * nothing is sent until the reader starts it. It goes on with the page closed.
 */

const POLL = 5_000
/** The computer asks every 15 seconds, or every minute while it is thinking. */
const AWAY = 2 * 60_000

const small = 'inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors disabled:opacity-50'
const quiet = `${small} text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700`
const strong = `${small} bg-blue-600 text-white hover:bg-blue-700`
const dim = 'text-xs text-gray-500 dark:text-gray-400'
const field = 'rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 py-1 text-sm text-gray-900 dark:text-gray-100'
const money = (n: number) => (n > 0 && n < 0.01 ? 'under $0.01' : `$${n.toFixed(2)}`)
const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export default function BookQueue({ bookId, onOpen, onRead }: {
  bookId: number
  /** Go to the chapter starting on this page. */
  onOpen: (page: number) => void
  /** Another chapter is ready. */
  onRead: () => void
}) {
  const [q, setQ] = useState<BookQueueState | null>(null)
  const [left, setLeft] = useState<BookQueueState['left'] | null>(null)
  const [planning, setPlanning] = useState(false)
  const [provider, setProvider] = useState<Batch['provider']>('cloud')
  const [budget, setBudget] = useState('')
  const [token, setToken] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const ready = useRef<number | null>(null)
  const told = useRef(onRead)
  told.current = onRead

  const load = useCallback(async (plan = false) => {
    const next = await knowledgeQueries.queue(bookId, plan)
    setQ(next)
    if (next.left) { setLeft(next.left); setBudget(suggestedBudget(next.left.characters).toFixed(2)) }
    const n = next.items.filter(i => i.state === 'ready').length
    if (ready.current !== null && n > ready.current) told.current()
    ready.current = n
  }, [bookId])

  // Quiet about failing: this is below the chapter, and is asked for again.
  useEffect(() => { void load().catch(() => {}) }, [load])
  const batch = q?.batch
  const running = q?.items.filter(i => i.state === 'running') ?? []
  const open = batch?.state === 'active' || batch?.state === 'paused'
  const watching = batch?.state === 'active' || running.length > 0 || (planning && provider === 'local')
  useEffect(() => {
    if (!watching) return
    const t = setInterval(() => { if (!document.hidden) void load().catch(() => {}) }, POLL)
    return () => clearInterval(t)
  }, [watching, load])

  // To go on after reaching the limit, it has to be raised from what it was.
  const limited = batch?.state === 'paused' ? batch.budget : null
  useEffect(() => { if (limited !== null) setBudget(Number(limited).toFixed(2)) }, [limited])

  const act = async (work: () => Promise<unknown>) => {
    setBusy(true); setError(null)
    try { await work(); await load() } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }
  const plan = () => { setPlanning(true); setLeft(null); void act(() => load(true)) }

  if (!q) return null
  const items = q.items
  const done = items.filter(i => i.state === 'ready')
  const broken = items.filter(i => i.state === 'failed')
  const spent = items.reduce((n, i) => n + Number(i.spent), 0)
  const amount = Number(budget)
  const amountOk = amount > 0 && amount <= MAX_BUDGET
  const seen = q.worker?.last_seen_at ? Date.now() - Date.parse(q.worker.last_seen_at) < AWAY : false
  const limit = (
    <label className="flex items-center gap-1.5 text-sm">Stop at $
      <input type="number" inputMode="decimal" min="0.01" max={MAX_BUDGET} step="0.01" value={budget} onChange={e => setBudget(e.target.value)} className={`${field} w-20`} aria-label="Most to spend, in dollars" />
    </label>
  )
  const computer = (
    <div className={`${dim} space-y-2`}>
      <p role="status">{seen ? `Your computer is connected, with ${q.worker!.model}.`
        : q.worker?.last_seen_at ? 'Your computer is not connected. Chapters wait until it is.' : 'Your computer has not connected yet.'}</p>
      {token && (
        <div className="space-y-1 text-gray-700 dark:text-gray-300">
          <p>With a model server such as Ollama running, and Node installed:</p>
          <pre className="overflow-x-auto rounded-lg bg-gray-100 dark:bg-gray-900 p-2">{`curl -O ${window.location.origin}/knowledge-worker.mjs\nnode knowledge-worker.mjs`}</pre>
          <p>It asks for this key, which is not shown again:</p>
          <pre className="overflow-x-auto rounded-lg bg-gray-100 dark:bg-gray-900 p-2 select-all">{token}</pre>
        </div>
      )}
      <div className="-ml-1 flex flex-wrap">
        <button type="button" disabled={busy} className={quiet} onClick={() => act(async () => setToken(await knowledgeQueries.workerKey()))}>{q.worker ? 'Make a new key' : 'Set up my computer'}</button>
        {q.worker && <button type="button" disabled={busy} className={quiet} onClick={() => act(async () => { await knowledgeQueries.forgetWorker(); setToken(null) })}>Forget this computer</button>}
      </div>
    </div>
  )

  return (
    <section aria-label="The rest of this book" className="space-y-2 border-t border-gray-200 dark:border-gray-700 pt-4">
      <h4 className="text-sm font-semibold">The rest of this book</h4>
      {error && <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-900/20 px-3 py-2 text-sm text-red-700 dark:text-red-300">{error}</p>}

      {batch && (open || items.length > 0) && !planning && (
        <>
          <p role="status" className="text-sm">
            {batch.state === 'active' ? 'Reading. ' : batch.state === 'paused' ? 'Paused. ' : batch.state === 'cancelled' ? 'Stopped. ' : ''}
            {done.length} of {count(items.length, 'chapter')} read
            {batch.provider === 'cloud' && <span className={dim}> · {money(spent)} spent{open && batch.budget !== null ? ` of ${money(Number(batch.budget))}` : ''}</span>}
          </p>
          {batch.note && <p className="text-sm text-gray-700 dark:text-gray-300">{batch.note}</p>}
          {batch.state === 'paused' && running.length > 0 && <p className={dim}>{count(running.length, 'chapter')} already being read will still finish.</p>}
          {batch.state === 'cancelled' && batch.provider === 'cloud' && <p className={dim}>What was already being asked when you stopped is still charged.</p>}
          {batch.state === 'active' && <p className={dim}>You can close this page.</p>}
          {open && batch.provider === 'local' && computer}

          <ul className="space-y-1 text-sm">
            {items.filter(i => i.state !== 'queued' && i.state !== 'cancelled').map(i => (
              <li key={i.id} className="flex items-start gap-2">
                {i.state === 'ready' ? <Check size={15} className="mt-0.5 flex-shrink-0 text-green-600" aria-label="Read" />
                  : i.state === 'failed' ? <X size={15} className="mt-0.5 flex-shrink-0 text-red-600" aria-label="Failed" />
                  : <Loader2 size={15} className="mt-0.5 flex-shrink-0 animate-spin" aria-label="Being read" />}
                <span className="min-w-0">
                  {i.state === 'ready'
                    ? <button onClick={() => onOpen(i.start_page)} className="text-left font-medium text-blue-600 dark:text-blue-400 hover:underline">{i.section_title}</button>
                    : i.section_title}
                  {i.state === 'failed' && i.error && <span className={`block ${dim}`}>{i.error}</span>}
                </span>
              </li>
            ))}
          </ul>
          {batch.state === 'active' && items.some(i => i.state === 'queued' && i.error) && <p className={dim}>Some did not work the first time and will be tried again shortly.</p>}

          {batch.state === 'paused' && batch.provider === 'cloud' && limit}
          <div className="-ml-1 flex flex-wrap gap-0.5">
            {batch.state === 'active' && <button disabled={busy} className={quiet} onClick={() => act(() => knowledgeQueries.changeQueue(batch.id, 'pause'))}><Pause size={12} /> Pause</button>}
            {batch.state === 'paused' && (
              <button disabled={busy || (budget !== '' && !amountOk)} className={strong}
                onClick={() => act(() => knowledgeQueries.changeQueue(batch.id, 'resume', batch.provider === 'cloud' && budget ? amount : undefined))}><Play size={12} /> Continue</button>
            )}
            {open && <button disabled={busy} className={quiet} onClick={() => act(() => knowledgeQueries.changeQueue(batch.id, 'cancel'))}><X size={12} /> Stop</button>}
            {broken.length > 0 && batch.state !== 'cancelled' && (
              <button disabled={busy} className={quiet} onClick={() => act(() => knowledgeQueries.changeQueue(batch.id, 'retry'))}><RotateCcw size={12} /> Try {broken.length === 1 ? 'that one' : `those ${broken.length}`} again</button>
            )}
          </div>
        </>
      )}

      {!open && !planning && <button disabled={busy} onClick={plan} className={quiet}>{batch ? 'See what is left' : 'Analyze the rest of it…'}</button>}

      {!open && planning && (!left ? busy && <Loader2 size={16} className="animate-spin text-gray-400" aria-label="Looking" />
        : left.chapters === 0 ? <p className="text-sm">Every chapter has been read.</p> : (
          <form className="space-y-3" onSubmit={e => {
            e.preventDefault()
            void act(async () => {
              await knowledgeQueries.startQueue({ bookId, provider, ...(provider === 'cloud' ? { budget: amount } : {}) })
              setPlanning(false); ready.current = null
            })
          }}>
            <p className="text-sm">{count(left.chapters, 'chapter')} not read yet. Each is ready to review as soon as it is done.</p>
            <fieldset className="space-y-1 text-sm">
              <legend className="sr-only">What reads it</legend>
              <label className="flex items-center gap-2"><input type="radio" checked={provider === 'cloud'} onChange={() => setProvider('cloud')} /> Online, about {money(about(left.characters))}</label>
              <label className="flex items-center gap-2"><input type="radio" checked={provider === 'local'} onChange={() => setProvider('local')} /> A model on my computer, free</label>
            </fieldset>
            {provider === 'cloud' ? (
              <>
                {limit}
                <p className={dim}>The text of these chapters goes to an online AI model. No chapter starts that could go over your limit.</p>
              </>
            ) : (
              <>
                <p className={dim}>None of these chapters goes to an online AI model. Ideas you then keep join your map, which the librarian and later online readings do see.</p>
                {computer}
              </>
            )}
            <div className="flex gap-1">
              <button disabled={busy || (provider === 'cloud' && !amountOk)} className={strong}>Start</button>
              <button type="button" className={quiet} onClick={() => setPlanning(false)}>Cancel</button>
            </div>
          </form>
        ))}
    </section>
  )
}
