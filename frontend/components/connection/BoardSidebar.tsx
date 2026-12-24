'use client'

import { useState } from 'react'
import { CheckCircle2, ChevronDown, Globe2 } from 'lucide-react'
import { getMedium } from '@/lib/connection/media'
import type { TurnGraph } from '@/lib/connection/graph'
import type { Tuning } from '@/lib/connection/tuning'
import type { Dj } from '@/lib/connection/djs'
import type { ConnectionGame, MediumId, Offering } from '@/lib/connection/types'
import type { OfferingPlayer } from './useOfferingPlayer'
import BranchMap from './BranchMap'
import TuningPanel from './TuningPanel'

/**
 * Everything down the right-hand side of the board: the tuning, the branch map,
 * the media crossed, the world, what has been established, and who is reading.
 *
 * Fully controlled. Not one of these panels owns state — the board already held
 * all of it, and the two that look interactive (`TuningPanel`, `BranchMap`) were
 * already taking callbacks, so this is a move rather than a redesign. What it
 * buys is that the sidebar's inputs are now written down: six panels that were
 * reaching into a 3,900-line closure for `world`, `facts`, `mediaVisited` and a
 * resolved `dj` now name them.
 *
 * TWO PANELS AND A LINE, not six panels. The tuning and the branch map are
 * controls and stay at the top level; the media crossed, the world, what has
 * been established and who interprets are record and rules, and they are now
 * behind one disclosure whose summary line carries the counts. The argument is
 * in `docs/TRIAD_IA.md` — /play's verb is Match, so what the player came to do
 * goes up and what the engine is configured with goes down — and the mechanics
 * of the collapse are commented at the disclosure itself.
 *
 * Written as one list rather than two groups because the grouping is a
 * rendering decision and the inputs are not: `world`, `facts` and `mediaVisited`
 * are needed either way, and a prop list that mirrored the disclosure would
 * have to be rewritten the next time the reading order changes.
 */
