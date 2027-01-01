'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { authedFetch } from '@/lib/authedFetch'
import LessonPicture from '@/components/concepts/LessonPicture'
import LessonTable from '@/components/concepts/LessonTable'
import type { Curriculum as Plan, Step } from '@/lib/knowledge/curriculum'

const link = 'text-blue-600 hover:underline dark:text-blue-400'
const quiet = 'text-gray-500 dark:text-gray-400'
/** A way through the atlas can be over a hundred steps long. */
const SHOWN = 10
const list = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`)
const get = async (query: string) => {
  const res = await authedFetch(`/api/knowledge/curriculum${query}`)
  const body = await res.json().catch(() => ({})) as { error?: string; plan?: Plan; goals?: { id: string; name: string }[] }
  if (!res.ok) throw new Error(body.error || 'Your plan could not be made. Try again.')
  return body
}

/**
 * The way to something, from where the reader is.
 *
 * `goal` is an atlas concept, or an idea on the reader's own map. It is worked out
 * afresh each time: nothing about a plan is stored.
 */
export default function Curriculum({ concept, idea, onGoal, onOpen }: {
  concept: string | null
  idea: string | null
  onGoal: (concept: string) => void
  onOpen: (id: string | null) => void
}) {
  const [plan, setPlan] = useState<Plan | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [all, setAll] = useState(false)
  const newest = useRef(0)
  const query = concept ? `?concept=${encodeURIComponent(concept)}` : idea ? `?idea=${encodeURIComponent(idea)}` : null

  const load = useCallback(async () => {
    const mine = ++newest.current
    setPlan(null); setError(null); setAll(false)
    if (!query) return
    try {
      const got = await get(query)
      if (mine === newest.current) setPlan(got.plan ?? null)
    } catch (e) { if (mine === newest.current) setError((e as Error).message) }
  }, [query])
  useEffect(() => { void load() }, [load])

  const first = plan?.steps.find(s => s.start && s.state !== 'later')
  const gaps = plan?.steps.filter(s => !s.start && !s.planHref).length ?? 0
  return (
    <div className="space-y-5">
      <button type="button" onClick={() => onOpen(null)} className={`${link} text-sm lg:hidden`}>All ideas</button>
      <section aria-label="Choose a goal" className="space-y-2">
        <h2 className="text-lg font-semibold">Plan a path</h2>
        <p className={`text-sm ${quiet}`}>What to learn first to get to something in the maths atlas, using passages you have kept where there are any. For anything else, open an idea on your map and choose “Plan the way here”.</p>
        <Goals onGoal={onGoal} />
      </section>
      {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error} <button type="button" className="underline" onClick={() => void load()}>Try again</button></p>}
      {query && !plan && !error && <p role="status" className={`text-sm ${quiet}`}>Working out the way…</p>}
      {plan && (
        <section aria-label={`The way to ${plan.goal.name}`} className="space-y-3">
          <h2 className="text-base font-semibold">The way to {plan.goal.name}</h2>
          {plan.kind === 'maths'
            ? <p className="text-sm">
                {!plan.steps.length ? 'You are strong on this now. There is nothing to do first.' : `${plan.steps.length} step${plan.steps.length === 1 ? '' : 's'}.`}
                {!!plan.steps.length && !!plan.held.length && ` Left out, as you are strong on ${plan.held.length === 1 ? 'it' : 'them'} now: ${list(plan.held)}.`}
                {gaps > 0 && ` ${gaps === 1 ? 'One has' : `${gaps} have`} nothing here to learn from yet.`}
              </p>
            : <p className="text-sm">
                {plan.steps.length === 1 ? 'You have kept nothing that this depends on, so there is only the idea itself.' : 'This follows the “depends on” links you kept from your books.'}
                {' '}It is not graded: only you can say when you have it.
              </p>}
          {plan.loops.map((l, i) => (
            <p key={i} className="rounded-lg border border-amber-500 p-2 text-sm">
              {l.length === 1 ? `${l[0]} is said to depend on itself.` : `${list(l)} are each said to need the other${l.length > 2 ? 's' : ''}, so their order here is a guess.`}
              {plan.kind === 'own' ? ' One of those links is probably wrong. You can take it back on your map.' : ' That is a mistake in the maths atlas.'}
            </p>
          ))}
          <ol className="space-y-3">
            {(all ? plan.steps : plan.steps.slice(0, SHOWN)).map((s, i) => <Card key={s.id} step={s} n={i + 1} own={plan.kind === 'own'} goal={s.id === plan.goal.id} here={s === first && plan.kind === 'maths'} onOpen={onOpen} />)}
          </ol>
          {!all && plan.steps.length > SHOWN && <button type="button" className="text-sm underline" onClick={() => setAll(true)}>Show the other {plan.steps.length - SHOWN}, up to {plan.goal.name}</button>}
        </section>
      )}
    </div>
  )
}

function Goals({ onGoal }: { onGoal: (id: string) => void }) {
  const [goals, setGoals] = useState<{ id: string; name: string }[] | null>(null)
  const [typed, setTyped] = useState('')
  const [failed, setFailed] = useState(false)
  useEffect(() => { get('').then(b => setGoals(b.goals ?? []), () => setFailed(true)) }, [])
  const words = typed.toLowerCase().split(/\s+/).filter(Boolean)
  const found = words.length && goals ? goals.filter(g => words.every(w => g.name.toLowerCase().includes(w))) : []
  return (
    <div>
      <input type="search" value={typed} onChange={e => setTyped(e.target.value)} aria-label="Search the maths atlas" placeholder="What do you want to understand?"
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base dark:border-gray-600 dark:bg-gray-800" />
      {failed && <p role="alert" className="mt-1 text-sm">The maths atlas could not be loaded. Reload the page to try again.</p>}
      {words.length > 0 && goals && (
        <ul className="mt-1 max-h-56 overflow-y-auto text-sm">
          {found.slice(0, 30).map(g => (
            <li key={g.id}><button type="button" className="w-full rounded px-2 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => { setTyped(''); onGoal(g.id) }}>{g.name}</button></li>
          ))}
          {!found.length && <li role="status" className={`px-2 py-1 ${quiet}`}>Nothing in the maths atlas has that name.</li>}
        </ul>
      )}
    </div>
  )
}

function Card({ step: s, n, own, goal, here, onOpen }: { step: Step; n: number; own: boolean; goal: boolean; here: boolean; onOpen: (id: string) => void }) {
  return (
    <li className={`space-y-2 rounded-xl border p-3 text-sm ${here ? 'border-blue-600' : 'border-gray-200 dark:border-gray-700'}`}>
      <div>
        <h3 className="text-sm font-medium">
          {n}. {own ? <button type="button" className={link} onClick={() => onOpen(s.id)}>{s.name}</button> : <a href={s.href!} className={link}>{s.name}</a>}
          {here && <span className="ml-2 rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">Start here</span>}
        </h3>
        <p className={`text-xs ${quiet}`}>
          {goal ? 'Your goal.' : s.why.length ? `Needed for ${list(s.why)}.` : ''}
          {s.state === 'claimed' && ' You said you know this. A question or two would show it.'}
          {s.state === 'later' && ` Practice opens once you are strong on ${list(s.waitingFor)}.`}
        </p>
      </div>
      {s.passage && (
        <div>
          <a href={s.passage.href} className={link}>Read {s.passage.section || 'the passage'}</a> in {s.passage.book}{s.passage.page ? `, p. ${s.passage.page}` : ''}
          <span className={`block border-l-2 border-gray-300 pl-2.5 dark:border-gray-600 ${quiet}`}>“{s.passage.excerpt}”</span>
        </div>
      )}
      {s.example && (
        <details open={here && s.start === 'example'}>
          <summary className="cursor-pointer">{s.start === 'example' ? 'Read a worked example' : 'Then a worked example'}</summary>
          <div className="mt-1 space-y-1 pl-3">
            <p>{s.example.problem}</p>
            <LessonTable rows={s.example.table} />
            <LessonPicture picture={s.example.picture} />
            <ol className="list-decimal space-y-1 pl-5">
              {s.example.subgoals.map((g, i) => <li key={i}><b className="font-medium">{g.label}</b> {g.detail}</li>)}
            </ol>
            <p>Answer: {s.example.answer}</p>
          </div>
        </details>
      )}
      {s.practiceHref && s.state !== 'later' && <p><a href={s.practiceHref} className={link}>Practise</a></p>}
      {!s.start && !s.planHref && <p>{own ? 'A gap: you have kept no passage that explains this.' : 'A gap: there is no example or practice for this yet, and you have kept no passage on it.'}</p>}
      {s.planHref && <p>The maths atlas has <a href={s.planHref} className={link}>its own plan for this</a>.</p>}
      {own && s.passage && <p>Then close the book and say in your own words what “{s.name}” means{s.why.length ? `, and why “${s.why[0]}” needs it` : ''}. Open the passage again and see what you left out.</p>}
      {s.apart.length > 0 && <p className={`text-xs ${quiet}`}>Easily confused with {list(s.apart)}, so leave some time between them.</p>}
      {s.leans.length > 0 && (
        <p className={`text-xs ${quiet}`}>
          For this your books also lean on {s.leans.map((l, i) => <span key={l.id}>{i > 0 && ', '}<button type="button" className={link} onClick={() => onOpen(l.id)}>{l.title}</button></span>)}. That is advice from your map, and changes nothing here.
        </p>
      )}
    </li>
  )
}
