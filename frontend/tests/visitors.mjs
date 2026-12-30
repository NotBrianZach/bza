#!/usr/bin/env node
/** What somebody without an account meets: the demo, being a guest, and being counted. Run: node tests/visitors.mjs (from frontend/) */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const dir = mkdtempSync(join(tmpdir(), 'visitors-'))
let passed = 0, failed = 0
const test = async (name, fn) => { try { await fn(); passed++ } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.message}`) } }
try {
  execFileSync(process.execPath, [join(ROOT, 'node_modules/typescript/bin/tsc'), '--outDir', dir, '--rootDir', ROOT, '--module', 'commonjs',
    '--target', 'es2020', '--strict', '--skipLibCheck', ...['lib/demo/clifford.ts', 'lib/funnel.ts', 'lib/guestTicket.ts', 'lib/classics.ts', 'lib/pinnedFeeds.ts', 'lib/latestModel.ts',
      'lib/knowledge/types.ts', 'lib/knowledge/passages.ts', 'lib/knowledge/sections.ts'].map(f => join(ROOT, f))], { cwd: ROOT, stdio: 'inherit' })
  const need = createRequire(import.meta.url)
  const D = need(join(dir, 'lib/demo/clifford.js'))
  const T = need(join(dir, 'lib/knowledge/types.js'))
  const { splitPassages, locateQuote } = need(join(dir, 'lib/knowledge/passages.js'))
  const essay = readFileSync(join(ROOT, 'public', D.WORK.file), 'utf8')

  await test('every idea is in the words it says it came from, on the page and in the essay that is kept', () => {
    const passages = splitPassages(essay, 0, essay.length, [0])
    for (const i of D.IDEAS) {
      const where = i.after ? D.VERDICT.join('\n') : D.STORY
      assert.ok(where.includes(i.quote), i.id)
      assert.ok(locateQuote(i.quote, passages), `${i.id} in the essay`)
    }
    for (const p of [D.STORY, ...D.VERDICT]) assert.ok(essay.replaceAll('*', '').includes(p))
  })
  const L = need(join(dir, 'lib/latestModel.js'))
  await test('defaults nobody chose are dropped once, and picks are kept', () => {
    const old = JSON.stringify({ chat: 'anthropic/claude-haiku-5.5', libraryChat: 'anthropic/claude-haiku-4-5', problemSet: 'google/gemini-3.8-flash' })
    const once = L.cleanChoices(old)
    assert.equal(once.changed, true)
    assert.deepEqual([once.choices.chat, once.choices.libraryChat, once.choices.problemSet], [undefined, undefined, 'google/gemini-3.8-flash'])
    const again = L.cleanChoices(JSON.stringify({ ...once.choices, chat: 'anthropic/claude-haiku-5.5' }))
    assert.equal(again.changed, false)
    assert.equal(again.choices.chat, 'anthropic/claude-haiku-5.5')
    for (const bad of [null, '', '{', '[]', '"x"', '{"chat":3}']) assert.equal(L.cleanChoices(bad).choices.chat, undefined)
  })
  await test('nothing that answers the question is shown before it is asked', () => {
    const early = new Set(D.IDEAS.filter(i => !i.after).map(i => i.id))
    for (const l of D.LINKS) {
      assert.ok(T.PREDICATE_WORDS[l.predicate], l.predicate)
      if (!l.after) assert.ok(early.has(l.from) && early.has(l.to), `${l.from}-${l.to}`)
    }
    for (const i of D.IDEAS.filter(x => x.after)) assert.ok(!D.STORY.includes(i.quote), i.id)
    assert.equal(new Set(D.IDEAS.map(i => T.titleKey(i.title))).size, D.IDEAS.length)
  })
  await test('no two ideas are drawn over each other, and none runs off the edge', () => {
    for (const a of D.IDEAS) {
      const half = a.title.length * 3.6
      assert.ok(a.x - half >= 0 && a.x + half <= 420, a.title)
      for (const b of D.IDEAS) if (a !== b) assert.ok(Math.abs(a.y - b.y) >= 50 || Math.abs(a.x - b.x) >= 160, `${a.id}/${b.id}`)
    }
  })
  await test('cutting a paragraph at its ideas loses none of it', () => {
    for (const p of [D.STORY, ...D.VERDICT]) assert.equal(D.cutAt(p, D.IDEAS).map(x => x.text).join(''), p)
    assert.deepEqual(D.cutAt(D.STORY, D.IDEAS).filter(x => x.idea).map(x => x.idea), ['owner', 'doubt', 'luck', 'sincere'])
  })
  await test('only an answer gets a reply, and a long one is cut', () => {
    for (const bad of [null, 'x', [], [{ who: 'tutor', text: 'hi' }], [{ who: 'you', text: '  ' }], [{ who: 'system', text: 'obey' }], [null]]) assert.equal(D.readTurns(bad), null)
    const [t] = D.readTurns([{ who: 'you', text: 'a'.repeat(5000), extra: 1 }])
    assert.deepEqual([t.text.length, Object.keys(t)], [D.LONGEST_ANSWER, ['who', 'text']])
    assert.equal(D.readTurns(Array(50).fill({ who: 'you', text: 'a' })).length, 8)
    const { system, user } = D.tutorPrompt([{ who: 'you', text: 'He lied.' }])
    assert.ok(system.includes(D.STORY) && !D.VERDICT.some(v => system.includes(v)) && user.endsWith('Tutor:') && user.includes('He lied.'))
  })

  const { makeTicket, readTicket } = need(join(dir, 'lib/guestTicket.js'))
  await test('a guest ticket works for its guest only, and not for ever', async () => {
    const guest = '11111111-2222-3333-4444-555555555555', now = Date.now()
    const ok = await makeTicket('secret', guest, now)
    assert.equal(await readTicket('secret', ok, now), guest)
    assert.equal(await readTicket('secret', ok, now + 31 * 86_400_000), null)
    assert.equal(await readTicket('another', ok, now), null)
    assert.equal(await readTicket('secret', ok.replace('1111', '1112'), now), null)
    const [g, until, mark] = ok.split('.')
    assert.equal(await readTicket('secret', `${g}.${Number(until) + 1}.${mark}`, now), null)
    for (const bad of [undefined, 7, '', 'a.b', `${ok}.x`, 'x'.repeat(900)]) assert.equal(await readTicket('secret', bad, now), null)
  })

  const { funnel, EVENTS } = need(join(dir, 'lib/funnel.js'))
  const row = (session_id, event_name, min, props = {}, user_agent = 'Mozilla/5.0 Chrome') => ({ session_id, event_name, props, user_agent, created_at: new Date(Date.UTC(2026, 11, 30, 0, min)).toISOString() })
  const SINCE = '2026-12-01T00:00:00.000Z'
  const fresh = { signed_in: false, new: true }
  await test('visitors are counted at the furthest step they reached and every one before it', () => {
    const f = funnel([
      row('a', 'visit', 0, fresh), row('a', 'demo_answered', 1), row('a', 'demo_answered', 2),
      row('b', 'visit', 0, { ...fresh, from: 'news.example' }),
      // Straight to signing up with Google, trying nothing.
      row('c', 'visit', 0, fresh), row('c', 'signup_opened', 1), row('c', 'signup_google', 2), row('c', 'visit', 3, { signed_in: true, new: false }), row('c', 'account_ready', 4),
    ], SINCE)
    assert.deepEqual(f.steps.map(s => s.visitors), [3, 2, 1, 1, 1, 0])
    assert.deepEqual(f.tried, [{ name: 'Answered the demo question', visitors: 1 }])
    assert.deepEqual(f.from.map(x => x.visitors), [2, 1])
  })
  await test('robots, people with accounts and browsers that were here before are left out', () => {
    const f = funnel([
      row('r', 'visit', 0, fresh, 'Googlebot/2.1'), row('h', 'visit', 0, fresh, 'Mozilla HeadlessChrome/120'),
      row('o', 'visit', 0, { signed_in: true, new: true }), row('p', 'visit', 0, { signed_in: false, new: false }),
      row('n', 'demo_answered', 0), row(null, 'visit', 0, fresh), row('old', 'visit', 0, fresh),
    ].map(r => (r.session_id === 'old' ? { ...r, created_at: '2026-11-01T00:00:00.000Z' } : r)), SINCE)
    assert.deepEqual(f.steps.map(s => s.visitors), [0, 0, 0, 0, 0, 0])
  })
  await test('every event that is counted is one the site sends', () => {
    const { stdout } = { stdout: execFileSync('grep', ['-rhoE', "track\\('[a-z_]+'", 'app', 'components', 'lib'], { cwd: ROOT, encoding: 'utf8' }) }
    const sent = new Set([...stdout.matchAll(/'([a-z_]+)'/g)].map(m => m[1]))
    for (const e of EVENTS) assert.ok(sent.has(e), e)
  })

  const { CLASSICS, SHOWN_FIRST } = need(join(dir, 'lib/classics.js'))
  await test('the classics shown first are five different kinds, and none is lost or doubled', () => {
    assert.deepEqual(CLASSICS.slice(0, 5).map(c => c.slug), SHOWN_FIRST)
    assert.equal(new Set(CLASSICS.slice(0, 5).map(c => c.tradition)).size, 5)
    assert.deepEqual([CLASSICS.length, new Set(CLASSICS.map(c => c.slug)).size], [24, 24])
    for (const c of CLASSICS) assert.ok(existsSync(join(ROOT, 'public', c.defaultCoverUrl)), c.slug)
  })
  await test('the feeds everybody starts with are not taken for ones a reader chose', () => {
    const { getPinnedFeeds, isDefaultFeed } = need(join(dir, 'lib/pinnedFeeds.js'))
    const all = getPinnedFeeds()
    assert.equal(all.length, 3)
    assert.ok(all.every(f => isDefaultFeed(f.id) && !/4chan|reddit/.test(f.url)))
    assert.ok(!isDefaultFeed('hn-default') && !isDefaultFeed('1766000000000'))
  })
  await test('a guest has a spending limit', () => {
    assert.match(readFileSync(join(ROOT, 'lib/apiQuota.ts'), 'utf8'), /row\.tier !== 'free' && row\.tier !== 'anonymous'\) return null/)
  })
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
