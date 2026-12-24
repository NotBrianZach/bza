import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { logProviderCall } from '@/lib/apiCost'
import { getUserFromToken, checkQuota } from '@/lib/apiQuota'
import { getGame, isPuzzle } from '@/lib/connection/games'
import { JSON_REASONING, parseJsonObject } from '@/lib/connection/prompt'
import { buildGraph, childrenOf, parentOf, pathTo } from '@/lib/connection/graph'
import { modeAlong } from '@/lib/connection/switching'
import {
  APPEAL_MAX, buildAppealPrompt, foldRecord, isAppealTurn, isGuessTurn, isSetTurn,
  normalizeVerdict, setItems, threadsRevealed,
} from '@/lib/connection/puzzles'
import type { ConnectionTurn } from '@/lib/connection/types'
import { serverData } from '@/lib/supabaseSchema'

/**
 * Argue with a ruling, and have it ruled again.
 *
 * The third half of a mode that was built with two. app/api/connection/puzzle lays
 * the set, app/api/connection/guess rules the guess, and this re-rules it with the
 * player's argument in front of the referee. Migration 86 is why that is a new row
 * rather than an update, and lib/connection/puzzles.ts `buildAppealPrompt` is why
 * it is not a second guess.
 *
 * ── IT IS A SIBLING OF THIS ROUTE'S OWN REFUSAL, NOT A HOLE IN IT ─────────
 *
 * The guess route refuses a second guess at a ruled set — "that set has already
 * been answered, and the ruling stands" — and that check is untouched and still
 * right. A ruled set has had its thread revealed, so a second GUESS is the answer
 * being typed in.
 *
 * What moved is narrower: the guess is fixed, and the verdict on it is not. The
 * player disputes a reading of words they already committed to, and the referee
 * re-reads those same words. Nothing here lets a new guess in — the prose being
 * ruled on is read off the parent row, never off this request body, and the body
 * carries only the argument.
 *
 * ── ONE APPEAL, AND THEN IT REALLY DOES STAND ────────────────────────────
 *
 * A second appeal against the same ruling would be a reroll with no cost, and
 * since a re-ruling may land anywhere, an unlimited supply of them is a slot
 * machine that eventually pays `holds` on anything. So the appeal turn is refused
 * when one already exists, by the same shape the guess route uses one level up.
 *
 * ── A FAILED RE-RULING WRITES NOTHING ────────────────────────────────────
 *
 * Same stance as the guess route, and the same reasoning: a row whose whole
 * content is a ruling has nothing in it when the ruling is absent. An unreachable
 * referee is a 502 and no row, which leaves the appeal unspent — so an outage
 * does not cost the player the one argument they had.
 *
 * POST { sessionId, guessTurnId, appeal }
 */

const MODEL = process.env.LISTEN_MODEL || process.env.CONNECTION_MODEL || 'anthropic/claude-haiku-4-5'

/**
 * More than the ruling route's 700.
 *
 * It has a longer prompt to read and a harder thing to write: a ruling that
 * explains why a verdict did or did not move has to answer an argument, and the
 * one instruction this prompt ends on is that it must. A re-ruling truncated
 * mid-sentence is indistinguishable to the player from a referee that ignored
 * them.
 */
const MAX_TOKENS = 900

const TIMEOUT_MS = 45_000

const MAX_TURNS = 400

function makeServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { ...serverData },
  )
}

let _service: ReturnType<typeof makeServiceClient> | null = null
function serviceClient() {
  if (!_service) _service = makeServiceClient()
  return _service
}

function err(message: string, status: number) {
  return NextResponse.json({ error: message }, { status })
}

