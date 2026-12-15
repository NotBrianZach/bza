import { NextResponse } from 'next/server'
import { getGame } from '@/lib/correlate/games'
import {
  buildSeedPrompt,
  buildSeedSystemPrompt,
  buildSystemPrompt,
  buildUserPrompt,
  describeRejection,
  normalizeInterpretation,
  normalizeSeed,
  parseJsonObject,
  systemPromptParts,
  type ElsewhereContext,
  type TurnContext,
} from '@/lib/correlate/prompt'
import { linkableTurns, worldFor } from '@/lib/correlate/graph'
import { gatesLegality } from '@/lib/correlate/tuning'
import {
  carriedSeedKeys,
  derivedSeedSpec,
  pathSinceSwitch,
  playedUnder,
  switchSeed,
} from '@/lib/correlate/switching'
import type { Offering } from '@/lib/correlate/types'

import { err, type PreparedTurn } from './prepare'
import { interpreter, type InterpreterImage } from './interpreter'
const HISTORY_TURNS = 8
/** How many off-branch exchanges the interpreter is offered to point back at. */
const ELSEWHERE_TURNS = 12

/**
 * Appended to the user prompt on the one re-ask after an unreadable response.
 *
 * Says nothing about the failed attempt, deliberately — see the re-ask below.
 * What it does is name the one property the first response lacked and the one
 * behaviour most likely to have caused it, which is prose running long enough to
 * cost the object its closing brace.
 */
const STRICT_OUTPUT_NOTE =
  'OUTPUT DISCIPLINE FOR THIS TURN\n' +
  'The response must be one complete JSON object, closing brace included. An object that stops ' +
  'early is worth less than a short one: keep every prose field at the short end of the lengths ' +
  'given above, put nothing outside the braces, and do not restate the world — only the keys this ' +
  'exchange changed.'
/**
 * The images in play this turn, so the interpreter can look at them.
 *
 * The deepest quality ceiling in this section, and the one no amount of prompt
 * work could raise. `buildSystemPrompt` has a long block — READING A RECORD YOU
 * CANNOT PERCEIVE — explaining that artwork and film arrive "as a name, an
 * attribution and at most a line of description", and asking the interpreter to
 * reason honestly about a record it cannot see. For anything with a picture, that
 * limit was never real: `Perceptible` has carried `{kind: 'image', url}` since
 * artwork existed, and two other routes in this app (manga-parse, site-extract)
 * have been sending `image_url` content blocks to the same provider all along.
 *
 * So a painting on the table stops being the string "Sunflowers — Van Gogh,
 * 1888" and becomes the painting. Every axis in tuning.ts is downstream of that:
 * Abstraction sits at Concrete by default, and "reach for what the move literally
 * contains" is an instruction nothing could follow while the contents were
 * withheld.
 *
 * Two images at most, and which two is not arbitrary — the move and the thing it
 * answers are the two records the reading is *about*. The path's history stays
 * textual: it is context, the exchange has already been read, and a dozen images
 * would cost more than the turn.
 *
 * Audio is not reachable the same way. A song cannot be put in a prompt at all,
 * which leaves its words as the equivalent unlock and Deezer does not carry them.
 */
function lookAt(move: Offering, previous: Offering | null): InterpreterImage[] {
  const images: InterpreterImage[] = []
  const add = (o: Offering | null, of: string) => {
    if (o?.perceptible?.kind === 'image' && o.perceptible.url) {
      images.push({ url: o.perceptible.url, of, medium: o.medium })
    }
  }
  add(move, 'the move')
  add(previous, 'the offering on the table')
  return images
}

