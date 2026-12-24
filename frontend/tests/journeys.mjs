#!/usr/bin/env node
/**
 * Checks on learning journeys — both halves, because they fail differently.
 *
 * A journey is two things at once: a hand-authored document that refers to
 * concepts by string id, and a resolver that turns a destination into an
 * ordered path with progress on it. The document fails by typo and the
 * resolver fails by logic, so both are covered here rather than trusting the
 * atlas suite to notice a journey pointing at nothing.
 *
 * The logic half runs against a SYNTHETIC graph. That is deliberate: the real
 * atlas moves, and an assertion like "this journey has nine steps" would be a
 * test of today's content rather than of the walk. The content assertions are
 * the ones that must hold for ANY content — every id resolves, every
 * destination is teachable, every milestone is on its own route.
 *
 * Run: node tests/journeys.mjs      (from frontend/)
 */

import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const FRONTEND = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const outDir = mkdtempSync(join(tmpdir(), 'journeys-'))

/**
 * Same tolerant build as tests/atlas.mjs, for the same reason.
 *
 * tsc exits non-zero because `types.ts` and `registry.ts` import
 * `@/lib/connection/scope` for a type and the alias is not configured in this
 * bare invocation. The import is `import type`, so it is erased from the emit
 * and nothing is missing. Only an absent emit is fatal, which the require
 * below would report.
 */
function build() {
  const tsc = join(FRONTEND, 'node_modules', 'typescript', 'bin', 'tsc')
  try {
    execFileSync(process.execPath, [
      tsc,
      join('lib', 'concepts', 'journeys.ts'),
      join('lib', 'concepts', 'atlas.ts'),
      join('lib', 'concepts', 'ontology.ts'),
      join('lib', 'concepts', 'registry.ts'),
      join('lib', 'concepts', 'offerings.ts'),
      '--outDir', outDir,
      '--module', 'commonjs',
      '--target', 'es2020',
      '--moduleResolution', 'node',
      '--esModuleInterop',
      '--skipLibCheck',
      '--rootDir', join(FRONTEND, 'lib'),
    ], { cwd: FRONTEND, stdio: 'pipe' })
  } catch (e) {
    const out = `${e.stdout ?? ''}${e.stderr ?? ''}`
    if (out.trim()) console.error(out.trim())
  }
}

build()
const req = createRequire(import.meta.url)
writeFileSync(join(outDir, 'package.json'), JSON.stringify({ type: 'commonjs' }))

const J = req(join(outDir, 'concepts', 'journeys.js'))
const { MATHEMATICS } = req(join(outDir, 'concepts', 'atlas.js'))
const R = req(join(outDir, 'concepts', 'registry.js'))

// ── harness ──────────────────────────────────────────────────────────────────

let passed = 0
const failures = []
let current = ''
function test(name, fn) {
  current = name
  try { fn(); passed++ } catch (e) { failures.push(`${name}: ${e.message}`) }
}
function assert(cond, msg) { if (!cond) throw new Error(msg ?? 'assertion failed') }
function eq(a, b, msg) {
  if (a !== b) throw new Error(`${msg ?? current} — expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`)
}

const FLOOR = 0.8

// ═══════════════════════════════════════════════════════════════════════════
// The document: the shipped journeys against the real atlas
// ═══════════════════════════════════════════════════════════════════════════

test('the shipped journeys have no editorial faults', () => {
  const problems = J.journeyProblems(MATHEMATICS, J.JOURNEYS)
  assert(problems.length === 0, `\n    ${problems.join('\n    ')}`)
})

test('every journey ends somewhere a learner can arrive', () => {
  // The one that makes a journey a goal rather than a gesture. A destination
  // with no knowledge points can never be completed by anybody.
  for (const j of J.JOURNEYS) {
    assert(R.isTeachable(MATHEMATICS, j.destination), `${j.id} ends at unteachable ${j.destination}`)
  }
})

test('every journey resolves to at least two steps', () => {
  // One step is not a path. If a destination's chain collapses to itself the
  // journey is a single problem set wearing a narrative.
  for (const j of J.JOURNEYS) {
    const r = J.resolveJourney(MATHEMATICS, j, [], FLOOR)
    assert(r.total >= 2, `${j.id} resolved to ${r.total} step(s)`)
  }
})

