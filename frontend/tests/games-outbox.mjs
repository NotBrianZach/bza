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
      '--outDir', outDir, '--module', 'commonjs', '--target', 'es2020',
      '--moduleResolution', 'node', '--esModuleInterop', '--skipLibCheck',
      '--rootDir', join(FRONTEND, 'lib'),
    ], { cwd: FRONTEND, stdio: 'pipe' })
  } catch (e) {
    const out = `${e.stdout ?? ''}${e.stderr ?? ''}`
    if (out.trim()) console.error(out.trim())
  }
  return createRequire(import.meta.url)(join(outDir, 'games', 'practiceOutbox.js'))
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

rmSync(outDir, { recursive: true, force: true })
console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
