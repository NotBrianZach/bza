#!/usr/bin/env node
/** Library pages, a graph read as a tree, and the exercise log's sums. Run: node tests/views-logic.mjs (from frontend/) */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const dir = mkdtempSync(join(tmpdir(), 'views-'))
let passed = 0, failed = 0
const test = (name, fn) => { try { fn(); passed++ } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.message}`) } }
try {
  execFileSync(process.execPath, [join(ROOT, 'node_modules/typescript/bin/tsc'), '--outDir', dir, '--rootDir', join(ROOT, 'lib'), '--module', 'commonjs',
    '--target', 'es2020', '--strict', '--skipLibCheck', ...['paging.ts', 'outline.ts', 'picks.ts', 'exercise/log.ts'].map(f => join(ROOT, 'lib', f))], { cwd: ROOT, stdio: 'inherit' })
  const need = createRequire(import.meta.url)
  const { pageOf, pageNumbers } = need(join(dir, 'paging.js'))
  const { outline } = need(join(dir, 'outline.js'))
  const X = need(join(dir, 'exercise/log.js'))

  const all = [...Array(45)].map((_, i) => i)
  test('every item is on exactly one page', () => {
    assert.deepEqual([1, 2, 3].flatMap(p => pageOf(all, p, 20).shown), all)
    const { shown, ...last } = pageOf(all, 3, 20)
    assert.deepEqual(last, { page: 3, pages: 3, from: 41, to: 45, total: 45 })
  })
  test('a page that no longer exists is the last one', () => {
    assert.equal(pageOf(all.slice(0, 40), 3, 20).page, 2)
    assert.equal(pageOf(all, 0, 20).page, 1)
    assert.equal(pageOf(all, NaN, 20).page, 1)
    assert.deepEqual(pageOf([], 4, 20), { shown: [], page: 1, pages: 1, from: 0, to: 0, total: 0 })
  })
  test('page numbers keep the ends and never hide just one', () => {
    assert.deepEqual(pageNumbers(1, 1), [1])
    assert.deepEqual(pageNumbers(5, 10), [1, 0, 4, 5, 6, 0, 10])
    assert.deepEqual(pageNumbers(4, 6), [1, 2, 3, 4, 5, 6])
  })

  test('something with two parents is under both, and has one top', () => {
    const t = outline(['a', 'b', 'c', 'd'], [['a', 'b'], ['a', 'c'], ['b', 'd'], ['c', 'd'], ['a', 'b']].map(([parent, child]) => ({ parent, child })))
    assert.deepEqual(t.roots, ['a'])
    assert.deepEqual(t.children.get('a').map(b => b.id), ['b', 'c'])
    assert.ok(['b', 'c'].every(p => t.children.get(p)[0].id === 'd'))
  })
  test('a loop with no top is still shown, and everything is reachable', () => {
    const t = outline(['x', 'p', 'q', 'r'], [{ parent: 'p', child: 'q' }, { parent: 'q', child: 'p' }, { parent: 'q', child: 'gone' }, { parent: 'r', child: 'r' }])
    assert.deepEqual([...t.roots].sort(), ['p', 'r', 'x'])
    assert.equal(t.roots[0], 'p', 'the one with something under it is first')
    assert.deepEqual(t.children.get('q').map(b => b.id), ['p'])
  })
  test('two different connections between the same two are both kept', () => {
    assert.equal(outline(['a', 'b'], [{ parent: 'a', child: 'b', word: 'supports' }, { parent: 'a', child: 'b', word: 'refines' }]).children.get('a').length, 2)
  })

  const { between, stateOf, matches } = need(join(dir, 'picks.js'))
  test('a range runs either way, and is one thing when its start is not shown', () => {
    const s = ['a', 'b', 'c', 'd']
    assert.deepEqual(between(s, 'b', 'd'), ['b', 'c', 'd'])
    assert.deepEqual(between(s, 'd', 'b'), ['b', 'c', 'd'])
    assert.deepEqual([between(s, null, 'c'), between(s, 'gone', 'c'), between(s, 'a', 'gone')], [['c'], ['c'], []])
    assert.deepEqual([['a'], ['a', 'x'], ['x']].map(l => stateOf(l, i => i === 'a')), ['all', 'some', 'none'])
    assert.ok(matches('mean limit', 'Limits', undefined, 'what they mean') && !matches('mean zebra', 'Limits mean'))
  })

  const e = (day, minutes, more) => ({ id: `${day}${minutes}`, day, activity: 'Run', minutes, ...more })
  const TODAY = '2026-12-29' // a Tuesday
  test('weeks start on Monday, across a year end and the clocks changing', () => {
    assert.equal(X.weekOf('2026-12-28'), '2026-12-28')
    assert.equal(X.weekOf('2027-01-03'), '2026-12-28')
    for (let i = 0, d = '2026-01-05'; i < 60; i++, d = X.addDays(d, 7)) assert.equal(X.weekOf(X.addDays(d, 6)), d)
  })
  test('quiet weeks are counted as nothing, not left out', () => {
    const w = X.weeks([e(TODAY, 30), e('2026-12-28', 15), e('2026-12-14', 50), e('2020-01-01', 99)], TODAY, 3)
    assert.deepEqual(w.map(x => [x.start, x.minutes, x.sessions]), [['2026-12-14', 50, 1], ['2026-12-21', 0, 0], ['2026-12-28', 45, 2]])
  })
  test('this week does not break a run before it is over, and an earlier miss does', () => {
    const entries = [e('2026-12-22', 100), e('2026-12-15', 100), e('2026-12-01', 100)]
    assert.equal(X.run({ goal: 100, entries }, TODAY), 2)
    assert.equal(X.run({ goal: 100, entries: [...entries, e(TODAY, 100)] }, TODAY), 3)
    assert.equal(X.run({ goal: 101, entries }, TODAY), 0)
  })
  test('what cannot be right is refused', () => {
    assert.equal(X.problem(e(TODAY, 30, { km: 5 }), TODAY), null)
    for (const bad of [e('2026-12-30', 30), e('2026-02-30', 30), e(TODAY, 0), e(TODAY, NaN), e(TODAY, 1441), e(TODAY, 30, { km: 0 }), e(TODAY, 30, { activity: 'Nap' })]) assert.ok(X.problem(bad, TODAY), JSON.stringify(bad))
  })
  test('a damaged entry is dropped alone, and a damaged log is not mistaken for an empty one', () => {
    assert.deepEqual(X.parse(JSON.stringify({ goal: 90, entries: [e(TODAY, 30), { id: 'x' }, null] })), { goal: 90, entries: [e(TODAY, 30)] })
    assert.equal(X.parse('{nope'), null)
    assert.equal(X.parse('[]'), null)
    X.parse(null).entries.push(1)
    assert.deepEqual(X.parse(null), { goal: 150, entries: [] })
  })
  test('newest first, and the later of two on one day before the earlier', () => {
    assert.deepEqual(X.newestFirst([e('2026-12-01', 1), e(TODAY, 2), e(TODAY, 3)]).map(x => x.minutes), [3, 2, 1])
    assert.deepEqual([45, 60, 75].map(X.duration), ['45 min', '1 h', '1 h 15 min'])
  })
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