test('the shipped set spans short and long', () => {
  // The ask was short AND medium term goals. A list where everything is a
  // fourteen-step commitment has no short term in it, and that is a content
  // regression a count catches and prose does not.
  const lengths = J.JOURNEYS.map(j => J.resolveJourney(MATHEMATICS, j, [], FLOOR).total)
  assert(Math.min(...lengths) <= 4, `nothing short: shortest is ${Math.min(...lengths)}`)
  assert(Math.max(...lengths) >= 8, `nothing substantial: longest is ${Math.max(...lengths)}`)
})

test('milestones appear in the resolved steps, in order', () => {
  // `journeyProblems` checks a milestone is on the route; this checks it
  // actually surfaces, which is a different failure — a milestone attached to
  // a step the resolver dropped would silently vanish from the UI.
  for (const j of J.JOURNEYS) {
    const r = J.resolveJourney(MATHEMATICS, j, [], FLOOR)
    const found = r.steps.filter(s => s.milestone).map(s => s.conceptId)
    for (const m of j.milestones) {
      assert(found.includes(m.conceptId), `${j.id}: milestone ${m.conceptId} did not surface`)
    }
    // The last milestone should be the destination, or the arc ends before
    // the journey does.
    eq(j.milestones[j.milestones.length - 1].conceptId, j.destination,
      `${j.id}: last milestone should be the destination`)
  }
})

test('steps respect prerequisite order', () => {
  // The promise the derived path makes. If a step appeared before something it
  // rests on, the journey would be unwalkable in the order it printed.
  for (const j of J.JOURNEYS) {
    const r = J.resolveJourney(MATHEMATICS, j, [], FLOOR)
    const at = new Map(r.steps.map((s, i) => [s.conceptId, i]))
    for (const s of r.steps) {
      for (const p of R.prerequisitesOf(MATHEMATICS, s.conceptId)) {
        if (!at.has(p)) continue
        assert(at.get(p) < at.get(s.conceptId),
          `${j.id}: ${p} comes after ${s.conceptId} but gates it`)
      }
    }
  }
})

test('the unwritten stretch of each route is reported', () => {
  /*
   * This used to read `totals.some(n => n > 0)` — "at least one journey crosses
   * unwritten ground, or the count has stopped working" — and that was a
   * one-sided ratchet with an expiry date on it. Nine of the ten journeys have
   * no unwritten step left, and the assertion would have failed on the
   * promotion that finished the tenth: the suite would have gone red to report
   * the project's goal being reached.
   *
   * So it is restated two-sidedly rather than renumbered. Each journey's
   * reported figure is checked against the same figure recomputed from the
   * route, which catches a count stuck at zero AND a count inventing unwritten
   * ground, and holds whether every route is finished or none of them is.
   *
   * Recomputed from `[destination, ...allPrerequisitesOf]` and NOT from
   * `r.steps`, which was the first attempt at this and is wrong by design:
   * `steps` are the TEACHABLE concepts only — a step you cannot practise is a
   * gap rather than a step — so the unwritten ones are exactly what `steps`
   * leaves out. That version failed on the one journey with ground left,
   * reporting "1 unwritten but its steps say 0", which is the module's own
   * honesty rule working as intended.
   */
  for (const j of J.JOURNEYS) {
    const r = J.resolveJourney(MATHEMATICS, j, [], FLOOR)
    assert(Number.isInteger(r.unwrittenOnPath) && r.unwrittenOnPath >= 0,
      `${j.id}: unwrittenOnPath must be a count`)
    const recomputed = [j.destination, ...R.allPrerequisitesOf(MATHEMATICS, j.destination)]
      .filter(id => !R.isTeachable(MATHEMATICS, id)).length
    eq(r.unwrittenOnPath, recomputed,
      `${j.id}: reports ${r.unwrittenOnPath} unwritten but the route says ${recomputed}`)
  }
})

