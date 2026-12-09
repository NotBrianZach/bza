import { MATHEMATICS } from '@/lib/concepts/atlas'
import { prerequisitesOf } from '@/lib/concepts/registry'
import type { Concept } from '@/lib/concepts/types'

/**
 * Where a goal lands on ground the concept map already covers.
 *
 * ── WHY THE ATLAS IS CONSULTED BEFORE THE WEB ─────────────────────────────
 *
 * Because for the subjects it covers it IS a curriculum, and a better one than
 * search can assemble. `lib/concepts/types.ts` makes the stronger claim and it
 * is worth repeating here: a concept is a region of a subject described by a
 * search hint plus a membership test, and the atlas is those concepts joined by
 * prerequisite edges. Prerequisite order is reading order. Searching the web
 * for "what comes before partial fractions" is asking a worse source a question
 * this repo already answers exactly.
 *
 * So a goal that touches mapped maths gets `kind = 'concept'` items citing real
 * /learn routes, and the web search is left to cover what the atlas does not.
 *
 * ── THE MATCH IS DELIBERATELY DUMB, AND SAYS SO ───────────────────────────
 *
 * Word overlap against concept NAMES. Not embeddings, not a model call, not the
 * scope patterns. Three reasons:
 *
 *  1. A false positive here is worse than a miss. A wrongly-matched concept
 *     puts a confident "start here" link to the wrong subject at the top of
 *     somebody's plan; a miss just means the web search covers that part, which
 *     is the normal case anyway.
 *  2. It is cheap and synchronous. The web half of a plan already costs 23.5s
 *     per query and real money. Spending a model call to decide whether
 *     "3d modelling" touches linear algebra would add both for a decision that
 *     a name match gets right when it is obvious and declines when it is not.
 *  3. `scope.match` is not the right instrument. It decides whether a FETCHED
 *     PAGE belongs to a concept — it takes a page's title, extract and
 *     categories, per the fidelity note in lib/concepts/types.ts. It has
 *     nothing to say about a sentence a reader typed.
 *
 * Related, and the reason to be careful here: concept matching elsewhere in
 * this app is title-only too, and that has already surprised somebody.
 */

export interface ConceptCitation {
  conceptId: string
  name: string
  subjectId: string
  /** How many goal words hit the name. Used only to order and to threshold. */
  hits: number
}

/** Words too common to carry a match on their own. */
const STOP = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'can', 'do', 'for',
  'from', 'how', 'i', 'in', 'is', 'it', 'its', 'learn', 'learning', 'me', 'my',
  'need', 'of', 'on', 'or', 'so', 'that', 'the', 'this', 'to', 'understand',
  'want', 'was', 'what', 'with', 'would',
])

function words(s: string): string[] {
  return s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(w => w.length > 2 && !STOP.has(w))
}

/**
 * Concepts whose names overlap the goal, best first.
 *
 * Returns AT MOST `limit`, and returns nothing rather than a weak best guess —
 * a single shared word is not a match, which is the same line Tag's constraint
 * draws when it refuses a shared release year as a connection.
 */
export function citeConcepts(goal: string, limit = 4): ConceptCitation[] {
  const want = new Set(words(goal))
  if (want.size === 0) return []

  const scored: ConceptCitation[] = []
  for (const c of MATHEMATICS.concepts as Concept[]) {
    const nameWords = words(c.name)
    if (nameWords.length === 0) continue
    const hits = nameWords.filter(w => want.has(w)).length
    /*
     * TWO conditions, and the second is what stops the list filling with noise.
     *
     * `hits >= 1` alone matched far too much: "linear" hits `linear-equations`,
     * `linear-inequalities` and `linear-functions` for a goal about 3D
     * transformations, which wants none of them. So a one-word hit only counts
     * when it is MOST of the concept's name — `vectors` matching "vectors" is a
     * real match; `linear` matching "linear inequalities" is a coincidence of
     * vocabulary.
     */
    const decisive = hits >= 2 || (hits === 1 && nameWords.length === 1)
    if (!decisive) continue
    scored.push({ conceptId: c.id, name: c.name, subjectId: c.subjectId, hits })
  }

  scored.sort((a, b) => b.hits - a.hits || a.name.localeCompare(b.name))
  return scored.slice(0, limit)
}

/**
 * A cited concept plus what the atlas says comes before it, in that order.
 *
 * Prerequisites FIRST, which is the entire reason to consult the atlas at all:
 * the map's edges are the answer to "what do I need before this", and emitting
 * the match without them would hand somebody the destination and none of the
 * road. Capped per citation so one deeply-nested concept cannot bury the plan.
 *
 * Deduped across citations, because two matched concepts routinely share
 * prerequisites and the same "start here" step must not appear twice.
 */
export function conceptSequence(goal: string, limit = 4): ConceptCitation[] {
  const cited = citeConcepts(goal, limit)
  const seen = new Set<string>()
  const out: ConceptCitation[] = []

  for (const c of cited) {
    for (const pid of prerequisitesOf(MATHEMATICS, c.conceptId).slice(0, 3)) {
      if (seen.has(pid)) continue
      const p = (MATHEMATICS.concepts as Concept[]).find(x => x.id === pid)
      if (!p) continue
      seen.add(pid)
      out.push({ conceptId: p.id, name: p.name, subjectId: p.subjectId, hits: 0 })
    }
    if (seen.has(c.conceptId)) continue
    seen.add(c.conceptId)
    out.push(c)
  }

  return out
}

/**
 * The route a concept item links to.
 *
 * DERIVED, never stored. A url in the database would go stale the first time a
 * route moved, and lib/librarian/surfaces.ts exists because a stale path is a
 * confident wrong answer — the failure it was written to stop. `/learn` reads
 * its own query params, so this is the one place that has to know the spelling.
 */
export function conceptRoute(conceptId: string): string {
  return `/learn?tab=concepts&concept=${encodeURIComponent(conceptId)}`
}
