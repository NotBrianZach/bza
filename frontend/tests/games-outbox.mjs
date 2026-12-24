#!/usr/bin/env node
/**
 * Unit checks for the Sequencebreaker practice outbox.
 *
 * Same harness as tests/discharge-logic.mjs and for the same reason: the module
 * is TypeScript, so it is transpiled to CommonJS in a temp dir with the project's
 * own `typescript` devDependency and required from there. That works here because
 * lib/games/practiceOutbox.ts imports nothing at all — the `drain` half touches
 * `window` but guards on it, so requiring the module under Node is safe.
 *
 * Two modules now: practiceOutbox.ts imports nothing, and offerOutbox.ts imports
 * RELATIONS at runtime — relatively rather than by alias, because bare tsc does
 * not resolve . relations.ts is compiled alongside it here.
 *
 * WHAT IS COVERED: that a malformed queue cannot take a well-formed entry down
 * with it, that no missing field is ever defaulted into evidence, that the three
 * outcome counts stay separate, and that `drain` is a no-op without a browser.
 *
 * WHAT IS NOT HERE: the component. PracticeRecord.tsx is a rendering of what this
 * returns, and its one piece of logic — draining exactly once under StrictMode —
 * is a ref, not arithmetic.
 *
 * Run: node tests/games-outbox.mjs          (from frontend/)
 */

import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert'

const FRONTEND = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = mkdtempSync(join(tmpdir(), 'games-outbox-'))

function build() {
  const tsc = join(FRONTEND, 'node_modules', 'typescript', 'bin', 'tsc')
  try {
    execFileSync(process.execPath, [
      tsc, join(FRONTEND, 'lib', 'games', 'practiceOutbox.ts'),
      join(FRONTEND, 'lib', 'games', 'offerOutbox.ts'),
      join(FRONTEND, 'lib', 'connection', 'relations.ts'),
      '--outDir', outDir, '--module', 'commonjs', '--target', 'es2020',
      '--moduleResolution', 'node', '--esModuleInterop', '--skipLibCheck',
      '--rootDir', join(FRONTEND, 'lib'),
    ], { cwd: FRONTEND, stdio: 'pipe' })
  } catch (e) {
    const out = `${e.stdout ?? ''}${e.stderr ?? ''}`
    if (out.trim()) console.error(out.trim())
  }
  const require = createRequire(import.meta.url)
  return {
    ...require(join(outDir, 'games', 'practiceOutbox.js')),
    offers: require(join(outDir, 'games', 'offerOutbox.js')),
  }
}

const M = build()
let passed = 0, failed = 0
const test = (name, fn) => {
  try { fn(); console.log('  ok  ' + name); passed++ }
  catch (e) { console.error('  FAIL ' + name + '\n       ' + e.message); failed++ }
}

const obs = (over = {}) => ({ a: '000045', term: 4, firstTry: true, wrong: 0, revealed: false, at: 1, ...over })

console.log('sequencebreaker practice outbox')

test('a missing or unparseable queue is empty, not an error', () => {
  assert.deepEqual(M.parseOutbox(null), [])
  assert.deepEqual(M.parseOutbox(''), [])
  assert.deepEqual(M.parseOutbox('{'), [])
  assert.deepEqual(M.parseOutbox('{"a":"000045"}'), [], 'a bare object is not a queue')
  assert.deepEqual(M.parseOutbox('null'), [])
})

test('one corrupt entry does not strand the entries beside it', () => {
  // The producer is a static bundle nobody versions in step with the reader, so
  // this is the property that matters most about the parser.
  const raw = JSON.stringify([obs(), null, 'nonsense', obs({ a: '000040' }), { a: 5 }])
  const got = M.parseOutbox(raw)
  assert.equal(got.length, 2)
  assert.deepEqual(got.map(o => o.a), ['000045', '000040'])
})

test('no field this module reads is ever defaulted', () => {
  // A defaulted `firstTry` would invent evidence, which is worse than dropping
  // the record, so every required field is checked rather than coerced.
  for (const k of ['a', 'term', 'firstTry', 'wrong', 'revealed', 'at']) {
    const bad = obs()
    delete bad[k]
    assert.deepEqual(M.parseOutbox(JSON.stringify([bad])), [], `missing ${k} was accepted`)
  }
  assert.deepEqual(M.parseOutbox(JSON.stringify([obs({ a: 'A000045' })])), [], 'A-prefixed id accepted')
  assert.deepEqual(M.parseOutbox(JSON.stringify([obs({ a: '45' })])), [], 'short id accepted')
  assert.deepEqual(M.parseOutbox(JSON.stringify([obs({ firstTry: 'yes' })])), [], 'string firstTry accepted')
})

