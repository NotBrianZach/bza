'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import SaveQuestions from '@/components/games/SaveQuestions'
import { SLOTS, sync, type Choice, type Question } from '@/lib/games/arcade'
import { gameSaves, player } from '@/lib/queries/gameSaves'

const GAMES = [...new Set(SLOTS.map(s => s.game))]

/**
 * Where a hosted game's saves are, and any that need a decision. Sends what the
 * browser has. What the account has is brought in when a game is opened, since
 * one may be running in another tab.
 */
export default function ArcadeSaves({ game }: { game?: string }) {
  const [where, setWhere] = useState<'' | 'browser' | 'account' | 'failed'>('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [busy, setBusy] = useState(false)

  const run = useCallback(async (choices?: Record<string, Choice>) => {
    setBusy(true)
    try {
      const who = await player()
      if (!who) { setQuestions([]); setWhere('browser'); return }
      const got = await Promise.all((game ? [game] : GAMES).map(g => sync({ ...who, game: g, cloud: gameSaves, choices })))
      setQuestions(got.flatMap(r => r.questions)); setWhere('account')
    } catch (e) { console.error('Saved games:', e); setWhere('failed') } finally { setBusy(false) }
  }, [game])
  useEffect(() => { run() }, [run])

  const each = game ? 'There are three saves' : 'Each has three saves'
  return (
    <>
      <p>
        {where === 'account' ? `${each}, kept in your account, so you can carry on from another device.`
          : where === 'failed' ? `${each}. Your account could not be reached just now, so they are in this browser and will be sent next time.`
          : where === 'browser' ? <>{each}, kept in this browser. <Link href="/auth/login">Sign in</Link> to keep them in your account and carry on from another device.</>
          : `${each}.`}
      </p>
      {!!questions.length && game && <SaveQuestions questions={questions} busy={busy} onChoose={run} />}
    </>
  )
}
