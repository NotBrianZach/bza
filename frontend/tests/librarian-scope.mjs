#!/usr/bin/env node
/**
 * What the librarian looks at: which parts each choice loads, that a refused
 * move is never told as a played one, and that every chat sends the choice.
 *
 * Run: node tests/librarian-scope.mjs      (from frontend/)
 */
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const require = createRequire(import.meta.url)
const ts = require('typescript')
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const dir = mkdtempSync(join(tmpdir(), 'scope-'))
const load = (p, fix = s => s) => {
  const out = join(dir, p.replaceAll('/', '_') + '.cjs')
  writeFileSync(out, fix(ts.transpileModule(read(p), { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText))
  return require(out)
}
let tables, asked
globalThis.__db = () => ({ from: t => {
  const q = { t, eq: [] }; asked.push(q)
  const c = { select: s => (q.select = s, c), eq: (k, v) => (q.eq.push(`${k}=${v}`), c), is: () => c, order: () => c, limit: () => c,
    maybeSingle: async () => ({ data: tables[t]?.[0] ?? null }), then: f => f({ data: tables[t] ?? [] }) }
  return c
} })
try {
  const S = load('lib/librarian/scope.ts')
  const G = load('lib/librarian/gameContext.ts', s => s.replace('require("@supabase/supabase-js")', '{ createClient: globalThis.__db }').replace('require("@/lib/supabaseSchema")', '{ serverData: {} }'))
  const on = s => S.SECTIONS.filter(k => s[k]).join(' ')
  const quiet = { feed: false, practice: false, game: false }, all = { feed: true, practice: true, game: true }
  const run = (mode, path, asked = quiet, surface = 'dock', sections = S.DEFAULT_SCOPE.sections) => on(S.resolveScope({ mode, sections }, path, surface, asked))

  assert.equal(S.DEFAULT_SCOPE.mode, 'smart')
  assert.equal(run('smart', '/settings'), 'library')
  assert.equal(run('smart', '/play?game=1'), 'library game')
  assert.equal(run('smart', '/', all), 'library feed practice game')
  for (const [path, want] of [['/', 'library'], ['/suggest?item=7', 'feed'], ['/learn/', 'practice'], ['/quiz', 'practice'], ['/play', 'game'], ['/billing', ''], ['/playground', ''], ['/books/1', '']]) assert.equal(run('current', path, all), want, path)
  assert.equal(run('current', '/books/1', quiet, 'reader'), 'library')
  for (const s of S.SECTIONS) assert.equal(run(s, '/suggest', all), s, 'one part only, whatever the page or the question')
  assert.equal(run('all', '/billing'), 'library feed practice game')
  assert.equal(run('app', '/suggest', all), '')
  assert.equal(run('custom', '/', all, 'dock', { library: false, feed: false, practice: true, game: false }), 'practice')

  for (const bad of [null, 'all', {}, { mode: 'toString' }, { mode: 'custom' }, { mode: 'custom', sections: { library: true } }]) assert.equal(S.parseScope(bad), null)
  assert.equal(S.parseScope({ mode: 'feed' }).mode, 'feed')
  assert.ok(S.gameNeeded([{ content: 'What did I offer in my last game?' }]))
  assert.ok(!S.gameNeeded([{ content: 'Explain game theory in this book' }]))

  const turn = { turn_index: 3, move_by: 'player', legal: true, move_offering: { title: 'Guernica' }, reply_offering: { title: 'Threnody' }, relation: 'embodiment', reading: 'Both break form.', carried: null, lost: null }
  assert.match(G.describeTurn(turn), /Guernica.*reply was Threnody.*embodiment/)
  assert.doesNotMatch(G.describeTurn(turn), /REFUSED/)
  const refused = G.describeTurn({ ...turn, legal: false })
  assert.match(refused, /REFUSED.*Both break form/)
  assert.doesNotMatch(refused, /reply was|embodiment/)

  const id = '11111111-2222-3333-4444-555555555555'
  const game = async (mode, gameId = id) => { asked = []; tables = { listen_sessions: [{ id, title: 'Mine', mode, turn_count: 1 }], listen_turns: [turn] }; return G.gameContext('me', gameId) }
  assert.match(await game('tag'), /Guernica/)
  assert.ok(asked.length === 2 && asked.every(q => q.eq.includes('user_id=me')), 'both reads are for this reader only')
  assert.match(asked[1].select, /\blegal\b/)
  assert.doesNotMatch(await game('commonality'), /Guernica/); assert.equal(asked.length, 1, 'a game with an answer to find is not read')
  assert.match(await game('tag', null), /Mine/); assert.equal(asked.length, 1)
  const log = console.error; console.error = () => {}
  assert.match(await game('tag', 'x; drop'), /could not be loaded/); assert.equal(asked.length, 0)
  console.error = log

  for (const f of ['LibrarianDock', 'MetaDrawer', 'PageSidebar']) {
    assert.match(read(`components/${f}.tsx`), /contextScope: /, f)
    assert.match(read(`components/${f}.tsx`), /<ScopePicker/, f)
  }
  const route = read('app/api/library-chat/route.ts')
  for (const gate of ["mapRead = userId && looks.library", "passagesRead = userId && looks.library", "userId && looks.game ? gameContext", "librarianContext(userId, looks", "${looks.library ? `Their library"]) assert.ok(route.includes(gate), gate)
  console.log('librarian-scope: all passed')
} finally { rmSync(dir, { recursive: true, force: true }) }
