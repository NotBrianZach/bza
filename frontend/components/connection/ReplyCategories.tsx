'use client'

import { useMemo } from 'react'
import { Repeat2, X } from 'lucide-react'
import { getMedium } from '@/lib/connection/media'
import {
  djHomeLabel, suggestDjsForReply, SWITCHES_OFFERED, type Dj,
} from '@/lib/connection/djs'
import type { MediumId } from '@/lib/connection/types'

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
 * ── CLICK ADDS, DOUBLE-CLICK ASKS FOR ONE ALONE ───────────────────────────
 *
 * A single click puts that medium into the request and clicking it again takes
 * it out, so the row builds a LIST. A double-click replaces the whole list with
 * that one medium — "this one alone", which is what the row did on every
 * double-click when the request could only ever name one.
 *
 * The list is an enum the reply picks ONE medium from, not a set that all comes
 * back. That is why the header reads "asking for music or art only" rather than
 * "and", and why naming two is a genuinely weaker request than naming one: three
 * media out of eleven replyable is still a narrowing, and the difference being
 * expressed is "answer me in art" against "answer me in anything but prose".
 *
 * Either gesture may name a BEHIND or MUTED medium, and that is deliberate
 * rather than an oversight. Refusing a direct request on the strength of a
 * long-run average would be the arithmetic overruling the person it is for.
 *
 * ── THE REQUEST STANDS UNTIL IT IS WITHDRAWN ──────────────────────────────
 *
 * It used to last one turn: `ConnectionBoard` held it in `useState` and cleared
 * it when a move landed, on the reasoning that a stored request could "silently
 * govern a second turn nobody asked it to". It now lives in `tuning.replyIn`
 * alongside `dj` and `shares`, the other two things the player asks of their
 * partner, and it persists exactly as they do.
 *
 * The old objection was right about silence and wrong about scope, so the silence
 * is what got fixed. This row is where a standing request is visible: the asked
 * pills stay lit and the "asking for X only" link stays on screen for as long as
 * it stands, and that link is the withdrawal. A request you can see on every turn
 * is not governing anything silently — whereas a request that evaporated while
 * the partner and the shares it was chosen with persisted was the tuning
 * disagreeing with itself one turn later.
 *
 * Two consequences visible right here:
 *
 * A MUTED pill clicked does not stay muted. `askFor` lifts the mute as part of
 * the same write, because a stored request and a stored mute on one medium
 * contradict each other on every turn forever — the per-turn version could live
 * with that contradiction only because both expired. So the pill goes from
 * "muted" to live, which is the honest display of what the click did.
 *
 * A BEHIND pill clicked stays behind, and should. The share arithmetic is a
 * statement about proportions over a whole branch and it corrects itself as the
 * chain catches up; there is nothing there to withdraw, and `replyIn` still
 * outranks it for every turn the request stands.
 *
 * Single click used to be inert, on the reasoning that a pill which is mostly a
 * STATUS READOUT should not arm a request every time somebody goes to read the
 * row. What that traded away was the only gesture most people try — the request
 * was reachable solely through an affordance nothing on screen can show. The
 * trade now runs the other way round and costs less either way: the cheap
 * gesture makes the WEAK request, one more medium allowed, and the deliberate
 * one makes the strong exclusive request. A stray click widens the enum by one
 * instead of muting the other ten.
 *
 * ── THE SWALLOWED FIRST CLICK ─────────────────────────────────────────────
 *
 * A double-click fires click, click, dblclick in that order, so the single-click
 * handler sees the first of the pair before the double-click lands. The second
 * is dropped on `e.detail` — 2 on the second click of a pair, 1 on a real single
 * click, and 0 for a keyboard Enter or Space, which is why the test is `< 2` and
 * not `=== 1`. Gating on equality would make the whole row unusable without a
 * mouse.
 *
 * Letting that first click through rather than holding every click behind a
 * double-click timer: the common case is a double-click on an unasked pill, where
 * the swallowed click adds it and the dblclick then narrows to it alone — same
 * end state, nothing visibly reversed, and no delay added to every single click
 * to pay for it. Double-clicking a pill that was already asked for among others
 * does flash it off and back on; the end state is still right, and that is the
 * rarer gesture of the two.
 *
 * ── AND THE PARTNER FOLLOWS THE REQUEST ───────────────────────────────────
 *
 * The medium tabs above this row have offered a partner switch since the tabs
 * existed, on the reasoning that choosing artworks and being answered by a
 * sound-system selector is the loudest version of the mismatch. This row had the
 * same mismatch and no switch, and it is the worse half of the two, because
 * `replyIn` OUTRANKS the mute: asking for artworks under The Calculator — whose
 * whole `knows` is theorems and phenomena — does not fail and does not fall back.
 * An artwork comes back, interpreted by a partner with nothing to say about one.
 * The offer side at least had the share arithmetic to stop it.
 *
 * It is NOT a correction, for the same reason the tabs' row is not: `DJ_REACH`
 * means any persona may reach into any medium and that is the good case. The line
 * says who else is in the room. `suggestDjsForReply` is empty whenever the
 * partner is at home in any ONE of the asked media, whenever a persona the player
 * wrote is on duty, and whenever nothing is asked for at all — which is the
 * ordinary case, so this row's default state is silent.
 *
 * Switching goes through `choosePartner` like every other door onto `tuning.dj`,
 * so it lifts the mute off the new partner's media too. That matters more here
 * than it looks: the request is per-turn and `tuning.dj` persists, so without the
 * lift, switching would honour this turn's request and leave the next turn back
 * under whatever the shares already said.
 */
