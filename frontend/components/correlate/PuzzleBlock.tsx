'use client'

import { CheckCircle2, CircleSlash, Layers, Quote, Sparkles, Target } from 'lucide-react'
import { VERDICTS, isGuessTurn, isSetTurn, setItems } from '@/lib/correlate/puzzles'
import { normalizeVerdict } from '@/lib/correlate/puzzles'
import type { CorrelationTurn, PuzzleVerdict } from '@/lib/correlate/types'
import type { OfferingPlayer } from './useOfferingPlayer'
import OfferingCard from './OfferingCard'

/**
 * A Common Thread turn: either a set laid, or a guess ruled.
 *
 * Separate from `TurnBlock` rather than a branch inside it, because the two have
 * nothing structural in common beyond being rows in the same table. A TurnBlock
 * renders a move, a reading, a reply and what carried across, and reaches into
 * `turn.move_offering.medium` to decide whether the exchange crossed media — none
 * of which exists here. The split is what lets that file go on assuming a record
 * is there once it has checked, instead of threading a null through five
 * renderings that would each have to invent a fallback.
 *
 * `TurnBlock` delegates to this at the top, before any of that. One delegation
 * point, so a turn shape cannot be half-rendered by both.
 */

/** The colour a verdict is read in. Four classes, because there are four. */
const VERDICT_STYLE: Record<PuzzleVerdict, { chip: string; icon: any }> = {
  /* `holds` and `other` share a palette on purpose: both found something real,
     and giving `other` a cautionary colour would be the interface quietly
     disagreeing with the referee it is reporting. The icons differ because the
     two are not the same find. */
  holds: {
    chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    icon: CheckCircle2,
  },
  other: {
    chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    icon: Sparkles,
  },
  thin: {
    chip: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    icon: Target,
  },
  no: {
    chip: 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400',
    icon: CircleSlash,
  },
}

/** True when this component owns the turn. The one place that question is asked. */
export function isPuzzleTurn(turn: CorrelationTurn): boolean {
  return isSetTurn(turn) || isGuessTurn(turn)
}

export default function PuzzleBlock({
  turn, player, accentText, accentChip, isFocus, onFocus,
}: {
  turn: CorrelationTurn
  player: OfferingPlayer
  accentText: string
  /**
   * Optional, and absent means the neutral chip rather than no chip.
   *
   * The share view carries only `accentText` — it renders somebody else's game
   * and has no composer to tint — and a required prop would have made it invent
   * a value for a question it has no opinion on.
   */
  accentChip?: string
  isFocus?: boolean
  /**
   * Absent on a read-only rendering, which is what makes this component usable by
   * the share view unchanged. Without it the "answer this one" control is not
   * drawn, rather than drawn and inert.
   */
  onFocus?: (id: string) => void
}) {
  const chip = accentChip
    ?? 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
  const items = setItems(turn)

  // ── A set ────────────────────────────────────────────────────────────────
  if (items.length > 0) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
            Turn {turn.turn_index + 1}
          </p>
          <span className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${chip}`}>
            <Layers size={9} /> a set of {items.length}
          </span>
          {!isFocus && onFocus && (
            <button
              onClick={() => onFocus(turn.id)}
              className="text-[10px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 underline underline-offset-2"
            >
              answer this one
            </button>
          )}
        </div>

        {/*
          No reading, no narration, no claim about the set. Everything the player
          is told here is derived from the fact that it is a set — the same
          stance migration 79 takes on a station turn, and for a sharper reason:
          a sentence about what these have in common is the answer.
        */}
        <p className="text-sm text-gray-500 dark:text-gray-400">
          One thing runs through all {items.length}. Say what it is.
        </p>

        <ol className="space-y-2">
          {items.map((offering, i) => (
            <li key={`${offering.id}-${i}`} className="flex gap-2">
              <span className="mt-2 text-[11px] font-medium text-gray-300 dark:text-gray-600 tabular-nums">
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                {/*
                  No `label`. On every other card in this board the label says
                  whose move it was — "you offered", "it offered, to itself" —
                  and a set has no answer to that worth printing four times. The
                  number is the identity here, because the ruling and the player
                  both refer to items by position.
                */}
                <OfferingCard offering={offering} player={player} compact />
              </div>
            </li>
          ))}
        </ol>
      </div>
    )
  }

  // ── A guess, and its ruling ──────────────────────────────────────────────
  const verdict = normalizeVerdict(turn.guess_verdict)
  const style = verdict ? VERDICT_STYLE[verdict] : null
  const Icon = style?.icon

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
          Turn {turn.turn_index + 1}
        </p>
        {verdict && style && Icon && (
          <span
            title={VERDICTS[verdict].means}
            className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${style.chip}`}
          >
            <Icon size={9} /> {VERDICTS[verdict].label}
          </span>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3">
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-1.5">
          <Quote size={11} /> you said
        </p>
        <p className="text-sm text-gray-800 dark:text-gray-100 leading-relaxed">{turn.guess}</p>
      </div>

      {turn.reading && (
        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{turn.reading}</p>
      )}

      {/*
        The reveal, always, however it was ruled — including on a `no`, which is
        the case it exists for. Its own block rather than another paragraph
        because it is the one thing on this turn that is not somebody's opinion:
        it is what the set was laid for, committed before the player saw it.

        Suppressed on `holds` for the one reason that is not about layout: the
        player has just said this, and printing it back under their own words
        reads as the referee not having listened. The ruling already names it.
      */}
      {verdict !== 'holds' && turn.revealed_commonality && (
        <div className="rounded-xl border border-dashed border-gray-300 dark:border-gray-600 p-3">
          <p className={`text-[11px] font-medium mb-1 ${accentText}`}>what it was laid for</p>
          <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
            {turn.revealed_commonality}
          </p>
        </div>
      )}
    </div>
  )
}
