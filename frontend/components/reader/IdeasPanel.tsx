'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Loader2, MessageCircle, Pencil, RotateCcw, Sparkles, X } from 'lucide-react'
import { knowledgeQueries, type Namesake } from '@/lib/queries/knowledge'
import { gameLinks, teaches, unmarked, type BookChapter } from '@/lib/knowledge/connections'
import {
  PREDICATE_WORDS, type EndRef, type Ingestion, type Operation, type Proposal, type ReviewSection, type Stance,
} from '@/lib/knowledge/types'
import { sectionAt, type Section } from '@/lib/knowledge/sections'
import BookQueue from './BookQueue'
import ReadTogether from './ReadTogether'

/**
 * "Analyze this chapter", and what came of it.
 *
 * Everything listed is a proposal. Nothing is on the reader's map until they
 * press Accept, and anything accepted can be taken back.
 */

const SECTIONS: { id: ReviewSection; title: string; about: string; empty: string }[] = [
  { id: 'known', title: 'Already known', about: 'This chapter also covers ideas on your map or in the maths atlas.', empty: 'Nothing here matches an idea you have kept.' },
  { id: 'new', title: 'New ideas', about: 'Not on your map yet.', empty: 'No new ideas.' },
  { id: 'connection', title: 'Connections', about: 'How these fit together, and with what you have read.', empty: 'None found. There is more to connect to once you have kept ideas from other books.' },
  { id: 'question', title: 'Questions', about: 'What the text leaves open.', empty: 'The text leaves nothing plainly open here.' },
  { id: 'practice', title: 'Practice', about: 'Things to do that would show you have understood.', empty: 'Nothing to suggest.' },
]
const REASONS = ['Not what it says', 'Too minor', 'I know this', 'Badly put']
const STALE = 3 * 60_000
const CONNECTIONS: Record<string, Operation> = {
  assumes: 'RELATE', applies: 'RELATE', supports: 'RELATE', demonstrates: 'RELATE', proves: 'RELATE', refines: 'REFINE',
  generalizes: 'GENERALIZE', distinguished_from: 'DISTINGUISH', contradicts: 'CONTRADICT', analogous_to: 'ANALOGIZE',
}

const small = 'inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors disabled:opacity-50'
const quiet = `${small} text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700`
const field = 'w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-2.5 py-1.5 text-sm text-gray-900 dark:text-gray-100'

