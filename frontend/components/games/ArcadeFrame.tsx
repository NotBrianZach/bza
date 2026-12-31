'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import SaveQuestions from '@/components/games/SaveQuestions'
import { SLOTS, sync, unsent, type Choice, type Question } from '@/lib/games/arcade'
import { gameHref, playHref } from '@/lib/games/registry'
import { gameSaves, player } from '@/lib/queries/gameSaves'

/** How long a slow connection may hold up the game. The saves in the browser are always playable. */
const PATIENCE = 6000

/**
 * A game from public/games in a frame that fills the page.
 *
 * The frame is what lets saves reach the account without the games knowing:
 * this page hears each save as the game writes it to local storage. The game is
 * opened after the account's saves are in place, and closed before any of them
 * is replaced.
 */
export default function ArcadeFrame({ slug, name }: { slug: string; name: string }) {
  const [open, setOpen] = useState(false)
  const [questions, setQuestions] = useState<Question[]>([])
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const shown = useRef(false)
  const later = useRef(false)
  const frame = useRef<HTMLIFrameElement>(null)
  const asking = useRef(false)
  const chain = useRef<Promise<unknown>>(Promise.resolve())

  const show = useCallback((on: boolean) => { shown.current = on; flushSync(() => setOpen(on)) }, [])

  const run = useCallback((choices?: Record<string, Choice>) => {
    const next = chain.current.then(async () => {
      const wasOpen = shown.current
      try {
        const who = await player()
        if (!who) { setQuestions([]); show(true); return }
        const got = await sync({
          ...who, game: slug, cloud: gameSaves, choices,
          beforeWriting: async () => { if (shown.current) { show(false); await new Promise(r => setTimeout(r, 50)) } },
        })
        const ask = got.questions.filter(q => q.kind !== 'left')
        asking.current = !!ask.length && !later.current
        setQuestions(asking.current ? ask : [])
        if (wasOpen && !shown.current) setNote('Opened again with the save from your other device.')
        else setNote('')
        if (!asking.current || wasOpen) show(true)
      } catch (e) {
        console.error('Saved games:', e)
        setNote('Your account could not be reached, so saves are staying in this browser for now.')
        show(true)
      }
    })
    chain.current = next
    return next
  }, [show, slug])

  useEffect(() => {
    // Games without arcade slots (e.g. Organum's audio projects) own their storage.
    if (!SLOTS.some(slot => slot.game === slug)) {
      shown.current = true
      setOpen(true)
      return
    }
    run()
    const slow = setTimeout(() => { if (!shown.current && !asking.current) show(true) }, PATIENCE)
    const keys = new Set(SLOTS.filter(s => s.game === slug).flatMap(s => s.keys))
    let soon: ReturnType<typeof setTimeout> | undefined
    const sendSoon = () => { clearTimeout(soon); soon = setTimeout(() => run(), 1000) }
    const heard = (e: StorageEvent) => { if (e.key === null || keys.has(e.key)) sendSoon() }
    const seen = () => { clearTimeout(soon); if (shown.current) run() }
    // Sends again what failed, and anything a browser did not announce.
    const again = setInterval(async () => {
      if (!shown.current || document.hidden) return
      const who = await player().catch(() => null)
      if (who && unsent(who.user, slug)) run()
    }, 20_000)
    window.addEventListener('storage', heard)
    document.addEventListener('visibilitychange', seen)
    return () => {
      clearTimeout(slow); clearTimeout(soon); clearInterval(again)
      window.removeEventListener('storage', heard); document.removeEventListener('visibilitychange', seen)
    }
  }, [run, show, slug])

  // What follows # in the address is for the game: Organum's links to songs.
  useEffect(() => {
    const pass = () => { if (frame.current?.contentWindow) frame.current.contentWindow.location.hash = window.location.hash }
    window.addEventListener('hashchange', pass)
    return () => window.removeEventListener('hashchange', pass)
  }, [])

  const choose = async (choices: Record<string, Choice>) => { setBusy(true); await run(choices); setBusy(false) }

  return (
    <div className="fixed inset-0 z-[9000] flex flex-col bg-gray-900 text-gray-100">
      {!!questions.length && (
        <div className="mx-auto max-h-full w-full max-w-xl overflow-y-auto p-4">
          <SaveQuestions questions={questions} busy={busy} onChoose={choose} onLater={() => { later.current = true; asking.current = false; setQuestions([]); show(true) }} />
        </div>
      )}
      {note && (
        <p role="status" className="flex items-center justify-between gap-2 px-4 text-sm">
          {note}<button type="button" className="min-h-[40px] px-2 underline" onClick={() => setNote('')}>Close</button>
        </p>
      )}
      {open ? (
        <iframe
          ref={frame} src={playHref(slug) + window.location.hash} title={name} allow="autoplay; fullscreen; clipboard-write" className="min-h-0 w-full flex-1 border-0"
          onLoad={e => {
            const w = e.currentTarget.contentWindow
            try {
              // A link out of the game leaves this page too.
              if (w && w.location.href !== 'about:blank' && !w.location.pathname.startsWith(`${gameHref(slug)}/play`)) window.location.assign(w.location.href)
              else w?.focus()
            } catch { /* somewhere else entirely */ }
          }}
        />
      ) : !questions.length && <p role="status" className="m-auto text-sm">Opening your saves…</p>}
    </div>
  )
}
