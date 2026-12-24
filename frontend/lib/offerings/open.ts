/**
 * The open medium — a kind of thing the player named, written on the spot.
 *
 * Every other medium answers "what is this offering?" before anybody plays:
 * music is a record in Deezer, a theorem is an article in Wikipedia, a stretch is
 * an action with steps. This one does not. The player types a kind — recipes,
 * buildings, chess games, knots, constellations — and the setter writes items in
 * it. So there is no catalogue to miss against and no body to perform, which
 * removes BOTH of the guards the rest of this directory relies on.
 *
 * ── WHAT REPLACES THEM ────────────────────────────────────────────────────
 *
 * Not nothing, and not a judgement of quality. The same structural bargain
 * `checkPerformability` strikes, in the shape this content can take: a title, a
 * body concrete enough to be about one particular thing, and a framing. Steps are
 * dropped because a building is not an action — asking for ordered instructions
 * to a cathedral produces worse writing, not safer writing — and the body
 * requirement does the work instead. "A cathedral with an unusual west front" is
 * refused for the same reason "a movement expressing longing" is: it is a
 * category, not a thing, and a player handed three of them has been handed a set
 * with no items in it.
 *
 * ── WHAT IS NOT GUARDED, SAID PLAINLY ─────────────────────────────────────
 *
 * Whether the thing is REAL. There is no catalogue, so nothing here can tell an
 * existing building from an invented one, and `answersQuery` — the predicate the
 * set route uses to refuse a substituted record — has nothing to compare against.
 * This is the cost of the medium and it is paid rather than hidden: an item here
 * is `origin: 'composed'`, which every card in the UI already renders as authored
 * rather than looked up, and the set prompt tells the setter to compose openly
 * instead of asserting famous particulars it cannot check. A set of three
 * invented recipes is a playable set; a set of three invented recipes presented
 * as recipes from real cookbooks is the thing this arrangement refuses.
 */

import type { MediumId, Offering } from '@/lib/connection/types'
import { composedId } from './shared'

/**
 * The medium id, written out rather than imported from `OPEN_MEDIUM`.
 *
 * Not an oversight and not a second source of truth — `connection-logic.mjs`
 * asserts the two are equal, which is a stronger guard than an import because it
 * fails loudly rather than drifting. The reason it is written out is that every
 * module in this directory except `index.ts` reaches lib/connection through
 * `import type` only, which erases: that is what lets the test harness transpile
 * them to CommonJS without path mapping, and a runtime `@/lib/connection/media`
 * here would put this file beyond the only tests that check its guard.
 *
 * `OPEN_MEDIUM` remains the name every CALLER uses. This is the one file that
 * cannot say it.
 */
const OPEN: MediumId = 'other'

export interface OpenInput {
  /** The kind the player named — "recipes", "chess games". Stored, not validated. */
  kind: string
  title: string
  /** What it actually is, concretely. One short paragraph, not instructions. */
  body: string
  framing: string
}

/** Why an open offering was refused. */
export type OpenProblem = 'no-title' | 'no-body' | 'thin-body' | 'no-framing'

export const OPEN_PROBLEM_COPY: Record<OpenProblem, string> = {
  'no-title': 'Name the particular thing, so it can be referred to later.',
  'no-body': 'Say what it actually is. A kind of thing is not a thing.',
  'thin-body': 'Too thin to be about one particular thing — say what is specifically true of this one.',
  'no-framing': 'Say which part of it is in play. Nothing else here can tell the player that.',
}

/**
 * Long enough that a category cannot pass as a particular, short enough that it
 * is not a length contest.
 *
 * Tuned to the same place MIN_STEP_CHARS is tuned to and for the same reason: it
 * is a floor under specificity, not a target. "A Gothic cathedral" is 20
 * characters and is a category; the floor catches it. Nothing stops a setter
 * padding to 80 characters of mush, which is why this is the *structural* half of
 * the guard and the prompt carries the rest — a threshold that tried to measure
 * quality would only teach a model to pad.
 */
const MIN_BODY_CHARS = 80

export function checkOpen(input: OpenInput): OpenProblem[] {
  const problems: OpenProblem[] = []
  const body = (input.body ?? '').trim()

  if (!input.title?.trim()) problems.push('no-title')
  if (!body) problems.push('no-body')
  else if (body.length < MIN_BODY_CHARS) problems.push('thin-body')
  if (!input.framing?.trim()) problems.push('no-framing')

  return problems
}

/**
 * Build an Offering in the open medium, or explain why it cannot be one.
 *
 * Same discriminated-result shape as `composeOffering`, deliberately: the set
 * route handles a refusal from either by putting the item on the not-found list
 * and re-asking, so the two have to be interchangeable at that call site.
 *
 * No `steps` and no `intent`. Both are optional on `Offering` and both would be
 * lies here — see the header, and the note on `OfferingOrigin` in
 * lib/connection/types.ts, which carries the same exception so that a reader who
 * finds it there is not left thinking this medium forgot something.
 */
export function composeOpen(
  input: OpenInput,
): { ok: true; offering: Offering } | { ok: false; problems: OpenProblem[] } {
  const problems = checkOpen(input)
  if (problems.length > 0) return { ok: false, problems }

  const title = input.title.trim()
  const body = input.body.trim()
  const kind = (input.kind ?? '').trim()

  return {
    ok: true,
    offering: {
      medium: OPEN,
      /*
       * The kind is NOT in the id, and the exclusion set is why.
       *
       * `composedId` exists to make "the same authored thing twice" collide, and
       * two sets asked for in different kinds that both name the Hagia Sophia are
       * the same offering — a player who has already met it should not meet it
       * again because they typed "buildings" the first time and "domes" the
       * second. The kind describes the request; the id describes the thing.
       */
      id: composedId(OPEN, title),
      title,
      // Null, like every composed medium. There is no author to credit: the text
      // was written here, and crediting it to anyone is the dishonesty the header
      // is about.
      attribution: null,
      framing: input.framing.trim(),
      // Text is the only honest rendering of something nobody catalogued.
      perceptible: { kind: 'text', body },
      sourceUrl: null,
      origin: 'composed',
      // The kind is kept because it is the only record of what was asked for.
      // Nothing reads it yet; a set laid six months ago in "chess games" is
      // otherwise indistinguishable from one laid in "knots", and the request is
      // the most interesting fact about an item in this medium.
      meta: kind ? { kind } : {},
    },
  }
}