test('no route crosses unwritten euclidean geometry any more', () => {
  /*
   * The journey-level half of a claim tests/atlas.mjs makes about the area
   * itself, and it is here because this is the suite that has the journeys.
   *
   * `euclidean-geometry` held five of the concepts these two long routes cross,
   * and the two area merges were argued for on exactly that ground. The
   * thirteenth promotion wrote the last of the five,
   * `three-dimensional-coordinates`, so no route now passes through an
   * unwritten node of that area. Asserted over every journey rather than the
   * two long ones, because a later journey added through the geometry is the
   * case somebody should be told about.
   *
   * Walked over the prerequisite closure and not over `r.steps`, for the reason
   * the test above records: `steps` holds teachable concepts only, so filtering
   * it for unwritten ones is empty whatever the map says and the check would
   * pass vacuously for ever. The closure is where an unwritten crossing is
   * visible at all, and the area's own node list is what decides membership —
   * a promoted concept is not a node, which is exactly the transition being
   * asserted.
   */
  const { AREAS } = req(join(outDir, 'concepts', 'atlas.js'))
  const euclid = AREAS.find(a => a.id === 'euclidean-geometry')
  assert(!!euclid, 'euclidean-geometry should still be an area')
  assert(euclid.nodes.length > 0, 'and it should still have nodes, or this check is vacuous')
  for (const j of J.JOURNEYS) {
    const crossing = [j.destination, ...R.allPrerequisitesOf(MATHEMATICS, j.destination)]
      .filter(id => !R.isTeachable(MATHEMATICS, id))
      .filter(id => euclid.nodes.some(n => n.id === id))
    eq(crossing.join(', '), '', `${j.id} still crosses unwritten ${crossing.join(', ')}`)
  }
})

test('no route crosses an unwritten concept at all, which is now true of every area', () => {
  /*
   * THE STRONGEST FORM OF THE TEST ABOVE, AND IT ONLY BECAME TRUE WITH THE
   * FOURTEENTH PROMOTION.
   *
   * `gaussian-elimination` was the last unwritten concept on any route in the
   * build — the longest journey crossed it and nothing else did — so writing it
   * took every journey to zero unwritten steps. That is a milestone worth an
   * assertion rather than a figure in a printout, and it is the journey-level
   * half of the now-empty route table in tests/atlas.mjs. Both halves are
   * needed: an empty table there with a route still owing something here would
   * be a table somebody cleared without authoring.
   *
   * It is the right shape to leave standing rather than a victory lap. A new
   * journey authored to an unwritten destination fails this immediately and by
   * name, which is exactly when somebody should be told — and that is a better
   * signal than a count, which would read as 1 and leave the reader to find
   * which.
   *
   * Walked over the prerequisite closure rather than over `r.steps`, for the
   * reason both tests above record: `steps` holds teachable concepts only, so
   * filtering it for unwritten ones is empty whatever the map says.
   */
  assert(J.JOURNEYS.length > 0, 'there should be journeys, or this check is vacuous')
  for (const j of J.JOURNEYS) {
    const unwritten = [j.destination, ...R.allPrerequisitesOf(MATHEMATICS, j.destination)]
      .filter(id => !R.isTeachable(MATHEMATICS, id))
    eq(unwritten.join(', '), '',
      `${j.id} still crosses ${unwritten.length} unwritten: ${unwritten.join(', ')}`)
  }
})

// ═══════════════════════════════════════════════════════════════════════════
// The resolver, over a synthetic graph
// ═══════════════════════════════════════════════════════════════════════════

const kp = id => ({
  id: `${id}-kp`, conceptId: id, statement: 's', position: 1,
  workedExample: { problem: 'p', subgoals: [], answer: 'a' },
})
/**
 * a → b → m → c, where `m` is mapped-only.
 *
 * Edge direction is `{from: prerequisite, to: the thing it gates}` — see
 * `prerequisitesOf`, which matches on `e.to`. Writing these the other way
 * round builds the graph backwards and every assertion below then tests the
 * reverse walk, which is how this was first got wrong.
 */
