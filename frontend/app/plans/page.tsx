'use client'

import { aiFetch } from '@/lib/aiFetch'
import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft, BookOpen, Check, Compass, Loader2, RefreshCw, Target, X,
} from 'lucide-react'
import { authedFetch } from '@/lib/authedFetch'
import { supabase } from '@/lib/supabase'
import { classifyImport } from '@/lib/classifyImport'
import { importMarkdownAsBook } from '@/components/upload/importMarkdown'
import type { ContentType } from '@/components/upload/types'

/**
 * Reading plans: say what you want to learn, get an ordered list.
 *
 * ── THE PAGE IS A POLLER, AND IT SAYS SO ──────────────────────────────────
 *
 * A plan is not built in the request that asks for one. It cannot be: the work
 * is minutes of paid search and the Worker drops anything that outlives a
 * response, measured twice (an un-awaited build never ran at all; `waitUntil`
 * ran one ~25s cycle of four and died). So POST writes a row and the timer Worker
 * builds it, which means there is a queue, and the queue is VISIBLE here rather
 * than disguised as a slow request. "Queued" is a different sentence from
 * "working on it" and the reader is owed the true one — if the timer is not
 * running, a plan sits at queued forever, and a spinner that implied progress
 * would make that look like slowness instead of a broken deployment.
 *
 * ── ADOPTION RUNS ON THIS PAGE, ON PURPOSE ────────────────────────────────
 *
 * Adopt = POST /api/fetch-url, then `importMarkdownAsBook`, then PATCH the item
 * with the book id. Three calls from the client instead of one server endpoint,
 * and that is the cheaper shape: it is the SAME path the Add button uses, so a
 * plan-adopted book is byte-for-byte a manually-added one. A server-side adopt
 * would need its own copy of the synthetic File, the anonymous/signed-in split
 * and the two enrichments — components/upload/importMarkdown.ts was extracted
 * precisely because a second copy of that drifts.
 *
 * The item is marked `failed` when the fetch fails, never left `proposed`. A
 * source that cannot be read is a fact about the plan worth keeping: the reader
 * should see "this one is a dead link" rather than press the same button again.
 *
 * ── WHAT THIS PAGE REFUSES TO HIDE ────────────────────────────────────────
 *
 * `searched` against `kept`, the note, and `relevance` per item. A plan with
 * searched=40 kept=0 is a SUCCESSFUL run that found nothing — s.jina.ai answers
 * every query, including deliberate nonsense, so the gate rejecting everything
 * is the system working. Averaging that away, or padding the list to look
 * healthy, would be the one failure this feature cannot survive.
 */

type PlanStatus = 'building' | 'ready' | 'empty' | 'failed'

interface PlanSummary {
  id: string
  goal: string
  title: string | null
  status: PlanStatus
  note: string | null
  searched: number
  kept: number
  created_at: string
}

interface PlanItem {
  id: string
  position: number
  kind: 'source' | 'concept'
  title: string
  url: string | null
  ref: string | null
  why: string | null
  relevance: number | null
  status: 'proposed' | 'adopted' | 'rejected' | 'failed'
  book_id: number | null
  href: string | null
}

/** How often an unfinished plan is re-read. */
const POLL_MS = 5000

