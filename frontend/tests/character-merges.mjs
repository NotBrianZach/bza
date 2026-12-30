#!/usr/bin/env node
/**
 * Accepting merge suggestions, one or all. Run: node tests/character-merges.mjs   (from frontend/)
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const dir = mkdtempSync(join(tmpdir(), 'character-merges-'))
let failed = 0, passed = 0
const test = async (name, fn) => { try { await fn(); passed++ } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.message}`) } }

const people = [[1, 'Elizabeth Bennet'], [2, 'Lizzy'], [3, 'Miss Bennet'], [4, 'Mr. Darcy'], [5, 'Fitzwilliam Darcy']]
  .map(([id, name]) => ({ id, name }))
const keep = (primary_id, ...merge_ids) => ({
  primary_id, primary_name: 'from the model', merge_ids, merge_names: ['from the model'], confidence: 'high', reason: '',
})

try {
  execFileSync(process.execPath, [join(ROOT, 'node_modules/typescript/bin/tsc'), '--outDir', dir, '--rootDir', join(ROOT, 'lib'),
    '--module', 'commonjs', '--target', 'es2020', '--lib', 'es2022,dom', '--types', 'node',
    '--typeRoots', join(ROOT, 'node_modules/@types'), '--strict', '--skipLibCheck', '--esModuleInterop',
    join(ROOT, 'lib/characterMerges.ts'), join(ROOT, 'lib/queries/characters.ts')], { cwd: ROOT, stdio: 'inherit' })
  const need = createRequire(import.meta.url)
  const { currentSuggestions, acceptSuggestions } = need(join(dir, 'characterMerges.js'))

  /** A stand-in for the database: merging a character twice is an error. */
  const store = (failOn) => {
    const live = new Set(people.map(p => p.id)), calls = []
    return { live, calls, merge: async (primary, secondary) => {
      if (secondary === failOn) throw new Error('offline')
      assert.ok(live.has(primary) && live.has(secondary), `merged ${secondary} into ${primary}`)
      live.delete(secondary); calls.push([primary, secondary])
    } }
  }

  await test('a row names the characters its ids name', () => {
    const [s] = currentSuggestions([keep(1, 2)], people)
    assert.equal(s.primary_name, 'Elizabeth Bennet')
    assert.deepEqual(s.merge_names, ['Lizzy'])
  })
  await test('ids that are not characters here are never offered', () => {
    assert.deepEqual(currentSuggestions([keep(99, 1), keep(1, 99), keep(1, 1), keep(1)], people), [])
    assert.deepEqual(currentSuggestions([keep(1, 2, 2, 99)], people)[0].merge_ids, [2])
  })
  await test('accept all applies every suggestion and leaves none', async () => {
    const db = store()
    const r = await acceptSuggestions([keep(1, 2, 3), keep(4, 5)], people, 2, db.merge)
    assert.deepEqual([...db.live], [1, 4])
    assert.deepEqual([r.left, r.error], [[], null])
  })
  await test('overlapping suggestions follow a character to where it went', async () => {
    const db = store()
    await acceptSuggestions([keep(1, 2), keep(3, 2), keep(2, 1)], people, 3, db.merge)
    assert.deepEqual(db.calls, [[1, 2], [3, 1]])
  })
  await test('accepting one restates the others', async () => {
    const r = await acceptSuggestions([keep(1, 2), keep(2, 3), keep(1, 2)], people, 1, store().merge)
    assert.deepEqual(r.left.map(s => [s.primary_name, s.merge_names]), [['Elizabeth Bennet', ['Miss Bennet']]])
  })
  await test('a failure stops, and what was not merged can be tried again', async () => {
    const db = store(3)
    const r = await acceptSuggestions([keep(1, 2, 3), keep(4, 5)], people, 2, db.merge)
    assert.equal(r.error.message, 'offline')
    assert.deepEqual(r.left.map(s => [s.primary_id, s.merge_ids]), [[1, [3]], [4, [5]]])
    assert.deepEqual([...db.live], [1, 3, 4, 5])
  })

  // The query itself, against a client that fails where it is told to.
  let failure = {}, log = []
  mkdirSync(join(dir, 'queries'), { recursive: true })
  writeFileSync(join(dir, 'supabase.js'), 'exports.supabase = { from: t => globalThis.__from(t) }')
  delete need.cache[join(dir, 'supabase.js')]
  globalThis.__from = table => {
    const step = { op: 'select' }
    const chain = {
      update: () => (step.op = 'update', chain), delete: () => (step.op = 'delete', chain), select: () => chain, eq: () => chain,
      then: (ok, no) => {
        const key = `${step.op} ${table}`; log.push(key)
        return Promise.resolve({ data: [{ page_num: 3 }], error: failure[key] ?? null }).then(ok, no)
      },
    }
    return chain
  }
  const { characterQueries } = need(join(dir, 'queries/characters.js'))
  const deletes = () => log.filter(k => k === 'delete characters').length

  await test('a character is not deleted when its mentions did not move', async () => {
    log = []; failure = { 'update character_mentions': { code: '42501', message: 'denied' } }
    await assert.rejects(characterQueries.merge(1, 2), { message: 'denied' })
    assert.equal(deletes(), 0)
  })
  await test('the missing history table does not stop a merge, any other error does', async () => {
    log = []; failure = { 'update character_summary_history': { code: 'PGRST205', message: 'no table' } }
    await characterQueries.merge(1, 2)
    assert.equal(deletes(), 1)
    log = []; failure = { 'update character_summary_history': { code: '42501', message: 'denied' } }
    await assert.rejects(characterQueries.merge(1, 2), { message: 'denied' })
    assert.equal(deletes(), 0)
  })
} finally { rmSync(dir, { recursive: true, force: true }) }

console.log(`character-merges: ${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
