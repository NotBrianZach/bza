import { logUsage } from './apiQuota'


/**
 * What a provider call cost, and the one path for writing it down.
 *
 * ── WHY THIS EXISTS ───────────────────────────────────────────────────────
 *
 * `api_usage.charged_cost` is a GENERATED column over `base_cost` and
 * `markup_multiplier`, so whatever a call site passes as `base_cost` lands on a
 * real invoice. Before this module there were four different answers to "how do
 * we record that?":
 *
 *  1. `logUsage` with a hardcoded guess — 0.015 for tts, 0.005 for a connection
 *     turn, 0.0002 for chat, `req.cost` for a narrator call.
 *  2. A hand-rolled `api_usage` insert over raw REST (app/api/fetch-url).
 *  3. A hand-rolled insert through an admin client (app/api/process-pdf,
 *     app/api/mathpix-status).
 *  4. Nothing at all, on eight paid call sites — including
 *     lib/librarian/run.ts, which spends unattended on a timer.
 *
 * Audited 2026-12-09.
 *
 * ── THE RULE: NO ESTIMATES. EVER. ─────────────────────────────────────────
 *
 * There are exactly two acceptable sources for a figure that reaches a bill:
 *
 *   1. THE PROVIDER'S OWN NUMBER, returned with the response.
 *   2. A PRICE THE OPERATOR CONFIGURED, from an actual invoice or contract.
 *
 * Anything else records ZERO and a flag. This module contains no price
 * literals, and adding one is the thing it exists to prevent — a rate in source
 * is a claim about somebody else's price list that no test can check, goes
 * stale silently, and over- or under-charges real people in the meantime. An
 * earlier draft of this file had a table of three OpenAI rates and two flat
 * rates; they are gone, and the reason they are gone is that "probably about
 * right" is not a basis for charging anyone.
 *
 * This is the same refusal the rest of the app already makes: a bridge below
 * 0.15 is withheld rather than reported weakly, a short bucket is reported
 * rather than filled, an unrulable answer stays inconclusive and is never
 * rounded to a verdict. An uncosted row is a gap one query finds. An invented
 * cost is an invisible wrong bill.
 *
 *   SELECT request_metadata->>'cost_basis', count(*), sum(base_cost)
 *   FROM api_usage GROUP BY 1;
 *
 * ── WHAT THAT IMPLIES FOR PROVIDER CHOICE ─────────────────────────────────
 *
 * OpenRouter returns the real figure when the request asks for it. Verified in
 * production 2026-12-09 via /api/offerings/diagnose?cost=1 — a 9-prompt,
 * 4-completion call came back with
 *
 *   usageKeys: [prompt_tokens, completion_tokens, total_tokens, cost, is_byok,
 *               prompt_tokens_details, cost_details, completion_tokens_details]
 *   cost: 0.000029
 *
 * Direct OpenAI returns token counts and no cost. Under the no-estimates rule
 * the fix for a token-billed model that will not tell you what it charged is
 * therefore NOT a rate table — it is to call it through something that will.
 * `usage: { include: true }` in the request body is what makes `cost` appear,
 * and dropping it silently demotes a measured cost to an unmetered one.
 *
 * ── SEND THAT FLAG TO OPENROUTER ONLY. IT BREAKS OPENAI. ──────────────────
 *
 * OpenAI REJECTS the parameter outright:
 *
 *   400 {"error":{"message":"Unrecognized request argument supplied: usage"}}
 *
 * Several routes here pick their endpoint at runtime — `useOpenRouter` is
 * `!!process.env.OPENROUTER_API_KEY` and they fall back to api.openai.com —
 * so a flag added unconditionally to a shared request body takes the fallback
 * path down with a 400. That is not hypothetical: adding it unconditionally
 * broke /api/library-chat in production on 2026-12-09, and typecheck, lint and
 * the billing check all passed, because it is an API contract rather than
 * anything visible in the source. It was caught by calling the deployed route
 * for real.
 *
 * Always spread it conditionally:
 *
 *   ...(useOpenRouter ? { usage: { include: true } } : {}),
 *
 * tests/billing-no-estimates.mjs now fails on an unconditional flag in any
 * file that also names api.openai.com, so this cannot be reintroduced quietly.
 *
 * Genuinely per-unit providers — Mathpix bills per page, Jina per search — have
 * no cost in the response and nothing to derive. Those read an operator-set
 * env var, and record `unmetered` until one is set. See `UNIT_PRICE_VARS`.
 */

