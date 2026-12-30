import { NextResponse } from 'next/server'

/**
 * GET /api/models — the OpenRouter models this deployment can actually call.
 *
 * Exists so a client can offer a model picker without the key. The catalogue
 * itself is public, but fetching it unauthenticated is WRONG here, which is the
 * one non-obvious thing about this route.
 *
 * ── Why the key matters for a *read* ──────────────────────────────────────
 *
 * `GET /api/v1/models` answers differently depending on authentication, and the
 * authenticated answer is the SMALLER one. Measured 2026-12-12:
 *
 *     keyless                466 models
 *     with OPENROUTER_API_KEY  434 models   (a strict subset)
 *
 * The 32 extras are models this account cannot call — every `:batch` variant,
 * plus `anthropic/claude-mythos-5*`, `openai/gpt-5.2-chat`,
 * `openai/gpt-5.6-cyber`, `meta/muse-spark-*-contributor`,
 * `openrouter/bodybuilder`, `sakana/sakana-namazu`, `~unbiased/pareto-latest`.
 * A picker built from the keyless list offers ids that 404 at send time, and
 * the 404 surfaces to the reader rather than here, because `/api/chat` passes
 * whatever arrives straight through with no allowlist.
 *
 * So the key is not here to authorise the read. It is here to make the answer
 * mean "callable".
 *
 * ── What it does NOT prove ────────────────────────────────────────────────
 *
 * Membership is not a liveness test in either direction, and
 * `scripts/check-models.mjs` has the long version of why: the catalogue omits
 * image models that work, and it lists canonical ids while the API also accepts
 * aliases — we send `anthropic/claude-haiku-4-5` and the catalogue says
 * `anthropic/claude-haiku-4.5`. Both are served. That is why nothing here or
 * downstream rejects an id for being absent from this list; the client renders
 * an unknown selection as itself (see ModelPicker) instead of dropping it.
 */

/** The subset of OpenRouter's payload this route reads. */
interface OpenRouterModel {
  id: string
  name?: string
  context_length?: number
  architecture?: { output_modalities?: string[] }
  pricing?: { prompt?: string; completion?: string }
  endpoints?: string[]
  expiration_date?: string | null
  alias_target?: { name?: string; slug?: string } | null
}

/** What the client gets. Kept small: the raw payload is ~860KB for 434 models. */
export interface ChatModelOption {
  id: string
  /** OpenRouter's display name, e.g. "Anthropic: Claude Haiku 4.5". */
  name: string
  /** The slug prefix, for grouping. `anthropic` out of `anthropic/claude-…`. */
  provider: string
  contextLength: number
  /**
   * USD per *million* tokens, or null where OpenRouter reports `-1`.
   *
   * `-1` means the rate is not fixed (7 models carried it on 2026-12-12) and it
   * is a string in the source, so a client that renders `pricing.prompt`
   * verbatim prints a negative price. Converted and nulled here rather than
   * there so every consumer gets it right once.
   */
  promptPrice: number | null
  completionPrice: number | null
  /** Both rates zero — the `:free` tier and anything else priced at nothing. */
  free: boolean
  /**
   * A routing alias: the LEADING TILDE in `~deepseek/deepseek-flash-latest` is
   * how OpenRouter marks one, and 25 of the 368 callable models are aliases.
   *
   * Flagged rather than hidden, and deliberately NOT sorted to the front, for
   * the two reasons `lib/models.ts` measured: the model underneath an alias can
   * change with no deploy and no signal, and the alias was billed about 1.95x
   * the dated id it resolved to on the one family that was probed. Picking one
   * is a legitimate choice — it is how you follow a family forward — but it is
   * a choice, so the client says so.
   */
  alias: boolean
  /** The model an alias means today, e.g. "Claude Haiku 5.5". */
  now?: string
  /** That model's own id. */
  nowId?: string
}

const CATALOGUE_URL = 'https://openrouter.ai/api/v1/models'

/**
 * An hour, in a module-level cache rather than `next: { revalidate }`.
 *
 * The list moves on provider timescales — days — so an hour is already
 * conservative, and the point is to keep a picker that mounts on every visit to
 * the upload modal from making a 466-entry upstream fetch each time. A cold
 * isolate just refetches; there is nothing to invalidate.
 */
