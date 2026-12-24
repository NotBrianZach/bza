import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { logProviderCall } from '@/lib/apiCost'
import { getUserFromToken, checkQuota } from '@/lib/apiQuota'
import { serverData } from '@/lib/supabaseSchema'
import { getGame } from '@/lib/connection/games'
import { getMedium, isComposed, playableMedia, availableMedia } from '@/lib/connection/media'
import { djBrief, djForSession, djsKnowingAny, getDj, type Dj, normalizeDj } from '@/lib/connection/djs'
import { JSON_REASONING, parseJsonObject } from '@/lib/connection/prompt'
import { normalizeTuning, weightedReplyMedia } from '@/lib/connection/tuning'
import { resolveReply } from '@/lib/offerings'
import type { MediumId, Offering } from '@/lib/connection/types'

/**
 * The opening — somebody else putting the first record on.
 *
 * A new game opened on an empty table, and the player's first act was searching
 * a catalogue from nothing. That is the coldest start the engine has: you cannot
 * react to anything, so you have to *invent*, which is the hardest move in the
 * game and the one a new player is least equipped for. One press of this and
 * there is something to disagree with.
 *
 * ── IT IS THE PLAYER'S MOVE, CHOSEN BY SOMEBODY ELSE ────────────────────────
 *
 * This route does NOT record a turn. It returns an offering, and the board plays
 * it through the ordinary turn route as the player's own move. That is a
 * deliberate refusal to add a turn shape: every turn still has a move in front
 * of it, the partner answers the opening exactly as it answers anything, and
 * every guard in the turn route — the medium check, the relation rule, the
 * server-side re-lookup of the offering by id — applies unchanged. A route that
 * wrote its own turn would be a second way into the chain, and the second way is
 * always the one that is wrong about something.
 *
 * The cost is one extra round trip. Worth it: the alternative is a privileged
 * path that can put anything on the table.
 *
 * ── WHY THE DJ, AND WHY IT IS NOT A SHUFFLE ─────────────────────────────────
 *
 * A random pick would be arbitrary, and arbitrary is worse than nothing here:
 * the first exchange is where somebody decides whether this game is interesting.
 * The DJ is a disposition (lib/connection/djs.ts) handed to the interpreter, so
 * the openings are consistent rather than rolled, and a player who dislikes one
 * learns something about what they do want.
 *
 * ── A MISS IS A MISS ────────────────────────────────────────────────────────
 *
 * The interpreter NAMES a record and this route searches for it, exactly as the
 * reply pipeline does — `resolveReply` is the same function, so the same miss is
 * the same guard. Nothing is asserted into existence because a DJ was asked for
 * an opening. Two attempts, then an honest "could not find one", because asking
 * a third time costs more than the player pressing the button again.
 */

const MODEL = process.env.LISTEN_MODEL || process.env.CONNECTION_MODEL || 'anthropic/claude-haiku-4-5'

/** Short: one record, one framing, one line of reason. Not a reading. */
const MAX_TOKENS = 400

/*
 * REASONING_EFFORT IS GONE, and it was the bug.
 *
 * It read "same effort the turn route measured as the right trade", which was a
 * reasonable thing to copy and turned out to be the wrong inheritance: the turn
 * route's measurement was taken at `max_tokens: 2800`, where `effort: 'low'`
 * leaves real headroom. Four hundred does not. Measured against the live API on
 * 2026-12-17, ten presses of this route as shipped: **4 of 10 returned usable
 * JSON**, the rest coming back `finish_reason: 'length'` with empty content.
 *
 * That is the primary way into every game — an empty table asks the player to
 * invent, and this button is the answer to that — failing more than half the
 * time, and failing *quietly*: the parse fails, the attempt is counted as a
 * catalogue miss, and the second attempt is told "that did not find anything in
 * the catalogue", which is a sentence about a search that never happened.
 *
 * See `JSON_REASONING` in lib/connection/prompt.ts for the measurement and for why
 * the turn route still keeps its own setting.
 */

const TIMEOUT_MS = 30_000

/** Two, and the second is told what missed. A third is the player's button. */
const ATTEMPTS = 2