export interface ProviderUsage {
  input: number
  output: number
  cacheRead: number
  cacheWrite: number
  reasoning: number
  /** The provider's own figure in USD, when it reports one. Null means it did not. */
  costUsd: number | null
}

/**
 * Token counts out of a provider response, whatever it calls them.
 *
 * Moved here verbatim from app/api/connection/turn/route.ts, which is where it
 * was written and measured. Normalized because the callers should not care:
 * OpenRouter passes Anthropic's cache fields through under their OpenAI-ish
 * names (`prompt_tokens_details.cached_tokens`) while Anthropic's own shape uses
 * `cache_read_input_tokens`, and `reasoning_tokens` appears in a third place
 * again. Every field is read defensively and defaults to zero, because a missing
 * count is a fact about the provider and not an error — and because a thrown
 * exception in a bookkeeping path would be the worst possible trade.
 *
 * A zero `cacheRead` across repeated turns of one game is the signal that
 * something is invalidating the prefix. That is the measurement this exists for.
 */
export function providerUsage(data: any): ProviderUsage {
  const u = data?.usage ?? {}
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
  return {
    /**
     * NOTE the semantics differ by provider and the number is not comparable
     * across them. OpenRouter's `prompt_tokens` is the *total* prompt including
     * whatever was served from cache; Anthropic's `input_tokens` is the uncached
     * remainder, with the cached part reported only in its own field. So on a
     * cached OpenRouter turn `input` ≈ `input` on an uncached one, and the saving
     * shows up in `cacheRead` rather than as a smaller `input`. Read the two
     * together, never `input` alone.
     */
    input: n(u.prompt_tokens ?? u.input_tokens),
    output: n(u.completion_tokens ?? u.output_tokens),
    cacheRead: n(
      u.cache_read_input_tokens ??
      u.prompt_tokens_details?.cached_tokens ??
      u.cached_tokens,
    ),
    /**
     * `prompt_tokens_details.cache_write_tokens` is where OpenRouter actually
     * puts this, which the first version of this function missed — it looked
     * only at the two top-level spellings and so reported a cache write of zero
     * on the very turn that wrote the cache. Found by calling the real API and
     * reading the response rather than by reasoning about field names, which is
     * the only way this class of mistake surfaces: every value was plausible and
     * the wrong one was zero, which is also what "no caching happened" looks
     * like.
     *
     * The production probe on 2026-12-09 confirms both spellings are still where
     * this expects them: `prompt_tokens_details` came back
     * `{cached_tokens, cache_write_tokens, audio_tokens, video_tokens}`.
     */
    cacheWrite: n(
      u.cache_creation_input_tokens ??
      u.prompt_tokens_details?.cache_write_tokens ??
      u.cache_write_tokens,
    ),
    reasoning: n(
      u.completion_tokens_details?.reasoning_tokens ??
      u.reasoning_tokens,
    ),
    /**
     * Only present when the request asked for it. Read as a plain number and
     * never coerced from a string: a `cost` that arrived as `"0.000029"` would
     * multiply into nonsense downstream, and null is the honest reading.
     */
    costUsd: typeof u.cost === 'number' && Number.isFinite(u.cost) ? u.cost : null,
  }
}

/**
 * `provider` — the upstream told us. `operator` — a price somebody set from a
 * real invoice. `unmetered` — NOTHING WAS BILLED, and the row exists to make
 * that visible.
 */
/**
 * `provider` — the upstream returned the figure for this call. `operator` — a
 * unit price configured from an actual invoice. `unmetered` — NOTHING WAS
 * BILLED, and the row exists to make that visible.
 *
 * A `price-list` basis existed here and is gone; see `costFor` for the
 * measurement that removed it. The published per-token price turned out to be
 * exact for the Anthropic models and 2.6x to 5x low for the DeepSeek Flash
 * ones, with nothing in the list to distinguish them — so it was an estimate,
 * and this type now has no member that is one.
 */
export type CostBasis = 'provider' | 'operator' | 'unmetered'

/**
 * Env vars holding operator-set unit prices, in USD per unit.
 *
 * Deliberately env and not source. A price belongs to a billing account rather
 * than to a codebase: it differs per contract, changes without a deploy, and is
 * the operator's fact to state. Unset is a legitimate state and means unmetered
 * — never "use a sensible default", which is just a hardcoded estimate wearing
 * a fallback.
 */
