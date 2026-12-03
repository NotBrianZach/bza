/**
 * Artwork offerings — Wikimedia Commons, for breadth.
 *
 * Cleveland (artwork.ts) is one museum. It is a good one and everything in it is
 * CC0 with metadata this code can trust, but it holds what it holds: an
 * interpreter that answers a turn with *The Starry Night* or *The Great Wave*
 * gets a miss, because those are in New York and the catalogue being asked is in
 * Ohio. A miss is honest and it is also wrong — the work exists, the player can
 * name it, and the only thing missing is a catalogue wide enough to contain it.
 *
 * Commons is that catalogue. Two lanes, and they are different queries rather
 * than one widened one:
 *
 *   BREADTH     A theme — "rain", "grief". Commons is mostly photographs, so a
 *               bare thematic search is unusable: `rain` returns eleven amateur
 *               photos and one van Gogh. Restricted to PD-Art it returns
 *               Hiroshige, Kandinsky, a 1760 Krishna, and van Gogh's *Rain*.
 *   NAMED WORK  A specific work the interpreter asked for. No category filter —
 *               a named work may be catalogued under any of the PD-Art variants
 *               or none — so the gate below does the whole job instead.
 *
 * ── WHAT THE PROBES SAID, BECAUSE NONE OF IT IS GUESSABLE ────────────────────
 *
 *  1. `incategory:A|B` is not an OR. It returns ZERO pages, with no error and no
 *     warning, which is why the two lanes are two queries: there is no way to
 *     widen the filter to cover the PD-Art variants in one call.
 *
 *  2. The original file can be enormous. *The Starry Night* from the Google Art
 *     Project is 44567×35291 and 696 MB. `imageinfo.url` must never reach an
 *     `<img>`; `iiurlwidth` and the `thumburl` it produces are the only safe
 *     source.
 *
 *  3. Thumbnail widths are not arbitrary, and the URL must not be edited. Asking
 *     for `iiurlwidth=1024` returns a `1280px-` URL — MediaWiki serves a bucket,
 *     not the width requested — and hand-writing `400px-` into that path answers
 *     HTTP 400, as do 180, 220, 320, 640, 800 and 1024. So `thumburl` is used
 *     verbatim for both the perceptible and the thumbnail, which is the same
 *     conclusion artwork.ts reached about Cleveland's fixed renditions by a
 *     different route.
 *
 *  4. The image host refuses an EMPTY User-Agent — 403, "Please set a user-agent
 *     and respect our robot policy" — and answers 200 to any UA at all,
 *     including a browser's with a Referer from this origin. That is the
 *     OPPOSITE of the Art Institute failure recorded in artwork.ts, where the
 *     host challenged real browsers and the frames came up blank. A hotlinked
 *     `<img>` always carries a UA, so Commons images render. The rule that
 *     memory encodes — probe the image host, not just the API — is what
 *     established this, and it is also why the 403 here is not a reason to walk
 *     away as it was there.
 *
 *  5. `extmetadata` is HTML, not text, and it is full of traps. A title arrives
 *     as a `<div class="fn">` carrying every language Wikidata knows, with the
 *     English one in a `lang="en"` block and the rest in `display:none` divs
 *     holding `label QS:Lxx,"…"` markers. Stripping tags naively yields
 *     "Dutch: Sterrennacht" for *The Starry Night*.
 *
 *  6. Categories come from `extmetadata.Categories`, NOT from `prop=categories`.
 *     Under a generator the latter is truncated by `cllimit` across the whole
 *     response, so the first few files have categories and the rest silently do
 *     not — knowledge.ts hit the same continuation limit. A gate resting on it
 *     would be right about page one and arbitrary about page two.
 */

import type { Offering } from '@/lib/correlate/types'
import { OfferingError, getJson, makeCache } from './shared'

const API = 'https://commons.wikimedia.org/w/api.php'

const PROVIDER = 'Wikimedia Commons'

