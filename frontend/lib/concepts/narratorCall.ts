import { logProviderCall } from '@/lib/apiCost'

/**
 * One call to the model behind the narrating surfaces, made the way the
 * connection engine learned to make one.
 *
 * Five routes — table, narrate, commission, socratic, probe — had the same
 * twenty lines copied into each: resolve a key, pick a url, post two messages,
 * read `choices[0].message.content`, and give up on anything that went wrong.
 * They also had the same three defects, and the defects are the reason this
 * file exists rather than tidiness.
 *
 * ── WHY A TURN CAME BACK EMPTY ────────────────────────────────────────────
 *
 * All five resolve their model through `CONNECTION_MODEL`, which names Claude
 * Sonnet 5 — a reasoning model — and none of them sent a `reasoning` setting,
 * so all five ran at the provider default. `/api/connection/turn` measured what
 * that costs, five samples on a warm cache at `max_tokens: 2800`:
 *
 *   | reasoning     | output    | of which thinking |
 *   |---------------|-----------|-------------------|
 *   | default (on)  | 866–2662  | 591–2047          |
 *   | `effort: low` | 636–1086  | 180–674           |
 *
 * Default reasoning writes up to 2,047 thinking tokens. The caps on these five
 * routes are 220 to 500. So the entire budget could be spent thinking, the
 * provider would return an empty `content`, and the route would answer "The
 * game master returned nothing" — reported from play as a dead turn that ate
 * the player's action. It was never a flake; at a 500-token cap with default
 * reasoning it is the expected outcome.
 *
 * `effort: 'low'` is therefore the default here, for the reason the connection
 * engine settled on it: these surfaces want prose, and the prose IS the output rather
 * than a conclusion derived from hidden work.
 *
 * ── AND WHY THE OTHER MESSAGE HAD NO STATUS CODE ──────────────────────────
 *
 * The dead-end a player actually hit read "The game master could not be
 * reached." with no `(502)` after it, which is the CLIENT's catch and not any
 * route's: a route always names the status. The fetch itself threw, or
 * `r.json()` did, on a platform timeout that answered with an HTML error page.
 *
 * That is what `NARRATOR_TIMEOUT_MS` is for, and why the number is low. It has
 * to fire BEFORE the platform's own limit, so the failure is a JSON body this
 * code wrote rather than whatever the edge serves when it gives up. A timeout
 * above the platform's is not a timeout, it is decoration.
 *
 * ── TEMPERATURE IS GONE, AND NOT AS A TIDY-UP ─────────────────────────────
 *
 * The five routes sent 0.4 to 0.85. `/api/connection/turn` already recorded
 * that Sonnet 5 rejects a non-default `temperature` outright, and that since
 * turns were landing the value was being dropped upstream — so those numbers
 * were telling every reader the surfaces had a variety knob they did not have.
 * Variety comes from the prompt, which is where the rest of this engine puts
 * it.
 */

/** Lower than the platform's own limit, on purpose. See the header. */
const NARRATOR_TIMEOUT_MS = 25_000

/**
 * What came back, as one of four things a caller has to answer differently.
 *
 * A discriminated outcome rather than a string, because each of the five
 * routes says this in its own voice — "the game master", "the tutor", "the
 * bare errand" — and a helper that wrote the copy would flatten five surfaces
 * into one. The helper owns the protocol; the route owns the sentence.
 */
export type NarratorOutcome =
  | { ok: true; content: string; attempts: number }
  /** No key configured. Not a failure of the call; the call never happened. */
  | { ok: false; why: 'unconfigured'; status: null; attempts: number }
  /** The provider answered, and it was not a completion. `status` is its code. */
  | { ok: false; why: 'refused'; status: number; attempts: number }
  /** Nothing arrived: a timeout, a dropped connection, an unparseable body. */
  | { ok: false; why: 'unreachable'; status: null; attempts: number }
  /** A completion arrived with no text in it. See the header on reasoning. */
  | { ok: false; why: 'empty'; status: null; attempts: number }

export interface NarratorRequest {
  system: string
  user: string
  /** The model id, resolved by the caller from its own env var chain. */
  model: string
  maxTokens: number
  /** Billing, which only the caller knows the shape of. */
  userId: string
  endpoint: string
  /*
   * `cost: number` used to live here and five routes each passed their own
   * guess. It is gone: lib/apiCost.ts permits no estimates, the request below
   * asks OpenRouter for the real figure, and a caller has no way of knowing what
   * a call cost before making it. Nothing replaces it — the number comes out of
   * the response now.
   */
  /**
   * How much private deliberation to allow. `low` everywhere so far; raise it
   * for a surface whose output genuinely is a conclusion rather than prose.
   */
  effort?: 'low' | 'medium' | 'high'
}

/** Whether a second attempt could plausibly do better than the first. */
function worthRetrying(o: NarratorOutcome): boolean {
  if (o.ok) return false
  /* A 4xx is a statement about the request, and the request is identical the
     second time — including 429, where retrying at once is actively worse than
     reporting it. A 5xx and a dropped connection are about the provider. */
  if (o.why === 'refused') return o.status >= 500
  return o.why === 'unreachable' || o.why === 'empty'
}

/**
 * The usage block, read defensively.
 *
 * `reasoning_tokens` turns up in two places depending on the provider, and a
 * missing count is a fact about the provider rather than an error — so every
 * field is optional and nothing here may throw. A bookkeeping path that threw
 * would cost the turn it was measuring.
 */
