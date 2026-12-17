'use client'

import { Layers, Loader2, Send } from 'lucide-react'
import { SET_MAX, SET_MIN } from '@/lib/correlate/puzzles'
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
        <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed mb-3">
          Sets are records unless you widen the media in the panel. A thread that runs from a
          painting to a song is where this game is most itself.
        </p>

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