export default function IdeasPanel({ bookId, bookTitle, sections, currentPage, onNavigate, onDiscuss }: {
  bookId: number
  bookTitle: string
  sections: Section[]
  currentPage: number
  onNavigate?: (page: number) => void
  onDiscuss: (prompt: string) => void
}) {
  // A jump lands near a page and not always on it, which at the start of a chapter
  // can be the end of the one before. One picked from the list stays until they leave it.
  const [picked, setPicked] = useState<number | null>(null)
  const chosen = picked === null ? null : sectionAt(sections, picked)
  const near = !!chosen && currentPage >= chosen.startPage - 3 && currentPage <= chosen.endPage + 1
  useEffect(() => { if (picked !== null && !near) setPicked(null) }, [picked, near])
  const section = near ? chosen : sectionAt(sections, currentPage)
  const start = section?.start ?? null
  const [ingestion, setIngestion] = useState<Ingestion | null>(null)
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [stances, setStances] = useState<Record<string, Stance>>({})
  /** Ideas already on the map → the atlas concept each is linked to. */
  const [anchors, setAnchors] = useState<Record<string, string>>({})
  /** New ideas whose title is taken → the idea that has it. The reader says if they are one. */
  const [namesakes, setNamesakes] = useState<Record<string, Namesake>>({})
  /** What this book's kept passages lead to. Null if that could not be read. */
  const [chapters, setChapters] = useState<BookChapter[] | null>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState<{ start: number; text: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  /** The last lot rejected together, to put back together. */
  const [refused, setRefused] = useState<string[]>([])
  const shown = useRef<number | null>(null)
  shown.current = start

  const load = useCallback(async () => {
    if (start === null) { setLoading(false); return }
    try {
      const found = await knowledgeQueries.latest(bookId, start)
      if (shown.current !== start) return
      setIngestion(found?.ingestion ?? null)
      setProposals(found?.proposals ?? [])
      setStances(found?.stances ?? {})
      setAnchors(found?.anchors ?? {})
      setNamesakes(found?.namesakes ?? {})
      const led = await knowledgeQueries.chapters(bookId).catch(() => null)
      if (shown.current === start) setChapters(led)
    } catch {
      if (shown.current === start) setError('Your ideas could not be loaded. Check your connection.')
    } finally {
      if (shown.current === start) setLoading(false)
    }
  }, [bookId, start])

  useEffect(() => {
    setLoading(true); setError(null); setIngestion(null); setProposals([]); setRefused([])
    void load()
  }, [load])

  // Started from here and then left, or started on another device.
  const elsewhere = ingestion?.status === 'running' && !status && Date.now() - Date.parse(ingestion.updated_at) < STALE
  useEffect(() => {
    if (!elsewhere) return
    const t = setInterval(() => { void load() }, 4000)
    return () => clearInterval(t)
  }, [elsewhere, load])

  const analyze = async (again: boolean | 'links' = false) => {
    if (!section) return
    const mine = section.start
    setError(null)
    setStatus({ start: mine, text: 'Starting…' })
    try {
      await knowledgeQueries.analyze({ bookId, page: section.startPage, again }, text => setStatus({ start: mine, text }))
    } catch (e) {
      if (shown.current === mine) setError((e as Error).message)
    } finally {
      setStatus(null)
      if (shown.current === mine) await load()
    }
  }

  const act = async (work: () => Promise<unknown>) => {
    setBusy(true); setError(null)
    try { await work() } catch (e) { setError((e as Error).message) }
    await load()
    setBusy(false)
  }

  const byId = new Map(proposals.map(p => [p.id, p]))
  const end = (r: EndRef) => {
    const p = 'proposal' in r ? byId.get(r.proposal) : undefined
    return { title: p?.payload.title ?? r.title, proposal: p }
  }
  /** Ideas a connection needs that are not on the map yet. */
  const missing = (p: Proposal) => (p.section !== 'connection' ? []
    : [end(p.payload.from!).proposal, end(p.payload.to!).proposal].filter((x): x is Proposal => !!x && x.status !== 'accepted'))
  const blocked = (p: Proposal) => missing(p).find(x => x.status === 'rejected')
  /** The atlas concept a card says it is about. */
  const conceptOf = (p: Proposal) => p.payload.target?.canonical ?? (p.payload.target?.entity ? anchors[p.payload.target.entity] : undefined)
  const accept = (ps: Proposal[]) => act(() => {
    const all = [...new Map(ps.filter(p => !blocked(p)).flatMap(p => [p, ...missing(p)]).map(p => [p.id, p])).values()]
    // Each of these cards named its concept, so accepting it covers the link too.
    return knowledgeQueries.accept(all.map(p => p.id), all.flatMap(p => {
      const concept = p.payload.target?.entity ? conceptOf(p) : undefined
      return concept ? [{ proposal: p.id, concept }] : []
    }))
  })

  const refuse = (ps: Proposal[]) => act(async () => {
    const ids = ps.map(p => p.id)
    await knowledgeQueries.reject(ids, null)
    setRefused(ids)
  })

  if (!section) {
    return <p className="p-4 text-sm text-gray-500 dark:text-gray-400">
      {sections.length ? 'There is nothing to read here.' : 'Ideas can be found once the text has loaded. Books kept only on this device need an account first.'}
    </p>
  }

  /** Needs an answer first: whether this, or an idea it joins, is one already kept. */
  const undecided = (p: Proposal) => [p, ...missing(p)].find(x => namesakes[x.id])
  const pending = proposals.filter(p => p.status === 'pending' && !blocked(p))
  const easy = pending.filter(p => !undecided(p))
  const kept = proposals.filter(p => p.status === 'accepted')
  const working = status?.start === start ? status.text : elsewhere ? 'Still reading this…' : null
  const name = section.kind === 'chapter' ? 'this chapter' : section.kind === 'whole' ? 'this text' : 'these pages'

  return (
    <div className="h-full overflow-y-auto p-4 space-y-5 text-gray-900 dark:text-gray-100">
      <header>
        <h3 className="text-sm font-semibold leading-snug">{section.kind === 'whole' ? bookTitle : section.title}</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {section.startPage === section.endPage ? `Page ${section.startPage}` : `Pages ${section.startPage}–${section.endPage}`}
        </p>
        {ingestion?.status === 'ready' && ingestion.observation && !working && (
          <p className="mt-3 text-sm leading-relaxed text-gray-700 dark:text-gray-300">{ingestion.observation}</p>
        )}
      </header>

      {error && <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-900/20 px-3 py-2 text-sm text-red-700 dark:text-red-300">{error}</p>}

      <ReadTogether key={`${bookId}:${section.start}`} bookId={bookId} section={section} name={name} onNavigate={onNavigate} onDiscuss={onDiscuss} />

      {working ? (
        <p role="status" className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
          <Loader2 size={16} className="animate-spin flex-shrink-0" /> {working}
        </p>
      ) : loading ? (
        <Loader2 size={16} className="animate-spin text-gray-400" aria-label="Loading" />
      ) : ingestion?.status !== 'ready' && (
        <div className="space-y-2">
          {ingestion?.note && !error && <p className="text-sm text-gray-700 dark:text-gray-300">{ingestion.note}</p>}
          <button onClick={() => analyze()} disabled={!!status} className="btn btn-primary w-full justify-center text-sm">
            <Sparkles size={16} className="mr-2" /> {ingestion ? 'Try again' : `Analyze ${name}`}
          </button>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Finds its ideas, connects them to what you have kept, and suggests what to do with them. You choose what stays. Takes about a minute.
          </p>
        </div>
      )}

      {ingestion?.status === 'ready' && !working && (
        <>
          {ingestion.note && <p className="text-sm text-gray-600 dark:text-gray-300">{ingestion.note}</p>}
          {proposals.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
              <span className="mr-auto">{kept.length} kept, {pending.length} to review</span>
              {easy.length > 1 && (
                <button disabled={busy} onClick={() => accept(easy)} className={`${small} bg-blue-600 text-white hover:bg-blue-700`}>Accept {easy.length === pending.length ? 'all ' : ''}{easy.length}</button>
              )}
              {pending.length > 1 && <button disabled={busy} onClick={() => void refuse(pending)} className={quiet}><X size={12} /> Reject {kept.length ? 'the other' : 'all'} {pending.length}</button>}
              {refused.length > 0 && (
                <button disabled={busy} onClick={() => act(async () => { await knowledgeQueries.restore(refused); setRefused([]) })} className={quiet}>
                  <RotateCcw size={12} /> Put back the {refused.length} rejected
                </button>
              )}
              {kept.length > 1 && (
                <button disabled={busy} onClick={() => act(() => knowledgeQueries.undo(kept.map(p => p.id)))} className={quiet}>
                  <RotateCcw size={12} /> Take back all {kept.length}
                </button>
              )}
            </div>
          )}

          {proposals.length > 0 && SECTIONS.map(s => {
            const mine = proposals.filter(p => p.section === s.id)
            const links = s.id === 'practice' ? proposals.filter(p => p.payload.href && p.status !== 'rejected') : []
            const waiting = mine.filter(p => p.status === 'pending' && !blocked(p))
            const open = waiting.filter(p => !undecided(p))
            return (
              <section key={s.id} aria-label={s.title}>
                <div className="flex items-baseline gap-2">
                  <h4 className="text-sm font-semibold">{s.title}</h4>
                  {mine.length > 0 && <span className="text-xs text-gray-400">{mine.length}</span>}
                  <span className="ml-auto" />
                  {open.length > 1 && (
                    <button disabled={busy} onClick={() => accept(open)} className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50">
                      Accept these {open.length}
                    </button>
                  )}
                  {waiting.length > 1 && (
                    <button disabled={busy} onClick={() => void refuse(waiting)} className="text-xs text-gray-600 dark:text-gray-300 hover:underline disabled:opacity-50">
                      Reject these {waiting.length}
                    </button>
                  )}
                </div>
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">{mine.length + links.length ? s.about : s.empty}</p>
                <ul className="space-y-2">
                  {links.map(p => (
                    <li key={`go-${p.id}`}>
                      <a href={p.payload.href} className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">Practise {p.payload.target?.title ?? p.payload.title}</a>
                    </li>
                  ))}
                  {mine.map(p => (
                    <Card key={p.id} p={p} busy={busy} from={p.payload.from && end(p.payload.from).title} to={p.payload.to && end(p.payload.to).title}
                      needs={missing(p).map(x => x.payload.title!)} blockedBy={blocked(p)?.payload.title}
                      concept={conceptOf(p)} namesake={namesakes[p.id]} waitsFor={undecided(p) && !namesakes[p.id] ? undecided(p)!.payload.title : undefined}
                      stance={p.result_entity ? stances[p.result_entity] : undefined}
                      onAccept={() => accept([p])} onAct={act} onNavigate={onNavigate}
                      onDiscuss={() => onDiscuss(discussion(p, bookTitle, p.payload.from && end(p.payload.from).title, p.payload.to && end(p.payload.to).title))} />
                  ))}
                </ul>
              </section>
            )
          })}
          <Chapters chapters={chapters} current={section.start} />
          {kept.length > 0 && <a href="/knowledge" className="block text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline">See your whole map</a>}
          <div className="-ml-1 flex flex-wrap">
            <button disabled={busy || !!status} onClick={() => analyze('links')} className={quiet} title="Keeps the ideas found here and compares them with your map as it is now.">
              <RotateCcw size={12} /> Compare with my map again
            </button>
            <button disabled={busy || !!status} onClick={() => analyze(true)} className={quiet} title="Reads it afresh. What you kept stays.">
              <RotateCcw size={12} /> Analyze again
            </button>
          </div>
        </>
      )}

      {sections.length > 1 && <BookQueue key={bookId} bookId={bookId} onOpen={page => { setPicked(page); onNavigate?.(page) }} onRead={load} />}
    </div>
  )
}

function discussion(p: Proposal, book: string, from?: string, to?: string): string {
  const e = p.evidence[0]
  const quote = `"${e.excerpt}" (p. ${e.page})`
  if (p.section === 'practice') return `Give me this to do, and then check my answer without giving it away: ${p.payload.description}\n\nIt comes from ${book}: ${quote}`
  const idea = p.section === 'connection'
    ? `"${from}" ${PREDICATE_WORDS[p.payload.predicate]} "${to}". ${p.rationale ?? ''}`
    : `"${p.payload.title}". ${p.payload.description ?? ''}`
  return `Is this a fair reading of ${book}? ${idea}\n\nThe passage: ${quote}`
}

/** Where the kept ideas lead: this chapter first, then the rest of the book. */
function Chapters({ chapters, current }: { chapters: BookChapter[] | null; current: number }) {
  if (!chapters) return <p className="text-xs text-gray-500 dark:text-gray-400">The games and practice for these ideas could not be loaded.</p>
  if (!chapters.length) return null
  const link = 'font-medium text-blue-600 dark:text-blue-400 hover:underline'
  const list = (c: BookChapter) => (
    <ul className="space-y-1 text-sm">
      {c.concepts.map(x => (
        <li key={x.conceptId}>
          {x.name}
          {x.games.map(g => <span key={g.slug}> · <a href={g.href} className={link}>Play {g.title}</a></span>)}
          {x.practiceHref && <> · <a href={x.practiceHref} className={link}>Practise</a></>}
        </li>
      ))}
    </ul>
  )
  const here = chapters.find(c => c.start === current)
  const rest = chapters.filter(c => c !== here)
  return (
    <section aria-label="Where this leads" className="space-y-2">
      <h4 className="text-sm font-semibold">Where this leads</h4>
      {here && list(here)}
      {rest.length > 0 && (
        <details>
          <summary className="cursor-pointer text-xs text-gray-500 dark:text-gray-400">Elsewhere in this book</summary>
          {rest.map(c => <div key={c.start} className="mt-2"><p className="text-xs text-gray-500 dark:text-gray-400">{c.section}</p>{list(c)}</div>)}
        </details>
      )}
    </section>
  )
}

/** What accepting would do, beyond keeping the idea. */
function consequence(p: Proposal, concept: string): string {
  const name = `“${concept.replace(/-/g, ' ')}” in the maths atlas`
  if (!teaches(p.payload.predicate)) return `Linked to ${name}.`
  const games = gameLinks(concept).map(g => g.title)
  return `Linked to ${name}. Accepting suggests this passage there${games.length ? ` and beside ${games.join(' and ')}` : ''}.`
}

function Card({ p, busy, from, to, needs, blockedBy, concept, namesake, waitsFor, stance, onAccept, onAct, onNavigate, onDiscuss }: {
  p: Proposal; busy: boolean; from?: string; to?: string; needs: string[]; blockedBy?: string; concept?: string; namesake?: Namesake; waitsFor?: string; stance?: Stance
  onAccept: () => void
  onAct: (work: () => Promise<unknown>) => Promise<void>
  onNavigate?: (page: number) => void
  onDiscuss: () => void
}) {
  const [mode, setMode] = useState<'view' | 'edit' | 'merge'>('view')
  const [title, setTitle] = useState(p.payload.title ?? '')
  const [about, setAbout] = useState(p.payload.description ?? '')
  const [relation, setRelation] = useState(p.payload.predicate)
  const [search, setSearch] = useState('')
  const [found, setFound] = useState<{ id: string; title: string; kind: string }[] | null>(null)
  const link = p.section === 'connection'
  const label = link
    ? <>{from} <span className="font-normal text-gray-500 dark:text-gray-400">{PREDICATE_WORDS[p.payload.predicate]}</span> {to}</>
    : p.payload.target?.title ?? p.payload.title

  useEffect(() => {
    if (mode !== 'merge') return
    let live = true
    const t = setTimeout(() => { void knowledgeQueries.find(search).then(r => { if (live) setFound(r) }) }, 200)
    return () => { live = false; clearTimeout(t) }
  }, [mode, search])

  if (p.status !== 'pending') {
    const yes = p.status === 'accepted'
    return (
      <li className="px-1">
        <div className="flex items-start gap-2 text-sm">
          {yes ? <Check size={15} className="mt-0.5 flex-shrink-0 text-green-600" aria-label="Kept" /> : <X size={15} className="mt-0.5 flex-shrink-0 text-gray-400" aria-label="Rejected" />}
          <span className={`flex-1 min-w-0 ${yes ? '' : 'text-gray-400 dark:text-gray-500'}`}>{label}</span>
          <button disabled={busy} onClick={() => onAct(() => (yes ? knowledgeQueries.undo([p.id]) : knowledgeQueries.restore([p.id])))}
            className="flex-shrink-0 text-xs text-gray-500 dark:text-gray-400 hover:underline disabled:opacity-50">Undo</button>
        </div>
        {yes && p.result_entity && (p.payload.kind === 'claim' || p.payload.kind === 'argument') && (
          <div className="ml-6 mt-1 flex flex-wrap gap-1">
            {([['agree', 'I agree'], ['disagree', 'I disagree'], ['undecided', 'Undecided']] as [Stance, string][]).map(([v, t]) => (
              <button key={v} disabled={busy} aria-pressed={stance === v} onClick={() => onAct(() => knowledgeQueries.setStance(p.result_entity!, v))}
                className={`${small} ${stance === v ? 'bg-gray-200 dark:bg-gray-600 text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>{t}</button>
            ))}
          </div>
        )}
        {!yes && !p.reject_reason && (
          <div className="ml-6 mt-1 flex flex-wrap items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            Why?
            {REASONS.map(r => <button key={r} disabled={busy} onClick={() => onAct(() => knowledgeQueries.reject([p.id], r))} className={quiet}>{r}</button>)}
          </div>
        )}
      </li>
    )
  }

  if (blockedBy) {
    return <li className="px-1 text-sm text-gray-400 dark:text-gray-500">{label} <span className="text-xs">(needs “{blockedBy}”, which you turned down)</span></li>
  }

  return (
    <li className="rounded-xl border border-gray-200 dark:border-gray-700 p-3">
      {mode === 'edit' ? (
        <form className="space-y-2" onSubmit={e => {
          e.preventDefault()
          const payload = link ? { ...p.payload, predicate: relation } : { ...p.payload, title: title.trim(), description: about.trim() }
          void onAct(() => knowledgeQueries.edit(p.id, payload, link ? CONNECTIONS[relation] : p.operation)).then(() => setMode('view'))
        }}>
          {link ? (
            <label className="block text-sm">{from}
              <select value={relation} onChange={e => setRelation(e.target.value)} className={`${field} my-1`} aria-label="Relation">
                {Object.keys(CONNECTIONS).map(k => <option key={k} value={k}>{PREDICATE_WORDS[k]}</option>)}
              </select>{to}
            </label>
          ) : (
            <>
              {!p.payload.target && <input aria-label="Title" required maxLength={160} value={title} onChange={e => setTitle(e.target.value)} className={field} />}
              <textarea aria-label="Description" rows={3} maxLength={800} value={about} onChange={e => setAbout(e.target.value)} className={field} />
            </>
          )}
          <button disabled={busy} className={`${small} bg-blue-600 text-white hover:bg-blue-700`}>Save</button>
          <button type="button" onClick={() => setMode('view')} className={quiet}>Cancel</button>
        </form>
      ) : (
        <>
          <p className="text-sm font-medium leading-snug">{label}</p>
          {p.operation === 'ALIAS' && <p className="text-xs text-gray-500 dark:text-gray-400">Called “{p.payload.title}” here</p>}
          {!link && p.payload.description && <p className="mt-1 text-sm leading-relaxed text-gray-700 dark:text-gray-300">{p.payload.description}</p>}
          {p.rationale && <p className="mt-1 text-sm leading-relaxed text-gray-700 dark:text-gray-300">{p.rationale}</p>}
          {p.evidence.map((e, i) => (
            <blockquote key={i} className="mt-2 border-l-2 border-gray-300 dark:border-gray-600 pl-2.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
              {unmarked(e.excerpt)}{' '}
              <button onClick={() => onNavigate?.(e.page)} className="font-medium text-blue-600 dark:text-blue-400 hover:underline">p. {e.page}</button>
            </blockquote>
          ))}
        </>
      )}

      {mode === 'merge' && (
        <div className="mt-2 space-y-1">
          <input autoFocus aria-label="Find an idea on your map" placeholder="Same as which idea on your map?" value={search} onChange={e => setSearch(e.target.value)} className={field} />
          {found?.map(f => (
            <button key={f.id} disabled={busy} className="block w-full rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
              onClick={() => onAct(async () => {
                await knowledgeQueries.edit(p.id, { ...p.payload, target: { entity: f.id, title: f.title } }, 'MERGE')
                await knowledgeQueries.accept([p.id])
              })}>{f.title} <span className="text-xs text-gray-400">{f.kind}</span></button>
          ))}
          {found?.length === 0 && <p className="text-xs text-gray-500 dark:text-gray-400">Nothing on your map by that name.</p>}
          <button onClick={() => setMode('view')} className={quiet}>Cancel</button>
        </div>
      )}

      {mode === 'view' && (
        <>
          {concept && <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{consequence(p, concept)}</p>}
          {needs.length > 0 && <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Accepting also keeps {needs.map(n => `“${n}”`).join(' and ')}.</p>}
          {namesake && (
            <p className="mt-2 text-xs text-gray-600 dark:text-gray-300">
              Your map already has “{namesake.title}”{namesake.description ? <>: {namesake.description}</> : '.'} Is this the same idea?
            </p>
          )}
          {waitsFor && <p className="mt-2 text-xs text-gray-600 dark:text-gray-300">Decide on “{waitsFor}” first.</p>}
          <div className="mt-2 -ml-1 flex flex-wrap gap-0.5">
            {namesake ? ([['same', 'Keep, same idea'], ['separate', 'Keep, different idea']] as const).map(([sense, name]) => (
              <button key={sense} disabled={busy} className={`${small} bg-blue-600 text-white hover:bg-blue-700`}
                onClick={() => onAct(async () => {
                  await knowledgeQueries.edit(p.id, { ...p.payload, sense }, p.operation)
                  await knowledgeQueries.accept([p.id])
                })}>{name}</button>
            )) : !waitsFor && (
              <button disabled={busy} onClick={onAccept} className={`${small} bg-blue-600 text-white hover:bg-blue-700`}><Check size={12} /> Accept</button>
            )}
            <button disabled={busy} onClick={() => setMode('edit')} className={quiet}><Pencil size={12} /> Edit</button>
            {p.operation === 'CREATE' && p.section !== 'practice' && (
              <button disabled={busy} onClick={() => setMode('merge')} className={quiet}>Merge</button>
            )}
            <button onClick={onDiscuss} className={quiet}><MessageCircle size={12} /> {p.section === 'practice' ? 'Try it' : 'Discuss'}</button>
            <button disabled={busy} onClick={() => onAct(() => knowledgeQueries.reject([p.id], null))} className={quiet}><X size={12} /> Reject</button>
          </div>
        </>
      )}
    </li>
  )
}
