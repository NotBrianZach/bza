import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { logProviderCall } from '@/lib/apiCost'
import { getUserFromToken, checkQuota } from '@/lib/apiQuota'
import { getGame, isPuzzle } from '@/lib/connection/games'
import { availableMedia, getMedium, playableMedia } from '@/lib/connection/media'
import { JSON_REASONING, parseJsonObject } from '@/lib/connection/prompt'
import { buildGraph, defaultParent, offeringIdsAlong, pathTo } from '@/lib/connection/graph'
import { modeAlong } from '@/lib/connection/switching'
import { normalizeTuning, setMedia, weightedReplyMedia } from '@/lib/connection/tuning'
import {
  buildSetPrompt, isSetTurn, normalizeSetSize, openKindFor, OPEN_MEDIUM, requestableSetMedia,
  setItemsAlong, setsLaid, settableMedia, threadsRevealed,
} from '@/lib/connection/puzzles'
import { djBrief, djForSession, djsKnowingAny, getDj, normalizeDj, type Dj } from '@/lib/connection/djs'
import { resolveReply } from '@/lib/offerings'
// Reaching into the provider module for one predicate, deliberately — see where
// it is used. It is a named, tested export and the alternative is a second copy.
import { answersQuery } from '@/lib/offerings/commons'
import type { ConnectionTurn, MediumId, Offering } from '@/lib/connection/types'
import { serverData } from '@/lib/supabaseSchema'

/**
 * Lay a Common Thread set: two to four offerings and a committed thread.
 *
 * The first half of the mode. The second is app/api/connection/guess, which rules
 * on what the player names. See lib/connection/puzzles.ts for why this is not the
 * turn route, and migration 85 for why the thread is written to a table the
 * browser cannot read.
 *
 * ── IT WRITES ITS OWN TURN, UNLIKE THE OPENING ROUTE ──────────────────────
 *
 * app/api/connection/open deliberately does NOT record a turn — it returns an
 * offering and the board plays it through the ordinary turn route as the player's
 * own move, so that every guard in that route applies to an opening unchanged.
 * Its header calls a route that writes its own turn "a second way into the chain,
 * and the second way is always the one that is wrong about something".
 *
 * That argument does not reach here, and the reason is the thing the whole mode
 * turns on: a set is not a move the player could post back. There is no
 * `offeringId` that names four records, and if there were, the client would be
 * able to lay its own set — which means laying one and then being asked to guess
 * what it shares. The turn route cannot make a set real because making a set real
 * is committing a secret against it.
 *
 * So this is a second way in, and what keeps it honest is that it is the *only*
 * way a set-laying turn is ever written, the same way the turn route is the only
 * way an exchange turn is. The guards that would otherwise have been inherited
 * are restated below rather than skipped: the session is checked, the branch is
 * resolved from the graph, the mode is read off the path, records already in play
 * are excluded, and nothing is asserted to exist that a catalogue did not return.
 *
 * ── EVERY ITEM HAS TO RESOLVE, NOT MOST ──────────────────────────────────
 *
 * The reply pipeline treats a miss as a miss and carries on, because a turn that
 * found nothing is still a turn. A set cannot work that way: the thread was
 * committed against all of the items, so dropping one makes the committed answer
 * false about the set the player is shown — a thread about three things, asked of
 * two. Partial sets are therefore refused, and a refusal costs the player a
 * button press, which is the same price the opening route charges for the same
 * failure.
 *
 * POST { sessionId, size?, parentTurnId?, tuning?, djId?, customDj? }
 */

const MODEL = process.env.LISTEN_MODEL || process.env.CONNECTION_MODEL || 'anthropic/claude-haiku-4-5'

/**
 * Four records, four framings and a sentence — a bound on the answer, not a
 * budget the model may spend on itself. See `JSON_REASONING`: with reasoning
 * disabled the whole response measures ~500 characters, so this is generous.
 *
 * It was 900 *with* reasoning at `effort: 'low'`, which is how this route shipped
 * broken: the model spent 900 of 900 completion tokens thinking and returned
 * empty content, so every press reported "the records it reached for were not in
 * the catalogues" — a sentence about a catalogue miss that had nothing to do with
 * what went wrong. Raising the cap did not help; 3400 produced 3400 reasoning
 * tokens and no answer.
 */
const MAX_TOKENS = 900

const TIMEOUT_MS = 45_000

/** Two, and the second is told exactly which queries missed. */
const ATTEMPTS = 2