function err(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

/*
 * `serverData`, not a hand-rolled config. The first version of this passed
 * `{ auth: { persistSession: false } }` and lost two things with it: the
 * bza_public schema, so every query ran against `public` and the route answered
 * "Session not found" for a session that plainly existed; and the no-store
 * fetch, which is the one that would not have shown up in testing at all.
 */
function serviceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { ...serverData },
  )
}

/**
 * The media a DJ may open in.
 *
 * Composed media are excluded because the opening has to survive a round trip:
 * the board posts it back by id and the turn route looks it up again, and a
 * composed offering has no catalogue to be looked up in. `passage` is excluded
 * for a different reason — it searches the player's own books, and a stranger
 * opening with something off your shelf is a different feature with its own
 * consent question attached to it.
 */
function openableMedia(media: MediumId[]): MediumId[] {
  return media.filter(m => !isComposed(m) && m !== 'passage')
}

export async function POST(req: NextRequest) {
  const [userId, body] = await Promise.all([
    getUserFromToken(req.headers.get('authorization')),
    req.json().catch(() => null),
  ]) as [string | null, {
    sessionId?: string
    tuning?: unknown
    /** A chosen DJ id, or a whole custom one the player wrote in the browser. */
    djId?: string
    customDj?: { name?: string; from?: string; is?: string; brief?: string }
  } | null]

  if (!userId) return err('Not authenticated', 401)

  const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY
  if (!apiKey) return err('No API key configured', 501)

  const sessionId = body?.sessionId
  if (!sessionId) return err('sessionId is required', 400)

  const db = serviceClient()
  const [quotaErr, sessionResult] = await Promise.all([
    checkQuota(userId),
    ((db.from('listen_sessions') as any)
      .select('*')
      .eq('id', sessionId)
      .eq('user_id', userId)
      .maybeSingle() as any),
  ])
  if (quotaErr) return err(quotaErr, 429)

  const session = sessionResult?.data
  if (!session) return err('Session not found', 404)
  if (session.status !== 'active') return err('This game is finished', 409)

  const game = getGame(session.mode)
  if (!game) return err(`Unknown game "${session.mode}"`, 400)

  const media = playableMedia(game.media, availableMedia(process.env as Record<string, string | undefined>))
  const tuning = normalizeTuning(body?.tuning, media)

  /**
   * What the DJ may reach for: the tuning's live media, narrowed to the ones an
   * opening can actually be. Falling back to the whole openable set rather than
   * failing, because a tuning that has muted everything openable is a reason to
   * open with a song, not a reason to refuse to open.
   */
  const weighted = openableMedia(weightedReplyMedia(tuning, media))
  const choices = weighted.length > 0 ? weighted : openableMedia(media)
  if (choices.length === 0) return err('This game has nothing a DJ could open with', 409)

  /**
   * Whose taste. A custom DJ arrives whole from the browser because that is where
   * it is stored — and it is normalized here anyway, on the principle that a
   * client-supplied brief is client-supplied text: `normalizeDj` caps its length
   * so a custom DJ cannot quietly become the prompt.
   */
  const custom: Dj | null = body?.customDj ? normalizeDj(body.customDj) : null
  /*
   * The unasked-for case draws from the personas at home in a medium this
   * opening could actually BE, not from the whole roster. Since the roster grew
   * past records, `djForSession(sessionId)` alone could hand a music-weighted
   * game to a persona whose two media the tuning has muted — so the opening
   * would come from somebody with the least to say about it, and the player
   * never chose them. An empty set falls back to the full roster rather than
   * refusing: reaching outside your own corner is what DJ_REACH is for.
   */
  const atHome = djsKnowingAny(choices)
  const dj: Dj =
    (custom && (!body?.djId || body.djId === custom.id) ? custom : null)
    ?? getDj(body?.djId ?? null, custom ? [custom] : [])
    ?? djForSession(sessionId, atHome.length > 0 ? atHome : undefined)

  const mediaLines = choices
    .map(m => `  ${m} — ${getMedium(m)?.plural ?? m}`)
    .join('\n')

  const system = [
    `You are a DJ opening a game. Here is who you are:`,
    ``,
    djBrief(dj),
    ``,
    `THE GAME: ${game.name}. ${game.pieces.goal}`,
    game.openingPrompt ? `Its opening asks: ${game.openingPrompt}` : '',
    ``,
    `You may open in any of these media, by id:`,
    mediaLines,
    ``,
    `Answer with JSON and nothing else:`,
    `{"medium":"<one of the ids above>","query":"<Artist — Title, or the plainest search that finds it>","framing":"<which part of it is in play, one short phrase>","why":"<one sentence, why this one to open with>"}`,
    ``,
    `The query is a SEARCH, not a description: it is handed to a catalogue and`,
    `has to find the record. Name a real one. If nothing is found the turn simply`,
    `does not happen, so a confident invention is the one unrecoverable mistake.`,
  ].filter(Boolean).join('\n')

  const useOpenRouter = !!process.env.OPENROUTER_API_KEY
  const apiUrl = useOpenRouter
    ? 'https://openrouter.ai/api/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions'
  const modelId = useOpenRouter ? MODEL : 'gpt-4o-mini'

  const ask = async (userContent: string): Promise<any | null> => {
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
            { role: 'system', content: system },
            { role: 'user', content: userContent },
          ],
          max_tokens: MAX_TOKENS,
          reasoning: JSON_REASONING,
          // Makes OpenRouter return the real cost; see lib/apiCost.ts.
          ...(useOpenRouter ? { usage: { include: true } } : {}),
        }),
      })
    } catch (e) {
      const why = (e as Error)?.name === 'TimeoutError' ? `no response in ${TIMEOUT_MS / 1000}s` : String(e)
      console.warn(`[connection] opening interpreter unreachable: ${why}`)
      return null
    }
    if (!res.ok) {
      console.warn(`[connection] opening interpreter HTTP ${res.status}`)
      return null
    }
    const data = await res.json().catch(() => null)
    logProviderCall(userId, data, { model: modelId, endpoint: 'connection-open' })
    return data
  }

  const tried: string[] = []
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    const userContent = attempt === 1
      ? 'Open the game. One record.'
      : `That did not find anything in the catalogue: ${tried.join('; ')}. `
        + 'Name a different record — something more likely to be catalogued under that exact title.'

    const data = await ask(userContent)
    if (!data) return err('The DJ could not be reached just now.', 502)

    const content = data?.choices?.[0]?.message?.content ?? ''
    const parsed = parseJsonObject(content)
    const mediumId = typeof parsed?.medium === 'string' ? parsed.medium as MediumId : null
    const query = typeof parsed?.query === 'string' ? parsed.query.trim() : ''
    if (!mediumId || !choices.includes(mediumId) || !query) {
      tried.push(query || '(nothing usable)')
      continue
    }

    let offering: Offering | null = null
    try {
      offering = await resolveReply(
        {
          medium: mediumId,
          query,
          framing: typeof parsed?.framing === 'string' ? parsed.framing : '',
        } as any,
        [],
        { userId },
      )
    } catch (e: any) {
      // A rate-limited catalogue is not a failed opening, it is a busy one, and
      // retrying into the same limit would only spend the player's second attempt.
      return err(e?.message ?? 'That catalogue could not be reached.', e?.status ?? 502)
    }

    if (offering) {
      return NextResponse.json({
        offering,
        why: typeof parsed?.why === 'string' ? parsed.why.slice(0, 240) : null,
        dj: { id: dj.id, name: dj.name, from: dj.from, is: dj.is, custom: !!dj.custom },
      })
    }
    tried.push(query)
  }

  /*
   * Nothing was found, and that is reported as a miss rather than dressed up.
   * The player presses again or opens it themselves — both of which are one
   * click away, which is the reason this can afford to fail honestly.
   */
  console.warn(`[connection] opening missed in ${game.id}: ${tried.join('; ')}`)
  return NextResponse.json({ offering: null, missed: true, tried, dj: { id: dj.id, name: dj.name, from: dj.from } })
}
