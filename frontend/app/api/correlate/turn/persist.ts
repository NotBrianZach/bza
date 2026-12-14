import { applyWorldDelta, describeRejection } from '@/lib/correlate/prompt'
import { autoTitleFor } from '@/lib/correlate/naming'
import type { Offering } from '@/lib/correlate/types'

import type { ResolvedTurn } from './resolve'
export async function commitTurn(input: ResolvedTurn) {
  const {
    claimedRelation,
    session,
    sessionId,
    userId,
    write,
    parent,
    turnIndex,
    branch,
    game,
    move,
    selfReply,
    tuning,
    tuningChanged,
    muted,
    selfReplyDepth,
    firstPass,
    legal,
    world,
    seed,
    prediction,
    clock,
    interpretation,
    reply,
    relation,
    replyNote,
    linkedTurn,
    replySource,
  } = input
  // --- 6. Persist ---------------------------------------------------------
  //
  // `world_delta` is written per turn because a branched game has no single world:
  // the world anywhere is the fold of the deltas along the path that reached it.
  // mediaVisited goes *into* the delta rather than being bolted onto the session
  // world afterwards, so the fold reproduces it instead of losing it.
  //
  // Three things the engine writes in rather than asks for, and all three are
  // here because the fold is what has to reproduce them:
  //
  //  - `mediaVisited`, bookkeeping a prompt does worse than arithmetic.
  //  - the carried and authored seed, on a tier-3 switch. Without it the seed
  //    this turn was played against would exist only in this request, and every
  //    later fold would start from the destination's canned premise — the exact
  //    content the switch was built to avoid. It goes *under* the interpreter's
  //    delta, so a scene it transformed on this very turn still wins.
  //  - `record`, the prediction tally, now derived from the ruling rather than
  //    kept by the interpreter. See migration 77.
  const seedIntoDelta = branch.switchedFrom ? seed : {}
  const storedDelta: Record<string, any> | null = legal
    ? {
        ...seedIntoDelta,
        ...interpretation.worldDelta,
        mediaVisited: visitedAfter(world, move, reply),
        ...(interpretation.called === true || interpretation.called === false
          ? { record: recordAfter(world, interpretation.called) }
          : {}),
      }
    : null

  /**
   * The move as stored, which on a self-reply may be re-framed.
   *
   * The partner is allowed to narrow what it is answering — the stopping rather
   * than the reach — and when it does, the row has to say so, or the board shows
   * the whole offering next to a reading of one part of it. The original record is
   * untouched: this changes which part is in play, never which record it is, and a
   * blank or missing `reframing` leaves the framing exactly as it was played.
   */
  const storedMove: Offering =
    selfReply && interpretation.reframing ? { ...move, framing: interpretation.reframing } : move

  // An illegal move leaves the world untouched — nothing was established.
  const nextWorld = legal ? applyWorldDelta(world, { ...interpretation, worldDelta: storedDelta! }) : world
  const autoTitle = autoTitleFor({
    turnIndex,
    currentTitle: session.title,
    gameName: game.name,
    moveTitle: move.title,
  })

  return write(
    session.updated_at,
    {
      session_id: sessionId,
      user_id: userId,
      turn_index: turnIndex,
      parent_turn_id: parent?.id ?? null,
      move_by: selfReply ? 'partner' : 'player',
      // Always stated, switched or not. A row that names its own game needs no
      // resolution against a session that may since have been read differently,
      // and `null` keeps meaning exactly one thing — "written before migration
      // 76" — rather than two.
      mode: branch.mode,
      move_offering: storedMove,
      reply_offering: reply,
      reply_query: replyNote,
      relation,
      claimed_relation: claimedRelation,
      reading: interpretation.reading,
      narration: interpretation.narration,
      carried: interpretation.carried || null,
      lost: interpretation.lost || null,
      facts: interpretation.facts,
      // Stored verbatim and never interpreted. The ruling beside it is only
      // checkable if the thing it ruled on is still there — which it was not,
      // before migration 77.
      prediction,
      prediction_called: prediction ? (interpretation.called ?? null) : null,
      world_delta: storedDelta,
      link_turn_id: linkedTurn?.id ?? null,
      link_note: linkedTurn ? interpretation.link!.note : null,
      tuning,
      legal,
    },
    {
      world_state: nextWorld,
      ...(tuningChanged ? { tuning } : {}),
      ...(autoTitle ? { title: autoTitle } : {}),
    },
    {
      replyReason: interpretation.replyReason,
      // A legal turn always carries a real reply now, so there is no "missed" to
      // report. What the client still wants to know is whether the answer was the
      // interpreter's first choice.
      replySource,
      // Whether the floor had to answer in a medium the player turned off. Computed
      // here rather than client-side because the server already holds both the
      // normalized tuning and the reply; re-deriving it from the row and the session
      // would be the same arithmetic done twice, and wrong the moment they disagree.
      replyBrokeMute: replySource === 'floor' && !!reply && muted.includes(reply.medium),
      replyRejected: firstPass.replyRejection ? describeRejection(firstPass.replyRejection as any) : null,
      // How many turns the partner has now taken in a row, so a client running a
      // continuation knows where it stands without re-deriving it from the rows it
      // has in memory. Zero on a player's turn — which is also what resets it.
      selfReplyDepth,
      // The game this turn was played under, and the one it left. Sent rather than
      // left to the client to re-derive, because the turn row already carries
      // `mode` and the board folds the row in — this is only here so an armed
      // switch can be cleared on confirmation rather than on optimism.
      mode: branch.mode,
      switchedFrom: branch.switchedFrom,
      /*
       * Where the time went. See `clock`.
       *
       * `total` is measured inside the handler, so it excludes the platform's own
       * request overhead and the network — which is the right scope for it: this
       * number's job is to apportion the work this route controls, and a figure
       * that silently folded in a cold start would make the apportionment lie.
       * `total - interpreter - resolve` is the remainder: prompt construction, the
       * session and turn reads, and the transaction.
       */
      timings: {
        interpreterMs: clock.interpreterMs,
        interpreterCalls: clock.interpreterCalls,
        resolveMs: clock.resolveMs,
        resolveCalls: clock.resolveCalls,
        totalMs: Date.now() - clock.startedAt,
      },
    },
  )
}

