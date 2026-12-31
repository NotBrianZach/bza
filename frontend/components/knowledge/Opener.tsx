'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, GraduationCap, MessageCircle, RefreshCw } from 'lucide-react'
import { PromptInput } from '../PromptInput'
import { FRESH_MS, MOST_TURNS, type Voice } from '@/lib/knowledge/opener'
import { openerQueries, type Opener as Asked } from '@/lib/queries/opener'

const WHO: Record<Voice, { name: string; icon: typeof BookOpen }> = {
  companion: { name: 'Your buddy', icon: MessageCircle },
  tutor: { name: 'Your tutor', icon: GraduationCap },
  librarian: { name: 'Your librarian', icon: BookOpen },
}
const quiet = 'underline hover:no-underline disabled:opacity-50'

/**
 * One question to start from, answered where it stands. With `link`, about a
 * connection the reader drew. With `voice`, from that one, and `none` is shown
 * when it has nothing to go on.
 */
export default function Opener({ link, voice, none = null, onChanged }: { link?: string; voice?: Voice; none?: React.ReactNode; onChanged?: () => void }) {
  const [asked, setAsked] = useState<Asked | null>(null)
  const [words, setWords] = useState('')
  const [busy, setBusy] = useState<'thinking' | 'answering' | null>('thinking')
  const [error, setError] = useState<string | null>(null)
  const [kept, setKept] = useState(false)
  const [unmapped, setUnmapped] = useState(false)
  useEffect(() => { if (!link) void openerQueries.mapEmpty().then(setUnmapped, () => {}) }, [link])

  const start = useCallback(async (another = false) => {
    setBusy('thinking'); setError(null)
    try {
      const now = another ? null : await openerQueries.latest(link, voice)
      if (now && (link || Date.now() - Date.parse(now.created_at) < FRESH_MS)) setAsked(now)
      else {
        const id = await openerQueries.ask({ link, another, voice })
        setAsked(id ? await openerQueries.latest(link, voice) : null)
        setKept(false); setWords('')
      }
    } catch (e) { setError((e as Error).message) }
    setBusy(null)
  }, [link, voice])
  useEffect(() => { void start() }, [start])

  const send = async () => {
    const said = words.trim()
    if (!asked || !said || busy) return
    setBusy('answering'); setError(null)
    try {
      await openerQueries.answer(asked.id, said)
      setWords('')
      setAsked(await openerQueries.latest(link, voice))
    } catch (e) { setError((e as Error).message) }
    setBusy(null)
  }

  // Nothing to go on yet: an empty library.
  if (!asked && !busy && !error) return <>{none}</>
  const { name, icon: Icon } = WHO[asked?.voice ?? 'companion']
  const theirs = asked?.turns.filter(t => t.who === 'reader') ?? []
  return (
    <section aria-label="A question for you" className={`space-y-3 rounded-2xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 ${link ? 'p-3' : 'mb-5 p-4 sm:p-5'}`}>
      {asked && (
        <>
          <p className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400"><Icon size={16} aria-hidden="true" /> {name}</p>
          <p className={`text-gray-900 dark:text-gray-100 ${link ? 'text-base' : 'text-lg leading-snug sm:text-xl'}`}>{asked.question}</p>
          {asked.turns.map((t, i) => (
            <p key={i} className={`whitespace-pre-wrap text-base ${t.who === 'reader' ? 'border-l-2 border-gray-300 pl-3 text-gray-600 dark:border-gray-600 dark:text-gray-300' : 'text-gray-900 dark:text-gray-100'}`}>
              <span className="sr-only">{t.who === 'reader' ? 'You: ' : `${name}: `}</span>{t.text}
            </p>
          ))}
          {asked.turns.length < MOST_TURNS && (
            <PromptInput value={words} onChange={setWords} onSend={() => void send()} sending={busy === 'answering'} disabled={!!busy}
              placeholder={asked.turns.length ? 'Say more…' : 'What do you think?'} sendLabel="Send" compactWhenIdle />
          )}
        </>
      )}
      {busy === 'thinking' && <p role="status" className="text-sm text-gray-500 dark:text-gray-400">Thinking of something to ask you…</p>}
      {error && <p role="alert" className={`text-sm ${asked ? 'text-red-700 dark:text-red-300' : 'text-gray-500 dark:text-gray-400'}`}>{error} {!asked && <button type="button" className={quiet} onClick={() => void start()}>Try again</button>}</p>}
      {unmapped && <p className="text-sm"><Link href="/knowledge?build=1" className={quiet}>Build a map of ideas from your library</Link>, so these can draw on all of it.</p>}
      {asked && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-300">
          {asked.book && !asked.book.deleted_at && <Link href={`/books/${asked.book.id}`} className={quiet}>Open {asked.book.title}</Link>}
          {asked.concept_id && <Link href={`/learn?tab=tutor&concept=${encodeURIComponent(asked.concept_id)}`} className={quiet}>Work on this with your tutor</Link>}
          {asked.link?.proposed_by === 'reader' && !link && <Link href={`/knowledge?idea=${asked.link.subject_id}`} className={quiet}>See the connection</Link>}
          {asked.link?.proposed_by === 'reader' && theirs.length > 0 && (kept ? <span role="status">Saved as why you drew it</span> : (
            <button type="button" className={quiet} onClick={() => openerQueries.keepWhy(asked.link!.id, theirs.map(t => t.text).join('\n\n')).then(() => { setKept(true); onChanged?.() }, e => setError((e as Error).message))}>
              {asked.link.note ? 'Use what you said as why you drew it, instead of what is there' : 'Keep what you said as why you drew it'}
            </button>
          ))}
          <button type="button" disabled={!!busy} onClick={() => void start(true)} className={`inline-flex items-center gap-1 ${quiet}`}><RefreshCw size={13} aria-hidden="true" /> Ask me something else</button>
        </div>
      )}
    </section>
  )
}
