/**
 * The offering resolver — one door onto every medium.
 *
 * Callers name a medium and get an Offering back, or nothing. Nothing is the
 * important half: the whole design rests on a reply being *real*, and the only way
 * that stays true is for the failure to be ordinary and visible rather than
 * papered over. A catalogued medium fails by finding no match; a composed medium
 * fails performability; a library medium fails because the reader has never read
 * anything like it; the open medium fails by naming a category instead of a
 * thing. All four end up in the same place — a recorded miss.
 *
 * Adding a medium means a registry entry in lib/correlate/media.ts plus a case
 * here. Nothing else in the engine learns about it.
 */

import type { MediumId, Offering, ReplyPlan } from '@/lib/correlate/types'
import { getMedium, isComposed, isOpen } from '@/lib/correlate/media'
import {
  applyScopeToQuery, describeScopeMiss, satisfiesScope, type Scopes,
} from '@/lib/correlate/scope'
import { OfferingError } from './shared'
import { lookupMusic, resolveMusic, searchMusic } from './music'
import { lookupArtwork, resolveArtwork, searchArtwork } from './artwork'
import { lookupPassage, resolvePassage, searchPassages } from './passage'
import { lookupScene, resolveScene, searchScenes } from './scene'
import { isKnowledge, lookupKnowledge, resolveKnowledge, searchKnowledge } from './knowledge'
import { composeOffering, type ComposedInput } from './composed'
import { composeOpen } from './open'

export { OfferingError } from './shared'
export { composeOffering, checkPerformability, vocabularyFor, PROBLEM_COPY } from './composed'
export { composeOpen, checkOpen, OPEN_PROBLEM_COPY } from './open'

/** Everything a resolver might need that is not the query itself. */
export interface OfferingContext {
  /** Required for the `passage` medium; that library is private to one person. */
  userId?: string
  /**
   * Which region of each medium the partner may reach into (lib/correlate/scope.ts).
   *
   * Does two things, and they are separate: the chosen options' search terms are
   * folded into the query so the restriction reaches the provider, and the
   * resolved offering is checked against the enforceable facets so one that slips
   * through is treated as a miss. A miss is all it is — the caller's retry stage
   * already knows what to do with one.
   */
  scopes?: Scopes
  /**
   * Called when a reply was real but outside the player's scope.
   *
   * The caller needs this, not just the log. A scope miss and a search miss both
   * resolve to null, but they call for different corrections: "nothing matched
   * what you named" tells an interpreter to name something else, which is the
   * wrong advice when what it named existed and was simply a stretch for the
   * arms in a game narrowed to legs. Told the actual reason, the retry moves;
   * told the generic one, it rewrites the same reply.
   */
  onScopeMiss?: (reason: string) => void
  /**
   * The open medium only: the kind of thing the player asked for.
   *
   * Carried here rather than on the plan because it is a property of the
   * *request*, not of the item — every item in one set shares it, and the
   * interpreter is told it rather than choosing it. Same division `scopes`
   * observes for the same reason: what the caller narrowed, not what the model
   * proposed.
   */
  openKind?: string
}

/** Search a medium for offerings a player can choose from. */
export async function searchOfferings(
  medium: MediumId,
  q: string,
  ctx: OfferingContext = {},
  limit?: number,
): Promise<Offering[]> {
  switch (medium) {
    case 'music':   return searchMusic(q, limit)
    case 'artwork': return searchArtwork(q, limit)
    case 'scene':   return searchScenes(q, limit)
    case 'passage':
      if (!ctx.userId) throw new OfferingError('Sign in to offer a passage from your library.', 401, 'Your library')
      return searchPassages(ctx.userId, q, limit)
    default:
      // The knowledge media share one resolver and differ only by scope, so they
      // are matched by predicate rather than by four near-identical cases.
      if (isKnowledge(medium)) return searchKnowledge(medium, q, limit)
      // Composed media have nothing to search. Returning empty rather than
      // throwing keeps a picker that asks every enabled medium simple.
      return []
  }
}

/**
 * Re-fetch one offering by id.
 *
 * The turn route calls this instead of trusting an offering body from the client:
 * for a catalogued medium the server is what decides which record a move is, and
 * for a passage it is also the authorisation check.
 */
