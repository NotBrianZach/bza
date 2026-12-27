'use client'

import { Layers, Loader2, Send } from 'lucide-react'
import { SET_MAX, SET_MIN } from '@/lib/connection/puzzles'
import { NOTES_MAX, SET_KIND_MAX } from '@/lib/connection/tuning'
import { getMedium, OPEN_MEDIUM } from '@/lib/connection/media'
import type { Dj } from '@/lib/connection/djs'
import type { MediumId } from '@/lib/connection/types'
import PartnerOffer from './PartnerOffer'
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
  setKind,
  onSetKindChange,
  djs,
  djId,
  dj,
  customDjs,
  onDjChange,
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
   * Every medium a set may be asked for — `requestableSetMedia` of the session's
   * media, computed from the same exported function the route narrows with, so
   * the control cannot offer something the route would then drop.
   *
   * That is the *requestable* list and not the settable one, so it ends with the
   * open medium, which the weighting can never reach and a player can always ask
   * for. The difference is stated on both functions; the short of it is that one
   * answers "what may be drawn from by proportion" and this one answers "what may
   * be named", and only the second is a question about a control.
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
  /**
   * `tuning.setKind` — the kind of thing the player typed, for the open medium.
   *
   * Passed whether or not the chip is on, because the field keeps what was typed
   * across an untick: see `setKindFrom` on why the two halves of the request are
   * edited independently. Whether it is being ACTED on is `openKindFor`'s
   * question and the route's, not this control's.
   */
  setKind: string
  onSetKindChange: (next: string) => void
  /**
   * Who may be asked to lay the set — `listedDjs` of everything this browser
   * knows, which is what the board's other two pickers are given.
   *
   * The personas were always laying these sets: the route resolves one per set
   * and stamps it on the key row, so a set could be read back as somebody's taste
   * from the day the mode shipped. What it could not be was CHOSEN, because the
   * only picker lives inside the "Open it for me" block and this mode does not
   * get one. That is the gap this closes, and it is a display gap rather than an
   * engine one.
   */
  djs: { id: string; name: string; from: string }[]
  /**
   * The chosen persona, or null for "nobody in particular".
   *
   * Null is the default and is NOT the same as nobody laying the set. The route
   * falls back to a deterministic per-session pick, which is what stops a set
   * being a roll — so null means "the game picks", and the copy under the control
   * says so rather than leaving somebody to think the field does nothing.
   */
  djId: string | null
  /** Who will lay it, picked or not, and the player's own personas. */
  dj?: Dj | null
  customDjs?: Dj[]
  onDjChange: (id: string | null) => void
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

            The last chip is the open medium, and it is last because it is the
            only one that is not a kind of thing: every chip before it names
            something with a catalogue behind it, and that one asks the player to
            name the kind themselves. It carries no share and so can never be
            muted, which is why the muted branch below never reaches it.

            Empty means no request, which is why there is no "all" chip: naming
            every medium is a request and would step over the mutes, while naming
            none hands the set back to the shares. The two are different, and the
            line below is shown only in the first case — "nothing picked" is
            already legible from the chips, so saying it was a sentence earning
            its keep by restating the control it sits under. */}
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
                    title={m === OPEN_MEDIUM
                      ? 'Name a kind of thing nothing here catalogues — recipes, buildings, chess games. The setter writes the items instead of looking them up, so you are shown them as composed rather than as records.'
                      : muted && !on
                        ? `${getMedium(m)?.plural ?? m} are muted for this game. Picking them asks for them, and stops them being muted.`
                        : undefined}
                    /*
                     * THREE unselected styles, not two, and the third is the fix
                     * for a chip row that read as two things being already on.
                     *
                     * `muted` means "this game's weighting has it at zero" and is
                     * drawn struck through. The open medium has no share at all,
                     * so `mutedMedia` never returns it and it fell into the
                     * remaining branch — the one that means "live and available"
                     * — where it sat next to `music` as the only other un-struck
                     * chip. On a new game, whose shares are `{music: 100}`, that
                     * is five struck chips and two plain ones, and the two plain
                     * ones look picked.
                     *
                     * It cannot borrow the muted style either: a struck-through
                     * chip says the weighting has turned this off, and nothing
                     * has turned this off — there is no weighting that could.
                     * So it gets its own: dimmed like a muted one, because it is
                     * not part of the live mix, and un-struck because it was
                     * never excluded from it.
                     */
                    className={`text-[11px] px-2 py-1 rounded-full transition-colors ${
                      on
                        ? `${accentChip} font-medium`
                        : `bg-white/70 hover:bg-white dark:bg-gray-800/70 dark:hover:bg-gray-800 ${
                          m === OPEN_MEDIUM
                            ? 'text-gray-400 dark:text-gray-500 italic'
                            : muted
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
            {/* ── THE OPEN MEDIUM'S OWN FIELD ──────────────────────────────
                Shown on the chip rather than beside it, because the chip alone
                asks for nothing: a set "made of something else" with no kind
                named is the vaguest instruction this control could send, and the
                route refuses it outright when it is the only thing picked. The
                field appearing on the tick is what makes the second half of the
                request discoverable at the moment it becomes necessary.

                Its contents survive an untick — see `setKindFrom`. A player who
                unticks to lay one set of records has not said they stopped
                caring about recipes, and retyping it would be the control
                forgetting something they can see it was told. */}
            {setIn.includes(OPEN_MEDIUM) && (
              <div className="mt-2">
                <input
                  type="text"
                  value={setKind}
                  onChange={e => onSetKindChange(e.target.value)}
                  disabled={laying || disabled}
                  maxLength={SET_KIND_MAX}
                  placeholder="a kind of thing — recipes, bridges, chess games, knots…"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-[13px] text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 disabled:opacity-50"
                />
                <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-relaxed mt-1">
                  {setKind.trim()
                    /* Said once, here, and not on the cards: a player who asked
                       for this knows they asked. Repeating "composed" on every
                       item would be the interface apologising for a thing the
                       player chose. */
                    ? 'Nothing here catalogues these, so the setter writes them — you will be shown them as composed, not as records. It cannot check whether one is real.'
                    : 'Say what kind, or this asks for nothing.'}
                </p>
              </div>
            )}

            {setIn.length > 0 && (
              <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-relaxed mt-1">
                Just these, for this set and the next, until you clear it. Your partner’s settings
                follow what you pick.
              </p>
            )}
            <PartnerOffer asked={setIn} dj={dj} customDjs={customDjs} onSwitchDj={onDjChange}
              lead="For what you picked:" disabled={laying || disabled} />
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
            <span className="text-[11px] text-gray-500 dark:text-gray-400">prompt</span>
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
        {/* ── WHOSE TASTE ─────────────────────────────────────────────────────
            Below the direction and above the size, which puts the three controls
            in the order of what they govern: what the set may be made of, what it
            should be about, who picks it, how many. Whose taste is the only one
            of the four that is a person, so it reads oddly first and naturally
            here, next to the button it affects.

            Nothing selected by default. The route's deterministic per-session
            pick stands until somebody chooses, and the line below says that in
            as many words — a control that looked unset while quietly selecting
            somebody would be the interface disagreeing with the game, and a set
            with nobody behind it is a roll, which is the thing the personas exist
            to prevent. */}
        {djs.length > 0 && (
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="text-[11px] text-gray-500 dark:text-gray-400">laid by</span>
            <select
              value={djId ?? ''}
              onChange={e => onDjChange(e.target.value || null)}
              disabled={laying || disabled}
              className="text-[11px] bg-transparent text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 rounded-full px-2 py-1 focus:outline-none disabled:opacity-40"
              aria-label="Whose taste lays the set"
            >
              <option value="">whoever this game picked</option>
              {djs.map(d => (
                <option key={d.id} value={d.id}>{d.name} — {d.from}</option>
              ))}
            </select>
            {djId && (
              <button
                onClick={() => onDjChange(null)}
                disabled={laying || disabled}
                className="text-[10px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 underline underline-offset-2 disabled:opacity-40"
              >
                hand it back
              </button>
            )}
          </div>
        )}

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
