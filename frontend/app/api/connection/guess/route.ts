import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { logProviderCall } from '@/lib/apiCost'
import { getUserFromToken, checkQuota } from '@/lib/apiQuota'
import { getGame, isPuzzle } from '@/lib/connection/games'
import { JSON_REASONING, parseJsonObject } from '@/lib/connection/prompt'
import { buildGraph, childrenOf, pathTo } from '@/lib/connection/graph'
import { modeAlong } from '@/lib/connection/switching'
import {
  buildRulingPrompt, foldRecord, isSetTurn, normalizeVerdict, setItems, threadsRevealed,
} from '@/lib/connection/puzzles'
import type { ConnectionTurn } from '@/lib/connection/types'
import { serverData } from '@/lib/supabaseSchema'

/**
 * Rule a player's guess at what a Common Thread set shares.
 *
 * The second half of the mode; app/api/connection/puzzle is the first. The set is
 * named by id, the guess is prose, and the ruling is compared against a thread
 * that was committed before the player saw the set — see migration 85 for why
 * that commitment is a row in a table with no grant, and lib/connection/puzzles.ts
 * for what the four verdicts mean.
 *
 * ── THE SECRET IS READ HERE AND NOWHERE ELSE ──────────────────────────────
 *
 * `listen_puzzle_keys` has RLS enabled and no policy, so the only thing that can
 * read it is the service role, and the only route that holds one and asks is this
 * one. That is the whole enforcement: there is no column to forget to strip, and
 * a future route that forgets this rule gets an empty result rather than a leak.
 *
 * The key is read *after* the guess has arrived in the request body, which is not
 * an optimisation. The guess is already fixed by the time anything in this
 * process has seen what the set was laid for, so there is no order of operations
 * in which the player's answer could be shaped by the answer.
 *
 * ── A FAILED RULING WRITES NOTHING ────────────────────────────────────────
 *
 * `listen_claims` keeps a row with a null verdict when its interpreter call
 * fails, and migration 78 is right that a failed ruling must stay
 * distinguishable from a refused claim. The opposite is correct here, and the
 * difference is what the row is *for*: a claim is the player's assertion and
 * worth keeping whether or not anybody ruled on it, whereas a guess turn whose
 * whole content is a ruling and a reveal has nothing in it when both are absent.
 * So a referee that cannot be reached is a 502 and no row — which also leaves the
 * set open, so the player can simply say it again, instead of having spent their
 * one answer on an outage.
 *
 * POST { sessionId, setTurnId, guess }
 */

const MODEL = process.env.LISTEN_MODEL || process.env.CONNECTION_MODEL || 'anthropic/claude-haiku-4-5'

/** The set, a sentence, a guess, and a ruling of one or two sentences back. */
const MAX_TOKENS = 700

const TIMEOUT_MS = 45_000

const MAX_TURNS = 400

/**
 * A guess is a sentence or two. Past this it is a list of guesses, and a referee
 * handed six candidate threads will find one of them defensible and rule `holds`
 * on a player who did not commit to anything.
 */
