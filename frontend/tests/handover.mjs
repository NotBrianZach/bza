#!/usr/bin/env node
/**
 * Books saved in a browser moving into an account, and who may convert a PDF.
 * Runs the real modules against a stand-in browser, database and storage.
 *
 * Run: node tests/handover.mjs      (from frontend/)
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const ts = createRequire(import.meta.url)('typescript')
let passed = 0, failed = 0
const test = async (name, f) => { try { await f(); passed++; console.log('  ok ', name) } catch (e) { failed++; console.log('  FAIL', name, '\n', e.message) } }
const load = (file, stubs) => {
  const js = ts.transpileModule(readFileSync(new URL('../' + file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
  const m = { exports: {} }
  new Function('require', 'module', 'exports', js)(id => { if (!(id in stubs)) throw new Error(`unstubbed import ${id}`); return stubs[id] }, m, m.exports)
  return m.exports
}
console.error = () => {}

/* ── The browser ────────────────────────────────────────────────────────── */
let kept, texts
globalThis.localStorage = new Proxy({}, {
  get: (_t, k) => ({ getItem: x => kept.get(x) ?? null, setItem: (x, v) => { kept.set(x, String(v)) }, removeItem: x => { kept.delete(x) } })[k] ?? kept.get(k),
  ownKeys: () => [...kept.keys()], getOwnPropertyDescriptor: (_t, k) => kept.has(k) ? { enumerable: true, configurable: true, value: kept.get(k) } : undefined,
})
// The text store, as lib/localStorage.ts sees it: IndexedDB, refused, so it falls back to local storage.
globalThis.indexedDB = { open() { throw new Error('refused') } }
Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true })
const L = load('lib/localStorage.ts', { '@/types': {} })

let uploads, rows, who, breakOn
const supabase = {
  auth: { getSession: async () => ({ data: { session: who ? { user: who } : null } }) },
  from: table => {
    const put = async row => { if (breakOn === table) return { error: { message: 'down' } }; rows.push([table, row]); return { error: null } }
    return { insert: put, upsert: put }
  },
}
const booksQueries = { upload: async (file, meta) => {
  if (breakOn === file.name) throw new Error('refused')
  uploads.push({ ...meta, text: await file.text() }); return { id: 900 + uploads.length }
} }
const M = load('lib/moveBooks.ts', { './supabase': { supabase }, './queries/books': { booksQueries }, './localStorage': L, '@/components/reader/textPipeline': { DEFAULT_CHAR_PAGE_LENGTH: 420 }, '@/types': {} })

const put = async (id, title, extra = {}, page = 0) => {
  kept.set('bza_books', JSON.stringify([...L.getLocalBooks(), { id, title, file_path: 'local', total_pages: 9, ...extra }]))
  await L.saveBookContent(id, `text of ${title}`)
  if (page) { L.saveLocalProgress(id, page); kept.set(`bza-scroll-frac-${id}`, `0.4:${page}`) }
}
const T = (name, f) => test(name, async () => { kept = new Map(); uploads = []; rows = []; who = { id: 'me', email: 'x' }; breakOn = null; await f() })