test('the three outcomes stay separate and never collapse into a rate', () => {
  const rows = M.summarise([
    obs({ at: 1 }),                                     // unaided
    obs({ at: 2, firstTry: false, wrong: 2 }),          // recovered
    obs({ at: 3, firstTry: false, revealed: true }),    // revealed
    obs({ at: 4, revealed: true }),                     // revealed wins over firstTry
  ])
  assert.equal(rows.length, 1)
  const r = rows[0]
  assert.equal(r.attempts, 4)
  assert.equal(r.unaided, 1)
  assert.equal(r.recovered, 1)
  assert.equal(r.revealed, 2, 'a revealed answer is never also counted unaided')
  assert.equal(r.unaided + r.recovered + r.revealed, r.attempts, 'the counts must partition attempts')
})

test('rows come back most recently practised first', () => {
  const rows = M.summarise([
    obs({ a: '000040', at: 10 }),
    obs({ a: '000045', at: 99 }),
    obs({ a: '000079', at: 50 }),
  ])
  assert.deepEqual(rows.map(r => r.a), ['000045', '000079', '000040'])
  assert.equal(rows[0].lastAt, 99)
})

test('an empty set summarises to nothing rather than a zero row', () => {
  assert.deepEqual(M.summarise([]), [])
})

test('drain is a no-op with no browser', () => {
  // Guards the server render: this module is imported by a client component on a
  // statically prerendered route, so it is evaluated under Node at build time.
  assert.deepEqual(M.drain(), [])
})


// ── the offering outbox ───────────────────────────────────────────────────

const offer = (over = {}) => ({
  medium: 'theorem',
  composed: { title: 'Squares and Odds', steps: ['Take 1, 4, 9, 16.', 'Subtract each from its right neighbour.'], intent: 'shown' },
  framing: 'A square grows by an odd border.',
  claimedRelation: 'transformation',
  meta: { a_number_from: '000290', a_number_to: '005408', transform: 'Differences', witness: '1,4,9,16', seed: null },
  at: 1,
  ...over,
})

console.log('\nsequencebreaker offering outbox')

test('a well-formed discovery passes with nothing to say about it', () => {
  assert.deepEqual(M.offers.checkOffering(offer()), [])
})

test('meta values are type-checked, which a field-set check cannot do', () => {
  // The exact defect that sat in math-workbench's specimen for two months.
  assert.deepEqual(
    M.offers.checkOffering(offer({ meta: { checked: false } })),
    ['meta.checked is boolean; only string, number or null are allowed'])
  assert.deepEqual(
    M.offers.checkOffering(offer({ meta: { witness: [1, 4, 9] } })),
    ['meta.witness is an array; only string, number or null are allowed'])
  assert.deepEqual(M.offers.checkOffering(offer({ meta: { nested: { a: 1 } } })).length, 1)
})

test('a relation that requires crossing media is refused in a single medium', () => {
  // relations.ts marks translation and embodiment requiresMediumChange, and the
  // turn route rejects such a claim that stayed put.
  for (const r of ['translation', 'embodiment']) {
    const problems = M.offers.checkOffering(offer({ claimedRelation: r }))
    assert.ok(problems.some(p => p.includes('requires the medium to change')), r + ' was accepted')
  }
  for (const r of ['association', 'transformation', 'counterpoint', 'continuation', 'reinterpretation']) {
    assert.deepEqual(M.offers.checkOffering(offer({ claimedRelation: r })), [], r + ' was refused')
  }
  assert.ok(M.offers.checkOffering(offer({ claimedRelation: 'rhyme' }))[0].includes('not one of the seven'))
})

test('a composed offering must be performable, so one step is not enough', () => {
  assert.ok(M.offers.checkOffering(offer({ composed: { title: 'x', steps: ['only one'], intent: 'shown' } }))
    .some(p => p.includes('at least two ordered steps')))
  assert.ok(M.offers.checkOffering(offer({ composed: { title: '', steps: ['a', 'b'], intent: 'shown' } }))
    .some(p => p.includes('title is empty')))
  assert.ok(M.offers.checkOffering(offer({ composed: { title: 'x', steps: ['a', '  '], intent: 'shown' } }))
    .some(p => p.includes('empty or non-string step')))
})

test('framing is never defaulted', () => {
  assert.ok(M.offers.checkOffering(offer({ framing: '   ' })).some(p => p.includes('never defaulted')))
})

test('a malformed queue entry is reported, not dropped', () => {
  // A silently dropped entry reads as "the game found nothing" when the truth is
  // "the queue holds something this build cannot use".
  const raw = JSON.stringify([offer(), offer({ framing: '' }), 'nonsense'])
  const got = M.offers.parseOffers(raw)
  assert.equal(got.length, 3)
  assert.equal(got.filter(g => !g.problems.length).length, 1)
  assert.ok(got[2].problems.includes('not an object'))
})

test('reading offers is a no-op with no browser, and does not clear', () => {
  assert.deepEqual(M.offers.readOffers(), [])
  M.offers.clearOffers()   // must not throw
})

rmSync(outDir, { recursive: true, force: true })
console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
