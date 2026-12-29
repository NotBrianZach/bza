'use client'

import { useCallback, useEffect, useState } from 'react'
import { Loader2, MessageCircle } from 'lucide-react'
import CompanionNote from '@/components/knowledge/CompanionNote'
import { companionQueries, type Line, type Moment } from '@/lib/queries/companion'
import type { Section } from '@/lib/knowledge/sections'

/** As the server: a run nobody has touched for this long was cut off. */
const STALE = 3 * 60_000

/**
 * A chapter, read by two. The reader writes what they took from it, the companion
 * writes its own without seeing that, and then each sees the other's.
 */
export default function ReadTogether({ bookId, section, name, onNavigate, onDiscuss }: {
  bookId: number; section: Section
  /** "this chapter", "these pages" */
  name: string
  onNavigate?: (page: number) => void
  onDiscuss: (prompt: string) => void
}) {
  const saved = `companion-draft:${bookId}:${section.start}`
  const [found, setFound] = useState<{ moment: Moment; notes: Line[] } | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [writing, setWriting] = useState(false)
  const [take, setTake] = useState('')
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try { setFound(await companionQueries.moment(bookId, section.start)); setState('ready') } catch { setState('failed') }
  }, [bookId, section.start])
  useEffect(() => {
    void load()
    try { const d = localStorage.getItem(saved); if (d) { setTake(d); setWriting(true) } } catch {}
  }, [load, saved])

  const moment = found?.moment
  const elsewhere = moment?.status === 'running' && !status && Date.now() - Date.parse(moment.updated_at) < STALE
  useEffect(() => {
    if (!elsewhere) return
    const t = setInterval(() => { void load() }, 4000)
    return () => clearInterval(t)
  }, [elsewhere, load])

  const write = (v: string) => {
    setTake(v)
    try { if (v) localStorage.setItem(saved, v); else localStorage.removeItem(saved) } catch {}
  }
  const go = async (words: string) => {
    setError(null); setStatus('Starting…')
    try {
      await companionQueries.readTogether({ bookId, page: section.startPage, take: words }, setStatus)
      write('')
    } catch (e) { setError((e as Error).message) }
    await load()
    setStatus(null)
  }

  if (state === 'loading') return null
  const working = status ?? (elsewhere ? 'Your companion is still reading…' : null)
  const quote = (text: string) => <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-gray-700 dark:text-gray-300">{text}</p>

  return (
    <section aria-label="Read together" className="space-y-3">
      <div>
        <h4 className="text-sm font-semibold">Read together</h4>
        {!moment && <p className="text-xs text-gray-500 dark:text-gray-400">Say what you took from {name}. Your companion writes its own thoughts without seeing yours, then you compare.</p>}
      </div>
      {state === 'failed' && <p role="alert" className="text-sm">Your companion’s notes could not be loaded. <button type="button" onClick={() => void load()} className="underline">Try again</button></p>}
      {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}

      {state === 'ready' && !moment && !working && (writing ? (
        <form className="space-y-2" onSubmit={e => { e.preventDefault(); void go(take.trim()) }}>
          <textarea required rows={4} maxLength={4000} value={take} onChange={e => write(e.target.value)} aria-label="What you took from it"
            placeholder="What stayed with you? What do you doubt?"
            className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100" />
          <button disabled={!take.trim()} className="btn btn-primary w-full justify-center text-sm">Compare notes</button>
          <p className="text-xs text-gray-500 dark:text-gray-400">What you write and {name} go to an online AI model. You cannot change it once you have compared.</p>
        </form>
      ) : (
        <button type="button" onClick={() => setWriting(true)} className="btn btn-secondary w-full justify-center text-sm">Write what you took from it</button>
      ))}

      {moment && <div><h5 className="text-xs font-medium text-gray-500 dark:text-gray-400">You wrote</h5>{quote(moment.reader_take)}</div>}
      {working && <p role="status" className="flex items-center gap-2 text-sm"><Loader2 size={16} className="flex-shrink-0 animate-spin" /> {working}</p>}
      {moment && moment.status !== 'ready' && !working && (
        <button type="button" onClick={() => void go(moment.reader_take)} className="btn btn-primary w-full justify-center text-sm">Ask your companion again</button>
      )}

      {moment?.status === 'ready' && (
        <>
          <div>
            <h5 className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">Your companion thinks</h5>
            <ul className="space-y-2">{found!.notes.map(l => <CompanionNote key={l.now.id} line={l} onChanged={load} onPage={l.now.moment.book_id === bookId ? onNavigate : undefined} />)}</ul>
          </div>
          {(moment.shared || moment.difference) && (
            <div><h5 className="text-xs font-medium text-gray-500 dark:text-gray-400">Side by side</h5>
              {moment.shared && quote(moment.shared)}{moment.difference && quote(moment.difference)}</div>
          )}
          {moment.recall && <div><h5 className="text-xs font-medium text-gray-500 dark:text-gray-400">It reminded your companion of something</h5>{quote(moment.recall)}</div>}
          {moment.question && (
            <div><h5 className="text-xs font-medium text-gray-500 dark:text-gray-400">A question for you both</h5>{quote(moment.question)}
              <button type="button" onClick={() => onDiscuss(`Let us think about this together, from ${moment.book_title}: ${moment.question}`)}
                className="-ml-2 inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"><MessageCircle size={12} /> Discuss</button>
            </div>
          )}
          <a href="/knowledge?companion=1" className="block text-xs font-medium text-blue-600 hover:underline dark:text-blue-400">See your companion’s notebook</a>
        </>
      )}
    </section>
  )
}
