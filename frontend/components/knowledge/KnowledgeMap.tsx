'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { mapQueries, PAGE, type Idea, type MapFilter, type PendingGroup } from '@/lib/queries/knowledgeMap'
import AcrossBooks from './AcrossBooks'
import BuildMap from './BuildMap'
import MapDrawing from './MapDrawing'
import CompanionNotebook from './CompanionNotebook'
import Curriculum from './Curriculum'
import IdeaDetail from './IdeaDetail'
import SideBySide from './SideBySide'

/**
 * /knowledge: what the reader kept, one idea and its neighbours at a time.
 *
 * Suggestions that have not been accepted are listed apart, as chapters to go and
 * review. They are not on the map. The idea being looked at is in the address, so
 * the back button and a shared tab both work.
 */
const FILTERS: { id: MapFilter; name: string; none: string }[] = [
  { id: 'all', name: 'Everything', none: 'Nothing on your map yet. Build one from your library, or open a book and choose “Analyze this chapter”.' },
  { id: 'disputed', name: 'Disputed', none: 'Nothing you disagree with, and nothing that contradicts anything else.' },
  { id: 'unanswered', name: 'Open questions', none: 'No questions without something connected to them.' },
  { id: 'no-practice', name: 'No practice yet', none: 'Everything here has practice.' },
  { id: 'games', name: 'Used in a game', none: 'None of these is used in a game.' },
]

