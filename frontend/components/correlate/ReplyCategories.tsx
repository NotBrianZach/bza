'use client'

import { useMemo } from 'react'
import { X } from 'lucide-react'
import { getMedium } from '@/lib/correlate/media'
import type { MediumId } from '@/lib/correlate/types'

/**
 * What can come back — the other half of the composer.
 *
 * ── WHY THIS IS A SECOND ROW AND NOT PART OF THE FIRST ────────────────────
 *
 * The medium tabs above it answer "what may I offer?". This answers "what may
 * they answer with?", and the exchange is NOT symmetric: a game's offerable
 * media and its replyable media are different lists (`replyMediaFor`), the
 * tuning weights the reply side only, and the share arithmetic takes media out
 * of the reply enum turn by turn as the chain gets ahead of itself. One row
 * showing both would have to lie about one of them.
 *
 * Until this existed the reply enum was computed server-side and never shown, so
 * "why did it answer with a song again" had no answer anywhere in the interface.
 * That question has been asked twice about muted media alone.
 *
 * ── THE THREE STATES, AND WHY THE DEAD ONES STILL RENDER ──────────────────
 *
 * Every medium the game can answer in appears, in one of three states:
 *
 *   LIVE    — in the reply enum for this turn. What `owedMedia` returned.
 *   BEHIND  — replyable and weighted, but it has already had its share of this
 *             branch, so it is out until the chain catches up.
 *   MUTED   — weighted to zero. Out until a slider moves.
 *
 * Showing the last two rather than filtering them is the point. A row of four
 * live media tells you nothing about the eight that are missing, and the whole
 * failure mode here is a medium that is quietly unavailable — a mute never
 * errors, it returns a perfectly good answer in some other medium. The dimmed
 * pills are the only place the interface says so.
 *
 * ── DOUBLE-CLICK, AND WHY IT MAY OVERRIDE BOTH ────────────────────────────
 *
 * Double-click asks for that medium ALONE, for the next turn only. It is allowed
 * on a BEHIND or MUTED pill as well as a live one, and that is deliberate rather
 * than an oversight: `replyIn` outranks the share arithmetic and the mute,
 * because a share is a statement about proportions across a whole game and this
 * is a statement about one turn. Refusing a direct request on the strength of a
 * long-run average would be the arithmetic overruling the person it is for.
 *
 * Double rather than single because single-click on a pill that is mostly a
 * STATUS READOUT would arm a request every time somebody went to read the row.
 * The tooltip carries the instruction, since a double-click affordance is not
 * visible — which is the known cost of choosing it, paid down with the hint line
 * and the title on every pill.
 */
export default function ReplyCategories({
  replyable,
  owed,
  muted,
  asked,
  onAsk,
  disabled,
}: {
  /** Every medium this game can answer in, in registry order. */
  replyable: MediumId[]
  /**
   * The reply enum for the NEXT turn — `owedMedia(tuning, replyable, history)`,
   * computed with the same inputs the turn route uses. If this row and the server
   * ever disagree it is showing a promise the next turn breaks, so it is worth
   * keeping those two call sites readable against each other.
   */
  owed: MediumId[]
  /** Replyable media weighted to zero, so a BEHIND pill is not labelled as one. */
  muted: MediumId[]
  /** The medium already asked for, or null. */
  asked: MediumId | null
  onAsk: (medium: MediumId | null) => void
  disabled?: boolean
}) {
  const rows = useMemo(() => replyable.map(id => ({
    id,
    label: getMedium(id)?.plural ?? id,
    // `muted` first: a muted medium is also never owed, and reporting it as
    // "already had its share" would name the wrong cause and send somebody
    // looking at the chain instead of at the slider.
    state: muted.includes(id) ? 'muted' as const
      : owed.includes(id) ? 'live' as const
        : 'behind' as const,
  })), [replyable, owed, muted])

  if (rows.length === 0) return null

  const askedLabel = asked ? getMedium(asked)?.plural ?? asked : null

  return (
    <div className="mb-3">
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
          What can come back
        </p>
        {asked
          ? (
            <button
              onClick={() => onAsk(null)}
              disabled={disabled}
              className="flex items-center gap-1 text-[10px] font-medium text-orange-700 dark:text-orange-300 hover:underline disabled:opacity-50"
            >
              <X size={10} />
              asking for {askedLabel} only
            </button>
          )
          : (
            <p className="text-[10px] text-gray-400 dark:text-gray-500">
              double-click one to ask for it alone
            </p>
          )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {rows.map(({ id, label, state }) => {
          const isAsked = asked === id
          const title = isAsked
            ? `Asking for ${label} only on this turn. Double-click again, or use the link above, to stop asking.`
            : state === 'live'
              ? `${label} can come back this turn. Double-click to ask for ${label} alone.`
              : state === 'behind'
                ? `${label} has already had its share of this branch, so it is not in the reply enum right now — it comes back as the chain catches up. Double-click to ask for ${label} anyway, for this turn only.`
                : `${label} is weighted to zero, so nothing can come back in it. Double-click to ask for ${label} anyway, for this turn only — a named medium outranks the mute.`

          return (
            <button
              key={id}
              // `onDoubleClick` only. No single-click handler at all, so a single
              // click is inert rather than a different action a player might
              // trigger while reading — the row's first job is to be read.
              onDoubleClick={() => { if (!disabled) onAsk(isAsked ? null : id) }}
              disabled={disabled}
              title={title}
              aria-pressed={isAsked}
              className={`px-2 py-1 rounded-full text-[11px] font-medium transition-colors select-none disabled:opacity-50 ${
                isAsked
                  ? 'bg-orange-500 text-white'
                  : state === 'live'
                    ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
                    // Both dead states share one treatment. They differ in cause
                    // and in how they come back, which the tooltip says; they do
                    // not differ in what they mean for this turn, so two shades
                    // of grey would be a distinction without a reading.
                    : 'bg-transparent text-gray-400 dark:text-gray-500 border border-dashed border-gray-200 dark:border-gray-700 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              {label}
              {state === 'muted' && <span className="ml-1 opacity-60">muted</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
