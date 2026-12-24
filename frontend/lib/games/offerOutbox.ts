/**
 * Reading Sequencebreaker's offering outbox.
 *
 * The bundle queues a first-time Link Atlas discovery to
 * `localStorage['breaker.offer.v1']` as a REQUEST-shaped connection-game
 * offering — the body `/api/connection/turn` accepts, not the stored-turn shape.
 * That distinction has already cost one specimen: math-workbench's
 * `games/example-telescoping-turn.json` is a stored turn, and its own
 * `shape_caveat` records that posting it verbatim will not work.
 *
 * Only Atlas links carrying a transform and witness terms are queued — 15 of the
 * 45 — because a composed offering must carry ordered concrete steps a second
 * person could perform, and the other 30 have prose and no construction.
 *
 * ── WHY THIS VALIDATES INSTEAD OF TRUSTING ────────────────────────────────
 *
 * The producer is a static bundle on the same origin, versioned separately from
 * this file and editable by anything else with that origin. Validation here is
 * therefore not defensive clutter: it is the only check between a queue entry and
 * a POST body. `checkOffering` enforces the parts of the contract a server-side
 * 400 would otherwise discover — and one the field-set check in math-workbench
 * missed for two months, namely that `Offering.meta` is
 * `Record<string, string | number | null>` and admits no booleans, no arrays and
 * no nested objects.
 *
 * It does NOT post. Posting needs a live `sessionId` and the caller's credentials,
 * and which connection session a discovery belongs in is the player's choice, not
 * this module's.
 */

// Relative, not `@/`, and deliberately: this module is a RUNTIME importer of
// RELATIONS, and tests/games-outbox.mjs transpiles it with bare tsc, which does
// not resolve the path alias. lib/queries/knowledge-graph.ts imports its
// neighbours the same way for the same kind of reason.
import { RELATIONS } from '../connection/relations'
import type { MediumId, RelationId } from '../connection/types'

export const OFFER_OUTBOX = 'breaker.offer.v1'

/** The request body shape, as the bundle writes it. */
export interface QueuedOffering {
  medium: MediumId
  composed: { title: string; steps: string[]; intent: 'shown' | 'invited' }
  framing: string
  claimedRelation: RelationId
  meta: Record<string, string | number | null>
  at: number
}

export interface OfferingCheck {
  offering: QueuedOffering
  /** Empty when the entry could be posted as-is. */
  problems: string[]
}

const isScalar = (v: unknown) => typeof v === 'string' || typeof v === 'number' || v === null

/**
 * Everything about an entry that would make a POST fail or lie.
 *
 * Returns a list rather than a boolean so a bad entry can say which part is bad.
 * The medium-change rule is the one worth knowing: `relations.ts` sets
 * `requiresMediumChange` on `translation` and `embodiment`, and the turn route
 * refuses a cross-media claim that stayed in one medium — "A ${claimedRelation}
 * has to cross media, and this stayed in ${moveMedium}." A theorem-to-theorem
 * discovery can therefore never honestly claim either of those two.
 */
export function checkOffering(o: unknown): string[] {
  const problems: string[] = []
  if (!o || typeof o !== 'object') return ['not an object']
  const q = o as Partial<QueuedOffering>

  if (q.medium !== 'theorem') problems.push(`medium is ${JSON.stringify(q.medium)}, expected "theorem"`)
  if (!q.framing?.trim()) problems.push('framing is empty, and it is never defaulted')

  const rel = q.claimedRelation as RelationId | undefined
  if (!rel || !RELATIONS[rel]) problems.push(`claimedRelation ${JSON.stringify(rel)} is not one of the seven`)
  else if (RELATIONS[rel].requiresMediumChange) {
    problems.push(`${rel} requires the medium to change, and this stays in theorem`)
  }

  const c = q.composed
  if (!c || typeof c !== 'object') problems.push('composed is missing')
  else {
    if (!c.title?.trim()) problems.push('composed.title is empty')
    if (!Array.isArray(c.steps) || c.steps.length < 2) {
      problems.push('composed.steps needs at least two ordered steps to be performable')
    } else if (c.steps.some(s => typeof s !== 'string' || !s.trim())) {
      problems.push('composed.steps holds an empty or non-string step')
    }
    if (c.intent !== 'shown' && c.intent !== 'invited') problems.push(`composed.intent ${JSON.stringify(c.intent)} is neither shown nor invited`)
  }

  // The defect the field-set check could not see: meta's VALUES have types.
  if (q.meta === undefined || q.meta === null || typeof q.meta !== 'object' || Array.isArray(q.meta)) {
    problems.push('meta is missing or not an object')
  } else {
    for (const [k, v] of Object.entries(q.meta)) {
      if (!isScalar(v)) problems.push(`meta.${k} is ${Array.isArray(v) ? 'an array' : typeof v}; only string, number or null are allowed`)
    }
  }

  if (typeof q.at !== 'number') problems.push('at is missing')
  return problems
}

/** Parse the queue, keeping malformed entries so the UI can say what is wrong. */
export function parseOffers(raw: string | null): OfferingCheck[] {
  if (!raw) return []
  let parsed: unknown
  try { parsed = JSON.parse(raw) } catch { return [] }
  if (!Array.isArray(parsed)) return []
  return parsed.map(o => ({ offering: o as QueuedOffering, problems: checkOffering(o) }))
}

/**
 * Read the queue WITHOUT clearing it.
 *
 * The opposite of the practice outbox, and the asymmetry is the point: a practice
 * record is a note on the session you just played and is spent once read, while a
 * discovered connection is something the player may still want to carry into a
 * connection game. Clearing it on sight would throw away the thing it exists for.
 * `clearOffers` is separate and called when a discovery has actually been used.
 */
export function readOffers(): OfferingCheck[] {
  if (typeof window === 'undefined') return []
  try { return parseOffers(window.localStorage.getItem(OFFER_OUTBOX)) } catch { return [] }
}

export function clearOffers(): void {
  if (typeof window === 'undefined') return
  try { window.localStorage.removeItem(OFFER_OUTBOX) } catch { /* quota or privacy mode */ }
}
