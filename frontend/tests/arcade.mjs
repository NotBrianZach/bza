#!/usr/bin/env node
/**
 * Saves from the games under public/games, kept in an account.
 *
 * Plays real rules (lib/games/arcade.ts) in two stand-in browsers against one
 * stand-in account, then the table itself in a throwaway Postgres.
 * A failure here means somebody could lose a saved game.
 *
 * Run: node tests/arcade.mjs      (from frontend/)
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const ts = createRequire(import.meta.url)('typescript')
const file = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
let passed = 0, failed = 0
const test = async (name, f) => { try { await f(); passed++; console.log('  ok  ' + name) } catch (e) { failed++; console.log('  FAIL ' + name + '\n' + (e.stderr || e.message)) } }

const m = { exports: {} }
new Function('module', 'exports', ts.transpileModule(file('lib/games/arcade.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(m, m.exports)
const { SLOTS, ARCADE_KEY, sync, unsent } = m.exports

/* ── Browsers and accounts ──────────────────────────────────────────────── */
let store, full = false
globalThis.localStorage = {
  getItem: k => store.get(k) ?? null, removeItem: k => { store.delete(k) },
  setItem: (k, v) => { if (full && k !== ARCADE_KEY) throw new Error('full'); store.set(k, String(v)) },
}
const account = () => {
  const rows = new Map(), id = (g, s) => `${g}/${s}`
  return {
    rows, onWrite: null,
    async list(g) { return [...rows.values()].filter(r => r.game === g).map(({ slot, rev, mark }) => ({ slot, rev, mark })) },
    async read(g, s) { const { rev, data } = rows.get(id(g, s)); return { rev, data } },
    async write(g, s, was, mark, data) {
      const first = this.onWrite; this.onWrite = null; first?.()
      if ((rows.get(id(g, s))?.rev ?? 0) !== was) return false
      rows.set(id(g, s), { game: g, slot: s, rev: was + 1, mark, data }); return true
    },
  }
}
const A = 'sequencebreaker', B = 'the-manifold'
let laptop, phone, me
const on = (browser, o = {}) => { store = browser; return sync({ user: 'me', fresh: false, game: A, cloud: me, beforeWriting: async () => {}, ...o }) }
const run = (floor, at = 1) => JSON.stringify({ state: { floor }, meta: { wins: 0 }, at })
const floor = (browser, key = 'breaker.v1') => browser.has(key) ? JSON.parse(browser.get(key)).state.floor : null
const T = (name, f) => test(name, async () => { laptop = new Map(); phone = new Map(); me = account(); full = false; await f() })