await T('a book moves with its text, its page and its cover, and leaves the browser', async () => {
  await put(1, 'Meno', { cover_url: '/c.jpg' }, 7); kept.set('bza-classic-book-id-meno', '1')
  assert.deepEqual(await M.moveLocalBooks(), { moved: [901], left: [] })
  assert.deepEqual([uploads[0].text, uploads[0].title, uploads[0].charPageLength], ['text of Meno', 'Meno', 420])
  assert.deepEqual(rows.map(([t, r]) => [t, r.user_id, r.book_id, r.current_page ?? r.image_url]), [['page_images', 'me', 901, '/c.jpg'], ['reading_progress', 'me', 901, 7]])
  assert.deepEqual([L.getLocalBooks().length, await L.getBookContent(1), L.getLocalProgress(1)], [0, null, null])
  assert.deepEqual([kept.get('bza-scroll-frac-901'), kept.get('bza-scroll-frac-1'), kept.get('bza-classic-book-id-meno'), M.movedTo(1), M.movedTo(2)], ['0.4:7', undefined, '901', 901, null])
})
await T('a saved chat stays a chat, so it can be gone on with', async () => {
  await put(1, 'Talk', { content_type: 'chat_book' }); await M.moveLocalBooks()
  assert.equal(uploads[0].articleType, 'chat_book')
})
await T('one that cannot be moved stays, and does not stop the others', async () => {
  await put(1, 'Bad'); await put(2, 'Good'); await put(3, 'Empty'); await L.deleteBookContent(3); breakOn = 'Bad.md'
  assert.deepEqual(await M.moveLocalBooks(), { moved: [901], left: ['Bad', 'Empty'] })
  assert.deepEqual([L.getLocalBooks().map(b => b.title), await L.getBookContent(1)], [['Bad', 'Empty'], 'text of Bad'])
})
await T('cut off after the upload, it is finished next time and not added twice', async () => {
  await put(1, 'Meno', {}, 5); breakOn = 'reading_progress'
  assert.deepEqual(await M.moveLocalBooks(), { moved: [], left: ['Meno'] })
  assert.equal(await L.getBookContent(1), 'text of Meno')
  breakOn = null
  assert.deepEqual([await M.moveLocalBooks(), uploads.length, rows[0][1].current_page], [{ moved: [901], left: [] }, 1, 5])
})
await T('a guest’s books are not moved anywhere', async () => {
  await put(1, 'Meno'); who = { id: 'guest' }
  await assert.rejects(M.moveLocalBooks()); assert.deepEqual([uploads.length, L.getLocalBooks().length], [0, 1])
})
await T('books somebody chose to leave are not offered again, but a new one is', async () => {
  await put(1, 'Meno'); assert.equal(M.booksToOffer().length, 1)
  M.declineBooks(); assert.equal(M.booksToOffer().length, 0)
  await put(2, 'Ion'); assert.deepEqual(M.booksToOffer().map(b => b.id), [2])
})

/* ── PDFs ───────────────────────────────────────────────────────────────── */
let tier, used, spent, fetched, removed, asked
const db = {
  auth: { getUser: async () => ({ data: { user: { id: 'me' } }, error: null }) },
  rpc: async () => ({ data: [{ tier, spend_this_month: spent, spend_limit: 5 }] }),
  from: () => { const q = { select: () => q, eq: () => q, gte: async (_c, v) => { asked = v; return { count: used } } }; return q },
  storage: { from: () => ({ createSignedUrl: async p => ({ data: { signedUrl: 'https://s.test/' + p } }), download: async () => ({ data: new Blob(['pdf']) }), remove: async p => { removed.push(...p) } }) },
}
const shared = {
  '@supabase/supabase-js': { createClient: () => db }, './supabaseSchema': { serverData: {} }, '@/lib/supabaseSchema': { serverData: {} },
  'next/server': { NextResponse: { json: (body, init) => ({ body, status: init?.status ?? 200 }) } }, '@/lib/apiCost': { logUnitCall: async () => {}, jinaTokens: () => 1 },
}
const quota = load('lib/apiQuota.ts', shared)
const routes = { ...shared, '@/lib/apiQuota': quota, '@/lib/ownUpload': load('lib/ownUpload.ts', {}), '@/lib/jinaReader': load('lib/jinaReader.ts', {}) }
process.env.MATHPIX_APP_ID = process.env.MATHPIX_APP_KEY = 'x'
let read = 'word '.repeat(50)
globalThis.fetch = async url => { fetched.push(String(url)); return { ok: true, text: async () => read, json: async () => ({ pdf_id: 'p', status: 'completed', num_pages: 2 }) } }
const post = async (route, body) => { fetched = []; removed = []; return load(`app/api/${route}/route.ts`, routes).POST({ json: async () => ({ authToken: 't', ...body }) }) }
const mine = { storagePath: 'users/me/uploads/a.pdf' }
const as = (t, n = 0, s = 0) => { tier = t; used = n; spent = s }