interface ProviderUsage {
  prompt_tokens?: number
  completion_tokens?: number
  reasoning_tokens?: number
  completion_tokens_details?: { reasoning_tokens?: number }
  /*
   * The two additions below are PASSTHROUGH, not fields this file reads.
   *
   * `billed` hands these blocks to `logProviderCall`, which extracts every
   * count and the cost itself. Narrowing the type here would silently drop
   * them: a `cost` that never reached the extractor would book every narrator
   * call as `unmetered` while the request was dutifully asking for it, and the
   * symptom would be a zero-cost table rather than an error. That is the same
   * class of mistake lib/apiCost.ts's `cacheWrite` comment records.
   */
  cost?: number
  prompt_tokens_details?: { cached_tokens?: number; cache_write_tokens?: number }
}

async function attempt(req: NarratorRequest, maxTokens: number): Promise<
  { outcome: NarratorOutcome; usage?: ProviderUsage }
> {
  const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY
  if (!apiKey) return { outcome: { ok: false, why: 'unconfigured', status: null, attempts: 0 } }

  const useOpenRouter = !!process.env.OPENROUTER_API_KEY
  const url = useOpenRouter
    ? 'https://openrouter.ai/api/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions'
  const model = useOpenRouter ? req.model : 'gpt-4o-mini'

  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        ...(useOpenRouter
          ? { 'HTTP-Referer': 'https://aireadalong.com', 'X-Title': 'AI Read Along' }
          : {}),
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: req.system },
          { role: 'user', content: req.user },
        ],
        max_tokens: maxTokens,
        reasoning: { effort: req.effort ?? 'low' },
        // Makes OpenRouter return the call's real cost, which is what the
        // billing below records. Without it every narrator call books as
        // `unmetered` — see lib/apiCost.ts, which allows no price literals.
        ...(useOpenRouter ? { usage: { include: true } } : {}),
      }),
      /* An abort looks like any other rejection, so the distinction is kept in
         the log line below rather than lost in one `catch`. */
      signal: AbortSignal.timeout(NARRATOR_TIMEOUT_MS),
    })
  } catch (e) {
    const why = (e as Error)?.name === 'TimeoutError'
      ? `no response in ${NARRATOR_TIMEOUT_MS / 1000}s`
      : `${(e as Error)?.message ?? e}`
    console.warn(`[${req.endpoint}] unreachable: ${why}`)
    return { outcome: { ok: false, why: 'unreachable', status: null, attempts: 1 } }
  }

  if (!res.ok) {
    console.warn(`[${req.endpoint}] provider refused with ${res.status}`)
    return { outcome: { ok: false, why: 'refused', status: res.status, attempts: 1 } }
  }

  /* `.json()` can throw on an error page served with a 200, which is rare and
     has exactly the same consequence as a dropped connection. */
  let data: {
    choices?: { message?: { content?: string } }[]
    usage?: ProviderUsage
  }
  try {
    data = await res.json()
  } catch {
    console.warn(`[${req.endpoint}] unparseable body on a ${res.status}`)
    return { outcome: { ok: false, why: 'unreachable', status: null, attempts: 1 } }
  }

  const content = data.choices?.[0]?.message?.content?.trim() ?? ''
  if (!content) {
    /* Named in the log, because this is the failure the header is about and
       the useful signal is how often it survives `effort: low`. */
    const thinking = data.usage?.completion_tokens_details?.reasoning_tokens
      ?? data.usage?.reasoning_tokens
    console.warn(
      `[${req.endpoint}] empty completion at max_tokens=${maxTokens}`
      + (typeof thinking === 'number' ? ` (${thinking} thinking tokens)` : ''))
    return { outcome: { ok: false, why: 'empty', status: null, attempts: 1 }, usage: data.usage }
  }

  return { outcome: { ok: true, content, attempts: 1 }, usage: data.usage }
}

/**
 * Call the narrator, once, and once more if the first attempt could have gone
 * better for a reason a second attempt would fix.
 *
 * Two attempts, not more. The connection engine's chain goes further —
 * interpreter, retry, salvage, floor — because a connection turn has a
 * structured answer that can be salvaged from parts. A scene has no parts: it
 * either came back as prose or it did not, and a third attempt is latency the
 * player pays with nothing to show for it.
 *
 * ── THE RETRY IS NOT THE SAME CALL TWICE ──────────────────────────────────
 *
 * On an empty completion the budget gets doubled, because that outcome has one
 * known cause and more room is the fix for it. Retrying byte-identically after
 * running out of room is how you spend two calls to fail the same way.
 */
export async function callNarrator(req: NarratorRequest): Promise<NarratorOutcome> {
  const first = await attempt(req, req.maxTokens)
  const billed: ProviderUsage[] = first.usage ? [first.usage] : []

  let final = first.outcome
  if (worthRetrying(first.outcome)) {
    const roomier = !first.outcome.ok && first.outcome.why === 'empty'
      ? req.maxTokens * 2
      : req.maxTokens
    console.warn(`[${req.endpoint}] second attempt at max_tokens=${roomier}`)
    const second = await attempt(req, roomier)
    if (second.usage) billed.push(second.usage)
    /* `attempts: 2` either way — the count is what was spent, not what worked,
       and a caller deciding whether to complain wants the spend. */
    final = { ...second.outcome, attempts: 2 }
  }

  /*
   * Every attempt that reached the provider is billed, including a failed one.
   * An empty completion still burned the thinking tokens it burned, and a
   * quota that only counted successes would be a quota the expensive failure
   * mode was invisible to — which is precisely the failure mode this file was
   * written to find.
   */
  for (const u of billed) {
    /*
     * Wrapped back into `{ usage }` because `logProviderCall` takes a response
     * body and reads the block out itself — one extractor, so a caller cannot
     * disagree with it about field names. `attempt` keeps only the usage block,
     * not the whole body, which is all the billing path needs.
     */
    await logProviderCall(req.userId, { usage: u }, { model: req.model, endpoint: req.endpoint })
  }

  return final
}
