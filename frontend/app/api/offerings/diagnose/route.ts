import { NextRequest, NextResponse } from 'next/server'
import { searchOfferings } from '@/lib/offerings'

/**
 * Probe each catalogue from inside the Worker and report exactly what it answers.
 *
 * This exists because a catalogue can be perfectly healthy from a laptop and
 * refuse the Cloudflare edge, and the difference is not guessable. It has already
 * paid for itself twice:
 *
 *  - iTunes answers 429 here with `Rate limit has been exceeded for:
 *    itunes-apple-com|general|<ipv6>` — Apple keys its limit on the requesting IP,
 *    and that IP is a shared Cloudflare egress address we do not control. No
 *    header changes it.
 *  - AIC answers 403 to a request with *no* User-Agent and 200 with any. A laptop
 *    probe cannot see this because curl sends a UA of its own, which is how the
 *    header briefly got removed as useless.
 *
 * Gated on a key so it is not an open proxy onto rate-limited upstreams. Returns
 * statuses, timings and a short body prefix — no secrets.
 *
 *   curl "https://aireadalong.com/api/offerings/diagnose?key=$KEY&repeat=3"
 */

interface Probe { provider: string; url: string }

const PROBES: Probe[] = [
  {
    // Kept as the cautionary case: 429 to everything, keyed on a shared Cloudflare
    // egress IP. See lib/offerings/music.ts.
    provider: 'iTunes',
    url: 'https://itunes.apple.com/search?term=rain&media=music&entity=song&limit=25',
  },
  {
    provider: 'Deezer',
    url: 'https://api.deezer.com/search?q=rain&limit=25',
  },
  {
    provider: 'CMA-api',
    url: 'https://openaccess-api.clevelandart.org/api/artworks/?q=rain&limit=24&has_image=1'
      + '&fields=id,title,creators,creation_date,images,url,type,technique,culture',
  },
  {
    // THE probe that should have been run before adopting an image provider. An API
    // being reachable says nothing about whether its images can be displayed.
    provider: 'CMA-image',
    url: 'https://openaccess-cdn.clevelandart.org/1969.52/1969.52_web.jpg',
  },
  {
    // The previous artwork provider, kept to document why it was dropped: the API
    // needs a UA and the image host challenges everyone, including real browsers
    // hotlinking an <img>, which showed up as empty frames in a game.
    provider: 'AIC-api',
    url: 'https://api.artic.edu/api/v1/artworks/search?q=rain&limit=10&fields=id,title,image_id',
  },
  {
    provider: 'AIC-image',
    url: 'https://www.artic.edu/iiif/2/f8fd76e9-c396-5678-36ed-6a348c904d27/full/200,/0/default.jpg',
  },
  {
    // The breadth lane's query, filter and all, because the filter is the part
    // that can break: `incategory:A|B` returns zero pages with no error, so a
    // malformed category silently empties the medium rather than failing.
    provider: 'Commons-api',
    url: 'https://commons.wikimedia.org/w/api.php?action=query&generator=search'
      + '&gsrsearch=' + encodeURIComponent('filetype:bitmap rain incategory:"PD-Art (PD-old-100-expired)"')
      + '&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=1024'
      + '&format=json&formatversion=2',
  },
  {
    /*
     * The image host, which is the probe this file exists for.
     *
     * Wikimedia answers 403 to a request with NO User-Agent — "Please set a
     * user-agent and respect our robot policy" — and 200 to any UA at all. Read
     * carelessly that looks like the Art Institute failure two entries up, and
     * it is the opposite: AIC refused everything without a Cloudflare clearance
     * cookie, browsers included, so hotlinked frames came up blank. A browser
     * always sends a UA, so these load. The `no-ua` row below is EXPECTED to be
     * 403 and that is not a fault.
     */
    provider: 'Commons-image',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/VanGogh-starry_night.jpg/1280px-VanGogh-starry_night.jpg',
  },
]

const UA_VARIANTS: { label: string; headers: Record<string, string> }[] = [
  { label: 'no-ua', headers: {} },
  { label: 'app-ua', headers: { 'User-Agent': 'AIReadAlong/1.0 aireadalong.com' } },
]

