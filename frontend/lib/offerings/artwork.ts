/**
 * Artwork offerings — the Cleveland Museum of Art open-access collection.
 *
 * Third artwork provider in two days, and the reason is the same one that keeps
 * biting this section: an API being reachable is not the same as its *images*
 * being viewable.
 *
 *  - The Met was rejected first because its search returns bare objectIDs, so
 *    rendering one screen of results costs one request per row.
 *  - The Art Institute replaced it — one search call carrying image ids and
 *    metadata, which was the right trade on paper. But its IIIF image host sits
 *    behind Cloudflare Bot Management and challenges a hotlinked <img>: a player
 *    saw empty frames until they opened the URL directly and passed an
 *    "am I a robot" check, which set a clearance cookie. A proxy cannot fix it
 *    either — the Worker is refused by that host too, with or without a
 *    User-Agent (measured via /api/offerings/diagnose).
 *  - Cleveland has AIC's one-call shape *and* a CDN that answers 200 to a plain
 *    request with no User-Agent at all. Everything is CC0.
 *
 * The lesson encoded here: when adding an image-bearing provider, probe the image
 * host, not just the API. The API was never the problem.
 */

import type { Offering } from '@/lib/connection/types'
import { OfferingError, getJson, makeCache } from './shared'
import {
  answersQuery, lookupCommonsArtwork, resolveCommonsArtwork, searchCommonsArtwork,
} from './commons'

const API = 'https://openaccess-api.clevelandart.org/api/artworks'

const PROVIDER = 'The Cleveland Museum of Art'

export const ARTWORK_SEARCH_LIMIT = 24

/** Only the fields we render, so the response stays small. */
const FIELDS = [
  'id', 'title', 'creators', 'creation_date', 'images', 'url',
  'type', 'technique', 'culture', 'share_license_status',
].join(',')

const cache = makeCache<Offering[]>(30 * 60 * 1000)

/** "Frederic Edwin Church (American, 1826–1900)" → "Frederic Edwin Church". */
function artistName(creators: any[]): string | null {
  const raw = creators?.[0]?.description
  if (typeof raw !== 'string' || !raw.trim()) return null
  return raw.replace(/\s*\([^)]*\)\s*$/, '').trim() || null
}

function mapArtwork(r: any): Offering | null {
  const web = r?.images?.web?.url
  // No image means nothing to perceive, and an artwork you cannot look at is not
  // an offering in a game about looking.
  if (!r?.id || !r.title || !web) return null

  const artist = artistName(r.creators)
  const culture = Array.isArray(r.culture) ? r.culture[0] : r.culture

  return {
    medium: 'artwork',
    id: String(r.id),
    title: r.title,
    attribution: artist,
    framing: 'The whole picture',
    perceptible: {
      kind: 'image',
      url: web,
      alt: [r.title, artist, r.creation_date].filter(Boolean).join(', '),
    },
    sourceUrl: r.url ?? null,
    origin: 'catalogue',
    meta: {
      date: r.creation_date ?? null,
      medium: r.technique ?? r.type ?? null,
      origin: culture ?? null,
      type: r.type ?? null,
      // Same URL at a smaller size would be nicer, but this CDN serves fixed
      // renditions rather than parameterised ones, so the thumbnail is the
      // print rendition only when web is missing — which mapTrack already excludes.
      thumb: web,
      license: r.share_license_status ?? null,
    },
  }
}

async function searchCleveland(term: string, bounded: number): Promise<Offering[]> {
  // has_image filters server-side, so unlike the previous provider there is no
  // need to over-fetch and discard imageless rows.
  const url = `${API}?q=${encodeURIComponent(term)}&limit=${bounded}&has_image=1&fields=${FIELDS}`
  const data = await getJson(PROVIDER, url)

  return (data?.data ?? [])
    .map(mapArtwork)
    .filter((o: Offering | null): o is Offering => !!o)
}

/**
 * Both catalogues, Cleveland first.
 *
 * Cleveland leads because its metadata is a museum's: a technique, a culture and
 * a date in their own fields, which the scope facets can filter on and an
 * interpreter can read. Commons has to infer a form from its categories and
 * frequently cannot (see `formFromCategories`). So the curated rows come first
 * and the wide ones follow, and what Commons adds is the long tail — every work
 * that is simply not in Ohio.
 *
 * Asked concurrently, and a failure on one side is not a failure of the search:
 * either catalogue alone is a usable answer, and the error is only raised when
 * there is nothing at all to show. That matters more here than it did with one
 * provider, because two upstreams mean twice the chance that one of them is
 * having a bad minute.
 */
