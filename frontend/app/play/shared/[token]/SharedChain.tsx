'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle, ArrowRight, CheckCircle2, Flag, Globe2, Loader2, Repeat, Shuffle,
  SignalZero, Target,
} from 'lucide-react'
import { ThemeToggle } from '@/components/ThemeProvider'
import { ACCENT_CLASSES, getGame } from '@/lib/connection/games'
import { getMedium } from '@/lib/connection/media'
import { RELATIONS } from '@/lib/connection/relations'
import { buildGraph, defaultParent, pathTo } from '@/lib/connection/graph'
import { isSelfReply } from '@/lib/connection/continuation'
import { isStationTurn, STATION_TURN_LINE } from '@/lib/connection/station'
import { playedUnder } from '@/lib/connection/switching'
import type { ConnectionSession, ConnectionTurn, Offering } from '@/lib/connection/types'
import OfferingCard from '@/components/connection/OfferingCard'
import PuzzleBlock, { isPuzzleTurn } from '@/components/connection/PuzzleBlock'
import { setItems } from '@/lib/connection/puzzles'
import { useOfferingPlayer, audioUrl } from '@/components/connection/useOfferingPlayer'

/**
 * Somebody else's chain, read-only.
 *
 * Deliberately **not** `ConnectionBoard` in a disabled state, and the reason is
 * not code size. That component is fourteen hundred lines of things a reader of
 * somebody else's game must not have: a composer, a tuning panel, radio, the
 * self-reply controls, the switch control, branch focus. Rendering it inert would
 * mean carrying every one of those and trusting a flag to keep them off, with the
 * failure mode being that a stranger plays a turn into your game.
 *
 * So this shows the one thing a shared chain *is*: the line it took, in order,
 * with the readings. No map and no branches — the owner explored a tree and what
 * they are sending you is a line through it.
 *
 * Previews only. Full-length playback goes through a quota'd resolver tied to an
 * account, and there is no account here; `useOfferingPlayer` with no `resolveFull`
 * degrades to the 30-second previews the catalogues hand out, which is what an
 * unauthenticated listener should get anyway.
 */

interface SharedPayload {
  session: ConnectionSession
  turns: ConnectionTurn[]
}