export const UNIT_PRICE_VARS = {
  /** Mathpix PDF OCR, per page. */
  mathpixPage: 'MATHPIX_PAGE_USD',
  /** One picture read by Mathpix. */
  mathpixImage: 'MATHPIX_IMAGE_USD',
  /** One Jina token. Jina sells tokens, and says how many each answer used: see `jinaTokens`. */
  jinaToken: 'JINA_TOKEN_USD',
  /**
   * One Supadata request — a YouTube transcript or a social scrape.
   *
   * Per request rather than per minute of video or per page: that is the unit
   * app/api/fetch-url can count exactly, and it is the only honest one here.
   * The route previously booked a flat 0.01 per call through a raw PostgREST
   * POST straight at the api_usage table, which was both a typed price and a
   * bypass of this module — see the header's shape 2.
   *
   * (Written without the literal URL path on purpose: tests/supabase-schema.mjs
   * greps for it to find raw PostgREST calls missing a profile header, and it
   * does not strip comments, so naming the path here fails that suite from a
   * sentence that calls nothing.)
   */
  supadataRequest: 'SUPADATA_REQUEST_USD',
  /**
   * Speech synthesis, per CHARACTER of input.
   *
   * Per-unit rather than per-token because that is how the upstream bills it,
   * and the response is audio — there is no usage block to read and the model
   * list carries no tts entry (checked). The character count is a fact this
   * code knows exactly, so it is recorded either way and a price set later can
   * be applied to rows already booked at zero.
   */
  ttsCharacter: 'TTS_CHARACTER_USD',
  /** One book our own server converts. No price: it is here to be counted, see checkConvertQuota. */
  conversion: 'CONVERSION_USD',
} as const

/** What Jina says an answer used. Null when it did not say. */
export function jinaTokens(res: { headers?: { get(name: string): string | null } }): number | null {
  const n = Number(res.headers?.get('x-usage-tokens') ?? NaN)
  return Number.isFinite(n) && n >= 0 ? n : null
}

export type UnitPriceKey = keyof typeof UNIT_PRICE_VARS

/** An operator-set unit price, or null when none is configured. */
export function unitPrice(key: UnitPriceKey): number | null {
  const raw = process.env[UNIT_PRICE_VARS[key]]
  if (raw === undefined || raw === null || raw === '') return null
  const n = Number(raw)
  // A malformed value reads as absent rather than as zero. `Number('')` is 0 and
  // `Number('abc')` is NaN, and billing everyone zero because a var holds a typo
  // is the kind of silent failure this module is organised against.
  return Number.isFinite(n) && n >= 0 ? n : null
}

/**
 * What to bill for one token-billed call, and on what authority.
 *
 * TWO OUTCOMES. The provider's figure, or nothing.
 *
 * ── THE PRICE-LIST BRANCH WAS REMOVED, AND WHY IT HAD TO BE ───────────────
 *
 * There was a third branch here that multiplied real token counts by the
 * vendor's published per-token price, fetched at runtime from
 * `GET /api/v1/models`. The argument for it was that a fetched price is a
 * measurement rather than an estimate. Measurement killed it.
 *
 * Probed in production 2026-12-09, the same tiny completion against several
 * models, at two prompt sizes so a per-request floor could be told from a rate:
 *
 *   anthropic/claude-haiku-4.5   9 in,  4 out   reported 0.000029
 *     list: 9*1e-6 + 4*5e-6   =  0.000029      EXACT MATCH
 *   anthropic/claude-sonnet-5    9 in,  5 out   reported 0.000068
 *     list: 9*2e-6 + 5*1e-5   =  0.000068      EXACT MATCH
 *   deepseek/deepseek-v4.1-flash-1017
 *     32 in, 5 out -> 0.000004606 | 634 in, 5 out -> 0.0000362
 *     solving the two:  prompt 5.25e-8 (list 2.0e-8, 2.62x)
 *                       completion 5.85e-7 (list 2.0e-7, 2.93x)
 *   ~deepseek/deepseek-flash-latest (same two sizes)
 *                       prompt 1.02e-7 — 5.1x list, 1.95x the dated id
 *
 * So the published price is EXACT for the Anthropic models and 2.6x to 5x low
 * for the DeepSeek Flash ones, and nothing in the list says which kind you are
 * looking at. The reason is visible in the response: `cost_details` carries
 * `upstream_inference_cost`, and for the DeepSeek calls it equals the whole
 * charge — the bill is the upstream provider's actual inference cost passed
 * through, not OpenRouter's advertised rate for the model. It also varies
 * between identical calls, consistent with routing across upstreams.
 *
 * A source that is exactly right for some models and 5x low for others, with no
 * way to tell them apart, is an estimate. It is the exact thing this module
 * exists to refuse, and keeping it would have silently under-billed every
 * DeepSeek call that failed to report a cost. `lib/openrouterPricing.ts` stays
 * for reporting — "what would this have cost at list" is a fair question — and
 * its header now says it must not reach a bill.
 */
