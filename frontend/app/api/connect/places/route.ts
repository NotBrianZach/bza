import { NextRequest, NextResponse } from 'next/server'
import { askOverpass, clampRadiusKm, knownKinds, placesQuery, toPlaces } from '@/lib/connect/overpass'

/**
 * What is around the meeting point — the FALLBACK path.
 *
 * The browser asks OpenStreetMap itself first; see lib/connect/overpass.ts for
 * why. This route is for the visitor whose network blocks those hosts, and for
 * the day cache, which is shared between visitors.
 *
 * ── THE CATEGORIES ARE A CLOSED SET ───────────────────────────────────────
 *
 * Overpass takes a query language powerful enough to scan a continent. A caller
 * picks categories BY NAME and never supplies a filter, so this route cannot be
 * used to run arbitrary queries under our User-Agent.
 *
 * ── THE TIMEOUT IS SHORT ON PURPOSE ───────────────────────────────────────
 *
 * It was 30 seconds a mirror. By the time this runs the visitor has already
 * waited on the direct attempt, and a mirror that is going to answer usually
 * does so in a second or two.
 */
const UA = 'AIReadAlong/1.0 (group meeting planner; https://aireadalong.com)'
const TIMEOUT_MS = 10_000
const CACHE_S = 60 * 60 * 24 // a day — venues open and close, but not hourly

export async function POST(req: NextRequest) {
  try {
    const { lat, lon, radiusKm, kinds } = await req.json() as {
      lat?: number; lon?: number; radiusKm?: number; kinds?: string[]
    }
    if (typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lon)) {
      return NextResponse.json({ error: 'lat and lon required' }, { status: 400 })
    }

    const chosen = knownKinds(kinds)
    if (!chosen.length) return NextResponse.json({ error: 'pick at least one kind of place' }, { status: 400 })
    const radius = clampRadiusKm(radiusKm)

    /*
     * Rounded to about 100 m for the cache key. Two people planning the same
     * meeting produce midpoints that differ in the sixth decimal place, and an
     * exact key would miss on every one of them.
     */
    const cacheName = `${lat.toFixed(3)},${lon.toFixed(3)},${Math.round(radius * 1000)},${[...chosen].sort().join('+')}`
    const cache = typeof caches !== 'undefined' ? await caches.open('places').catch(() => null) : null
    const cacheKey = new Request(`${new URL(req.url).origin}/__places/${encodeURIComponent(cacheName)}`)
    if (cache) {
      const hit = await cache.match(cacheKey).catch(() => null)
      if (hit) {
        try { return NextResponse.json(await hit.json()) } catch { /* corrupt entry is a miss */ }
      }
    }

    const elements = await askOverpass(placesQuery(lat, lon, radius, chosen), {
      timeoutMs: TIMEOUT_MS, headers: { 'User-Agent': UA },
    })
    if (!elements) {
      return NextResponse.json(
        { error: 'Every map server we use is busy right now. Try again in a minute.' },
        { status: 502 },
      )
    }

    const payload = { places: toPlaces(elements), radiusKm: radius }
    if (cache && payload.places.length) {
      await cache.put(cacheKey, new Response(JSON.stringify(payload), {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': `max-age=${CACHE_S}` },
      })).catch(() => {})
    }
    return NextResponse.json(payload)
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Place search failed' }, { status: 500 })
  }
}