await test('no page is left to be found among pages built ahead of time', () => {
  // The Worker keeps none, so such a page is a 404 in production and works everywhere else.
  const app = new URL('../app/', import.meta.url)
  const bad = readdirSync(app, { recursive: true }).filter(f => /page\.tsx$/.test(f) && /export const dynamicParams = false/.test(readFileSync(new URL(f.split('/').map(encodeURIComponent).join('/'), app), 'utf8')))
  assert.deepEqual(bad, [])
})
await T('a game started on one device carries on from another, both ways', async () => {
  await on(laptop); await on(phone)
  laptop.set('breaker.v1', run(2)); assert.equal((await on(laptop)).sent, 1)
  assert.equal((await on(phone)).took, 1); assert.equal(floor(phone), 2)
  phone.set('breaker.v1', run(3)); await on(phone)
  assert.equal((await on(laptop)).took, 1); assert.equal(floor(laptop), 3)
})
await T('opening a save and changing nothing is not a change', async () => {
  laptop.set('breaker.v1', run(2, 1)); await on(laptop, { fresh: true })
  laptop.set('breaker.v1', run(2, 999)); store = laptop
  assert.equal(unsent('me'), false)
  assert.deepEqual(await on(laptop), { questions: [], took: 0, sent: 0, added: 0 })
})
await T('a save played on both since they last agreed is asked about, and nothing is changed until then', async () => {
  laptop.set('breaker.v1', run(2)); await on(laptop, { fresh: true }); await on(phone)
  laptop.set('breaker.v1', run(4, 40)); await on(laptop)
  phone.set('breaker.v1', run(5, 50))
  const { questions: [q] } = await on(phone)
  assert.deepEqual([q.kind, q.name, q.here, q.there], ['ask', 'Save 1', 50, 40])
  assert.deepEqual([floor(phone), JSON.parse(JSON.parse(me.rows.get(A + '/0').data)['breaker.v1']).state.floor], [5, 4])
  const other = new Map(phone), theirs = account(); for (const [k, v] of me.rows) theirs.rows.set(k, { ...v })
  await on(phone, { choices: { [q.id]: 'here' } }); await on(laptop); assert.equal(floor(laptop), 5)
  await on(other, { cloud: theirs, choices: { [q.id]: 'account' } }); assert.equal(floor(other), 4)
})
await T('an erased save is erased everywhere, but never one that was played since', async () => {
  laptop.set('breaker.v1', run(2)); await on(laptop, { fresh: true }); await on(phone)
  laptop.delete('breaker.v1'); await on(laptop); await on(phone); assert.equal(floor(phone), null)
  phone.set('breaker.v1', run(1)); await on(phone); await on(laptop); assert.equal(floor(laptop), 1)
  laptop.delete('breaker.v1'); phone.set('breaker.v1', run(6))
  await on(laptop); await on(phone); assert.equal(floor(phone), 6)
  await on(laptop); assert.equal(floor(laptop), 6)
  phone.delete('breaker.v1'); laptop.set('breaker.v1', run(7)); await on(laptop); await on(phone); assert.equal(floor(phone), 7)
})
await T('a new account is sent this browser’s saves; an older one is asked, and a no is remembered', async () => {
  laptop.set('breaker.v1', run(2, 20))
  const { questions } = await on(laptop)
  assert.deepEqual([questions[0].kind, questions[0].here, me.rows.size], ['offer', 20, 0])
  await on(laptop, { choices: { [questions[0].id]: 'leave' } })
  laptop.set('breaker.v1', run(3)); store = laptop; assert.equal(unsent('me'), false)
  assert.deepEqual((await on(laptop)).questions.map(q => q.kind), ['left']); assert.equal(me.rows.size, 0); assert.equal(floor(laptop), 3)
  await on(laptop, { choices: { [questions[0].id]: 'here' } }); await on(phone); assert.equal(floor(phone), 3)
  me = account(); laptop.delete(ARCADE_KEY)
  assert.equal((await on(laptop, { fresh: true })).added, 1)
})
await T('the next person to sign in here gets their own saves, and never the last one’s', async () => {
  laptop.set('breaker.v1', run(2)); await on(laptop, { fresh: true })
  const theirs = account(), you = { user: 'you', fresh: true, cloud: theirs }
  store = laptop; assert.equal(unsent('you'), false)
  await on(laptop, you); assert.deepEqual([floor(laptop), theirs.rows.size], [null, 0])
  laptop.set('breaker.v1', run(9)); await on(laptop, you)
  await on(laptop); assert.equal(floor(laptop), 2)
  // One game being opened does not forget whose the other one's saves are.
  laptop.set('manifold.chapter1.1', '{"week":3}'); await on(laptop, { game: B, fresh: true }); await on(laptop, you)
  assert.equal((await on(laptop, { ...you, game: B })).added, 0); assert.equal(laptop.has('manifold.chapter1.1'), false)
})
await T('nothing here is changed while a game may be running', async () => {
  laptop.set('breaker.v1', run(2)); await on(laptop, { fresh: true })
  await on(phone, { beforeWriting: undefined }); assert.equal(phone.has('breaker.v1'), false)
  // The game writes once more as it is closed: that is looked at again and not written over.
  await on(phone); laptop.set('breaker.v1', run(3)); await on(laptop)
  const got = await on(phone, { beforeWriting: async () => { phone.set('breaker.v1', run(8)) } })
  assert.deepEqual([got.questions[0].kind, floor(phone)], ['ask', 8])
})
await T('two devices writing at the same moment do not write over each other', async () => {
  laptop.set('breaker.v1', run(2)); await on(laptop, { fresh: true })
  laptop.set('breaker.v1', run(3))
  me.onWrite = () => { const r = me.rows.get(A + '/0'); me.rows.set(A + '/0', { ...r, rev: r.rev + 1, mark: 'other', data: JSON.stringify({ 'breaker.v1': run(4) }) }) }
  assert.equal((await on(laptop)).questions[0].kind, 'ask'); assert.equal(floor(laptop), 3)
})
await T('a full browser keeps the save it had, and a failed call changes nothing', async () => {
  laptop.set('manifold.chapter1.1', '{"week":1}'); await on(laptop, { game: B, fresh: true }); await on(phone, { game: B })
  laptop.set('manifold.chapter1.1', '{"week":2}'); await on(laptop, { game: B })
  store = phone; const set = localStorage.setItem; let once = true
  localStorage.setItem = (k, v) => { if (once && k !== ARCADE_KEY) { once = false; throw new Error('full') } set(k, v) }
  await assert.rejects(on(phone, { game: B }), /full/); localStorage.setItem = set
  assert.equal(phone.get('manifold.chapter1.1'), '{"week":1}')
  await on(phone, { game: B }); assert.equal(phone.get('manifold.chapter1.1'), '{"week":2}')
  phone.set('manifold.chapter1.1', '{"week":3}')
  await assert.rejects(on(phone, { game: B, cloud: { ...me, list: me.list, write: async () => { throw new Error('down') } } }), /down/)
  store = phone; assert.equal(unsent('me'), true)
  await on(phone, { game: B }); assert.equal(unsent('me'), false)
})
await T('The Manifold’s chapters travel together, with when they were played', async () => {
  laptop.set('manifold.s2.chapter1.1', '{"week":4}'); laptop.set('manifold.s2.library.1', '{"g":1}'); laptop.set('manifold.s2.stamp', '77')
  await on(laptop, { game: B, fresh: true }); phone.set('manifold.ledger', '1'); await on(phone, { game: B })
  assert.deepEqual([phone.get('manifold.s2.chapter1.1'), phone.get('manifold.s2.library.1'), phone.get('manifold.s2.stamp'), phone.has('manifold.chapter1.1')], ['{"week":4}', '{"g":1}', '77', false])
  laptop.delete('manifold.s2.library.1'); await on(laptop, { game: B }); await on(phone, { game: B }); assert.equal(phone.has('manifold.s2.library.1'), false)
})
await T('story pages found on either device are found on both', async () => {
  const K = 'manifold.chronicle.1', pages = (seen, ending = '') => JSON.stringify({ seen, ending }), seen = b => JSON.parse(b.get(K)).seen.sort()
  laptop.set(K, pages(['supper'])); await on(laptop, { game: B, fresh: true }); await on(phone, { game: B })
  laptop.set(K, pages(['supper', 'chalk'], 'ink')); phone.set(K, pages(['ward', 'supper']))
  await on(laptop, { game: B }); assert.deepEqual((await on(phone, { game: B })).questions, []); await on(laptop, { game: B })
  assert.deepEqual([seen(laptop), seen(phone), JSON.parse(phone.get(K)).ending], [['chalk', 'supper', 'ward'], ['chalk', 'supper', 'ward'], 'ink'])
})

