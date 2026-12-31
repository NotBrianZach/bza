'use client'

import { useState } from 'react'
import {
  Antenna, ArrowRight, CheckCircle2, GitBranch, Link2, MessageSquare, Repeat, Shuffle,
  SignalZero, Target,
} from 'lucide-react'
import { getMedium } from '@/lib/connection/media'
import { RELATIONS } from '@/lib/connection/relations'
import { childrenOf, type TurnGraph } from '@/lib/connection/graph'
import { isAppealTurn, isGuessTurn, normalizeVerdict } from '@/lib/connection/puzzles'
import { isSelfReply } from '@/lib/connection/continuation'
import { isStationTurn, STATION_TURN_LINE } from '@/lib/connection/station'
import type { ConnectionClaim, ConnectionTurn } from '@/lib/connection/types'
import type { OfferingPlayer } from './useOfferingPlayer'
import OfferingCard from './OfferingCard'
import Workout from './Workout'
import DiscussPanel from './DiscussPanel'
import PuzzleBlock, { isPuzzleTurn } from './PuzzleBlock'
import { useSelectionIn } from './useSelectionIn'

/**
 * One exchange: the move, how it was read, the reply, and what carried across.
 *
 * Lifted out of `ConnectionBoard` unchanged. It was already a separate function
 * with a fully typed prop list and no closure over the board's state, which is
 * why it is the first thing to move: the extraction cannot alter behaviour
 * because there was no captured behaviour to alter. Its only local state is the
 * selection hook and `discussing`, both of which belong to one exchange rather
 * than to the board, and both of which the board rendered a dozen copies of
 * without ever being able to see them.
 */