/**
 * Which media this branch has now touched.
 *
 * Bookkeeping the engine does better than a prompt can, and it belongs in the
 * turn's delta rather than in the session world: a branch that has only ever played
 * music should say so even while a sibling branch has crossed four media.
 */
function visitedAfter(world: Record<string, any>, move: Offering, reply: Offering | null): string[] {
  const visited = new Set<string>(Array.isArray(world.mediaVisited) ? world.mediaVisited : [])
  visited.add(move.medium)
  if (reply) visited.add(reply.medium)
  return [...visited]
}

/**
 * The prediction tally after this turn.
 *
 * Same shape as `visitedAfter` and there for the same reason, one step further
 * along: this is bookkeeping the interpreter used to do about itself. Prediction's
 * whole world is `record: {hits, misses}`, and it was maintained by the model in
 * its own delta, scored from prose the model had just written — while the guess
 * that produced the score was not stored anywhere. So the hit rate of the game
 * that is about a hit rate could not be recomputed or disagreed with.
 *
 * It is the same move `relations.ts` describes making when the interpreter's
 * `threadsUsed` array became a real `relation` column: a rule that depended on a
 * model remembering to append became a fact about the log.
 *
 * Read off the folded world rather than counted over the rows, which is what
 * `mediaVisited` does and is correct for the same reason — the world *is* the
 * fold of the deltas along this path, so incrementing it is counting them.
 * `prediction_called` on the rows is the independent record that makes this
 * checkable.
 */
function recordAfter(world: Record<string, any>, called: boolean): { hits: number; misses: number } {
  const current = world.record
  const hits = typeof current?.hits === 'number' ? current.hits : 0
  const misses = typeof current?.misses === 'number' ? current.misses : 0
  return called ? { hits: hits + 1, misses } : { hits, misses: misses + 1 }
}
