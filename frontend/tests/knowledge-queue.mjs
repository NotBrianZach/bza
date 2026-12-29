#!/usr/bin/env node
/**
 * Reading a book chapter by chapter, stopped at every point it can be.
 *
 * The code and the SQL are the real ones, on a throwaway Postgres. The model is
 * pretend and the text is made up. What must hold: no chapter is published twice,
 * no answer is paid for twice, and nothing is published for a reader who has
 * called it off. Run: node tests/knowledge-queue.mjs (from frontend/)
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const SETUP = resolve(ROOT, '../supabase/setup')
try { execFileSync('initdb', ['--version'], { stdio: 'ignore' }) } catch {
  console.error('SKIPPED: no Postgres (initdb) on PATH, so nothing here was checked')
  process.exit(process.env.CI ? 1 : 0)
}
const need = createRequire(import.meta.url)
const dir = mkdtempSync(join(tmpdir(), 'kq-'))
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('PG')))
const psql = sql => execFileSync('psql', ['-h', dir, '-U', 'postgres', '-d', 'postgres', '-XqAt', '-v', 'ON_ERROR_STOP=1'],
  { input: sql, env, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim()
const A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b'

// ── A book of four chapters, the last too long to ask about in one go ───────────────────────────────────────────────
const NAMES = ['Lanterns', 'Bridges', 'Weather', 'Orchards']
const quoteOf = n => `The keeper of ${n.toLowerCase()} counts every one of them twice before the evening bell is rung.`
const filler = n => Array.from({ length: n === 'Orchards' ? 14 : 10 }, (_, i) => `Paragraph ${i} about ${n.toLowerCase()} is here so that the chapter has some length, and says very little beyond that. `.repeat(8)).join('\n\n')
const TEXT = NAMES.map(n => `## ${n}\n\n${quoteOf(n)}\n\n${filler(n)}`).join('\n\n')
let text = TEXT

// ── The database, as supabase-js is used here ──────────────────────────────
const lit = v => (v === null || v === undefined ? 'null' : typeof v === 'number' || typeof v === 'boolean' ? String(v)
  : `'${(typeof v === 'object' ? JSON.stringify(v) : String(v)).replace(/'/g, "''")}'`)
/** Runs after the SQL has. Lets a test lose an answer. */
let afterRpc = null
const answer = sql => {
  try { return { data: JSON.parse(psql(`set role service_role; ${sql}`) || 'null'), error: null } }
  catch (e) { const m = String(e.stderr); return { data: null, error: { message: m.split('\n')[0], code: /duplicate key/.test(m) ? '23505' : undefined } } }
}
class Query {
  constructor(table) { Object.assign(this, { table: `bza_public.${table}`, where: [], tail: '', verb: 'select' }) }
  select(cols) { this.cols = cols; return this }
  insert(row) { this.verb = 'insert'; this.row = row; return this }
  upsert(row) { this.verb = 'upsert'; this.row = row; return this }
  update(row) { this.verb = 'update'; this.row = row; return this }
  delete() { this.verb = 'delete'; return this }
  eq(c, v) { this.where.push(`t.${c} = ${lit(v)}`); return this }
  lt(c, v) { this.where.push(`t.${c} < ${lit(v)}`); return this }
  or(list) { this.where.push(`(${list.split(/,(?=\w+\.in\.)/).map(x => x.replace(/^(\w+)\.in\.\((.*)\)$/, (_, c, ids) => `t.${c} in (${ids.split(',').map(lit)})`)).join(' or ')})`); return this }
  is(c) { this.where.push(`t.${c} is null`); return this }
  in(c, vs) { this.where.push(vs.length ? `t.${c} in (${vs.map(lit)})` : 'false'); return this }
  order(c, o) { this.tail += `${this.tail ? ',' : ' order by'} t.${c} ${o?.ascending === false ? 'desc' : ''}`; return this }
  limit(n) { this.max = n; return this }
  single() { this.one = true; return this }
  maybeSingle() { this.one = true; return this }
  run() {
    const cond = this.where.length ? ` where ${this.where.join(' and ')}` : ''
    const row = this.cols?.includes('!inner')
      ? `to_jsonb(t) || jsonb_build_object('batch', (select to_jsonb(b) from bza_public.knowledge_batches b where b.id = t.batch_id))`
      : this.cols?.includes('subject:') ? `to_jsonb(t) || jsonb_build_object('subject', (select to_jsonb(e) from bza_public.knowledge_entities e where e.id = t.subject_id),
          'object', (select to_jsonb(e) from bza_public.knowledge_entities e where e.id = t.object_id), 'evidence', (select jsonb_agg(to_jsonb(v)) from bza_public.knowledge_evidence v where v.assertion_id = t.id))` : 'to_jsonb(t)'
    const cols = this.row && Object.keys(this.row)
    const put = this.row && `insert into ${this.table} as t (${cols}) values (${cols.map(c => (c === 'books' ? `'{${this.row[c]}}'` : lit(this.row[c])))})`
    const rows = this.verb === 'select' ? `select ${row} r from ${this.table} t${cond}${this.tail}${this.max ? ` limit ${this.max}` : ''}`
      : this.verb === 'insert' ? `${put} returning ${row} r`
      : this.verb === 'upsert' ? `${put} on conflict (user_id) do update set ${cols.map(c => `${c} = excluded.${c}`)} returning ${row} r`
      : this.verb === 'update' ? `update ${this.table} t set ${cols.map(c => `${c} = ${lit(this.row[c])}`)}${cond} returning ${row} r`
      : `delete from ${this.table} t${cond} returning ${row} r`
    const out = answer(`with q as (${rows}) select coalesce(jsonb_agg(r), '[]') from q`)
    return out.error ? out : { data: this.one ? out.data[0] ?? null : out.data, error: null }
  }
  then(ok, no) { return Promise.resolve().then(() => this.run()).then(ok, no) }
}
globalThis.__client = {
  from: t => new Query(t),
  rpc: async (fn, args) => {
    const call = `bza_public.${fn}(${Object.entries(args).map(([k, v]) => `${k} => ${Array.isArray(v) && fn === 'knowledge_candidates' ? `array[${v.map(lit)}]::text[]` : k === 'p_books' ? `array[${v}]::bigint[]` : lit(v)}`)})`
    const set = /claim|candidates|quota|sources/.test(fn)
    const out = answer(set ? `select coalesce(jsonb_agg(to_jsonb(x)), '[]') from ${call} x` : `select to_jsonb(${call})`)
    return await afterRpc?.(fn, out) ?? out
  },
  storage: { from: () => ({ download: async () => ({ data: { text: async () => text } }) }) },
}