const GUESS_MAX = 400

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
    setTurnId?: string
    guess?: string
  } | null]

  if (!userId) return err('Not authenticated', 401)

  const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY
  if (!apiKey) return err('No API key configured', 501)

  const sessionId = body?.sessionId
  const setTurnId = body?.setTurnId
  const guess = (body?.guess ?? '').trim().slice(0, GUESS_MAX)

  if (!sessionId || !setTurnId) return err('sessionId and setTurnId are required', 400)
  /*
   * Required, and this is the rule rather than a validation nicety — the same one
   * the claim route states about its note. An empty guess would leave the referee
   * with nothing to rule on and it would end up inventing the guess it then
   * judged, which is the mirror of the cheat the committed key exists to prevent.
   */
  if (!guess) return err('Say what you think runs through them — that is the move.', 400)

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
        /*
         * `appeal` is here for `foldRecord`, which is easy to miss.
         *
         * This route does not appeal anything and does not care whether one
         * exists on the set it is ruling — an appeal hangs off a guess turn, not
         * off a set, so the one-ruling check below never sees one. What it does
         * do is fold the tally over the whole path, and a path reaching this set
         * can run through an EARLIER set's guess and the argument that followed
         * it. `foldRecord` tells an appeal from a guess by reading this column:
         * unselected, it comes back undefined, the appeal reads as an ordinary
         * verdict, and that earlier set quietly counts twice in the record the
         * player is shown. Nothing errors.
         */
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

  const setTurn = graph.nodes.get(setTurnId)?.turn ?? null
  if (!setTurn) return err('That set is not part of this game.', 404)
  if (!isSetTurn(setTurn)) return err('There is no set on that turn to answer.', 400)

  const path = pathTo(graph, setTurn.id)
  const game = getGame(modeAlong(path, session.mode))
  if (!game) return err(`Unknown game "${session.mode}"`, 500)
  if (!isPuzzle(game)) return err(`${game.name} is not played with sets.`, 400)

  /*
   * One ruling per set, and the ruling stands.
   *
   * The same stance the claim route's unique (from_turn_id, to_turn_id) index
   * takes — "a second claim about the same pair is the player having another go
   * at a ruling they did not like" — and it binds harder here, because a ruled
   * set has had its answer revealed. A second guess against a known thread is not
   * a second attempt at the puzzle, it is typing the answer in.
   *
   * Children with no verdict are not counted, and cannot exist: a failed referee
   * call writes no row at all (see the header). The check is written against the
   * verdict rather than against the children's existence so that it stays correct
   * if that ever changes.
   */
  const alreadyRuled = childrenOf(graph, setTurn.id)
    .some(child => normalizeVerdict(child.guess_verdict) !== null)
  if (alreadyRuled) {
    return err('That set has already been answered, and the ruling stands.', 409)
  }

  const items = setItems(setTurn)
  if (items.length === 0) return err('That set has nothing in it.', 500)

  /**
   * The committed thread. The one read of the key table in the codebase.
   *
   * A set with no key cannot be ruled honestly — there is nothing to be right
   * about — and the laying route deletes its own turn rather than leave one in
   * that state, so this is a 500 and not a fallback. Deriving a thread here to
   * recover would be precisely the cheat the key exists to prevent, and it would
   * recover the one case where cheating is undetectable.
   */
  const { data: key } = await ((db.from('listen_puzzle_keys') as any)
    .select('commonality, setter')
    .eq('turn_id', setTurn.id)
    .maybeSingle() as any)

  const commonality = typeof key?.commonality === 'string' ? key.commonality : ''
  if (!commonality) {
    console.warn(`[connection] set ${setTurn.id} has no key; cannot rule`)
    return err('That set was never sealed, so it cannot be ruled on. Ask for another.', 500)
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
            content: buildRulingPrompt({
              items,
              commonality,
              guess,
              /*
               * OFF THE SET TURN'S OWN SNAPSHOT, not off the session.
               *
               * Every turn carries the tuning it was played under — that is what
               * the column is for — and `setTurn.tuning` is therefore the
               * direction this set was actually commissioned with. The session's
               * current tuning is a different fact: the player may have rewritten
               * the direction, or cleared it, between laying the set and
               * answering it. Ruling against a subject they have since stopped
               * asking for would be ruling on a game nobody played, and on a
               * branch it would be worse — going back to an earlier set and
               * guessing again must be judged by what that set was laid for.
               *
               * Read straight off the row rather than through `normalizeTuning`.
               * The only field wanted is a string the laying route already
               * normalised and stored, and re-normalising would need this
               * deployment's medium list for no benefit to the one key being
               * read. `buildRulingPrompt` caps and collapses it again anyway,
               * which is the guard that matters for a stored value.
               *
               * The cast is the price of a pre-existing drift rather than a
               * shortcut: `SessionTuning` in lib/connection/types.ts says it is
               * "structurally identical" to the registry's `Tuning` and is not —
               * it declares five of the dozen keys and has never carried `notes`.
               * Widening it to admit this one field would leave the same comment
               * wrong about the other six, so the narrow cast says what is being
               * read and the declaration keeps its existing problem.
               */
              direction: (setTurn.tuning as { notes?: unknown } | null)?.notes as string | undefined,
            }),
          },
        ],
        max_tokens: MAX_TOKENS,
        // See JSON_REASONING: unbounded reasoning on this model truncated two of
        // four rulings to nothing, and disabling it made all four correct.
        reasoning: JSON_REASONING,
        // OpenRouter only. Sending it to OpenAI is a 400 — see lib/apiCost.ts.
        ...(useOpenRouter ? { usage: { include: true } } : {}),
      }),
    })
  } catch (e) {
    const why = (e as Error)?.name === 'TimeoutError' ? `no response in ${TIMEOUT_MS / 1000}s` : String(e)
    console.warn(`[connection] referee unreachable: ${why}`)
    return err('The referee could not be reached just now. Say it again in a moment.', 502)
  }

  if (!res.ok) {
    console.warn(`[connection] ruling HTTP ${res.status} in ${game.id}`)
    return err('That could not be ruled on just now. Say it again in a moment.', 502)
  }

  const data = await res.json().catch(() => null)
  logProviderCall(userId, data, { model: modelId, endpoint: 'connection-guess' })
  const parsed = parseJsonObject(data?.choices?.[0]?.message?.content ?? '')

  const verdict = normalizeVerdict(parsed?.verdict)
  const ruling = typeof parsed?.ruling === 'string' ? parsed.ruling.trim() : ''

  // Neither a verdict nor a sentence is a referee that did not answer, which is
  // the 502 case and not a `no`. Writing a row here would spend the player's one
  // guess on an unreadable response and then reveal the answer for nothing.
  if (!verdict || !ruling) {
    console.warn(`[connection] unreadable ruling in ${game.id}`)
    return err('That could not be ruled on just now. Say it again in a moment.', 502)
  }

  const turnIndex = graph.order.length > 0
    ? graph.order[graph.order.length - 1].turn_index + 1
    : 0

  /*
   * The world, folded from the rows rather than maintained by the referee — the
   * same move migration 77 made when Prediction's hit rate stopped being
   * something a model was asked to keep count of. `threadsRevealed` and
   * `foldRecord` both read the path, so this delta is computed from the log and
   * the log is what it has to agree with.
   *
   * This turn is not on the path yet, so its own contribution is added here. That
   * is the only arithmetic in the delta and it is why both halves are written
   * together: a `threads` list that included this thread while `record` did not
   * count this verdict would be two folds of two different moments.
   */
  const record = foldRecord(path)
  record[verdict] += 1
  const worldDelta = {
    threads: [...threadsRevealed(path), commonality],
    record,
  }

  const { data: turn, error: turnErr } = await ((db.from('listen_turns') as any)
    .insert({
      session_id: sessionId,
      user_id: userId,
      turn_index: turnIndex,
      parent_turn_id: setTurn.id,
      move_by: 'player',
      // The move was prose. See the note on `move_offering` in types.ts.
      move_offering: null,
      reply_offering: null,
      set_offerings: null,
      relation: null,
      claimed_relation: null,
      // The ruling, and only the ruling. What the set was laid for goes in its own
      // column so the setter can be handed the threads already used without
      // anybody having to parse a sentence back out of a reading.
      reading: ruling,
      narration: null,
      carried: null,
      lost: null,
      facts: [],
      world_delta: worldDelta,
      link_turn_id: null,
      link_note: null,
      // Carried from the set, which is the weighting the set was laid under. A
      // guess is not played under a weighting of its own — the player chose no
      // medium — so recording the controls' current position here would claim a
      // setting applied to a turn it had nothing to do with.
      tuning: setTurn.tuning ?? null,
      mode: game.id,
      // True however the guess was ruled. A wrong answer is an exchange that
      // happened; see migration 85.
      legal: true,
      prediction: null,
      prediction_called: null,
      guess,
      guess_verdict: verdict,
      revealed_commonality: commonality,
    })
    .select()
    .single() as any)

  if (turnErr || !turn) {
    return err(`Could not record that guess: ${turnErr?.message ?? 'no row written'}`, 500)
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
    setter: typeof key?.setter === 'string' ? key.setter : null,
  })
}