/**
 * Wikimedia asks every client to identify itself, and its image hosts enforce it.
 * Same exception knowledge.ts documents: the warning in shared.ts is about a
 * *crawler-shaped* UA being refused by an edge WAF, and this is Wikimedia's own
 * requested format.
 */
const HEADERS = {
  'User-Agent': 'AIReadAlong/1.0 (https://aireadalong.com) correlation-games',
}

export const COMMONS_SEARCH_LIMIT = 24

/**
 * The breadth lane's filter.
 *
 * One category, because `incategory:A|B` returns nothing (probe 1). This one is
 * applied by the PD-Art licence template to museum scans of works old enough to
 * be public domain, which is both the densest seam of real art on Commons and
 * the safest licensing. The cost is honest and worth stating: breadth here means
 * HISTORICAL breadth. Work still in copyright is largely not on Commons at all,
 * so this excludes less than it sounds like.
 */
const ARTWORK_CATEGORY = 'PD-Art (PD-old-100-expired)'

/** Enough to rank well without pulling a page of near-duplicates. */
const FETCH_MULTIPLE = 2

const cache = makeCache<Offering[]>(30 * 60 * 1000)

// ---------------------------------------------------------------------------
// Reading extmetadata, which is HTML
// ---------------------------------------------------------------------------

/** Where the hidden Wikidata label blocks begin. Everything after is machinery. */
const HIDDEN_BLOCK = /<div style="display: ?none;?">/i

/** Exported for the tests: the visible half of an extmetadata value. */
export function visibleHtml(html: unknown): string {
  const s = String(html ?? '')
  const cut = s.search(HIDDEN_BLOCK)
  return cut >= 0 ? s.slice(0, cut) : s
}

/** Exported for the tests: tags out, entities and whitespace normalised. */
export function plainText(html: unknown): string {
  return String(html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Exported for the tests: the English label out of a multilingual value.
 *
 * Prefers the `lang="en"` block, because the visible part of a title can lead
 * with another language — *The Starry Night* arrives with Dutch first, and a
 * plain tag-strip calls it "Dutch: Sterrennacht". Falls back to the whole
 * visible part with a leading language name removed.
 */
export function englishLabel(html: unknown): string {
  const vis = visibleHtml(html)
  const en = /lang="en[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(vis)
  if (en) return plainText(en[1])
  return plainText(vis).replace(/^[A-Z][a-z]+(?:\s*\([^)]*\))?:\s*/, '').trim()
}

/**
 * A date a camera wrote, rather than a date a work was made.
 *
 * `2018-12-29 17:20:15` is an upload; so is a bare `2007-12-07`. Requiring the
 * time was too lenient — it let a photograph of a cemetery statue through as a
 * sculpture — so any leading ISO date disqualifies. A work's own date is prose:
 * "1889", "circa 1834", "between 1656 and 1657", "Saint-Rémy, November 1889".
 */
const CAMERA_DATE = /^\d{4}[-:]\d{2}[-:]\d{2}\b/

/**
 * Exported for the tests: a date that names only modern years.
 *
 * The companion refusal to CAMERA_DATE, and it exists because that regex only
 * catches ISO. A Bangladeshi press photograph of a sculpture exhibition dated
 * "8 December 2016, 20:33:24" slipped through every check and was offered as an
 * artwork — its Artist field is "Press Information Department", which carries a
 * Wikipedia link, so even the artist-has-an-article test accepted it. An
 * INSTITUTION with an article is not a painter.
 *
 * A record with no date at all is untouched by this: Hiroshige's prints often
 * have none, and absence is not evidence of recency.
 */
export function namesOnlyModernYears(date: string): boolean {
  const years = (date ?? '').match(/\b(1[0-9]{3}|20[0-2][0-9])\b/g) ?? []
  return years.length > 0 && years.every(y => Number(y) > 1950)
}

/** Exported for the tests. A year this old is not a snapshot somebody took. */
export function namesAHistoricalYear(date: string): boolean {
  if (!date || CAMERA_DATE.test(date)) return false
  const years = date.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/g) ?? []
  return years.some(y => Number(y) <= 1950)
}

