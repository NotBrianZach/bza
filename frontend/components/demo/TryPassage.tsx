'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Loader2, Send } from 'lucide-react'
import IdeaMap from './IdeaMap'
import { track } from '@/lib/analytics'
import { ensureSession } from '@/lib/anonAuth'
import { authedFetch } from '@/lib/authedFetch'
import { CHOICES, cutAt, IDEAS, LINKS, LONGEST_ANSWER, MOST_TYPED, PLAIN_REPLY, QUESTION, STORY, VERDICT, type Said } from '@/lib/demo/clifford'
import { readDemo, saveDemo } from '@/lib/demo/progress'
import { PREDICATE_WORDS } from '@/lib/knowledge/types'

const CARD = 'rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800 sm:p-5'
const STEP = 'mb-2 text-sm font-semibold text-indigo-700 dark:text-indigo-300'
const title = new Map(IDEAS.map(i => [i.id, i.title]))

/**
 * One passage, its ideas and one question, for somebody without an account.
 *
 * The ideas that answer the question are held back until they have answered it.
 */
export default function TryPassage() {
  const [said, setSaid] = useState<Said[]>([])
  const [shown, setShown] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const typed = useRef(0)
  const looked = useRef(false)
  const verdict = useRef<HTMLDivElement>(null)

  // After the first paint: the server cannot know what this browser did before.
  useEffect(() => { const p = readDemo(); setSaid(p.said); setShown(p.shown) }, [])

  const keep = (next: Said[], now = shown) => { setSaid(next); saveDemo({ said: next, shown: now, keep: readDemo().keep }) }
  const pick = (id: string) => {
    setPicked(p => (p === id ? null : id))
    if (!looked.current) { looked.current = true; track('demo_idea_opened', { idea: id }) }
  }
  const choose = (c: typeof CHOICES[number]) => {
    track('demo_answered', { how: 'choice' })
    keep([...said, { who: 'you', text: c.label }, { who: 'tutor', text: c.reply }])
  }
  const send = async () => {
    const mine = text.trim()
    if (!mine || busy) return
    const next: Said[] = [...said, { who: 'you', text: mine }]
    setBusy(true); setSaid(next); setText('')
    typed.current++
    track('demo_answered', { how: 'typed' })
    let reply = PLAIN_REPLY
    try {
      await ensureSession()
      const res = await authedFetch('/api/demo/tutor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ turns: next }), signal: AbortSignal.timeout(30_000) })
      if (res.ok) reply = ((await res.json()) as { reply: string }).reply
    } catch { /* the reply written by hand suits any answer */ }
    keep([...next, { who: 'tutor', text: reply }])
    setBusy(false)
  }
  const reveal = () => {
    track('demo_finished')
    setShown(true); setPicked(null); saveDemo({ said, shown: true, keep: readDemo().keep })
    setTimeout(() => verdict.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  const ideas = IDEAS.filter(i => shown || !i.after)
  const open = ideas.find(i => i.id === picked)
  // Not buttons: a browser will not run a button on from one line to the next.
  const prose = (p: string) => cutAt(p, ideas).map((x, n) => x.idea ? (
    <span key={n} role="button" tabIndex={0} onClick={() => pick(x.idea!)} aria-pressed={picked === x.idea} title={title.get(x.idea)}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(x.idea!) } }}
      className={`cursor-pointer rounded-sm underline decoration-dotted decoration-2 underline-offset-4 ${picked === x.idea
        ? 'bg-amber-200 decoration-amber-600 dark:bg-amber-700/60' : 'decoration-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50'}`}>{x.text}</span>
  ) : <span key={n}>{x.text}</span>)

  return (
    <section aria-label="Try it on a passage" className="grid gap-4 text-gray-900 dark:text-gray-100 lg:grid-cols-2">
      <div className={CARD}>
        <h2 className={STEP}>1. Read this</h2>
        <p className="font-serif text-lg leading-relaxed">{prose(STORY)}</p>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">W. K. Clifford, <cite>The Ethics of Belief</cite>, 1877</p>
      </div>

      <div className="space-y-4">
        <div className={CARD}>
          <h2 className={STEP}>2. The ideas in it</h2>
          <IdeaMap all={shown} picked={picked} onPick={pick} />
          <div aria-live="polite" className="mt-2 min-h-[5.5rem] rounded-lg bg-gray-50 p-3 text-sm dark:bg-gray-900/50">
            {open ? <>
              <p><strong>{open.title}</strong> <span className="text-gray-600 dark:text-gray-300">· {open.kind}</span></p>
              <p className="mt-1">{open.about}</p>
              {LINKS.filter(l => (shown || !l.after) && (l.from === open.id || l.to === open.id)).map(l => (
                <p key={l.from + l.to} className="mt-1 text-gray-600 dark:text-gray-300">
                  {title.get(l.from)} <em>{PREDICATE_WORDS[l.predicate]}</em> {title.get(l.to)}. {l.why}
                </p>
              ))}
            </> : <p className="text-gray-600 dark:text-gray-300">{shown ? 'His answer added four more ideas. ' : ''}Tap an idea to see what it is and the words it came from.</p>}
          </div>
        </div>

        <div className={CARD}>
          <h2 className={STEP}>3. The tutor asks</h2>
          <p className="text-lg font-medium">{QUESTION}</p>
          <div aria-live="polite" className="mt-3 space-y-2">
            {said.map((t, n) => (
              <p key={n} className={`w-fit max-w-[90%] rounded-lg px-3 py-2 ${t.who === 'you' ? 'ml-auto bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-700'}`}>
                <span className="sr-only">{t.who === 'you' ? 'You: ' : 'Tutor: '}</span>{t.text}
              </p>
            ))}
            {busy && <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300"><Loader2 size={16} className="animate-spin" /> The tutor is thinking…</p>}
          </div>
          {!said.length && !busy && (
            <div className="mt-1 flex flex-wrap gap-2">
              {CHOICES.map(c => <button key={c.label} type="button" onClick={() => choose(c)} className="tap">{c.label}</button>)}
            </div>
          )}
          {!shown && typed.current < MOST_TYPED && (
            <form onSubmit={e => { e.preventDefault(); send() }} className="mt-3 flex items-end gap-2">
              <label className="min-w-0 flex-1">
                <span className="sr-only">Your answer</span>
                <textarea value={text} onChange={e => setText(e.target.value)} rows={2} maxLength={LONGEST_ANSWER} disabled={busy}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
                  placeholder={said.length ? 'Answer the tutor' : 'Or say it in your own words'} className="input w-full resize-none" />
              </label>
              <button type="submit" disabled={busy || !text.trim()} aria-label="Send" className="btn btn-primary inline-flex min-h-[48px] items-center disabled:opacity-50"><Send size={18} /></button>
            </form>
          )}
          {!shown && said.length > 0 && !busy && (
            <button type="button" onClick={reveal} className="tap mt-3">See what Clifford says <ArrowRight size={16} /></button>
          )}
        </div>
      </div>

      {shown && (
        <div ref={verdict} className={`${CARD} scroll-mt-4 lg:col-span-2`}>
          <h2 className={STEP}>What Clifford says</h2>
          <div className="grid gap-4 font-serif text-lg leading-relaxed lg:grid-cols-2">{VERDICT.map((p, n) => <p key={n}>{prose(p)}</p>)}</div>
          <div className="mt-5 rounded-lg bg-indigo-50 p-4 dark:bg-indigo-950/40">
            <p className="text-lg font-semibold">Keep this, and do it with your own reading</p>
            <p className="mt-1 text-gray-700 dark:text-gray-200">A free account keeps the whole essay, this map and your answer. Then add any book, article or PDF.</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link href="/auth/signup?from=demo" className="btn btn-primary inline-flex min-h-[48px] items-center font-semibold"
                onClick={() => { saveDemo({ said, shown, keep: true }); track('demo_keep_clicked') }}>Keep it with a free account</Link>
              <Link href="/upload" className="tap min-h-[48px]">Try your own text first</Link>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
