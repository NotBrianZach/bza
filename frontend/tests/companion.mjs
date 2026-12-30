#!/usr/bin/env node
/**
 * The companion: what it may write in its notebook, who can change what, and
 * what a tutor is told about a learner. No model is asked, and the database is
 * a throwaway. Run: node tests/companion.mjs   (from frontend/)
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const SETUP = join(ROOT, '../supabase/setup')
const dir = mkdtempSync(join(tmpdir(), 'companion-'))
let failed = 0, passed = 0
const test = (name, fn) => { try { fn(); passed++ } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.stderr || e.message}`) } }

try {
  const js = join(dir, 'js')
  mkdirSync(js)
  writeFileSync(join(js, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      outDir: js, rootDir: join(ROOT, 'lib'), baseUrl: ROOT, paths: { '@/*': ['./*'] }, module: 'commonjs', target: 'es2020', lib: ['es2022', 'dom'],
      moduleResolution: 'node', skipLibCheck: true, strict: true, types: ['node'], typeRoots: [join(ROOT, 'node_modules/@types')],
    },
    files: ['knowledge/companion.ts', 'knowledge/passages.ts', 'concepts/learnerCard.ts', 'concepts/modelCards.ts', 'concepts/atlas.ts', 'concepts/tasks.ts', 'concepts/verify.ts', 'knowledge/companionMap.ts', 'problemMap.ts', 'chatBook.ts', 'knowledge/opener.ts', 'knowledge/library.ts'].map(f => join(ROOT, 'lib', f)),
  }))
  execFileSync(process.execPath, [join(ROOT, 'node_modules/typescript/bin/tsc'), '-p', js], { cwd: ROOT, stdio: 'inherit' })
  const need = createRequire(import.meta.url)
  const C = need(join(dir, 'js/knowledge/companion.js'))
  const { splitPassages } = need(join(dir, 'js/knowledge/passages.js'))
  const { learnerCard, standing } = need(join(dir, 'js/concepts/learnerCard.js'))

  const TEXT = 'Memory is not a store but an act. Each time we recall a thing we make it again from what is at hand.\n\nSo a witness who is certain may still be wrong, and certainty is no guide to truth.'
  const passages = splitPassages(TEXT, 0, TEXT.length, [0])
  const hash = s => `h${s.length}`
  const QUOTE = 'Each time we recall a thing we make it again from what is at hand'
  const view = { statement: 'Recall is closer to writing than reading.', because: 'It rebuilds.', doubt: 'If recall left memory unchanged.', quote: QUOTE, passage: 1 }
  const note = { id: 'old', statement: 'Memory is a record.', doubt: 'x', book_title: 'B', section_title: 'One', response: null, reader_words: null }
  const blind = C.readBlind({ thoughts: [view] }, passages, [], hash)
  const TAKE = 'I think a diary beats memory, because paper does not rewrite itself.'

  test('a thought must rest on words that are in the text', () => {
    assert.equal(blind.thoughts.length, 1)
    assert.ok(TEXT.includes(blind.thoughts[0].evidence.excerpt.slice(0, 30)))
    assert.equal(C.readBlind({ thoughts: [{ ...view, quote: 'Memory palaces were invented by a Greek poet long ago' }] }, passages, [], hash).thoughts.length, 0)
    assert.equal(C.readBlind({ thoughts: [{ ...view, doubt: '' }] }, passages, [], hash).thoughts.length, 0)
  })
  test('at most three, and nonsense is nothing', () => {
    assert.equal(C.readBlind({ thoughts: Array(6).fill(view) }, passages, [], hash).thoughts.length, 3)
    for (const r of [{}, { thoughts: 'no' }, { thoughts: [null, 3] }]) assert.equal(C.readBlind(r, passages, [], hash).thoughts.length, 0)
  })
  test('the text can change an old note, once, and only a real one', () => {
    const r = C.readBlind({ thoughts: [view], revisions: [{ note: 'N1', ...view }, { note: 'N1', ...view }, { note: 'N9', ...view }], recall: 'This bears on N1.' }, passages, [note], hash)
    assert.deepEqual(r.revisions.map(x => [x.old, x.credit]), [['old', 'text']])
    assert.equal(r.recall, 'This bears on my note on One.')
    assert.equal(C.readBlind({ thoughts: [view], recall: 'Like before' }, passages, [], hash).recall, null, 'nothing to recall yet')
    assert.equal(C.readBlind({ thoughts: [view], revisions: [{ note: 'N1', ...view, statement: 'Memory is a record' }] }, passages, [note], hash).revisions.length, 0, 'the same words')
  })
  test('a doubt reads on from “if”', () => {
    const d = doubt => C.readBlind({ thoughts: [{ ...view, doubt }] }, passages, [], hash).thoughts[0].doubt
    assert.equal(d('If recall left it alone.'), 'recall left it alone.')
    assert.equal(d('I would change my mind if it lasted.'), 'it lasted.')
    assert.equal(d('A single iffy case.'), 'A single iffy case.')
  })
  test('it is not told that the reader wrote anything', () => {
    assert.equal(C.blindPrompt.length, 5)
    const p = C.blindPrompt('B', 'S', passages, [note], [])
    assert.ok(!/the reader (wrote|said|took)/i.test(p.system + p.user))
  })
  test('credit goes to the reader only for words they wrote', () => {
    const r = words => C.readCompared({ difference: 'We part on T1.', revisions: [{ thought: 'T1', statement: 'Paper is steadier.', because: 'b', doubt: 'd', words }] }, blind, TAKE)
    assert.equal(r('paper does not rewrite itself').revisions.length, 1)
    assert.equal(r('Paper is always reliable').revisions.length, 0)
    assert.equal(r('').revisions.length, 0)
    assert.ok(!/T1/.test(r('').difference))
  })
  test('disagreeing: it may hold, and cannot give way to nothing', () => {
    const f = o => C.readReconsidered(o, TAKE)
    assert.equal(f({ verdict: 'hold', reply: 'Paper is chosen too.' }).verdict, 'hold')
    assert.equal(f({ verdict: 'revise', reply: 'Yes.', statement: 's', because: 'b', doubt: 'd', words: 'a diary beats memory' }).verdict, 'revise')
    assert.equal(f({ verdict: 'revise', reply: 'Yes.', statement: 's', because: 'b', doubt: 'd', words: 'you are right' }), null)
    assert.equal(f({ verdict: 'withdraw', reply: 'Yes.', words: 'made up words' }), null)
    assert.equal(f({ verdict: 'agree', reply: 'Yes.' }), null)
  })
  test('the librarian is told whose views these are', () => {
    assert.equal(C.describeCompanion([]), '')
    assert.match(C.describeCompanion([{ ...note, response: 'dispute', reader_words: 'No' }]), /COMPANION'S and not the reader's[\s\S]*disagrees: "No"/)
  })

  // ── The learner card ──────────────────────────────────────────────────────
  const point = id => ({ id: `${id}.p` })
  const o = { concepts: ['a', 'b', 'c'].map(id => ({ id, name: id.toUpperCase(), knowledgePoints: [point(id)] })),
    edges: [{ from: 'a', to: 'c', kind: 'prerequisite' }, { from: 'c', to: 'b', kind: 'interferes_with', rationale: 'they look alike' }] }
  const now = Date.now()
  const s = x => ({ strength: 0, streak: 0, unaidedSuccesses: 0, assistedSuccesses: 0, failures: 0, lastDemonstratedAt: null, lastAttemptAt: null, ...x })
  test('help is not mistaken for mastery, nor silence for ignorance', () => {
    const at = x => standing(o, x ? { 'a.p': s(x) } : {}, 'a', now)
    assert.match(at(null), /unknown/)
    assert.match(at({ assistedSuccesses: 9 }), /only done with help/)
    assert.match(at({ failures: 2 }), /not right yet/)
    assert.match(at({ strength: 1, unaidedSuccesses: 3, streak: 3, lastDemonstratedAt: new Date(now).toISOString() }), /solid/)
    assert.match(at({ strength: 1, unaidedSuccesses: 1, lastDemonstratedAt: new Date(now - 90 * 864e5).toISOString() }), /a while ago/)
    assert.equal(learnerCard(o, {}, 'nothing', now), '')
    const card = learnerCard(o, { 'a.p': s({ assistedSuccesses: 1 }) }, 'c', now)
    assert.match(card, /rests on A: only done with help/)
    assert.match(card, /confuse it with B: they look alike/)
    assert.ok(!/rests on B/.test(card))
  })

  test('a tutor is warned where it was weak, and one slip is not weak', () => {
    const { MODEL_CARDS, ownRecord, slips } = need(join(dir, 'js/concepts/modelCards.js'))
    MODEL_CARDS['openai/t'] = { measured: '', concepts: { weak: [3, 5], slip: [17, 18], fine: [9, 9] } }
    assert.deepEqual(slips('openai/t', 'weak'), { right: 3, marked: 5 })
    for (const c of ['slip', 'fine', 'untested', 'constructor', null]) assert.equal(slips('openai/t', c), null)
    assert.equal(slips('nobody', 'weak'), null)
    assert.match(ownRecord('t', 'weak'), /you got 3 of 5 right/)
    assert.equal(ownRecord('t', 'fine'), '')
  })
  test('the cards name concepts that exist, and count no more right than marked', () => {
    const { MODEL_CARDS, PRACTICE_TUTOR } = need(join(dir, 'js/concepts/modelCards.js'))
    const { MATHEMATICS } = need(join(dir, 'js/concepts/atlas.js'))
    const known = new Set(MATHEMATICS.concepts.map(c => c.id))
    assert.ok(Object.keys(MODEL_CARDS[PRACTICE_TUTOR].concepts).length > 100)
    for (const [m, c] of Object.entries(MODEL_CARDS)) for (const [id, [right, marked]] of Object.entries(m === 'openai/t' ? {} : c.concepts)) {
      assert.ok(known.has(id), id)
      assert.ok(right <= marked && marked > 0, id)
    }
  })

  // ── Two maps ──────────────────────────────────────────────────────────────
  const M = need(join(dir, 'js/knowledge/companionMap.js'))
  const ideas = ['a', 'b', 'c', 'd'].map(x => ({ id: x, kind: 'claim', title: `Idea ${x}`, description: null }))
  const l = (from, predicate, to, more = {}) => ({ from, to, predicate, ...more })
  test('it is shown the ideas, connected first, and not the connections', () => {
    const many = Array.from({ length: 60 }, (_, i) => ({ ...ideas[0], id: `x${i}`, title: `T${i}` }))
    const shown = M.chooseIdeas(many, [{ from: 'x59', to: 'x58' }])
    assert.equal(shown.length, M.MOST_IDEAS)
    assert.ok(shown.some(i => i.id === 'x59') && shown.some(i => i.id === 'x0') && !shown.some(i => i.id === 'x57'))
    assert.equal(M.mapPrompt.length, 2, 'the ideas, and what it drew itself')
    assert.match(M.mapPrompt(ideas, [l('a', 'supports', 'gone', { why: 'w' })]).user, /^IDEAS:(?![\s\S]*BEFORE)/)
  })
  test('what it drew has two real ends, a known relation and a reason', () => {
    const r = (from, relation, to, why = 'since I2') => ({ from, relation, to, why })
    const got = M.readMap({ links: [r('I1', 'supports', 'I2'), r('I2', 'refines', 'I1'), r('I1', 'supports', 'I1'), r('I1', 'likes', 'I3'), r('I1', 'supports', 'I9'), r('I3', 'supports', 'I4', ''), null] }, ideas)
    assert.deepEqual(got, [l('a', 'supports', 'b', { why: 'since “Idea b”' })])
    assert.deepEqual(M.readMap({ links: 'no' }, ideas), [])
  })
  test('the same connection said the other way round is the same', () => {
    assert.ok(M.sameLink(l('a', 'refines', 'b'), l('b', 'generalizes', 'a')))
    assert.ok(M.sameLink(l('a', 'contradicts', 'b'), l('b', 'contradicts', 'a')))
    assert.ok(!M.sameLink(l('a', 'supports', 'b'), l('b', 'supports', 'a')))
    assert.ok(!M.sameLink(l('a', 'refines', 'b'), l('a', 'generalizes', 'b')))
  })
  test('side by side: apart, together, and only what it was shown', () => {
    const c = M.compareMaps(['a', 'b', 'c', 'd'],
      [l('a', 'supports', 'b'), l('b', 'analogous_to', 'c'), l('c', 'supports', 'd'), l('a', 'supports', 'unseen')],
      [l('b', 'contradicts', 'a'), l('c', 'analogous_to', 'b'), l('a', 'assumes', 'd')].map(x => ({ ...x, why: 'w' })))
    const n = k => c[k].map(r => [r.yours.length, r.its?.predicate ?? null])
    assert.deepEqual([n('differ'), n('same'), n('onlyIts'), n('onlyYours')], [[[1, 'contradicts']], [[1, 'analogous_to']], [[0, 'assumes']], [[1, null]]])
  })

  test('what each drew without the other is counted apart', () => {
    const y = (from, predicate, to, alone) => l(from, predicate, to, { own: alone, alone })
    const c = M.compareMaps(['a', 'b', 'c', 'd'], [y('a', 'supports', 'b', true), y('b', 'supports', 'c', true), y('c', 'supports', 'd', true), y('a', 'refines', 'd', false)],
      [l('a', 'supports', 'b', { why: 'w' }), l('b', 'contradicts', 'c', { why: 'w' }), l('a', 'refines', 'd', { why: 'w' })])
    assert.deepEqual(M.apart(c), { drew: 3, joined: 2, same: 1 })
  })

  const K = need(join(dir, 'js/chatBook.js'))
  // ── A question to start from ──────────────────────────────────────────────
  const O = need(join(dir, 'js/knowledge/opener.js'))
  const nothing = { books: [], ideas: [], notes: [], links: [], practised: [], reading: null, before: [] }
  const shelf = { ...nothing, books: [{ id: 7, title: 'Moss', type: 'essay', page: 3, pages: 9 }, { id: 8, title: 'Tides', type: 'essay', page: null, pages: 4 }] }
  const drew = { id: 'k', from: 'A', predicate: 'supports', to: 'B', note: null }
  test('whoever asks has something to ask about, and they take turns', () => {
    assert.equal(O.whoAsks(nothing, null), null)
    assert.equal(O.whoAsks(shelf, null), 'librarian')
    assert.equal(O.whoAsks(shelf, 'librarian'), 'librarian', 'the only one who can')
    const all = { ...shelf, ideas: [{ title: 'A', description: null }], practised: [{ id: 'c', name: 'Limits' }] }
    assert.deepEqual([null, 'companion', 'librarian', 'tutor'].map(v => O.whoAsks(all, v)), ['companion', 'librarian', 'tutor', 'companion'])
    assert.equal(O.whoAsks({ ...all, links: [drew] }, 'librarian'), 'tutor', 'a connection to ask about does not take the tutor\'s turn')
  })
  test('a question points at something real and shows no labels', () => {
    assert.deepEqual(O.readOpener({ question: 'What would B1 say to Tides (B2)?', about: 'B2' }, shelf), { question: 'What would Moss say to Tides?', book: 8, concept: null })
    assert.equal(O.readOpener({ question: 'What of it?', about: 'B9' }, shelf).book, null)
    assert.equal(O.readOpener({ question: 'Think about moss.' }, shelf), null)
    assert.match(O.openerPrompt('companion', shelf, drew).user, /THE CONNECTION THEY DREW: "A" supports "B"/)
    assert.doesNotMatch(O.openerPrompt('tutor', shelf, null).user, /Moss/)
  })

  // ── Conversations from elsewhere ──────────────────────────────────────────
  const E = await import(new URL('../../scripts/agent-chats.mjs', import.meta.url).href)
  test('keys, passwords and addresses do not leave, and ordinary words do', () => {
    // Put together here, so that nothing in this file looks like a key itself.
    const [k, long] = [(...p) => p.join(''), 'a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6']
    for (const s of [k('sk-or-', 'v1-', long), k('gh', 'p_', long), k('eyJ', long, '.', long, '.', long), k('AGE-SECRET', '-KEY-1', long), k('AK', 'IA', 'ABCDEFGHIJKLMNOP'), k('whsec', '_', long)]) {
      const r = E.redact(`before ${s} after`)
      assert.equal(r.text, 'before [hidden] after'); assert.equal(r.hidden, 1)
    }
    assert.equal(E.redact(k('postgres://me:', 'hunter22', '@db.example/x')).text, 'postgres://me:[hidden]@db.example/x')
    assert.ok(!E.redact(k('SUPABASE_DB_PASSWORD="', 'tr0ub4dor-and-3', '"')).text.includes('tr0ub4dor'))
    assert.equal(E.redact(`here is the api token for mail one ${k('cf', 'at_', long)}`).text, 'here is the api token for mail one [hidden]')
    assert.equal(E.redact(`use Z2+${long}= there`).text, 'use [hidden] there', 'by its looks, with nothing to name it')
    assert.equal(E.redact('the password is hunter-22 ok').text, 'the password is [hidden] ok')
    assert.equal(E.redact('write to jo.b@mail.example.org now').text, 'write to [email] now')
    for (const s of ['the token: whatever comes next', 'a secret garden', 'commit 4677421641D7CF66', 'max_tokens: 4000', 'password: $(templedb get)', 'the password is required', 'a key in frontend/lib/knowledge/companionRun2.ts', 'getServerSideProps2ForKnowledgeMap']) assert.equal(E.redact(s).text, s)
  })
  test('chats become a book a month, a chapter each, and read back as they were said', () => {
    const say = (role, text) => ({ role, text })
    const made = E.books([
      { id: 2, title: 'Second\n# one', project: 'bza', started: '2026-12-03 10:00:00', messages: [say('user', 'Q2'), say('assistant', '## Done\n**You:** no\n```\n# not a chapter\n```')] },
      { id: 1, title: 'First', project: 'bza', started: '2026-12-01 10:00:00', messages: [say('user', 'Q1'), say('assistant', 'A1\n\n---\n\nmore')] },
      { id: 3, title: null, project: null, started: '2026-11-01 10:00:00', messages: [say('user', 'Q3'), say('assistant', 'A3')] },
    ])
    assert.deepEqual(made.map(b => [b.title, b.chats]), [['Agent chats: no project, November 2026', 1], ['Agent chats: bza, December 2026', 2]])
    const md = made[1].markdown
    assert.deepEqual([...md.matchAll(/^#+ .+$/gm)].map(m => m[0]), ['# Agent chats: bza, December 2026', '## First (2026-12-01)', '## Second one (2026-12-03)'])
    assert.deepEqual(K.turnsOf(md).map(t => t.content), ['Q1', 'A1\n\n---\n\nmore', 'Q2', '**Done**\n**You**: no\n```\n # not a chapter\n```'])
    assert.equal(K.readChatFile('x.md', md).title, made[1].title)
    assert.equal(K.readChatFile('x.md', '# Notes\n\nNothing said'), null)
    assert.ok(K.untouched(md) && E.END === K.END_OF_IMPORT)
    assert.ok(!K.untouched(md + K.asked('more') + K.answered('yes')))
  })

  // ── A map from a library ──────────────────────────────────────────────────
  const L = need(join(dir, 'js/knowledge/library.js'))
  test('one chapter of a book: where the reader is, or the fullest near the front', () => {
    const ch = (page, endPage, size) => ({ page, endPage, start: page * 1000, end: page * 1000 + size })
    const left = [ch(1, 1, 10), ch(2, 9, 500), ch(10, 20, 300)]
    assert.equal(L.pickChapter(left, 12), left[2])
    assert.equal(L.pickChapter(left, null), left[1])
    assert.equal(L.pickChapter(left, 1), left[1])
    assert.equal(L.pickChapter(left, 99), left[1], 'past the last one left')
    assert.equal(L.pickChapter([], 3), null)
  })
  test('a connection is kept only with both its ideas', () => {
    const f = (i, section, payload = {}) => ({ id: i, ingestion: 'g', section, payload: { predicate: 'supports', ...payload } })
    const found = [f('c1', 'connection', { from: { proposal: 'a' }, to: { proposal: 'b' } }), f('c2', 'connection', { from: { proposal: 'a' }, to: { entity: 'e' } }),
      f('c3', 'connection', { from: { proposal: 'a' }, to: { proposal: 'old' } }), f('a', 'new'), f('b', 'question'), f('p', 'practice')]
    const ids = (off, held = []) => L.toKeep(found, new Set(off), new Set(held)).map(x => x.id)
    assert.deepEqual(ids([]), ['a', 'b', 'c1', 'c2'])
    assert.deepEqual(ids(['b']), ['a', 'c2'])
    assert.deepEqual(ids(['c1'], ['old']), ['a', 'b', 'c2', 'c3'])
  })
  test('turning down what is unticked takes the connections that needed it, and nothing else', () => {
    const f = (i, section, from, to) => ({ id: i, ingestion: 'g', section, payload: { predicate: 'supports', from, to } })
    const found = [f('a', 'new'), f('b', 'new'), f('p', 'practice'), f('ab', 'connection', { proposal: 'a' }, { proposal: 'b' }), f('ae', 'connection', { proposal: 'a' }, { entity: 'e' })]
    const ids = off => L.toRefuse(found, new Set(off)).map(x => x.id)
    assert.deepEqual(ids([]), [])
    assert.deepEqual(ids(['b']), ['b', 'ab'])
    assert.deepEqual(ids(['ae', 'p']), ['ae'])
    // Never both kept and turned down.
    for (const off of [[], ['a'], ['b', 'ae'], ['ab']]) assert.ok(!L.toKeep(found, new Set(off), new Set()).some(k => ids(off).includes(k.id)))
  })
  test('the drawing keeps what the reader drew, fits, and does not move', () => {
    const nodes = new Map([...Array(200)].map((_, i) => [`n${i}`, { id: `n${i}`, title: `T${i}`, book: i === 0 }]))
    const edges = [...Array(198)].map((_, i) => ({ id: `s${i}`, from: 'n0', to: `n${i + 1}`, predicate: 'mentions', own: false }))
    const mine = { id: 'mine', from: 'n198', to: 'n199', predicate: 'supports', own: true }
    const d = L.chooseDrawn([...edges, mine], nodes)
    assert.ok(d.nodes.length === L.MOST_DRAWN && d.edges.some(e => e.own) && d.left === 200 - L.MOST_DRAWN)
    const h = L.heightFor(d.nodes.length)
    const at = () => L.layout(d.nodes.map(n => n.id), d.edges, 760, h)
    const p = [...at().values()]
    assert.deepEqual(p, [...at().values()])
    assert.ok(p.every(q => q.x >= 75 && q.x <= 685 && q.y >= 16 && q.y <= h - 26))
    // Ideas, and groups of them that nothing joins, as a real map has.
    for (const n of [1, 2, 9, 24, 50]) {
      const ids = [...Array(n)].map((_, i) => `i${i}`), high = L.heightFor(n)
      const joins = ids.slice(1).filter((_, i) => i % 7).map((id, i) => ({ from: `i${Math.floor(i / 7) * 7}`, to: id }))
      const q = [...L.layout(ids, joins, 760, high).values()]
      const over = q.flatMap((a, i) => q.slice(i + 1).filter(b => Math.abs(a.x - b.x) < L.ROOM.w - 12 && Math.abs(a.y - b.y) < L.ROOM.h - 8)).length
      assert.ok(over <= n / 25, `${over} names covered of ${n}`)
    }
  })

  // ── A conversation kept as a book ─────────────────────────────────────────
  test('a chat book is read back as the turns it was written from', () => {
    const book = '# Title\n\n*Created today*\n\n---\n' + K.asked('Hi') + K.answered('Hello.\n\n---\n\nMore.') + K.asked('Why?\nReally?') + K.answered('Because.')
    assert.deepEqual(K.turnsOf(book).map(t => [t.role, t.content]), [['user', 'Hi'], ['assistant', 'Hello.\n\n---\n\nMore.'], ['user', 'Why?\nReally?'], ['assistant', 'Because.']])
    assert.deepEqual(K.turnsOf('# Just a title'), [])
    const long = K.turnsOf(Array.from({ length: 30 }, (_, i) => K.asked(`q${i}`) + K.answered(`a${i}`)).join(''))
    assert.ok(long.length <= 20 && long[0].role === 'user' && long.at(-1).content === 'a29')
    assert.ok(K.turnsOf(K.asked('q') + K.answered('x'.repeat(30_000)) + K.asked('r') + K.answered('s')).length === 2)
  })

  await (async () => {
    const reply = (...chunks) => new Response(new ReadableStream({ start(c) { for (const x of chunks) c.enqueue(new TextEncoder().encode(x)); c.close() } })).body
    const seen = []
    const all = await K.readReply(reply('data: {"content":"Hel', 'lo"}\n\ndata: {"content":" there"}\n', '\ndata: [DONE]\n\n'), s => seen.push(s))
    const cut = await K.readReply(reply('data: {"content":"Hel"}\n\n'), () => {}).catch(e => e.message)
    const broke = await K.readReply(reply('data: {"content":"Hel"}\n\ndata: {"error":"Stream interrupted"}\n\n'), () => {}).catch(e => e.message)
    test('a reply is read as it comes, and half of one is not a reply', () => {
      assert.equal(all, 'Hello there'); assert.deepEqual(seen, ['Hello', 'Hello there'])
      assert.match(cut, /cut off/); assert.match(broke, /interrupted/)
    })
  })()

  // ── A book's problems ─────────────────────────────────────────────────────
  const P = need(join(dir, 'js/problemMap.js'))
  const probs = ['p', 'q', 'r'].map(id => ({ id, title: 'Problem 1', text: 'x' }))
  test('links between problems name the problems, even when titles repeat', () => {
    const e = (from, to, type = 'builds_on') => ({ from, to, label: 'why', type })
    assert.deepEqual(P.readEdges('```json\n' + JSON.stringify([e(0, 1), e(0, 1), e(1, 1), e(0, 9), e(1, 2, 'odd')]) + '\n```', probs), [{ from: 'p', to: 'q', label: 'why', type: 'builds_on' }])
    assert.equal(P.readEdges('[{"from": 0, "to"', probs), null, 'cut off is not none')
    assert.deepEqual(P.readEdges('[]', probs), [])
  })
  test('a story leads only to scenes it has', () => {
    const s = P.readStory(JSON.stringify([
      { problem: 0, text: 'Once', image: 'a gate', choices: [{ text: 'on', problem: 1 }, { text: 'nowhere', problem: 2 }] }, { problem: 1, text: 'Then' }]), probs)
    assert.deepEqual(s, [{ id: 'p', narrative: 'Once', imagePrompt: 'a gate', choices: [{ targetId: 'q', text: 'on' }] }, { id: 'q', narrative: 'Then', imagePrompt: '', choices: [] }])
  })

  test('every numbered problem on a page is found, with its number', () => {
    const page = '# Exercises\n\nExercise 1.2. Prove that 2 divides n.\nHint: halve it.\n\n**Problem 3** Show that 5 is prime.\n\nTheorem 4. Not a problem at all.\n\nQuestion 5a) Why is this true?'
    assert.deepEqual(P.extractProblems(page, 7).map(p => [p.title, p.text.split('\n').length]), [['1.2', 2], ['3', 1], ['5a', 1]])
    assert.deepEqual(P.extractProblems('Problem 1. First of several here.\n\nProblem 2. Second of several here.', 1).map(p => p.title), ['1', '2'])
    assert.equal(P.extractProblems('## Homework\n1. Add them all.\n2. Take them away.', 1).length, 1, 'a section with other numbering is kept whole')
    assert.deepEqual(P.extractProblems('The question 5 people asked was why.', 1), [])
  })

  // ── One question, one answer ──────────────────────────────────────────────
  const { TASKS } = need(join(dir, 'js/concepts/tasks.js'))
  const { tryParse } = need(join(dir, 'js/concepts/expr.js'))
  test('no problem asks for a second value it will not mark', () => {
    const flat = TASKS.map(t => [t.id, t.prompt])
    assert.deepEqual(flat.filter(([, p]) => /then evaluate (it|the same)|\b[Nn]ow evaluate the same expression/.test(p)).map(([i]) => i), [])
  })
  test('two numbers side by side are not multiplied', () => {
    for (const s of ['54 16', '1 2/3']) assert.match(tryParse(s, ['x']).message, /two numbers/)
    for (const s of ['2 x', '2(3)', '3 -1', '54']) assert.ok(tryParse(s, ['x']).ok, s)
  })

  // ── The database ──────────────────────────────────────────────────────────
  let postgres = true
  try { execFileSync('initdb', ['--version'], { stdio: 'ignore' }) } catch { postgres = false }
  if (!postgres) {
    console.error('SKIPPED the database half: no Postgres (initdb) on PATH')
    if (process.env.CI) failed++
  } else {
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('PG')))
    const psql = sql => execFileSync('psql', ['-h', dir, '-U', 'postgres', '-d', 'postgres', '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1'],
      { input: sql, env, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim()
    const [A, B] = ['a', 'b'].map(x => `00000000-0000-0000-0000-00000000000${x}`)
    const id = n => `10000000-0000-0000-0000-${String(n).padStart(12, '0')}`
    const as = (who, sql) => psql(`begin; set local role authenticated; set local request.jwt.claim.sub = '${who}';\n${sql};\ncommit;`)
    const server = sql => psql(`begin; set local role service_role;\n${sql};\ncommit;`)
    const refused = (fn, why) => assert.throws(fn, e => why.test(String(e.stderr)))
    const j = v => `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`
    execFileSync('initdb', ['-D', join(dir, 'd'), '-U', 'postgres', '-A', 'trust', '--no-sync'], { env, stdio: 'ignore' })
    execFileSync('pg_ctl', ['-D', join(dir, 'd'), '-w', '-l', join(dir, 'log'), '-o', `-k ${dir} -c listen_addresses='' -F`, 'start'], { env, stdio: 'ignore' })
    try {
      psql(`create role anon; create role authenticated; create role service_role bypassrls;
        create schema auth; create schema bza_public; create table auth.users (id uuid primary key);
        create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
        grant usage on schema auth, bza_public to anon, authenticated, service_role;
        create table bza_public.books (id bigint primary key, user_id uuid not null, title text not null, file_path text not null default 'f', deleted_at timestamptz);
        create function bza_public.get_user_quota(u uuid) returns table (tier text, spend_this_month numeric, spend_limit numeric)
          language sql as $$ select 'anonymous', 0::numeric, 2.0 $$;
        alter table bza_public.books enable row level security;
        create policy own on bza_public.books for select using (auth.uid() = user_id);
        grant select on bza_public.books to anon, authenticated, service_role;
        insert into auth.users values ('${A}'), ('${B}'); insert into bza_public.books values (1, '${A}', 'On Memory');`)
      const run = f => psql(readFileSync(join(SETUP, f), 'utf8'))
      ;['90_knowledge.sql', '91_knowledge_readings.sql', '92_knowledge_map.sql', '93_knowledge_queue.sql', '94_knowledge_across.sql', '95_knowledge_companion.sql', '95_knowledge_companion.sql', '96_companion_maps.sql', '96_companion_maps.sql', '97_knowledge_own_links.sql', '97_knowledge_own_links.sql', '98_buddy_openers.sql', '98_buddy_openers.sql'].forEach(run)

      const evidence = { page: 2, offset: 5, hash: 'h', excerpt: 'we make it again' }
      const v = (statement, more = {}) => ({ statement, because: 'b', doubt: 'd', ...more })
      const start = (m, offset) => server(`insert into bza_public.companion_moments (id, user_id, book_id, book_title, section_title, start_offset, start_page, content_hash, reader_take, run_token, model, prompt_version)
        values ('${m}', '${A}', 1, 'On Memory', 'One', ${offset}, 1, 'c', 'a take', '${id(99)}', 'm', 'b1')`)
      const publish = (m, thoughts, revisions = [], token = id(99)) =>
        server(`select bza_public.companion_publish('${m}', '${token}', ${j(thoughts)}, ${j(revisions)}, ${j({ question: 'q' })})`)
      const answer = (b, verdict, next) => server(`select bza_public.companion_answer('${A}', '${b}', 'my words', '${verdict}', 'its reply', ${next ? j(next) : 'null'})`)
      const states = () => psql('select statement, state from bza_public.companion_beliefs order by statement')

      test('published whole, once, and only by the run that holds it', () => {
        start(id(1), 0)
        assert.equal(publish(id(1), [{ id: id(10), ...v('one', { evidence }) }], [], id(98)), 'f')
        const thoughts = [{ id: id(10), ...v('one', { evidence }) }, { id: id(11), ...v('two', { evidence }) }]
        const change = [{ old: id(11), ...v('two again', { credit: 'reader', words: 'w' }) }]
        assert.equal(publish(id(1), thoughts, change), 't')
        assert.equal(publish(id(1), thoughts, change), 't')
        assert.equal(states(), 'one|held\ntwo|revised\ntwo again|held')
      })
      test('a later chapter can change an earlier view, with its own passage', () => {
        start(id(2), 100)
        publish(id(2), [], [{ old: id(10), ...v('one, but later', { credit: 'text', words: 'w', evidence: { ...evidence, page: 40 } }) }])
        assert.equal(psql(`select page, credit from bza_public.companion_beliefs where replaces = '${id(10)}'`), '40|text')
      })
      const held = () => psql(`select id from bza_public.companion_beliefs where statement = 'two again'`)
      test('it holds, then changes, and a view it gave up cannot be argued with', () => {
        const b = held()
        assert.equal(answer(b, 'hold'), 't')
        assert.equal(psql(`select state, response, reader_words from bza_public.companion_beliefs where id = '${b}'`), 'held|dispute|my words')
        assert.equal(answer(b, 'revise', v('third', { credit: 'reader', words: 'w' })), 't')
        assert.equal(answer(b, 'revise', v('fourth', { credit: 'reader', words: 'w' })), 'f')
        assert.equal(psql(`select count(*) from bza_public.companion_beliefs where statement = 'fourth'`), '0')
      })
      const third = () => psql(`select id from bza_public.companion_beliefs where statement = 'third'`)
      const review = (who, action) => as(who, `select bza_public.companion_review('${third()}', '${action}')`)
      test('nothing is on the reader’s map until they add it, and it comes off again', () => {
        const map = () => psql(`select kind, title, stance from bza_public.knowledge_entities`)
        assert.equal(map(), '')
        review(A, 'agree')
        assert.equal(map(), '')
        review(A, 'keep'); review(A, 'keep')
        assert.equal(map(), 'claim|third|undecided')
        review(A, 'undo')
        assert.equal(map(), '')
      })
      test('an idea already on the map is joined and never removed', () => {
        psql(`insert into bza_public.knowledge_entities (user_id, kind, title, title_key, description) values ('${A}', 'claim', 'Third', 'third', 'mine')`)
        review(A, 'keep'); review(A, 'undo')
        assert.equal(psql(`select title, description from bza_public.knowledge_entities`), 'Third|mine')
      })
      test('one reader cannot see or touch another’s, nor rewrite what it said', () => {
        assert.equal(as(B, 'select count(*) from bza_public.companion_beliefs'), '0')
        assert.notEqual(as(A, 'select count(*) from bza_public.companion_beliefs'), '0')
        refused(() => review(B, 'keep'), /no longer there/)
        refused(() => as(A, `update bza_public.companion_beliefs set statement = 'x'`), /permission denied/)
        refused(() => as(A, `select bza_public.companion_answer('${A}', '${third()}', 'w', 'hold', 'r', null)`), /permission denied/)
        assert.equal(server(`select bza_public.companion_answer('${B}', '${third()}', 'w', 'hold', 'r', null)`), 'f')
      })
      test('given up, with the words that did it', () => {
        const b = third()
        assert.equal(answer(b, 'withdraw', { words: 'my words' }), 't')
        assert.equal(psql(`select state, credit_words from bza_public.companion_beliefs where id = '${b}'`), 'withdrawn|my words')
      })
      test('only the server draws a map, and only its reader sees it', () => {
        const put = `insert into bza_public.companion_maps (user_id, ideas, links, model, prompt_version) values ('${A}', '{}', '[]', 'm', 'm1')`
        refused(() => as(A, put), /permission denied/)
        server(put)
        assert.equal(as(A, 'select count(*) from bza_public.companion_maps'), '1')
        assert.equal(as(B, 'select count(*) from bza_public.companion_maps'), '0')
        refused(() => as(A, 'delete from bza_public.companion_maps'), /permission denied/)
      })
      test('a connection the reader draws is theirs, and outlives a suggestion taken back', () => {
        const [x, y, theirs] = [id(501), id(502), id(503)]
        psql(`insert into bza_public.knowledge_entities (id, user_id, kind, title, title_key) values ('${x}', '${A}', 'claim', 'X', 'x!'), ('${y}', '${A}', 'claim', 'Y', 'y!'), ('${theirs}', '${B}', 'claim', 'Z', 'z!')`)
        const connect = (who, from, to, how = 'supports') => as(who, `select bza_public.knowledge_connect('${from}', '${to}', '${how}', ' because ')`)
        const link = connect(A, x, y)
        const row = () => psql(`select proposed_by, note from bza_public.knowledge_assertions where id = '${link}'`)
        assert.equal(row(), 'reader|because')
        refused(() => connect(A, x, y), /already on your map/)
        refused(() => connect(A, x, x), /different idea/)
        refused(() => connect(A, x, theirs), /not on your map/)
        refused(() => connect(B, x, y), /not on your map/)
        refused(() => connect(A, y, x, 'mentions'), /Unknown connection/)
        // A reading suggests the same thing, and the reader accepts it.
        const suggest = () => {
          psql(`insert into bza_public.knowledge_ingestions (id, user_id, book_id, section_title, start_page, end_page, start_offset, content_hash, model, prompt_version) values ('${id(600)}', '${A}', 1, 's', 1, 1, 0, 'h', 'some-model', 'v') on conflict do nothing;
            insert into bza_public.knowledge_proposals (id, user_id, ingestion_id, position, section, operation, payload, evidence, subject_key) values ('${id(601)}', '${A}', '${id(600)}', 1, 'connection', 'RELATE',
              ${j({ predicate: 'supports', from: { entity: x, title: 'X' }, to: { entity: y, title: 'Y' } })}, ${j([{ page: 1, offset: 1, hash: 'h', excerpt: 'e' }])}, 'k') on conflict do nothing`)
          as(A, `select bza_public.knowledge_accept(array['${id(601)}']::uuid[])`)
        }
        suggest()
        assert.equal(row(), 'reader|because')
        as(A, `select bza_public.knowledge_undo(array['${id(601)}']::uuid[])`)
        assert.equal(row(), 'reader|because', 'still theirs')
        // Removing theirs leaves what a passage also says, and then nothing.
        suggest()
        as(B, `select bza_public.knowledge_disconnect('${link}')`)
        assert.equal(row(), 'reader|because')
        as(A, `select bza_public.knowledge_disconnect('${link}')`)
        assert.equal(row(), 'some-model|')
        as(A, `select bza_public.knowledge_undo(array['${id(601)}']::uuid[])`)
        assert.equal(row(), '', 'a suggestion taken back goes, as before')
        const again = psql(`select count(*) from bza_public.knowledge_entities where id in ('${x}', '${y}')`)
        assert.equal(again, '0', 'and so do ideas nothing rests on, as before')
      })
      test('a question is the reader\'s to read, the server\'s to write, and outlives what it was about', () => {
        const [x, y] = [id(701), id(702)]
        psql(`insert into bza_public.knowledge_entities (id, user_id, kind, title, title_key) values ('${x}', '${A}', 'claim', 'X7', 'x7'), ('${y}', '${A}', 'claim', 'Y7', 'y7')`)
        const link = as(A, `select bza_public.knowledge_connect('${x}', '${y}', 'supports')`)
        psql(`insert into bza_public.buddy_openers (id, user_id, voice, question, assertion_id, model) values ('${id(703)}', '${A}', 'companion', 'Why?', '${link}', 'm')`)
        assert.equal(as(A, `select count(*) from bza_public.buddy_openers`), '1')
        assert.equal(as(B, `select count(*) from bza_public.buddy_openers`), '0')
        refused(() => as(A, `update bza_public.buddy_openers set question = 'x'`), /permission denied/)
        as(A, `select bza_public.knowledge_disconnect('${link}')`)
        assert.equal(psql(`select question, assertion_id is null from bza_public.buddy_openers where id = '${id(703)}'`), 'Why?|t')
      })
      test('the notebook outlives the book', () => {
        const n = states()
        psql('delete from bza_public.books')
        assert.equal(states(), n)
      })
    } finally {
      execFileSync('pg_ctl', ['-D', join(dir, 'd'), '-m', 'immediate', 'stop'], { env, stdio: 'ignore' })
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true })
}
console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
