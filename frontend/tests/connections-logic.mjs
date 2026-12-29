#!/usr/bin/env node
/**
 * From a concept to a page and back: the rules, without a database.
 * tests/knowledge-db.mjs has the half that needs one.
 * Run: node tests/connections-logic.mjs   (from frontend/)
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const out = mkdtempSync(join(tmpdir(), 'connections-logic-'))
writeFileSync(join(out, 'tsconfig.json'), JSON.stringify({
  compilerOptions: {
    outDir: out, rootDir: join(ROOT, 'lib'), baseUrl: ROOT, paths: { '@/*': ['./*'] }, module: 'commonjs',
    target: 'es2020', lib: ['es2022', 'dom'], moduleResolution: 'node', skipLibCheck: true, strict: true, types: [],
  },
  files: ['knowledge/connections.ts', 'knowledge/locate.ts', 'librarian/play.ts'].map(f => join(ROOT, 'lib', f)),
}))
execFileSync(process.execPath, [join(ROOT, 'node_modules/typescript/bin/tsc'), '-p', out], { cwd: ROOT, stdio: 'inherit' })
const need = createRequire(import.meta.url)
const C = need(join(out, 'knowledge/connections.js'))
const { findPassage } = need(join(out, 'knowledge/locate.js'))
const { splitPassages } = need(join(out, 'knowledge/passages.js'))
const { describeExercises } = need(join(out, 'librarian/play.js'))

let failed = 0, passed = 0
const test = async (name, fn) => {
  try { await fn(); passed++ } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.message}`) }
}

const sequences = { id: 'sequences', name: 'Sequences', practiceHref: '/learn?tab=practice&concept=sequences' }
const bare = { id: 'no-such-game', name: 'Bare', practiceHref: null }
let n = 0
const row = (over = {}) => ({
  concept_id: 'sequences', book_id: 1, book_title: 'Book One', assertion_id: 'a1', evidence_id: `e${++n}`,
  predicate: 'explains', section: 'Chapter 3', section_start: 900, page: 12, char_offset: 1000, excerpt: 'A sequence is a list.', ...over,
})

await test('an accepted passage is found from the concept, beside the game', () => {
  const c = C.connectionsFor(sequences, [row({ evidence_id: 'x y' })], 'loaded')
  assert.deepEqual(c.games.map(g => [g.slug, g.href]), [['sequencebreaker', '/games/sequencebreaker']])
  assert.equal(c.readings[0].passages[0].href, '/books/1?page=12&passage=x%20y')
  assert.equal(c.practiceHref, sequences.practiceHref)
})
await test('an excerpt is shown without its bold marks', () => {
  const c = C.connectionsFor(sequences, [row({ excerpt: 'A **sequence** is a __list__ of 2*3.' })], 'loaded')
  assert.equal(c.readings[0].passages[0].excerpt, 'A sequence is a list of 2*3.')
})
await test('explaining comes before proving, then the earlier, then the evidence id', () => {
  const c = C.connectionsFor(sequences, [
    row({ predicate: 'proves', char_offset: 1, evidence_id: 'p' }), row({ char_offset: 9, evidence_id: 'late' }),
    row({ char_offset: 5, evidence_id: 'b' }), row({ char_offset: 5, evidence_id: 'a' }), row({ predicate: 'introduces', char_offset: 2, evidence_id: 'i' }),
  ], 'loaded')
  assert.deepEqual(c.readings[0].passages.map(p => p.evidenceId), ['a', 'b', 'late', 'i', 'p'])
})
await test('three books, the rest counted, and all of them when asked', () => {
  const rows = [1, 2, 3, 4, 5].map(b => row({ book_id: b, book_title: `B${b}`, char_offset: b }))
  const c = C.connectionsFor(sequences, rows, 'loaded')
  assert.deepEqual(c.readings.map(r => r.bookId), [1, 2, 3])
  assert.equal(c.more, 2)
  assert.equal(C.connectionsFor(sequences, rows, 'loaded', true).readings.length, 5)
})
await test('using an idea is further work, and mentioning or assuming it is nothing', () => {
  const c = C.connectionsFor(sequences, ['applies', 'mentions', 'assumes', 'claims', 'analogous_to'].map(predicate => row({ predicate })), 'loaded')
  assert.equal(c.readings.length, 0)
  assert.deepEqual(c.further.flatMap(b => b.passages.map(p => p.predicate)), ['applies'])
})
await test('a library that could not be read is not an empty one, and the games stay', () => {
  for (const state of ['unavailable', 'signed-out']) {
    const c = C.connectionsFor(sequences, [row()], state)
    assert.equal(c.libraryState, state)
    assert.equal(c.readings.length, 0)
    assert.equal(c.games.length, 1)
  }
})
await test('a game is matched on the exact concept, and no practice means no link', () => {
  const c = C.connectionsFor(bare, [row()], 'loaded')
  assert.deepEqual([c.games, c.readings, c.practiceHref], [[], [], null])
})
await test('a book lists what it leads to by chapter, without retired concepts', () => {
  const known = id => (id === 'sequences' ? sequences : null)
  const chapters = C.chaptersOf([
    row({ section: 'Chapter 9', section_start: 5000, char_offset: 5100 }), row(), row({ char_offset: 1200 }),
    row({ concept_id: 'gone' }), row({ predicate: 'applies', section_start: 1 }),
  ], known)
  assert.deepEqual(chapters.map(c => [c.section, c.concepts.length, c.concepts[0].games[0].slug]),
    [['Chapter 3', 1, 'sequencebreaker'], ['Chapter 9', 1, 'sequencebreaker']])
})

// ── The librarian ──────────────────────────────────────────────────────────
await test('a concept is named by its whole name, and the longer name wins', () => {
  const all = ['Sequences', 'Arithmetic sequences', 'Limits', 'Prime factorisation'].map(name => ({ name }))
  const named = s => C.namedConcepts(s, all).map(c => c.name)
  assert.deepEqual(named('Where did I read about arithmetic sequences?'), ['Arithmetic sequences'])
  assert.deepEqual(named('what is a sequence, and what is a limit'), ['Sequences', 'Limits'])
  assert.deepEqual(named('consequences of the unlimited'), [])
})
await test('the librarian gets the passage, its page, and no claim of mastery', () => {
  const text = C.describeConnections([C.connectionsFor(sequences, [row()], 'loaded')])
  for (const s of ['"Book One"', 'Chapter 3', 'p. 12', 'A sequence is a list.', 'not evidence they have mastered']) assert.ok(text.includes(s), s)
  assert.equal(C.describeConnections([C.connectionsFor(sequences, [row()], 'unavailable')]), '')
})
await test('which games use a concept is said from the registry', () => {
  const text = describeExercises([{ id: 'g', name: 'G', tagline: '', href: null }, { id: 's', name: 'S', tagline: '', href: '/games/s', exercises: ['Sequences', 'Parity'] }])
  assert.match(text, /S \(\/games\/s\): Sequences, Parity/)
  assert.doesNotMatch(text, /- G/)
  assert.equal(describeExercises([]), '')
})

// ── Finding the passage again ──────────────────────────────────────────────
const sha = async s => createHash('sha256').update(s).digest('hex').slice(0, 32)
const para = (w, i) => `${w} paragraph ${i} says something particular about its own subject. `.repeat(9).trim()
const lay = (...paras) => {
  const text = paras.join('\n\n')
  return [text, [{ title: 'x', kind: 'whole', startPage: 1, endPage: Math.ceil(text.length / 400), start: 0, end: text.length }],
    Array.from({ length: Math.ceil(text.length / 400) }, (_, i) => i * 400)]
}
const before = lay(para('Alpha', 1), para('Beta', 2), para('Gamma', 3))
const target = splitPassages(before[0], 0, before[0].length, before[2])[1]
const kept = { offset: target.offset, hash: await sha(target.raw), excerpt: 'Beta paragraph 2 says something particular about its own subject.' }
await test('an unchanged text opens at the passage', async () => {
  assert.deepEqual(await findPassage(...before, kept, sha), { page: target.page, moved: false })
})
await test('a passage that moved is followed when there is one place for it', async () => {
  const f = await findPassage(...lay(para('New', 0), para('Alpha', 1), para('Beta', 2), para('Gamma', 3)), kept, sha)
  assert.equal(f.moved, true)
  assert.ok(f.page > target.page)
})
await test('the same words cut differently are still found', async () => {
  const f = await findPassage(...lay(para('Alpha', 1), `${para('Beta', 2)} And a line more.`, para('Gamma', 3)), kept, sha)
  assert.equal(f.moved, true)
})
await test('two places it could be, or none, is a passage that is gone', async () => {
  assert.equal(await findPassage(...lay(para('New', 0), para('Beta', 2), para('Beta', 2)), kept, sha), null)
  assert.equal(await findPassage(...lay(para('Alpha', 1), para('Delta', 2), para('Gamma', 3)), kept, sha), null)
})

// ── What must not be wired up ──────────────────────────────────────────────
await test('nothing on this path writes strength, or tells the server who is asking', () => {
  const read = f => readFileSync(join(ROOT, f), 'utf8')
  for (const f of ['lib/knowledge/connections.ts', 'app/api/knowledge/connections/route.ts', 'components/knowledge/ConceptReadings.tsx']) {
    assert.doesNotMatch(read(f), /concept_point_strength|\.insert\(|\.upsert\(|\.rpc\(/, f)
  }
  const route = read('app/api/knowledge/connections/route.ts')
  assert.doesNotMatch(route, /SERVICE_ROLE|get\('user/)
  assert.match(route, /private, no-store/)
})
await test('both maps offer reading on a blocked road only, from what is missing', () => {
  for (const f of ['components/concepts/TraversalMap.tsx', 'components/concepts/ArmatureMap.tsx']) {
    const s = readFileSync(join(ROOT, f), 'utf8')
    assert.match(s, /response\.outcome === 'blocked' && [^\n]*missing[\s\S]{0,120}<ConceptReadings[^>]*response\.missing\.map\(m => m\.conceptId\)/, f)
  }
})
await test('the chat about one book is never given the map of all of them', () => {
  const chat = readFileSync(join(ROOT, 'app/api/chat/route.ts'), 'utf8')
  assert.doesNotMatch(chat, /knowledge\/(store|connections)/)
})

rmSync(out, { recursive: true, force: true })
console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