// ── The model ──────────────────────────────────────────────────────────────
let calls = []
/** (step, n) → 'hang' to be stopped dead there, or a function to run first. */
let onCall = null
const reply = (step, user) => {
  const name = NAMES.find(n => user.includes(quoteOf(n)))
  if (step === 'extract' && !name) return { items: [] }
  if (step === 'extract') return { items: [
    { kind: 'concept', title: `Counting ${name}`, description: 'Counted twice.', treatment: 'explains', quote: quoteOf(name), passage: 1 },
    { kind: 'claim', title: 'Never written', description: 'x', treatment: 'explains', quote: 'these words are nowhere in the book at all, as anyone may check', passage: 1 }] }
  if (step === 'reconcile') return { same: [], duplicates: [], relations: [], practice: [] }
  return { observation: 'Look at the bell.', verdicts: [{ id: 'i1', score: 0.9 }] }
}
const stepOf = system => (system.startsWith('You read a stretch') ? 'extract' : system.startsWith('A reader is building') ? 'reconcile' : 'check')
const realFetch = globalThis.fetch
globalThis.fetch = async (url, init) => {
  if (!String(url).startsWith('https://openrouter.ai/')) return realFetch(url, init)
  const [system, user] = JSON.parse(init.body).messages.map(m => m.content)
  const step = stepOf(system)
  calls.push(step)
  const what = await onCall?.(step, calls.length)
  if (what === 'hang') await new Promise(() => {})
  if (what === 'broken') return new Response('no', { status: 500 })
  return Response.json({ choices: [{ message: { content: JSON.stringify(reply(step, user)) } }], usage: { cost: 0.001 } })
}

Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: 'http://x', SUPABASE_SERVICE_ROLE_KEY: 'x', OPENROUTER_API_KEY: 'x' })
need('esbuild').buildSync({
  stdin: { contents: `export * from '@/lib/knowledge/queue'; export { analyzeSection } from '@/lib/knowledge/ingest'; export { findConnections } from '@/lib/knowledge/synthesis'; export { readerKnowledge } from '@/lib/knowledge/store'`, resolveDir: ROOT, loader: 'ts' },
  bundle: true, platform: 'node', format: 'cjs', outfile: join(dir, 'queue.cjs'), logLevel: 'error', tsconfig: join(ROOT, 'tsconfig.json'),
  alias: { '@supabase/supabase-js': join(ROOT, 'tests/_supabaseStub.cjs') },
})
const K = need(join(dir, 'queue.cjs'))