const MAX_TURNS = 400

/** A committed thread is one sentence. Past this it is a cluster, not a thread. */
const COMMONALITY_MAX = 400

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
    size?: number
    parentTurnId?: string | null
    /** The media THIS set may be drawn from. See where it is resolved. */
    setIn?: MediumId[]
    /**
     * The kind of thing, when `setIn` names the open medium. Body-first like
     * `setIn` itself, and falling back to `tuning.setKind` for the same reason.
     */
    setKind?: string
    tuning?: unknown
    djId?: string
    customDj?: { name?: string; from?: string; is?: string; brief?: string }
  } | null]

  if (!userId) return err('Not authenticated', 401)

  const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY
  if (!apiKey) return err('No API key configured', 501)

  const sessionId = body?.sessionId
  if (!sessionId) return err('sessionId is required', 400)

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
        // `appeal` is not read by this route — it folds no tally. It is selected
        // anyway so that the rule "every hand-written Common Thread column list
        // carries every Common Thread column" has no exceptions to remember: the
        // graph built from these rows now contains appeal turns, and the next
        // reader of it should not have to discover that one of them arrived
        // half-loaded. One column over the wire is cheaper than that question.
        + 'legal, mode, set_offerings, guess, guess_verdict, revealed_commonality, appeal',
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

  // Same convention as the turn route: an explicit null starts a new thread,
  // absence continues from wherever the player last was.
  const chose = body !== null && Object.prototype.hasOwnProperty.call(body, 'parentTurnId')
  let parent: ConnectionTurn | null = null
  if (chose && body?.parentTurnId) {
    parent = graph.nodes.get(body.parentTurnId)?.turn ?? null
    if (!parent) return err('That exchange is not part of this game.', 404)
  } else if (!chose) {
    parent = defaultParent(graph)
  }

  const path = pathTo(graph, parent?.id ?? null)

  // Read off the path rather than off the session, because mode is a property of
  // a turn here — see `modeOf` in lib/connection/switching.ts. A puzzle game
  // cannot be switched into or out of, so in practice this is the session's own
  // mode on every chain; reading it correctly costs nothing and keeps this route
  // from being the one place that assumes otherwise.
  const game = getGame(modeAlong(path, session.mode))
  if (!game) return err(`Unknown game "${session.mode}"`, 500)
  if (!isPuzzle(game)) return err(`${game.name} is not played with sets.`, 400)

  /*
   * One open set at a time on a branch.
   *
   * Refused rather than allowed-and-ignored because two unanswered sets in a row
   * would make the first one unanswerable: a guess answers the set it is a child
   * of, and the board only ever offers to answer the one it is standing on. The
   * player who wants a different set goes back and lays a sibling, which is the
   * branch the graph is for.
   */
  if (parent && isSetTurn(parent) && (graph.nodes.get(parent.id)?.childIds.length ?? 0) === 0) {
    return err('There is already a set on the table. Say what runs through it first.', 409)
  }

  const media = settableMedia(
    playableMedia(game.media, availableMedia(process.env as Record<string, string | undefined>)),
  )
  if (media.length === 0) return err('There is nothing a set could be built from.', 409)

  const tuning = normalizeTuning(body?.tuning, media)
  /*
   * The tuning's live media, narrowed to what a set item can be. Falling back to
   * the whole settable list rather than refusing, exactly as the opening route
   * does: a tuning that has muted everything a set could be made of is a reason
   * to lay a set of records, not a reason to lay nothing.
   */
  const weighted = settableMedia(weightedReplyMedia(tuning, media))

  /*
   * ── THE PLAYER MAY NAME THE MEDIA OUTRIGHT ────────────────────────────────
   *
   * Before this, the only way to get a set of paintings was to re-weight the
   * shares and hope: `STARTING_SHARES` is `{music: 100}`, so every new game's
   * sets are records, and the control that said otherwise was a slider governing
   * proportions across a whole game. "This set, from these" had no expression at
   * all — in the one mode where the player makes no move and so has no other
   * handle on what arrives.
   *
   * Body first, then the stored request, which is `replyIn`'s precedence and for
   * the reason stated on it: the narrower statement is the later one. Both are
   * intersected against `media` rather than trusted, so naming a medium this
   * deployment cannot serve, or one a set cannot hold, degrades to no request.
   *
   * ── IT REPLACES THE WEIGHTING, AND OUTRANKS A MUTE ────────────────────────
   *
   * Not intersected with `weighted`, which is the whole point. A share is a
   * statement about proportion over a game and this is a statement about one set,
   * so a player who asked for artwork gets artwork even though artwork sits at
   * zero — the same answer `replyIn` gives a one-turn ask. Intersecting would
   * make the control silently do nothing in precisely the case it exists for,
   * which is the failure mode the four-stop weights had.
   *
   * What it does NOT do is edit the shares, unlike `askFor`. The request stands
   * until the player clears it and the weighting is exactly where they left it.
   */
  /*
   * ── THE OPEN MEDIUM IS ADMISSIBLE HERE AND NOWHERE ELSE ───────────────────
   *
   * Narrowed against `requestableSetMedia(media)` rather than `media`, which is
   * the same list plus `other`. That one id has no catalogue and no share, so it
   * is absent from `MEDIUM_LIST` and therefore from everything derived from it —
   * including `media` two lines up. Intersecting against `media` would have
   * dropped the request silently, and silently is the operative word: the player
   * would have typed a kind, picked the chip, pressed the button and been handed
   * a set of records with no indication that anything had been ignored.
   *
   * It is admitted only as a REQUEST. `weighted` below is untouched, so a set
   * nobody asked a kind for is never drawn from it.
   */
  const requestable = requestableSetMedia(media)
  const askedSet = Array.isArray(body?.setIn)
    ? requestable.filter(m => (body!.setIn as MediumId[]).includes(m))
    : setMedia(tuning, requestable)

  const choices = askedSet.length > 0
    ? askedSet
    : weighted.length > 0 ? weighted : media

  /*
   * The kind, body-first over the stored field, which is `setIn`'s precedence
   * and is here for the same reason: the narrower statement is the later one.
   *
   * Resolved through `openKindFor` rather than read off either source, because
   * the request is BOTH halves — the chip and the kind — and that function is the
   * one place that says so. A stored kind with the chip unticked contributes
   * nothing to this set, and the field is still kept: see `setKind`.
   */
  const openKind = openKindFor(
    typeof body?.setKind === 'string' ? { ...tuning, setKind: body.setKind } : tuning,
    choices,
  )

  /*
   * A kind asked for with nothing to write it in is a request that cannot be
   * served, and it is refused rather than quietly downgraded.
   *
   * The case is narrow — the player ticked `other`, ticked nothing else, and left
   * the kind empty — and a downgrade would hand them a set of records drawn from
   * the weighting, which is the one thing they had said they did not want. Every
   * other unservable combination degrades, because in every other one there is
   * still a medium to lay from.
   */
  if (choices.length === 1 && choices[0] === OPEN_MEDIUM && !openKind) {
    return err('Say what kind of thing the set should be made of, or pick a medium.', 400)
  }

  const size = normalizeSetSize(body?.size)

  /*
   * Whose taste lays it. Same resolution order as the opening route, including
   * the normalisation of a client-supplied brief — `normalizeDj` caps its length
   * so a custom DJ cannot quietly become the prompt.
   */
  const custom: Dj | null = body?.customDj ? normalizeDj(body.customDj) : null
  const atHome = djsKnowingAny(choices)
  const dj: Dj =
    (custom && (!body?.djId || body.djId === custom.id) ? custom : null)
    ?? getDj(body?.djId ?? null, custom ? [custom] : [])
    ?? djForSession(sessionId, atHome.length > 0 ? atHome : undefined)

  const system = buildSetPrompt({
    game,
    brief: djBrief(dj),
    media: choices,
    size,
    threads: threadsRevealed(path),
    laid: setsLaid(path),
    /*
     * The records themselves, not just how many sets there have been.
     *
     * Read off the same `path` the exclusion set below is built from, which is
     * the point: the setter is now told exactly what the resolver will refuse it,
     * so a re-proposed record is a mistake it can avoid rather than an attempt it
     * silently spends. `setItemsAlong` carries the reasoning.
     */
    laid_items: setItemsAlong(path),
    /*
     * THE WHOLE TUNING, not just the media narrowing it has already done above.
     *
     * This route normalised `tuning`, used it to pick `choices`, stamped it on the
     * turn row — and then built a prompt that never mentioned it. So the player's
     * own words, which every one of the other eleven games puts in front of its
     * partner through `describeTuning`, reached the one mode where the player has
     * no move to steer with instead. Three settings and a sentence all behaved as
     * though they were unset.
     *
     * `buildSetPrompt` takes the object rather than a pre-rendered string so that
     * which parts of a tuning a setter can act on is decided in puzzles.ts beside
     * the prompt text, not here — it is two of the seven axes plus the player's
     * own words, and the reasoning for the five that are left out is long enough
     * that it belongs next to what it governs. See `describeSetterAsk`.
     */
    tuning,
    openKind,
  })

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
          // OpenRouter only. Sending it to OpenAI is a 400 — see lib/apiCost.ts.
          ...(useOpenRouter ? { usage: { include: true } } : {}),
        }),
      })
    } catch (e) {
      const why = (e as Error)?.name === 'TimeoutError' ? `no response in ${TIMEOUT_MS / 1000}s` : String(e)
      console.warn(`[connection] setter unreachable: ${why}`)
      return null
    }
    if (!res.ok) {
      console.warn(`[connection] setter HTTP ${res.status}`)
      return null
    }
    const data = await res.json().catch(() => null)
    logProviderCall(userId, data, { model: modelId, endpoint: 'connection-puzzle' })
    return data
  }

  // Nothing already in play on this branch, so a set does not re-lay a record the
  // player has already met. Grown as the set resolves, which is what stops two
  // queries in one set collapsing onto the same record — a set of three with two
  // identical items is a set of two with a typo.
  const exclude = new Set<string>(offeringIdsAlong(path))

  let missed: string[] = []
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    const userContent = attempt === 1
      ? `Lay a set of ${size}.`
      /*
       * "Could not be used" rather than "not found in the catalogue", because
       * with the open medium in play the two stopped being the same thing. A
       * refused open item exists perfectly well and was written badly, and each
       * entry in `missed` already carries its own reason — telling a setter its
       * cathedral was not in the catalogue, when the catalogue was never asked,
       * sends the next attempt to replace an item that did not need replacing.
       */
      : `These could not be used: ${missed.join('; ')}. Lay the set again — keep the thread if you `
        + 'can still carry it, or choose a different one. Name plainer records this time, and say '
        + 'more plainly what any written item actually is.'

    const data = await ask(userContent)
    if (!data) return err('The setter could not be reached just now.', 502)

    const parsed = parseJsonObject(data?.choices?.[0]?.message?.content ?? '')
    const commonality = typeof parsed?.commonality === 'string'
      ? parsed.commonality.trim().slice(0, COMMONALITY_MAX)
      : ''
    /*
     * Two item shapes, and the filter admits either — a catalogued item needs a
     * query, an open one needs a title and a body instead. Kept as one list
     * rather than two, because a set may mix them and everything downstream
     * (the exclusion set, the ordering, the size check) is about the set.
     *
     * An open item with no `open` object fails the filter and is counted as a
     * short answer, which re-asks. That is the right failure: the shape is stated
     * twice in the prompt, and a setter that sent `query` for an open item named
     * something to look up in a medium nothing catalogues.
     */
    const plans: { medium: MediumId; query: string; framing: string; open?: { title: string; body: string } }[] =
      Array.isArray(parsed?.items)
        ? parsed.items
            .map((raw: any) => ({
              medium: typeof raw?.medium === 'string' ? raw.medium as MediumId : null,
              query: typeof raw?.query === 'string' ? raw.query.trim() : '',
              framing: typeof raw?.framing === 'string' ? raw.framing.trim() : '',
              open: raw?.open && typeof raw.open === 'object'
                ? {
                  title: typeof raw.open.title === 'string' ? raw.open.title.trim() : '',
                  body: typeof raw.open.body === 'string' ? raw.open.body.trim() : '',
                }
                : undefined,
            }))
            .filter((p: any) => p.medium && choices.includes(p.medium)
              && (p.medium === OPEN_MEDIUM ? p.open?.title && p.open?.body : p.query))
        : []

    /*
     * An unusable answer and a set whose records could not be found are two
     * different failures and they are told apart here rather than downstream. The
     * first is a response that never named `size` items or never committed a
     * thread; the second named them and the catalogues had nothing. Only the
     * second is worth re-asking with a list of what missed.
     */
    if (plans.length < size || !commonality) {
      missed = ['the setter did not name a full set with a thread']
      continue
    }

    /*
     * Resolved one at a time, not in parallel, and the reason is the exclusion
     * set: each item has to be excluded from the next one's search or two queries
     * for the same thread land on the same record. A set of three is three
     * sequential catalogue hits, which is the same shape the reply pipeline's
     * retry already pays.
     */
    const items: Offering[] = []
    const notFound: string[] = []
    for (const plan of plans.slice(0, size)) {
      let offering: Offering | null = null
      /*
       * Why the scope miss is captured per item rather than read off a counter.
       *
       * `resolveReply` already distinguishes the two failures for the caller — see
       * `onScopeMiss` in lib/offerings — and the distinction is the entire value
       * of it here. Both resolve to null, but they call for opposite corrections
       * on the retry: "the catalogue did not have it" tells a setter to name
       * something else, which is the wrong advice when what it named existed and
       * was simply outside the player's scope. Told the generic reason, a setter
       * re-proposes the same record in different words; told the real one, it
       * moves.
       */
      let scopeMiss = ''
      try {
        offering = await resolveReply(
          { medium: plan.medium, query: plan.query, framing: plan.framing, open: plan.open },
          [...exclude],
          {
            userId,
            // Only the open medium reads this, and only to store it. See
            // `OfferingContext.openKind`.
            openKind,
            /*
             * ── A SCOPE NOW BITES ON A SET ITEM ───────────────────────────────
             *
             * It did not before: this route passed only `userId`, so every facet
             * the player had chosen was ignored for sets while being enforced on
             * every exchange turn in the same game. A player scoped to artwork
             * before 1900 got whatever the catalogue returned.
             *
             * There is no salvage stage here to relax it at, which is the one
             * real difference from the turn route, and it is the right difference
             * rather than a gap: salvage exists because the engine guarantees a
             * legal turn carries a real reply, and this route makes no such
             * guarantee — a set that cannot be built is reported as a miss and
             * the player presses again. So a scope is simply enforced, and the
             * cost of asking for too narrow a one is a refusal the player can
             * see, not a set that quietly ignores them.
             */
            scopes: tuning.scopes,
            onScopeMiss: why => { scopeMiss = why },
          },
        )
      } catch (e: any) {
        // A refusing or rate-limited catalogue is not a failed set, it is a busy
        // one. Retrying into the same limit would spend the second attempt on a
        // condition that has not changed.
        return err(e?.message ?? 'That catalogue could not be reached.', e?.status ?? 502)
      }
      /*
       * What to call the item that failed, in the retry message.
       *
       * An open item has no query — the whole of what the setter chose is its
       * title — so the catalogue wording would name nothing. It also cannot miss
       * for the catalogue's reasons: the only way `resolveReply` returns null for
       * one is `checkOpen` refusing it, which means a category or a body too thin
       * to be about a particular. Saying so is what lets the next attempt fix it;
       * "not found in the catalogue" would send it looking for a different thing
       * when the thing was fine and the writing was not.
       */
      const named = plan.medium === OPEN_MEDIUM ? (plan.open?.title ?? '(untitled)') : plan.query
      if (!offering) {
        notFound.push(
          plan.medium === OPEN_MEDIUM
            ? `${named} (a category rather than one particular thing, or too thin to say which)`
            : scopeMiss ? `${named} (${scopeMiss})` : named,
        )
        continue
      }
      /*
       * IT HAS TO BE THE THING THAT WAS NAMED, not merely something.
       *
       * The stricter half of "every item has to resolve", and this mode is the
       * one that cannot do without it. A catalogue that answers a query with a
       * near-miss is survivable everywhere else in this section — a reply that
       * drifted is still a record somebody can be answered with, and the reading
       * beside it describes what actually arrived. Here the thread was committed
       * against the works the setter *named*, so a substituted item makes the
       * committed answer false about the set the player is shown, and the player
       * is then asked to find a thread that is not there.
       *
       * Measured on production, 2026-12-17, laying real sets: "Boney M. —
       * Rasputin" came back as a cover credited to Majestic, "Chardin — The Soap
       * Bubble" came back as a different Chardin, and "Hamza El Din — Oud
       * Tuning" came back as an unrelated pop track by Hamza. All three would
       * have gone into a set whose thread was about something else entirely.
       *
       * `answersQuery` is the predicate lib/offerings/commons.ts already uses to
       * stop its own provider answering anything with something — it requires the
       * artist to appear and most of the title — and it rejects all three of the
       * above. Reused rather than re-derived: a second copy of "does this record
       * answer this query" is a second thing to be wrong, and this one is tested.
       * It abstains when a query has nothing distinctive in it, which is the
       * correct failure direction: a title too short to check is not evidence of
       * a substitution.
       */
      /*
       * Skipped for the open medium, because there is nothing for it to compare.
       *
       * `answersQuery` asks "did the catalogue answer this query with the record
       * it names" — and an open item was not answered by anybody: the title that
       * would be the query IS the offering's title, by construction in
       * `composeOpen`, so the predicate would be comparing a string to itself.
       * The substitution it guards against cannot happen in a medium where
       * nothing is substituted; what CAN go wrong here is an invention, and no
       * predicate catches that. See the note in lib/offerings/open.ts, which says
       * so rather than implying this check covers it.
       */
      if (plan.medium !== OPEN_MEDIUM && !answersQuery(offering, plan.query)) {
        console.warn(
          `[connection] set item drifted: asked "${plan.query}", got `
          + `"${offering.title}${offering.attribution ? ` — ${offering.attribution}` : ''}"`,
        )
        notFound.push(`${plan.query} (the catalogue offered something else)`)
        continue
      }
      items.push(offering)
      exclude.add(offering.id)
    }

    if (notFound.length > 0 || items.length < size) {
      // Put the found ones back: the next attempt may lay a different thread and
      // should not be denied a record merely because a sibling of it missed.
      for (const o of items) exclude.delete(o.id)
      missed = notFound.length > 0 ? notFound : ['nothing usable came back']
      continue
    }

    const turnIndex = graph.order.length > 0
      ? graph.order[graph.order.length - 1].turn_index + 1
      : 0

    const { data: turn, error: turnErr } = await ((db.from('listen_turns') as any)
      .insert({
        session_id: sessionId,
        user_id: userId,
        turn_index: turnIndex,
        parent_turn_id: parent?.id ?? null,
        // The partner laid it. Not 'station' — a station pick makes no claim and
        // this one makes the strongest claim in the engine, and not 'player',
        // who did not choose any of it.
        move_by: 'partner',
        // Null, and that is the shape rather than an omission: the move is the
        // set. See the note on `move_offering` in lib/connection/types.ts.
        move_offering: null,
        reply_offering: null,
        set_offerings: items,
        relation: null,
        claimed_relation: null,
        // A set makes no claim about itself. Everything a player is shown about
        // this turn is the records and the fact that they share something, both
        // of which are derived — the same stance migration 79 takes on a station
        // turn's empty reading.
        reading: null,
        narration: null,
        carried: null,
        lost: null,
        facts: [],
        world_delta: null,
        link_turn_id: null,
        link_note: null,
        tuning,
        mode: game.id,
        // True. A set is not a move that could fail to connect — see migration 85.
        legal: true,
        prediction: null,
        prediction_called: null,
      })
      .select()
      .single() as any)

    if (turnErr || !turn) {
      return err(`Could not lay that set: ${turnErr?.message ?? 'no row written'}`, 500)
    }

    /*
     * The commitment, written immediately after the turn and never updated.
     *
     * A failure here leaves a set with no key, which is a set that can never be
     * ruled — so it is deleted rather than left on the board as a puzzle with no
     * answer. That is the one case in this route where a written turn is taken
     * back, and it is correct: the turn's whole content is a question, and a
     * question nobody can mark is not one.
     */
    const { error: keyErr } = await ((db.from('listen_puzzle_keys') as any)
      .insert({
        turn_id: turn.id,
        session_id: sessionId,
        user_id: userId,
        commonality,
        setter: dj.id,
      }) as any)

    if (keyErr) {
      await ((db.from('listen_turns') as any).delete().eq('id', turn.id) as any)
      console.warn(`[connection] set key failed, set withdrawn: ${keyErr.message}`)
      return err('That set could not be sealed, so it was withdrawn. Ask for another.', 500)
    }

    const { data: updated } = await ((db.from('listen_sessions') as any)
      .update({
        turn_count: (session.turn_count ?? 0) + 1,
        tuning,
        updated_at: new Date().toISOString(),
      })
      .eq('id', sessionId)
      .select()
      .single() as any)

    return NextResponse.json({
      turn,
      session: updated ?? session,
      setter: { id: dj.id, name: dj.name, from: dj.from, is: dj.is, custom: !!dj.custom },
    })
  }

  console.warn(`[connection] set missed in ${game.id}: ${missed.join('; ')}`)
  return NextResponse.json({
    turn: null,
    missed: true,
    tried: missed,
    setter: { id: dj.id, name: dj.name, from: dj.from },
  })
}
