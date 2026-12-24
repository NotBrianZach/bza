'use client'

import { useState } from 'react'
import {
  CheckCircle2, CircleSlash, Gavel, Layers, Loader2, MessageSquareWarning, Quote, Sparkles, Target,
} from 'lucide-react'
import { APPEAL_MAX, VERDICTS, isAppealTurn, isGuessTurn, isSetTurn, setItems } from '@/lib/connection/puzzles'
import { normalizeVerdict } from '@/lib/connection/puzzles'
import type { ConnectionTurn, PuzzleVerdict } from '@/lib/connection/types'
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

/**
 * True when this component owns the turn. The one place that question is asked.
 *
 * An appeal has to be in here explicitly rather than falling out of `isGuessTurn`:
 * it leaves `guess` null on purpose — the guess it argues about has not moved and
 * lives on its parent — so without this clause `TurnBlock` would take it, reach
 * for `turn.move_offering.medium` and find nothing there either. The three shapes
 * this file renders are the three rows a puzzle writes.
 */
export function isPuzzleTurn(turn: ConnectionTurn): boolean {
  return isSetTurn(turn) || isGuessTurn(turn) || isAppealTurn(turn)
}

export default function PuzzleBlock({
  turn, player, accentText, accentChip, isFocus, onFocus, appealable, onAppeal, appealing,
}: {
  turn: ConnectionTurn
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
  /**
   * True when this ruling can still be argued with: it is a ruled guess, nobody
   * has argued it yet, and the game is live.
   *
   * Decided by the board and not here, because every part of that question is
   * about the graph — whether a child with an argument exists — and this component
   * is handed one row. A prop rather than a passed-in graph for the reason
   * `onFocus` is optional: the share view renders somebody else's game and must
   * not grow a control, and the absent prop is what withholds it rather than
   * drawing it inert.
   */
  appealable?: boolean
  onAppeal?: (guessTurnId: string, argument: string) => void
  /** True while this particular ruling is being argued. */
  appealing?: boolean
}) {
  const chip = accentChip
    ?? 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
  const items = setItems(turn)
  /*
   * Hooks before the early returns, because they have to be. The set branch below
   * returns before anything uses these, and React requires the same hooks in the
   * same order on every render of a component — so a `useState` sitting inside the
   * guess branch would break the moment this component rendered a set and a guess
   * in the same list, which is every game.
   */
  const [arguing, setArguing] = useState(false)
  const [argument, setArgument] = useState('')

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

  const verdict = normalizeVerdict(turn.guess_verdict)
  const style = verdict ? VERDICT_STYLE[verdict] : null
  const Icon = style?.icon

  // ── An argument, and the ruling it drew ──────────────────────────────────
  //
  // Before the guess branch, not after, and that order is load bearing: an appeal
  // leaves `guess` null, so the branch below would render a "you said" block with
  // nothing in it.
  //
  // It does NOT reprint the set, the guess or the revealed thread. All three are
  // on the two turns directly above this one in the same list — the appeal's
  // parent is the guess and the guess's parent is the set — so the reader already
  // has both chips in view and can see for themselves whether the verdict moved.
  // Saying "moved from `thin`" here would mean either carrying the old verdict in
  // a column or trusting this component to have the parent, and the honest
  // version of that claim is the one the layout already makes.
  if (isAppealTurn(turn)) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
            Turn {turn.turn_index + 1}
          </p>
          <span className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${chip}`}>
            <Gavel size={9} /> ruled again
          </span>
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
            <MessageSquareWarning size={11} /> you argued
          </p>
          <p className="text-sm text-gray-800 dark:text-gray-100 leading-relaxed whitespace-pre-wrap">
            {turn.appeal}
          </p>
        </div>

        {turn.reading && (
          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{turn.reading}</p>
        )}
      </div>
    )
  }

  // ── A guess, and its ruling ──────────────────────────────────────────────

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

      {/* ── ARGUING WITH IT ──────────────────────────────────────────────────
          Last on the turn, under the reveal, and that position is the honest
          one: the thread is what the player is arguing against, so putting the
          button above it would invite an argument written before reading the
          thing it has to answer.

          The warning is not decoration. A re-ruling may land anywhere, `holds`
          included, and a button that let a player discover that afterwards would
          be a trap. It is also the whole reason the control is a disclosure
          rather than a one-click action — the second click is deliberate, and
          the first one is where the cost gets said.

          Not drawn at all when `appealable` is false, which covers three
          different states with one prop: already argued, game over, and the
          share view. Each of those has the button missing rather than present
          and refusing, because a control that explains why it cannot work is
          worse than one that was never offered. */}
      {appealable && onAppeal && (
        arguing ? (
          <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-3 space-y-2">
            <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
              What did it get wrong?
            </p>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-relaxed">
              Argue about the words you already said — they are what gets ruled again, and you
              cannot change them now that you have seen the thread. Saying you meant the thread
              all along earns nothing. One argument per ruling, and the new verdict stands
              whether it is better or worse than this one.
            </p>
            <textarea
              value={argument}
              onChange={e => setArgument(e.target.value)}
              disabled={appealing}
              maxLength={APPEAL_MAX}
              rows={4}
              autoFocus
              placeholder="It does run through the third one, because…"
              className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 disabled:opacity-50 resize-none"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={() => onAppeal(turn.id, argument)}
                disabled={appealing || !argument.trim()}
                className="flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-full bg-gray-900 text-white hover:bg-gray-700 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300 transition-colors disabled:opacity-40"
              >
                {appealing ? <Loader2 size={11} className="animate-spin" /> : <Gavel size={11} />}
                {appealing ? 'Being ruled again' : 'Put it to the referee'}
              </button>
              <button
                onClick={() => { setArguing(false); setArgument('') }}
                disabled={appealing}
                className="text-[11px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-40"
              >
                leave it
              </button>
              <span className="ml-auto text-[10px] text-gray-400 dark:text-gray-500 tabular-nums">
                {argument.length}/{APPEAL_MAX}
              </span>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setArguing(true)}
            className="flex items-center gap-1.5 text-[11px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 underline underline-offset-2"
          >
            <MessageSquareWarning size={11} /> I don’t agree with this ruling
          </button>
        )
      )}
    </div>
  )
}