/**
 * Categories that mean "a catalogued work", as opposed to a picture of one.
 *
 * Deliberately NOT the form words. A first version accepted `paintings?`,
 * `prints?` and friends, and "Paintings by Gustav Klimt" is a category that a
 * tourist's 2007 snapshot of *The Kiss* sits in — so the snapshot was offered as
 * the painting. These five are markers of the `{{Artwork}}` template and the
 * PD-Art licence tag, which a phone photo does not carry.
 */
const ARTWORK_MARKER =
  /\bPD-Art\b|\bArtworks? (?:with|without) Wikidata item\b|\bArtworks? digital representation\b|Google Art Project|\bArtworks? with known accession number\b/i

/**
 * Corpora that are real, public domain, historical — and not art.
 *
 * The same shape knowledge.ts guards with NOT_AN_OFFERING, and found the same
 * way: "A Sculpture Of Nothing At All" resolved, live, to a page of
 * *Appreciation of sculpture; a handbook by Russell Sturgis (1904)*. Millions
 * of scanned book pages reached Commons through the Internet Archive Flickr
 * stream, and every one of them clears a gate built around age — a 1904 book is
 * exactly as old as a 1904 painting. So the refusal has to be by provenance,
 * and it has to come before any positive signal is consulted.
 */
const NOT_AN_ARTWORK =
  /Internet Archive Book Images|Biodiversity Heritage Library|\bbook scans?\b|\bpage images? from\b/i

/** An artist with an encyclopedia article, rather than a Commons username. */
const ARTIST_ARTICLE = /<a[^>]+(?:wikipedia|wikidata)\.org/i

/**
 * Exported for the tests: is this file a work, or a photograph of the world?
 *
 * Curation and not honesty — every file this refuses is a real file — but the
 * same reasoning knowledge.ts gives for its scopes applies: a mourning brooch
 * answered to "grief" is defensible, and a cemetery snapshot answered to "grief"
 * is the medium failing to be about art.
 */
export function looksLikeArtwork(em: Record<string, any> | undefined): boolean {
  const meta = em ?? {}
  const date = englishLabel(meta.DateTimeOriginal?.value)
  // A camera date settles it before any positive signal is consulted: the
  // strongest marker on a photograph OF a work still describes the work.
  if (CAMERA_DATE.test(date)) return false
  // Same refusal for a date a human wrote down: "8 December 2016, 20:33:24".
  if (namesOnlyModernYears(date)) return false
  const categories = String(meta.Categories?.value ?? '')
  // Provenance refusal first: a scanned book page is old, public domain and
  // real, so every positive test below would otherwise accept it.
  if (NOT_AN_ARTWORK.test(categories)) return false
  if (ARTWORK_MARKER.test(categories)) return true
  if (ARTIST_ARTICLE.test(String(meta.Artist?.value ?? ''))) return true
  if (/label QS:/.test(String(meta.ObjectName?.value ?? ''))) return true
  return namesAHistoricalYear(date)
}

/**
 * Exported for the tests: a form word for the scope facets, from the categories.
 *
 * `scope.ts`'s artwork `form` facet matches against everything in `meta`, so a
 * Commons offering that names its own form can be filtered the way a Cleveland
 * one can. Commons has no technique field — `extmetadata` carries none of
 * Medium, ObjectType or Dimensions in practice — so the categories are the only
 * place the word appears, and when it appears nowhere this returns null rather
 * than guessing. A null is a miss in a scoped game, which is the honest outcome:
 * nothing here can verify that an untagged scan is a painting.
 */
