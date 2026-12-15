import { turnWriter } from '@/lib/correlate/commit'
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getUserFromToken, checkQuota } from '@/lib/apiQuota'
import { getGame } from '@/lib/correlate/games'
import { availableMedia, getMedium, isComposed, replyMediaFor } from '@/lib/correlate/media'
import { relationPermitted, resolveRelations, spentRelations } from '@/lib/correlate/relations'
import { sessionScope } from '@/lib/correlate/prompt'
import {
  buildGraph,
  childrenOf,
  defaultParent,
  offeringIdsAlong,
  offeringOnTable,
  pathTo,
  relationsAlong,
  replyMediaAlong,
} from '@/lib/correlate/graph'
import { dueMedium, mutedMedia, normalizeTuning, owedMedia, radioOf } from '@/lib/correlate/tuning'
import { selfRepliesSince, selfReplyRefusal } from '@/lib/correlate/continuation'
import { getDj, normalizeDj, type Dj } from '@/lib/correlate/djs'
import { activeBranch, modeAlong, switchRefusal } from '@/lib/correlate/switching'
import type { ActionIntent, CorrelationTurn, MediumId, Offering, RelationId } from '@/lib/correlate/types'
import { OfferingError, composeOffering, lookupOffering } from '@/lib/offerings'
import { serverData } from '@/lib/supabaseSchema'

/**
 * Play one turn of a correlation game.
 *
 * Two kinds of turn come through here, and only step 1 differs between them. The
 * ordinary one: the player offers something and the partner answers it. The other
 * one — `selfReply` — is the partner answering its own previous offering, with the
 * player standing back. Everything from step 2 on is identical, deliberately: a
 * self-reply is a turn in the graph, with a relation, a world delta and a place on
 * the branch, not a second-class annotation hanging off one. That is what makes the
 * existing guards cover it without being re-implemented — the no-repeated-relation
 * rule, the exclusion set, and the reply guarantee all apply unchanged.
 *
 * The loop, in order:
 *   1. Make the move real. For a catalogued or library medium the server
 *      re-fetches it by id — the client sends an id, never an offering body,
 *      because the server is what decides which record a move is. For a composed
 *      medium there is nothing to fetch, so the move is performability-checked
 *      instead, which is the composed-medium equivalent of the same guard. On a
 *      self-reply there is nothing to make real: the move is a record this engine
 *      already resolved once, when it was played as an answer.
 *   2. Find where in the graph this turn goes. A turn answers its parent, which is
 *      whatever the player chose to go back to, defaulting to where they last were.
 *      Everything that used to mean "the last turn" now means "the parent", and
 *      everything that used to mean "the session" now means "this branch": the
 *      history shown, the world played in, the relations already spent.
 *   3. Rule the mechanical part of legality *before* spending a model call: a
 *      declared relation that requires a change of medium and did not get one is
 *      illegal on the face of it, and no interpreter needs to be consulted.
 *   4. Ask the interpreter to read the move, name the relation, plan a reply, and —
 *      optionally — point at an earlier exchange this one rhymes with. In a game
 *      that enforces its constraint the same call rules on whether the move
 *      connects at all, and that ruling is the only one there is.
 *   5. Make the reply real. A legal turn is never persisted without one.
 *   6. Persist the turn, its delta, and the weighting it was played under.
 *
 * POST {
 *   sessionId, medium, offeringId?, composed?, framing?, claimedRelation?, prediction?,
 *   parentTurnId?,   // present-and-null starts a new thread; absent continues
 *   tuning?,         // the weighting as of this turn; also saved to the session
 *   selfReply?,      // the partner answers its own last offering; no move is sent
 *   switchTo?,       // play this move under another game; see step 1b
 * }
 *
 * A third kind of turn joins the two above once `switchTo` is sent, and it is a
 * variation on the ordinary one rather than a fourth path: the move is made and
 * answered exactly as always, under a different game. What changes is which game
 * `step 1b` resolves, and the three things that hang off it — the relation set,
 * the world the deltas fold onto, and which relations count as spent. The switch
 * is a move, so it is a turn in the graph and nothing else; there is no
 * zero-turn boundary and no session-level mutation. See
 * lib/correlate/switching.ts.
 */