const GRAPH = {
  subject: { id: 'synthetic', name: 'Synthetic', covers: '' },
  concepts: [
    { id: 'a', name: 'A', subjectId: 'synthetic', knowledgePoints: [kp('a')] },
    { id: 'b', name: 'B', subjectId: 'synthetic', knowledgePoints: [kp('b')] },
    { id: 'm', name: 'M', subjectId: 'synthetic', knowledgePoints: [] },
    { id: 'c', name: 'C', subjectId: 'synthetic', knowledgePoints: [kp('c')] },
  ],
  edges: [
    { from: 'a', to: 'b', kind: 'prerequisite' },
    { from: 'b', to: 'm', kind: 'prerequisite' },
    { from: 'm', to: 'c', kind: 'prerequisite' },
  ],
}
const SYNTH = {
  id: 'synth', title: 'T', premise: 'P', arc: 'A',
  destination: 'c',
  milestones: [{ conceptId: 'c', label: 'L', promise: 'Pr' }],
}

test('a mapped-only concept is not a step, but is counted as distance', () => {
  // The honesty guard at the centre of the module. `m` has nothing to
  // practise, so offering it as a step promises work that does not exist —
  // but pretending the route does not cross it understates the climb.
  const r = J.resolveJourney(GRAPH, SYNTH, [], FLOOR)
  eq(r.steps.map(s => s.conceptId).join(','), 'a,b,c')
  eq(r.unwrittenOnPath, 1, 'm should be counted as unwritten distance')
})

test('done counts earned strength and never a claim', () => {
  // A journey that counted claims as progress could be completed by pressing
  // buttons. `claimed` is reported, so a caller can show it — but apart.
  const r = J.resolveJourney(GRAPH, SYNTH, [
    { conceptId: 'a', strength: 0.9, introducible: true },
    { conceptId: 'b', strength: 0.1, introducible: true, claimed: true },
    { conceptId: 'c', strength: 0, introducible: false },
  ], FLOOR)
  eq(r.done, 1, 'only a is above the floor')
  eq(r.steps.find(s => s.conceptId === 'b').claimed, true, 'the claim is still reported')
  eq(r.steps.find(s => s.conceptId === 'b').done, false, 'a claim is not progress')
})

test('next is the first unfinished OPEN step', () => {
  const r = J.resolveJourney(GRAPH, SYNTH, [
    { conceptId: 'a', strength: 0.9, introducible: true },
    { conceptId: 'b', strength: 0.2, introducible: true },
    { conceptId: 'c', strength: 0, introducible: true },
  ], FLOOR)
  eq(r.next?.conceptId, 'b')
})

test('next is null when nothing unfinished is open, not the first blocked step', () => {
  // Pointing a learner at a gated concept is worse than pointing nowhere: the
  // scheduler will not serve it, so the suggestion cannot be acted on.
  const r = J.resolveJourney(GRAPH, SYNTH, [
    { conceptId: 'a', strength: 0.9, introducible: true },
    { conceptId: 'b', strength: 0, introducible: false },
    { conceptId: 'c', strength: 0, introducible: false },
  ], FLOOR)
  eq(r.next, null)
  // And the caller can still tell "finished" from "stuck" without guessing.
  eq(r.done, 1)
  eq(r.total, 3)
})

test('a concept absent from the state is unknown, not zero', () => {
  // A journey crossing into an area this session does not cover has steps
  // nobody can act on. Drawing them as "not started" invites a learner to try.
  const r = J.resolveJourney(GRAPH, SYNTH, [
    { conceptId: 'a', strength: 0.9, introducible: true },
  ], FLOOR)
  eq(r.steps.find(s => s.conceptId === 'a').unknown, false)
  eq(r.steps.find(s => s.conceptId === 'c').unknown, true)
})

test('journeyProblems catches a destination that is not in the graph', () => {
  const p = J.journeyProblems(GRAPH, [{ ...SYNTH, destination: 'nope' }])
  assert(p.some(s => /not in the graph/.test(s)), JSON.stringify(p))
  // One sentence, not a cascade of consequences of the same typo.
  eq(p.length, 1, `expected a single problem, got: ${JSON.stringify(p)}`)
})

test('journeyProblems catches an unteachable destination', () => {
  const p = J.journeyProblems(GRAPH, [{
    ...SYNTH, destination: 'm', milestones: [{ conceptId: 'm', label: 'L', promise: 'P' }],
  }])
  assert(p.some(s => /no knowledge points/.test(s)), JSON.stringify(p))
})

