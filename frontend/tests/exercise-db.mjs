#!/usr/bin/env node
/** The exercise table against a real, throwaway Postgres: whose rows are whose. Run: node tests/exercise-db.mjs (from frontend/) */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SQL = readFileSync(resolve(fileURLToPath(new URL('.', import.meta.url)), '../../supabase/setup/99_exercise.sql'), 'utf8')
try { execFileSync('initdb', ['--version'], { stdio: 'ignore' }) } catch {
  console.error('SKIPPED: no Postgres (initdb) on PATH, so nothing here was checked')
  process.exit(process.env.CI ? 1 : 0)
}
const dir = mkdtempSync(join(tmpdir(), 'xdb-'))
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('PG')))
const psql = sql => execFileSync('psql', ['-h', dir, '-U', 'postgres', '-d', 'postgres', '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1'],
  { input: sql, env, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim()
const A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b'
const as = (who, sql) => psql(`begin; set local role ${who ? 'authenticated' : 'anon'}; ${who ? `set local request.jwt.claim.sub = '${who}';` : ''}\n${sql};\ncommit;`)
const refused = (who, sql, why) => assert.throws(() => as(who, sql), e => why.test(String(e.stderr)))
const add = (id, more = '30, 5, null', to = 'id, day, activity, minutes, km, note') => `insert into bza_public.exercise_entries (${to}) values ('${id}', '2026-12-29', 'Run', ${more})`
let passed = 0, failed = 0
const test = (name, fn) => { try { fn(); passed++ } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.stderr || e.message}`) } }
try {
  execFileSync('initdb', ['-D', join(dir, 'd'), '-U', 'postgres', '-A', 'trust', '--no-sync'], { env, stdio: 'ignore' })
  execFileSync('pg_ctl', ['-D', join(dir, 'd'), '-w', '-l', join(dir, 'log'), '-o', `-k ${dir} -c listen_addresses='' -F`, 'start'], { env, stdio: 'ignore' })
  psql(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create schema bza_public;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, bza_public to anon, authenticated, service_role;
    insert into auth.users values ('${A}'), ('${B}');`)
  psql(SQL); psql(SQL)
  test('a reader keeps rows without naming themselves, and sending one again changes it', () => {
    as(A, add('one'))
    as(A, `${add('one', '45, null, null')} on conflict (user_id, id) do update set minutes = excluded.minutes, km = excluded.km`)
    assert.equal(as(A, `select id, minutes, km from bza_public.exercise_entries`), 'one|45|')
  })
  test('nobody else can see, change, delete or plant one', () => {
    assert.equal(as(B, 'select count(*) from bza_public.exercise_entries'), '0')
    as(B, 'update bza_public.exercise_entries set minutes = 1; delete from bza_public.exercise_entries')
    assert.equal(psql('select minutes from bza_public.exercise_entries'), '45')
    refused(B, add('x', `30, null, null, '${A}'`, 'id, day, activity, minutes, km, note, user_id'), /row-level security/)
    refused(A, `update bza_public.exercise_entries set user_id = '${B}'`, /row-level security/)
    refused(null, 'select 1 from bza_public.exercise_entries', /permission denied/)
  })
  test('two readers may have the same id', () => { as(B, add('one')); assert.equal(psql('select count(*) from bza_public.exercise_entries'), '2') })
  test('what cannot be right is refused', () => {
    for (const bad of ['0, 5, null', '1441, 5, null', '30, 0, null', `30, 5, repeat('a', 301)`]) refused(A, add('bad', bad), /check constraint/)
  })
  test('deleting an account deletes its log', () => { psql(`delete from auth.users where id = '${A}'`); assert.equal(psql('select user_id from bza_public.exercise_entries'), B) })
} finally {
  try { execFileSync('pg_ctl', ['-D', join(dir, 'd'), '-m', 'immediate', 'stop'], { env, stdio: 'ignore' }) } catch {}
  rmSync(dir, { recursive: true, force: true })
}
console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
