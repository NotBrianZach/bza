/**
 * Where should a group of people meet?
 *
 * ── THE QUESTION HAS THREE ANSWERS AND THAT IS THE FEATURE ────────────────
 *
 * "Find the midpoint" sounds like one calculation. It is at least three, they
 * disagree whenever anybody is further out than the rest, and which one you
 * want is a decision about FAIRNESS that no amount of arithmetic settles:
 *
 *   centroid       — minimises the sum of SQUARED distances. It is the mean,
 *                    it is what everybody writes first, and it is almost never
 *                    what anybody wants: squaring makes one distant friend
 *                    drag the meeting point towards themselves far harder than
 *                    their single journey justifies.
 *
 *   fairest-total  — minimises the SUM of distances. The geometric median, or
 *                    Weber point. Least collective travel, which is the right
 *                    answer when the group is paying for petrol together or
 *                    when you care about carbon. It is robust: moving one
 *                    person further away barely shifts it, because it responds
 *                    to direction rather than magnitude.
 *
 *   fairest-worst  — minimises the MAXIMUM distance. The 1-centre. Nobody has
 *                    an awful journey, at the cost of everybody having a
 *                    slightly worse one. The right answer when the constraint
 *                    is "Sam will not come if it is over an hour".
 *
 * A tool that silently picks one of these and calls it "the midpoint" is
 * hiding the only interesting decision in the problem. So all three are
 * computed, the per-person journeys are reported for each, and the choice is
 * put to the group.
 *
 * ── WEIGHTS ARE HOW FAIRNESS SURVIVES PAST ONE MEETING ────────────────────
 *
 * Every solver takes a weight per person, and a weight is a multiplier on how
 * much that person's journey counts. Two things it is genuinely for:
 *
 *   - Somebody without a car, or with a pushchair, or on crutches. Their
 *     kilometre costs more than yours and the arithmetic should say so.
 *   - Rotation. Whoever travelled furthest last time is weighted up this time,
 *     so the burden moves around the group instead of landing permanently on
 *     whoever lives awkwardly. One meeting cannot be fair to everyone; a
 *     SEQUENCE of them can be, and that is an easier problem than it looks.
 *
 * ── IT IS A SPHERE, AND THE SHORTCUTS ARE WRONG IN KNOWN PLACES ───────────
 *
 * Averaging latitude and longitude as plain numbers is the obvious
 * implementation and it fails in two ways that are easy to never notice: it
 * distorts badly away from the equator, and it is catastrophically wrong
 * across the antimeridian, where the mean of +179° and −179° is 0° — a point
 * in West Africa for two people in Fiji.
 *
 * So positions become unit vectors in 3D, averaging happens there, and the
 * result is projected back. Distances are haversine throughout. None of this
 * matters for four friends meeting in one city, which is the common case; it
 * costs about fifteen lines, and the alternative is a bug that waits for the
 * first group that straddles the date line.
 *
 * ── STRAIGHT LINES ARE NOT JOURNEYS ───────────────────────────────────────
 *
 * Everything here is great-circle distance, which ignores roads, rivers,
 * traffic and the fact that the train only goes one way. It is a good proxy
 * and it is not a routing engine, and the UI says so rather than implying a
 * precision this does not have. Swapping in a real travel-time matrix later
 * changes `distanceKm` and nothing else — every solver below is written
 * against that one function on purpose.
 */

export interface LatLon {
  lat: number
  lon: number
}

export interface Person extends LatLon {
  /** Stable identity, so results can be matched back to a row in the UI. */
  id: string
  label: string
  /**
   * How much this person's distance counts. 1 is ordinary.
   *
   * Above 1 pulls the meeting point towards them. See the note above on
   * rotation and on people for whom a kilometre genuinely costs more.
   */
  weight?: number
}

/** Which notion of fair the group chose. */
export type Criterion = 'centroid' | 'fairest-total' | 'fairest-worst'

