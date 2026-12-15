import { NextResponse } from 'next/server'
import { isComposed } from '@/lib/correlate/media'
import { relationPermitted } from '@/lib/correlate/relations'
import {
  buildRetryPrompt,
  buildSalvageAccountPrompt,
  buildSystemPrompt,
  describeRejection,
  normalizeInterpretation,
  parseJsonObject,
  salvageQueries,
} from '@/lib/correlate/prompt'
import { turnByIndex } from '@/lib/correlate/graph'
import type { Interpretation, Offering } from '@/lib/correlate/types'
import { OfferingError, resolveReply } from '@/lib/offerings'

import { err } from './prepare'
import type { InterpretedTurn } from './interpret'
/** A catalogue refusing or rate-limiting us, as opposed to simply not matching. */
type ProviderFailure = { message: string; provider: string; upstreamStatus: number | null }

export async function resolveTurn(input: InterpretedTurn) {
  const {
    selfReply,
    partner,
    linkable,
    userId,
    game,
    tuning,
    move,
    media,
    inPlay,
    graph,
    answerIn,
    firstPass,
    legal,
    systemPrompt,
    userPrompt,
    callInterpreter,
    clock,
    read,
    muted,
    replyHistory,
    previous,
    relations,
    spent,
    claimedRelation,
    due,
    replyIn,
  } = input
  // --- 5. Make the reply real. It is not allowed to come back empty. ------
  //
  // A turn with no reply is a dead end: in a chain game the next move has nothing
  // to answer, so the game simply stops. That used to be treated as an acceptable
  // outcome ("the reply missed") and it is not one. Three stages, each cheaper to
  // reach than the last is to need:
  //
  //   1. the interpreter's own plan
  //   2. one corrective re-ask, told what failed, restricted to media that cannot
  //      fail for reasons it cannot see (so never back into the player's library)
  //   3. a server-side salvage search seeded from what the interpreter said
  //      carried across, then from the move itself
  //   4. the floor: a composed reply, which is authored rather than searched and
  //      therefore cannot miss, even in a medium the player has muted
  //
  // Stages 1-3 all reach the same places. Every one of them is restricted to media
  // the player has left on, and under the weighted default that is two catalogues
  // (Deezer, Cleveland) — so a single bad minute at either provider took all three
  // down together and the guarantee in this comment was really a guarantee about
  // somebody else's uptime. Stage 4 is the floor that makes it ours: a composed
  // medium is authored in the reply itself, so it is reachable whenever the
  // interpreter is, and the interpreter has already answered twice by the time we
  // get here.
  //
  // If the floor fails too, the turn is NOT recorded — better to ask the player to
  // try again than to write a permanent hole into their chain.
  let reply: Offering | null = null
  const failure: { current: ProviderFailure | null } = { current: null }
  let replySource: 'interpreter' | 'retry' | 'salvage' | 'floor' = 'interpreter'
  let interpretation = firstPass

  /**
   * `scoped: false` drops the player's narrowing for this attempt.
   *
   * Only stage 3 passes it. The engine guarantees that a legal turn carries a
   * real reply, and a guarantee outranks a preference — the same trade
   * `weightedReplyMedia` makes when a player mutes every medium. A player who
   * has scoped themselves into a corner gets an answer rather than a dead chain,
   * and the salvage note already tells them the reply was not the interpreter's
   * own choice.
   */
  const scopeMiss: { current: string | null } = { current: null }

  const tryResolve = async (
    plan: NonNullable<Interpretation['reply']>,
    scoped = true,
  ): Promise<Offering | null> => {
    // Timed in the same place it is guarded, so a catalogue that is slow and a
    // catalogue that is broken are distinguishable afterwards. Measured against
    // the live providers at about 0.9s for the music path — one search plus the
    // release-year enrichment — which is the figure this counter is here to keep
    // honest as the resolvers grow verification steps.
    const at = Date.now()
    clock.resolveCalls++
    try {
      return await resolveReply(plan, [...inPlay], {
        userId,
        scopes: scoped ? tuning.scopes : {},
        onScopeMiss: (why) => {
          scopeMiss.current = why
        },
      })
    } catch (e) {
      if (e instanceof OfferingError) {
        console.warn(`[correlate] reply resolve ${e.provider} upstream=${e.upstreamStatus}: ${e.message}`)
        failure.current = { message: e.message, provider: e.provider, upstreamStatus: e.upstreamStatus }
        return null
      }
      throw e
    } finally {
      clock.resolveMs += Date.now() - at
    }
  }

  if (legal) {
    // Stage 1.
    if (interpretation.reply) reply = await tryResolve(interpretation.reply)

    // Stage 2 — one re-ask, only into media that cannot fail on the player's data
    // and that the player has not turned off.
    if (!reply) {
      // The proportions filter applies to the retry too. It used to use the full
      // weighted list, which is one of the ways a game set to mostly music filled
      // up with stretches: the first attempt failed to find a song, and the second
      // was free to go wherever it liked.
      const retryMedia = answerIn
      // Order matters: a scope miss is checked before the generic "nothing
      // matched", because what it named did exist — it was simply somewhere the
      // player has ruled out, and telling the interpreter otherwise invites it to
      // re-propose the same reply with a different query.
      const problem = interpretation.replyRejection
        ? describeRejection(interpretation.replyRejection as any)
        : scopeMiss.current
          ? `${scopeMiss.current} — the player has narrowed where you may reach`
          : failure.current
            ? `the catalogue could not be reached (${failure.current.provider})`
            : 'nothing real matched what you named'
      const attempted = interpretation.reply?.query ?? interpretation.reply?.composed?.title ?? null

      console.warn(`[correlate] retrying reply in ${game.id}: ${problem}`)

      const retryRaw = await callInterpreter(
        buildSystemPrompt(game, retryMedia, relations, tuning, selfReply, retryMedia, false, [], partner),
        buildRetryPrompt({
          game,
          media: retryMedia,
          relations,
          move,
          previous,
          problem,
          attempted,
          reading: interpretation.reading,
          selfReply,
        }),
      )
      const retry = retryRaw
        ? normalizeInterpretation(parseJsonObject(retryRaw), retryMedia, relations, { linkable })
        : null

      if (retry?.reply) {
        const second = await tryResolve(retry.reply)
        if (second) {
          reply = second
          replySource = 'retry'
          // Adopt the retry's account of the exchange, not the first pass's: its
          // narration, carried and lost describe the reply that actually landed.
          // Legality is NOT revisited — that was ruled once, on the move.
          // `called` travels with `verdict` and for the same reason: both were
          // ruled on the first pass, and a retry is answering the move again
          // rather than re-judging it. A second completion seeing the guess for
          // the first time must not be able to overturn a ruling on it.
          interpretation = { ...retry, verdict: firstPass.verdict, called: firstPass.called }
          failure.current = null
          scopeMiss.current = null
        }
      }
    }

    // Stage 3 — the server tries on its own terms.
    if (!reply) {
      // Share-ordered and share-filtered. The server picking the medium is no
      // reason for the player's proportions to stop applying — scope is what gets
      // dropped at this stage (see tryResolve's `scoped: false`), not the weighting.
      for (const seed of salvageQueries(interpretation, move)) {
        for (const medium of answerIn.filter((m) => !isComposed(m))) {
          const found = await tryResolve(
            { medium, query: seed, framing: 'Found in answer to your move' },
            false,
          )
          if (found) {
            reply = found
            replySource = 'salvage'
            failure.current = null
            break
          }
        }
        if (reply) break
      }

      // Stage 3b — make the prose agree with the record.
      //
      // The interpretation still held narration, carried and lost from the first
      // pass, and all three describe the answer that could not be found. Storing
      // them next to a salvaged record is the one place this engine asserted
      // something untrue about what is on the table: the player reads an account of
      // an exchange that did not happen. So the account is re-asked for, against
      // the record that actually landed.
      //
      // One extra call on a path that has already made two, and only on that path.
      // When it fails, the fields are cleared rather than kept — an empty `carried`
      // says nothing, and the first pass's `carried` says something false.
      if (reply) {
        console.warn(`[correlate] salvaged a reply in ${game.id} after two interpreter attempts`)

        const accountRaw = await callInterpreter(
          buildSystemPrompt(game, media, relations, tuning, selfReply, answerIn, false, [], partner),
          buildSalvageAccountPrompt({ move, reply, reading: interpretation.reading, selfReply }),
        )
        const account = accountRaw ? parseJsonObject(accountRaw) : null
        const narration = typeof account?.narration === 'string' ? account.narration.trim() : ''

        interpretation = {
          ...interpretation,
          narration:
            narration ||
            'Two answers could not be found, so this record was searched for from the move ' +
              'itself. Nothing has been claimed about what connects them.',
          carried: typeof account?.carried === 'string' ? account.carried.trim() : '',
          lost: typeof account?.lost === 'string' ? account.lost.trim() : '',
        }
      }
    }

    // Stage 4 — the floor.
    //
    // Drawn from `media` (what the session can play) rather than `answerIn` (what
    // the player has asked for), because the mute is exactly what is being stepped
    // over. That is a stronger override than stage 3's: a scope is a preference
    // about where to reach, while tuning.ts calls a mute "the one share that is a
    // prohibition". It is justified by the alternative, not by the weighting — the
    // choice here is not "muted medium vs. chosen medium", it is "muted medium vs.
    // no turn at all", and a dead chain respects the player's mute by giving them
    // nothing. It is the same trade `weightedReplyMedia` already makes for a player
    // who mutes every medium, applied to the player who muted only the reachable
    // ones.
    //
    // The debt this incurs is honesty, and it is paid in three places: `replySource`
    // is 'floor' so the client can say a muted medium was used and why, `replyNote`
    // records it on the row, and the interpreter is told in the prompt that it is
    // answering where it was told not to. A silent floor would be worse than none —
    // the player would read a stretch in a game set to music and conclude the shares
    // do not work.
    //
    // Its own account is adopted wholesale, like stage 2 and unlike stage 3: the
    // floor authors the offering *and* describes it in one response, so there is no
    // gap between the record and the prose about it, and no third call to close one.
    if (!reply) {
      const floorMedia = media.filter(isComposed)

      if (floorMedia.length > 0) {
        console.warn(
          `[correlate] falling to the composed floor in ${game.id}: ` +
            `nothing reachable in ${answerIn.join(', ')}`,
        )

        const floorRaw = await callInterpreter(
          buildSystemPrompt(game, floorMedia, relations, tuning, selfReply, floorMedia, false, [], partner),
          buildRetryPrompt({
            game,
            media: floorMedia,
            relations,
            move,
            previous,
            selfReply,
            floor: true,
            problem: failure.current
              ? `nothing could be reached in ${answerIn.join(', ')} — the catalogue was ` +
                `unreachable (${failure.current.provider})`
              : `two attempts and a search found nothing real in ${answerIn.join(', ')}`,
            attempted: interpretation.reply?.query ?? interpretation.reply?.composed?.title ?? null,
            reading: interpretation.reading,
          }),
        )
        const floored = floorRaw
          ? normalizeInterpretation(parseJsonObject(floorRaw), floorMedia, relations, { linkable })
          : null

        if (floored?.reply) {
          // `scoped: false` for the same reason stage 3 passes it: a guarantee that
          // has already overridden the mute cannot coherently stop at the scope.
          const last = await tryResolve(floored.reply, false)
          if (last) {
            reply = last
            replySource = 'floor'
            interpretation = { ...floored, verdict: firstPass.verdict, called: firstPass.called }
            failure.current = null
            scopeMiss.current = null
          }
        }
      }
    }

    if (!reply) {
      // Everything is down. Do not persist a turn that can never be answered.
      return err(
        failure.current
          ? `${failure.current.message} Your move was not recorded — try it again in a moment.`
          : 'Could not find anything real to answer with. Your move was not recorded — try again.',
        failure.current?.upstreamStatus === 429 ? 429 : 503,
      )
    }
  }

  // A relation that requires a change of medium and did not get one is not the
  // relation that was used, whatever the interpreter said. Downgrade rather than
  // reject: the reply is real and the reading may still be good.
  let relation = interpretation.relation
  if (reply && relation && !relationPermitted(relation, move.medium, reply.medium)) {
    relation = null
  }

  // The query is kept so a miss stays legible. When the interpreter's reply was
  // *rejected* rather than merely unmatched, record that instead — a turn with a
  // reading, a narration and a blank reply used to be indistinguishable from a
  // search that found nothing, and only one of those is our bug.
  // What it reached for, and — when the first reach failed — how the answer was
  // actually arrived at. A salvaged reply is real but it was not the interpreter's
  // choice, and the log should not pretend otherwise.
  const reached = interpretation.reply?.query ?? interpretation.reply?.composed?.title ?? null
  // A floored reply names the mute when it broke one, because that is the part a
  // player reading the row back will want explained — "composed floor" alone looks
  // like a medium they picked.
  const replyNote =
    replySource === 'interpreter'
      ? reached
      : replySource === 'retry'
        ? reached
          ? `${reached} (second attempt)`
          : 'second attempt'
        : replySource === 'floor'
          ? `floor${reply && muted.includes(reply.medium) ? ', muted medium' : ''}: ${reached ?? 'composed from the move itself'}`
          : `salvaged: ${reached ?? 'searched from the move itself'}`

  // A callback is resolved to a real turn here, not trusted as an index. The
  // interpreter is given indexes because they read well in a prompt; the database
  // stores an edge.
  const linkedTurn = interpretation.link && legal ? turnByIndex(graph, interpretation.link.turnIndex) : null

  return { ...input, interpretation, reply, relation, replyNote, linkedTurn, replySource }
}

export type ResolvedTurn = Exclude<Awaited<ReturnType<typeof resolveTurn>>, NextResponse>
