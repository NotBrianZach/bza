'use client'

import { Layers, Loader2, Send } from 'lucide-react'
import { SET_MAX, SET_MIN } from '@/lib/correlate/puzzles'
import { NOTES_MAX } from '@/lib/correlate/tuning'
import { getMedium } from '@/lib/correlate/media'
import type { MediumId } from '@/lib/correlate/types'
import { VoiceHint } from './VoiceBar'

/**
 * The composer for Common Thread: ask for a set, then say what runs through it.
 *
 * Replaces `OfferingPicker` entirely for this mode rather than sitting beside it,
 * which is the whole reason the mode needed engine work at all. The picker asks
 * "which record, in which medium, framed how, claiming what" and every one of
 * those questions is the wrong question here — the player chooses nothing and
 * answers in prose.
 *
 * Two states, and which one is showing is a fact about the graph rather than a
 * mode this component is told to be in: a set with no answer yet is a set to
 * answer, and anything else is a board waiting for one to be laid. The board
 * passes `hasOpenSet` because it is the thing holding the path.
 */
export default function GuessPanel({
  hasOpenSet,
  setSize,
  onSetSize,
  onLay,
  laying,
  direction,
  onDirectionChange,
  settable,
  setIn,
  onSetInChange,
  mutedSettable,
  guess,
  onGuessChange,
  onSubmit,
  guessing,
  voicePhrase,
  accentRing,
  accentBg,
  accentChip,
  accentText,
  disabled,
}: {
  /** True when the turn in focus is a set nobody has answered. */
  hasOpenSet: boolean
  setSize: number
  onSetSize: (next: number) => void
  onLay: () => void
  laying: boolean
  /**
   * `tuning.notes` — the player's own words about where the sets should go.
   *
   * Named `direction` at this boundary and not `notes`, because what the field
   * is called to a player and what it is called in storage are different
   * questions and this is the only control in the mode that answers both. The
   * board passes `tuning.notes` straight in; see its comment on why this is the
   * same field the tuning panel edits rather than a second one.
   */
  direction: string
  onDirectionChange: (next: string) => void
  /**
   * Every medium a set could be drawn from — `settableMedia` of the session's
   * media, computed from the same exported function the route narrows with, so
   * the control cannot offer something the route would then drop.
   */
  settable: MediumId[]
  /** The media named for the next set, or empty for "whatever the shares leave". */
  setIn: MediumId[]
  onSetInChange: (next: MediumId[]) => void
  /**
   * Which of `settable` sit at a muted share.
   *
   * Shown rather than hidden, and labelled, because the request outranks the mute
   * — a player can pick a muted medium and get it. Hiding them would make the one
   * case this control exists for look impossible: a new game mutes everything but
   * music, so a picker that dropped muted media would offer exactly one chip.
   */
  mutedSettable: MediumId[]
  guess: string
  onGuessChange: (next: string) => void
  onSubmit: () => void
  guessing: boolean
  /** The spoken form of this control, or null when voice is not listening. */
  voicePhrase: string | null
  accentRing: string
  accentBg: string
  accentChip: string
  accentText: string
  /** The game is over, or something else is holding the floor. */
  disabled?: boolean
}) {
  if (!hasOpenSet) {
    return (
      <div className={`rounded-2xl border ${accentRing} ${accentBg} p-4`}>
        <p className="flex items-center gap-1.5 text-xs font-medium text-gray-700 dark:text-gray-200 mb-1">
          <Layers size={13} className={accentText} /> Ask for a set
        </p>
        <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed mb-3">
          Somebody picks two to four things that have one thing running through them, and commits to
          what it is before you see them. Then you say what it is.
        </p>

        {/*
          Said here rather than quietly worked around.

          `STARTING_SHARES` is `{music: 100}`, so a new game's sets are records
          until the player says otherwise — and that is the default's stated
          intent, not an oversight: "a player who wants a painting in the mix now
          gets it because they chose it, which is also when they will notice it".
          This mode is the one where that trade is most visible, because a thread
          that runs from a painting to a song to a theorem is the most interesting
          thing it can lay, so the one click is worth naming on the control rather
          than leaving to be discovered.

          The alternative was giving this game `coreMedia`, which would have
          unmuted them at creation. That field's own rule is that a medium belongs
          in it only when the game is impossible without it, and no single medium
          is load-bearing here — what this game wants is *more than one*, which is
          not a thing that list can say.
        */}
        {/* ── WHAT THE SET MAY BE MADE OF ────────────────────────────────────
            This used to be a sentence — "sets are records unless you widen the
            media in the panel" — which was true and was the wrong answer. The
            panel it pointed at holds twelve proportion sliders governing a whole
            game; what a player wants here is "this set, from these", and the
            sentence asked them to express a one-set wish as a permanent change to
            the weighting.

            Muted media are offered, not hidden. The request outranks the mute on
            the server, and hiding them would leave a new game showing a single
            chip — `STARTING_SHARES` is `{music: 100}` — which is the exact case
            the control exists for.

            Empty means no request, which is why there is no "all" chip: naming
            every medium is a request and would step over the mutes, while naming
            none hands the set back to the shares. The two are different and the
            line below says which is in force. */}
        {settable.length > 1 && (
          <div className="mb-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-gray-500 dark:text-gray-400">made of</span>
              {settable.map(m => {
                const on = setIn.includes(m)
                const muted = mutedSettable.includes(m)
                return (
                  <button
                    key={m}
                    onClick={() => onSetInChange(
                      on ? setIn.filter(x => x !== m) : [...setIn, m],
                    )}
                    disabled={laying || disabled}
                    title={muted && !on
                      ? `${getMedium(m)?.plural ?? m} are muted for this game — picking them here asks for them anyway, for this set, without changing the weighting.`
                      : undefined}
                    className={`text-[11px] px-2 py-1 rounded-full transition-colors ${
                      on
                        ? `${accentChip} font-medium`
                        : `bg-white/70 hover:bg-white dark:bg-gray-800/70 dark:hover:bg-gray-800 ${
                          muted
                            ? 'text-gray-400 dark:text-gray-500 line-through decoration-1'
                            : 'text-gray-600 dark:text-gray-300'
                        }`
                    } disabled:opacity-40`}
                  >
                    {getMedium(m)?.plural ?? m}
                  </button>
                )
              })}
            </div>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-relaxed mt-1">
              {setIn.length > 0
                ? 'Just these, for this set and the next, until you clear it. Overrides the panel’s weighting — including anything muted.'
                : 'Nothing picked, so the panel’s weighting decides. A thread that runs from a painting to a song is where this game is most itself.'}
            </p>
          </div>
        )}

        {/* ── WHERE THE SETS SHOULD GO ───────────────────────────────────────
            The opposite judgement from the size control below, reached on the
            same test, and the two sitting next to each other is the clearest
            statement of what that test is.

            Set size is a fact about the puzzle, so it lives here and nowhere
            else. A direction IS a disposition of whoever lays the set — it is
            `tuning.notes`, the same field the tuning panel edits, and this is a
            second door onto it rather than a second field. Two fields would be
            two things the setter is told with two chances to disagree, and the
            panel's copy is already wired through `describeTuning` to every other
            game.

            It is duplicated onto this control anyway, because in this mode the
            panel is the wrong place to *discover* it. The other eleven games let
            a player steer by playing a move; here the first thing that happens is
            somebody else's set, so a player who never opens the right-hand panel
            has no way to say "make it about X" and no reason to suspect there is
            one. The field that exists and cannot be found is the whole of the
            problem this solves.

            Shown only while there is no open set. Mid-puzzle it would read as a
            hint box on a question already asked — the thread is committed, and
            nothing typed here can reach it. */}
        <div className="mb-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              where these should go <span className="text-gray-400 dark:text-gray-500">(optional)</span>
            </span>
            <span className={`text-[10px] ml-auto ${direction ? accentText : 'text-gray-400 dark:text-gray-500'}`}>
              {direction ? `${direction.length}/${NOTES_MAX}` : 'anything'}
            </span>
          </div>
          <input
            type="text"
            value={direction}
            onChange={e => onDirectionChange(e.target.value)}
            disabled={laying || disabled}
            maxLength={NOTES_MAX}
            placeholder="a subject, a mood, something you are reading…"
            className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-[13px] text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 disabled:opacity-50"
          />
          {/* Said on the control, because it is the misunderstanding the control
              invites: a player who writes "nautical" and is handed three sea
              songs threaded on "they are all nautical" has been given back their
              own sentence as the answer. The setter prompt forbids exactly that
              (see `describeSetterAsk`), and saying so here is what makes the
              refusal legible rather than surprising. */}
          <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-relaxed mt-1">
            Steers what gets laid, not what the thread is — ask for sea voyages and you will still
            have to find what those particular three are doing. Kept for the next set too, and
            editable in the tuning panel.
          </p>
        </div>

        {/*
          The size control. Here rather than in the tuning panel, and that is a
          judgement rather than an oversight: `tuning` is what the player asks of
          their *partner* — which media it reaches for, how long it holds the
          floor — and it is sent to the interpreter on every turn. How many things
          are in a set is a fact about the puzzle, not a disposition of whoever
          lays it, and putting it there would have meant widening a shape that
          eleven other games read.
        */}
        <div className="flex items-center gap-1.5 mb-3">
          <span className="text-[11px] text-gray-500 dark:text-gray-400">how many</span>
          {Array.from({ length: SET_MAX - SET_MIN + 1 }, (_, i) => SET_MIN + i).map(n => (
            <button
              key={n}
              onClick={() => onSetSize(n)}
              disabled={laying || disabled}
              title={
                n === 2
                  ? 'Two is a pair, and a thread between two things is what Tag already is from the other side.'
                  : n === SET_MAX
                    ? 'Four is the ceiling: past it, a thread true of every item is usually too general to be a perception.'
                    : undefined
              }
              className={`text-[11px] w-6 h-6 rounded-full transition-colors tabular-nums ${
                setSize === n
                  ? `${accentChip} font-medium`
                  : 'bg-white/70 text-gray-600 hover:bg-white dark:bg-gray-800/70 dark:text-gray-300 dark:hover:bg-gray-800'
              } disabled:opacity-40`}
            >
              {n}
            </button>
          ))}
        </div>

        <button
          onClick={onLay}
          disabled={laying || disabled}
          className="flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-full bg-gray-900 text-white hover:bg-gray-700 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300 transition-colors disabled:opacity-40"
        >
          {laying ? <Loader2 size={11} className="animate-spin" /> : <Layers size={11} />}
          {laying ? 'Laying a set' : `Lay a set of ${setSize}`}
        </button>
      </div>
    )
  }

  return (
    <div className={`rounded-2xl border ${accentRing} ${accentBg} p-4`}>
      <p className="flex items-center gap-1.5 text-xs font-medium text-gray-700 dark:text-gray-200 mb-1">
        <Send size={13} className={accentText} /> What runs through them?
      </p>
      <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed mb-3">
        Say it in your own words — plainly is fine, and the referee is generous about wording and
        exact about the thing itself. It has to be something you can hear, see, read, feel or do: a
        shared year, country or word in the titles is a fact about the index and is ruled against
        however true it is. One answer per set, and then it tells you what it was laid for.
      </p>
      {/*
        A textarea, not an input. The claim form next door uses an input because a
        claim is a clause — "both of them keep circling back" — whereas a thread is
        often a sentence with a qualification in it, and a field that scrolls
        horizontally is a field that discourages the second half of the thought.
      */}
      <textarea
        value={guess}
        onChange={e => onGuessChange(e.target.value)}
        disabled={guessing || disabled}
        maxLength={400}
        rows={3}
        placeholder="They all…"
        className="w-full mb-3 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 disabled:opacity-50 resize-none"
      />
      <div className="flex items-center gap-2">
        <button
          onClick={onSubmit}
          disabled={guessing || disabled || !guess.trim()}
          className="flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-full bg-gray-900 text-white hover:bg-gray-700 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300 transition-colors disabled:opacity-40"
        >
          {guessing ? <Loader2 size={11} className="animate-spin" /> : <Send size={11} />}
          {guessing ? 'Being ruled on' : 'Say it'}
        </button>
        <VoiceHint phrase={voicePhrase} />
      </div>
    </div>
  )
}