export default function PlansPage() {
  const [authed, setAuthed] = useState<boolean | null>(null)
  const [plans, setPlans] = useState<PlanSummary[]>([])
  const [openId, setOpenId] = useState<string | null>(null)
  const [plan, setPlan] = useState<PlanSummary | null>(null)
  const [items, setItems] = useState<PlanItem[]>([])
  const [goal, setGoal] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setAuthed(!!data.session))
  }, [])

  const loadList = useCallback(async () => {
    const res = await authedFetch('/api/plans')
    const data = await res.json()
    if (!res.ok) { setError(data.error ?? 'Could not load your plans'); return }
    setPlans(data.plans ?? [])
  }, [])

  const loadOne = useCallback(async (id: string) => {
    const res = await authedFetch(`/api/plans?id=${encodeURIComponent(id)}`)
    const data = await res.json()
    if (!res.ok) { setError(data.error ?? 'Could not load that plan'); return }
    setPlan(data.plan)
    setItems(data.items ?? [])
  }, [])

  useEffect(() => { if (authed) loadList() }, [authed, loadList])
  useEffect(() => { if (openId) loadOne(openId) }, [openId, loadOne])

  /*
   * Polls only while there is something to wait for, and re-reads the LIST as
   * well as the open plan — a build that finishes changes the summary row the
   * list is showing, and leaving that stale is how a ready plan keeps saying
   * "queued" in one place and "12 items" in another.
   *
   * setTimeout rather than setInterval, chained off the completed load: an
   * interval would stack requests if one were slow, and the slow case here is
   * exactly the case being polled.
   */
  useEffect(() => {
    if (pollRef.current) { clearTimeout(pollRef.current); pollRef.current = null }
    if (!openId || plan?.status !== 'building') return
    pollRef.current = setTimeout(async () => {
      await loadOne(openId)
      await loadList()
    }, POLL_MS)
    return () => { if (pollRef.current) clearTimeout(pollRef.current) }
  }, [openId, plan?.status, items.length, loadOne, loadList])

  const create = async () => {
    const text = goal.trim()
    if (text.length < 4) { setError('Say what you want to learn, in a few words at least.'); return }
    setBusy('create'); setError(null)
    try {
      const res = await authedFetch('/api/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: text }),
      })
      const data = await res.json()
      /*
       * 409 is not an error to show as one. The route allows one build at a
       * time per reader — each is a minute of paid searches and a
       * double-submitting button would bill twice — and it hands back the id of
       * the one already going, so the useful response is to open it.
       */
      if (res.status === 409 && data.id) { setOpenId(data.id); await loadList(); return }
      if (!res.ok) { setError(data.error ?? 'Could not start a plan'); return }
      setGoal('')
      setOpenId(data.id)
      await loadList()
    } finally {
      setBusy(null)
    }
  }

  const rebuild = async (id: string) => {
    setBusy(`rebuild:${id}`); setError(null)
    try {
      const res = await authedFetch('/api/plans', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, rebuild: true }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Could not rebuild'); return }
      await loadOne(id); await loadList()
    } finally {
      setBusy(null)
    }
  }

  const mark = async (item: PlanItem, status: PlanItem['status'], bookId?: number) => {
    const res = await authedFetch('/api/plans', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId: item.id, status, ...(bookId ? { bookId } : {}) }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(data.error ?? 'Could not record that')
    }
    // Patched locally rather than re-fetching the plan: the server has agreed,
    // and a round trip here would make a one-field change feel like a reload.
    setItems(prev => prev.map(i =>
      i.id === item.id ? { ...i, status, book_id: bookId ?? i.book_id } : i))
  }

  /**
   * Fetch the source and put it in the library.
   *
   * The same three steps the Add button takes, in the same order, through the
   * same functions. `sourceUrl` is threaded so the book remembers where it came
   * from, and the content type is DERIVED from the fetch type plus the host
   * rather than guessed — lib/classifyImport exists because the same Hacker
   * News link was becoming a forum thread one way and a novel the other.
   */
  const adopt = async (item: PlanItem) => {
    if (!item.url) return
    setBusy(`adopt:${item.id}`); setError(null)
    try {
      const res = await aiFetch('/api/fetch-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: item.url }),
      })
      const data = await res.json()
      if (!res.ok || data.error) throw new Error(data.error ?? `Could not read that page (${res.status})`)
      if (typeof data.markdown !== 'string' || data.markdown.length < 100) {
        /*
         * A feed or a PDF, not an article. Both are real answers from
         * /api/fetch-url and neither is something this page can import in one
         * click — a feed is a subscription and a PDF needs a processing method
         * chosen. Sent to the upload page with the URL rather than failed
         * silently, because the source is fine and only this shortcut does not
         * fit it.
         */
        throw new Error(
          data.type === 'rss' || data.type === 'pdf'
            ? `That one is ${data.type === 'rss' ? 'a feed' : 'a PDF'} — open it from the Add page, where you can choose how to bring it in.`
            : 'That page had nothing readable on it.')
      }
      const derived = classifyImport({ fetchType: data.type, sourceUrl: item.url })
      const book = await importMarkdownAsBook({
        markdown: data.markdown,
        title: (data.title || item.title).slice(0, 300),
        contentType: (derived ?? 'essay') as ContentType,
        // This page is behind a sign-in gate, so there is no anonymous path to
        // take: a plan is a stored row and an anonymous reader has nowhere to
        // keep one.
        useLocalStorage: false,
        source: 'plan',
        sourceUrl: item.url,
      })
      await mark(item, 'adopted', book.id)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not adopt that'
      setError(msg)
      // Recorded on the row, not just shown. See the header: a dead source is
      // a fact about the plan, and leaving it `proposed` invites the same click.
      await mark(item, 'failed').catch(() => {})
    } finally {
      setBusy(null)
    }
  }

  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 size={20} className="animate-spin text-gray-400" />
      </div>
    )
  }

  if (authed === false) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 dark:bg-gray-900">
        <p className="text-sm text-gray-600 dark:text-gray-300">
          <Link href="/auth/login" className="text-sky-600 hover:underline dark:text-sky-400">Sign in</Link>
          {' '}to make a reading plan — it takes a couple of minutes to build, so it has to be
          kept somewhere you can come back to.
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
        <div className="mx-auto max-w-4xl px-4 py-4">
          <Link href="/" className="mb-2 inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <ArrowLeft size={12} /> Home
          </Link>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="flex items-center gap-2">
              <Target size={18} className="text-emerald-500" />
              <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Reading plans</h1>
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              — a goal in, an ordered list out
            </span>
          </div>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-gray-500 dark:text-gray-400">
            Where your goal lands on ground the concept map already covers, the plan sends you
            there instead of searching the web for a worse explanation of the same thing. The
            rest is searched and filtered, and nothing is added to your library until you say so.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-5">
        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300">
            <span className="flex-1">{error}</span>
            <button onClick={() => setError(null)} aria-label="Dismiss"><X size={12} /></button>
          </div>
        )}

        {/* ── Ask for one ─────────────────────────────────────────────── */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <label htmlFor="plan-goal" className="block text-xs font-medium text-gray-700 dark:text-gray-300">
            What do you want to learn?
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              id="plan-goal"
              value={goal}
              onChange={e => setGoal(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !busy) create() }}
              maxLength={500}
              placeholder="the maths I need for 3D modelling"
              className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            />
            <button
              onClick={create}
              disabled={busy === 'create' || goal.trim().length < 4}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {busy === 'create' ? <Loader2 size={14} className="animate-spin" /> : <Compass size={14} />}
              Build a plan
            </button>
          </div>
          <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
            Takes a couple of minutes — several web searches and two model calls. You can leave
            the page; it keeps building.
          </p>
        </div>

        {/* ── The open plan ───────────────────────────────────────────── */}
        {plan && (
          <div className="mb-6 rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
            <div className="flex flex-wrap items-start gap-2 border-b border-gray-100 p-4 dark:border-gray-700">
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {plan.title ?? plan.goal}
                </h2>
                {plan.title && (
                  <p className="mt-0.5 truncate text-xs text-gray-400 dark:text-gray-500">{plan.goal}</p>
                )}
                {/*
                  * The counters, always, not only when they look good. `kept`
                  * far below `searched` is the expected shape for a niche goal
                  * and the pair is what distinguishes "we looked and nothing
                  * qualified" from "the builder broke".
                  */}
                {plan.status !== 'building' && (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {plan.searched} result{plan.searched === 1 ? '' : 's'} seen, {plan.kept} kept
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={plan.status} />
                {plan.status !== 'building' && (
                  <button
                    onClick={() => rebuild(plan.id)}
                    disabled={busy === `rebuild:${plan.id}`}
                    title="Search again from scratch. Costs what the first build cost."
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-2 py-1 text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    {busy === `rebuild:${plan.id}`
                      ? <Loader2 size={12} className="animate-spin" />
                      : <RefreshCw size={12} />}
                    Rebuild
                  </button>
                )}
                <button onClick={() => { setOpenId(null); setPlan(null); setItems([]) }} aria-label="Close">
                  <X size={14} className="text-gray-400" />
                </button>
              </div>
            </div>

            {plan.note && (
              <p className="border-b border-gray-100 p-4 text-xs leading-relaxed text-gray-600 dark:border-gray-700 dark:text-gray-300">
                {plan.note}
              </p>
            )}

            {plan.status === 'building' && (
              <div className="flex items-center gap-2 p-4 text-xs text-gray-500 dark:text-gray-400">
                <Loader2 size={14} className="animate-spin" />
                {/*
                  * "Queued" rather than "building", because that is what it is
                  * until a timer picks the row up — up to a minute away. See
                  * the header on why the queue is stated rather than hidden.
                  */}
                Queued. The searches take a couple of minutes once they start.
              </div>
            )}

            {items.length > 0 && (
              <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                {items.map(item => (
                  <li key={item.id} className="flex flex-wrap items-start gap-3 p-4">
                    <span className="mt-0.5 shrink-0 text-gray-300 dark:text-gray-600">
                      {item.kind === 'concept'
                        ? <Compass size={14} className="text-sky-500" />
                        : <BookOpen size={14} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      {item.href
                        ? (
                          <a
                            href={item.href}
                            target={item.kind === 'concept' ? undefined : '_blank'}
                            rel="noopener noreferrer"
                            className="text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
                          >
                            {item.title}
                          </a>
                        )
                        : <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.title}</span>}
                      {item.why && (
                        <p className="mt-0.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{item.why}</p>
                      )}
                      {/*
                        * Per item, never averaged. One strong source among nine
                        * weak ones is the thing worth seeing, and a mean hides
                        * exactly that.
                        */}
                      {item.relevance !== null && (
                        <p className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">
                          relevance {item.relevance.toFixed(2)}
                        </p>
                      )}
                    </div>

                    {item.kind === 'source' && (
                      <div className="flex shrink-0 items-center gap-1.5">
                        {item.status === 'proposed' && (
                          <>
                            <button
                              onClick={() => adopt(item)}
                              disabled={busy === `adopt:${item.id}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-2 py-1 text-xs font-medium text-white hover:bg-sky-700 disabled:opacity-50"
                            >
                              {busy === `adopt:${item.id}`
                                ? <Loader2 size={12} className="animate-spin" />
                                : <BookOpen size={12} />}
                              Add
                            </button>
                            <button
                              onClick={() => mark(item, 'rejected').catch(e => setError(e.message))}
                              title="Not for me"
                              className="rounded-lg border border-gray-300 px-2 py-1 text-xs text-gray-500 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
                            >
                              <X size={12} />
                            </button>
                          </>
                        )}
                        {item.status === 'adopted' && (
                          <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                            <Check size={12} />
                            {item.book_id
                              ? <Link href={`/books/${item.book_id}`} className="hover:underline">In your library</Link>
                              : 'Added'}
                          </span>
                        )}
                        {item.status === 'rejected' && (
                          <button
                            onClick={() => mark(item, 'proposed').catch(e => setError(e.message))}
                            className="text-xs text-gray-400 hover:underline dark:text-gray-500"
                          >
                            Dismissed — undo
                          </button>
                        )}
                        {item.status === 'failed' && (
                          <button
                            onClick={() => adopt(item)}
                            disabled={busy === `adopt:${item.id}`}
                            className="text-xs text-amber-600 hover:underline dark:text-amber-400"
                          >
                            Could not be read — try again
                          </button>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* ── Previous plans ──────────────────────────────────────────── */}
        {plans.length > 0 && (
          <div>
            <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
              Your plans
            </h2>
            <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white dark:divide-gray-700 dark:border-gray-700 dark:bg-gray-800">
              {plans.map(p => (
                <li key={p.id}>
                  <button
                    onClick={() => setOpenId(p.id)}
                    className={`flex w-full items-center gap-3 p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 ${
                      p.id === openId ? 'bg-gray-50 dark:bg-gray-700/50' : ''}`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-gray-900 dark:text-gray-100">
                        {p.title ?? p.goal}
                      </span>
                      <span className="block text-xs text-gray-400 dark:text-gray-500">
                        {new Date(p.created_at).toLocaleDateString()}
                      </span>
                    </span>
                    <StatusBadge status={p.status} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {plans.length === 0 && !plan && (
          <p className="text-xs text-gray-400 dark:text-gray-500">
            No plans yet. Name something you want to learn above.
          </p>
        )}
      </div>
    </div>
  )
}

/**
 * `empty` is its own badge and not a shade of failure.
 *
 * It means the build worked and the gate rejected everything, which is a
 * legitimate terminal state the schema goes out of its way to represent.
 * Colouring it red would teach the reader that a careful refusal is a
 * malfunction — the opposite of what the counters next to it are for.
 */
function StatusBadge({ status }: { status: PlanStatus }) {
  const style: Record<PlanStatus, string> = {
    building: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
    ready: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    empty: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    failed: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  }
  const label: Record<PlanStatus, string> = {
    building: 'queued', ready: 'ready', empty: 'nothing qualified', failed: 'failed',
  }
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${style[status]}`}>
      {label[status]}
    </span>
  )
}