export async function GET(req: NextRequest) {
  const key = process.env.OFFERINGS_DIAGNOSE_KEY
  if (!key) return NextResponse.json({ error: 'Diagnostics are not enabled here.' }, { status: 404 })
  if (req.nextUrl.searchParams.get('key') !== key) {
    return NextResponse.json({ error: 'Not authorised' }, { status: 401 })
  }

  // Apple's limit is keyed on a shared egress IP, so it is a moving target. One
  // sample cannot tell a permanent block from an unlucky second.
  const repeat = Math.min(Math.max(Number(req.nextUrl.searchParams.get('repeat')) || 1, 1), 5)
  const only = req.nextUrl.searchParams.get('provider')
  const probes = only ? PROBES.filter(p => p.provider === only) : PROBES

  const results: any[] = []

  for (let attempt = 1; attempt <= repeat; attempt++) {
    for (const probe of probes) {
      for (const variant of UA_VARIANTS) {
        const started = Date.now()
        const row: any = { provider: probe.provider, variant: variant.label, attempt }
        try {
          const res = await fetch(probe.url, { headers: { Accept: '*/*', ...variant.headers } })
          const body = await res.text()
          row.status = res.status
          row.ms = Date.now() - started
          row.contentType = res.headers.get('content-type')
          row.bytes = body.length
          // Enough to tell a WAF interstitial from real data, not enough to be a proxy.
          row.bodyPrefix = body.slice(0, 140).replace(/\s+/g, ' ')
          // For the music candidates, the only question that matters is whether a
          // playable preview came back. Answer it here rather than by eye.
          if (res.ok && ['iTunes', 'Deezer'].includes(probe.provider)) {
            row.previewCount = (body.match(/"(previewUrl|preview|audio)"\s*:\s*"http/g) ?? []).length
          }
        } catch (e: any) {
          row.status = null
          row.ms = Date.now() - started
          row.threw = String(e?.message ?? e).slice(0, 200)
        }
        results.push(row)
      }
    }
  }

  // ── Live path ────────────────────────────────────────────────────────────
  // `?live=1` exercises the real resolver rather than a hand-written URL, so a
  // green raw probe and a broken provider module cannot be confused for each
  // other. Only the media that need no user: `passage` reads a private library.
  if (req.nextUrl.searchParams.get('live') === '1') {
    // 'artwork' now fans out to both Cleveland and Commons, so a green raw
    // probe on each says less than it used to — only this exercises the merge.
    for (const medium of ['music', 'artwork'] as const) {
      const started = Date.now()
      try {
        const offerings = await searchOfferings(medium, 'rain', {}, 5)
        results.push({
          provider: `live:${medium}`,
          variant: 'searchOfferings',
          attempt: 1,
          status: 200,
          ms: Date.now() - started,
          count: offerings.length,
          first: offerings[0]
            ? `${offerings[0].id} | ${offerings[0].title} | ${offerings[0].attribution ?? '-'} | ${offerings[0].perceptible.kind}`
            : null,
        })
      } catch (e: any) {
        results.push({
          provider: `live:${medium}`,
          variant: 'searchOfferings',
          attempt: 1,
          status: e?.status ?? null,
          ms: Date.now() - started,
          threw: String(e?.message ?? e).slice(0, 200),
          upstream: e?.upstreamStatus ?? null,
        })
      }
    }
  }

  // ── Web search ───────────────────────────────────────────────────────────
  /*
   * `?jina=1` asks whether this app has a usable web search provider.
   *
   * It is here rather than in a route of its own because this file already owns
   * the only honest way to ask: with the production key, from inside the Worker.
   * Neither half is available on a laptop. `JINA_API_KEY` is a sops secret whose
   * age identity is not on the dev host, and `s.jina.ai` answers
   *
   *   401 AuthenticationRequiredError … blocked from performing anonymous
   *   queries due to bad network reputation (AS7018)
   *
   * to an unauthenticated request from a home ISP, so a local probe cannot
   * distinguish "the key is wrong" from "this IP is blocked".
   *
   * The question matters because `r.jina.ai` — already the Jina product this app
   * uses, in app/api/fetch-url/route.ts — is a *reader*: give it a URL, get
   * markdown. `s.jina.ai` is a *search*, and a key that works for one does not
   * necessarily cover the other. Anything that proposes sources for a reading
   * plan needs the search half, and a model recalling URLs from memory instead
   * is the exact failure lib/librarian/surfaces.ts exists to prevent.
   *
   * NOT in PROBES, for two reasons. PROBES runs every entry under both
   * UA_VARIANTS, which would make four search calls per request — and search
   * calls draw on a token balance, unlike the free catalogues above. And a UA
   * variant is meaningless for a request carrying a bearer token.
   *
   * The second query must MISS. A provider that answers a plausible-looking
   * result set to deliberate nonsense is worse than one that is down, because
   * it would feed invented sources into a plan while looking healthy. Checking
   * only the happy path cannot tell those apart.
   */
  if (req.nextUrl.searchParams.get('jina') === '1') {
    const jinaKey = process.env.JINA_API_KEY
    const queries: { label: string; q: string; expect: 'hits' | 'zero' }[] = [
      { label: 'jina-search', q: 'linear algebra for 3d graphics textbook', expect: 'hits' },
      { label: 'jina-search-miss', q: 'zzqx glorbnax treatise on wimbulation 7741', expect: 'zero' },
    ]
    for (const { label, q, expect } of queries) {
      const started = Date.now()
      const row: any = { provider: label, variant: jinaKey ? 'bearer' : 'anonymous', attempt: 1, expect }
      try {
        const res = await fetch(`https://s.jina.ai/?q=${encodeURIComponent(q)}`, {
          headers: {
            Accept: 'application/json',
            ...(jinaKey ? { Authorization: `Bearer ${jinaKey}` } : {}),
          },
        })
        const body = await res.text()
        row.status = res.status
        row.ms = Date.now() - started
        row.bytes = body.length
        row.bodyPrefix = body.slice(0, 140).replace(/\s+/g, ' ')
        try {
          const parsed = JSON.parse(body) as { data?: { title?: string; url?: string }[] }
          row.resultCount = Array.isArray(parsed.data) ? parsed.data.length : null
          row.firstTitle = parsed.data?.[0]?.title?.slice(0, 80) ?? null
          row.firstUrl = parsed.data?.[0]?.url?.slice(0, 120) ?? null
        } catch { row.resultCount = null }
      } catch (e: any) {
        row.status = null
        row.ms = Date.now() - started
        row.threw = String(e?.message ?? e).slice(0, 200)
      }
      results.push(row)
    }
  }

  // ── Does the provider tell us what a call cost? ──────────────────────────
  /*
   * `?cost=1` makes one deliberately tiny OpenRouter completion asking for
   * `usage: { include: true }`, and reports back the usage block's shape.
   *
   * This decides the design of cost accounting, which is why it is worth a
   * probe rather than an assumption. `logUsage` records `base_cost` with a 2×
   * `markup_multiplier`, and `charged_cost` is a GENERATED column over the two —
   * so `base_cost` lands on a real invoice. Today every caller passes a
   * hardcoded guess (0.015 for tts, 0.005 for a connection turn, 0.0002 for
   * chat), and eight paid call sites pass nothing at all.
   *
   * If OpenRouter returns a real `cost` here, every Anthropic-routed call can be
   * billed from the provider's own number and no Anthropic price table has to
   * exist in this repo — which matters because a stale hardcoded rate silently
   * over- or under-charges people and nothing in a test would notice. If it does
   * not, the rate table is unavoidable and needs a human to check its numbers.
   *
   * Reports the usage KEYS as well as the values, because the field name is the
   * thing that gets this wrong: `providerUsage` in the connection turn route
   * already carries a comment about having reported a cache write of zero for
   * exactly this reason — it guessed the spelling instead of reading a response.
   *
   * max_tokens 5 and a two-word prompt, so running this costs a fraction of a
   * cent. Still gated and still opt-in: it is a write against a paid API.
   */
  /*
   * `?models=a,b,c` — the same tiny completion against several model ids, with
   * the cost each reports, so two ids can be COMPARED rather than reasoned about.
   *
   * Added to answer one question. `~deepseek/deepseek-flash-latest` reported a
   * cost 8.86x its own published pricing block on its first real call: 986
   * prompt tokens charged at 0.00018000 where the list computes 0.00002032. The
   * candidate explanations — a per-request minimum, the alias being priced as
   * its own route, or the published block being a placeholder — are
   * distinguishable only by asking the alias and the dated model it points at
   * the SAME question.
   *
   * TWO PROMPT SIZES per model, which is the part that decides it: a fixed
   * per-request floor shows up as a cost that barely moves between them, while
   * a genuine rate difference scales with the token count. One size could not
   * tell those apart, which is why the first measurement could not either.
   *
   *   curl ".../diagnose?key=$KEY&provider=__none__\
   *         &models=~deepseek/deepseek-flash-latest,deepseek/deepseek-v4.1-flash-1017"
   */
  const modelsParam = req.nextUrl.searchParams.get('models')
  if (modelsParam) {
    const orKey = process.env.OPENROUTER_API_KEY
    const sizes = [
      { label: 'short', content: 'say ok' },
      { label: 'long', content: `say ok. ${'context padding. '.repeat(200)}` },
    ]
    for (const model of modelsParam.split(',').map(s => s.trim()).filter(Boolean).slice(0, 6)) {
      for (const size of sizes) {
        const started = Date.now()
        const row: any = { provider: `model:${model}`, variant: size.label, attempt: 1 }
        if (!orKey) { row.threw = 'OPENROUTER_API_KEY not set here'; results.push(row); continue }
        try {
          const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: { Authorization: `Bearer ${orKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model,
              max_tokens: 5,
              usage: { include: true },
              /*
               * Sent because the real callers send it, and that is the point of
               * probing rather than reasoning.
               *
               * Every connection route and lib/concepts/narratorCall.ts passes
               * `reasoning: { effort: 'low' }`. Whether a non-Anthropic model
               * ACCEPTS the parameter is exactly the class of question that
               * broke /api/library-chat earlier today: OpenAI answers 400
               * "Unrecognized request argument supplied: usage" to a parameter
               * that is valid for OpenRouter, and nothing in typecheck, lint or
               * the billing check can see it. A probe that omitted this would
               * bless a model that then 400s on every real turn.
               */
              reasoning: { effort: 'low' },
              messages: [{ role: 'user', content: size.content }],
            }),
          })
          const data: any = await res.json().catch(() => null)
          const u = data?.usage ?? {}
          row.status = res.status
          row.ms = Date.now() - started
          // What the response says RAN, which for an alias may differ from what
          // was asked for. That difference is half the question.
          row.modelReported = data?.model ?? null
          row.promptTokens = u.prompt_tokens ?? null
          row.completionTokens = u.completion_tokens ?? null
          row.costReported = typeof u.cost === 'number' ? u.cost : null
          row.costDetails = u.cost_details ?? null
          const tot = (u.prompt_tokens ?? 0) + (u.completion_tokens ?? 0)
          row.usdPerToken = row.costReported !== null && tot > 0
            ? Number((row.costReported / tot).toExponential(4))
            : null
          if (!data?.usage) row.bodyPrefix = JSON.stringify(data ?? '').slice(0, 140)
        } catch (e: any) {
          row.status = null
          row.ms = Date.now() - started
          row.threw = String(e?.message ?? e).slice(0, 200)
        }
        results.push(row)
      }
    }
  }

  if (req.nextUrl.searchParams.get('cost') === '1') {
    const started = Date.now()
    const row: any = { provider: 'openrouter-usage-shape', variant: 'usage.include', attempt: 1 }
    const orKey = process.env.OPENROUTER_API_KEY
    if (!orKey) {
      row.threw = 'OPENROUTER_API_KEY not set here'
    } else {
      try {
        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${orKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: process.env.LIBRARIAN_MODEL || 'anthropic/claude-haiku-4-5',
            max_tokens: 5,
            usage: { include: true },
            messages: [{ role: 'user', content: 'say ok' }],
          }),
        })
        const data: any = await res.json().catch(() => null)
        row.status = res.status
        row.ms = Date.now() - started
        row.model = data?.model ?? null
        const u = data?.usage ?? null
        row.usageKeys = u ? Object.keys(u) : null
        // The whole question, in one field.
        row.costReported = typeof u?.cost === 'number' ? u.cost : null
        row.promptTokens = u?.prompt_tokens ?? null
        row.completionTokens = u?.completion_tokens ?? null
        // Nested details carry the cache and reasoning counts, and their
        // spellings differ by provider — see providerUsage.
        row.promptDetails = u?.prompt_tokens_details ?? null
        row.completionDetails = u?.completion_tokens_details ?? null
        if (!u) row.bodyPrefix = JSON.stringify(data ?? '').slice(0, 140)
      } catch (e: any) {
        row.status = null
        row.ms = Date.now() - started
        row.threw = String(e?.message ?? e).slice(0, 200)
      }
    }
    results.push(row)
  }

  return NextResponse.json({
    // Which colo answered. A refusal is often specific to one, and without this a
    // retry that happens to land elsewhere looks like the bug fixing itself.
    colo: req.headers.get('cf-ray')?.split('-')[1] ?? null,
    results,
  })
}
