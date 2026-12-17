import { NextRequest, NextResponse } from 'next/server'

/**
 * Addresses in, coordinates out.
 *
 * ── NOMINATIM, AND THE TERMS THAT COME WITH FREE ──────────────────────────
 *
 * OpenStreetMap's geocoder costs nothing and needs no key, which is why it is
 * here rather than Google or Mapbox — a planning feature should not require
 * another billing relationship before anybody can try it. The price is a usage
 * policy with two hard clauses, and both are honoured here rather than hoped
 * about:
 *
 *   1. **An identifying User-Agent.** A generic one gets the whole deployment
 *      blocked, not throttled, and it is blocked for everybody at once.
 *   2. **At most one request per second, globally.** Not per user. So a group
 *      of six is six requests a second apart, and they are made SERIALLY here
 *      rather than with `Promise.all` — the parallel version is faster, works
 *      in testing, and is the thing that gets the IP banned at scale.
 *
 * ── WHICH IS WHY THE CACHE IS NOT AN OPTIMISATION ─────────────────────────
 *
 * Six seconds of serial lookups is a long time to watch, and the same six
 * people are looked up every time the group replans. Addresses do not move, so
 * a cached answer is as good as a fresh one essentially forever — and every
 * cache hit is a request not spent against a shared public service that is
 * letting us use it for free.
 *
 * `caches` is a Workers global and is absent under `next dev` on Node, so it
 * is feature-tested; without it this degrades to the plain serial behaviour.
 */

const UA = 'AIReadAlong/1.0 (group meeting planner; https://aireadalong.com)'
const NOMINATIM = 'https://nominatim.openstreetmap.org/search'

/** A month. Addresses do not move; the risk of a stale hit is approximately nil. */
const CACHE_S = 60 * 60 * 24 * 30

export interface GeocodeHit {
  query: string
  lat: number
  lon: number
  /** What Nominatim thinks it found, shown so a wrong match is visible. */
  displayName: string
}

export interface GeocodeMiss {
  query: string
  error: string
}

async function lookupOne(query: string): Promise<GeocodeHit | GeocodeMiss> {
  const url = `${NOMINATIM}?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, 'Accept': 'application/json', 'Accept-Language': 'en' },
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) return { query, error: `The address lookup failed (${res.status})` }
  const rows = await res.json() as { lat?: string; lon?: string; display_name?: string }[]
  const first = rows?.[0]
  if (!first?.lat || !first?.lon) {
    return { query, error: 'No such place was found. Try adding a town or a postcode.' }
  }
  return {
    query,
    lat: Number(first.lat),
    lon: Number(first.lon),
    displayName: first.display_name ?? query,
  }
}

export async function POST(req: NextRequest) {
  try {
    const { queries } = await req.json() as { queries?: unknown }
    if (!Array.isArray(queries) || !queries.length) {
      return NextResponse.json({ error: 'queries required' }, { status: 400 })
    }
    /*
     * A cap, and it is said out loud rather than enforced by truncation.
     * Twelve serial lookups is already twelve seconds; beyond that the honest
     * answer is that this is not the tool for the job.
     */
    if (queries.length > 12) {
      return NextResponse.json(
        { error: 'Twelve people at a time — past that, split the group first.' },
        { status: 400 },
      )
    }

    const cache = typeof caches !== 'undefined' ? await caches.open('geocode').catch(() => null) : null
    const origin = new URL(req.url).origin
    const results: (GeocodeHit | GeocodeMiss)[] = []
    let madeRequest = false

    for (const raw of queries) {
      const query = String(raw ?? '').trim()
      if (!query) { results.push({ query, error: 'Empty address' }); continue }

      /*
       * Keyed on this worker's own origin. The Cache API refuses to store a
       * response for a URL outside the zone, so a synthetic key on some
       * invented host silently never persists — every read misses and the
       * cache looks simply broken. Same trap as the feed cache in
       * /api/fetch-url, and the same fix.
       */
      const key = new Request(`${origin}/__geocode/${encodeURIComponent(query.toLowerCase())}`)
      if (cache) {
        const hit = await cache.match(key).catch(() => null)
        if (hit) {
          try { results.push(await hit.json() as GeocodeHit); continue } catch { /* corrupt entry is a miss */ }
        }
      }

      /*
       * The one-per-second clause. Paid BEFORE the request and only when a
       * request is actually going to be made, so a page of cache hits returns
       * at once — and skipped entirely before the first, so a single lookup is
       * not gratuitously slow.
       */
      if (madeRequest) await new Promise(r => setTimeout(r, 1100))
      madeRequest = true

      const result = await lookupOne(query)
      results.push(result)

      // Only successes are cached. A miss is often a typo the reader is about
      // to correct, and caching it would make the corrected spelling look
      // wrong too for a month.
      if (cache && 'lat' in result) {
        await cache.put(key, new Response(JSON.stringify(result), {
          headers: { 'Content-Type': 'application/json', 'Cache-Control': `max-age=${CACHE_S}` },
        })).catch(() => {})
      }
    }

    return NextResponse.json({ results })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Geocoding failed' }, { status: 500 })
  }
}
