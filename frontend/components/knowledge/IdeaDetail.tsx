'use client'

import { useCallback, useEffect, useState } from 'react'
import NextLink from 'next/link'
import { knowledgeQueries } from '@/lib/queries/knowledge'
import { mapQueries, type Idea, type Link, type PassageRef } from '@/lib/queries/knowledgeMap'
import { PREDICATE_WORDS, type Stance } from '@/lib/knowledge/types'
import type { Connections } from '@/lib/knowledge/connections'
import { acrossQueries } from '@/lib/queries/knowledgeAcross'
import type { AcrossCard } from '@/lib/knowledge/across'
import Across from './AcrossCards'
import Connect from './Connect'
import Opener from './Opener'
import Neighbours from './Neighbours'

type Around = Awaited<ReturnType<typeof mapQueries.around>>
const link = 'text-blue-600 hover:underline dark:text-blue-400'
const quiet = 'min-h-[32px] rounded-lg border border-gray-300 px-2.5 text-xs disabled:opacity-50 dark:border-gray-600'

/** One idea, everything one step from it, and the words behind each connection. */
export default function IdeaDetail({ id, onOpen, onChanged }: { id: string; onOpen: (id: string | null) => void; onChanged: () => void }) {
  const [idea, setIdea] = useState<Idea | null | undefined>(undefined)
  const [around, setAround] = useState<Around | null>(null)
  /** Undefined while asking, null if it could not be read. */
  const [concept, setConcept] = useState<Connections | 'retired' | null | undefined>(undefined)
  const [across, setAcross] = useState<AcrossCard[]>([])
  const [by, setBy] = useState<'relation' | 'source'>('relation')
  const [picked, setPicked] = useState<string | null>(null)
  const [asking, setAsking] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const found = await mapQueries.idea(id)
      setIdea(found)
      if (!found) return
      const c = found.canonical_concept_id
      const [a, k, x] = await Promise.all([
        mapQueries.around(found),
        c ? knowledgeQueries.connections([c]).then(l => l[0] ?? 'retired' as const, () => null) : undefined,
        acrossQueries.cards(id),
      ])
      setAround(a); setConcept(k); setAcross(x)
    } catch { setError('This idea could not be loaded. Check your connection.') }
  }, [id])
  useEffect(() => { void load() }, [load])

  const act = async (work: () => Promise<unknown>) => {
    setBusy(true); setError(null)
    try { await work(); await load(); onChanged() } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }

  const back = <button type="button" onClick={() => onOpen(null)} className={`${link} mb-3 text-sm lg:hidden`}>All ideas</button>
  if (idea === null) return <div>{back}<p className="text-sm">This idea is not on your map any more.</p></div>
  if (!idea) return <div>{back}<p role="status" className="text-sm text-gray-500">{error ?? 'Loading…'}</p></div>

  const say = (l: Link) => (l.outward
    ? <>{PREDICATE_WORDS[l.predicate] ?? l.predicate} <b className="font-medium">{l.other.title}</b></>
    : <><b className="font-medium">{l.other.title}</b> {PREDICATE_WORDS[l.predicate] ?? l.predicate} this</>)
  const groups = new Map<string, Link[]>()
  for (const l of around?.links ?? []) {
    const names = by === 'relation' ? [l.other.kind === 'work' ? 'Where you read it' : 'Connected ideas']
      : l.passages.length ? [...new Set(l.passages.map(p => p.source ?? 'A book you no longer have'))] : ['Drawn by you']
    for (const n of names) groups.set(n, [...(groups.get(n) ?? []), l])
  }

  return (
    <article className="space-y-5">
      {back}
      <header>
        <h2 className="text-lg font-semibold">{idea.title} <span className="text-sm font-normal text-gray-500 dark:text-gray-400">{idea.kind}</span></h2>
        {idea.aliases.length > 0 && <p className="text-xs text-gray-500 dark:text-gray-400">Also called {idea.aliases.join(', ')}</p>}
        {idea.description && <p className="mt-1 text-sm leading-relaxed">{idea.description}</p>}
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="What you think of it">
          {([['agree', 'I agree'], ['disagree', 'I disagree'], ['undecided', 'Undecided']] as [Stance, string][]).map(([v, t]) => (
            <button key={v} type="button" disabled={busy} aria-pressed={idea.stance === v} onClick={() => act(() => knowledgeQueries.setStance(idea.id, v))}
              className={`${quiet} ${idea.stance === v ? 'bg-gray-200 dark:bg-gray-700' : ''}`}>{t}</button>
          ))}
        </div>
        <p className="mt-2 text-sm"><NextLink scroll={false} className={link}
          href={concept && concept !== 'retired' ? `/knowledge?plan=${encodeURIComponent(concept.conceptId)}` : `/knowledge?way=${idea.id}`}>Plan the way here</NextLink></p>
      </header>
      {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}

      {idea.canonical_concept_id && concept !== undefined && (
        <section aria-label="In the maths atlas" className="space-y-2 rounded-xl border border-gray-200 p-3 text-sm dark:border-gray-700">
          <p>
            {concept === null ? 'Its place in the maths atlas could not be checked.'
              : concept === 'retired' ? 'It was linked to a concept that is no longer in the maths atlas.'
                : <>Linked to <b className="font-medium">{concept.name}</b> in the maths atlas.
                  {concept.games.map(g => <span key={g.slug}> <a href={g.href} className={link}>Play {g.title}</a>.</span>)}
                  {concept.practiceHref ? <> <a href={concept.practiceHref} className={link}>Practise</a>.</> : ' There is no practice on it yet.'}</>}
            {' '}<button type="button" disabled={busy} className="underline disabled:opacity-50" onClick={() => act(() => mapQueries.unlink(idea.id))}>Remove the link</button>
          </p>
          {concept && concept !== 'retired' && !!around?.unconfirmed.length && (
            <div>
              <p>{around.unconfirmed.length === 1 ? 'A passage was' : `${around.unconfirmed.length} passages were`} kept before this link was made. Until you confirm, {around.unconfirmed.length === 1 ? 'it is' : 'they are'} not suggested as reading on {concept.name}.</p>
              <Passages list={around.unconfirmed} />
              <button type="button" disabled={busy} className={`${quiet} mt-1`} onClick={() => act(() => mapQueries.confirm(around.unconfirmed.map(p => p.proposalId!), idea.canonical_concept_id!))}>
                {around.unconfirmed.length === 1 ? 'Yes, it is about this' : 'Yes, they are about this'}
              </button>
            </div>
          )}
          {!!around?.alike.length && (
            <p>Also linked to it: {around.alike.map((a, i) => <span key={a.id}>{i > 0 && ', '}<button type="button" className={link} onClick={() => onOpen(a.id)}>{a.title}</button></span>)}. They stay separate on your map.</p>
          )}
        </section>
      )}

      <Connect idea={idea} onDone={async () => { await load(); onChanged() }} />

      {around && (
        <section aria-label="Connections">
          <Neighbours title={idea.title} links={around.links} picked={picked} onPick={setPicked} />
          <div className="mt-2 flex items-center gap-1.5 text-xs" role="group" aria-label="Group by">
            Group by
            {([['relation', 'connection'], ['source', 'book']] as const).map(([v, t]) => (
              <button key={v} type="button" aria-pressed={by === v} onClick={() => setBy(v)} className={`${quiet} ${by === v ? 'bg-gray-200 dark:bg-gray-700' : ''}`}>{t}</button>
            ))}
          </div>
          {[...groups].map(([name, links]) => (
            <div key={name} className="mt-4">
              <h3 className="text-sm font-semibold">{name}</h3>
              <ul className="mt-1 space-y-1">
                {links.map(l => (
                  <li key={l.id} className={`rounded-lg ${picked === l.id ? 'bg-gray-100 dark:bg-gray-800' : ''}`}>
                    <details open={picked === l.id} onToggle={e => {
                      const opened = e.currentTarget.open
                      setPicked(p => (opened ? l.id : p === l.id ? null : p))
                    }}>
                      <summary className="cursor-pointer px-2 py-1.5 text-sm">{say(l)}{l.own && <span className="text-xs text-gray-500 dark:text-gray-400"> · yours</span>}</summary>
                      <div className="space-y-2 px-2 pb-3 text-sm">
                        {l.note && <p>{l.note}</p>}
                        <Passages list={l.passages} onTakeBack={busy ? undefined : p => act(() => knowledgeQueries.undo([p.proposalId!]))} />
                        {l.own && <p className="text-xs text-gray-500 dark:text-gray-400">You drew this. <button type="button" disabled={busy} className="underline disabled:opacity-50" onClick={() => act(() => mapQueries.disconnect(l.id))}>Remove it</button>{asking !== l.id && <> · <button type="button" className="underline" onClick={() => setAsking(l.id)}>Let your companion ask about it</button></>}</p>}
                        {asking === l.id && <Opener link={l.id} onChanged={() => void load()} />}
                        {l.other.kind !== 'work' && l.other.kind !== 'activity' && (
                          <button type="button" className={link} onClick={() => onOpen(l.other.id)}>Go to {l.other.title}</button>
                        )}
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {across.length > 0 && (
            <div className="mt-4 space-y-2">
              <h3 className="text-sm font-semibold">Across books</h3>
              {across.map(c => <Across key={c.id} card={c} onOpen={onOpen} onChanged={load} />)}
            </div>
          )}
          {around.more && <p className="mt-2 text-xs text-gray-500">Only the latest 200 connections are shown.</p>}
        </section>
      )}
    </article>
  )
}

function Passages({ list, onTakeBack }: { list: PassageRef[]; onTakeBack?: (p: PassageRef) => void }) {
  return (
    <ul className="space-y-2">
      {list.map(p => (
        <li key={p.id} className="border-l-2 border-gray-300 pl-2.5 text-gray-600 dark:border-gray-600 dark:text-gray-300">
          “{p.excerpt}”
          <span className="block text-xs">
            {p.href ? <a href={p.href} className={link}>{p.source}{p.page ? `, p. ${p.page}` : ''}</a> : p.source ? `${p.source} (in the bin)` : 'From a book you no longer have'}
            {p.stale && ' · no longer in the text'}
            {onTakeBack && p.proposalId && <> · <button type="button" className="underline" onClick={() => onTakeBack(p)}>Take back</button></>}
          </span>
        </li>
      ))}
    </ul>
  )
}
