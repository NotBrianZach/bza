#!/usr/bin/env node
/**
 * Everything has an end: the SQL against a real, throwaway Postgres, and the
 * routes read for one that pays before it asks.
 * Run: node tests/hard-limits.mjs (from frontend/)
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const HERE = new URL('..', import.meta.url).pathname
let failed = 0, passed = 0
const test = async (name, fn) => { try { await fn(); passed++ } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.stderr || e.message}`) } }

/* ── The routes ─────────────────────────────────────────────────────────── */
const routes = readdirSync(join(HERE, 'app/api'), { recursive: true }).filter(f => f.endsWith('route.ts'))
const code = f => readFileSync(join(HERE, 'app/api', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
const PAID = /openrouter\.ai\/api\/v1\/(chat|embeddings)|api\.openai\.com|r\.jina\.ai|api\.supadata\.ai|api\.mathpix\.com\/v3\/pdf['"`,]|callNarrator\(|runTask\(|buildPlan\(|\bembed\(|}\/convert`/

await test('every route that pays for a call asks first, and none skips it for want of an account', () => {
  const paid = routes.filter(f => PAID.test(code(f)) && f !== 'offerings/diagnose/route.ts') // ours: it needs a key
  assert.ok(paid.length >= 20, `only ${paid.length} paid routes found`)
  assert.deepEqual(paid.filter(f => !/(refuseSpending|checkQuota)\(/.test(code(f))), [])
  assert.deepEqual(paid.filter(f => /if \((userId|user)\) *\{[^}]*checkQuota/.test(code(f))), [])
})

await test('no account, a broken check, a full site and a used allowance are each refused', async () => {
  const ts = createRequire(import.meta.url)('typescript')
  let answer
  const mod = { exports: {} }
  const js = ts.transpileModule(readFileSync(join(HERE, 'lib/apiQuota.ts'), 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2022' } }).outputText
  const said = console.error; console.error = () => {}
  Function('require', 'module', 'exports', 'process', js)(n => n === '@supabase/supabase-js' ? { createClient: () => ({ rpc: async () => answer }) } : { serverData: {} }, mod, mod.exports, { env: {} })
  const { refuseSpending, tooLong } = mod.exports
  const row = (o = {}) => ({ data: [{ tier: 'free', spend_this_month: 1, spend_limit: 5, site_full: false, ...o }] })
  const saw = []
  for (const [who, a] of [[null, row()], ['me', { data: null, error: { message: 'down' } }], ['me', { data: [] }], ['me', row({ site_full: true, spend_limit: 0 })], ['me', row({ spend_this_month: 5 })], ['me', row()]]) {
    answer = a; saw.push((await refuseSpending(who))?.status ?? 200)
  }
  console.error = said
  assert.deepEqual(saw, [401, 429, 429, 429, 429, 200])
  assert.equal(tooLong('x'.repeat(1000)), null); assert.match(tooLong('x'.repeat(300_001)), /too much/)
})

/* ── The database ───────────────────────────────────────────────────────── */
try { execFileSync('initdb', ['--version'], { stdio: 'ignore' }) } catch {
  console.error('SKIPPED: no Postgres (initdb) on PATH, so the SQL was not checked')
  process.exit(failed || process.env.CI ? 1 : 0)
}
const dir = mkdtempSync(join(tmpdir(), 'lim-'))
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('PG')))
const psql = sql => execFileSync('psql', ['-h', dir, '-U', 'postgres', '-d', 'postgres', '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1'], { input: sql, env, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim()
const refused = (sql, why) => assert.throws(() => psql(sql), e => { if (!why.test(String(e.stderr))) throw new Error(`refused for another reason: ${e.stderr}`); return true })
const [G, F, P] = ['a', 'b', 'c'].map(c => `00000000-0000-0000-0000-00000000000${c}`)
const as = (who, sql) => `begin; set local role authenticated; set local request.jwt.claim.sub = '${who}'; ${sql}; commit;`
const file = (who, bucket = 'books', n = 'x') => `insert into storage.objects (bucket_id, name, owner) values ('${bucket}', '${who}/${n}', '${who}')`

try {
  execFileSync('initdb', ['-D', join(dir, 'd'), '-U', 'postgres', '-A', 'trust', '--no-sync'], { env, stdio: 'ignore' })
  execFileSync('pg_ctl', ['-D', join(dir, 'd'), '-w', '-l', join(dir, 'log'), '-o', `-k ${dir} -c listen_addresses='' -F`, 'start'], { env, stdio: 'ignore' })
  psql(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create schema storage; create schema bza_public;
    create table auth.users (id uuid primary key, email text, is_anonymous boolean);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create table storage.buckets (id text primary key, file_size_limit bigint);
    insert into storage.buckets values ('documents', null), ('uploads', null);
    create table storage.objects (id bigserial, bucket_id text, name text, owner uuid, metadata jsonb);
    alter table storage.objects enable row level security;
    create policy own on storage.objects to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
    grant usage on schema auth, storage, bza_public to authenticated;
    grant all on storage.objects to authenticated; grant usage on all sequences in schema storage to authenticated;
    create table bza_public.profiles (id uuid primary key, tier text, storage_limit_bytes bigint);
    create table bza_public.app_config (key text primary key, value jsonb);
    create table bza_public.books (id bigserial, user_id uuid, title text, deleted_at timestamptz);
    create table bza_public.api_usage (user_id uuid, base_cost numeric, charged_cost numeric, "timestamp" timestamptz default now());
    create table bza_public.analytics_events (user_id uuid, props jsonb, created_at timestamptz default now());
    create table bza_public.librarian_tasks (id bigserial, user_id uuid, name text);
    create table bza_public.flashcards (id bigserial, user_id uuid, front text);
    create table bza_public.cyoa_nodes (id bigserial, story_id bigint);
    insert into auth.users values ('${G}', null, true), ('${F}', 'f@x.test', false), ('${P}', 'p@x.test', false);
    insert into bza_public.profiles values ('${G}', 'free', 0), ('${F}', 'free', 0), ('${P}', 'pro', 4294967296);`)
  const setup = readFileSync(join(HERE, '../supabase/setup/99c_hard_limits.sql'), 'utf8')
  const quota = (who, cols) => psql(`select ${cols} from bza_public.get_user_quota('${who}')`)
  psql(setup); psql(setup)

  await test('each plan has its own numbers, and storage Pro bought counts', () => {
    const cols = 'tier, books_limit, spend_limit, storage_limit_bytes, site_full'
    assert.equal(quota(G, cols), 'anonymous|50|2|262144000|f')
    assert.equal(quota(F, cols), 'free|100|5|524288000|f')
    assert.equal(quota(P, cols).replace(/\.0+\|/, '|'), 'pro|2000|5|4294967296|f')
    assert.match(quota('00000000-0000-0000-0000-0000000000ff', cols), /^anonymous/)
  })
  await test('the whole site stops at its own limit, last month not counted', () => {
    psql(`insert into bza_public.api_usage values ('${G}', 24.99, 0, now()), ('${G}', 900, 0, now() - interval '40 days')`)
    assert.equal(quota(F, 'spend_limit, site_full'), '5|f')
    psql(`insert into bza_public.api_usage values ('${G}', 0.01, 0)`)
    assert.equal(quota(F, 'spend_limit, site_full'), '0|t')
    psql('truncate bza_public.api_usage')
  })
  await test('a library holds so many books, and a deleted one makes room', () => {
    psql(`insert into bza_public.books (user_id) select '${G}' from generate_series(1, 50)`)
    refused(`insert into bza_public.books (user_id) values ('${G}')`, /library is full.*50 books/)
    psql(`update bza_public.books set deleted_at = now() where id = 1; insert into bza_public.books (user_id) values ('${G}')`)
    refused(`insert into bza_public.books (user_id) select '${F}' from generate_series(1, 101)`, /100 books/)
  })
  await test('files stop at the plan’s size, by anybody’s upload, and other apps’ buckets do not', () => {
    psql(as(G, file(G)))
    psql(`insert into storage.objects (bucket_id, name, owner, metadata) values ('book-content', '${G}/big', '${G}', '{"size": 262144000}')`)
    refused(as(G, file(G, 'books', 'y')), /storage limit/)
    refused(as(G, `update storage.objects set name = '${G}/z' where owner = '${G}'`), /storage limit/)
    psql(as(G, file(G, 'uploads'))); psql(as(F, file(F)))
    psql(as(G, `delete from storage.objects where name = '${G}/big'`)); psql(as(G, file(G, 'books', 'y')))
    assert.equal(psql(`select string_agg(id || coalesce(file_size_limit::text, '-'), ' ' order by id) from storage.buckets`), 'documents52428800 uploads-')
  })
  await test('every table with an owner has a most, counted per owner', () => {
    psql(`insert into bza_public.librarian_tasks (user_id) select '${G}' from generate_series(1, 20)`)
    refused(`insert into bza_public.librarian_tasks (user_id) values ('${F}'), ('${G}')`, /the most an account can keep here \(20\)/)
    psql(`insert into bza_public.librarian_tasks (user_id) values ('${F}')`)
    refused(`insert into bza_public.cyoa_nodes (story_id) select 1 from generate_series(1, 2001)`, /2000/)
    refused(`insert into bza_public.flashcards (user_id) select '${F}' from generate_series(1, 20001)`, /20000/)
    refused(`insert into bza_public.flashcards (user_id, front) values ('${F}', repeat('x', 2000001))`, /too large/)
    psql(`insert into bza_public.flashcards (user_id, front) values ('${F}', 'a')`)
    refused(`update bza_public.flashcards set front = repeat('x', 2000001)`, /too large/)
    // What was spent is never refused: losing the record would lift the limit.
    assert.equal(psql(`select count(*) from pg_trigger where tgrelid = 'bza_public.api_usage'::regclass`), '0')
  })
  await test('visits stop being counted for the day, without an error', () => {
    psql(`insert into bza_public.analytics_events (props) values (jsonb_build_object('x', repeat('y', 9000)))`)
    psql(`insert into bza_public.analytics_events (props) select '{}' from generate_series(1, 20050)`)
    assert.equal(psql('select count(*) from bza_public.analytics_events'), '20000')
  })
} finally {
  if (existsSync(join(dir, 'd/postmaster.pid'))) execFileSync('pg_ctl', ['-D', join(dir, 'd'), '-m', 'immediate', 'stop'], { env, stdio: 'ignore' })
  rmSync(dir, { recursive: true, force: true })
}
console.log(`hard-limits: ${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