export async function costFor(
  usage: ProviderUsage,
  _modelId?: string | null,
): Promise<{ usd: number; basis: CostBasis }> {
  if (usage.costUsd !== null) return { usd: usage.costUsd, basis: 'provider' }
  return { usd: 0, basis: 'unmetered' }
}

/**
 * Record one model call against a user's billing. The single path.
 *
 * Fire-and-forget by the same reasoning `logUsage` gives: a user's request must
 * not wait on bookkeeping and a logging failure must not fail work that
 * succeeded. Pass the parsed response body, not the usage block — extracting it
 * is this module's job, and a caller that does it itself is how the four
 * divergent shapes happened.
 *
 * `userId` nullable because some call sites genuinely have no user: the diagnose
 * probes, and anything running before auth resolves. A null drops the row rather
 * than inventing an owner — an unattributed cost is the platform's, and
 * attributing it to a guess would be worse than not recording it.
 *
 * Returns the basis so a caller that wants to warn can. An `unmetered` return
 * from a model call means the request forgot `usage: { include: true }`, or the
 * provider does not report cost and the call should be routed through one that
 * does.
 */
export async function logProviderCall(
  userId: string | null,
  data: any,
  meta: { model: string; endpoint: string; provider?: string },
): Promise<{ usd: number; basis: CostBasis }> {
  const usage = providerUsage(data)
  // `data.model` rather than `meta.model`: the response carries the canonical
  // id and the request may have used an alias. See costFor.
  const { usd, basis } = await costFor(usage, data?.model ?? meta.model)
  if (userId) {
    // A "latest" name says nothing later about which model answered, so the row gets the real one.
    const model = meta.model.startsWith('~') && typeof data?.model === 'string' ? data.model : meta.model
    await logUsage(userId, usd, { ...meta, model }, {
      input: usage.input,
      output: usage.output,
      cacheRead: usage.cacheRead,
      cacheWrite: usage.cacheWrite,
      reasoning: usage.reasoning,
      costBasis: basis,
    })
  }
  return { usd, basis }
}

/**
 * Record a call to a provider that bills per unit rather than per token —
 * Mathpix pages, a Jina search or read.
 *
 * Separate from `logProviderCall` because there is no response body to read a
 * cost out of. The UNIT COUNT is always recorded even when no price is
 * configured, which is the point: the quantity is a fact this code knows
 * exactly, and keeping it means a later price can be applied retroactively over
 * rows that were booked at zero.
 */
export async function logUnitCall(
  userId: string | null,
  key: UnitPriceKey,
  units: number,
  meta: { model: string; endpoint: string; provider?: string },
  /**
   * Optional idempotency key, passed straight through to `logUsage` — see
   * its `ref` doc. Supply one from ANY caller that can observe the same
   * completed unit of work twice: a polled status endpoint, a webhook with
   * at-least-once delivery, a retried job. Without it a repeat observation
   * is a repeat charge.
   *
   * Per-unit calls need this more than token calls do. A model call is
   * billed by whoever made it, once, at the moment it returns; a per-unit
   * call is billed by whoever NOTICES it finished, which is a different
   * thing and can happen any number of times.
   */
  ref?: string,
): Promise<{ usd: number; basis: CostBasis }> {
  const price = unitPrice(key)
  const usd = price === null ? 0 : units * price
  const basis: CostBasis = price === null ? 'unmetered' : 'operator'
  if (userId) {
    await logUsage(userId, usd, meta, { costBasis: basis, units, ref })
  }
  return { usd, basis }
}
