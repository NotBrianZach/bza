'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { ThemeToggle } from '@/components/ThemeProvider'
import ArmatureMap, { type Journey } from '@/components/concepts/ArmatureMap'
import { authedFetch } from '@/lib/authedFetch'
import { MATHEMATICS } from '@/lib/concepts/atlas'
import { commissionHref } from '@/lib/concepts/commission'
import { RPG_MODE } from '@/lib/games/registry'

/**
 * The page around the map: it loads the journey and owns the ways out.
 *
 * It was a tab of /learn, where all three exits were `setTab` calls. They are
 * links now, and each says in its query what the tab used to hold in state.
 *
 * The journey still comes from /api/learn/session. That route is one journey
 * per person whatever subject is asked for, so the Practice tab's board and
 * this map remain two views of the same walk. `size=1` because the tasks in the
 * response are not used here.
 */
type Travelled = Journey & { openings: { conceptId: string; conceptName: string }[] }

export default function RpgMode() {
  const router = useRouter()
  const [journey, setJourney] = useState<Travelled | null>(null)
  const [loading, setLoading] = useState(true)
  const [signedOut, setSignedOut] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const response = await authedFetch('/api/learn/session?size=1')
      setSignedOut(response.status === 401)
      if (response.status === 401) { setError(null); return }
      const data = await response.json() as { traversal?: Travelled; error?: string }
      setError(data.error ?? null)
      if (data.traversal) setJourney(data.traversal)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'could not load the journey')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  return (
    <main className='min-h-screen bg-gray-950 text-gray-100'>
      <header className='border-b border-gray-800 bg-gray-900'>
        <div className='mx-auto flex max-w-4xl items-center gap-3 px-4 py-3'>
          <Link href='/games' aria-label='All games' className='text-gray-400 hover:text-gray-200'>
            <ArrowLeft size={18} />
          </Link>
          <div className='min-w-0 flex-1'>
            <h1 className='text-base font-semibold'>{RPG_MODE.name}</h1>
            <p className='truncate text-xs text-gray-500'>{RPG_MODE.tagline}</p>
          </div>
          <Link href={RPG_MODE.aboutHref} className='text-xs text-gray-400 hover:text-gray-200'>About</Link>
          <Link href='/learn' className='text-xs text-gray-400 hover:text-gray-200'>Practice</Link>
          <ThemeToggle />
        </div>
      </header>

      <div className='mx-auto max-w-4xl space-y-4 px-4 py-5'>
        {loading && (
          <p className='flex items-center gap-2 text-sm text-gray-400'>
            <Loader2 size={14} className='animate-spin' /> Finding your party…
          </p>
        )}
        {/* The map is still worth reading without a session, so this sits above
            it instead of replacing it. */}
        {signedOut && (
          <p className='rounded border border-sky-900 bg-sky-950/40 px-3 py-2 text-sm text-sky-100'>
            You can look around the map, but a journey is saved to an account.{' '}
            <Link href='/auth/login?redirect=/games/rpg' className='underline hover:text-white'>Sign in</Link> to play.
          </p>
        )}
        {error && (
          <p className='rounded border border-rose-900 bg-rose-950/40 px-3 py-2 text-sm text-rose-200'>
            {error}
          </p>
        )}

        <ArmatureMap
          /* Browsing opens the whole atlas, because most regions hold mapped
             areas with nothing written and only that scope shows them. */
          onBrowse={(areaId, conceptId) => {
            const target = conceptId
              ?? MATHEMATICS.concepts.find(c => c.subjectId === areaId)?.id
            router.push('/learn?tab=concepts&scope=atlas'
              + (target ? `&concept=${encodeURIComponent(target)}` : ''))
          }}
          /* Practising narrows to the region's own subject. */
          onPractise={subjectId => router.push(`/learn?subject=${encodeURIComponent(subjectId)}`)}
          /* A refused road names one concept, so this goes to that concept. */
          onTakeWork={work => router.push(commissionHref(work))}
          journey={journey}
          openings={journey?.openings ?? []}
          onTravelled={load}
        />
      </div>
    </main>
  )
}
