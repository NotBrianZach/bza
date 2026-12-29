import { conceptById, gatingPrerequisitesOf, interferesWith, prerequisitesOf } from '../concepts/registry'
import { conceptHref } from '../concepts/offerings'
import { conceptStrength, introducible, MASTERY_FLOOR, strengthNow, type StrengthTable } from '../concepts/scheduling'
import type { ConceptOntology, WorkedExample } from '../concepts/types'
import { connectionsFor, type KnownConcept, type Reading, type ReadingRow } from './connections'

/**
 * From something a reader wants to understand, back to where to start.
 *
 * Pure, and it only reads. A maths goal walks the atlas's own prerequisites and
 * uses the practice engine's strengths and gates as they are. Any other goal walks
 * the "depends on" links the reader kept, and says nothing about how well they
 * know it, for nothing here could tell.
 *
 * What a reader's books lean on is shown beside a maths step as advice. It is
 * never walked, so it cannot add a step, reorder one or lock one. Links across
 * books are not read here at all.
 */

export interface Walk {
  /** What has to come first, first. The goal is last. */
  order: string[]
  /** Reached, and not walked past. */
  held: string[]
  /** Each is a set of things that all depend on each other. */
  loops: string[][]
}

/** Every step once, each after what it needs. One line of ideas is finished before the next is begun. */
export function walkBack(goal: string, needs: (id: string) => string[], isHeld: (id: string) => boolean): Walk {
  const order: string[] = [], held: string[] = [], loops: string[][] = [], path: string[] = []
  const met = new Set<string>()
  const visit = (id: string) => {
    if (path.includes(id)) { loops.push(path.slice(path.indexOf(id))); return }
    if (met.has(id)) return
    met.add(id)
    if (isHeld(id)) { held.push(id); return }
    path.push(id)
    needs(id).forEach(visit)
    path.pop()
    order.push(id)
  }
  visit(goal)
  return { order, held, loops }
}

/** One "depends on" link the reader kept, with a passage behind it that still stands, or that they drew. */
export interface Lean {
  from: string
  to: string
  fromConcept: string | null
  toConcept: string | null
  toTitle: string
}
export interface Passage extends Pick<Reading, 'href' | 'section' | 'page' | 'excerpt' | 'predicate'> { book: string }
export interface Step {
  id: string
  name: string
  /** Its place in the maths atlas, for a maths step. */
  href: string | null
  /** What in this plan needs it. Empty for the goal. */
  why: string[]
  /** later: something it needs is not strong yet. claimed: the reader said they know it. ungraded: there is no way to tell. */
  state: 'open' | 'claimed' | 'later' | 'ungraded'
  waitingFor: string[]
  /** What to start with. Null is a gap: nothing here teaches it. */
  start: 'passage' | 'example' | 'practice' | null
  passage: Passage | null
  example: WorkedExample | null
  practiceHref: string | null
  /** Easily confused with these, which are also in the plan. */
  apart: string[]
  /** What the reader's own books lean on for this. Advice only. */
  leans: { id: string; title: string }[]
  /** Where the maths atlas has its own plan for this. */
  planHref: string | null
}
export interface Curriculum {
  goal: { id: string; name: string }
  kind: 'maths' | 'own'
  steps: Step[]
  /** Strong enough now to build on, so not walked past. */
  held: string[]
  loops: string[][]
}

export const planHref = (concept: string) => `/knowledge?plan=${encodeURIComponent(concept)}`
const unique = <T>(list: T[]) => [...new Set(list)]

export function mathsPlan(o: ConceptOntology, goal: string, given: {
  strengths: StrengthTable
  /** Said to be known, and not yet shown or withdrawn. */
  claimed: ReadonlySet<string>
  rows: ReadingRow[]
  leans: Lean[]
  known: ReadonlyMap<string, KnownConcept>
  now: Date
}): Curriculum | null {
  const wanted = conceptById(o, goal)
  if (!wanted) return null
  const { strengths, claimed, now } = given
  const name = (id: string) => conceptById(o, id)?.name ?? id
  const strong = (id: string) => conceptStrength(o, strengths, id, now) >= MASTERY_FLOOR
  const { order, held, loops } = walkBack(goal, id => prerequisitesOf(o, id), strong)
  const inPlan = new Set([...order, ...held])

  const steps = order.map((id): Step => {
    const books = connectionsFor(given.known.get(id) ?? { id, name: name(id), practiceHref: null }, given.rows, 'loaded')
    const book = books.readings[0]
    const points = [...conceptById(o, id)!.knowledgePoints].sort((a, b) => a.position - b.position)
    // The first point not yet strong: the one practice would come to.
    const point = points.find(p => !strengths[p.id] || strengthNow(strengths[p.id], now) < MASTERY_FLOOR) ?? points[0]
    const open = introducible(o, strengths, id, now, claimed)
    const leans = given.leans.filter(l => l.fromConcept === id && l.toConcept !== id && !(l.toConcept && inPlan.has(l.toConcept)))
    return {
      id, name: name(id), href: conceptHref({ id, practisable: false }),
      why: order.filter(x => prerequisitesOf(o, x).includes(id)).map(name),
      state: claimed.has(id) ? 'claimed' : open ? 'open' : 'later',
      waitingFor: open ? [] : gatingPrerequisitesOf(o, id).filter(p => !strong(p)).map(name),
      start: book ? 'passage' : point ? 'example' : books.practiceHref ? 'practice' : null,
      passage: book ? { ...book.passages[0], book: book.title } : null,
      example: point?.workedExample ?? null,
      practiceHref: books.practiceHref,
      apart: interferesWith(o, id).filter(x => order.includes(x)).map(name),
      leans: unique(leans.map(l => l.to)).map(to => ({ id: to, title: leans.find(l => l.to === to)!.toTitle })),
      planHref: null,
    }
  })
  return { goal: { id: goal, name: wanted.name }, kind: 'maths', steps, held: held.map(name), loops: loops.map(l => l.map(name)) }
}

export interface OwnIdea { id: string; title: string; concept: string | null }

/** Which of the reader's ideas a plan for this one comes to. */
export const ownWalk = (goal: OwnIdea, leans: Lean[], known: ReadonlyMap<string, KnownConcept>): Walk => {
  // An idea the atlas has is a step here, but what comes before it is the atlas's to say.
  const atlas = new Set(leans.filter(l => l.toConcept && known.has(l.toConcept)).map(l => l.to))
  return walkBack(goal.id, id => (atlas.has(id) && id !== goal.id ? [] : unique(leans.filter(l => l.from === id).map(l => l.to))), () => false)
}

export function ownPlan(goal: OwnIdea, leans: Lean[], passages: ReadonlyMap<string, Passage>, known: ReadonlyMap<string, KnownConcept>): Curriculum {
  const { order, loops } = ownWalk(goal, leans, known)
  const title = (id: string) => (id === goal.id ? goal.title : leans.find(l => l.to === id)!.toTitle)
  const steps = order.map((id): Step => {
    const concept = id === goal.id ? goal.concept : leans.find(l => l.to === id)!.toConcept
    const passage = passages.get(id) ?? null
    return {
      id, name: title(id), href: null, why: unique(leans.filter(l => l.to === id && l.from !== id && order.includes(l.from)).map(l => title(l.from))),
      state: 'ungraded', waitingFor: [], start: passage ? 'passage' : null, passage, example: null, practiceHref: null, apart: [], leans: [],
      planHref: concept && known.has(concept) ? planHref(concept) : null,
    }
  })
  return { goal: { id: goal.id, name: goal.title }, kind: 'own', steps, held: [], loops: loops.map(l => l.map(title)) }
}