export async function POST(req: NextRequest) {
  const [userId, body] = await Promise.all([
    getUserFromToken(req.headers.get('authorization')),
    req.json().catch(() => null),
  ]) as [string | null, {
    sessionId?: string
    /** The RULED turn being argued with, not the set. */
    guessTurnId?: string
    appeal?: string
  } | null]

  if (!userId) return err('Not authenticated', 401)

  const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY
  if (!apiKey) return err('No API key configured', 501)

  const sessionId = body?.sessionId
  const guessTurnId = body?.guessTurnId
  const appeal = (body?.appeal ?? '').trim().slice(0, APPEAL_MAX)

  if (!sessionId || !guessTurnId) return err('sessionId and guessTurnId are required', 400)
  /*
   * Required, and for the reason the guess route requires a guess: an empty
   * argument leaves the referee with nothing to weigh, so it would invent the
   * objection it then answered — and here that is worse than useless, because the
   * invented objection would be the committed thread, which is the one thing the
   * prompt spends most of its length refusing.
   */
  if (!appeal) return err('Say what you think the ruling got wrong — that is the move.', 400)

  const db = serviceClient()

  const [quotaErr, sessionResult, turnsResult] = await Promise.all([
    checkQuota(userId),
    ((db.from('listen_sessions') as any)
      .select('*')
      .eq('id', sessionId)
      .eq('user_id', userId)
      .maybeSingle() as any),
    ((db.from('listen_turns') as any)
      .select(
        'id, turn_index, parent_turn_id, move_by, move_offering, reply_offering, relation, '
        + 'reading, narration, carried, lost, facts, world_delta, link_turn_id, link_note, '
        + 'legal, mode, tuning, set_offerings, guess, guess_verdict, revealed_commonality, appeal',
      )
      .eq('session_id', sessionId)
      .order('turn_index', { ascending: true })
      .limit(MAX_TURNS) as any),
  ])
  if (quotaErr) return err(quotaErr, 429)

  const session = sessionResult?.data
  if (!session) return err('Session not found', 404)
  if (session.status !== 'active') return err('This game is finished', 409)

  const allTurns = (turnsResult?.data ?? []) as ConnectionTurn[]
  const graph = buildGraph(allTurns)

  const guessTurn = graph.nodes.get(guessTurnId)?.turn ?? null
  if (!guessTurn) return err('That turn is not part of this game.', 404)
  if (!isGuessTurn(guessTurn)) return err('There is no guess on that turn to argue about.', 400)

  const verdict = normalizeVerdict(guessTurn.guess_verdict)
  const ruling = typeof guessTurn.reading === 'string' ? guessTurn.reading.trim() : ''
  /*
   * An unruled guess cannot be appealed, and this is not reachable through the
   * interface — a guess turn exists only because a ruling was written onto it, and
   * a failed referee call writes no row at all. Checked anyway, because the whole
   * prompt is built around showing the referee the ruling being disputed and there
   * is nothing honest to put there.
   */
  if (!verdict || !ruling) return err('That guess was never ruled on, so there is nothing to appeal.', 400)

  /*
   * The set is the parent, and the items come from it rather than from this turn.
   *
   * A guess turn carries no `set_offerings` — the set is a row of its own, which is
   * migration 85's whole arrangement — so the referee's view of what is being
   * argued about has to be assembled across both.
   */
  const setTurn = parentOf(graph, guessTurn.id)
  if (!setTurn || !isSetTurn(setTurn)) {
    return err('The set that guess answered is missing from this game.', 500)
  }

  const path = pathTo(graph, guessTurn.id)
  const game = getGame(modeAlong(path, session.mode))
  if (!game) return err(`Unknown game "${session.mode}"`, 500)
  if (!isPuzzle(game)) return err(`${game.name} is not played with sets.`, 400)

  /*
   * One appeal per ruling. See the header: a re-ruling that may land anywhere is
   * a coin worth flipping once, and a slot machine if it can be flipped until it
   * pays.
   *
   * Written against `isAppealTurn` rather than against the children's existence,
   * so it stays correct if a future turn ever hangs off a guess for some other
   * reason.
   */
  if (childrenOf(graph, guessTurn.id).some(isAppealTurn)) {
    return err('You have already argued this one, and that ruling stands.', 409)
  }

  const items = setItems(setTurn)
  if (items.length === 0) return err('That set has nothing in it.', 500)

  /*
   * The committed thread, read from the row the player was shown it on rather
   * than from the key table.
   *
   * `revealed_commonality` is written onto the guess turn at the moment it is
   * ruled, so by the time anything can be appealed it is public, on this row, and
   * identical to the key. Reading it here keeps `listen_puzzle_keys` to exactly
   * one reader in the codebase — the claim the guess route's header makes, and the
   * reason the no-policy table is enforcement rather than convention. A second
   * route holding a service role and querying it would make that claim false even
   * though this one has no secret left to leak.
   */
  const commonality = typeof guessTurn.revealed_commonality === 'string'
    ? guessTurn.revealed_commonality.trim()
    : ''
  if (!commonality) {
    console.warn(`[connection] guess ${guessTurn.id} has no revealed thread; cannot re-rule`)
    return err('What that set was laid for was never recorded, so it cannot be ruled again.', 500)
  }

  const useOpenRouter = !!process.env.OPENROUTER_API_KEY
  const apiUrl = useOpenRouter
    ? 'https://openrouter.ai/api/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions'
  const modelId = useOpenRouter ? MODEL : 'gpt-4o-mini'

  let res: Response
  try {
    res = await fetch(apiUrl, {
      method: 'POST',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        ...(useOpenRouter
          ? { 'HTTP-Referer': 'https://aireadalong.com', 'X-Title': 'AI Play Along' }
          : {}),
      },
      body: JSON.stringify({
        model: modelId,
        messages: [
          { role: 'system', content: game.persona },
          {
            role: 'user',
            content: buildAppealPrompt({
              items,
              commonality,
              // Off the parent row. The body cannot reach this, which is the whole
              // of what keeps an appeal from being a second guess.
              guess: typeof guessTurn.guess === 'string' ? guessTurn.guess : '',
              verdict,
              ruling,
              appeal,
              /*
               * Off the SET turn's snapshot, exactly as the first ruling read it,
               * and for the same reason stated there: a direction edited since is
               * not the direction this set was commissioned with. Re-ruling
               * against a different one would make the two rulings answer two
               * different questions, which is the one thing an appeal cannot
               * afford — the player is disputing a comparison, so both sides of
               * it have to be the same comparison.
               */
              direction: (setTurn.tuning as { notes?: unknown } | null)?.notes as string | undefined,
            }),
          },
        ],
        max_tokens: MAX_TOKENS,
        // See JSON_REASONING. Same model, same failure: unbounded reasoning on a
        // JSON route here returns an empty completion having spent the budget.
        reasoning: JSON_REASONING,
        // OpenRouter only. Sending it to OpenAI is a 400 — see lib/apiCost.ts.
        ...(useOpenRouter ? { usage: { include: true } } : {}),
      }),
    })
  } catch (e) {
    const why = (e as Error)?.name === 'TimeoutError' ? `no response in ${TIMEOUT_MS / 1000}s` : String(e)
    console.warn(`[connection] referee unreachable on appeal: ${why}`)
    return err('The referee could not be reached just now. Try again in a moment.', 502)
  }

  if (!res.ok) {
    console.warn(`[connection] appeal HTTP ${res.status} in ${game.id}`)
    return err('That could not be ruled on just now. Try again in a moment.', 502)
  }

  const data = await res.json().catch(() => null)
  logProviderCall(userId, data, { model: modelId, endpoint: 'connection-appeal' })
  const parsed = parseJsonObject(data?.choices?.[0]?.message?.content ?? '')

  const nextVerdict = normalizeVerdict(parsed?.verdict)
  const nextRuling = typeof parsed?.ruling === 'string' ? parsed.ruling.trim() : ''

  // Neither a verdict nor a sentence is a referee that did not answer. Writing a
  // row would spend the player's one appeal on an unreadable response.
  if (!nextVerdict || !nextRuling) {
    console.warn(`[connection] unreadable re-ruling in ${game.id}`)
    return err('That could not be ruled on just now. Try again in a moment.', 502)
  }

  const turnIndex = graph.order.length > 0
    ? graph.order[graph.order.length - 1].turn_index + 1
    : 0

  /*
   * The world, folded from the rows including this one.
   *
   * `foldRecord` already knows what an appeal does to a tally — it replaces the
   * parent's verdict rather than adding to it, which is migration 86's one
   * consequence for the engine. So this route does not do the arithmetic itself:
   * it appends this turn to the path it was handed and folds, which is the same
   * answer every later reader of the graph will compute.
   *
   * `threads` is unchanged and deliberately recomputed rather than carried: the
   * thread was revealed on the parent, this row leaves `revealed_commonality`
   * null, and `threadsRevealed(path)` therefore already contains it exactly once.
   * Appending it again here would hand the setter the same thread twice in the
   * one list whose job is to stop it laying that thread twice.
   */
  const appealTurn: ConnectionTurn = {
    ...guessTurn,
    id: 'pending',
    parent_turn_id: guessTurn.id,
    guess: null,
    guess_verdict: nextVerdict,
    appeal,
  } as ConnectionTurn
  const worldDelta = {
    threads: threadsRevealed(path),
    record: foldRecord([...path, appealTurn]),
  }

  const { data: turn, error: turnErr } = await ((db.from('listen_turns') as any)
    .insert({
      session_id: sessionId,
      user_id: userId,
      turn_index: turnIndex,
      parent_turn_id: guessTurn.id,
      // The player argued. Not 'partner', who did the ruling — the move on this
      // turn is the argument, and the re-ruling is what it drew back, which is the
      // same division every exchange turn in the engine makes.
      move_by: 'player',
      move_offering: null,
      reply_offering: null,
      set_offerings: null,
      relation: null,
      claimed_relation: null,
      // The re-ruling, and only the re-ruling.
      reading: nextRuling,
      narration: null,
      carried: null,
      lost: null,
      facts: [],
      world_delta: worldDelta,
      link_turn_id: null,
      link_note: null,
      // Carried from the guess, which carried it from the set. Three rows about
      // one set, all played under the weighting the set was laid under.
      tuning: guessTurn.tuning ?? null,
      mode: game.id,
      // True. Arguing is a move that happened, whatever it achieved.
      legal: true,
      prediction: null,
      prediction_called: null,
      // NULL, deliberately. The guess has not been re-made and `isGuessTurn` must
      // stay false here — see migration 86 and `isAppealTurn`.
      guess: null,
      guess_verdict: nextVerdict,
      // Also null. The thread is on the parent row and folding the path would
      // otherwise count it twice.
      revealed_commonality: null,
      appeal,
    })
    .select()
    .single() as any)

  if (turnErr || !turn) {
    return err(`Could not record that argument: ${turnErr?.message ?? 'no row written'}`, 500)
  }

  const { data: updated } = await ((db.from('listen_sessions') as any)
    .update({
      turn_count: (session.turn_count ?? 0) + 1,
      world_state: { ...(session.world_state ?? {}), ...worldDelta },
      updated_at: new Date().toISOString(),
    })
    .eq('id', sessionId)
    .select()
    .single() as any)

  return NextResponse.json({
    turn,
    session: updated ?? session,
    // What it was, so the interface can say "it moved" rather than only showing
    // where it landed. The player is owed the difference they argued for.
    was: verdict,
  })
}