export default function SharedChain({ token }: { token: string }) {
  const [data, setData] = useState<SharedPayload | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetch(`/api/connection/shared/${encodeURIComponent(token)}`)
      .then(async r => {
        if (!r.ok) throw new Error(r.status === 404 ? 'notfound' : 'failed')
        return r.json()
      })
      .then(d => { if (!cancelled) setData(d) })
      .catch(e => { if (!cancelled) setError(e.message === 'notfound' ? 'notfound' : 'failed') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token])

  const player = useOfferingPlayer()

  const session = data?.session ?? null
  // Inside the memo rather than a `?? []` above it: a fresh array literal every
  // render would make the dependency change every render, which is the one way a
  // memo over the whole graph can cost more than not having it.
  const graph = useMemo(() => buildGraph(data?.turns ?? []), [data])
  /**
   * The line, not the tree.
   *
   * The path down to wherever the owner ended up — the same `defaultParent` the
   * board uses to decide where you are standing. A shared tree would be asking a
   * reader to explore somebody else's abandoned branches, which is the one part
   * of a game that is not legible from outside.
   */
  const line = useMemo(() => pathTo(graph, defaultParent(graph)?.id ?? null), [graph])

  const game = session ? getGame(session.mode) : null
  const accent = ACCENT_CLASSES[game?.accent ?? 'indigo']

  const audible = useMemo(() => {
    const chain = line
      .filter(t => t.legal)
      // A set contributes all of its items and neither offering column, both of
      // which are null on it. Same clause as the board's `chain`, for the same
      // reason: this list is what the play bar is built from, so a set left out
      // is a shared puzzle whose records cannot be heard.
      .flatMap(t => (
        setItems(t).length > 0
          ? setItems(t)
          : isSelfReply(t)
            ? [t.reply_offering]
            : [t.move_offering, t.reply_offering]
      ))
      .filter((o): o is Offering => !!o?.id)
    return chain.filter(o => !!audioUrl(o))
  }, [line])

  /**
   * Open on the track the link named, and keep the bar in step after that.
   *
   * The sharing side of the board builds links with `?track=` on them, so
   * "listen to this song" and "look at this chain" are the same link. Mirrored
   * here rather than factored out with the board's copy: the two pages differ in
   * what they do with a miss, which is the only interesting part. The board owns
   * the game and leaves the player alone; this page has nothing else to offer a
   * visitor, so a stale track falls back to the top of the chain.
   *
   * Cued, not played — a page load carries no gesture and autoplay is blocked.
   * See `cue` in useOfferingPlayer.
   */
  const { cue } = player
  const cuedFromUrl = useRef(false)
  useEffect(() => {
    if (cuedFromUrl.current || audible.length === 0) return
    cuedFromUrl.current = true
    const wanted = new URLSearchParams(window.location.search).get('track')
    if (!wanted) return
    const i = audible.findIndex(o => o.id === wanted)
    cue(audible, i >= 0 ? i : 0)
  }, [audible, cue])

  const playingOfferingId = player.current?.id ?? null
  useEffect(() => {
    if (typeof window === 'undefined' || !playingOfferingId) return
    const url = new URL(window.location.href)
    if (url.searchParams.get('track') === playingOfferingId) return
    url.searchParams.set('track', playingOfferingId)
    // replaceState, like the board: a back button that walks back through songs
    // is not what Back means on a page whose only other destination is /play.
    window.history.replaceState(null, '', url)
  }, [playingOfferingId])

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center text-gray-400">
        <Loader2 size={20} className="animate-spin" />
      </main>
    )
  }

  if (error || !session || !game) {
    return (
      <main className="min-h-screen max-w-xl mx-auto px-4 py-16">
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          {error === 'notfound' ? 'There is no chain here' : 'That could not be loaded'}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          {error === 'notfound'
            ? 'The link may have been turned off, or the game may have been thrown away. ' +
              'Either way nothing was lost on the other end — sharing is a switch, not a copy.'
            : 'Something went wrong fetching it. Reloading is worth a try.'}
        </p>
        <Link href="/play" className="inline-block mt-4 text-sm underline hover:no-underline">
          Play one of your own
        </Link>
      </main>
    )
  }

  const plural = line.filter(t => t.legal).length === 1 ? '' : 's'

  return (
    <main className="min-h-screen max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-1">
            A shared chain
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 truncate">{session.title}</h1>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${accent.chip}`}>{game.name}</span>
            {session.status === 'finished' && (
              <span className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400">
                <Flag size={10} /> Finished
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {line.filter(t => t.legal).length} exchange{plural} · an offering here is{' '}
            {game.offeringIs.toLowerCase()}
          </p>
        </div>
        <ThemeToggle />
      </div>

      {/* The closing reading first, when there is one.
          A finished chain's whole point is what it turned out to be, and a reader
          arriving at somebody else's game wants the answer before the working —
          which is the opposite of the owner's order, who lived through it. */}
      {session.closing_reading && (
        <div className={`rounded-2xl border ${accent.ring} ${accent.bg} p-4 mb-6`}>
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-2">
            <Globe2 size={12} /> What it turned out to be
          </p>
          {session.closing_reading.split('\n\n').filter(Boolean).map((para, i) => (
            <p key={i} className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed mb-2 last:mb-0">
              {para}
            </p>
          ))}
        </div>
      )}

      {audible.length > 1 && (
        <button
          /* Starts where the link pointed, not at the top. A link that opened on
             track seven and then had one button on it labelled "play", which
             played track one, would be worse than not honouring `?track=` at
             all. `findIndex` of null is -1, so with nothing cued this is the
             top, which is what it always was. */
          onClick={() => player.playQueue(
            audible,
            Math.max(0, audible.findIndex(o => o.id === playingOfferingId)),
          )}
          className="mb-6 flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          {playingOfferingId
            ? 'Play from here'
            : `Play the ${audible.length} audible ones`}
        </button>
      )}

      <ol className="space-y-6">
        {line.map(turn => (
          <li key={turn.id}>
            <SharedTurn
              turn={turn}
              sessionMode={session.mode}
              activeMode={line.length > 0 ? (line[line.length - 1].mode || session.mode) : session.mode}
              player={player}
              accentText={accent.text}
            />
          </li>
        ))}
      </ol>

      <div className="mt-10 pt-6 border-t border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          This is one line through somebody&rsquo;s game. The connections are theirs; whether you
          see them is the whole question.
        </p>
        <Link
          href="/play"
          className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium text-gray-900 dark:text-gray-100 underline hover:no-underline"
        >
          Start your own <ArrowRight size={14} />
        </Link>
      </div>
    </main>
  )
}

