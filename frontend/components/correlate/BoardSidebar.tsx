'use client'

import { CheckCircle2, Globe2 } from 'lucide-react'
import { getMedium } from '@/lib/correlate/media'
import type { TurnGraph } from '@/lib/correlate/graph'
import type { Tuning } from '@/lib/correlate/tuning'
import type { Dj } from '@/lib/correlate/djs'
import type { CorrelationGame, MediumId, Offering } from '@/lib/correlate/types'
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
 * THAT LIST IS THE ARGUMENT FOR COLLAPSING IT, which this change deliberately
 * does NOT do. Three of the six — the world, what is established, who
 * interprets — are reference text rather than controls, and the /play landing
 * page already made exactly this call about its two registry cards: "neither is
 * wrong and neither is readable on arrival". Folding them behind one disclosure
 * is a one-line change against this component and a judgement about the board's
 * reading order, which is not the same change as making the component exist.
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
  game: CorrelationGame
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
  
      {mediaVisited.length > 0 && (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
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
  
      <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-gray-100 dark:border-gray-700">
          <Globe2 size={14} className={accentText} />
          <p className="text-xs font-semibold text-gray-700 dark:text-gray-200">The world</p>
          <span className="ml-auto text-[11px] text-gray-400">
            {pathLength} on this branch
          </span>
        </div>
        <dl className="divide-y divide-gray-100 dark:divide-gray-700">
          {game.worldKeys.map(({ key, description }) => (
            <div key={key} className="px-4 py-3">
              <dt title={description} className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-1">{key}</dt>
              <dd className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                <WorldValue value={world[key]} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
  
      <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-gray-100 dark:border-gray-700">
          <CheckCircle2 size={14} className={accentText} />
          <p className="text-xs font-semibold text-gray-700 dark:text-gray-200">Established</p>
          <span className="ml-auto text-[11px] text-gray-400">{facts.length}</span>
        </div>
        {facts.length === 0 ? (
          <p className="px-4 py-3 text-xs text-gray-400 dark:text-gray-500">Nothing yet. Offer something.</p>
        ) : (
          <ul className="px-4 py-3 space-y-2">
            {facts.map((f, i) => (
              <li key={i} className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed flex gap-2">
                <span className="text-gray-300 dark:text-gray-600 flex-shrink-0">{i + 1}.</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
  
      <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
        <p className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-2">Who interprets</p>
        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{game.pieces.interpreter}</p>
        <p className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mt-3 mb-2">What comes back</p>
        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{game.pieces.responseRule}</p>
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
