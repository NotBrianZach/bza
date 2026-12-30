import { jinaTokens, logUnitCall } from '@/lib/apiCost'

/**
 * The only web search this app has, and what it is not safe to conclude from it.
 *
 * `s.jina.ai`, on the `JINA_API_KEY` that was already in secrets for the
 * `r.jina.ai` reader used by app/api/fetch-url. Nobody had noticed the same key
 * covers search; verified in production 2026-12-09 via
 * /api/offerings/diagnose?jina=1.
 *
 * ── IT NEVER MISSES. THIS IS THE WHOLE DESIGN CONSTRAINT. ─────────────────
 *
 * The same probe asked it a deliberate nonsense query —
 * "zzqx glorbnax treatise on wimbulation 7741" — and got HTTP 200 with TEN
 * results, led by "A Treatise on the Astrolabe" from Wikipedia. It latched onto
 * the one real word and filled the rest.
 *
 * So `results.length > 0` is NOT evidence that anything relevant exists, and
 * this module deliberately does not pretend otherwise: it returns what the
 * provider said and nothing more. Judging relevance is `gate.ts`'s job, and
 * separating the two is the point — a search wrapper that also decided
 * relevance would make "the provider found nothing" and "the gate rejected
 * everything" indistinguishable, and those call for opposite responses.
 *
 * ── IT IS SLOW AND IT COSTS ───────────────────────────────────────────────
 *
 * 23.5s for a first query and 9.9s for a second, measured. Nothing that calls
 * this can be on a path a person is waiting on.
 *
 * Every query is recorded against the caller's billing through `logUnitCall`,
 * which is not optional: a plan makes several searches and they are real spend.
 * Jina bills tokens rather than per call, so there is no cost in the response
 * to read and no vendor price endpoint — `JINA_TOKEN_USD` is the operator-set
 * price, and until it is set the call books `unmetered` with the query COUNT
 * intact so a real figure can be applied later. See lib/apiCost.ts.
 */

export interface SearchResult {
  title: string
  url: string
  /** The provider's snippet, truncated. Context for the gate, not for display. */
  snippet: string
}

export class SearchUnavailable extends Error {}

/** How much of a snippet is worth keeping. Enough to judge, not enough to store a page. */
const SNIPPET_CHARS = 600

/**
 * Jina is slow enough that a stuck query would hold a task open for minutes.
 * Above the 23.5s worst case observed, and below anything a caller would call
 * patience.
 */
const TIMEOUT_MS = 45_000

/**
 * One search. Returns what the provider returned, unjudged.
 *
 * `userId` is required rather than optional, unlike the other billed helpers:
 * there is no legitimate unattributed plan search. A plan belongs to somebody
 * by construction, so a null here would be a bug rather than a case to handle.
 */
export async function search(userId: string, query: string): Promise<SearchResult[]> {
  const key = process.env.JINA_API_KEY
  if (!key) throw new SearchUnavailable('JINA_API_KEY is not set')

  let res: Response
  try {
    res = await fetch(`https://s.jina.ai/?q=${encodeURIComponent(query)}`, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch (e) {
    const why = (e as Error)?.name === 'TimeoutError'
      ? `no response in ${TIMEOUT_MS / 1000}s`
      : String((e as Error)?.message ?? e)
    throw new SearchUnavailable(`jina search unreachable: ${why}`)
  }

  /*
   * Billed before the status is checked, deliberately.
   *
   * A 4xx from a query that reached the provider has still consumed whatever it
   * consumed, and the same argument is made in lib/concepts/narratorCall.ts for
   * billing a failed attempt: a quota that counted only successes is a quota
   * the expensive failure mode is invisible to. The one exception is above — a
   * request that never arrived is not billed, because nothing happened.
   */
  // A search costs 10,000 tokens at least; a refusal says what it cost, if anything.
  await logUnitCall(userId, 'jinaToken', jinaTokens(res) ?? (res.ok ? 10_000 : 0), {
    model: 's.jina.ai',
    endpoint: 'plan-search',
    provider: 'jina',
  })

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new SearchUnavailable(`jina search returned ${res.status} ${body.slice(0, 200)}`)
  }

  const data = await res.json().catch(() => null) as {
    data?: { title?: string; url?: string; description?: string; content?: string }[]
  } | null

  return (data?.data ?? [])
    .map(r => ({
      title: (r.title ?? '').trim(),
      url: (r.url ?? '').trim(),
      // `description` is the snippet; `content` is the whole page, which this
      // endpoint sometimes returns and which would be a megabyte in a prompt.
      snippet: (r.description ?? r.content ?? '').trim().slice(0, SNIPPET_CHARS),
    }))
    // A result with no url cannot be adopted and cannot be cited, so it is not
    // a result. Dropped here rather than filtered by every caller.
    .filter(r => r.title && /^https?:\/\//i.test(r.url))
}