const FORMS: [RegExp, string][] = [
  [/\bwoodblock|\bukiyo-e|\bwoodcut|\betching|\bengraving|\blithograph|\bprints?\b/i, 'print'],
  [/\boil on|\btempera|\bacrylic|\bcanvas\b|\bpaintings?\b/i, 'painting'],
  [/\bdrawings?\b|\bsketch|\bcharcoal|\bgraphite|\bpastel|ink on paper/i, 'drawing'],
  [/\bsculptur|\bcarving|\bmarble\b|\bstatues?\b|\bbas-relief/i, 'sculpture'],
  [/\bphotographs?\b|gelatin silver|daguerreotype|albumen/i, 'photograph'],
  [/\btextiles?\b|\btapestr|\bembroider|\bwoven\b|\bsilk\b/i, 'textile'],
  [/\bceramics?\b|\bporcelain|\bearthenware|\bstoneware|\bvases?\b|\bpottery/i, 'ceramic vessel'],
  [/\bjewell?ery\b|\bbrooch|\bpendant|\bmetalwork/i, 'metalwork'],
]

export function formFromCategories(categories: string): string | null {
  for (const [pattern, form] of FORMS) if (pattern.test(categories)) return form
  return null
}

/**
 * Accent-insensitive folding, so a query for "Velazquez" meets "Velázquez".
 */
const fold = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** Words too common to be evidence that a result is the thing that was asked for. */
const STOPWORDS = new Set([
  'the', 'and', 'for', 'from', 'with', 'into', 'over', 'under', 'after', 'before',
  'that', 'this', 'their', 'your', 'there', 'where', 'what', 'when', 'some', 'very',
])

/** Exported for the tests: the words in a query worth matching on. */
export function distinctiveTokens(query: string): string[] {
  const words = fold(query).match(/[\p{L}\p{N}]+/gu) ?? []
  return words.filter(w => w.length >= 4 && !STOPWORDS.has(w))
}

/** Exported for the tests: "Artist — Title" split into its two halves. */
export function splitNamed(query: string): { artist: string; title: string } | null {
  const parts = query.split(/\s+[-–—]\s+/)
  if (parts.length !== 2) return null
  const [artist, title] = parts.map(p => p.trim())
  return artist && title ? { artist, title } : null
}

function hasAnyToken(part: string, hay: string): boolean {
  const tokens = distinctiveTokens(part)
  if (tokens.length === 0) return true
  const folded = fold(hay)
  return tokens.some(w => folded.includes(w))
}

/**
 * Exported because knowledge.ts's guard is exactly this rule applied to a whole
 * query rather than to the title half of one. A second copy would have to agree
 * with `distinctiveTokens` and `fold` forever; artwork.ts already reaches here
 * for `answersQuery`, so the direction is established.
 */
export function hasMostTokens(part: string, hay: string): boolean {
  const tokens = distinctiveTokens(part)
  if (tokens.length === 0) return true
  const folded = fold(hay)
  const hits = tokens.filter(w => folded.includes(w)).length
  return hits >= Math.ceil(tokens.length / 2)
}

/**
 * Exported for the tests: does this result answer the work that was NAMED?
 *
 * One shared word is not enough, and this is the lesson of two live misses that
 * `mentionsQuery` happily allowed:
 *
 *   "Hokusai — The Great Wave off Kanagawa"  →  *Wave*, by Aristide Maillol
 *   "Klimt — The Kiss"                       →  *The Kiss of Peace and Justice*,
 *                                               by Laurent de La Hyre
 *
 * Both share a word with what was asked for, both are real, and both are the
 * wrong work by the wrong artist — the kind of answer that is worse than a miss
 * because it is plausible. When the interpreter used the "Artist — Title"
 * convention it told us two things, so both are checked: the artist has to turn
 * up somewhere in the record, and most of the title has to as well. Asked of
 * Cleveland too, not only of Commons — the hole was in both.
 *
 * A query with no dash has only the loose rule available, which is the honest
 * limit of what an unstructured phrase can be checked against.
 */
export function answersQuery(o: { title: string; attribution: string | null }, query: string): boolean {
  const named = splitNamed(query)
  if (!named) return mentionsQuery(o, query)
  const record = `${o.title} ${o.attribution ?? ''}`
  // The artist may be named in the title instead of the attribution — Commons
  // file titles routinely read "Hiroshige, Heavy rain on a pine tree" — so both
  // halves of the record are searched for both halves of the query.
  return hasAnyToken(named.artist, record) && hasMostTokens(named.title, record)
}