let failed = 0, passed = 0
const logged = []
const realError = console.error
const num = sql => Number(psql(sql))
const cards = () => num('select count(*) from bza_public.knowledge_proposals')
const batchState = () => psql(`select state from bza_public.knowledge_batches order by created_at desc limit 1`)
const states = () => psql('select state from bza_public.knowledge_batch_items order by position').split('\n').join(' ')
const lapse = () => psql(`update bza_public.knowledge_batch_items set lease_until = now() - interval '1 second' where state = 'running';
  update bza_public.knowledge_ingestions set updated_at = now() - interval '10 minutes' where status = 'running'`)
const due = () => psql('update bza_public.knowledge_batch_items set next_try_at = now()')
const queue = (more = {}) => K.queueBook(A, { bookId: 1, provider: 'cloud', budget: 1, ...more })
const one = () => queue({ toPage: 1 })
/** Long enough for everything that is not waiting on something to be done. */
const settleDown = async until => { for (let i = 0; i < 400 && !until(); i++) await new Promise(r => setTimeout(r, 5)); assert.ok(until(), 'it never got there') }

const test = async (name, fn) => {
  psql(`truncate bza_public.knowledge_entities, bza_public.knowledge_ingestions, bza_public.knowledge_proposals, bza_public.knowledge_assertions,
    bza_public.knowledge_batches, bza_public.knowledge_workers, bza_public.api_usage cascade; update bza_public.books set deleted_at = null`)
  calls = []; onCall = null; afterRpc = null; text = TEXT
  console.error = (...a) => logged.push(a.join(' '))
  try { await fn(); passed++ } catch (e) { failed++; realError(`✗ ${name}\n  ${e.stderr || e.stack}`) } finally { console.error = realError }
}

