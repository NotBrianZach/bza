#!/usr/bin/env node
/**
 * Past conversations: what is listed under whom, and how one is kept.
 * Run: node tests/talks.mjs      (from frontend/)
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const ts = createRequire(import.meta.url)('typescript')
let session, sent
/** A stand-in for the database: remembers each call, and answers with `rows`. */
let rows = {}
const from = table => {
  const call = { table, does: [] }
  sent.push(call)
  const q = new Proxy({}, { get: (_, name) => {
    if (name === 'then') return (yes, no) => Promise.resolve({ data: rows[table] ?? [], error: null }).then(yes, no)
    return (...args) => { call.does.push([name, ...args]); return name === 'single' ? Promise.resolve({ data: { id: 41 }, error: null }) : q }
  } })
  return q
}
const known = { '@/lib/supabase': { supabase: { from, auth: { getSession: async () => ({ data: { session } }) } } } }
const load = path => {
  const m = { exports: {} }
  const js = ts.transpileModule(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
  new Function('module', 'exports', 'require', js)(m, m.exports, id => known[id] ?? (id.startsWith('@/') ? load(`${id.slice(2)}.ts`) : id.startsWith('./') ? load(`${path.slice(0, path.lastIndexOf('/') + 1)}${id.slice(2)}.ts`) : {}))
  return m.exports
}
const { fromChapter, fromConversation, fromOpener, keepSaid, talksWith } = load('lib/queries/talks.ts')
const { spoken } = load('lib/librarian/spoken.ts')
const { whoAsks, MOST_TURNS } = load('lib/knowledge/opener.ts')
let passed = 0, failed = 0
const test = async (name, f) => { session = { user: { id: 'me', email: 'me@example.com' } }; sent = []; rows = {}; try { await f(); passed++; console.log('  ok  ' + name) } catch (e) { failed++; console.log('  FAIL ' + name + '\n' + e.message) } }
const did = (call, name) => call.does.filter(d => d[0] === name).map(d => d.slice(1))

const conv = { id: 1, book_id: 7, title: 'x', conversation_type: 'chat', updated_at: '2026-12-01', book: { title: 'Emma', deleted_at: null }, chat_messages: [{ count: 2 }] }
await test('a book chat is named after its book, and links to it only while it is there', () => {
  assert.equal(fromConversation(conv).title, 'Emma')
  assert.equal(fromConversation(conv).href.to, '/books/7')
  assert.equal(fromConversation({ ...conv, book: { title: 'Emma', deleted_at: '2026-12-02' } }).href, undefined)
})
await test('a conversation with nothing said in it is not listed', async () => {
  rows = { conversations: [conv, { ...conv, id: 2, chat_messages: [{ count: 0 }] }] }
  assert.deepEqual((await talksWith('tutor')).map(t => t.key), ['c1'])
})
await test('the librarian’s chats and the maths tutor’s are never mixed', async () => {
  await talksWith('librarian')
  assert.deepEqual(did(sent[0], 'is'), [['book_id', null]])
  assert.deepEqual(did(sent[0], 'eq'), [['conversation_type', 'chat']])
  await talksWith('tutor')
  assert.deepEqual(did(sent[2], 'or'), [['book_id.not.is.null,conversation_type.eq.discussion']])
})
await test('the buddy’s are its questions and the chapters read together, latest first', async () => {
  rows = {
    buddy_openers: [{ id: 'a', voice: 'companion', question: 'Why?', turns: [{ who: 'reader', text: 'So.' }], concept_id: null, updated_at: '2026-12-01', book: null }],
    companion_moments: [{ id: 'b', book_id: 7, book_title: 'Emma', section_title: 'I', start_page: 3, reader_take: 'mine', shared: 'both', difference: null, question: 'And?', recall: null, updated_at: '2026-12-05' }],
  }
  assert.deepEqual((await talksWith('buddy')).map(t => t.key), ['mb', 'oa'])
  assert.deepEqual(did(sent[0], 'eq'), [['voice', 'companion']])
  assert.deepEqual(fromChapter(rows.companion_moments[0]).said.map(s => s.text), ['mine', 'both', 'And?'])
})
await test('a question can be answered further until it has run its course', () => {
  const o = { id: 'a', voice: 'tutor', question: 'Why?', turns: [{ who: 'reader', text: 'So.' }], concept_id: 'primes', updated_at: '', book: null }
  assert.equal(fromOpener(o).opener, 'a')
  assert.match(fromOpener(o).href.to, /tab=tutor&concept=primes/)
  assert.equal(fromOpener({ ...o, turns: Array(MOST_TURNS).fill(o.turns[0]) }).opener, undefined)
})
await test('what is kept starts a conversation once, and is read back in order', async () => {
  const said = [{ who: 'reader', text: 'q' }, { who: 'other', text: 'a' }]
  assert.equal(await keepSaid(null, { type: 'discussion', title: 'Primes', concept: 'primes' }, said), 41)
  const [[started]] = did(sent[0], 'insert'), [[kept]] = did(sent[1], 'insert')
  assert.equal(started.conversation_type, 'discussion')
  assert.deepEqual(kept.map(k => [k.role, k.conversation_id, k.metadata.concept]), [['user', 41, 'primes'], ['assistant', 41, 'primes']])
  assert.ok(kept[0].created_at < kept[1].created_at)
  sent = []
  assert.equal(await keepSaid(9, { type: 'chat', title: 't' }, said), 9)
  assert.equal(sent[0].table, 'chat_messages')
})
await test('a guest’s are not kept, as there is no account to find them in', async () => {
  session = { user: { id: 'guest' } }
  assert.equal(await keepSaid(null, { type: 'chat', title: 't' }, [{ who: 'reader', text: 'q' }]), null)
  assert.equal(sent.length, 0)
})
await test('an answer that was only buttons is kept as words', () => {
  assert.match(spoken({ content: '', additions: [{ title: 'Emma', url: 'https://x.org/e' }, { title: 'Lost', url: '' }], offers: [] }), /\[Emma\]\(https:\/\/x\.org\/e\)\n- Lost$/)
  assert.ok(spoken({ content: '', additions: [], offers: [] }))
})
await test('the buddy can be asked for by name, and only when it has something to go on', () => {
  const m = { books: [{}, {}], ideas: [], notes: [], links: [], practised: [{}], reading: null, before: [] }
  assert.equal(whoAsks(m, null, 'companion'), null)
  assert.equal(whoAsks(m, null, 'tutor'), 'tutor')
  assert.equal(whoAsks({ ...m, notes: ['x'] }, 'companion', 'companion'), 'companion')
})
console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