export default function KnowledgeMap() {
  const router = useRouter()
  const params = useSearchParams()
  const chosen = params.get('idea')
  const building = !chosen && params.has('build')
  const across = !chosen && !building && params.has('across')
  const companion = !chosen && !building && !across && params.has('companion')
  const planning = !chosen && !building && !across && !companion && (params.has('plan') || params.has('way'))
  const [signedIn, setSignedIn] = useState<boolean | null>(null)
  const [typed, setTyped] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<MapFilter>('all')
  const [list, setList] = useState<{ ideas: Idea[]; total: number } | null>(null)
  const [pending, setPending] = useState<PendingGroup[]>([])
  const [failed, setFailed] = useState(false)
  const newest = useRef(0)

  useEffect(() => { void supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session)) }, [])
  useEffect(() => {
    const t = setTimeout(() => setSearch(typed.trim()), 250)
    return () => clearTimeout(t)
  }, [typed])

  const load = useCallback(async (from = 0) => {
    const mine = ++newest.current
    setFailed(false)
    try {
      const got = await mapQueries.ideas(search, filter, from)
      if (mine !== newest.current) return
      setList(l => ({ total: got.total, ideas: from && l ? [...l.ideas, ...got.ideas.filter(i => !l.ideas.some(x => x.id === i.id))] : got.ideas }))
    } catch {
      if (mine === newest.current) setFailed(true)
    }
  }, [search, filter])
  useEffect(() => { if (signedIn) void load() }, [signedIn, load])
  useEffect(() => { if (signedIn) mapQueries.pending().then(setPending, () => setFailed(true)) }, [signedIn])

  const open = (id: string | null) => router.push(id ? `/knowledge?idea=${id}` : '/knowledge', { scroll: false })
  const chip = 'min-h-[36px] rounded-full border px-3 text-sm'

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <header className="flex items-center gap-3">
          <Link href="/" aria-label="Back to your library" className="p-2 text-gray-500 hover:text-gray-900 dark:hover:text-gray-100"><ArrowLeft size={18} /></Link>
          <div>
            <h1 className="text-xl font-semibold">My map</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Ideas you kept from what you read, and how they connect.</p>
          </div>
        </header>

        {signedIn === false && (
          <p className="mt-6 text-sm"><Link href="/auth/login?redirect=/knowledge" className="underline">Sign in</Link> to see your map.</p>
        )}
        {signedIn && (
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className={chosen || building || across || companion || planning ? 'hidden lg:block' : ''}>
              <button type="button" aria-current={building || undefined} onClick={() => router.push('/knowledge?build=1', { scroll: false })}
                className="mb-4 w-full rounded-xl border border-gray-300 px-3 py-2 text-left text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800">
                <span className="font-medium">Build from your library</span> <span className="text-gray-500 dark:text-gray-400">Let AI suggest a map from what you have</span>
              </button>
              <button type="button" aria-current={across || undefined} onClick={() => router.push('/knowledge?across=1', { scroll: false })}
                className="mb-4 w-full rounded-xl border border-gray-300 px-3 py-2 text-left text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800">
                <span className="font-medium">Across books</span> <span className="text-gray-500 dark:text-gray-400">Find connections neither book makes</span>
              </button>
              <button type="button" aria-current={planning || undefined} onClick={() => router.push('/knowledge?plan=', { scroll: false })}
                className="mb-4 w-full rounded-xl border border-gray-300 px-3 py-2 text-left text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800">
                <span className="font-medium">Plan a path</span> <span className="text-gray-500 dark:text-gray-400">What to learn first, and from what</span>
              </button>
              <button type="button" aria-current={companion || undefined} onClick={() => router.push('/knowledge?companion=1', { scroll: false })}
                className="mb-4 w-full rounded-xl border border-gray-300 px-3 py-2 text-left text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800">
                <span className="font-medium">Your companion’s notebook</span> <span className="text-gray-500 dark:text-gray-400">What it thinks, and what changed its mind</span>
              </button>
              {pending.length > 0 && (
                <section aria-label="Waiting for you" className="mb-5 rounded-xl border border-dashed border-gray-300 p-3 dark:border-gray-600">
                  <h2 className="text-sm font-semibold">Waiting for you</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Suggestions you have not decided on. They are not on your map. <button type="button" className="underline" onClick={() => router.push('/knowledge?build=1', { scroll: false })}>Decide on them together</button></p>
                  <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-sm">
                    {pending.map(g => (
                      <li key={g.ingestionId}>
                        <Link href={`/books/${g.bookId}?page=${g.page}&ideas=1`} className="text-blue-600 hover:underline dark:text-blue-400">
                          {g.count} in {g.section === 'this text' ? g.book : `${g.section}, ${g.book}`}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <input type="search" value={typed} onChange={e => setTyped(e.target.value)} aria-label="Search your map" placeholder="Search your map"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base dark:border-gray-600 dark:bg-gray-800" />
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Show">
                {FILTERS.map(f => (
                  <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}
                    className={`${chip} ${filter === f.id ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300 dark:border-gray-600'}`}>{f.name}</button>
                ))}
              </div>
              {failed && <p role="alert" className="mt-3 text-sm">Your map could not be loaded. <button type="button" className="underline" onClick={() => void load()}>Try again</button></p>}
              {list && !failed && (
                <>
                  <p role="status" className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                    {list.total ? `${list.total} idea${list.total === 1 ? '' : 's'}` : search ? 'Nothing on your map matches that.' : FILTERS.find(f => f.id === filter)!.none}
                  </p>
                  <ul className="mt-1 divide-y divide-gray-200 dark:divide-gray-800">
                    {list.ideas.map(i => (
                      <li key={i.id}>
                        <button type="button" onClick={() => open(i.id)} aria-current={i.id === chosen || undefined}
                          className={`w-full px-2 py-2.5 text-left hover:bg-gray-100 dark:hover:bg-gray-800 ${i.id === chosen ? 'bg-gray-100 dark:bg-gray-800' : ''}`}>
                          <span className="font-medium">{i.title}</span> <span className="text-xs text-gray-500 dark:text-gray-400">{i.kind}{i.disputed ? ', disputed' : ''}</span>
                          {i.description && <span className="line-clamp-2 text-sm text-gray-600 dark:text-gray-300">{i.description}</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                  {list.ideas.length < list.total && (
                    <button type="button" onClick={() => void load(list.ideas.length)} className="mt-2 text-sm underline">Show {Math.min(PAGE, list.total - list.ideas.length)} more</button>
                  )}
                </>
              )}
            </div>
            <div className={chosen || building || across || companion || planning ? '' : 'order-first min-w-0 lg:order-none'}>
              {chosen ? <IdeaDetail key={chosen} id={chosen} onOpen={open} onChanged={() => void load()} />
                : building ? <BuildMap onOpen={id => open(id)} onChanged={() => { void load(); mapQueries.pending().then(setPending, () => {}) }} />
                : planning ? <Curriculum concept={params.get('plan')} idea={params.get('way')} onOpen={open}
                    onGoal={id => router.push(`/knowledge?plan=${encodeURIComponent(id)}`, { scroll: false })} />
                : companion && params.get('companion') === 'maps' ? <SideBySide onOpen={open} onBack={() => router.push('/knowledge?companion=1', { scroll: false })} />
                : companion ? <CompanionNotebook onOpen={id => { open(id); if (!id) void load() }} />
                : across ? <AcrossBooks onOpen={id => { open(id); if (!id) void load() }} />
                : !!list?.total && <><p className="mb-2 text-sm text-gray-500 dark:text-gray-400">Pick an idea to see what it connects to and the words it came from.</p><MapDrawing onOpen={open} /></>}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