/**
 * Exported for the tests: does this result plausibly answer what was asked?
 *
 * THE REASON THIS EXISTS, and it is the honesty invariant rather than a polish
 * pass. Commons runs a full-text search over descriptions, so it answers almost
 * anything with something: "Zzzqx — A Painting That Is Not Real" resolved,
 * live, to *Jeton. Académie royale de peinture et de sculpture* — a real
 * eighteenth-century token, matched on the words "peinture" and "sculpture" in
 * a record the query had nothing to do with. Handed back as a reply, that is
 * precisely the invented-answer failure this whole section is built to prevent,
 * wearing a catalogue id as a disguise.
 *
 * Cleveland never needed this because a museum's search is narrow. The cost of
 * breadth is a provider that would rather return anything than nothing, so the
 * caller has to be the one to say no.
 *
 * Checked against the title and the artist only — not the description — because
 * the description is exactly the generous field that produced the false match.
 */
export function mentionsQuery(o: { title: string; attribution: string | null }, query: string): boolean {
  const tokens = distinctiveTokens(query)
  // Nothing distinctive was asked for, so there is nothing to refute it with.
  if (tokens.length === 0) return true
  const hay = fold(`${o.title} ${o.attribution ?? ''}`)
  return tokens.some(w => hay.includes(w))
}

// ---------------------------------------------------------------------------
// Mapping
// ---------------------------------------------------------------------------

/** The fields a search needs, kept narrow so the response stays small. */
const II_PROPS = 'url|extmetadata|size'
/**
 * The rendition width asked for. MediaWiki answers with a bucket at least this
 * wide rather than this exact width (probe 3), and whatever it answers with is
 * used unedited.
 */
const II_WIDTH = 1024

function mapFile(page: any): Offering | null {
  const info = page?.imageinfo?.[0]
  const em = info?.extmetadata
  if (!page?.pageid || !info) return null

  // No rendition means the only URL available is the original, which can be
  // hundreds of megabytes. An artwork nobody can load is not an offering.
  const image = info.thumburl
  if (typeof image !== 'string' || !image) return null

  if (!looksLikeArtwork(em)) return null

  // The file name is the fallback title and a poor one — "Van Gogh - Starry
  // Night - Google Art Project.jpg" — so it is used only when the Artwork
  // template has no title of its own.
  const fileName = String(page.title ?? '').replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '')
  const title = englishLabel(em?.ObjectName?.value) || fileName
  if (!title) return null

  const artist = plainText(em?.Artist?.value)
  // "Unknown date" and "date unknown" are what the Artwork template renders
  // when the field is empty, and an era facet reading them would match nothing
  // while looking like it had something to read.
  const rawDate = englishLabel(em?.DateTimeOriginal?.value)
  const date = /^(?:unknown|date unknown|undated|n\/a)\b/i.test(rawDate) ? '' : rawDate
  const categories = String(em?.Categories?.value ?? '').replace(/\|/g, ' ')

  return {
    medium: 'artwork',
    id: `commons:${page.pageid}`,
    title,
    // An artist field can be a sentence of provenance rather than a name, and a
    // long one reads as noise next to "Vincent van Gogh".
    attribution: artist && artist.length <= 80 ? artist : null,
    framing: 'The whole picture',
    perceptible: {
      kind: 'image',
      url: image,
      alt: [title, artist, date].filter(Boolean).join(', ').slice(0, 300),
    },
    // The file description page, which carries the licence and the full record.
    // Required by every CC-BY file here and good manners for the rest.
    sourceUrl: typeof info.descriptionurl === 'string' ? info.descriptionurl : null,
    origin: 'catalogue',
    meta: {
      date: date || null,
      medium: formFromCategories(categories),
      origin: null,
      type: null,
      // Same URL at both sizes, for the reason artwork.ts gives: the renditions
      // are fixed buckets and the width token cannot be rewritten.
      thumb: image,
      license: plainText(em?.LicenseShortName?.value) || null,
    },
  }
}