/* ── The games' own names for their saves ───────────────────────────────── */
await test('the keys are the ones the games write', () => {
  const src = file('public/games/sequencebreaker/play/saves.js')
  const saveKey = new Function(`${src.match(/const saveKey=.*/)[0]};return saveKey`)()
  const count = Number(src.match(/\bSAVES=(\d+)/)[1])
  assert.deepEqual(SLOTS.filter(s => s.game === A).map(s => s.keys), Array.from({ length: count }, (_, n) => [saveKey(n)]))
  assert.match(file('public/games/sequencebreaker/play/game.js'), /saveKey\(slot\),JSON\.stringify\(\{state,meta,at:Date\.now\(\)\}\)/)
})
const slots = await import('data:text/javascript,' + encodeURIComponent(file('public/games/the-manifold/play/slots.js')))
await test('and The Manifold’s', () => {
  const mine = SLOTS.filter(s => s.game === B)
  for (let n = 0; n < slots.count; n++) {
    assert.deepEqual(mine[n].keys, slots.parts.map(p => slots.keyFor(n, p)))
    const box = new Map(); slots.touch(n, { setItem: (k, v) => box.set(k, v) }, 5); assert.deepEqual([...box], [[mine[n].at, '5']])
  }
  assert.equal(mine.length, slots.count + 1)
  assert(file('public/games/the-manifold/play/chronicle.js').includes(`storageKey='${mine.at(-1).keys[0]}'`))
})