export async function searchArtwork(q: string, limit = ARTWORK_SEARCH_LIMIT): Promise<Offering[]> {
  const term = q.trim()
  if (!term) return []

  const bounded = Math.max(1, Math.min(Math.trunc(limit) || ARTWORK_SEARCH_LIMIT, 100))
  const key = `${term.toLowerCase()}|${bounded}`
  const hit = cache.get(key)
  if (hit) return hit

  const [cleveland, commons] = await Promise.allSettled([
    searchCleveland(term, bounded),
    searchCommonsArtwork(term, bounded),
  ])

  /*
   * Interleaved, not concatenated, and this is the difference between the
   * medium being wide and merely containing a wide provider.
   *
   * The first version appended Commons after Cleveland and sliced to the limit.
   * Cleveland answers a request for ten with ten, so the slice cut every
   * Commons row off the end: a live search for "rain" returned 10 Cleveland
   * and 0 Commons, with the breadth provider wired in, tested, and invisible.
   * A round-robin keeps Cleveland's curated row first — it still leads, which
   * is the ordering the merge wants — while guaranteeing the wider catalogue is
   * actually on the page.
   */
  const offerings: Offering[] = []
  const seen = new Set<string>()
  const lists = [cleveland, commons].map(r => (r.status === 'fulfilled' ? r.value : []))
  const longest = Math.max(...lists.map(l => l.length), 0)
  for (let i = 0; i < longest; i++) {
    for (const list of lists) {
      const o = list[i]
      if (!o || seen.has(o.id)) continue
      seen.add(o.id)
      offerings.push(o)
    }
  }

  if (offerings.length === 0) {
    // Nothing to show and something went wrong: report it rather than claiming
    // the catalogues are empty. Cleveland's error wins because it is the
    // provider a player has been told about.
    const failed = [cleveland, commons].find(r => r.status === 'rejected')
    if (failed && failed.status === 'rejected') throw failed.reason
  }

  const merged = offerings.slice(0, bounded)
  cache.set(key, merged)
  return merged
}

export async function lookupArtwork(id: string): Promise<Offering | null> {
  // Which catalogue a row came from is carried in its id, so a lookup never has
  // to guess: Cleveland's are bare integers and Commons' are `commons:<pageid>`.
  if (id.startsWith('commons:')) return lookupCommonsArtwork(id)
  if (!/^\d+$/.test(id)) return null
  const data = await getJson(PROVIDER, `${API}/${encodeURIComponent(id)}?fields=${FIELDS}`)
  return data?.data ? mapArtwork(data.data) : null
}

/**
 * Turn an interpreter's artwork query into a real work.
 *
 * Interpreters name art as "Artist — Title", the same convention they use for
 * songs, so the same three attempts apply: as given, swapped, and the bare title.
 * The bare title goes last because it is loosest.
 */
export async function resolveArtwork(query: string, exclude: string[] = []): Promise<Offering | null> {
  const raw = query.trim()
  if (!raw) return null

  const attempts: string[] = [raw]
  const dashSplit = raw.split(/\s+[-–—]\s+/)
  if (dashSplit.length === 2) {
    const [left, right] = dashSplit
    attempts.push(`${right} ${left}`, right)
  }

  const excluded = new Set(exclude)
  for (const attempt of [...new Set(attempts)]) {
    let results: Offering[]
    try {
      /*
       * searchCleveland, NOT searchArtwork. Once searchArtwork became the
       * merged two-catalogue search, this loop was quietly resolving named
       * works through the BREADTH lane — a category-filtered thematic query —
       * and the named lane below had become unreachable. Live symptom: "Hokusai
       * — The Great Wave off Kanagawa" came back as a Hiroshige, because the
       * breadth ranking for those words put one first. One catalogue per lane,
       * in the order this function means.
       */
      results = await searchCleveland(attempt, 10)
    } catch (e) {
      if (e instanceof OfferingError && e.status === 429) throw e
      continue
    }
    /*
     * Checked for relevance like the Commons lane, because a museum search is
     * narrower but not narrow: "Zzzqx — A Painting That Is Not Real" resolved,
     * live, to Gauguin's *The Large Tree*. That hole predates Commons and is
     * not caused by it — it is simply visible now that the same question was
     * asked of the other provider. A reply has to answer what was asked.
     */
    const found = results.find(o => !excluded.has(o.id) && answersQuery(o, raw))
    if (found) return found
  }

  /*
   * Cleveland did not have it. That used to end the turn as a miss, and for a
   * NAMED work the miss was usually wrong rather than honest: an interpreter
   * that answers with The Starry Night has named something real and specific,
   * and the only reason it failed was that one museum does not own it.
   *
   * Commons is asked second rather than in parallel because the first answer is
   * the better one when it exists — a Cleveland record knows its own technique
   * and culture — and because a named work that Cleveland holds needs no second
   * request at all.
   */
  return resolveCommonsArtwork(raw, exclude)
}
