#!/usr/bin/env node
/**
 * The way back from a goal: the rules, without a database or a model.
 * Run: node tests/curriculum.mjs   (from frontend/)
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const out = mkdtempSync(join(tmpdir(), 'curriculum-'))
writeFileSync(join(out, 'tsconfig.json'), JSON.stringify({
  compilerOptions: {
    outDir: out, rootDir: join(ROOT, 'lib'), baseUrl: ROOT, paths: { '@/*': ['./*'] }, module: 'commonjs',
    target: 'es2020', lib: ['es2022', 'dom'], moduleResolution: 'node', skipLibCheck: true, strict: true, types: ['node'], typeRoots: [join(ROOT, 'node_modules/@types')],
  },
  files: ['knowledge/curriculum.ts', 'concepts/atlas.ts', 'concepts/tasks.ts'].map(f => join(ROOT, 'lib', f)),
}))
execFileSync(process.execPath, [join(ROOT, 'node_modules/typescript/bin/tsc'), '-p', out], { cwd: ROOT, stdio: 'inherit' })
const need = createRequire(import.meta.url)
const { mathsPlan, ownPlan, walkBack } = need(join(out, 'knowledge/curriculum.js'))
const { MATHEMATICS } = need(join(out, 'concepts/atlas.js'))
const R = need(join(out, 'concepts/registry.js'))
const S = need(join(out, 'concepts/scheduling.js'))
const { practisableConcepts } = need(join(out, 'concepts/tasks.js'))

let failed = 0, passed = 0
const test = (name, fn) => {
  try { fn(); passed++ } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.message}`) }
}
const NOW = new Date('2026-12-28T12:00:00Z')

// ── A small atlas ──────────────────────────────────────────────────────────
// goal needs left and right, both need base; right also needs blank, which has nothing written.
const point = (id, position = 0) => ({ id: `${id}-p${position}`, position, objective: id, workedExample: { problem: `${id} problem ${position}`, subgoals: [], answer: '1' } })
const concept = (id, points = [point(id)]) => ({ id, name: `The ${id}`, subjectId: 's', knowledgePoints: points })
const edge = (from, to, kind = 'prerequisite') => ({ from, to, kind })
const small = {
  concepts: [concept('goal'), concept('left'), concept('right'), concept('base', [point('base', 1), point('base', 0)]), concept('blank', []), concept('rumour')],
  edges: [edge('left', 'goal'), edge('right', 'goal'), edge('base', 'left'), edge('base', 'right'), edge('blank', 'right'),
    edge('rumour', 'goal', 'candidate_prerequisite'), edge('left', 'right', 'interferes_with')],
}
const strong = (...points) => Object.fromEntries(points.map(id => [id, { ...S.emptyStrength(id), strength: 1, streak: 8, unaidedSuccesses: 8, lastDemonstratedAt: NOW.toISOString() }]))
const known = new Map(small.concepts.map(c => [c.id, { id: c.id, name: c.name, practiceHref: c.id === 'blank' ? null : `/practise/${c.id}` }]))
const row = (over = {}) => ({ concept_id: 'base', book_id: 1, book_title: 'Book One', assertion_id: 'a', evidence_id: 'e', predicate: 'explains',
  section: 'Chapter 3', section_start: 0, page: 12, char_offset: 5, excerpt: 'All of it rests on this.', ...over })
const plan = (over = {}, goal = 'goal', o = small) => mathsPlan(o, goal, { strengths: {}, claimed: new Set(), rows: [], leans: [], known, now: NOW, ...over })
const ids = p => p.steps.map(s => s.id)
const step = (p, id) => p.steps.find(s => s.id === id)

test('a shared prerequisite is one step, before both of what need it, and says so', () => {
  const p = plan()
  assert.deepEqual(ids(p), ['base', 'left', 'blank', 'right', 'goal'])
  assert.deepEqual(step(p, 'base').why, ['The left', 'The right'])
  assert.deepEqual(step(p, 'goal').why, [])
})
test('a proposed prerequisite is not walked', () => assert.ok(!ids(plan()).includes('rumour')))
test('what is strong now is left out, and so is what lies behind it', () => {
  const p = plan({ strengths: strong('left-p0', 'right-p0') })
  assert.deepEqual([ids(p), p.held], [['goal'], ['The left', 'The right']])
  assert.equal(step(p, 'goal').state, 'open')
})
test('strength that has faded counts for nothing', () => {
  const old = strong('left-p0')
  old['left-p0'] = { ...old['left-p0'], streak: 0, lastDemonstratedAt: '2026-01-01T00:00:00Z' }
  assert.ok(ids(plan({ strengths: old })).includes('left'))
})
test('a goal that is strong already has no steps', () => assert.deepEqual(plan({ strengths: strong('goal-p0') }).steps, []))
test('a kept passage comes first, then a worked example, then practice', () => {
  const p = plan({ rows: [row()] })
  assert.deepEqual([step(p, 'base').start, step(p, 'left').start], ['passage', 'example'])
  assert.deepEqual([step(p, 'base').passage.href, step(p, 'base').passage.book], ['/books/1?page=12&passage=e', 'Book One'])
  assert.ok(step(p, 'base').example)
  const bare = { ...small, concepts: small.concepts.map(c => (c.id === 'left' ? concept('left', []) : c)) }
  assert.equal(step(plan({}, 'goal', bare), 'left').start, 'practice')
})
test('a passage that only uses the idea does not teach it', () => {
  assert.notEqual(step(plan({ rows: [row({ predicate: 'applies' })] }), 'base').start, 'passage')
})
test('the worked example is the first one not yet strong', () => {
  assert.equal(step(plan(), 'base').example.problem, 'base problem 0')
  assert.equal(step(plan({ strengths: strong('base-p0') }), 'base').example.problem, 'base problem 1')
})
test('nothing to learn from is a gap, until a passage is kept', () => {
  assert.equal(step(plan(), 'blank').start, null)
  assert.equal(step(plan({ rows: [row({ concept_id: 'blank' })] }), 'blank').start, 'passage')
})
test('a gap locks nothing: what is behind it does', () => {
  assert.deepEqual(step(plan(), 'right').waitingFor, ['The base'])
  assert.equal(step(plan({ strengths: strong('base-p0', 'base-p1') }), 'right').state, 'open')
})
test('saying you know it opens that step and no other, and does not skip it', () => {
  const p = plan({ claimed: new Set(['left']) })
  assert.deepEqual([step(p, 'left').state, step(p, 'goal').state], ['claimed', 'later'])
  assert.ok(step(p, 'goal').waitingFor.includes('The left'))
})
test('ideas easily confused are told apart', () => assert.deepEqual(step(plan(), 'left').apart, ['The right']))
test('reading changes no order, no lock and no strength', () => {
  const locks = p => p.steps.map(s => [s.id, s.state, s.waitingFor])
  assert.deepEqual(locks(plan({ rows: small.concepts.map(c => row({ concept_id: c.id })) })), locks(plan()))
})
test('what a book leans on is advice and moves nothing', () => {
  const lean = (from, fromConcept, to, toConcept) => ({ from, fromConcept, to, toConcept, toTitle: `Idea ${to}` })
  // The last says base needs goal, which the atlas has the other way round.
  const p = plan({ leans: [lean('i1', 'base', 'i2', null), lean('i3', 'base', 'i2', null), lean('i1', 'base', 'i4', 'goal')] })
  assert.deepEqual(step(p, 'base').leans, [{ id: 'i2', title: 'Idea i2' }])
  const rest = q => q.steps.map(({ leans, ...s }) => s)
  assert.deepEqual([rest(p), p.loops], [rest(plan()), []])
})
test('a loop is named, and every step is still there once', () => {
  const looped = { ...small, edges: [...small.edges, edge('left', 'base')] }
  const p = plan({}, 'goal', looped)
  assert.equal(p.loops.length, 1)
  assert.deepEqual([...p.loops[0]].sort(), ['The base', 'The left'])
  assert.deepEqual([...ids(p)].sort(), ['base', 'blank', 'goal', 'left', 'right'])
})
test('a concept the atlas does not have has no plan', () => assert.equal(plan({}, 'nowhere'), null))

// ── The real atlas ─────────────────────────────────────────────────────────
test('every goal in the atlas: all its prerequisites, once, in an order that works', () => {
  const ready = new Set(practisableConcepts(MATHEMATICS))
  const all = new Map(MATHEMATICS.concepts.map(c => [c.id, { id: c.id, name: c.name, practiceHref: ready.has(c.id) ? 'x' : null }]))
  let longest = 0
  for (const { id } of MATHEMATICS.concepts) {
    const p = plan({ known: all }, id, MATHEMATICS)
    assert.deepEqual([...ids(p)].sort(), [id, ...R.allPrerequisitesOf(MATHEMATICS, id)].sort(), id)
    assert.deepEqual(p.loops, [], id)
    const at = new Map(ids(p).map((x, i) => [x, i]))
    for (const s of p.steps) for (const before of R.prerequisitesOf(MATHEMATICS, s.id)) assert.ok(at.get(before) < at.get(s.id), `${before} before ${s.id}`)
    for (const s of p.steps) assert.equal(s.state === 'open', S.introducible(MATHEMATICS, {}, s.id, NOW), s.id)
    assert.ok(p.steps.some(s => s.start && s.state === 'open') || p.steps.every(s => !s.start), `${id} has somewhere to start`)
    longest = Math.max(longest, p.steps.length)
  }
  console.log(`${MATHEMATICS.concepts.length} goals, the longest way ${longest} steps`)
})

// ── Anything else ──────────────────────────────────────────────────────────
const goal = { id: 'g', title: 'Tragedy', concept: null }
const lean = (from, to, toConcept = null) => ({ from, to, fromConcept: null, toConcept, toTitle: `Idea ${to}` })
const passage = { href: '/books/2?page=1&passage=z', book: 'Poetics', section: '', page: 1, excerpt: 'Pity and fear.', predicate: 'explains' }
test('an idea outside maths is walked by the links kept, and is never graded', () => {
  const p = ownPlan(goal, [lean('g', 'a'), lean('g', 'b'), lean('a', 'c'), lean('b', 'c'), lean('b', 'c'), lean('x', 'y')], new Map([['c', passage]]), known)
  assert.deepEqual(ids(p), ['c', 'a', 'b', 'g'])
  assert.deepEqual([step(p, 'c').why, step(p, 'c').start, step(p, 'a').start], [['Idea a', 'Idea b'], 'passage', null])
  for (const s of p.steps) assert.deepEqual([s.state, s.practiceHref, s.waitingFor, s.example], ['ungraded', null, [], null])
  assert.ok(!/strength|score|mastery/i.test(JSON.stringify(p)))
})
test('an idea the atlas has is a step with its own plan, and is not walked past', () => {
  const p = ownPlan(goal, [lean('g', 'm', 'left'), lean('m', 'n')], new Map(), known)
  assert.deepEqual(ids(p), ['m', 'g'])
  assert.equal(step(p, 'm').planHref, '/knowledge?plan=left')
})
test('ideas that depend on each other are named', () => {
  const p = ownPlan(goal, [lean('g', 'a'), lean('a', 'b'), lean('b', 'a')], new Map(), known)
  assert.deepEqual([p.loops, ids(p)], [[['Idea a', 'Idea b']], ['b', 'a', 'g']])
  assert.deepEqual(ownPlan(goal, [lean('g', 'a'), { ...lean('a', 'g'), toTitle: 'Tragedy' }], new Map(), known).loops, [['Tragedy', 'Idea a']])
})
test('a loop two ways in is found without going round it', () => {
  const w = walkBack('g', id => ({ g: ['a', 'b'], a: ['b'], b: ['a'] })[id] ?? [], () => false)
  assert.deepEqual([w.order, w.loops], [['b', 'a', 'g'], [['a', 'b']]])
})

rmSync(out, { recursive: true, force: true })
console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