try {
  execFileSync('initdb', ['-D', join(dir, 'd'), '-U', 'postgres', '-A', 'trust', '--no-sync'], { env, stdio: 'ignore' })
  execFileSync('pg_ctl', ['-D', join(dir, 'd'), '-w', '-l', join(dir, 'log'), '-o', `-k ${dir} -c listen_addresses='' -F`, 'start'], { env, stdio: 'ignore' })
  psql(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create schema bza_public;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, bza_public to anon, authenticated, service_role;
    create table bza_public.books (id bigint primary key, user_id uuid not null, title text not null, file_path text not null default 'f', char_page_length int, deleted_at timestamptz);
    create table bza_public.api_usage (user_id uuid, api_provider text, model text, endpoint_type text, request_type text, input_tokens int, output_tokens int,
      base_cost numeric, markup_multiplier numeric, request_metadata jsonb);
    create function bza_public.get_user_quota(u uuid) returns table (tier text, spend_this_month numeric, spend_limit numeric)
      language sql as $$ select 'free', 0::numeric, 5::numeric $$;
    grant all on all tables in schema bza_public to service_role; grant select on bza_public.books to authenticated;
    insert into auth.users values ('${A}'), ('${B}');
    insert into bza_public.books values (1, '${A}', 'The Keeper');`)
  for (const f of ['90_knowledge.sql', '91_knowledge_readings.sql', '92_knowledge_map.sql', '93_knowledge_queue.sql', '94_knowledge_across.sql']) psql(readFileSync(join(SETUP, f), 'utf8'))

  await test('a whole book, each chapter ready by itself, and nothing the book does not say', async () => {
    const before = await K.bookQueue(A, 1, true)
    assert.equal(before.left.chapters, 4)
    assert.equal(calls.length, 0, 'looking asks nothing of a model')
    await queue()
    assert.equal(calls.length, 0)
    await K.readNextQueued()
    assert.equal(states(), 'ready queued queued queued')
    assert.equal(cards(), 1)
    while ((await K.readNextQueued()).ran) { /* the next */ }
    assert.deepEqual([states(), batchState(), cards(), calls.length], ['ready ready ready ready', 'done', 4, 13])
    assert.equal(num('select sum(spent) from bza_public.knowledge_batch_items'), 0.026, 'charged at twice what it cost')
    assert.equal(num('select sum(base_cost) from bza_public.api_usage'), 0.013)
    assert.equal((await K.bookQueue(A, 1, true)).left.chapters, 0)
    await assert.rejects(queue(), /nothing left/)
  })

  for (const [n, step] of [[1, 'reading'], [2, 'comparing'], [3, 'checking']]) {
    await test(`stopped dead while ${step}: taken up again, paying only for what is missing`, async () => {
      await one()
      let wake
      onCall = async (_, i) => { if (i === n) await new Promise(r => { wake = r }) }
      const dead = K.readNextQueued()
      await settleDown(() => wake)
      assert.equal((await K.readNextQueued()).ran, 0, 'it is still held')
      lapse()
      assert.deepEqual(await K.readNextQueued(), { ran: 1, state: 'ready' })
      assert.equal(calls.length, 4, 'three answers, and the one that was lost')
      // And then the first one turns out not to have been dead.
      wake()
      assert.equal((await dead).state, 'lapsed')
      assert.deepEqual([cards(), states()], [1, 'ready'])
    })
  }

  await test('one half of a long chapter fails: the other half is not asked again', async () => {
    await queue()
    psql("update bza_public.knowledge_batch_items set state = 'cancelled' where position < 3")
    onCall = (_, i) => (i === 2 || i === 3 ? 'broken' : undefined)
    assert.equal((await K.readNextQueued()).state, 'queued')
    assert.deepEqual(calls, ['extract', 'extract', 'extract'])
    due()
    assert.equal((await K.readNextQueued()).state, 'ready')
    assert.deepEqual(calls.slice(3), ['extract', 'reconcile', 'check'])
  })
  await test('the answer to publishing is lost: asked again, and published once', async () => {
    await one()
    let lost = 0
    afterRpc = fn => (fn === 'knowledge_publish' && !lost++ ? { data: null, error: { message: 'connection reset' } } : undefined)
    assert.equal((await K.readNextQueued()).state, 'ready')
    assert.deepEqual([lost, cards(), calls.length], [2, 1, 3])
  })
  await test('the answer to saving a reply is lost: saved once, counted once', async () => {
    await one()
    let lost = 0
    afterRpc = fn => (fn === 'knowledge_checkpoint' && lost++ % 2 === 0 ? { data: null, error: { message: 'connection reset' } } : undefined)
    assert.equal((await K.readNextQueued()).state, 'ready')
    assert.deepEqual([calls.length, num('select spent from bza_public.knowledge_batch_items')], [3, 0.006])
  })
  await test('stopped dead just after publishing: it is done, and is not read again', async () => {
    await one()
    let there
    afterRpc = fn => { if (fn === 'knowledge_publish') { there = true; return new Promise(() => {}) } }
    void K.readNextQueued()
    await settleDown(() => there)
    lapse(); afterRpc = null
    assert.equal((await K.readNextQueued()).ran, 0)
    assert.deepEqual([cards(), states(), batchState()], [1, 'ready', 'done'])
  })
  await test('the map changed while it was stopped: compared afresh, not read afresh', async () => {
    await one()
    onCall = (_, i) => (i === 3 ? 'hang' : undefined)
    void K.readNextQueued()
    await settleDown(() => calls.length === 3)
    psql(`insert into bza_public.knowledge_entities (user_id, kind, title, title_key) values ('${A}', 'concept', 'Bells', 'bells')`)
    lapse()
    await K.readNextQueued()
    assert.deepEqual(calls, ['extract', 'reconcile', 'check', 'reconcile', 'check'])
  })
  await test('called off between questions: no more are asked and nothing is published', async () => {
    const id = await queue()
    onCall = async (_, i) => { if (i === 2) await K.changeQueue(A, id, 'cancel') }
    assert.equal((await K.readNextQueued()).state, 'lapsed')
    assert.deepEqual([calls.length, cards(), states(), (await K.readNextQueued()).ran], [2, 0, 'cancelled cancelled cancelled cancelled', 0])
    assert.equal(num('select sum(spent) from bza_public.knowledge_batch_items'), 0.004, 'the one that had gone out is still counted')
    await assert.rejects(K.changeQueue(B, id, 'resume'), /not yours/)
  })
  await test('the book is removed partway: nothing is published', async () => {
    await one()
    onCall = (_, i) => { if (i === 3) psql('update bza_public.books set deleted_at = now()') }
    assert.equal((await K.readNextQueued()).state, 'failed')
    assert.equal(cards(), 0)
  })
  await test('the text changed since it was queued: it says so, before asking anything', async () => {
    await one()
    text = TEXT.replace('twice', 'three times')
    assert.equal((await K.readNextQueued()).state, 'failed')
    assert.match(psql('select error from bza_public.knowledge_batch_items'), /text has changed/)
    assert.equal(calls.length, 0)
  })
  await test('the length of a page changed since: the same words are read', async () => {
    await one()
    psql('update bza_public.books set char_page_length = 700')
    assert.equal((await K.readNextQueued()).state, 'ready')
    psql('update bza_public.books set char_page_length = null')
  })
  await test('the model is down: tried again later, three times in all', async () => {
    await one()
    onCall = () => 'broken'
    const seen = []
    for (let i = 0; i < 3; i++) { seen.push((await K.readNextQueued()).state); assert.equal((await K.readNextQueued()).ran, 0); due() }
    assert.deepEqual(seen, ['queued', 'queued', 'failed'])
    assert.equal((await K.readNextQueued()).ran, 0)
  })
  await test('read by hand at the same moment: one waits for the other', async () => {
    await one()
    let wake
    onCall = async (_, i) => { if (i === 1) await new Promise(r => { wake = r }) }
    const hand = K.analyzeSection({ userId: A, bookId: 1, page: 1, onStatus() {} })
    await settleDown(() => wake)
    assert.equal((await K.readNextQueued()).state, 'queued')
    assert.equal(num('select attempt from bza_public.knowledge_batch_items'), 0)
    wake(); await hand; due()
    assert.equal((await K.readNextQueued()).state, 'ready')
    assert.deepEqual([calls.length, cards(), batchState()], [3, 1, 'done'])
  })
  await test('comparing again keeps what was found and does not read it again', async () => {
    const go = again => K.analyzeSection({ userId: A, bookId: 1, page: 1, again, onStatus() {} })
    const first = await go()
    assert.deepEqual(await go(), first)
    assert.equal(calls.length, 3)
    assert.notEqual((await go('links')).ingestionId, first.ingestionId)
    assert.deepEqual(calls.slice(3), ['reconcile', 'check'])
  })

  await test('on their own computer: no online model is asked, and it is only ever sent questions', async () => {
    await queue({ provider: 'local', toPage: 1 })
    assert.equal((await K.readNextQueued()).ran, 0)
    const token = await K.newWorkerToken(A)
    assert.equal(await K.workerOwner(token, 'm'), A)
    assert.equal(await K.workerOwner(token.replace(/.$/, c => (c === 'A' ? 'B' : 'A')), 'm'), null)
    assert.equal(num(`select count(*) from bza_public.knowledge_workers where token_hash like '%bzk%'`), 0)
    assert.equal(await K.localNext(B, 'm'), null)
    let job = await K.localNext(A, 'm')
    const { item, lease } = job
    // Something nobody asked is not kept, and someone else's chapter is not theirs.
    assert.equal((await K.localAnswer(A, 'm', { item, lease, key: 'made-up', text: '{"items":[]}' })).state, 'waiting')
    assert.equal(psql('select replies from bza_public.knowledge_ingestions'), '{}')
    assert.equal((await K.localAnswer(B, 'm', { item, lease, key: job.prompts[0].key, text: '{}' })).state, 'lapsed')
    assert.equal((await K.localAnswer(A, 'm', { item, lease, key: job.prompts[0].key, text: 'I would rather not' })).state, 'unreadable')
    const steps = []
    while (job.state === 'waiting') {
      const [p] = job.prompts
      assert.deepEqual(Object.keys(p).sort(), ['key', 'step', 'system', 'user'])
      steps.push(p.step)
      job = await K.localAnswer(A, 'm', { item, lease, key: p.key, text: JSON.stringify(reply(p.step, p.user)) })
    }
    assert.deepEqual([job.state, steps, cards(), calls.length], ['ready', ['extract', 'reconcile', 'check'], 1, 0])
    assert.equal(psql('select model from bza_public.knowledge_ingestions'), 'local:m')
    assert.equal(num('select count(*) from bza_public.api_usage'), 0)
  })
  await test('their computer goes offline: the chapter waits, and no try is used up', async () => {
    await queue({ provider: 'local', toPage: 1 })
    const job = await K.localNext(A, 'm')
    await K.localStop(A, job.item, job.lease, 'offline')
    assert.equal(psql('select state || attempt from bza_public.knowledge_batch_items'), 'queued0')
    assert.equal((await K.localNext(A, 'm')).state, 'waiting')
  })

  // ── Across books ─────────────────────────────────────────────────────────
  const uid = n => `20000000-0000-0000-0000-${String(n).padStart(12, '0')}`
  const asReader = (sql, who = A) => psql(`begin; set local role authenticated; set local request.jwt.claim.sub = '${who}'; ${sql}; commit;`)
  /** Two books of the reader's and one of someone else's, an idea or two kept from each. Returns evidence ids. */
  const library = () => {
    psql(`insert into bza_public.books (id, user_id, title) values (2, '${A}', 'The Groomer'), (9, '${B}', 'Private') on conflict do nothing`)
    let n = 0
    const keep = (user, book, title, words) => {
      const [ing, p] = [uid(++n), uid(++n)]
      psql(`insert into bza_public.knowledge_ingestions (id, user_id, book_id, section_title, start_page, end_page, start_offset, content_hash, model, prompt_version, status)
          values ('${ing}', '${user}', ${book}, 'C', 1, 1, ${n}, 'h', 'm', '1', 'ready');
        insert into bza_public.knowledge_proposals (id, user_id, ingestion_id, position, section, operation, payload, evidence, subject_key)
          values ('${p}', '${user}', '${ing}', 0, 'new', 'CREATE', ${lit({ kind: 'concept', title, predicate: 'explains', description: words })}, ${lit([{ page: 3, offset: 9, hash: 'h', excerpt: words }])}, 'k')`)
      asReader(`select bza_public.knowledge_accept(array['${p}']::uuid[])`, user)
      return p
    }
    return { jobs: keep(A, 1, 'Release times', 'A job cannot start before it is released.'), dogs: keep(A, 2, 'Arrival windows', 'A dog cannot be washed before it is dropped off.'), theirs: keep(B, 9, 'Secret', 'Nobody else may see this.') }
  }
  const good = (from = 'A1', to = 'B1', more = {}) => ({ from, relation: 'analogous_to', to, statement: 'A1 and B1 both wait on an arrival.', mapping: [{ from: 'jobs', to: 'dogs' }, { from: 'workers', to: 'groomers' }],
    preserves: 'Nothing starts before it arrives.', limits: 'A second bather changes how long a dog takes.', question: 'Does adding a groomer shorten one dog?', ...more })
  let sent = []
  const find = (connections, score = 0.9, books = [1, 2], during) => K.findConnections({ userId: A, books, onStatus() {}, answer: async (step, prompt) => {
    sent.push(prompt.user); await during?.(step)
    return { charged: 0, reply: step === 'connect' ? { connections } : { verdicts: connections.map((_, i) => ({ id: `c${i + 1}`, score })) } }
  } })
  const view = (cols = 'status, supported', who = A) => asReader(`select ${cols} from bza_public.knowledge_across_view`, who)
  const cardId = () => view('id')
  const review = (action, ask = false, who = A) => asReader(`select bza_public.knowledge_across_review('${cardId()}', '${action}', ${ask})`, who)
  const factual = () => psql('select (select count(*) from bza_public.knowledge_assertions), (select count(*) from bza_public.knowledge_evidence), (select count(*) from bza_public.knowledge_readings)')
  const across = (name, fn) => test(name, async () => { sent = []; psql('truncate bza_public.knowledge_across_runs, bza_public.knowledge_across cascade'); await fn(library()) })

  await across('a connection cites a passage from each book, and says neither made it', async () => {
    const before = factual()
    assert.deepEqual(await find([good()]), { found: 1 })
    assert.ok(!sent.join().includes('Secret'), 'only this reader, only these books')
    assert.equal(view(), 'pending|f'.replace('f', 't'))
    const ps = JSON.parse(view('passages'))
    assert.deepEqual(ps.map(p => [p.side, p.book, p.source, p.page]), [['from', 1, 'The Keeper', 3], ['to', 2, 'The Groomer', 3]])
    assert.match(view('statement'), /“Release times” and “Arrival windows”/, 'labels never reach the reader')
    const told = await K.readerKnowledge(A, 'release', 1)
    assert.ok(told.includes('Release times') && !told.includes('ACROSS'), 'undecided, so the librarian is not told')
    review('keep')
    assert.match(await K.readerKnowledge(A, 'release', 1), /NEITHER BOOK SAYS[^]*Release times[^]*Arrival windows/)
    assert.equal(factual(), before, 'nothing about what the books say has changed')
    assert.equal(view('count(*)', B), '0')
  })
  await across('taking one passage back flags it at once, and the librarian stops hearing of it', async ({ dogs }) => {
    await find([good()]); review('keep')
    asReader(`select bza_public.knowledge_undo(array['${dogs}']::uuid[])`)
    assert.equal(view(), 'kept|f')
    assert.equal(view('to_title'), 'Arrival windows')
    const told = await K.readerKnowledge(A, 'release', 1)
    assert.ok(told.includes('Release times') && !told.includes('ACROSS'))
    review('undo')
    assert.throws(() => review('keep'), e => /no longer on your map/.test(String(e.stderr)))
    review('own')
    assert.equal(view('status, origin, supported'), 'kept|reader|f')
  })
  await across('a passage gone from its text, or a book in the bin, counts as gone', async () => {
    await find([good()])
    psql('update bza_public.knowledge_evidence set stale_at = now() where book_id = 2')
    assert.equal(view(), 'pending|f')
    psql('update bza_public.knowledge_evidence set stale_at = null; update bza_public.books set deleted_at = now() where id = 2')
    assert.equal(view(), 'pending|f')
    psql('update bza_public.books set deleted_at = null')
    assert.equal(view(), 'pending|t')
  })
  await across('what is not between two books, or not complete, is not offered', async () => {
    const bad = [good('A1', 'A1'), good('A1', 'B9'), good('A1', 'B1', { limits: ' ' }), good('A1', 'B1', { question: '' }), good('A1', 'B1', { mapping: [] }), good('A1', 'B1', { relation: 'assumes' })]
    for (const b of bad) assert.deepEqual(await find([b]), { found: 0 }, JSON.stringify(b))
    assert.deepEqual(await find([good()], 0.5), { found: 0 }, 'the second reader was not persuaded')
    await assert.rejects(find([good()], 1, [1]), /at least two/)
    await assert.rejects(find([good()], 1, [1, 9]), /Keep some ideas from at least two/)
    assert.equal(view('count(*)'), '0')
  })
  await across('one turned down is not suggested again, either way round', async () => {
    await find([good()]); review('reject')
    assert.deepEqual(await find([good('B1', 'A1')]), { found: 0 })
    assert.match(sent.at(-1), /ALREADY SUGGESTED/)
  })
  await across('a passage taken back while it was being looked for: nothing is saved for it', async ({ jobs }) => {
    assert.deepEqual(await find([good()], 0.9, [1, 2], step => { if (step === 'doubt') asReader(`select bza_public.knowledge_undo(array['${jobs}']::uuid[])`) }), { found: 0 })
  })
  await across('its question joins their open questions, and leaves again with it', async () => {
    await find([good()]); review('keep', true)
    const asked = () => asReader(`select title, unanswered from bza_public.knowledge_ideas where kind = 'question'`)
    assert.equal(asked(), 'Does adding a groomer shorten one dog?|t')
    review('undo')
    assert.deepEqual([asked(), view()], ['', 'pending|t'])
  })
  await across('one search at a time, and it can be tried again after a failure', async () => {
    await assert.rejects(find([good()], 0.9, [1, 2], () => assert.rejects(find([good()]), /already being looked/).then(() => { throw new Error('gone') })), /gone/)
    assert.deepEqual(await find([good()]), { found: 1 })
  })
  await across('nobody can decide for someone else, or rewrite what was suggested', async () => {
    await find([good()])
    const id = cardId()
    assert.throws(() => asReader(`select bza_public.knowledge_across_review('${id}', 'keep')`, B), e => /no longer there/.test(String(e.stderr)))
    assert.throws(() => asReader(`update bza_public.knowledge_across set statement = 'x'`), e => /permission denied/.test(String(e.stderr)))
    asReader(`update bza_public.knowledge_across set comment = 'mine'`)
    assert.throws(() => asReader(`select * from bza_public.knowledge_across_sources('${B}', array[9])`), e => /permission denied/.test(String(e.stderr)))
    psql(readFileSync(join(SETUP, '94_knowledge_across.sql'), 'utf8'))
    assert.equal(view('comment'), 'mine')
  })

  await test('nothing logged has any of the book in it', () => {
    assert.ok(!NAMES.some(n => logged.join('\n').toLowerCase().includes(n.toLowerCase())), logged.join('\n'))
  })
} catch (e) {
  failed++
  realError(e.stderr || e)
} finally {
  try { execFileSync('pg_ctl', ['-D', join(dir, 'd'), '-m', 'immediate', 'stop'], { env, stdio: 'ignore' }) } catch {}
  rmSync(dir, { recursive: true, force: true })
}
console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