test('journeyProblems catches a milestone off the route', () => {
  // `a` is on c's route; a sibling that is not would promise a stage the
  // journey never reaches.
  const p = J.journeyProblems(GRAPH, [{
    ...SYNTH,
    milestones: [{ conceptId: 'b', label: 'L', promise: 'P' }, { conceptId: 'c', label: 'L', promise: 'P' }],
  }])
  eq(p.length, 0, `b IS on the route: ${JSON.stringify(p)}`)

  const graph2 = {
    ...GRAPH,
    concepts: [...GRAPH.concepts, { id: 'z', name: 'Z', subjectId: 'synthetic', knowledgePoints: [kp('z')] }],
  }
  const p2 = J.journeyProblems(graph2, [{
    ...SYNTH,
    milestones: [{ conceptId: 'z', label: 'L', promise: 'P' }, { conceptId: 'c', label: 'L', promise: 'P' }],
  }])
  assert(p2.some(s => /never passes through/.test(s)), JSON.stringify(p2))
})

test('journeyProblems catches a duplicate id and an empty arc', () => {
  const dup = J.journeyProblems(GRAPH, [SYNTH, SYNTH])
  assert(dup.some(s => /defined twice/.test(s)), JSON.stringify(dup))
  const none = J.journeyProblems(GRAPH, [{ ...SYNTH, milestones: [] }])
  assert(none.some(s => /no milestones/.test(s)), JSON.stringify(none))
})

// ═══════════════════════════════════════════════════════════════════════════
// Relations between journeys — what the journey map draws
// ═══════════════════════════════════════════════════════════════════════════

test('a stage edge means one destination sits on another route', () => {
  // The strong relation, and the one an arrow on the map asserts. Finishing
  // the contained journey is progress through the containing one — the same
  // steps, not an analogy.
  const r = J.journeyRelations(MATHEMATICS, J.JOURNEYS)
  assert(
    r.stage.some(s => s.from === 'spot-the-factors' && s.to === 'solve-any-quadratic'),
    `expected spot-the-factors to be a stage of solve-any-quadratic: ${JSON.stringify(r.stage)}`,
  )
  // And it must hold in the data, not just in the function.
  for (const s of r.stage) {
    const from = J.JOURNEYS.find(j => j.id === s.from)
    const route = new Set(R.claimableChainFor(MATHEMATICS, J.JOURNEYS.find(j => j.id === s.to).destination))
    assert(route.has(from.destination), `${s.from} -> ${s.to} is not real containment`)
  }
})

test('stage edges are never mutual', () => {
  // Two journeys each containing the other's destination would draw arrows
  // both ways and claim each is a prerequisite stage of the other.
  const r = J.journeyRelations(MATHEMATICS, J.JOURNEYS)
  const key = new Set(r.stage.map(s => `${s.from}>${s.to}`))
  for (const s of r.stage) {
    assert(!key.has(`${s.to}>${s.from}`), `mutual stage edge: ${s.from} <-> ${s.to}`)
  }
})

test('the common arithmetic base is discounted, or everything connects', () => {
  // The guard that keeps the map from being complete. Place value is on every
  // route; counted naively it would join all six journeys to each other and
  // the drawing would carry no information.
  const r = J.journeyRelations(MATHEMATICS, J.JOURNEYS)
  const common = new Set(r.common.map(c => c.conceptId))
  assert(common.has('place-value'), `place-value should be common ground: ${JSON.stringify(r.common)}`)
  for (const s of r.shares) {
    for (const c of s.concepts) {
      assert(!common.has(c), `${s.a} ~ ${s.b} counted common ground "${c}"`)
    }
  }
})

test('a shares edge never duplicates a stage edge', () => {
  // Containment already says something stronger. Two lines between the same
  // pair would be two marks meaning one thing.
  const r = J.journeyRelations(MATHEMATICS, J.JOURNEYS)
  const staged = new Set(r.stage.flatMap(s => [`${s.from}|${s.to}`, `${s.to}|${s.from}`]))
  for (const s of r.shares) {
    assert(!staged.has(`${s.a}|${s.b}`), `${s.a} ~ ${s.b} is already a stage edge`)
  }
})