export async function lookupOffering(
  medium: MediumId,
  id: string,
  ctx: OfferingContext = {},
): Promise<Offering | null> {
  switch (medium) {
    case 'music':   return lookupMusic(id)
    case 'artwork': return lookupArtwork(id)
    case 'scene':   return lookupScene(id)
    case 'passage':
      if (!ctx.userId) return null
      return lookupPassage(ctx.userId, id)
    default:
      if (isKnowledge(medium)) return lookupKnowledge(medium, id)
      return null
  }
}

/**
 * Turn an interpreter's reply plan into a real offering.
 *
 * A composed plan is built and performability-checked; a catalogued plan is
 * searched. Either can come back null, and a null here is a miss, not an error —
 * the turn is still recorded so the reach stays legible.
 */
export async function resolveReply(
  plan: ReplyPlan,
  exclude: string[] = [],
  ctx: OfferingContext = {},
): Promise<Offering | null> {
  const medium = getMedium(plan.medium)
  if (!medium) return null

  const scopes = ctx.scopes ?? {}

  /**
   * A reply the player's scope excludes is a miss, not an error.
   *
   * Same treatment an unperformable composed reply gets, and for the same
   * reason: the interpreter produced something the rules do not admit, so the
   * turn has not been answered yet and the caller should ask again. Logged
   * because it is worth knowing how often a scope is being missed — a facet the
   * model cannot hit is a facet whose prompt wording is wrong.
   */
  const inScope = (o: Offering | null): Offering | null => {
    if (!o) return null
    if (satisfiesScope(o, scopes)) return o
    const why = describeScopeMiss(o, scopes)
    console.warn(`[correlate] reply out of scope: ${why}`)
    ctx.onScopeMiss?.(why)
    return null
  }

  /*
   * BEFORE the composed branch, which it would otherwise fall into.
   *
   * `isComposed` is true of the open medium — it has no catalogue, so it could
   * hardly be anything else — and the branch below requires `plan.composed.steps`
   * and performability-checks them. An item in a kind the player named is not an
   * action and has no steps, so every one of them would have failed that check
   * and come back as a miss. Ordered above rather than excluded below, so the
   * reason sits where the mistake would be made.
   */
  if (isOpen(plan.medium)) {
    if (!plan.open) return null
    const built = composeOpen({
      kind: ctx.openKind ?? '',
      title: plan.open.title,
      body: plan.open.body,
      framing: plan.framing,
    })
    // A refusal here is a miss, exactly as an unperformable gesture is: the
    // setter wrote a category rather than a thing, so the item has not been
    // written yet and the caller should ask again.
    return built.ok ? inScope(built.offering) : null
  }

  if (isComposed(plan.medium)) {
    if (!plan.composed) return null
    const input: ComposedInput = {
      medium: plan.medium,
      title: plan.composed.title,
      steps: plan.composed.steps ?? [],
      framing: plan.framing,
      intent: plan.composed.intent === 'invited' ? 'invited' : 'shown',
    }
    const built = composeOffering(input)
    // A composed reply that fails performability is exactly as much of a miss as
    // a search that found nothing. The interpreter wrote something undoable.
    return built.ok ? inScope(built.offering) : null
  }

  if (!plan.query?.trim()) return null

  // Fold the scope's search terms into the query before it reaches the provider.
  // For a guided facet this is the only mechanism there is — nothing can verify
  // that a Deezer track is jazz, but asking for jazz reliably returns jazz.
  const query = applyScopeToQuery(plan.medium, plan.query, scopes)

  let found: Offering | null = null
  switch (plan.medium) {
    case 'music':   found = await resolveMusic(query, exclude); break
    case 'artwork': found = await resolveArtwork(query, exclude); break
    case 'scene':   found = await resolveScene(query, exclude); break
    case 'passage':
      found = ctx.userId ? await resolvePassage(ctx.userId, query, exclude) : null
      break
    default:
      if (!isKnowledge(plan.medium)) return null
      found = await resolveKnowledge(plan.medium, query, exclude)
      break
  }

  found = inScope(found)

  // The interpreter's framing overrides the provider's default, because the
  // framing is the part it actually chose.
  if (found && plan.framing?.trim()) {
    found = { ...found, framing: plan.framing.trim() }
  }
  return found
}