export default function ReplyCategories({
  replyable,
  owed,
  muted,
  asked,
  onAsk,
  dj,
  customDjs = [],
  onSwitchDj,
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
  /**
   * The media already asked for, in `replyable` order, or empty.
   *
   * A list rather than one medium because a click adds — see the header. Empty
   * means "no request", which is NOT the same as every medium being asked for:
   * an empty request hands the turn the share arithmetic's enum, and naming all
   * of them would hand it the whole replyable set and step over the mute.
   */
  asked: MediumId[]
  /**
   * The new list, and what changed to produce it.
   *
   * The list arithmetic lives in here because this is the side that holds the
   * current one; `changed` goes out with it so the caller can log which gesture
   * on which pill happened, rather than having to diff two arrays to find out.
   */
  onAsk: (
    next: MediumId[],
    changed: { medium: MediumId | null; action: 'added' | 'removed' | 'only' | 'cleared' },
  ) => void
  /**
   * Who is answering — the RESOLVED partner, not `tuning.dj`.
   *
   * Same shape and same reason as `OfferingPicker`'s: the board resolves one off
   * the session id when the field is empty, and this row needs the name it is
   * about. But the two props are read for opposite purposes and that difference
   * bites, so it is worth stating. `OfferingPicker` shows a switch for a resolved
   * partner because a switch WRITES `tuning.dj` and so makes the resolved one
   * real. The panel's amber notice is keyed on `tuning.dj` instead, because an
   * unpicked partner shapes no reply and warning about one invents a problem.
   *
   * This row is the first kind: it offers a write, never a warning.
   */
  dj?: Dj | null
  /** The player's own personas, so theirs can be offered first. */
  customDjs?: Dj[]
  /**
   * Switch to this persona. Omit and the row shows pills only, which is what a
   * read-only or partnerless surface wants.
   */
  onSwitchDj?: (id: string) => void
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

  /*
   * Keyed on the whole asked list rather than the last pill clicked, because the
   * question is whether the partner can answer the request AS IT NOW STANDS. A
   * row keyed on the last click would offer a switch for art and keep offering it
   * after the next click added music, with the partner able to answer perfectly
   * well in music all along.
   *
   * Computed after the `rows.length` return above so a game with nothing
   * replyable cannot offer a partner for a row it does not render.
   */
  const candidates = suggestDjsForReply(asked, dj ?? null, customDjs)
  const offered = candidates.slice(0, SWITCHES_OFFERED)
  const hidden = candidates.length - offered.length

  /*
   * Both rebuilds keep `replyable` order — registry order — rather than the order
   * things were clicked in, so the header line reads the same whichever way the
   * list was assembled and the pills do not reshuffle as media go in and out.
   */
  const withMedium = (id: MediumId) => replyable.filter(m => m === id || asked.includes(m))
  const withoutMedium = (id: MediumId) => asked.filter(m => m !== id)

  const askedLabels = asked.map(m => getMedium(m)?.plural ?? m)
  // "music or art", never "and": the list is an enum one reply is picked from, so
  // "and" would promise two answers where one is coming.
  const askedLabel = askedLabels.length === 0
    ? null
    : askedLabels.length === 1
      ? askedLabels[0]
      : `${askedLabels.slice(0, -1).join(', ')} or ${askedLabels[askedLabels.length - 1]}`

  return (
    // No bottom margin: this now sits in `OfferingPicker`'s `space-y-3` stack,
    // which spaces it like every other section of the form. Carrying its own
    // `mb-3` in there worked only because the margins collapsed, which is the
    // sort of thing that reads as a bug the next time somebody moves the row.
    <div>
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
          What can come back
        </p>
        {asked.length > 0
          ? (
            /* The withdrawal, and the whole reason a STANDING request is not a
               silent one. It names what is being asked and it is the way to stop
               asking, on screen on every turn for as long as the request stands.
               "every turn" rather than nothing is the one word that distinguishes
               this from the per-turn version it replaced. */
            <button
              onClick={() => onAsk([], { medium: null, action: 'cleared' })}
              disabled={disabled}
              title={`Every turn is being asked for ${askedLabel}. This stands until you withdraw it — click to stop asking.`}
              className="flex items-center gap-1 text-[10px] font-medium text-orange-700 dark:text-orange-300 hover:underline disabled:opacity-50"
            >
              <X size={10} />
              asking for {askedLabel} every turn
            </button>
          )
          : (
            <p className="text-[10px] text-gray-400 dark:text-gray-500">
              click to ask for one, double-click for it alone
            </p>
          )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {rows.map(({ id, label, state }) => {
          const isAsked = asked.includes(id)
          const alone = isAsked && asked.length === 1

          /* Two sentences, kept apart because they answer different questions:
             where this medium stands with the engine, and what a click does to
             it. The second half is the only place a double-click is named, since
             the gesture has no visible affordance. */
          const standing = state === 'live'
            ? `${label} can come back this turn.`
            : state === 'behind'
              ? `${label} has already had its share of this branch, so it is not in the reply enum right now — it comes back as the chain catches up.`
              : `${label} is weighted to zero, so nothing can come back in it.`

          /* "every turn" in both asked branches, because the request now stands
             until it is withdrawn. The per-turn wording this replaced ("for this
             turn only") was true of the old `useState` and is the single most
             misleading thing the row could say about a stored field.

             The muted branch promises a LIFT rather than an override. Asking no
             longer merely outranks the mute for one turn — `askFor` removes it,
             because a stored request beside a stored mute would contradict itself
             forever. The behind branch still says "outranks", which is still
             exactly what happens: the arithmetic is not a setting to undo. */
          const instruction = isAsked
            ? alone
              ? `Every turn is being asked for ${label} alone, until you withdraw it. Click to stop asking, or click another to allow that one too.`
              : `Every turn is being asked for ${label}, one of ${asked.length}, until you withdraw it. Click to drop it, or double-click to ask for ${label} alone.`
            : state === 'live'
              ? `Click to ask for ${label} on every turn until you withdraw it; double-click to ask for it alone.`
              : state === 'muted'
                ? `Click to ask for ${label} anyway — that lifts the weighting off zero, so it stops being muted. Double-click to ask for it alone.`
                : `Click to ask for ${label} anyway — a named medium outranks the share arithmetic for as long as the request stands. Double-click to ask for it alone.`

          const title = `${standing} ${instruction}`

          return (
            <button
              key={id}
              onClick={e => {
                // The first click of a double-click arrives here; the second is
                // dropped on `detail`, which is 0 for a keyboard activation and
                // so has to pass. See the header.
                if (disabled || e.detail >= 2) return
                if (isAsked) onAsk(withoutMedium(id), { medium: id, action: 'removed' })
                else onAsk(withMedium(id), { medium: id, action: 'added' })
              }}
              // Always "this one alone", never a clear, so the gesture does not
              // depend on whether the swallowed first click left the pill asked
              // or unasked — which is the one thing the caller cannot see. The
              // way to stop asking entirely is the single click and the link.
              onDoubleClick={() => { if (!disabled) onAsk([id], { medium: id, action: 'only' }) }}
              disabled={disabled}
              title={title}
              aria-pressed={isAsked}
              className={`px-2 py-1 rounded-full text-[11px] font-medium transition-colors select-none disabled:opacity-50 ${
                /* One orange for every asked pill, whether it is the only one or
                   one of four. "Am I asking for just this?" is answered by
                   counting the orange pills and by the header line above, so a
                   second shade would restate what the row already shows — the
                   same call the dead states make below. */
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

      {/* BELOW the pills, not above: it is a consequence of what was just
          clicked, and a line that pushed the pills down as you used them would
          move the thing being clicked out from under the cursor.

          `hidden` is counted rather than dropped, same as the medium tabs' row —
          the panel's picker holds all of them, grouped, and a silent truncation
          would read as "these are the only three". */}
      {offered.length > 0 && onSwitchDj && (
        <div className="text-[11px] space-y-1 mt-2">
          <p className="text-gray-400 dark:text-gray-500">
            {/* Names what the current partner DOES know rather than what they do
                not. The asked media are already on screen as orange pills one
                line up, so restating them here would be the third time the
                request is spelled out; what is not on screen anywhere is why
                this line appeared. */}
            {dj?.name} knows {djHomeLabel(dj)}. For what you asked back:
          </p>
          <div className="flex items-center gap-1.5 flex-wrap">
            {offered.map(d => (
              <button
                key={d.id}
                onClick={() => onSwitchDj(d.id)}
                disabled={disabled}
                title={d.is}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border transition-colors disabled:opacity-50 ${
                  d.custom
                    ? 'border-gray-400 dark:border-gray-400 text-gray-800 dark:text-gray-100 font-medium'
                    : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-gray-400 dark:hover:border-gray-500'
                }`}
              >
                <Repeat2 size={11} />
                {d.name}
                <span className="text-gray-400 dark:text-gray-500">
                  {d.custom ? 'yours' : d.from}
                </span>
              </button>
            ))}
            {hidden > 0 && (
              <span className="text-gray-400 dark:text-gray-500">
                +{hidden} more in Your partner
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
