#!/usr/bin/env node
/**
 * The rules between a model's reply and the reader's map.
 *
 * No model and no database: what is asserted is what must hold whatever a model
 * says. Run: node tests/knowledge-logic.mjs   (from frontend/)
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const out = mkdtempSync(join(tmpdir(), 'knowledge-logic-'))
execFileSync(process.execPath, [join(ROOT, 'node_modules/typescript/bin/tsc'),
  ...['sections', 'passages', 'proposals', 'prompts', 'context'].map(f => join(ROOT, 'lib/knowledge', `${f}.ts`)),
  '--outDir', out, '--module', 'commonjs', '--target', 'es2020', '--moduleResolution', 'node', '--skipLibCheck', '--strict'],
  { cwd: ROOT, stdio: 'inherit' })
const need = createRequire(import.meta.url)
const { readingSections, sectionAt, MAX_SECTION } = need(join(out, 'sections.js'))
const { splitPassages, locateQuote } = need(join(out, 'passages.js'))
const P = need(join(out, 'proposals.js'))
const { extractPrompt, reconcilePrompt, criticPrompt } = need(join(out, 'prompts.js'))
const { renderKnowledge } = need(join(out, 'context.js'))

let failed = 0, passed = 0
const test = (name, fn) => {
  try { fn(); passed++ } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.message}`) }
}

// ── Chapters ───────────────────────────────────────────────────────────────
const paged = (length, page = 1000) => Array.from({ length: Math.ceil(length / page) }, (_, i) => i * page)
const covers = (sections, pages, length) => {
  assert.equal(sections[0].startPage, 1)
  assert.equal(sections.at(-1).endPage, pages)
  assert.equal(sections.at(-1).end, length)
  sections.slice(1).forEach((s, i) => {
    assert.equal(s.startPage, sections[i].endPage + 1)
    assert.equal(s.start, sections[i].end)
  })
}

test('a short text is read whole', () => {
  const s = readingSections([{ title: 'A', level: 1, page: 2 }], paged(9000), 9000)
  assert.equal(s.length, 1)
  assert.equal(s[0].kind, 'whole')
  covers(s, 9, 9000)
})
test('a lone top heading is the book title, and the chapters are the next level', () => {
  const toc = [{ title: 'My Book', level: 1, page: 1 }, ...[1, 11, 21, 31].map((page, i) => ({ title: `Ch ${i + 1}`, level: 2, page }))]
  const s = readingSections(toc, paged(40_000), 40_000)
  covers(s, 40, 40_000)
  assert.equal(s.length, 4)
  assert.equal(sectionAt(s, 25).title, 'Ch 3')
})
test('a chapter too long is split at its subheadings, and none is over the limit', () => {
  const toc = [
    { title: 'One', level: 1, page: 1 }, { title: 'Two', level: 1, page: 81 },
    ...[1, 21, 41, 61].map((page, i) => ({ title: `1.${i + 1}`, level: 2, page })),
  ]
  const s = readingSections(toc, paged(100_000), 100_000)
  covers(s, 100, 100_000)
  assert.ok(s.every(x => x.end - x.start <= MAX_SECTION), 'over the limit')
  assert.match(sectionAt(s, 45).title, /^One: 1\.3/)
})
test('no headings at all still gives stretches that cover the text', () => {
  const s = readingSections([], paged(100_000), 100_000)
  covers(s, 100, 100_000)
  assert.ok(s.every(x => x.kind === 'pages' && x.end - x.start <= MAX_SECTION))
})
test('tiny chapters are joined, and the longer one names the result', () => {
  const toc = [1, 2, 12, 24].map((page, i) => ({ title: ['Part I', 'Chapter 1', 'Chapter 2', 'Chapter 3'][i], level: 1, page }))
  const s = readingSections(toc, paged(40_000), 40_000)
  covers(s, 40, 40_000)
  assert.equal(s[0].title, 'Chapter 1')
})

// ── Remembering a no ───────────────────────────────────────────────────────
test('a no is remembered for the same suggestion from the same words only', () => {
  const h = s => s
  const d = (over = {}, hash = 'p1') => ({ operation: 'CREATE', evidence: [{ hash }], payload: { predicate: 'explains', title: 'Slack  Time', ...over } })
  const one = P.fingerprint(d(), h)
  assert.equal(P.fingerprint(d({ title: 'slack time', description: 'put another way' }), h), one)
  for (const other of [d({}, 'p2'), d({ predicate: 'introduces' }), d({ title: 'Slack' }), { ...d(), operation: 'LINK' }]) assert.notEqual(P.fingerprint(other, h), one)
  const link = (a, b) => ({ operation: 'RELATE', evidence: [{ hash: 'p1' }], payload: { predicate: 'assumes', from: { proposal: Math.random(), title: a }, to: { entity: 'e', title: b } } })
  assert.equal(P.fingerprint(link('A', 'B'), h), P.fingerprint(link('a', 'b'), h))
  assert.notEqual(P.fingerprint(link('A', 'B'), h), P.fingerprint(link('B', 'A'), h))
})

// ── Quotations ─────────────────────────────────────────────────────────────
const TEXT = 'First words of the book that stand alone.\n\n'
  + 'Knowledge is “nothing but” perception, says Theaetetus. Socrates doubts it at once.\n\n'.padEnd(600, 'x ')
  + '\n\nWhat is a [proof](http://x.y/z)? It is **more** than a true belief with an account of it.'
const passages = splitPassages(TEXT, 0, TEXT.length, [0, 300, 640])
const hash = s => `h${s.length}`

test('passages are numbered, keep their place, and hold the raw text', () => {
  passages.forEach((p, i) => { assert.equal(p.n, i + 1); assert.equal(TEXT.slice(p.offset, p.offset + p.raw.length), p.raw) })
  assert.equal(passages.at(-1).page, 3)
})
test('a quotation is found through curly quotes, emphasis, links and case', () => {
  const a = locateQuote('knowledge is "nothing but" perception', passages)
  assert.match(a.excerpt, /“nothing but” perception/)
  assert.ok(locateQuote('What is a proof? It is more than a true belief', passages))
})
test('what is kept is the book, not the model\'s copy', () => {
  const drift = locateQuote('It is more than a true belief with an account of the thing that is known by us', passages)
  assert.ok(drift)
  assert.doesNotMatch(drift.excerpt, /known by us/)
})
test('a quotation that is not in the book is not found', () => {
  assert.equal(locateQuote('Socrates agrees with him completely about everything', passages), null)
  assert.equal(locateQuote('proof', passages), null)
})

// ── Replies ────────────────────────────────────────────────────────────────
test('a reply is read through fences and raw TeX', () => {
  assert.deepEqual(P.parseReply('Sure!\n```json\n{"items":[]}\n```'), { items: [] })
  assert.equal(P.parseReply('{"t":"$\\alpha$"}').t, '$\\alpha$')
  assert.equal(P.parseReply('no'), null)
  assert.equal(P.parseReply('{"cut":['), null)
})

// Live, 9 replies in 16 came back as bare words, and every one was refused.
test('a spoken reply is read with or without its wrapping, and a broken wrapping is not shown', () => {
  assert.deepEqual(P.parseWords('That is fair. Is a globe a map?'), { reply: 'That is fair. Is a globe a map?' })
  assert.deepEqual(P.parseWords('"Not sure" is fair, and {a, b} is a set.'), { reply: '"Not sure" is fair, and {a, b} is a set.' })
  assert.deepEqual(P.parseWords('```json\n{"reply":"Yes."}\n```'), { reply: 'Yes.' })
  for (const bad of ['', '  ', '{"reply":"cut', '```json\n{"reply":', '{"reply":""}']) assert.equal(P.parseWords(bad), null)
})

const Q1 = 'Knowledge is nothing but perception, says Theaetetus'
const Q2 = 'It is more than a true belief with an account of it'
const items = P.readItems([{ items: [
  { kind: 'claim', title: 'Knowledge is perception', description: 'd', quote: Q1, passage: 1 },
  { kind: 'concept', title: 'Proof', description: 'd', treatment: 'explains', quote: Q2 },
  { kind: 'concept', title: 'Justified true belief', description: 'd', treatment: 'explains', quote: Q2 },
  { kind: 'question', title: 'What is an account?', description: 'd', quote: Q2 },
  { kind: 'concept', title: 'Invented', description: 'd', quote: 'this sentence is nowhere in the text' },
  { kind: 'nonsense', title: 'x', quote: Q1 }, null, 'junk',
] }, null], passages, hash)

test('an idea whose quotation is not in the text is dropped', () => {
  assert.deepEqual(items.map(i => i.title), ['Knowledge is perception', 'Proof', 'Justified true belief', 'What is an account?'])
  assert.equal(items[0].predicate, 'claims')
  assert.equal(items[3].predicate, 'raises')
})

const run = (reply, extra = {}, verdicts) => {
  let n = 0
  const { drafts, ids } = P.draft({
    items, reply, held: [], atlas: [], turned: [], passages, hash, newId: () => `u${++n}`, ...extra,
  })
  return P.settle(drafts, ids, { verdicts: verdicts ?? drafts.map(d => ({ id: d.ref, score: 0.9 })) })
}
const held = [{ id: 'e1', kind: 'concept', title: 'JTB', aliases: [] }, { id: 'e2', kind: 'concept', title: 'Proof', aliases: [] }]

test('something already held is linked, not created twice', () => {
  const rows = run({ same: [{ item: 'i3', as: 'K1', why: 'same' }] }, { held })
  const jtb = rows.find(r => r.payload.target?.entity === 'e1')
  assert.equal(jtb.operation, 'ALIAS')
  assert.equal(jtb.section, 'known')
  // The model said nothing about this one. Its name is enough.
  assert.equal(rows.find(r => r.payload.target?.entity === 'e2').operation, 'LINK')
})
test('an atlas match points at the atlas and says where to practise', () => {
  const rows = run({ same: [{ item: 'i2', as: 'A1' }] }, { atlas: [{ id: 'proofs', name: 'Mathematical proof', href: '/learn?x' }] })
  const r = rows.find(x => x.payload.target?.canonical === 'proofs')
  assert.equal(r.payload.title, 'Mathematical proof')
  assert.equal(r.payload.href, '/learn?x')
})
test('a claim is never an atlas concept, and a question is never an idea', () => {
  const rows = run({ same: [{ item: 'i1', as: 'A1' }, { item: 'i4', as: 'K1' }] }, { held, atlas: [{ id: 'x', name: 'Account' }] })
  assert.equal(rows.find(r => r.payload.title === 'Knowledge is perception').operation, 'CREATE')
  assert.equal(rows.find(r => r.payload.title === 'What is an account?').section, 'question')
})
test('one text\'s claim may be another\'s concept, and the critic is shown both', () => {
  const kept = [{ ...held[0], description: 'justified true belief' }]
  let n = 0
  const { drafts } = P.draft({ items, reply: { same: [{ item: 'i1', as: 'K1' }] }, held: kept, atlas: [], turned: [], passages, hash, newId: () => `u${++n}` })
  assert.equal(drafts[0].payload.target.entity, 'e1')
  assert.match(criticPrompt('B', drafts, passages, kept).user, /KEPT "JTB" \(justified true belief\)/)
})
test('a reference to nothing is ignored', () => {
  const rows = run({ same: [{ item: 'i2', as: 'K9' }, { item: 'i99', as: 'A1' }],
    relations: [{ from: 'i1', relation: 'refines', to: 'K7', why: 'w', quote: Q1 }] })
  assert.ok(rows.every(r => r.operation === 'CREATE'))
})
test('what was turned down stays turned down', () => {
  const rows = run({}, { turned: [{ subject_key: 'idea:proof', reject_reason: null }] })
  assert.ok(!rows.some(r => r.payload.title === 'Proof'))
  assert.equal(rows.length, 3)
})
test('duplicates fold together, in a circle too', () => {
  const rows = run({ duplicates: [{ keep: 'i2', drop: 'i3' }, { keep: 'i3', drop: 'i2' }] })
  assert.equal(rows.filter(r => r.section === 'new').length, 2)
})
const relation = { from: 'i1', relation: 'contradicts', to: 'i3', why: 'because i1 is not i77', quote: Q2 }
test('a connection needs a known relation, a reason, a quotation, and two different ends', () => {
  const links = r => run({ relations: [r] }).filter(x => x.section === 'connection')
  assert.equal(links(relation)[0].operation, 'CONTRADICT')
  assert.equal(links(relation)[0].rationale, 'because “Knowledge is perception” is not i77')
  assert.equal(links({ ...relation, relation: 'vibes' }).length, 0)
  assert.equal(links({ ...relation, relation: 'constructor' }).length, 0)
  assert.equal(links({ ...relation, why: '' }).length, 0)
  assert.equal(links({ ...relation, quote: 'never said anywhere in here' }).length, 0)
  assert.equal(links({ ...relation, to: 'i1' }).length, 0)
})
test('a connection points at the ids of the ideas it joins, by their final names', () => {
  const rows = run({ relations: [relation] }, {}, [
    { id: 'i1', score: 0.9, title: 'Knowing is perceiving' }, { id: 'i3', score: 0.9 }, { id: 'r1', score: 0.9 }])
  const link = rows.find(r => r.section === 'connection')
  assert.equal(link.payload.from.title, 'Knowing is perceiving')
  assert.equal(rows.find(r => r.id === link.payload.from.proposal).payload.title, 'Knowing is perceiving')
})
test('a connection goes when the critic drops either end', () => {
  const rows = run({ relations: [relation] }, {}, [{ id: 'i1', score: 0.9 }, { id: 'i3', score: 0.2 }, { id: 'r1', score: 1 }])
  assert.deepEqual(rows.map(r => r.section), ['new'])
})
test('silence from the critic is not approval', () => {
  assert.equal(run({}, {}, []).length, 0)
})
test('the first pass is told nothing about the reader', () => {
  const p = extractPrompt('Book', 'Ch', passages, 9)
  assert.doesNotMatch(p.system + p.user, /ALREADY ON THE MAP|ATLAS/)
  assert.match(reconcilePrompt('Book', items, held, [], [], passages).user, /K2 \[concept\] Proof/)
})

// ── What the librarian is told ─────────────────────────────────────────────
const row = (subject, predicate, object, page = 3) => ({
  predicate, note: null, subject, object, evidence: [{ excerpt: 'the words', page }] })
const work = { id: 'w', kind: 'work', title: 'Theaetetus', book_id: 7, stance: 'undecided' }
const idea = (id, title, stance = 'undecided', kind = 'concept') => ({ id, kind, title, stance, book_id: null, description: null })

test('the librarian is told what bears on the message, and whose claim it is', () => {
  const s = renderKnowledge([
    row(work, 'claims', idea('a', 'Knowledge is perception', 'disagree', 'claim')),
    row(work, 'explains', idea('b', 'Tidal friction')),
  ], 'what did I read about perception?', null)
  assert.match(s, /Knowledge is perception/)
  assert.match(s, /reader disagrees/)
  assert.match(s, /p\. ?3/)
  assert.ok(s.indexOf('Knowledge is perception') < (s.indexOf('Tidal friction') + 1 || Infinity))
})
test('an empty map says nothing at all', () => assert.equal(renderKnowledge([], 'x', null), ''))

rmSync(out, { recursive: true, force: true })
console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