export const CRITERIA: { id: Criterion; label: string; blurb: string }[] = [
  {
    id: 'fairest-total',
    label: 'Least total travel',
    blurb: 'The smallest number of miles between everybody. Best when you are sharing the cost.',
  },
  {
    id: 'fairest-worst',
    label: 'No awful journeys',
    blurb: 'Makes the longest single trip as short as it can be. Best when one person is the holdout.',
  },
  {
    id: 'centroid',
    label: 'Plain average',
    blurb: 'The mean position. Shown for comparison — it over-weights whoever is furthest out.',
  },
]

const EARTH_RADIUS_KM = 6371.0088
const toRad = (deg: number) => (deg * Math.PI) / 180
const toDeg = (rad: number) => (rad * 180) / Math.PI

/**
 * Great-circle distance in kilometres.
 *
 * The one function every solver below measures with, so that replacing it with
 * a real travel-time lookup is a single change rather than an archaeology
 * project.
 */
export function distanceKm(a: LatLon, b: LatLon): number {
  const dLat = toRad(b.lat - a.lat)
  const dLon = toRad(b.lon - a.lon)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

/**
 * The same longitude, written so it is within half a turn of `origin`.
 *
 * For drawing. A flat map reads 179 and -179 as opposite edges, so a line
 * between them crosses the planet; -179 near 179 is 181, which does not.
 */
export function lonNear(lon: number, origin: number): number {
  return lon - 360 * Math.round((lon - origin) / 360)
}

type Vec3 = [number, number, number]

function toVec(p: LatLon): Vec3 {
  const lat = toRad(p.lat)
  const lon = toRad(p.lon)
  const c = Math.cos(lat)
  return [c * Math.cos(lon), c * Math.sin(lon), Math.sin(lat)]
}

function fromVec(v: Vec3): LatLon {
  const [x, y, z] = v
  const len = Math.hypot(x, y, z)
  if (len === 0) return { lat: 0, lon: 0 }
  return {
    lat: toDeg(Math.asin(z / len)),
    lon: toDeg(Math.atan2(y, x)),
  }
}

const weightOf = (p: Person) => (typeof p.weight === 'number' && p.weight > 0 ? p.weight : 1)

/**
 * The weighted mean position.
 *
 * Averaged as 3D vectors and projected back, which is what makes it correct
 * across the antimeridian and away from the equator. The degenerate case —
 * people exactly antipodal, whose vectors cancel to the origin — has no mean
 * direction at all, and `fromVec` answers (0,0) rather than NaN so the caller
 * gets a point it can show and reject rather than a crash.
 */
export function centroid(people: Person[]): LatLon {
  if (!people.length) throw new Error('centroid needs at least one person')
  let x = 0, y = 0, z = 0
  for (const p of people) {
    const w = weightOf(p)
    const [vx, vy, vz] = toVec(p)
    x += vx * w; y += vy * w; z += vz * w
  }
  return fromVec([x, y, z])
}

/**
 * The point with the least TOTAL travel — the weighted geometric median.
 *
 * Weiszfeld's algorithm, on the sphere: step towards the weighted average of
 * everyone's position with each person's influence divided by how far away
 * they already are, renormalise onto the sphere, repeat. Converges fast for
 * the sizes this is ever used at, and it is the standard method for a problem
 * that has no closed form — famously none even for four points.
 *
 * THE DIVISION BY ZERO IS A REAL CASE, NOT A THEORETICAL ONE. The iterate
 * landing exactly on a person is what happens when that person IS the answer,
 * which for an odd group clustered around one house is common. `EPS` keeps the
 * step finite; the alternative, special-casing it, converges to the same place
 * with more code.
 */
export function geometricMedian(
  people: Person[],
  opts: { iterations?: number; toleranceKm?: number } = {},
): LatLon {
  if (!people.length) throw new Error('geometricMedian needs at least one person')
  if (people.length === 1) return { lat: people[0].lat, lon: people[0].lon }

  const iterations = opts.iterations ?? 128
  const toleranceKm = opts.toleranceKm ?? 0.001
  const EPS = 1e-9

  let current = centroid(people)
  for (let i = 0; i < iterations; i++) {
    let x = 0, y = 0, z = 0, denom = 0
    for (const p of people) {
      const d = Math.max(distanceKm(current, p), EPS)
      const w = weightOf(p) / d
      const [vx, vy, vz] = toVec(p)
      x += vx * w; y += vy * w; z += vz * w
      denom += w
    }
    if (denom === 0) break
    const next = fromVec([x / denom, y / denom, z / denom])
    const moved = distanceKm(current, next)
    current = next
    if (moved < toleranceKm) break
  }
  return current
}

/**
 * The point whose WORST journey is shortest — the weighted 1-centre.
 *
 * Found by a shrinking step rather than exactly: start at the mean, repeatedly
 * move a little towards whoever currently has it worst, and halve the step.
 * It converges on the 1-centre because the objective — the maximum — is
 * convex, so walking downhill from any start arrives.
 *
 * An exact method exists (Welzl's, via the smallest enclosing circle) and is
 * not used, deliberately: it is written for the plane, the spherical version
 * is fiddly, and it does not take weights at all. This one does both for a
 * dozen lines, and "within a few metres" is a precision no group planning
 * dinner can act on anyway.
 *
 * The weight DIVIDES the distance here rather than multiplying it, and that is
 * not a sign error. A person weighted 2 is one for whom a kilometre costs
 * double, so the point they are "effectively" at is twice as far — which makes
 * them the worst case sooner, and pulls the answer towards them. Same
 * direction of effect as in the total-travel solver, arrived at differently
 * because this objective is a maximum rather than a sum.
 */
export function minimaxCenter(
  people: Person[],
  opts: { iterations?: number } = {},
): LatLon {
  if (!people.length) throw new Error('minimaxCenter needs at least one person')
  if (people.length === 1) return { lat: people[0].lat, lon: people[0].lon }

  const iterations = opts.iterations ?? 200
  let current = centroid(people)

  // A quarter of the way towards the worst-off person to begin with: big
  // enough to cross the whole arrangement in a few moves, small enough not to
  // overshoot it. The 0.9 decay below is what turns that into convergence.
  let step = 0.25
  for (let i = 0; i < iterations; i++) {
    let worst = people[0]
    let worstCost = -1
    for (const p of people) {
      const cost = distanceKm(current, p) * weightOf(p)
      if (cost > worstCost) { worstCost = cost; worst = p }
    }
    // Move a fraction of the way towards the worst-off person, in 3D so the
    // move is along the sphere rather than through it.
    const [cx, cy, cz] = toVec(current)
    const [wx, wy, wz] = toVec(worst)
    current = fromVec([
      cx + (wx - cx) * step,
      cy + (wy - cy) * step,
      cz + (wz - cz) * step,
    ])
    step *= 0.9
  }
  return current
}

export interface Journey {
  id: string
  label: string
  km: number
  /** What this journey costs once the person's weight is applied. */
  weightedKm: number
}

export interface MeetingPoint {
  criterion: Criterion
  point: LatLon
  journeys: Journey[]
  totalKm: number
  maxKm: number
  /**
   * Longest journey minus shortest, which is the number an argument is
   * actually about. Two options with the same total can be very different
   * here, and this is the column that shows it.
   */
  spreadKm: number
}

/** Who travels how far to a given point, and the three numbers that compare options. */
export function summarise(point: LatLon, people: Person[], criterion: Criterion): MeetingPoint {
  const journeys: Journey[] = people.map(p => {
    const km = distanceKm(point, p)
    return { id: p.id, label: p.label, km, weightedKm: km * weightOf(p) }
  })
  const kms = journeys.map(j => j.km)
  return {
    criterion,
    point,
    journeys,
    totalKm: kms.reduce((a, b) => a + b, 0),
    maxKm: kms.length ? Math.max(...kms) : 0,
    spreadKm: kms.length ? Math.max(...kms) - Math.min(...kms) : 0,
  }
}

/** All three answers, so the group can see what the choice costs. */
export function meetingOptions(people: Person[]): Record<Criterion, MeetingPoint> {
  return {
    'fairest-total': summarise(geometricMedian(people), people, 'fairest-total'),
    'fairest-worst': summarise(minimaxCenter(people), people, 'fairest-worst'),
    centroid: summarise(centroid(people), people, 'centroid'),
  }
}

/**
 * ── WHEN ONE MEETING IS THE WRONG ANSWER ──────────────────────────────────
 *
 * Every function above assumes the group should meet in ONE place. For a
 * group spread across a country that assumption is the problem, not the
 * arrangement: the best single point is a four-hour drive for everybody and
 * the honest recommendation is two meetings, or a different week.
 *
 * So: split the group into `k` clusters, solve each one, and report what the
 * split saves. Lloyd's algorithm with the geometric median as the centre —
 * k-medians rather than k-means, for the same reason the headline answer is a
 * median: squared distance punishes the far-out member twice over.
 *
 * `seedIndices` makes it deterministic. The usual k-means++ seeding wants a
 * random draw, and a planner that proposed a different split each time you
 * looked at it would be impossible to trust or to discuss; so the seeds are
 * the furthest-apart members, chosen greedily, which is both reproducible and
 * a good start.
 */
export interface Cluster {
  members: Person[]
  meeting: MeetingPoint
}

export function splitGroup(people: Person[], k: number, criterion: Criterion = 'fairest-total'): Cluster[] {
  if (k < 1) throw new Error('splitGroup needs k >= 1')
  if (people.length <= k) return people.map(p => ({ members: [p], meeting: summarise(p, [p], criterion) }))

  // Greedy furthest-point seeding: the first seed is whoever is furthest from
  // the group's mean, and each next seed is whoever is furthest from every
  // seed so far. Deterministic, and it starts the clusters apart rather than
  // on top of each other.
  const mean = centroid(people)
  const seeds: Person[] = []
  let first = people[0]
  let firstD = -1
  for (const p of people) {
    const d = distanceKm(mean, p)
    if (d > firstD) { firstD = d; first = p }
  }
  seeds.push(first)
  while (seeds.length < k) {
    let best = people[0]
    let bestD = -1
    for (const p of people) {
      if (seeds.includes(p)) continue
      const d = Math.min(...seeds.map(s => distanceKm(s, p)))
      if (d > bestD) { bestD = d; best = p }
    }
    seeds.push(best)
  }

  let centres: LatLon[] = seeds.map(s => ({ lat: s.lat, lon: s.lon }))
  let assignment: number[] = []

  for (let iter = 0; iter < 64; iter++) {
    const next = people.map(p => {
      let bestI = 0
      let bestD = Infinity
      centres.forEach((c, i) => {
        const d = distanceKm(c, p)
        if (d < bestD) { bestD = d; bestI = i }
      })
      return bestI
    })
    const stable = next.length === assignment.length && next.every((v, i) => v === assignment[i])
    assignment = next
    if (stable && iter > 0) break
    centres = centres.map((c, i) => {
      const members = people.filter((_, idx) => assignment[idx] === i)
      // An emptied cluster keeps its previous centre rather than collapsing.
      // Dropping it would silently return fewer groups than were asked for.
      return members.length ? geometricMedian(members) : c
    })
  }

  return centres.map((_, i) => {
    const members = people.filter((_, idx) => assignment[idx] === i)
    const point = members.length
      ? (criterion === 'fairest-worst' ? minimaxCenter(members)
        : criterion === 'centroid' ? centroid(members)
        : geometricMedian(members))
      : centres[i]
    return { members, meeting: summarise(point, members, criterion) }
  }).filter(c => c.members.length > 0)
}