export default function BoardSidebar({
  isOver,
  media,
  mediaVisited,
  game,
  tuning,
  onTuningChange,
  accentText,
  accentChip,
  pending,
  dj,
  turnCount,
  pathLength,
  graph,
  focusId,
  onFocus,
  onPlay,
  playingOfferingId,
  player,
  world,
  facts,
}: {
  isOver: boolean
  media: MediumId[]
  /** The media this branch has actually passed through. */
  mediaVisited: MediumId[]
  /**
   * The BRANCH's game, not the session's. A switch into Embodiment changes which
   * media are load-bearing and which world keys mean anything, so a sidebar told
   * the session's game would be describing rules this branch is not played under.
   */
  game: ConnectionGame
  tuning: Tuning
  onTuningChange: (next: Tuning) => void
  accentText: string
  accentChip: string
  pending: boolean
  /**
   * The RESOLVED partner rather than `tuning.dj`, so the tuning panel's voice row
   * can name whoever is actually answering — including the deterministic pick,
   * which is the case `tuning.dj` is silent on.
   */
  dj: Dj | null
  /** Turns in the whole session: the branch map is drawn once there is any. */
  turnCount: number
  /** Turns on this branch, which is what "N on this branch" counts. */
  pathLength: number
  graph: TurnGraph
  focusId: string | null
  onFocus: (id: string | null) => void
  /**
   * Takes the offering, not its id — `BranchMap` hands back the hearable thing
   * on the row it drew, and the board's `playFromMap` plays it directly. Writing
   * this as `(id: string)` was the first guess and tsc caught it in both
   * directions at once, which is the extraction earning its keep: in the
   * monolith the two ends of this callback were the same closure and nothing
   * ever had to agree about its shape.
   */
  onPlay: (offering: Offering) => void
  playingOfferingId: string | null
  player: OfferingPlayer
  /** Game-defined JSON, keyed by `game.worldKeys`. */
  world: Record<string, unknown>
  facts: string[]
}) {
  /**
   * Whether the record is open. The sidebar's own state, not the board's —
   * which is the first thing this component being a component bought: a
   * disclosure over four of its panels is nothing the board needs to know, and
   * in the monolith it would have been hook 42 in a list of 41.
   */
  const [showRecord, setShowRecord] = useState(false)

  // The `{/* World state */}` label that used to head this block is gone rather
  // than moved: in a child position it was a comment, here it would be the first
  // thing inside the return's parentheses, which is an expression position and
  // does not compile — the same trap `VoiceSection.tsx` was broken by. The
  // docstring above says what the block is, which is where it belonged anyway.
  return (
    <aside className="lg:sticky lg:top-6 space-y-4">
      {!isOver && (
        <TuningPanel
          media={media}
          // The branch's game, not the session's: a switch into Embodiment
          // changes which media are load-bearing, so the reset target has to
          // follow it or "back to the default" means the wrong default.
          coreMedia={game.coreMedia ?? []}
          tuning={tuning}
          onChange={onTuningChange}
          accentText={accentText}
          disabled={pending}
          // The resolved partner rather than `tuning.dj`, so the voice row
          // can name whoever is actually answering — including the
          // deterministic pick, which is the case `tuning.dj` is silent on.
          onDuty={dj}
        />
      )}
  
      {turnCount > 0 && (
        <BranchMap
          graph={graph}
          focusId={focusId}
          onFocus={onFocus}
          accentChip={accentChip}
          accentText={accentText}
          onPlay={onPlay}
          playingOfferingId={playingOfferingId}
          playingPaused={player.paused}
        />
      )}
  
      {/* ── THE RECORD, BEHIND ONE DISCLOSURE ──────────────────────────────
          Four panels used to sit here unconditionally: the media crossed, the
          world, what has been established, and who interprets. None of them is
          wrong and none of them is what the player came to do — `docs/
          TRIAD_IA.md` argues /play's verb is Match, which puts the relation
          chips and the claims up and puts configuration and record down. These
          four are record and rules.

          This is the same call the /play landing page already made about its
          two registry cards — "neither is wrong and neither is readable on
          arrival" — and it is made the same way, with a disclosure rather than
          a deletion. Nothing is unreachable; the sidebar is two panels and a
          line instead of six panels.

          THE SUMMARY LINE CARRIES THE NUMBERS, which is the whole reason this
          is safe to collapse. `facts` and `mediaVisited` both GROW as the game
          runs, so a disclosure that said only "The record" would be hiding
          news: a player would have to open it to find out whether anything had
          happened. With the counts on the outside, the collapsed state reports
          the change and the open state explains it. That is also why the
          counts are not gated on being non-zero — "0 established" on turn one
          is a fact about the game, and a line that appeared only once there was
          something to say would make its own absence ambiguous.

          Open state is deliberately NOT persisted. A player who opened the
          record to check a fact wants it for that, not as a permanent sixth
          panel; the /play example toggle makes the same choice for the same
          reason. */}
      <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
        <button
          onClick={() => setShowRecord(v => !v)}
          aria-expanded={showRecord}
          className="w-full flex items-center gap-2 px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
        >
          <Globe2 size={14} className={accentText} />
          <p className="text-xs font-semibold text-gray-700 dark:text-gray-200">The record</p>
          <span className="ml-auto text-[11px] text-gray-400 dark:text-gray-500">
            {facts.length} established · {mediaVisited.length} of {media.length} media
          </span>
          <ChevronDown
            size={14}
            className={`text-gray-400 flex-shrink-0 transition-transform ${showRecord ? 'rotate-180' : ''}`}
          />
        </button>

        {showRecord && (
        <div className="border-t border-gray-100 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
      {mediaVisited.length > 0 && (
        <div className="p-4">
          <p className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-2">
            Media crossed on this branch · {mediaVisited.length} of {media.length}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {media.map(id => {
              const visited = mediaVisited.includes(id)
              return (
                <span
                  key={id}
                  className={`text-[11px] px-2 py-0.5 rounded-full ${visited ? accentChip : 'bg-gray-100 text-gray-400 dark:bg-gray-700/50 dark:text-gray-500'}`}
                >
                  {getMedium(id)?.plural ?? id}
                </span>
              )
            })}
          </div>
        </div>
      )}
  
      <div className="p-4">
        <p className="flex items-center gap-2 text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-2">
          <Globe2 size={12} className={accentText} />
          The world
          <span className="ml-auto normal-case tracking-normal text-[11px]">
            {pathLength} on this branch
          </span>
        </p>
        <dl className="space-y-3">
          {game.worldKeys.map(({ key, description }) => (
            <div key={key}>
              <dt title={description} className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-1">{key}</dt>
              <dd className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                <WorldValue value={world[key]} />
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="p-4">
        <p className="flex items-center gap-2 text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-2">
          <CheckCircle2 size={12} className={accentText} />
          Established
          <span className="ml-auto normal-case tracking-normal text-[11px]">{facts.length}</span>
        </p>
        {facts.length === 0 ? (
          <p className="text-xs text-gray-400 dark:text-gray-500">Nothing yet. Offer something.</p>
        ) : (
          <ul className="space-y-2">
            {facts.map((f, i) => (
              <li key={i} className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed flex gap-2">
                <span className="text-gray-300 dark:text-gray-600 flex-shrink-0">{i + 1}.</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="p-4">
        <p className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-2">Who interprets</p>
        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{game.pieces.interpreter}</p>
        <p className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mt-3 mb-2">What comes back</p>
        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{game.pieces.responseRule}</p>
      </div>
        </div>
        )}
      </div>
    </aside>
  )
}

/** World values are game-defined JSON, so render whatever shape turns up. */
function WorldValue({ value }: { value: unknown }) {
  if (value === null || value === undefined || value === '') {
    return <span className="text-gray-400 dark:text-gray-500">—</span>
  }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return <span>{String(value)}</span>
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-gray-400 dark:text-gray-500">—</span>
    return (
      <ul className="space-y-1">
        {value.slice(-6).map((v, i) => (
          <li key={i} className="flex gap-1.5">
            <span className="text-gray-300 dark:text-gray-600 flex-shrink-0">·</span>
            <span><WorldValue value={v} /></span>
          </li>
        ))}
      </ul>
    )
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
    if (entries.length === 0) return <span className="text-gray-400 dark:text-gray-500">—</span>
    return (
      <span className="space-y-0.5 block">
        {entries.map(([k, v]) => (
          <span key={k} className="block">
            <span className="text-gray-400 dark:text-gray-500">{k}: </span>
            <WorldValue value={v} />
          </span>
        ))}
      </span>
    )
  }
  return <span>{String(value)}</span>
}
