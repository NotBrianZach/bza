import { NextRequest, NextResponse } from 'next/server'
// The category table lives in lib/ because a route file may not export one —
// Next validates the export list and the page needs the same labels.
import { PLACE_KINDS, type Place } from '@/lib/connect/places'

/**
 * What is around the meeting point.
 *
 * ── OVERPASS, AND WHY THE CATEGORIES ARE A FIXED LIST ─────────────────────
 *
 * OpenStreetMap again, through the Overpass API: no key, no billing, and the
 * data is the same data the map is drawn from. The query language is powerful
 * enough to be dangerous — it will happily accept something that scans a
 * continent — so the categories below are a CLOSED SET defined here, and the
 * client picks from them by name. A caller cannot pass a raw filter through.
 *
 * That is not only about the upstream. A free-text category reaching a query
 * language is an injection surface, and the fix that scales is not escaping,
 * it is never letting the string through in the first place.
 *
 * ── THE RADIUS IS CAPPED AND THE CAP IS THE POINT ─────────────────────────
 *
 * "Near the midpoint" means walkable-to-driveable, and a 50 km radius over a
 * city returns tens of thousands of nodes, times out, and is useless to a
 * person choosing a cafe. 10 km is the ceiling; past that the right move is a
 * different meeting point, not a wider search.
 */

/**
 * Overpass mirrors, tried in order.
 *
 * ── MEASURED, NOT COPIED OFF A WIKI PAGE ──────────────────────────────────
 *
 * Three requests each to the same query, 2026-12-17:
 *
 *   overpass-api.de       one timeout, then two clean results
 *   overpass.private.coffee  one clean result, two non-JSON
 *   overpass.kumi.systems    three non-JSON
 *
 * Two things fall out of that and both are load-bearing.
 *
 * FIRST: the primary fails about a third of the time, so a single endpoint
 * means a feature that is broken a third of the time. Hence a chain.
 *
 * SECOND, and much nastier: **HTTP 200 DOES NOT MEAN JSON HERE.** Every one of
 * those "non-JSON" responses came back 200 with an XML error document in the
 * body. Code that trusts the status and calls `.json()` throws on a success,
 * and code that catches that throw reports "no places near you". So the
 * acceptance test below is the parsed shape, never the status code.
 *
 * ── overpass.osm.ch IS DELIBERATELY ABSENT ────────────────────────────────
 *
 * It is up, it is fast, it answers 200, and adding it would be a bug. It is a
 * REGIONAL instance holding Switzerland: asked about Zurich it returned five
 * cafés, asked about Oxford it returned zero — with no error, no warning and
 * no way to tell that empty answer from a genuine one. A fallback that
 * silently reports an empty world for everywhere outside one country is worse
 * than having no fallback, because the failure is invisible.
 *
 * If this list is ever extended, the test is not "does it respond" but "does
 * it return results for a point far from its host country".
 */
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]
const UA = 'AIReadAlong/1.0 (group meeting planner; https://aireadalong.com)'

interface OverpassElement {
  id?: number
  type?: string
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

/**
 * Ask the mirrors in turn until one gives a usable answer.
 *
 * "Usable" is a parsed object with an `elements` array — see above for why
 * the status code cannot be the test. A mirror that fails is tried past
 * rather than retried: these are different machines, and the one that just
 * answered with XML is not more likely to answer with JSON a second later.
 */
async function askOverpass(query: string): Promise<OverpassElement[] | null> {
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(30_000),
      })
      // Read as text first: `.json()` on an XML body throws, and that throw is
      // the single most likely thing to happen on this call.
      const text = await res.text()
      const parsed = JSON.parse(text) as { elements?: unknown }
      if (!Array.isArray(parsed.elements)) continue
      return parsed.elements as OverpassElement[]
    } catch {
      // Timeout, refusal, or an XML error document. Next mirror.
    }
  }
  return null
}

const MAX_RADIUS_KM = 10
const CACHE_S = 60 * 60 * 24 // a day — venues open and close, but not hourly