export default function TurnBlock({
  turn, graph, player, accentText, accentChip, isFocus, onFocus, playedAs,
  claims = [], graphIndexOf, onClaim, gameName, onAppeal, appealing,
}: {
  turn: ConnectionTurn
  graph: TurnGraph
  player: OfferingPlayer
  accentText: string
  accentChip: string
  /** The game this exchange is read under, for the discussion's context. */
  gameName?: string
  /** True when the next move answers this turn. */
  isFocus: boolean
  onFocus: (id: string) => void
  /**
   * The name of the game this turn was played under, when it was not the game
   * being played now. Null otherwise, and the marker is then not drawn.
   *
   * Load-bearing in the same way `move_by` is: a turn ruled by Tag's referee
   * must not read as a turn the current game ruled. The player would be looking
   * at a chain that appears to have been judged by rules it never met.
   */
  playedAs?: string | null
  /** Every rhyme claimed that touches this turn, either end. */
  claims?: ConnectionClaim[]
  /** Turn index for a claim's other end, so a claim can name it. */
  graphIndexOf?: (id: string) => number | null
  /** Open the claim form from this turn. Absent when a claim is not possible here. */
  onClaim?: () => void
  /**
   * Argue with the ruling on this turn. Absent when arguing is not possible —
   * which the board decides by not passing it, the same way `onFocus` withholds
   * the answer control from a read-only rendering.
   *
   * The board owns the absence because the one part of the question this
   * component cannot answer is whether the game is still live; everything else —
   * is this a ruled guess, has it been argued already — is a fact about the graph
   * and is decided below, where the graph is.
   */
  onAppeal?: (guessTurnId: string, argument: string) => void
  /** True while THIS ruling is being argued, not while any of them is. */
  appealing?: boolean
}) {
  /**
   * Whose move this was.
   *
   * Load-bearing, not decorative. A turn the partner took alone must never be
   * labelled "you offered": the player would be shown a chain they appear to have
   * built and did not, with no way to tell. It is the same rule the reply pipeline
   * follows about a dropped reply versus a search that found nothing — two
   * different things must not look alike.
   */
  /*
   * Highlighting a span inside this exchange opens a conversation about it.
   *
   * The hook is scoped to this block rather than the document, so the exchange
   * that owns the selection is the one that hears about it — the board renders a
   * dozen of these at once and a document-level listener would have to guess.
   *
   * Declared above the illegal-turn early return below, because hooks cannot sit
   * after one. The refused-move branch renders no selectable prose, so these go
   * unused there, which costs one listener and is the price of the rule.
   */
  const { ref: textRef, selected, clear } = useSelectionIn<HTMLDivElement>()
  const [discussing, setDiscussing] = useState<string | null>(null)

  /**
   * Common Thread turns are a different shape and are rendered by their own
   * component.
   *
   * Below the hooks rather than above them, for the reason the illegal-move
   * branch further down gives for being there: hooks cannot sit after a return,
   * and a component that returned before calling them on some turns and after on
   * others would be calling a different number of hooks per render. The cost is
   * one unused selection listener on a turn with no selectable prose, which is
   * the same price that branch already pays.
   *
   * Above the illegal check, which is not an ordering accident either: neither
   * puzzle route can write `legal: false`, so a Common Thread turn reaching the
   * refused-move rendering would mean something upstream is wrong, and the
   * honest thing is for it to render as what it is — a set with no move offering
   * would otherwise go through `OfferingCard offering={null}`.
   */
  if (isPuzzleTurn(turn)) {
    /*
     * Whether this ruling can still be argued with — two facts about the graph
     * and nothing about the session.
     *
     * A ruled guess, and no child carrying an argument. The second clause is the
     * one-appeal rule and it is asked here rather than in `PuzzleBlock` because
     * `PuzzleBlock` is handed one row: a component that was given the graph only
     * to answer this would be given it only to answer this.
     *
     * Written against the verdict rather than against being a guess turn, because
     * a guess row exists only once a ruling has been written onto it and an
     * unruled one would have nothing to dispute. Both routes already guarantee
     * that; the check states it rather than relying on it.
     */
    const appealable = isGuessTurn(turn)
      && normalizeVerdict(turn.guess_verdict) !== null
      && !childrenOf(graph, turn.id).some(isAppealTurn)
    return (
      <PuzzleBlock
        turn={turn}
        player={player}
        accentText={accentText}
        accentChip={accentChip}
        isFocus={isFocus}
        onFocus={onFocus}
        appealable={appealable}
        onAppeal={onAppeal}
        appealing={appealing}
      />
    )
  }

  const alone = isSelfReply(turn)
  const byStation = isStationTurn(turn)
  const moveLabel = byStation
    ? 'playing on from'
    : alone ? 'it offered, to itself' : 'you offered'

  /**
   * The move, once the two shapes that do not have one are out of the way.
   *
   * `move_offering` is nullable — see the note on it in lib/connection/types.ts —
   * and everything from here down is written for an exchange, which has a record
   * for a move by definition. Reaching this with null means a row whose shape
   * this build does not recognise: a turn carrying neither a record, a set nor a
   * guess. Said plainly rather than crashed on or silently skipped, because a
   * missing exchange in the middle of a chain the player is reading is worth
   * knowing about, and an empty `<li>` is the one rendering that hides it.
   */
  const move = turn.move_offering
  if (!move) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-600 p-4">
        <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
          Turn {turn.turn_index + 1} — this exchange cannot be read by this version of the board.
        </p>
      </div>
    )
  }

  if (!turn.legal) {
    return (
      <div className="rounded-2xl border border-dashed border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 p-4">
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-red-600 dark:text-red-400 mb-3">
          <SignalZero size={13} /> Turn {turn.turn_index + 1} — turned away, the connection did not hold
        </p>
        <OfferingCard offering={move} player={player} label={moveLabel} compact />
        {turn.claimed_relation && (
          <p className="mt-2 text-[11px] text-red-500 dark:text-red-400">
            claimed <span className="font-medium">{RELATIONS[turn.claimed_relation]?.name ?? turn.claimed_relation}</span>
          </p>
        )}
        {turn.reading && <p className="mt-3 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{turn.reading}</p>}
        {turn.narration && <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{turn.narration}</p>}
      </div>
    )
  }

  const physical = [move, turn.reply_offering].find(o =>
    o && ['gesture', 'movement', 'stretch', 'exercise'].includes(o.medium))
  const crossed = turn.reply_offering && turn.reply_offering.medium !== move.medium
  const linked = turn.link_turn_id ? graph.nodes.get(turn.link_turn_id)?.turn ?? null : null

  return (
    <div className="space-y-3" ref={textRef}>
      <div className="flex items-center gap-2 flex-wrap">
        <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500">Turn {turn.turn_index + 1}</p>
        {playedAs && (
          <span
            title={`This exchange was played and ruled under ${playedAs}. The game was switched after it.`}
            className="flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
          >
            <Shuffle size={9} /> {playedAs}
          </span>
        )}
        {alone && (
          <span
            title="You took no turn here — it answered its own last offering."
            className="flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
          >
            <Repeat size={9} /> on its own
          </span>
        )}
        {turn.relation && (
          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 ${accentText}`}>
            {RELATIONS[turn.relation]?.name ?? turn.relation}
          </span>
        )}
        {/* When a player claimed one relation and the interpreter saw another, show
            both. The disagreement is more interesting than either alone. */}
        {turn.claimed_relation && turn.claimed_relation !== turn.relation && (
          <span className="text-[10px] text-gray-400 dark:text-gray-500">
            claimed {RELATIONS[turn.claimed_relation]?.name ?? turn.claimed_relation}
          </span>
        )}
        {crossed && (
          <span className="flex items-center gap-1 text-[10px] text-gray-400 dark:text-gray-500">
            {getMedium(move.medium)?.plural}
            <ArrowRight size={9} />
            {getMedium(turn.reply_offering!.medium)?.plural}
          </span>
        )}
        {isFocus ? (
          <span className={`ml-auto text-[10px] font-medium px-1.5 py-0.5 rounded-full ${accentChip}`}>
            answering this
          </span>
        ) : (
          <button
            onClick={() => onFocus(turn.id)}
            title="Take your next move from here instead, as a new branch"
            className="ml-auto flex items-center gap-1 text-[10px] text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
          >
            <GitBranch size={10} /> branch from here
          </button>
        )}
      </div>

      {/* Compact when the partner is answering itself: the record is the one
          directly above, already shown in full as the answer it was. What is new
          here is the label and the framing — it may have narrowed to one part of
          its own offering — and both of those survive the compact card. */}
      <OfferingCard
        offering={move}
        player={player}
        label={moveLabel}
        compact={alone}
      />

      {/* The guess, between the move and the reading.
          Position is the point: it goes *above* the answer, which is the order it
          happened in, so the player reads their own call before seeing what came
          back. Shown even when `prediction_called` is null — a guess with no
          ruling is a real state (the interpreter did not answer the field) and
          hiding the guess would make it look as though none was made. */}
      {turn.prediction && (
        <div className="flex items-start gap-2 pl-1">
          {turn.prediction_called === true ? (
            <CheckCircle2 size={13} className="flex-shrink-0 mt-0.5 text-emerald-500 dark:text-emerald-400" />
          ) : turn.prediction_called === false ? (
            <Target size={13} className="flex-shrink-0 mt-0.5 text-gray-400 dark:text-gray-500" />
          ) : (
            <Target size={13} className="flex-shrink-0 mt-0.5 text-gray-300 dark:text-gray-600" />
          )}
          <p className="text-xs leading-relaxed">
            <span className="text-gray-400 dark:text-gray-500">
              {turn.prediction_called === true ? 'you called it — ' : 'you predicted — '}
            </span>
            <span className="text-gray-600 dark:text-gray-300">{turn.prediction}</span>
          </p>
        </div>
      )}

      {turn.reading && (
        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed pl-1 italic">{turn.reading}</p>
      )}

      {/* A station turn has no reading, and this is not one — it says what
          happened and makes no claim about the pairing. Rendered from `move_by`
          rather than read off the row, because a sentence stored in the database
          would be prose nobody wrote and the first thing to go stale. Grey and
          not italic, so it does not read as the interpreter's voice. */}
      {byStation && (
        <p className="flex items-start gap-1.5 text-xs text-gray-400 dark:text-gray-500 leading-relaxed pl-1">
          <Antenna size={12} className="flex-shrink-0 mt-0.5" />
          <span>{STATION_TURN_LINE}</span>
        </p>
      )}

      {turn.reply_offering ? (
        <OfferingCard
          offering={turn.reply_offering}
          player={player}
          label={byStation ? 'the station played' : 'came back'}
        />
      ) : (
        // Only reachable for turns recorded before the reply pipeline guaranteed
        // an answer: a legal turn is no longer persisted without one, so this is
        // history rather than a current outcome.
        <div className="rounded-xl border border-dashed border-gray-300 dark:border-gray-600 p-3">
          <p className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
            <SignalZero size={13} /> No answer was recorded for this turn
            {turn.reply_query ? ` — it reached for “${turn.reply_query}”` : ''}.
          </p>
        </div>
      )}

      {physical && <Workout key={turn.id} turn={turn.id} label={physical.title} />}

      {turn.narration && (
        <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed pl-1">{turn.narration}</p>
      )}

      {/* A connection the player could not have seen from where they were standing:
          an earlier exchange, possibly on a branch they have not visited since, that
          this one rhymes with. */}
      {linked && turn.link_note && (
        <a
          href={`#turn-${linked.turn_index}`}
          className="flex items-start gap-1.5 pl-1 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
        >
          <Link2 size={12} className="flex-shrink-0 mt-0.5" />
          <span>
            <span className="text-gray-400 dark:text-gray-500">rhymes with turn {linked.turn_index + 1} · </span>
            {turn.link_note}
          </span>
        </a>
      )}

      {/*
        The player's own claimed rhymes, beside the interpreter's volunteered one.
        Same edge, claimed from the other side — so they belong in the same place,
        visually distinguished by carrying a verdict. Three verdicts and three
        colours, with `thin` deliberately *not* red: "something is there and it is
        less than you said" is a real result and the one this engine produces
        best, and colouring it as failure would be the UI disagreeing with the
        ruling.
      */}
      {claims.map(claim => {
        const otherId = claim.from_turn_id === turn.id ? claim.to_turn_id : claim.from_turn_id
        const otherIndex = graphIndexOf?.(otherId) ?? null
        const mine = claim.from_turn_id === turn.id
        const tone = claim.verdict === 'holds'
          ? 'text-emerald-600 dark:text-emerald-400'
          : claim.verdict === 'thin'
            ? 'text-amber-600 dark:text-amber-400'
            : claim.verdict === 'no'
              ? 'text-gray-500 dark:text-gray-400'
              : 'text-gray-400 dark:text-gray-500'
        return (
          <div key={claim.id} className="flex items-start gap-1.5 pl-1 text-xs">
            <Link2 size={12} className={`flex-shrink-0 mt-0.5 ${tone}`} />
            <span className="min-w-0">
              <span className={`font-medium ${tone}`}>
                {claim.verdict === 'holds' ? 'holds'
                  : claim.verdict === 'thin' ? 'thin, but there'
                  : claim.verdict === 'no' ? 'does not hold'
                  : 'unruled'}
              </span>
              <span className="text-gray-400 dark:text-gray-500">
                {' · '}{mine ? 'you claimed' : 'claimed from'} turn{' '}
                {otherIndex !== null ? otherIndex + 1 : '?'}
                {' · '}
              </span>
              <span className="text-gray-600 dark:text-gray-300">&ldquo;{claim.note}&rdquo;</span>
              {claim.ruling && (
                <span className="block text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                  {claim.ruling}
                </span>
              )}
            </span>
          </div>
        )
      })}

      {/* Offered quietly and only where a claim is possible, because most turns
          will never carry one and a button on all of them is noise. */}
      {onClaim && claims.length === 0 && (
        <button
          onClick={onClaim}
          className="flex items-center gap-1.5 pl-1 text-[11px] text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          <Link2 size={11} /> this rhymes with an earlier turn
        </button>
      )}

      {/* The point of a cross-medium game: what survived, and what did not. */}
      {(turn.carried || turn.lost) && (
        <div className="pl-1 grid sm:grid-cols-2 gap-2">
          {turn.carried && (
            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
              <span className="text-gray-400 dark:text-gray-500">carried · </span>{turn.carried}
            </p>
          )}
          {turn.lost && (
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              <span className="text-gray-400 dark:text-gray-500">lost · </span>{turn.lost}
            </p>
          )}
        </div>
      )}

      {turn.facts.length > 0 && (
        <ul className="pl-1 space-y-1">
          {turn.facts.map((f, i) => (
            <li key={i} className={`text-xs ${accentText} leading-relaxed flex gap-1.5`}>
              <CheckCircle2 size={12} className="flex-shrink-0 mt-0.5" /> <span>{f}</span>
            </li>
          ))}
        </ul>
      )}

      {/* That the conversation exists at all, said once.

          The offer below is perfect and unreachable: it appears only once you
          have highlighted something, so the only players who find it are the
          ones who already guessed it was there. Reported as "I don't see the
          discuss panel" by someone who had a question they wanted to ask —
          which is the whole feature failing for want of a sentence.

          On the focus turn only, and gone the moment anything is selected. A
          line under all dozen exchanges would be the other failure: a hint
          repeated until it is furniture. */}
      {isFocus && !selected && !discussing && (
        <p className="mt-2 text-[10px] text-gray-400 dark:text-gray-500">
          Highlight any line to ask about it — including what a term means, or how
          it compares to something you already know.
        </p>
      )}

      {/* The floating offer. Fixed-position, at the end of the selection, which
          is where the cursor already is — a button at the top of the block would
          be a trip back up the page for something the player asked for by
          highlighting. Hidden once the panel is open on that same span, since the
          panel quotes it back and two copies is noise. */}
      {selected && discussing !== selected.text && (
        <button
          onClick={() => { setDiscussing(selected.text); clear() }}
          style={{ position: 'fixed', left: selected.x, top: selected.y + 6, zIndex: 50 }}
          className="flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-full bg-indigo-600 text-white shadow-lg hover:bg-indigo-700 transition-colors"
        >
          <MessageSquare size={11} /> Talk about this
        </button>
      )}

      {discussing && (
        <DiscussPanel
          move={move}
          reply={turn.reply_offering}
          gameName={gameName}
          reading={turn.reading}
          selection={discussing}
          onClose={() => setDiscussing(null)}
        />
      )}
    </div>
  )
}
