import { createClient } from '@supabase/supabase-js'
import { serverData } from './supabaseSchema'

// Built in its own function so the annotation below carries the schema. The
// schema is a type parameter on SupabaseClient, so the plain
// `ReturnType<typeof createClient>` this used to say meant "a public-schema
// client" and would not accept a bza_public one. Same shape as
// lib/music/youtube.ts, which hit this first.
function makeServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { ...serverData },
  )
}

let _supabase: ReturnType<typeof makeServiceClient> | null = null
function getServiceClient() {
  if (!_supabase) _supabase = makeServiceClient()
  return _supabase
}

/** Verify a Supabase access token and return the user ID, or null */
export async function getUserFromToken(authHeader: string | null): Promise<string | null> {
  if (!authHeader) return null
  const token = authHeader.replace(/^Bearer\s+/i, '')
  if (!token) return null
  try {
    const db = getServiceClient()
    const { data: { user } } = await db.auth.getUser(token)
    return user?.id ?? null
  } catch { return null }
}

/** Check if a user can make an API call. Returns null if allowed, error string if blocked. */
export async function checkQuota(userId: string): Promise<string | null> {
  try {
    const db = getServiceClient()
    const { data } = await (db.rpc as any)('get_user_quota', { user_uuid: userId })
    const row = data?.[0] as { tier?: string; spend_this_month?: number; spend_limit?: number } | undefined
    if (!row) return null // no quota row = allow
    // Every plan stops at its limit. Pro used to pass here and be billed instead.
    if (Number(row.spend_this_month ?? 0) >= Number(row.spend_limit ?? 2)) {
      if (row.tier === 'anonymous') return 'You have used the free AI allowance for guests this month. A free account has a larger one.'
      // Nobody is told to upgrade: this month's use counts under Pro too.
      return `You have used this month's AI allowance ($${Number(row.spend_limit ?? 2)}). It starts again on the 1st.`
    }
    return null
  } catch { return null } // fail open
}

/**
 * PDFs a month, by tier. Counted as well as priced: one costs so little at Jina
 * that the spending limit above would let through thousands.
 */
export const PDFS_A_MONTH: Record<string, number> = { anonymous: 5, free: 30 }

/** Null if this account may convert another PDF, or what to tell them. */
export async function checkPdfQuota(userId: string): Promise<string | null> {
  try {
    const db = getServiceClient()
    const { data } = await (db.rpc as any)('get_user_quota', { user_uuid: userId })
    const tier = (data?.[0]?.tier ?? '') as string
    const most = PDFS_A_MONTH[tier]
    if (!most) return null
    const now = new Date()
    const { count } = await (db.from('api_usage') as any)
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId).eq('api_provider', 'jina').eq('endpoint_type', 'document')
      .gte('timestamp', new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString())
    if ((count ?? 0) < most) return null
    return tier === 'anonymous'
      ? `Guests can convert ${most} PDFs a month. A free account can convert ${PDFS_A_MONTH.free}.`
      : `A free account can convert ${most} PDFs a month, and you have used them all. Pro has no monthly number.`
  } catch { return null } // fail open, like checkQuota
}

/** What a reader is charged for each dollar a call cost. */
export const MARKUP = 2.0

/**
 * Log API cost for quota tracking.
 *
 * `tokens` is optional and, when absent, the columns stay at the zeros they have
 * always held. That default is worth naming rather than inheriting: `api_usage`
 * has had `input_tokens` and `output_tokens` columns since it was created and
 * every caller wrote 0 to both, so the table recorded cost estimates and nothing
 * measurable. Any question of the form "is this prompt as expensive as we think",
 * "did prompt caching work", or "is max_tokens tight" was unanswerable from the
 * data we were already storing.
 *
 * Providers do not agree on the field names, so the caller normalizes and this
 * function takes numbers — see `providerUsage` in the connection turn route.
 */