export async function interpretTurn(input: PreparedTurn) {
  const {
    selfReplyDepth,
    userId,
    session,
    game,
    tuning,
    branch,
    path,
    graph,
    parent,
    turnIndex,
    move,
    previous,
    selfReply,
    body,
    media,
    relations,
    spent,
    released,
    claimedRelation,
    answerIn,
    due,
    partner,
    replyIn,
    muted,
    replyHistory,
  } = input
  const { clock, callInterpreter, maxTokens } = interpreter(input)
  // --- 3b. A seed, for a switch between two games that both have a premise --
  //
  // Only tier 3 reaches this, which today is `duel` ↔ `transformation`: two games
  // that both turn on a `scene`. The scene the player built crosses over, and
  // whatever the destination declares *about* a scene has to be written for the
  // one that arrived — Transformation's `invariants` is "what has survived every
  // transformation so far", and its canned value is a true statement about a bus
  // shelter and a meaningless one about anywhere else.
  //
  // This is the engine's only call that produces seed rather than delta content,
  // and it fails closed. A premise that cannot be authored means the switch does
  // not happen, because the only alternative is the canned one — which is exactly
  // the dishonesty the tier existed to avoid. The move is not recorded, so the
  // player can simply take it again.
  //
  // Nothing durable is written here. The result goes into the switching turn's
  // `world_delta` further down, the way `mediaVisited` does, so every later fold
  // reproduces it from the row instead of needing this call repeated.
  let authoredSeed: Record<string, unknown> = {}
  const needsSeed = branch.switchedFrom ? derivedSeedSpec(branch.switchedFrom, branch.mode) : []

  /**
   * The world as it stood under the game being left.
   *
   * What there is to carry, and null when nothing is being left. Folded the old
   * way on purpose: this is the departing branch's own world, so the departing
   * game's seed and the departing game's sub-path are the right inputs — using
   * the new game's seed here would ask what Transformation's world was on turns
   * that were Duel.
   */
  const worldBefore = branch.switchedFrom
    ? worldFor(
        getGame(branch.switchedFrom)!.seedWorld,
        branch.boundaries.length > 0 ? {} : ((session.world_state ?? {}) as Record<string, any>),
        graph,
        pathSinceSwitch(path, session.mode),
      )
    : null

  if (branch.switchedFrom && worldBefore && needsSeed.length > 0) {
    const leaving = getGame(branch.switchedFrom)!
    const carried: Record<string, any> = {}
    for (const key of carriedSeedKeys(branch.switchedFrom, branch.mode)) {
      if (worldBefore[key] !== undefined) carried[key] = worldBefore[key]
    }

    const seedRaw = await callInterpreter(
      buildSeedSystemPrompt(game),
      buildSeedPrompt({ from: leaving, to: game, carried, keys: needsSeed }),
    )
    const authored = seedRaw
      ? normalizeSeed(
          parseJsonObject(seedRaw),
          game,
          needsSeed.map((k) => k.key),
        )
      : null

    if (!authored) {
      console.warn(
        `[correlate] could not author ${needsSeed.map((k) => k.key).join(', ')} for ` +
          `${leaving.id} → ${game.id}`,
      )
      return err(
        `${game.name} could not be set up on this scene. Your move was not recorded — try it again.`,
        502,
      )
    }
    authoredSeed = authored
  }

  /**
   * The seed this turn's world folds onto.
   *
   * Identical to `game.seedWorld` for every switch but tier 3, and for every turn
   * that is not a switch at all. Tier 3 is where it differs: the carried keys come
   * from the world as it stood and the authored ones from the call above.
   */
  const seed =
    branch.switchedFrom && worldBefore
      ? switchSeed(branch.switchedFrom, branch.mode, worldBefore, authoredSeed)
      : game.seedWorld

  // --- 4. The interpreter --------------------------------------------------
  //
  // The world is a property of the branch, not of the session: two branches that
  // both establish something about the same place are each coherent and are not
  // each other's. See worldFor() for what happens to sessions written before that
  // was true.
  // Folded along `branch.since`, not the whole path. `worldFor` replays deltas
  // from the game's seed, and replaying Tag's `chain` deltas onto Embodiment's
  // `{learned, sensations}` seed produces a world that is neither game's — so
  // after a switch the replay has to start at the switch. That is what
  // `pathSinceSwitch` computes, and it is also the strongest argument for the
  // switch being a branch: the boundary is a thing the replay can see.
  //
  // The session cache is passed only when this branch has never switched. For a
  // switched branch `session.world_state` is the *old* game's world, so the
  // legacy fallback inside `worldFor` would hand it over wholesale — the one
  // case where trusting that column is worse than folding from less.
  const world = worldFor(
    seed,
    branch.boundaries.length > 0 || branch.switchedFrom
      ? {}
      : ((session.world_state ?? {}) as Record<string, any>),
    graph,
    branch.since,
  )

  // The whole path, not `branch.since`: an interpreter shown only the turns
  // played under its own rules loses the continuity that makes switching worth
  // doing. The ones from before the boundary are labelled rather than hidden —
  // which is a sentence per-turn `mode` is what makes sayable.
  const history: TurnContext[] = path.slice(-HISTORY_TURNS).map((t) => ({
    turn_index: t.turn_index,
    move_offering: t.move_offering,
    reply_offering: t.reply_offering,
    relation: t.relation,
    reading: t.reading,
    narration: t.narration,
    carried: t.carried,
    // So the interpreter is not shown its own offerings attributed to the player.
    move_by: t.move_by,
    played_as: playedUnder(t, session.mode, branch.mode)?.name ?? null,
  }))

  // Everything the player can see but this branch did not live through. Offered so
  // a callback has somewhere to point, and kept deliberately thin so it cannot be
  // mistaken for context the exchange inherits.
  const onPath = new Set(path.map((t) => t.id))
  const elsewhere: ElsewhereContext[] = graph.order
    .filter((t) => t.legal && !onPath.has(t.id))
    .slice(-ELSEWHERE_TURNS)
    .map((t) => ({
      turn_index: t.turn_index,
      move_offering: t.move_offering,
      reply_offering: t.reply_offering,
      carried: t.carried,
    }))

  const linkable = linkableTurns(graph, parent?.id ?? null).map((t) => t.turn_index)

  /**
   * The player's guess at what their own move will draw back.
   *
   * Accepted from *any* game, not only Prediction, and that is not an oversight
   * being preserved — the field has always been ungated here while
   * `wantsPrediction` gated only whether the composer renders an input. Reading
   * the registry to decide would make the schema and the field disagree the
   * moment a client posts one.
   *
   * Null on a self-reply: there is no move of the player's, so there is nothing
   * of theirs to have predicted.
   */
  const prediction = selfReply ? null : body?.prediction?.trim() || null

  /**
   * The pictures in play, resolved once and used twice: the prompt has to claim
   * they are attached and the request has to attach them, and those two must come
   * from the same place or the prompt lies about what it is holding.
   */
  const seeing = lookAt(move, previous)
  const seenMedia = [...new Set(seeing.map((i) => i.medium))]

  /**
   * Split rather than joined, because this is the one call whose prefix repeats.
   *
   * Every turn of a game at the same tuning produces the same `stable` half, so
   * it is the only place a cache breakpoint can pay for itself. `callInterpreter`
   * puts the marker on it; see `systemPromptParts` for what had to move below the
   * line to make the prefix hold.
   */
  const systemPrompt = systemPromptParts(
    game,
    media,
    relations,
    tuning,
    selfReply,
    answerIn,
    !!prediction,
    seenMedia,
    partner,
  )
  const userPrompt = buildUserPrompt({
    game,
    media,
    relations,
    world,
    history,
    elsewhere,
    move,
    previous,
    selfReply,
    selfReplyFrom: selfReply ? parent!.turn_index : null,
    selfReplyDepth,
    // Said only when the player went back, because on a straight continuation it
    // would be a sentence of prompt that tells the interpreter nothing.
    parentIndex: parent && parent.turn_index !== turnIndex - 1 ? parent.turn_index : null,
    claimedRelation,
    spent,
    switchedFrom: branch.switchedFrom
      ? {
          name: getGame(branch.switchedFrom)?.name ?? branch.switchedFrom,
          // True only on a tier-1 switch, where the shapes match and nothing was
          // reset. `since` holding the whole path is what that looks like here.
          keptWorld: branch.since.length > 0,
          released,
        }
      : null,
    prediction,
    turnIndex,
    tuning,
    due,
  })

  // Coerced against the media it was actually offered, not every medium in play.
  // Otherwise a reply landing in a medium that is over its share would be accepted
  // here after having been excluded from the enum — which would make the filter a
  // suggestion again, the exact failure this pass exists to remove.
  const read = (raw: string) =>
    normalizeInterpretation(parseJsonObject(raw), answerIn, relations, { muted, linkable })

  /**
   * One pass with the pictures attached, and a text-only pass if that fails.
   *
   * The fallback is not defensive habit — it covers a failure mode that is real
   * and outside our control. The provider fetches these URLs itself, so a
   * catalogue that starts bot-walling hotlinked images takes the vision call down
   * with it while the rest of the turn is perfectly playable. (This app has been
   * there: artwork moved from Chicago to Cleveland for exactly that reason.) The
   * right behaviour then is a slightly worse reading, not a refused turn.
   *
   * The second pass drops `seeing` from the system prompt too, which matters —
   * `buildSystemPrompt` branches on it, and a prompt that claims a picture is
   * attached when the attempt to attach it just failed would be the one lie the
   * block exists to prevent.
   */
  let firstRaw = await callInterpreter(systemPrompt, userPrompt, seeing)

  if (firstRaw === null && seeing.length > 0) {
    console.warn(
      `[correlate] vision pass failed in ${game.id} (${seeing.length} image(s): ` +
        `${seeing.map((i) => i.of).join(', ')}); retrying without them`,
    )
    firstRaw = await callInterpreter(
      buildSystemPrompt(game, media, relations, tuning, selfReply, answerIn, !!prediction, [], partner),
      userPrompt,
    )
  }

  if (firstRaw === null) return err('Interpreter unavailable. Try that move again in a moment.', 502)

  let firstPass = read(firstRaw)

  /**
   * ONE RE-ASK ON AN UNREADABLE RESPONSE.
   *
   * The asymmetry this closes: the reply pipeline below has a four-stage ladder
   * for an answer that will not resolve, and a response that will not *parse* had
   * none at all — it returned 502 and told the player to take the move again.
   * Which is what they were doing, by hand, once or twice a session. The engine
   * was asking a person to perform the retry it already knew how to perform
   * everywhere else.
   *
   * Identical prompts but for one appended paragraph, which is the only honest
   * form: this is a fresh completion with no memory of the first, so "your last
   * response was malformed" would be a sentence about a conversation it was not
   * part of. What it gets instead is a stronger output discipline, which is
   * actionable without reference to anything it cannot see.
   *
   * Exactly one. Two re-asks would be most of a turn's latency spent on a
   * response that is probably failing for a reason a third sample will not fix,
   * and `parseJsonObject` now salvages the common cause before it gets here.
   */
  if (!firstPass) {
    console.warn(
      `[correlate] unreadable interpretation in ${game.id} ` +
        `(${firstRaw.length} chars, maxTokens ${maxTokens}); re-asking once. ` +
        `head: ${JSON.stringify(firstRaw.slice(0, 120))} tail: ${JSON.stringify(firstRaw.slice(-120))}`,
    )
    const secondRaw = await callInterpreter(systemPrompt, `${userPrompt}\n\n${STRICT_OUTPUT_NOTE}`)
    firstPass = secondRaw ? read(secondRaw) : null
    if (!firstPass) {
      console.warn(`[correlate] still unreadable in ${game.id} after a re-ask`)
    }
  }

  if (!firstPass) return err('The interpreter returned something unreadable. Try that move again.', 502)

  if (firstPass.replyRejection) {
    // Loud on purpose: this is the interpreter and our schema disagreeing, which
    // is a bug in the prompt or the alias table, not a normal game outcome.
    console.warn(
      `[correlate] reply rejected in ${game.id}: ${describeRejection(firstPass.replyRejection as any)}`,
    )
  }

  // In a game that enforces its constraint the interpreter's verdict is the
  // ruling. An opening move has nothing to connect to, so it cannot be illegal,
  // and a game that never gatekeeps is always legal regardless of what the model
  // volunteers. Ruled once, on the first pass — a retry answers, it does not judge.
  // `gatesLegality` is the third condition, and it is the one that makes
  // "Agreeable means you cannot be turned away" true rather than requested. On
  // the agreeable side of Friction the prompt asks for no verdict, so there is
  // none to read, and reading `firstPass.verdict` here would be consulting a
  // field the interpreter was never given — a volunteered 'illegal' would then
  // reject a move at the exact setting that promises it will not be. Must stay
  // in step with the two `gatesLegality` calls in prompt.ts.
  const legal =
    game.enforcesConstraint && previous !== null && gatesLegality(tuning)
      ? firstPass.verdict !== 'illegal'
      : true

  return {
    ...input,
    linkable,
    firstPass,
    legal,
    world,
    seed,
    prediction,
    systemPrompt,
    userPrompt,
    callInterpreter,
    clock,
    read,
  }
}

export type InterpretedTurn = Exclude<Awaited<ReturnType<typeof interpretTurn>>, NextResponse>
