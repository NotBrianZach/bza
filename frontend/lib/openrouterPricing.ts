/**
 * OpenRouter's published price list, fetched rather than hardcoded.
 *
 * NOT FOR BILLING, and `costFor` no longer calls it.
 *
 * Measured in production 2026-12-09: the published price is EXACT for the
 * Anthropic models — claude-haiku-4.5 at 9 prompt and 4 completion tokens
 * reported 0.000029 against a list computation of 0.000029 — and 2.6x to 5x LOW
 * for the DeepSeek Flash ones. The reason is in the response:
 * `cost_details.upstream_inference_cost` equals the whole charge on the DeepSeek
 * calls, so the bill is the upstream provider's actual inference cost passed
 * through rather than OpenRouter's advertised rate for the model.
 *
 * Nothing in the list says which kind a model is, so applying it to a bill is
 * an estimate — exactly what lib/apiCost.ts exists to refuse, which is why the
 * `price-list` basis was removed there.
 *
 * Kept because "what would this have cost at list" is a fair question for
 * reporting and capacity work; scripts/reprice-audit.sql is the shape of answer
 * it is for. Anything that reaches `base_cost` must come from the provider or
 * from an operator-set price.
 *
 * ── WHY THIS EXISTS ───────────────────────────────────────────────────────
 *
 * lib/apiCost.ts bills from the provider's own per-call `cost` where it can.
 * That covers the normal path and leaves two holes:
 *
 *  1. A request that forgot `usage: { include: true }` — recoverable, but only
 *     if something else can price the tokens.
 *  2. Any response that carries counts and no cost.
 *
 * Before this, both booked `unmetered` and charged nothing, which is honest but
 * lossy. The alternative had been a rate table in source, which this codebase
 * refuses: a literal is a claim about somebody else's price list that nothing
 * can check and that goes stale into a wrong invoice.
 *
 * It turns out there is a third option, and it is strictly better than both.
 * `GET https://openrouter.ai/api/v1/models` returns a `pricing` block per model
 * — USD PER TOKEN, as strings — and it needs NO API KEY. Verified 2026-12-09:
 * 200, ~940 KB, with entries like
 *
 *   "pricing": { "prompt": "0.0000015", "completion": "0.0000075",
 *                "image_output": "0.00003", "web_search": "0.014" }
 *   "pricing": { "prompt": "0.000000024", "completion": "0.000000144",
 *                "input_cache_read": "0.0000000012" }
 *
 * So a price can be LOOKED UP from the vendor at runtime. That is not an
 * estimate; it is the same number the invoice is computed from, obtained the
 * same way.
 *
 * ── THE ID YOU SEND IS NOT ALWAYS THE ID YOU GET BACK ─────────────────────
 *
 * The one trap here, and it would have produced silent zeroes. This app sends
 * `anthropic/claude-haiku-4-5` with a DASH. OpenRouter accepts that as an alias
 * and the production probe came back reporting
 * `model: "anthropic/claude-haiku-4.5"` with a DOT — and the models list
 * contains only the dotted form. A lookup keyed on the string we SENT therefore
 * misses, scores a miss as "no price", and books a perfectly priceable call as
 * unmetered.
 *
 * So `priceFor` must be given the model id from the RESPONSE BODY, never the
 * one from the request. Callers get this right by passing `data.model`.
 * `lookupMisses` exists so a systematic miss is observable rather than quiet.
 *
 * ── A THIRD SOURCE, NOT USED HERE ─────────────────────────────────────────
 *
 * `GET /api/v1/generation?id=<id>` answers with the authoritative cost of one
 * specific completion after the fact — it returns 400 rather than 404 for a
 * bogus id, so the endpoint is real. It is the best number available, and it is
 * deliberately not used: it needs a second round trip per call, and the id has
 * to be kept and reconciled later. Worth it for an audit job that re-prices a
 * day of `unmetered` rows; not worth it on a user's critical path.
 */

export interface ModelPrice {
  /** USD per prompt token. */
  prompt: number
  /** USD per completion token. */
  completion: number
  /** USD per cached prompt token read, when the model reports one. */
  cacheRead: number | null
}

/**
 * Fetched once per isolate and held. The list is ~940 KB of JSON and prices
 * move on vendor announcements rather than minute to minute, so a long TTL is
 * right; a Worker isolate rarely outlives it anyway.
 */
const TTL_MS = 6 * 60 * 60 * 1000
let cache: { at: number; prices: Map<string, ModelPrice> } | null = null
let inFlight: Promise<Map<string, ModelPrice>> | null = null

/** Model ids a lookup was attempted for and missed. Diagnostic only. */
export const lookupMisses = new Set<string>()

function parsePrice(raw: unknown): number | null {
  // The vendor sends these as STRINGS ("0.0000015"). Number() on a non-numeric
  // yields NaN and on '' yields 0 — the second is the dangerous one, so both are
  // rejected rather than allowed through as a free call.
  if (typeof raw !== 'string' && typeof raw !== 'number') return null
  const n = Number(raw)
  return Number.isFinite(n) && n >= 0 ? n : null
}

async function fetchPrices(): Promise<Map<string, ModelPrice>> {
  const prices = new Map<string, ModelPrice>()
  const res = await fetch('https://openrouter.ai/api/v1/models', {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`openrouter models returned ${res.status}`)
  const body = await res.json() as { data?: { id?: string; pricing?: Record<string, unknown> }[] }
  for (const m of body.data ?? []) {
    if (!m?.id || !m.pricing) continue
    const prompt = parsePrice(m.pricing.prompt)
    const completion = parsePrice(m.pricing.completion)
    // A model with no usable prompt price is not recorded at all, so a lookup
    // misses it and the call books unmetered. Recording a partial price would
    // undercharge silently, which is the failure this whole area avoids.
    if (prompt === null || completion === null) continue
    prices.set(m.id, {
      prompt,
      completion,
      cacheRead: parsePrice(m.pricing.input_cache_read),
    })
  }
  return prices
}

/**
 * The price list, cached. Resolves to an empty map if the vendor cannot be
 * reached — a missing price must degrade to `unmetered`, never to a guess.
 *
 * Concurrent callers share one request. Without that, a burst of turns on a
 * cold isolate would each pull 940 KB.
 */
export async function priceList(): Promise<Map<string, ModelPrice>> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.prices
  if (inFlight) return inFlight
  inFlight = fetchPrices()
    .then(prices => {
      cache = { at: Date.now(), prices }
      return prices
    })
    .catch(e => {
      console.warn(`[pricing] could not load the OpenRouter price list: ${e?.message ?? e}`)
      // Not cached as empty: a transient failure should not pin every call to
      // unmetered for the next six hours.
      return new Map<string, ModelPrice>()
    })
    .finally(() => { inFlight = null })
  return inFlight
}

/**
 * The published price for one model, or null.
 *
 * PASS THE ID FROM THE RESPONSE BODY (`data.model`), not the one you sent — see
 * the header on `claude-haiku-4-5` versus `claude-haiku-4.5`.
 */
export async function priceFor(modelId: string | null | undefined): Promise<ModelPrice | null> {
  if (!modelId) return null
  const prices = await priceList()
  const hit = prices.get(modelId)
  if (hit) return hit
  if (prices.size > 0) lookupMisses.add(modelId)
  return null
}