/** One exchange, read-only. A trimmed cousin of the board's TurnBlock. */
function SharedTurn({ turn, sessionMode, activeMode, player, accentText }: {
  turn: ConnectionTurn
  sessionMode: string
  activeMode: string
  player: ReturnType<typeof useOfferingPlayer>
  accentText: string
}) {
  const alone = isSelfReply(turn)
  const byStation = isStationTurn(turn)
  const playedAs = playedUnder(turn, sessionMode, activeMode)?.name ?? null

  /*
   * Common Thread turns, rendered by the same component the board uses — no
   * `onFocus`, which is what makes it read-only: the "answer this one" control is
   * not drawn rather than drawn and inert.
   *
   * Sharing one of these games is the whole reason to bother. "Do you see what I
   * see" is what migration 78 says the share link is for, and a set with a thread
   * through it is the most directly shareable thing in the section — the reader
   * can try to find it before scrolling to the ruling. Nothing unanswered leaks
   * by being shared, because an open set's committed thread is not in any column
   * this route can read.
   */
  if (isPuzzleTurn(turn)) {
    return <PuzzleBlock turn={turn} player={player} accentText={accentText} />
  }

  const move = turn.move_offering
  if (!move) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-600 p-4">
        <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
          Turn {turn.turn_index + 1} — this exchange cannot be read by this version of the page.
        </p>
      </div>
    )
  }

  if (!turn.legal) {
    return (
      <div className="rounded-2xl border border-dashed border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 p-4">
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-red-600 dark:text-red-400 mb-3">
          <SignalZero size={13} /> Turn {turn.turn_index + 1} — turned away
        </p>
        <OfferingCard offering={move} player={player} label="they offered" compact />
        {turn.narration && (
          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{turn.narration}</p>
        )}
      </div>
    )
  }

  const crossed = turn.reply_offering && turn.reply_offering.medium !== move.medium

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500">Turn {turn.turn_index + 1}</p>
        {playedAs && (
          <span className="flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400">
            <Shuffle size={9} /> {playedAs}
          </span>
        )}
        {alone && (
          <span className="flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400">
            <Repeat size={9} /> on its own
          </span>
        )}
        {turn.relation && (
          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 ${accentText}`}>
            {RELATIONS[turn.relation]?.name ?? turn.relation}
          </span>
        )}
        {crossed && (
          <span className="flex items-center gap-1 text-[10px] text-gray-400 dark:text-gray-500">
            {getMedium(move.medium)?.plural}
            <ArrowRight size={9} />
            {getMedium(turn.reply_offering!.medium)?.plural}
          </span>
        )}
      </div>

      <OfferingCard
        offering={move}
        player={player}
        label={byStation ? 'playing on from' : alone ? 'it offered, to itself' : 'they offered'}
        compact={alone}
      />

      {turn.prediction && (
        <div className="flex items-start gap-2 pl-1">
          {turn.prediction_called === true
            ? <CheckCircle2 size={13} className="flex-shrink-0 mt-0.5 text-emerald-500 dark:text-emerald-400" />
            : <Target size={13} className="flex-shrink-0 mt-0.5 text-gray-400 dark:text-gray-500" />}
          <p className="text-xs leading-relaxed">
            <span className="text-gray-400 dark:text-gray-500">
              {turn.prediction_called === true ? 'they called it — ' : 'they predicted — '}
            </span>
            <span className="text-gray-600 dark:text-gray-300">{turn.prediction}</span>
          </p>
        </div>
      )}

      {turn.reading && (
        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed pl-1 italic">{turn.reading}</p>
      )}

      {/* The station's line, in the shared view too. A reader looking at
          somebody else's chain has the most to gain from knowing which rows were
          a person connecting two things and which were a catalogue playing on —
          they cannot ask, and the chain is all they have. */}
      {byStation && (
        <p className="text-xs text-gray-400 dark:text-gray-500 leading-relaxed pl-1">
          {STATION_TURN_LINE}
        </p>
      )}

      {turn.reply_offering && (
        <OfferingCard
          offering={turn.reply_offering}
          player={player}
          label={byStation ? 'the station played' : 'came back'}
        />
      )}

      {turn.narration && (
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed pl-1">{turn.narration}</p>
      )}

      {(turn.carried || turn.lost) && (
        <dl className="pl-1 space-y-0.5">
          {turn.carried && (
            <div className="flex gap-2 text-[11px]">
              <dt className="text-gray-400 dark:text-gray-500 w-12 flex-shrink-0">carried</dt>
              <dd className="text-gray-600 dark:text-gray-300">{turn.carried}</dd>
            </div>
          )}
          {turn.lost && (
            <div className="flex gap-2 text-[11px]">
              <dt className="text-gray-400 dark:text-gray-500 w-12 flex-shrink-0">lost</dt>
              <dd className="text-gray-600 dark:text-gray-300">{turn.lost}</dd>
            </div>
          )}
        </dl>
      )}

      {player.error && turn.turn_index === 0 && (
        <p className="flex items-start gap-1.5 text-[11px] text-amber-600 dark:text-amber-400">
          <AlertTriangle size={12} className="flex-shrink-0 mt-0.5" /> {player.error}
        </p>
      )}
    </div>
  )
}
