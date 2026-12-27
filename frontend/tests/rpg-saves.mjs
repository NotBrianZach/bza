#!/usr/bin/env node
/**
 * RPG mode's three saves: they stay apart, and a walk from before is save 1.
 *
 * Runs the real lib/concepts/store.ts over a small in-memory table that honours
 * the (user, subject) uniqueness the database has.
 *
 * Run: node tests/rpg-saves.mjs        (from frontend/)
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import Module, { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const FRONTEND = fileURLToPath(new URL('..', import.meta.url))
const out = mkdtempSync(join(tmpdir(), 'rpg-saves-'))
try {
  execFileSync(process.execPath, [join(FRONTEND, 'node_modules/typescript/bin/tsc'), 'lib/concepts/store.ts', 'lib/games/rpgSave.ts',
    '--outDir', out, '--rootDir', 'lib', '--module', 'commonjs', '--target', 'es2020', '--moduleResolution', 'node', '--skipLibCheck'],
  { cwd: FRONTEND, stdio: 'pipe' })
} catch { /* '@/' imports do not resolve for tsc here; the files are still written */ }

let rows = []
let clock = 0
const query = () => {
  const where = []
  let act = () => rows.filter(r => where.every(f => f(r)))
  const q = {
    select: () => q,
    eq: (k, v) => { where.push(r => r[k] === v); return q },
    in: (k, vs) => { where.push(r => vs.includes(r[k])); return q },
    delete: () => { act = () => { rows = rows.filter(r => !where.every(f => f(r))); return null }; return q },
    upsert: row => {
      act = () => {
        rows = rows.filter(r => !(r.user_id === row.user_id && r.subject_id === row.subject_id))
        rows.push({ ...structuredClone(row), updated_at: new Date(++clock * 1000).toISOString() })
        return null
      }
      return q
    },
    maybeSingle: async () => ({ data: act()[0] ?? null, error: null }),
    then: (ok, no) => Promise.resolve({ data: act(), error: null }).then(ok, no),
  }
  return q
}
const load = Module._load
Module._load = (id, ...rest) => id === '@supabase/supabase-js' ? { createClient: () => ({ from: query }) }
  : id === '@/lib/supabaseSchema' ? { serverData: {} }
  : id.startsWith('@/lib/') ? load(join(out, id.slice(6)), ...rest) : load(id, ...rest)
const require = createRequire(import.meta.url)
const S = require(join(out, 'concepts/store.js'))
const R = require(join(out, 'games/rpgSave.js'))

const walk = (...route) => ({ here: route.at(-1), route, reached: route.map((conceptId, at) => ({ conceptId, detail: '', at })) })
let failed = 0
const t = async (name, fn) => {
  rows = []
  try { await fn(); console.log('  ok  ' + name) } catch (e) { failed++; console.error('  FAIL ' + name + '\n       ' + e.message) }
}

await t('save 1 keeps its key and the others get their own', () => {
  assert.deepEqual([1, 2, 3].map(S.journeyKey), ['armature', 'armature-2', 'armature-3'])
})
await t('a move in one save does not touch the others, or another account', async () => {
  await S.saveTraversal('me', S.journeyKey(1), walk('a'))
  await S.saveTraversal('me', S.journeyKey(2), walk('b', 'c'))
  assert.deepEqual((await S.loadJourney('me', 1)).route, ['a'])
  assert.deepEqual((await S.loadJourney('me', 2)).route, ['b', 'c'])
  assert.deepEqual((await S.loadJourney('me', 3)).route, [])
  assert.deepEqual((await S.listJourneys('me')).map(j => j.world.route.length), [1, 2, 0])
  assert.deepEqual((await S.listJourneys('you')).map(j => j.world.route.length), [0, 0, 0])
  assert.equal(await S.latestSave('me'), 2)
  assert.equal(await S.latestSave('you'), 1)
})
await t('a walk from before the wider map is save 1 only, and erasing removes it', async () => {
  await S.saveTraversal('me', 'rational-expressions', walk('old'))
  assert.deepEqual((await S.loadJourney('me', 1)).route, ['old'])
  assert.deepEqual((await S.loadJourney('me', 2)).route, [])
  assert.deepEqual((await S.listJourneys('me')).map(j => j.world.route.length), [1, 0, 0])
  await S.eraseJourney('me', 2)
  assert.deepEqual((await S.loadJourney('me', 1)).route, ['old'])
  await S.eraseJourney('me', 1)
  assert.deepEqual((await S.loadJourney('me', 1)).route, [])
})
await t('erasing takes one save from one account', async () => {
  for (const user of ['me', 'you']) for (const n of [1, 2, 3]) await S.saveTraversal(user, S.journeyKey(n), walk('a'))
  await S.eraseJourney('me', 3)
  assert.deepEqual((await S.listJourneys('me')).map(j => j.world.route.length), [1, 1, 0])
  assert.deepEqual((await S.listJourneys('you')).map(j => j.world.route.length), [1, 1, 1])
})
await t('a bad save number is refused, never read as save 1', () => {
  assert.equal(R.parseSave(undefined), 1); assert.equal(R.parseSave('3'), 3)
  for (const bad of ['0', '4', 'x', 1.5, -1, {}, [2, 3]]) assert.equal(R.parseSave(bad), null, String(bad))
})
await t('characters and scenes are kept apart, and save 1 keeps the old keys', () => {
  assert.equal(R.characterKey(1), 'bza-table-character'); assert.equal(R.storyKey(1, 'krull'), 'bza-table-krull')
  const box = new Map()
  globalThis.window = { localStorage: { getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v), removeItem: k => box.delete(k) } }
  box.set(R.characterKey(1), '{"name":"Ada"}'); box.set(R.characterKey(2), '{"name":"Bo"}'); box.set(R.storyKey(2, 'krull'), '[]')
  R.eraseStory(2, ['krull'])
  assert.deepEqual([...box.keys()], ['bza-table-character']); assert.equal(R.characterName(1), 'Ada'); assert.equal(R.characterName(2), '')
})
await t('every route that takes a save refuses a bad one', () => {
  for (const r of ['session', 'traverse', 'table', 'journeys']) {
    const text = readFileSync(join(FRONTEND, `app/api/learn/${r}/route.ts`), 'utf8')
    assert(/parseSave\(/.test(text) && /save === null\) return/.test(text), r)
  }
})
if (failed) { console.error(`${failed} failed`); process.exit(1) }
console.log('RPG saves verified')