test('the journey graph is allowed to be disconnected', () => {
  // Not a defect to be fixed by lowering a threshold. An island tells a
  // learner that picking it up commits them to a thread of its own, and
  // "Turn multiplication into addition" is genuinely one.
  const r = J.journeyRelations(MATHEMATICS, J.JOURNEYS)
  const joined = new Set([
    ...r.stage.flatMap(s => [s.from, s.to]),
    ...r.shares.flatMap(s => [s.a, s.b]),
  ])
  const islands = J.JOURNEYS.filter(j => !joined.has(j.id)).map(j => j.id)
  assert(islands.length > 0, 'expected at least one island; a complete graph says nothing')
})

test('layers put a contained journey strictly left of its container', () => {
  // The one promise the layout makes. An arrow pointing backwards would make
  // left-is-earlier false exactly where the arrow is meant to explain it.
  const r = J.journeyRelations(MATHEMATICS, J.JOURNEYS)
  const layers = J.journeyLayers(J.JOURNEYS, r.stage)
  for (const s of r.stage) {
    assert(layers.get(s.from) < layers.get(s.to),
      `${s.from} (layer ${layers.get(s.from)}) should be left of ${s.to} (layer ${layers.get(s.to)})`)
  }
})

test('layers are longest-path, not shortest', () => {
  // a contains nothing; b contains a; c contains both a and b. c must be at 2,
  // beyond b — taking the shortest path from a would put it at 1, level with b,
  // and the a→c arrow would leap over its own layer.
  const js = [
    { id: 'a', destination: 'da', milestones: [] },
    { id: 'b', destination: 'db', milestones: [] },
    { id: 'c', destination: 'dc', milestones: [] },
  ]
  const stage = [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'a', to: 'c' }]
  const layers = J.journeyLayers(js, stage)
  eq(layers.get('a'), 0)
  eq(layers.get('b'), 1)
  eq(layers.get('c'), 2)
})

test('an island lands in layer 0, and that is the truth not a fallback', () => {
  const layers = J.journeyLayers(
    [{ id: 'lonely', destination: 'd', milestones: [] }], [],
  )
  eq(layers.get('lonely'), 0)
})

test('journeyRelations is empty and safe for a single journey', () => {
  // Nothing to relate. The pair loops must not produce a self-edge.
  const one = [J.JOURNEYS[0]]
  const r = J.journeyRelations(MATHEMATICS, one)
  eq(r.stage.length, 0, `a lone journey cannot be a stage of itself: ${JSON.stringify(r.stage)}`)
  eq(r.shares.length, 0)
})

// ── report ───────────────────────────────────────────────────────────────────

// The real figures, printed every run for the same reason tests/atlas.mjs
// prints coverage: a journey list whose routes are mostly unwritten should say
// so out loud rather than let "six learning journeys" stand unqualified.
console.log('\njourneys:')
for (const j of J.JOURNEYS) {
  const r = J.resolveJourney(MATHEMATICS, j, [], FLOOR)
  console.log(
    `  ${String(r.total).padStart(2)} steps · ${String(r.unwrittenOnPath).padStart(2)} unwritten on route`
    + ` · ${r.areas.length} area(s) — ${j.title}`,
  )
}

// The shape of the journey map, printed for the same reason. A set of
// journeys that had quietly become fully connected, or fully disconnected,
// would still pass every assertion above while drawing a useless map.
{
  const rel = J.journeyRelations(MATHEMATICS, J.JOURNEYS)
  const joined = new Set([
    ...rel.stage.flatMap(s => [s.from, s.to]),
    ...rel.shares.flatMap(s => [s.a, s.b]),
  ])
  console.log(
    `\njourney map: ${rel.stage.length} stage edge(s), ${rel.shares.length} shared-ground edge(s), `
    + `${J.JOURNEYS.filter(j => !joined.has(j.id)).length} island(s)`,
  )
  console.log(`  discounted as common to most routes: ${rel.common.map(c => c.conceptId).join(', ') || 'none'}`)
}

rmSync(outDir, { recursive: true, force: true })

console.log(`\n${passed} passed, ${failures.length} failed`)
if (failures.length) {
  for (const f of failures) console.error(`  ✗ ${f}`)
  process.exit(1)
}