const TTL_MS = 60 * 60 * 1000
let cache: { at: number; models: ChatModelOption[] } | null = null

/**
 * `-1` → null, "0.000001" → 1 (per million).
 *
 * Rounded to four places because the multiply is lossy — `1e-7 * 1e6` is
 * 0.09999999999999999, and that is what a client would otherwise be handed to
 * format. Four places is below the cheapest real rate in the catalogue (0.007
 * per million on 2026-12-12) by enough to lose nothing.
 */
function perMillion(raw: string | undefined): number | null {
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 0) return null
  return Math.round(n * 1_000_000 * 10_000) / 10_000
}

function usable(m: OpenRouterModel): boolean {
  /* Text out, over the chat-completions endpoint — what /api/chat calls. */
  if (!(m.architecture?.output_modalities ?? []).includes('text')) return false
  if (!(m.endpoints ?? []).includes('/api/v1/chat/completions')) return false
  /* `:batch` is not the streaming path. The keyed catalogue already omits
     these, so this is a guard against the fallback below, not dead code. */
  if (m.id.endsWith(':batch')) return false
  /* Announced withdrawals. All 8 dates were in the future on 2026-12-12, so
     this filters nothing today and everything the day one lands. */
  if (m.expiration_date && Date.parse(m.expiration_date) < Date.now()) return false
  return true
}

function shape(m: OpenRouterModel): ChatModelOption {
  const promptPrice = perMillion(m.pricing?.prompt)
  const completionPrice = perMillion(m.pricing?.completion)
  const alias = m.id.startsWith('~')
  return {
    id: m.id,
    name: m.name || m.id,
    /* Tilde stripped, so `~anthropic/claude-haiku-latest` groups with the
       dated Anthropic ids instead of sorting into a provider of its own. */
    provider: m.id.replace(/^~/, '').split('/')[0] || 'other',
    contextLength: m.context_length ?? 0,
    promptPrice,
    completionPrice,
    free: promptPrice === 0 && completionPrice === 0,
    alias,
    ...(alias && m.alias_target?.name ? { now: m.alias_target.name.replace(/^[^:]+: /, ''), nowId: m.alias_target.slug } : {}),
  }
}

export async function GET() {
  if (cache && Date.now() - cache.at < TTL_MS) {
    return NextResponse.json({ models: cache.models, cached: true })
  }

  const apiKey = process.env.OPENROUTER_API_KEY

  let res: Response
  try {
    res = await fetch(CATALOGUE_URL, {
      headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : {},
      cache: 'no-store',
    })
  } catch (err: any) {
    /*
     * Serve a stale list over an error. A picker whose only job is to offer
     * alternatives to a working default should not break the surface it sits
     * on because the catalogue is briefly unreachable.
     */
    if (cache) return NextResponse.json({ models: cache.models, cached: true, stale: true })
    return NextResponse.json({ error: err?.message || 'Could not reach OpenRouter' }, { status: 502 })
  }

  if (!res.ok) {
    if (cache) return NextResponse.json({ models: cache.models, cached: true, stale: true })
    return NextResponse.json({ error: `OpenRouter returned ${res.status}` }, { status: 502 })
  }

  const body = await res.json().catch(() => null) as { data?: OpenRouterModel[] } | null
  const raw = body?.data
  if (!Array.isArray(raw) || raw.length === 0) {
    if (cache) return NextResponse.json({ models: cache.models, cached: true, stale: true })
    return NextResponse.json({ error: 'OpenRouter returned no models' }, { status: 502 })
  }

  const models = raw
    .filter(usable)
    .map(shape)
    /* Provider, then fixed ids before aliases, then name. Alphabetical within
       a provider puts related versions next to each other, which is what
       someone scanning for "the newer Sonnet" is doing.

       The alias tiebreak is not cosmetic: `localeCompare` collates the tilde
       away, so without it `~anthropic/claude-fable-latest` sorted to the very
       top of the whole list — the moving, dearer id presented as the obvious
       first choice. */
    .sort((a, b) =>
      a.provider.localeCompare(b.provider) ||
      Number(a.alias) - Number(b.alias) ||
      a.name.localeCompare(b.name))

  cache = { at: Date.now(), models }
  return NextResponse.json({ models, cached: false })
}
