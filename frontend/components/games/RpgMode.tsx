'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { ThemeToggle } from '@/components/ThemeProvider'
import StartScreen from '@/components/games/StartScreen'
import ArmatureMap, { type Journey } from '@/components/concepts/ArmatureMap'
import { authedFetch } from '@/lib/authedFetch'
import { ARMATURE_MAP, regions } from '@/lib/concepts/armature'
import { MATHEMATICS } from '@/lib/concepts/atlas'
import { commissionHref } from '@/lib/concepts/commission'
import { RPG_MODE } from '@/lib/games/registry'
import { characterName, eraseStory, setOpenSave } from '@/lib/games/rpgSave'

/**
 * The page around the map: the saves, the open journey, and the ways out.
 *
 * It opens on the start screen the other games have. The three journeys are on
 * the account, read from /api/learn/journeys; each one's character and scenes
 * are in this browser. Opening a save loads it from /api/learn/session, and
 * makes it the one the Practice page works from.
 *
 * It was a tab of /learn, where all three exits were `setTab` calls. They are
 * links now, and each says in its query what the tab used to hold in state.
 * `size=1` because the tasks in the session response are not used here.
 */
type Travelled = Journey & { openings: { conceptId: string; conceptName: string }[] }
interface Save {
  save: number
  empty: boolean
  hereName: string | null
  reached: number
  total: number
  updatedAt: string | null
}

const message = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback)

function when(iso: string | null): string | undefined {
  if (!iso) return undefined
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.round((midnight(new Date()) - midnight(new Date(iso))) / 864e5)
  return days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : days < 30 ? `${days} days ago` : new Date(iso).toLocaleDateString()
}