await test('guests and free accounts can convert so many PDFs a month, and so can Pro', async () => {
  for (const [t, n, status] of [['anonymous', 4, 200], ['anonymous', 5, 429], ['free', 5, 200], ['free', 30, 429], ['pro', 299, 200], ['pro', 300, 429], ['new-plan', 5, 429]]) {
    as(t, n); const r = await post('process-pdf', mine)
    assert.deepEqual([t, n, r.status, fetched.length], [t, n, status, status === 200 ? 1 : 0])
  }
  as('free', 0, 5); assert.equal((await post('process-pdf', mine)).status, 429)
  assert.match(asked, /^\d{4}-\d\d-01T00:00:00/)
})
await test('a converted PDF starts with its own words, not the lines the converter adds', async () => {
  const was = read, head = 'Title: a.pdf\n\nURL Source: https://s.test/a.pdf?token=secret\n\nPublished Time: x\n\nWarning: one\n\nWarning: two\n\nNumber of Pages: 1\n\nMarkdown Content:\n'
  as('free')
  read = head + '## Note: keep this\n\nThe text of it.'
  assert.equal((await post('process-pdf', mine)).body.markdown, '## Note: keep this\n\nThe text of it.')
  read = 'Title: Of Mice and Men\n\nA few miles south of Soledad.'
  assert.equal((await post('process-pdf', mine)).body.markdown, read)
  read = head
  const none = await post('process-pdf', mine)
  assert.equal(none.status, 422); assert.match(none.body.error, /No text was found/); assert.equal(removed.length, 1)
  read = was
})
await test('Mathpix is for Pro: neither a free account nor a guest reaches it', async () => {
  for (const [route, body] of [['mathpix-submit', mine], ['mathpix-url', { url: 'https://x.test/a.pdf' }]]) for (const t of ['free', 'anonymous', 'pro']) {
    as(t); const r = await post(route, body)
    assert.deepEqual([route, t, r.status, fetched.length], [route, t, t === 'pro' ? 200 : 403, t === 'pro' ? 1 : 0])
  }
})
await test('Pro stops at its allowance too, before Mathpix or Jina is paid', async () => {
  for (const [route, body] of [['mathpix-submit', mine], ['mathpix-url', { url: 'https://x.test/a.pdf' }], ['process-pdf', mine]]) for (const [s, status] of [[4.99, 200], [5, 429]]) {
    as('pro', 0, s); const r = await post(route, body)
    assert.deepEqual([route, s, r.status, fetched.length], [route, s, status, status === 200 ? 1 : 0])
    if (status === 429) assert.match(r.body.error, /allowance \(\$5\)/)
  }
})
await test('nobody can convert, or delete, a file that is not theirs', async () => {
  as('pro')
  for (const storagePath of ['users/them/uploads/a.pdf', 'users/me/../them/a.pdf', 'users/me2/a.pdf', ['users/me/a']]) for (const route of ['process-pdf', 'mathpix-submit']) {
    const r = await post(route, { storagePath }); assert.deepEqual([r.status, fetched.length], [403, 0])
  }
  const status = load('app/api/mathpix-status/route.ts', routes)
  for (const [p, gone] of [['users/them/a.pdf', []], ['users/me/a.pdf', ['users/me/a.pdf']]]) {
    removed = []; fetched = []
    const r = await status.GET({ url: `https://x.test/?pdfId=p&storagePath=${encodeURIComponent(p)}`, headers: new Headers({ authorization: 'Bearer t' }) })
    assert.deepEqual([r.status, removed], [200, gone])
  }
})
await test('the document server has the same limit, asked before a job is made', async () => {
  const Q = load('../supabase/functions/_shared/quota.ts', { './defaults.ts': { quotaExceededMessage: () => 'no' } })
  assert.deepEqual(Q.JOBS_A_MONTH, quota.PDFS_A_MONTH)
  const saw = []; for (const [t, n] of [['anonymous', 4], ['anonymous', 5], ['free', 29], ['free', 30], ['pro', 299], ['pro', 300]]) { as(t, n); saw.push(!!await Q.overJobs(db, 'me')) }
  assert.deepEqual(saw, [false, true, false, true, false, true])
  const src = readFileSync(new URL('../../supabase/functions/create-document-job/index.ts', import.meta.url), 'utf8')
  const at = src.indexOf('await overJobs('); assert.ok(at > 0 && src.indexOf('await overLimit(') < at && at < src.indexOf('.insert('))
})

