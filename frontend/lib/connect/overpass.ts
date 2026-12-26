/**
 * Asking OpenStreetMap what is around a point — from the browser or the server.
 *
 * ── WHY THIS IS SHARED ────────────────────────────────────────────────────
 *
 * It was all inside app/api/connect/places/route.ts, and in production that
 * route failed four times in five. The Overpass mirrors refuse or stall
 * requests from Cloudflare's shared egress addresses, while the same query
 * from an ordinary connection comes back in under a second. Local development
 * could not show it, because a laptop IS an ordinary connection.
 *
 * So the visitor's browser asks first and the route is the fallback. Both need
 * the same query and the same reading of the answer, which is what lives here.
 * All three mirrors send `Access-Control-Allow-Origin: *`, and a form-encoded
 * POST needs no preflight.
 *
 * ── HTTP 200 DOES NOT MEAN AN ANSWER ──────────────────────────────────────
 *
 * Two different failures arrive as a 200. One is an XML error page, which is
 * why the body is parsed rather than the status trusted. The other is valid
 * JSON with an empty `elements` and a `remark` saying the query timed out —
 * reading that as "no cafés near you" is a confident wrong answer.
 *
 * ── overpass.osm.ch IS DELIBERATELY ABSENT ────────────────────────────────
 *
 * It is up, fast, and holds only Switzerland: asked about Oxford it returns
 * zero results with no error. The test for adding a mirror is not "does it
 * respond" but "does it return results far from its host country".
 */

import { PLACE_KINDS, PLACE_KIND_IDS, type Place } from './places'

export const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]

/** Past this the right move is a different meeting point, not a wider search. */
export const MAX_RADIUS_KM = 10

export interface OverpassElement {
  id?: number
  type?: string
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

/** Only names in the table. Never `in`, which also accepts "toString". */
export function knownKinds(kinds: unknown): string[] {
  return PLACE_KIND_IDS.filter(id => Array.isArray(kinds) && kinds.includes(id))
}

export function clampRadiusKm(radiusKm: unknown): number {
  return Math.min(Math.max(Number(radiusKm) || 2, 0.2), MAX_RADIUS_KM)
}

/** `kinds` must already be through `knownKinds`. */
export function placesQuery(lat: number, lon: number, radiusKm: number, kinds: string[]): string {
  const metres = Math.round(radiusKm * 1000)
  const body = kinds
    .flatMap(k => PLACE_KINDS[k].filters.map(f => `${f}(around:${metres},${lat},${lon});`))
    .join('\n')
  // `out center` so a way (a park) reports a point rather than a polygon.
  return `[out:json][timeout:25];\n(\n${body}\n);\nout center 60;`
}

/** The elements, or null when the body is any of the failures described above. */
export function readOverpassBody(text: string): OverpassElement[] | null {
  try {
    const parsed = JSON.parse(text) as { elements?: unknown; remark?: unknown }
    if (!Array.isArray(parsed.elements)) return null
    if (!parsed.elements.length && typeof parsed.remark === 'string' && /error|timed out/i.test(parsed.remark)) return null
    return parsed.elements as OverpassElement[]
  } catch {
    return null
  }
}

/**
 * Try the mirrors in turn. A failed one is passed over rather than retried:
 * they are different machines, and the one that just refused is not more
 * likely to answer a second later.
 */
export async function askOverpass(
  query: string,
  opts: { timeoutMs: number; headers?: Record<string, string> },
): Promise<OverpassElement[] | null> {
  for (const endpoint of OVERPASS_ENDPOINTS) {
    // AbortController rather than AbortSignal.timeout, which older phones lack.
    const abort = new AbortController()
    const timer = setTimeout(() => abort.abort(), opts.timeoutMs)
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...opts.headers },
        body: `data=${encodeURIComponent(query)}`,
        signal: abort.signal,
      })
      const elements = readOverpassBody(await res.text())
      if (elements) return elements
    } catch {
      // Timeout or refusal. Next mirror.
    } finally {
      clearTimeout(timer)
    }
  }
  return null
}

function kindOf(tags: Record<string, string>): string {
  for (const [id, def] of Object.entries(PLACE_KINDS)) {
    for (const f of def.filters) {
      const m = f.match(/\["([^"]+)"="([^"]+)"\]/)
      if (m && tags[m[1]] === m[2]) return id
    }
  }
  return 'other'
}

export function toPlaces(elements: OverpassElement[]): Place[] {
  // Deduped by name and rough position: OSM often carries a node and a way for
  // one venue, and offering a group the same pub twice looks careless.
  const seen = new Set<string>()
  const places: Place[] = []
  for (const el of elements) {
    const tags = el.tags ?? {}
    const p = el.center ?? { lat: el.lat, lon: el.lon }
    if (typeof p.lat !== 'number' || typeof p.lon !== 'number') continue
    // "Unnamed café" is not something a group can agree to meet at.
    const name = tags.name?.trim()
    if (!name) continue
    const key = `${name.toLowerCase()}@${p.lat.toFixed(3)},${p.lon.toFixed(3)}`
    if (seen.has(key)) continue
    seen.add(key)
    const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ')
    places.push({
      id: `${el.type ?? 'node'}/${el.id}`,
      name,
      kind: kindOf(tags),
      lat: p.lat,
      lon: p.lon,
      detail: [street, tags['addr:city']].filter(Boolean).join(', ') || undefined,
      website: tags.website || tags['contact:website'] || undefined,
      openingHours: tags.opening_hours || undefined,
      wheelchair: tags.wheelchair || undefined,
    })
  }
  return places
}

/** The browser's search: ask OpenStreetMap directly, then fall back to our route. */
export async function searchPlaces(req: {
  lat: number; lon: number; radiusKm: number; kinds: string[]
}): Promise<Place[]> {
  const kinds = knownKinds(req.kinds)
  if (!kinds.length) throw new Error('Pick at least one kind of place')

  const direct = await askOverpass(
    placesQuery(req.lat, req.lon, clampRadiusKm(req.radiusKm), kinds), { timeoutMs: 12_000 })
  if (direct) return toPlaces(direct)

  const res = await fetch('/api/connect/places', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...req, kinds }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? 'Could not search there')
  return data.places ?? []
}