export async function logUsage(
  userId: string,
  baseCost: number,
  meta: { model: string; endpoint: string; provider?: string },
  tokens?: {
    input?: number
    output?: number
    /** Tokens served from a prompt cache. The whole point of measuring. */
    cacheRead?: number
    /** Tokens written to a prompt cache, billed at a premium. */
    cacheWrite?: number
    /** Thinking tokens, where the provider reports them separately. */
    reasoning?: number
    /**
     * On whose authority `baseCost` was arrived at — see lib/apiCost.ts.
     *
     * Recorded because the four values are not equally trustworthy and a bare
     * cost column cannot tell them apart. `provider` is the figure the upstream
     * returned; `rate-table` was computed from real token counts and a
     * hardcoded price; `flat` is per page or per call; `unmetered` means NOTHING
     * WAS BILLED and the row is there to make the gap visible.
     *
     *   SELECT request_metadata->>'cost_basis', count(*), sum(base_cost)
     *   FROM api_usage GROUP BY 1;
     */
    costBasis?: string
    /** Pages or calls, for the per-unit providers. */
    units?: number
    /**
     * IDEMPOTENCY KEY. When set, this call is recorded AT MOST ONCE: a
     * second call carrying the same `ref` is dropped instead of inserting
     * a second charge row.
     *
     * Added for the Mathpix status route, which is POLLED. It bills on
     * observing `status === 'completed'`, and Mathpix keeps a finished job
     * queryable forever, so every repeat GET for the same pdfId booked
     * another full page charge. The happy path hid it — the client returns
     * on the first 'completed' it sees — but a reload mid-conversion, or
     * two in-flight polls racing a slow .mmd fetch, both re-bill.
     *
     * Scoped per user, since the ref is only unique within one caller's
     * work and two users converting the same document should both be
     * charged.
     *
     * NOT race-proof on its own. This is check-then-insert, so two polls
     * landing inside the same window can still both pass the check; it
     * closes the reload/retry case, which is the one that actually happens,
     * and narrows the race to milliseconds. A UNIQUE index on
     * (user_id, (request_metadata->>'ref')) WHERE request_metadata ? 'ref'
     * is what would make it airtight, and that needs a migration against a
     * table this module does not own.
     */
    ref?: string
  },
) {
  try {
    const db = getServiceClient()

    // Idempotency check, before anything is written. Deliberately inside
    // the existing try/catch: this whole function must never fail a user's
    // turn, so a failing lookup falls through to the insert rather than
    // dropping a real charge.
    if (tokens?.ref) {
      const { data: prior } = await (db.from('api_usage') as any)
        .select('id')
        .eq('user_id', userId)
        .eq('request_metadata->>ref', tokens.ref)
        .limit(1)
      if (prior && prior.length > 0) return
    }

    const provider = meta.provider ?? (meta.model.includes('/') ? 'openrouter' : 'openai')
    await (db.from('api_usage') as any).insert({
      user_id: userId,
      api_provider: provider,
      model: meta.model,
      endpoint_type: meta.endpoint,
      request_type: meta.endpoint,
      input_tokens: tokens?.input ?? 0,
      output_tokens: tokens?.output ?? 0,
      base_cost: baseCost,
      markup_multiplier: MARKUP,
      // Into the existing `request_metadata` jsonb rather than new columns: cache
      // and reasoning counts are provider-specific and not every provider reports
      // them, so columns that are null for most rows would be worse than keys
      // that are simply absent. A migration can promote them once there is enough
      // data to know which are worth indexing.
      //
      // The column name matters more than it looks. This whole function is
      // wrapped in `catch {}` so that a logging failure can never fail a user's
      // turn — which means an insert naming a column that does not exist would
      // silently stop recording usage altogether, and the symptom would be an
      // empty table rather than an error. `request_metadata` is the column
      // `api_usage` actually has; `total_tokens` and `charged_cost` are generated
      // and must not be written.
      //
      // `costBasis` is included whenever it is set, which is the one case that
      // must NOT be folded into the truthiness test below: an `unmetered` row
      // has zero cache tokens, zero reasoning tokens and zero cost by
      // definition, so the old condition would have dropped the metadata from
      // exactly the rows whose metadata is the point.
      //
      // `ref` joins `costBasis` in the gate for the same reason it gave: a
      // row whose only metadata is its idempotency key has no cache tokens,
      // no reasoning tokens and no cost, so leaving `ref` out of the
      // condition would drop the key from exactly the rows the key exists
      // to deduplicate — and the lookup above would then never find them.
      ...(tokens && (tokens.cacheRead || tokens.cacheWrite || tokens.reasoning || tokens.costBasis || tokens.ref)
        ? {
            request_metadata: {
              cache_read_tokens: tokens.cacheRead ?? 0,
              cache_write_tokens: tokens.cacheWrite ?? 0,
              reasoning_tokens: tokens.reasoning ?? 0,
              ...(tokens.costBasis ? { cost_basis: tokens.costBasis } : {}),
              ...(tokens.units !== undefined ? { units: tokens.units } : {}),
              ...(tokens.ref ? { ref: tokens.ref } : {}),
            },
          }
        : {}),
    })
  } catch {}
}