/* ── What a guest did, joining the account ──────────────────────────────── */
let store, down
const world = () => {
  const client = {
    auth: {
      getUser: async t => ({ data: { user: t === 'guest' ? { id: 'g', is_anonymous: true } : t === 'me' ? { id: 'me' } : null } }),
      admin: { getUserById: async id => ({ data: { user: { is_anonymous: id === 'g' } } }) },
    },
    from: t => {
      const q = { op: 'select', where: [] }
      const run = () => {
        if (down === t) return { data: null, count: null, error: { message: 'down' } }
        const hit = (store[t] ??= []).filter(r => q.where.every(([c, v]) => r[c] === v))
        if (q.op === 'update') for (const r of hit) {
          if (t === 'connection_presets' && store[t].some(x => x !== r && x.user_id === q.values.user_id && x.name === r.name)) return { data: null, error: { code: '23505', message: 'duplicate' } }
          Object.assign(r, q.values)
        }
        return { data: hit, count: hit.length, error: null }
      }
      const c = { select: () => c, update: v => { q.op = 'update'; q.values = v; return c }, eq: (k, v) => { q.where.push([k, v]); return c }, then: (a, b) => Promise.resolve(run()).then(a, b) }
      return c
    },
  }
  return load('app/api/guest/route.ts', { ...shared, '@supabase/supabase-js': { createClient: () => client }, '@/lib/guestTicket': load('lib/guestTicket.ts', {}) })
}
process.env.SUPABASE_SERVICE_ROLE_KEY = 'secret'
const ask = (as, body) => world().POST({ headers: new Headers({ authorization: `Bearer ${as}` }), json: async () => body })
const owner = t => store[t].map(r => r.user_id)
const full = () => ({
  listen_sessions: [{ user_id: 'g', deleted_at: null }, { user_id: 'g', deleted_at: '2026' }, { user_id: 'me', deleted_at: null }, { user_id: 'them', deleted_at: null }],
  listen_turns: [{ user_id: 'g' }, { user_id: 'them' }], listen_claims: [{ user_id: 'g' }], listen_puzzle_keys: [{ user_id: 'g' }],
  connection_presets: [{ id: 1, user_id: 'g', name: 'Jazz' }, { id: 2, user_id: 'g', name: 'New' }, { id: 3, user_id: 'me', name: 'Jazz' }],
})

await test('a guest’s connection games join the account, beside any it has', async () => {
  down = null; store = { ...full(), concept_observations: [{ user_id: 'me' }, { user_id: 'g' }] }
  const { ticket } = (await ask('guest', {})).body
  assert.deepEqual((await ask('me', { ticket })).body, { moved: 0, games: 1 })
  assert.deepEqual([owner('listen_sessions'), owner('listen_turns'), owner('listen_claims'), owner('listen_puzzle_keys')], [['me', 'me', 'me', 'them'], ['me', 'them'], ['me'], ['me']])
  assert.deepEqual([owner('connection_presets'), owner('concept_observations')], [['g', 'me', 'me'], ['me', 'g']])
  assert.deepEqual((await ask('me', { ticket })).body, { moved: 0, games: 0 })
})
await test('games cut off half way are finished next time, and only with the guest’s own ticket', async () => {
  store = { ...full(), concept_observations: [{ user_id: 'g' }] }
  const { ticket } = (await ask('guest', {})).body
  assert.equal((await ask('me', { ticket: ticket.replace(/^g/, 'them') })).status, 400)
  assert.ok(!owner('listen_turns').includes('me'))
  down = 'listen_sessions'; assert.equal((await ask('me', { ticket })).status, 500)
  down = null; assert.deepEqual((await ask('me', { ticket })).body, { moved: 1, games: 1 })
})

/* ── Prices ─────────────────────────────────────────────────────────────── */
await test('Jina is billed by the tokens it reports and Mathpix by the page', async () => {
  const booked = []
  const C = load('lib/apiCost.ts', { './apiQuota': { logUsage: async (_u, usd, meta, t) => { booked.push([meta.model, t.units, +usd.toFixed(6), t.costBasis]) } } })
  const said = v => ({ headers: new Headers(v === null ? {} : { 'x-usage-tokens': v }) })
  assert.deepEqual(['10000', '0', null, 'lots'].map(v => C.jinaTokens(said(v))), [10000, 0, null, null])
  Object.assign(process.env, { JINA_TOKEN_USD: '0.00000005', MATHPIX_PAGE_USD: '0.005', MATHPIX_IMAGE_USD: '0.002' })
  await C.logUnitCall('me', 'jinaToken', 10000, { model: 'search', endpoint: 'x' })
  await C.logUnitCall('me', 'mathpixPage', 12, { model: 'pdf', endpoint: 'x' })
  await C.logUnitCall('me', 'mathpixImage', 1, { model: 'image', endpoint: 'x' })
  assert.deepEqual(booked, [['search', 10000, 0.0005, 'operator'], ['pdf', 12, 0.06, 'operator'], ['image', 1, 0.002, 'operator']])
  const shown = readFileSync(new URL('../components/upload/PdfMethodSelector.tsx', import.meta.url), 'utf8').match(/const MATHPIX_PAGE = ([\d.]+)/)
  assert.equal(shown[1], process.env.MATHPIX_PAGE_USD)
})

console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