export async function POST(req: NextRequest) {
  try {
    const { lat, lon, radiusKm, kinds } = await req.json() as {
      lat?: number; lon?: number; radiusKm?: number; kinds?: string[]
    }
    if (typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lon)) {
      return NextResponse.json({ error: 'lat and lon required' }, { status: 400 })
    }

    // Unknown names are DROPPED rather than passed through — see the note above.
    const chosen = (Array.isArray(kinds) ? kinds : []).filter(k => k in PLACE_KINDS)
    if (!chosen.length) return NextResponse.json({ error: 'pick at least one kind of place' }, { status: 400 })

    const radius = Math.min(Math.max(Number(radiusKm) || 2, 0.2), MAX_RADIUS_KM)
    const metres = Math.round(radius * 1000)

    /*
     * Rounded to about 100 m for the cache key. Two people planning the same
     * meeting produce midpoints that differ in the sixth decimal place, and an
     * exact key would miss on every one of them — which is to say the cache
     * would never hit at all, for the one request pattern it exists to serve.
     */
    const key3 = (n: number) => n.toFixed(3)
    const cacheName = `${key3(lat)},${key3(lon)},${metres},${chosen.sort().join('+')}`
    const cache = typeof caches !== 'undefined' ? await caches.open('places').catch(() => null) : null
    const cacheKey = new Request(`${new URL(req.url).origin}/__places/${encodeURIComponent(cacheName)}`)
    if (cache) {
      const hit = await cache.match(cacheKey).catch(() => null)
      if (hit) {
        try { return NextResponse.json(await hit.json()) } catch { /* corrupt entry is a miss */ }
      }
    }

    const body = chosen
      .flatMap(k => PLACE_KINDS[k].filters.map(f => `${f}(around:${metres},${lat},${lon});`))
      .join('\n')
    // `out center` so a way (a park) reports a point rather than a polygon the
    // client would have to reduce itself.
    const query = `[out:json][timeout:25];\n(\n${body}\n);\nout center 60;`

    const elements = await askOverpass(query)
    if (!elements) {
      return NextResponse.json(
        { error: 'Every map server we use is busy right now. Try again in a minute.' },
        { status: 502 },
      )
    }

    const kindOf = (tags: Record<string, string>): string => {
      for (const [id, def] of Object.entries(PLACE_KINDS)) {
        for (const f of def.filters) {
          const m = f.match(/\["([^"]+)"="([^"]+)"\]/)
          if (m && tags[m[1]] === m[2]) return id
        }
      }
      return 'other'
    }

    const places: Place[] = elements
      .map(el => {
        const tags = el.tags ?? {}
        const p = el.center ?? { lat: el.lat, lon: el.lon }
        if (typeof p.lat !== 'number' || typeof p.lon !== 'number') return null
        // Unnamed nodes are dropped. "Unnamed cafe" is not something a group
        // can agree to meet at, and OSM has a great many of them.
        const name = tags.name?.trim()
        if (!name) return null
        const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ')
        return {
          id: `${el.type ?? 'node'}/${el.id}`,
          name,
          kind: kindOf(tags),
          lat: p.lat,
          lon: p.lon,
          detail: [street, tags['addr:city']].filter(Boolean).join(', ') || undefined,
          website: tags.website || tags['contact:website'] || undefined,
          openingHours: tags.opening_hours || undefined,
          wheelchair: tags.wheelchair || undefined,
        } as Place
      })
      .filter((p): p is Place => !!p)

    // Deduped by name and rough position: OSM frequently carries a node and a
    // way for the same venue, and offering a group the same pub twice makes
    // the whole list look careless.
    const seen = new Set<string>()
    const unique = places.filter(p => {
      const k = `${p.name.toLowerCase()}@${p.lat.toFixed(3)},${p.lon.toFixed(3)}`
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })

    const payload = { places: unique, radiusKm: radius }
    if (cache && unique.length) {
      await cache.put(cacheKey, new Response(JSON.stringify(payload), {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': `max-age=${CACHE_S}` },
      })).catch(() => {})
    }
    return NextResponse.json(payload)
  } catch (err: any) {
    const timedOut = err?.name === 'TimeoutError' || /timeout/i.test(err?.message ?? '')
    return NextResponse.json(
      { error: timedOut ? 'The map service took too long. Try a smaller radius.' : (err?.message ?? 'Place search failed') },
      { status: timedOut ? 504 : 500 },
    )
  }
}