// ---------------------------------------------------------------------------
// The two lanes
// ---------------------------------------------------------------------------

function searchUrl(search: string, limit: number): string {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: search,
    // Namespace 6 is File:. Without it the search returns gallery and category
    // pages, which have no imageinfo at all.
    gsrnamespace: '6',
    gsrlimit: String(limit),
    prop: 'imageinfo',
    iiprop: II_PROPS,
    iiurlwidth: String(II_WIDTH),
    format: 'json',
    formatversion: '2',
  })
  return `${API}?${params.toString()}`
}

async function fetchFiles(search: string, limit: number): Promise<Offering[]> {
  const data = await getJson(PROVIDER, searchUrl(search, limit), HEADERS)
  const pages = data?.query?.pages ?? []
  return pages
    .map(mapFile)
    .filter((o: Offering | null): o is Offering => !!o)
}

/**
 * Breadth: a theme, narrowed to catalogued art.
 *
 * Filtered first, and unfiltered second only when the filter found almost
 * nothing — a themed search that returns two works is worse than one that
 * returns ten and leans on the gate, and the filter is a single category that
 * cannot cover every PD-Art variant (probe 1).
 */
export async function searchCommonsArtwork(
  q: string,
  limit = COMMONS_SEARCH_LIMIT,
): Promise<Offering[]> {
  const term = q.trim()
  if (!term) return []

  const bounded = Math.max(1, Math.min(Math.trunc(limit) || COMMONS_SEARCH_LIMIT, 50))
  const key = `breadth|${term.toLowerCase()}|${bounded}`
  const hit = cache.get(key)
  if (hit) return hit

  // Over-fetch, because the gate drops rows and `gsrlimit` counts rows fetched.
  const want = Math.min(bounded * FETCH_MULTIPLE, 50)
  const base = `filetype:bitmap ${term}`

  let found = await fetchFiles(`${base} incategory:"${ARTWORK_CATEGORY}"`, want)
  if (found.length < 3) {
    const wider = await fetchFiles(base, want)
    const seen = new Set(found.map(o => o.id))
    found = [...found, ...wider.filter(o => !seen.has(o.id))]
  }

  const offerings = found.slice(0, bounded)
  cache.set(key, offerings)
  return offerings
}

/** One file by its page id, for `lookupOffering`. */
export async function lookupCommonsArtwork(id: string): Promise<Offering | null> {
  const pageid = id.startsWith('commons:') ? id.slice('commons:'.length) : id
  if (!/^\d+$/.test(pageid)) return null

  const params = new URLSearchParams({
    action: 'query',
    pageids: pageid,
    prop: 'imageinfo',
    iiprop: II_PROPS,
    iiurlwidth: String(II_WIDTH),
    format: 'json',
    formatversion: '2',
  })
  const data = await getJson(PROVIDER, `${API}?${params.toString()}`, HEADERS)
  const page = data?.query?.pages?.[0]
  return page ? mapFile(page) : null
}

/**
 * The named-work lane: turn "Artist — Title" into the work itself.
 *
 * Same three attempts artwork.ts and music.ts make, for the same reason — an
 * interpreter names art the way it names songs — but with no category filter,
 * because a specific work may be tagged under any PD-Art variant or none, and
 * the gate is strict enough to carry it alone.
 */
export async function resolveCommonsArtwork(
  query: string,
  exclude: string[] = [],
): Promise<Offering | null> {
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
      results = await fetchFiles(`filetype:bitmap ${attempt}`, 10)
    } catch (e) {
      // A rate limit is the one failure worth surfacing rather than retrying
      // past; everything else is this attempt not working out.
      if (e instanceof OfferingError && e.status === 429) throw e
      continue
    }
    // Checked against the WHOLE original query rather than this attempt: the
    // swapped and bare-title attempts are looser by construction, and what they
    // must still answer to is what the interpreter actually named.
    const found = results.find(o => !excluded.has(o.id) && answersQuery(o, raw))
    if (found) return found
  }
  return null
}
