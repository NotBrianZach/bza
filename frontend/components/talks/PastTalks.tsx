'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ChevronRight, Loader2 } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { PromptInput } from '../PromptInput'
import { linkToConcept, MOST_TALKS, readTalk, talksWith, type Said, type Talk, type Who } from '@/lib/queries/talks'
import { openerQueries } from '@/lib/queries/opener'

const link = 'text-sm text-blue-600 hover:underline dark:text-blue-400'
const date = (at: string) => new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: new Date(at).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' })

/** Conversations already had with one of them, latest first. Each opens where it stands. */
export default function PastTalks({ who, name, none, onContinue }: {
  who: Who
  /** What to call them, beside what they said. */
  name: string
  /** Shown when there are none yet. */
  none: React.ReactNode
  /** Carries on a conversation that belongs to no book. */
  onContinue?: (conversation: number, said: Said[]) => void
}) {
  const [talks, setTalks] = useState<Talk[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  const [find, setFind] = useState('')
  const load = useCallback(async () => {
    try { setTalks(await talksWith(who)); setFailed(false) } catch { setFailed(true) }
  }, [who])
  useEffect(() => { void load() }, [load])

  if (failed && !talks) return <p role="alert" className="p-4 text-sm">Your conversations could not be loaded. <button type="button" className="underline" onClick={() => void load()}>Try again</button></p>
  if (!talks) return <p role="status" className="flex items-center gap-2 p-4 text-sm text-gray-500 dark:text-gray-400"><Loader2 size={14} className="animate-spin" /> Loading…</p>
  if (!talks.length) return <div className="p-4 text-sm text-gray-600 dark:text-gray-300">{none}</div>
  const words = find.trim().toLowerCase()
  const shown = words ? talks.filter(t => `${t.title} ${t.said?.map(s => s.text).join(' ') ?? ''}`.toLowerCase().includes(words)) : talks
  return (
    <div>
      {talks.length > 8 && (
        <div className="p-3">
          <input type="search" value={find} onChange={e => setFind(e.target.value)} aria-label="Find a conversation by its title" placeholder="Find by title…" className="input w-full py-2 text-sm" />
        </div>
      )}
      <ul className="divide-y divide-gray-100 dark:divide-gray-800">
        {shown.map(t => (
          <li key={t.key}>
            <button type="button" aria-expanded={open === t.key} onClick={() => setOpen(o => (o === t.key ? null : t.key))}
              className="flex w-full items-center gap-2 px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50">
              <span className="min-w-0 flex-1">
                <span className={`block text-sm text-gray-900 dark:text-gray-100 ${open === t.key ? '' : 'line-clamp-2'}`}>{t.title}</span>
                <span className="block text-xs text-gray-500 dark:text-gray-400">{t.place}, {date(t.at)}</span>
              </span>
              <ChevronRight size={16} aria-hidden="true" className={`flex-shrink-0 text-gray-400 transition-transform ${open === t.key ? 'rotate-90' : ''}`} />
            </button>
            {open === t.key && <OneTalk talk={t} name={name} onContinue={onContinue} onChanged={load} />}
          </li>
        ))}
      </ul>
      {!shown.length && <p className="px-4 pb-4 text-sm text-gray-500 dark:text-gray-400">None with that in the title.</p>}
      {talks.length >= MOST_TALKS && <p className="p-4 text-xs text-gray-500 dark:text-gray-400">Older ones are in your data export, in Settings.</p>}
    </div>
  )
}

function OneTalk({ talk, name, onContinue, onChanged }: { talk: Talk; name: string; onContinue?: (conversation: number, said: Said[]) => void; onChanged: () => Promise<void> }) {
  const [read, setRead] = useState<Said[] | null>(null)
  const [concept, setConcept] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [words, setWords] = useState('')
  const [busy, setBusy] = useState(false)
  const { conversation, opener } = talk
  const load = useCallback(async () => {
    if (conversation === undefined) return
    setError(null)
    try { const r = await readTalk(conversation); setRead(r.said); setConcept(r.concept) } catch { setError('This one could not be loaded.') }
  }, [conversation])
  useEffect(() => { void load() }, [load])

  const answer = async () => {
    const said = words.trim()
    if (!opener || !said || busy) return
    setBusy(true); setError(null)
    try { await openerQueries.answer(opener, said); setWords(''); await onChanged() } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }
  const said = talk.said ?? read
  const href = talk.href ?? (concept ? linkToConcept(concept) : null)
  return (
    <div className="space-y-3 px-4 pb-4">
      {!said && !error && <p role="status" className="text-sm text-gray-500 dark:text-gray-400">Loading…</p>}
      {said?.map((s, i) => (
        <div key={i} className={s.who === 'reader' ? 'border-l-2 border-gray-300 pl-3 dark:border-gray-600' : ''}>
          <p className="text-xs text-gray-500 dark:text-gray-400">{s.who === 'reader' ? 'You' : name}</p>
          {s.who === 'reader' ? <p className="whitespace-pre-wrap break-words text-sm text-gray-600 dark:text-gray-300">{s.text}</p> : (
            <div className="prose prose-sm max-w-none break-words dark:prose-invert prose-p:my-1.5">
              <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>{s.text}</ReactMarkdown>
            </div>
          )}
        </div>
      ))}
      {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error} {!said && <button type="button" className="underline" onClick={() => void load()}>Try again</button>}</p>}
      {opener && <PromptInput value={words} onChange={setWords} onSend={() => void answer()} sending={busy} disabled={busy} placeholder="Say more…" sendLabel="Send" compactWhenIdle />}
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {onContinue && conversation !== undefined && read && <button type="button" className={link} onClick={() => onContinue(conversation, read)}>Carry on with this</button>}
        {href && <Link href={href.to} className={link}>{href.label}</Link>}
      </div>
    </div>
  )
}