/* ── The table ──────────────────────────────────────────────────────────── */
let pg = true
try { execFileSync('initdb', ['--version'], { stdio: 'ignore' }) } catch { pg = false; console.error('SKIPPED: no Postgres (initdb) on PATH, so the table was not checked'); if (process.env.CI) failed++ }
if (pg) {
  const dir = mkdtempSync(join(tmpdir(), 'gdb-')), env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('PG')))
  const psql = sql => execFileSync('psql', ['-h', dir, '-U', 'postgres', '-d', 'postgres', '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1'], { input: sql, env, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim()
  const X = '00000000-0000-0000-0000-00000000000a', Y = '00000000-0000-0000-0000-00000000000b', t = 'bza_public.game_saves'
  const as = (who, sql) => psql(`begin; set local role ${who ? 'authenticated' : 'anon'}; ${who ? `set local request.jwt.claim.sub = '${who}';` : ''}\n${sql};\ncommit;`)
  const refused = (who, sql, why) => assert.throws(() => as(who, sql), e => why.test(String(e.stderr)))
  try {
    execFileSync('initdb', ['-D', join(dir, 'd'), '-U', 'postgres', '-A', 'trust', '--no-sync'], { env, stdio: 'ignore' })
    execFileSync('pg_ctl', ['-D', join(dir, 'd'), '-w', '-l', join(dir, 'log'), '-o', `-k ${dir} -c listen_addresses='' -F`, 'start'], { env, stdio: 'ignore' })
    psql(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create schema bza_public;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth, bza_public to anon, authenticated, service_role; insert into auth.users values ('${X}'), ('${Y}');`)
    const sql = file('../supabase/setup/99a_game_saves.sql'); psql(sql); psql(sql)
    const add = (v, to = 'game, slot, rev, mark, data') => `insert into ${t} (${to}) values (${v})`
    await test('nobody else can see, change or plant a save', () => {
      as(X, add(`'${A}', 0, 1, 'm', '{}'`)); as(Y, add(`'${A}', 0, 1, 'y', '{}'`))
      as(Y, `update ${t} set mark = 'z'`); assert.equal(as(X, `select mark from ${t}`), 'm')
      refused(Y, add(`'${B}', 0, 1, 'm', '{}', '${X}'`, 'game, slot, rev, mark, data, user_id'), /row-level security/)
      refused(null, `select 1 from ${t}`, /permission denied/)
    })
    await test('what cannot be a save is refused, and deleting an account deletes its own', () => {
      for (const bad of [`'chess', 0, 1, 'm', '{}'`, `'${B}', 10, 1, 'm', '{}'`, `'${B}', 0, 1, 'm', null`, `'${B}', 0, 1, 'm', repeat('a', 1000001)`]) refused(X, add(bad), /check constraint/)
      refused(X, add(`'${A}', 0, 1, 'm', '{}'`), /duplicate key/)
      as(X, `update ${t} set rev = 2, mark = null, data = null`)
      psql(`delete from auth.users where id = '${X}'`); assert.equal(psql(`select mark from ${t}`), 'z')
    })
  } finally {
    try { execFileSync('pg_ctl', ['-D', join(dir, 'd'), '-m', 'immediate', 'stop'], { env, stdio: 'ignore' }) } catch { /* not started */ }
    rmSync(dir, { recursive: true, force: true })
  }
}
console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