export default function RpgMode() {
  const router = useRouter()
  const [saves, setSaves] = useState<Save[] | null>(null)
  /** The save being played. Null is the start screen. */
  const [playing, setPlaying] = useState<number | null>(null)
  const [journey, setJourney] = useState<Travelled | null>(null)
  const [loading, setLoading] = useState(true)
  const [signedOut, setSignedOut] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [erasing, setErasing] = useState<number | null>(null)
  const [eraseError, setEraseError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const settings = useRef<HTMLDialogElement>(null)
  const eraser = useRef<HTMLDialogElement>(null)
  /** Only the newest journey request may write, or a slow save could land in another. */
  const newest = useRef(0)

  const loadSaves = useCallback(async () => {
    try {
      const response = await authedFetch('/api/learn/journeys')
      setSignedOut(response.status === 401)
      if (response.status === 401) { setError(null); return }
      const data = await response.json() as { saves?: Save[]; error?: string }
      setError(data.error ?? null)
      if (data.saves) setSaves(data.saves)
    } catch (e) {
      setError(message(e, 'the request failed'))
    } finally {
      setLoading(false)
    }
  }, [])

  const loadJourney = useCallback(async (save: number) => {
    const mine = ++newest.current
    try {
      const response = await authedFetch(`/api/learn/session?size=1&save=${save}`)
      const data = await response.json() as { traversal?: Travelled; error?: string }
      if (mine !== newest.current) return
      setSignedOut(response.status === 401)
      setError(response.status === 401 ? null : data.error ?? null)
      if (data.traversal) setJourney(data.traversal)
    } catch (e) {
      if (mine === newest.current) setError(message(e, 'could not load the journey'))
    } finally {
      if (mine === newest.current) setLoading(false)
    }
  }, [])

  useEffect(() => { loadSaves() }, [loadSaves])

  const open = (save: number) => {
    setOpenSave(save)
    setJourney(null); setError(null); setLoading(true); setPlaying(save)
    window.scrollTo(0, 0)
    loadJourney(save)
  }
  const leave = () => {
    newest.current++
    setPlaying(null); setJourney(null); setError(null); setLoading(true); setSaves(null)
    loadSaves()
  }
  const erase = async () => {
    if (erasing === null) return
    setBusy(true); setEraseError(null)
    try {
      const response = await authedFetch(`/api/learn/journeys?save=${erasing}`, { method: 'DELETE' })
      if (!response.ok) {
        const data = await response.json().catch(() => null) as { error?: string } | null
        throw new Error(data?.error ?? 'the request failed')
      }
      eraseStory(erasing, regions().map(r => r.id))
      eraser.current?.close()
      await loadSaves()
    } catch (e) {
      setEraseError(message(e, 'the request failed'))
    } finally {
      setBusy(false)
    }
  }

  if (playing === null) {
    const rows = signedOut
      ? [{ empty: true, title: 'Look around the map', onOpen: () => open(1) }]
      : saves?.map(s => ({
        empty: s.empty,
        title: s.empty ? 'New game' : s.hereName ?? 'On the road',
        detail: s.empty ? undefined
          : [characterName(s.save), `${s.reached} of ${s.total} concepts reached`].filter(Boolean).join(' · '),
        when: s.empty ? undefined : when(s.updatedAt),
        onOpen: () => open(s.save),
        onErase: () => { setEraseError(null); setErasing(s.save); eraser.current?.showModal() },
      }))
    const dialog = 'm-auto w-[min(92vw,360px)] rounded-xl border border-gray-700 bg-gray-900 p-5 text-gray-100 backdrop:bg-black/60'
    const button = 'min-h-[44px] w-full rounded-lg border border-gray-700 text-sm font-semibold hover:bg-gray-800 disabled:opacity-50'
    return (
      <StartScreen
        name={RPG_MODE.name}
        lead='A journey across a world map of mathematics'
        backdrop={ARMATURE_MAP.src}
        guideHref={RPG_MODE.aboutHref}
        onSettings={() => settings.current?.showModal()}
        saves={rows ?? (loading ? null : [])}
        warning={signedOut
          ? <><Link href='/auth/login?redirect=/games/rpg' className='underline'>Sign in</Link> to play and to see your saved games.</>
          : error ? <>Your saved games could not be loaded: {error}. <button type='button' className='underline' onClick={leave}>Try again</button></> : undefined}
      >
        <dialog ref={settings} aria-labelledby='rpg-settings' className={dialog}>
          <h2 id='rpg-settings' className='text-lg font-semibold'>Settings</h2>
          <div className='mt-3 flex items-center justify-between text-sm'>
            Light or dark pages <ThemeToggle />
          </div>
          <p className='text-xs text-gray-400'>Applies to the game guide and the rest of the site. The game itself is always dark.</p>
          <form method='dialog' className='mt-4'><button className={button}>Close</button></form>
        </dialog>
        <dialog ref={eraser} aria-labelledby='rpg-erase' className={dialog}>
          <h2 id='rpg-erase' className='text-lg font-semibold'>Erase save {erasing}?</h2>
          <p className='mt-2 text-sm text-gray-300'>
            This erases its journey, and its character and story in this browser. Your practice results are kept.
          </p>
          {eraseError && <p role='alert' className='mt-2 text-sm text-rose-300'>It was not erased: {eraseError}</p>}
          <div className='mt-4 grid grid-cols-2 gap-2'>
            <button type='button' className={button} onClick={() => eraser.current?.close()}>Cancel</button>
            <button type='button' className={`${button} text-rose-300`} disabled={busy} onClick={erase}>Erase</button>
          </div>
        </dialog>
      </StartScreen>
    )
  }

  return (
    <main className='min-h-screen bg-gray-950 text-gray-100'>
      <header className='border-b border-gray-800 bg-gray-900'>
        <div className='mx-auto flex max-w-4xl items-center gap-3 px-4 py-3'>
          <button type='button' onClick={leave} aria-label='Saved games' className='text-gray-400 hover:text-gray-200'>
            <ArrowLeft size={18} />
          </button>
          <div className='min-w-0 flex-1'>
            <h1 className='text-base font-semibold'>{RPG_MODE.name}</h1>
            <p className='truncate text-xs text-gray-500'>{RPG_MODE.tagline}</p>
          </div>
          <Link href={RPG_MODE.aboutHref} className='text-xs text-gray-400 hover:text-gray-200'>Game guide</Link>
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
          onTravelled={() => loadJourney(playing)}
          save={playing}
        />
      </div>
    </main>
  )
}