/** A hard stop on how much of a session is loaded, not an expected size. */
const MAX_TURNS = 400

// In its own function so the annotation carries the schema — see the note in
// lib/apiQuota.ts. `ReturnType<typeof createClient>` would mean public.
function makeServiceClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    ...serverData,
  })
}

let _service: ReturnType<typeof makeServiceClient> | null = null
function serviceClient() {
  if (!_service) _service = makeServiceClient()
  return _service
}
export function err(message: string, status: number) {
  return NextResponse.json({ error: message }, { status })
}

export async function prepareTurn(req: NextRequest) {
  /**
   * The one genuine serial dependency at the top of the turn.
   *
   * Everything else needs `userId`, so this hop cannot be overlapped with
   * anything — but it is also the *only* one that cannot. The body parse is
   * local work and the quota check is a round trip, so both go alongside it
   * rather than after it.
   *
   * Worth saying why this matters more here than it would elsewhere: the worker
   * runs in a Cloudflare datacenter and the database is in us-east-1, so each of
   * these is a cross-network hop on the critical path before any work starts.
   * There were four of them in a row — auth, quota, session, turns — and only
   * the first had to be.
   */
  const [userId, body] = (await Promise.all([
    getUserFromToken(req.headers.get('authorization')),
    req.json().catch(() => null),
  ])) as [
    string | null,
    {
      sessionId?: string
      medium?: MediumId
      offeringId?: string
      composed?: { title?: string; steps?: string[]; intent?: ActionIntent }
      framing?: string
      claimedRelation?: RelationId
      prediction?: string
      parentTurnId?: string | null
      tuning?: unknown
      selfReply?: boolean
      switchTo?: string
      /** One medium, or the list the composer's reply row builds. See below. */
      replyIn?: MediumId | MediumId[]
      /** A DJ the player wrote, whose brief lives in their browser. See `partner`. */
      customDj?: { name?: string; from?: string; is?: string; brief?: string }
    } | null,
  ]

  if (!userId) return err('Not authenticated', 401)

  const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY
  if (!apiKey) return err('No API key configured', 501)

  const sessionId = body?.sessionId
  const mediumId = body?.medium
  /**
   * The partner answers its own last offering, and the player sends no move.
   *
   * No medium, no offering id and no composed body are accepted on this path, and
   * that is a rule rather than a convenience: the move is a record this engine
   * resolved itself when it played it as an answer. A client that could name one
   * would be able to put any offering on the table attributed to the partner, which
   * is the same class of lie as an invented track.
   */
  const selfReply = body?.selfReply === true

  if (!sessionId) return err('sessionId is required', 400)
  if (!selfReply && !mediumId) return err('sessionId and medium are required', 400)

  const db = serviceClient()
  const write = await turnWriter(db, req, userId, sessionId, body)
  if (write instanceof NextResponse) return write

  /**
   * Quota, the session and the whole turn list — one round trip's worth of wall
   * clock instead of three.
   *
   * None of the three depends on the others: the quota row is keyed on the user,
   * the session on its id, and the turns on the session id the client sent. They
   * were sequential only because they were written in the order they are read.
   *
   * The turns query moving up here is the one worth checking twice, because it
   * fires before the session has been validated — so a request naming a session
   * that does not exist, or someone else's, now runs a `listen_turns` select that
   * used to be skipped. That is safe and stays safe for a specific reason: the
   * select is scoped to `session_id` alone, so the rows it could return are
   * exactly the rows the *session* check below decides whether to let anyone act
   * on, and the refusals still happen before a single row is read. The cost of
   * being wrong is one wasted query on a request that was going to be refused.
   */
  const [quotaErr, sessionResult, turnsResult] = await Promise.all([
    checkQuota(userId),
    (db.from('listen_sessions') as any)
      .select('*')
      .eq('id', sessionId)
      .eq('user_id', userId)
      .maybeSingle() as any,
    (db.from('listen_turns') as any)
      .select(
        // `mode` is what makes a branch's game knowable. Omitting it from this
        // list would not fail — every read of it goes through `modeOf`, which
        // treats absent and null alike as "the session's mode" — it would
        // silently un-switch every switched branch on the next turn.
        'id, turn_index, parent_turn_id, move_by, move_offering, reply_offering, relation, ' +
          'reading, narration, carried, facts, world_delta, link_turn_id, link_note, legal, mode, ' +
          'prediction, prediction_called',
      )
      .eq('session_id', sessionId)
      .order('turn_index', { ascending: true })
      .limit(MAX_TURNS + 1) as any,
  ])

  if (quotaErr) return err(quotaErr, 429)

  if (sessionResult.error || turnsResult.error) return err('Could not read game history', 503)
  const session = sessionResult?.data
  if (!session) return err('Session not found', 404)
  if (turnsResult.data.length > MAX_TURNS) return err('History exceeds the supported length', 409)
  if (session.status !== 'active') return err('This game is finished', 409)

  /**
   * A limited game stops at its limit, here and not only in the board.
   *
   * Server-side because the board's countdown is a display of this number and not
   * the number itself — and because the limit is the only thing in the section
   * that makes a branch cost something. Counted against `turn_count`, which is
   * the whole session: going back and taking a different line spends the
   * allowance rather than getting a fresh one.
   */
  if (typeof session.turn_limit === 'number' && (session.turn_count ?? 0) >= session.turn_limit) {
    return err(
      `This game was set to ${session.turn_limit} turns and has played them all. Close it to find ` +
        `out what it was.`,
      409,
    )
  }

  // The game the session *started* as. Still the right thing to resolve the
  // session's own columns against — its media scope, its relation snapshot — and
  // still what `session.mode` means. Which game is being played *now* is a fact
  // about the branch and is resolved below, once the graph exists.
  const sessionGame = getGame(session.mode)
  if (!sessionGame) return err(`Unknown game "${session.mode}"`, 500)

  // The session snapshots its scope at creation, but fall back to recomputing it
  // so a session created before a medium was enabled is not stuck without it.
  const available = availableMedia(process.env as Record<string, string | undefined>)
  const fallback = sessionScope(sessionGame, available)
  //
  // Media are session-level even across a switch, and that is a fact about the
  // registry rather than a simplification: all eleven games are `media: 'all'`,
  // so a switch cannot narrow what is in play. The session's list is already
  // "what the game wanted at creation ∩ what this deployment can serve", and
  // re-deriving it per branch would produce the same list. A future game that
  // narrows its media would need this intersected with the branch's game — and
  // would need a decision about a session whose media list the switch empties,
  // which is why it is not pre-emptively written here.
  const media: MediumId[] =
    Array.isArray(session.media) && session.media.length > 0
      ? (session.media as MediumId[]).filter((m) => available.includes(m))
      : fallback.media

  // The client sends what the controls currently say and the server saves it, so
  // the knob a player moved a second before taking a turn applies to that turn.
  // Reading it only from the session row would have made the save a race the player
  // could lose without ever being told.
  //
  // Resolved up here, before the graph and the move, because the self-reply refusal
  // below now depends on it: radio is the one tuning field that decides what the
  // engine refuses rather than what it reaches for.
  const tuning = normalizeTuning(
    body !== null && body.tuning !== undefined ? body.tuning : session.tuning,
    media,
  )

  /**
   * Who the partner is this turn, resolved once and handed to every interpreter
   * call below — including the retry and the salvage, which must be identical in
   * every respect but their prompt. A turn answered in character and a retry
   * answered out of it would be two different partners inside one exchange.
   *
   * `tuning.dj` is only an id (see its note there). A built-in resolves from the
   * registry; a custom one travels beside the tuning and is normalized here,
   * because a client-supplied brief is client-supplied text — `normalizeDj` caps
   * it so a custom DJ cannot quietly become the prompt.
   *
   * Null is the ordinary case and costs nothing: `systemPromptParts` adds no
   * block, so a game nobody has given a partner produces exactly the prompt it
   * produced before any of this existed.
   */
  const customDj: Dj | null = body?.customDj ? normalizeDj(body.customDj) : null
  const partner: Dj | null = tuning.dj
    ? customDj && customDj.id === tuning.dj
      ? customDj
      : getDj(tuning.dj)
    : null

  // --- 1. Where in the graph this turn goes --------------------------------
  //
  // Resolved before the move rather than after, because on a self-reply the move
  // *is* the parent's answer and there is no way to know what it is until the
  // branch has been located.
  //
  // The whole session is loaded rather than the last eight turns, because a branch
  // is not a suffix: the player may be answering turn 3 of a twenty-turn game, and
  // the history that binds is the path down to turn 3, not whatever happened most
  // recently. Sessions are small; the cap is a backstop, not a budget.
  //
  // Fetched further up, alongside the session and the quota check — see the
  // `Promise.all` there. The rows arrive here rather than being queried here.
  const allTurns = (turnsResult?.data ?? []) as CorrelationTurn[]
  const graph = buildGraph(allTurns)

  // An explicit null means "start a new thread with nothing on the table", which is
  // a different request from saying nothing — hence the key-presence check rather
  // than a falsiness test.
  const chose = body !== null && Object.prototype.hasOwnProperty.call(body, 'parentTurnId')
  let parent: CorrelationTurn | null = null

  if (chose && body?.parentTurnId) {
    parent = graph.nodes.get(body.parentTurnId)?.turn ?? null
    if (!parent) return err('That exchange is not part of this game.', 404)
    // A move that was turned away established nothing and left nothing on the
    // table, so there is no sense in which it can be answered. Branch from its
    // parent instead — which is what the board offers.
    if (!parent.legal) {
      return err('That move was turned away, so there is nothing there to answer.', 400)
    }
  } else if (!chose) {
    parent = defaultParent(graph)
  }

  const path = pathTo(graph, parent?.id ?? null)

  /**
   * What the parent left on the table. Resolved here, before the move, because
   * the switch below needs it: the last offering is the whole of what a switch
   * carries, so with nothing on the table there is nothing to switch *into*.
   */
  const onTable = offeringOnTable(parent)

  // --- 1b. Which game this turn is played under ----------------------------
  //
  // Not `session.mode`. A branch may have been switched, and a turn's game is a
  // property of the turn — see lib/correlate/switching.ts and migration 76.
  // `session.mode` deliberately stays as the game the session started as, which
  // is what keeps every other read of that column correct.
  const switchTo = typeof body?.switchTo === 'string' ? body.switchTo.trim() : ''
  const currentMode = modeAlong(path, session.mode)

  if (switchTo && switchTo !== currentMode) {
    // Refused before the move is made real and before any model call, by the
    // same function the board's control is disabled by — so the player is shown
    // the sentence the server would have sent rather than a button that fails.
    const refusal = switchRefusal(currentMode, switchTo, {
      onTable: !!onTable,
      selfReply,
    })
    if (refusal) return err(refusal, 400)
  }

  const branch = activeBranch(path, session.mode, switchTo || null)
  const game = branch.game
  if (!game) return err(`Unknown game "${branch.mode}"`, 500)

  /**
   * The relations in play.
   *
   * The session's snapshot while the branch is playing the game it started as —
   * that snapshot is the "a game does not change shape underneath you" promise,
   * and a switched branch is not that case. Once switched, the relation set is
   * the new game's, because playing Translation with Tag's seven relations would
   * be playing neither.
   */
  const relations: RelationId[] =
    branch.mode === session.mode
      ? Array.isArray(session.relations) && session.relations.length > 0
        ? (session.relations as RelationId[])
        : resolveRelations(sessionGame.relations)
      : resolveRelations(game.relations)

  // --- 2. Make the move real ------------------------------------------------
  let move: Offering | null = null

  if (selfReply) {
    // Refused by one function shared with the board, so the control the player sees
    // and the rule the server applies cannot drift apart. The cap inside it is read
    // off the branch, not off the request.
    // Radio lifts the depth cap and nothing else — the refusals about there being
    // nothing on the table to answer still stand, because those are facts about the
    // branch rather than bounds on how long the partner may hold the floor.
    const refusal = selfReplyRefusal(parent, path, { radio: radioOf(tuning) })
    if (refusal) return err(refusal, 409)
    move = parent!.reply_offering!
  } else if (isComposed(mediumId!)) {
    const built = composeOffering({
      medium: mediumId!,
      title: body?.composed?.title ?? '',
      steps: body?.composed?.steps ?? [],
      framing: body?.framing ?? '',
      intent: body?.composed?.intent === 'invited' ? 'invited' : 'shown',
    })
    if (!built.ok) {
      return NextResponse.json(
        { error: 'That is not performable yet.', problems: built.problems },
        { status: 400 },
      )
    }
    move = built.offering
  } else {
    if (!getMedium(mediumId!)) return err(`Unknown medium "${mediumId}"`, 400)
    if (!body?.offeringId) return err('offeringId is required for that medium', 400)
    try {
      move = await lookupOffering(mediumId!, body.offeringId, { userId })
    } catch (e) {
      if (e instanceof OfferingError) {
        console.warn(`[correlate] move lookup ${e.provider} upstream=${e.upstreamStatus}: ${e.message}`)
        return err(e.message, e.status)
      }
      throw e
    }
    if (!move) return err('That offering could not be found', 404)
    // The player's framing is the part they actually chose, so it wins over the
    // provider's default — but an empty one must not erase a usable default.
    const framing = body.framing?.trim()
    if (framing) move = { ...move, framing }
  }

  // One check for both kinds of player move, after the fact: a composed offering
  // cannot exist in a medium that does not exist, and a looked-up one came back
  // in the medium it was asked for. A self-reply skips it — the move is a record
  // this engine already played, and a session whose media list has since narrowed
  // must not be told its own last answer is not in play.
  if (!selfReply && !media.includes(move.medium)) {
    return err(`${getMedium(move.medium)?.plural ?? move.medium} is not in play in this game`, 400)
  }

  /**
   * What the move answers.
   *
   * Null on a self-reply, and that is the whole structural difference. The move is
   * what the parent left on the table, so there is nothing *else* on the table: a
   * second copy of the same offering under a second heading would read as a
   * connection to be found between a thing and itself. Everything downstream that
   * keys off `previous !== null` — the ruling, the declared-relation requirement,
   * the medium-change check — is therefore skipped by arithmetic rather than by a
   * second condition that could be forgotten.
   */
  const previous: Offering | null = selfReply ? null : onTable

  /** This turn included. 1 means the partner has just started a run. */
  const selfReplyDepth = selfReply ? selfRepliesSince(path) + 1 : 0

  // Creation order, still. Once a game branches this stops being a position and
  // becomes only a name — which is what it is used as: the handle the interpreter
  // points at when it volunteers a link.
  const turnIndex = graph.order.length > 0 ? graph.order[graph.order.length - 1].turn_index + 1 : 0

  // Nothing already in play on this branch, and nothing a sibling already answered
  // with. The second half is what makes going back to a turn and answering it twice
  // worth doing: a second branch off the same offering should not come back with
  // the same record as the first.
  const inPlay = new Set<string>([move.id, ...offeringIdsAlong(path)])
  for (const sibling of childrenOf(graph, parent?.id ?? null)) {
    if (sibling.move_offering?.id) inPlay.add(sibling.move_offering.id)
    if (sibling.reply_offering?.id) inPlay.add(sibling.reply_offering.id)
  }

  // Derived from the rows, not from world state, and from *this branch's* rows: a
  // relation spent on a branch the player walked away from was never spent here.
  //
  // `branch.since` rather than `path`, which is what clears spent relations
  // across a switch. The motivating case is mechanical rather than aesthetic:
  // Translation's relation set is exactly `['translation']`, so switching into it
  // on a turn whose parent used `translation` would otherwise leave the new game
  // with zero legal relations while the prompt demanded one and forbade the only
  // one available. Unswitched, and across a tier-1 switch, `since` is the whole
  // path and nothing changes.
  const spent = spentRelations(relationsAlong(branch.since), 1)
  /** What the switch released, so the prompt can say it was deliberate. */
  const released = branch.switchedFrom ? spentRelations(relationsAlong(path), 1) : []

  // Nobody claimed anything on a self-reply, so there is nothing to judge a move
  // against. Ignored rather than refused: a client that keeps sending the field it
  // always sends should not have its turn rejected over it.
  const claimedRelation: RelationId | null =
    !selfReply && body?.claimedRelation && relations.includes(body.claimedRelation)
      ? body.claimedRelation
      : null

  if (game.declaredRelation === 'required' && !claimedRelation && previous !== null) {
    return err('This game asks you to name the relation you are claiming.', 400)
  }

  // --- 2b. The weighting ---------------------------------------------------
  //
  const tuningChanged =
    body?.tuning !== undefined &&
    JSON.stringify(tuning) !== JSON.stringify(normalizeTuning(session.tuning, media))

  const muted = mutedMedia(tuning, media)
  // `answerMedia` used to sit here, described as being "for the stages where the
  // server picks the medium". Nothing read it, and the description was wrong in
  // a way worth recording: the salvage stages narrow `answerIn`, and the floor
  // deliberately uses `media` so it can step over a mute. Removed while adding
  // `replyIn` below, since a dead weighting next to a live one is a trap.

  /**
   * The proportions filter, and the whole reason a share means anything.
   *
   * Measured over the **entire branch**, not a trailing window. "More than half
   * the answers are stretches" is a claim about a game, and a window of eight
   * forgave anything older than that — so a long chain could sit permanently
   * off-target while every window inside it looked fine.
   *
   * The result is handed to the interpreter as its reply enum. A medium already
   * over its share is not in it and cannot be chosen; it returns on the turn the
   * arithmetic says it is owed again. Unrestricted when the player has set no
   * shares, and never empty — see owedMedia.
   */
  const replyHistory = replyMediaAlong(path)

  /**
   * One turn, in the media the player named. Narrows the reply enum to them.
   *
   * Asked for on the self-reply path above all: standing back and letting the
   * partner answer its own offering is the one move with no other handle on it.
   * Every other turn expresses a preference by *being* a medium — you answer a
   * song with a painting — and a self-reply has no move to carry that, so
   * without this the only lever is the session-wide tuning, which is a standing
   * policy rather than a request about this turn.
   *
   * It outranks the share arithmetic and the mute, both deliberately. A share is
   * a statement about proportions over a whole game and this is a statement
   * about one turn; asking and being refused on the grounds of a long-run
   * average would be the arithmetic overruling the person it is for. The mute is
   * a prohibition, but it is the player's own prohibition and they have just
   * lifted it by name — which is a different thing from the engine stepping over
   * it to keep a chain alive, as stage 4 does.
   *
   * Validated against what the session can reply in rather than silently
   * ignored: a request the engine cannot honour should say so, not look honoured.
   *
   * One medium or several. The composer's reply row builds a list a click at a
   * time — a click allows one more medium, a double-click narrows to one alone —
   * and a list of two is a weaker request than a list of one rather than a
   * different kind of request, because what goes downstream is an enum the
   * interpreter picks ONE medium from either way. That is also why a bare string
   * is still accepted: the self-reply row and the voice path each name exactly
   * one medium, and `["art"]` and `"art"` already meant the same thing to
   * everything past this point.
   *
   * Every named medium is checked, not just the first. A list that is right apart
   * from one entry is the case worth catching — the whole list being wrong tends
   * to be a caller bug and announces itself, while one bad entry silently
   * narrows the enum to the rest and looks honoured.
   */
  /*
   * TWO SOURCES, AND THE BODY IS THE NARROWER ONE.
   *
   * `tuning.replyIn` is the STANDING request — written by the composer's reply
   * row through `askFor`, stored with the game, and joined to the shares so a
   * standing request and a standing mute cannot contradict each other. It arrives
   * here inside the tuning like `dj` and `shares` do.
   *
   * The body's `replyIn` is the ONE-TURN request, and it still exists because two
   * callers genuinely have one and no composer to express it in: the self-reply
   * row and the voice path, each naming exactly one medium. Standing back and
   * letting the partner answer its own offering is the one move with no other
   * handle on it.
   *
   * Body wins when present, because the later and more specific statement should.
   * `=== undefined` and not a falsy test, so a deliberate `[]` in the body reads
   * as "this turn, no request" and can suppress the standing one for one turn —
   * which is the only way a caller could express that, and costs nothing to
   * honour.
   */
  const replyable = replyMediaFor(media)
  const requestedReplyIn = body?.replyIn

  /*
   * A BODY request is validated and refused; a STORED one is filtered. Same
   * field, two arrival paths, and the asymmetry is load-bearing rather than
   * sloppy.
   *
   * A body request is being made right now by a caller that can be told it is
   * impossible, and telling it is the right answer — a request the engine cannot
   * honour should say so rather than look honoured.
   *
   * A stored request is a row being read back, and 400ing on it would be a HARD
   * LOCKOUT: `replyable` is `replyMediaFor(media)` and a game switch changes it,
   * so a request that was legal when it was made can become unanswerable without
   * the player touching anything — and then every single turn fails on a field
   * nobody is currently asking anything with. The game would be unplayable with
   * no way to reach the control that caused it. `normalizeTuning` filters for the
   * same reason one layer up; this is the narrower filter, because `replyable` is
   * a subset of `media` and normalize cannot see it.
   */
  if (requestedReplyIn !== undefined) {
    const asked = Array.isArray(requestedReplyIn) ? requestedReplyIn : [requestedReplyIn]
    const unanswerable = asked.filter((m) => !replyable.includes(m))
    if (unanswerable.length > 0) {
      return err(
        `This game cannot answer in ${unanswerable
          .map((m) => getMedium(m)?.plural ?? m)
          .join(', ')}. It can answer in: ${replyable.join(', ')}.`,
        400,
      )
    }
  }
  const askedReplyIn =
    requestedReplyIn === undefined
      ? (tuning.replyIn ?? []).filter((m) => replyable.includes(m))
      : Array.isArray(requestedReplyIn)
        ? requestedReplyIn
        : [requestedReplyIn]
  /*
   * De-duplicated, because the enum reaches the model as a list of choices and
   * the same medium twice reads there as weighting rather than as a repeat. A
   * duplicate is not worth a 400 — the request is perfectly clear.
   */
  const replyIn = [...new Set(askedReplyIn)]

  const answerIn = replyIn.length > 0 ? replyIn : owedMedia(tuning, replyable, replyHistory)
  // Null when anything was asked for: `due` is the nudge that says which medium
  // the proportions owe next, and naming media has already settled that question.
  // Leaving it in would hand the interpreter two different answers to it — and
  // it would be the worse of the two, since `due` can name a medium the player
  // has just excluded.
  const due = replyIn.length > 0 ? null : dueMedium(tuning, replyHistory, media)

  // --- 3. The mechanical half of legality ----------------------------------
  // Translation and embodiment only mean anything across a change of medium.
  // That is checkable, so check it here rather than spending a model call to be
  // told something arithmetic.
  if (
    game.enforcesConstraint &&
    previous !== null &&
    claimedRelation &&
    !relationPermitted(claimedRelation, previous.medium, move.medium)
  ) {
    const moveMedium = (getMedium(move.medium)?.plural ?? move.medium).toLowerCase()
    return write(
      session.updated_at,
      {
        session_id: sessionId,
        user_id: userId,
        turn_index: turnIndex,
        parent_turn_id: parent?.id ?? null,
        move_by: 'player',
        tuning,
        // Written on a rejected turn too. The move was judged under this game's
        // rules and refused by them, so the row has to say which rules those
        // were — and the switch itself does not stick, because an illegal turn
        // is not on anybody's path. See `pathSinceSwitch`.
        mode: branch.mode,
        move_offering: move,
        reply_offering: null,
        relation: null,
        claimed_relation: claimedRelation,
        reading: `A ${claimedRelation} has to cross media, and this stayed in ${moveMedium}.`,
        narration:
          `You claimed ${claimedRelation}, which only means something when the medium changes. ` +
          `The offering on the table was already ${moveMedium}. Answer in something else, ` +
          `or claim a relation that can live inside one medium.`,
        facts: [],
        legal: false,
      },
      {},
      { missed: false },
    )
  }

  return {
    userId,
    apiKey,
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
    write,
    sessionId,
    inPlay,
    selfReplyDepth,
    tuningChanged,
  }
}

export type PreparedTurn = Exclude<Awaited<ReturnType<typeof prepareTurn>>, NextResponse>
