#!/usr/bin/env node
/**
 * The knowledge SQL against a real Postgres: whose passages a reader is shown.
 *
 * Starts a throwaway server on a socket in a temp directory, stands in for the
 * few parts of Supabase the SQL leans on, and runs setup/90 to 92 as shipped.
 * Never connects to anything else. Run: node tests/knowledge-db.mjs (from frontend/)
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SETUP = resolve(fileURLToPath(new URL('.', import.meta.url)), '../../supabase/setup')
try { execFileSync('initdb', ['--version'], { stdio: 'ignore' }) } catch {
  // Said, not hidden: a skip that reads as a pass is how nobody notices.
  console.error('SKIPPED: no Postgres (initdb) on PATH, so nothing here was checked')
  process.exit(process.env.CI ? 1 : 0)
}
const dir = mkdtempSync(join(tmpdir(), 'kdb-'))
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('PG')))
const psql = (sql, ...args) => execFileSync('psql',
  ['-h', dir, '-U', 'postgres', '-d', 'postgres', '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', ...args],
  { input: sql, env, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim()

const A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b'
/** As PostgREST does it: a role and the token's claims, for one transaction. */
const as = (who, sql) => psql(`begin; set local role ${who ? 'authenticated' : 'anon'};
  ${who ? `set local request.jwt.claim.sub = '${who}';` : ''}\n${sql};\ncommit;`)
const refused = (who, sql, why) => assert.throws(() => as(who, sql), e => why.test(String(e.stderr)))
const uuid = n => `10000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const q = s => `'${String(s).replace(/'/g, "''")}'`

let failed = 0, passed = 0
const test = (name, fn) => {
  try { fn(); passed++ } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.stderr || e.message}`) }
}

try {
  execFileSync('initdb', ['-D', join(dir, 'd'), '-U', 'postgres', '-A', 'trust', '--no-sync'], { env, stdio: 'ignore' })
  execFileSync('pg_ctl', ['-D', join(dir, 'd'), '-w', '-l', join(dir, 'log'), '-o', `-k ${dir} -c listen_addresses='' -F`, 'start'], { env, stdio: 'ignore' })
  psql(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create schema bza_public;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, bza_public to anon, authenticated, service_role;
    create table bza_public.books (id bigint primary key, user_id uuid not null, title text not null, deleted_at timestamptz);
    alter table bza_public.books enable row level security;
    create policy own on bza_public.books for select using (auth.uid() = user_id);
    grant select on bza_public.books to anon, authenticated, service_role;
    insert into auth.users values ('${A}'), ('${B}');
    insert into bza_public.books values (1, '${A}', 'Same Title'), (2, '${B}', 'Same Title'), (3, '${A}', 'Other');`)
  const setup = f => psql(readFileSync(join(SETUP, f), 'utf8'))
  const all = () => ['90_knowledge.sql', '91_knowledge_readings.sql', '92_knowledge_map.sql'].forEach(setup)
  all()

  let next = 0
  /** A reading of `book` that proposed one thing. Returns the proposal's id. */
  const propose = (user, book, payload, evidence = 1) => {
    const [ing, id] = [uuid(++next), uuid(++next)]
    psql(`insert into bza_public.knowledge_ingestions (id, user_id, book_id, section_title, start_page, end_page, start_offset, content_hash, model, prompt_version, status)
        values ('${ing}', '${user}', ${book}, 'Chapter 3', 1, 9, ${next}, 'h', 'm', '1', 'ready');
      insert into bza_public.knowledge_proposals (id, user_id, ingestion_id, position, section, operation, payload, evidence, subject_key)
        values ('${id}', '${user}', '${ing}', 0, 'known', 'LINK', ${q(JSON.stringify({ kind: 'concept', title: 'Sequences', predicate: 'explains', ...payload }))},
          ${q(JSON.stringify(Array.from({ length: evidence }, (_, i) => ({ page: 4 + i, offset: 100 + i, hash: 'p', excerpt: `words ${id} ${i}` }))))}, 'k')`)
    return id
  }
  const atlas = { target: { canonical: 'sequences', title: 'Sequences' } }
  const accept = (user, id, concept) => as(user, concept
    ? `select bza_public.knowledge_accept_linked(array['${id}']::uuid[], ${q(JSON.stringify([{ proposal: id, concept }]))})`
    : `select bza_public.knowledge_accept(array['${id}']::uuid[])`)
  const undo = (user, id) => as(user, `select bza_public.knowledge_undo(array['${id}']::uuid[])`)
  const books = user => as(user, 'select distinct book_id from bza_public.knowledge_readings order by 1').split('\n').filter(Boolean).map(Number)
  const entity = user => psql(`select id from bza_public.knowledge_entities where user_id = '${user}' and canonical_concept_id = 'sequences'`)
  const wipe = () => psql(`truncate bza_public.knowledge_entities, bza_public.knowledge_ingestions, bza_public.knowledge_proposals,
    bza_public.knowledge_assertions, bza_public.knowledge_evidence, bza_public.knowledge_revisions, bza_public.knowledge_anchor_reviews cascade`)
  const fresh = (name, fn) => test(name, () => { wipe(); fn() })

  fresh('two readers of the same title each see only their own', () => {
    const [a, b] = [propose(A, 1, atlas), propose(B, 2, atlas)]
    assert.deepEqual(books(A), [])
    accept(A, a)
    assert.deepEqual([books(A), books(B)], [[1], []])
    accept(B, b)
    assert.deepEqual([books(A), books(B)], [[1], [2]])
    refused(null, 'select * from bza_public.knowledge_readings', /permission denied/)
  })
  fresh('the service role sees everyone, so the server has to say whose', () => {
    accept(A, propose(A, 1, atlas)); accept(B, propose(B, 2, atlas))
    const count = where => psql(`set role service_role; select count(*) from bza_public.knowledge_readings ${where}`)
    assert.equal(count(''), '2')
    assert.equal(count(`where user_id = '${A}'`), '1')
  })
  fresh('turned down, or only mentioned or assumed, is no reading', () => {
    const no = propose(A, 1, atlas)
    as(A, `update bza_public.knowledge_proposals set status = 'rejected' where id = '${no}'`)
    for (const predicate of ['mentions', 'assumes', 'claims']) accept(A, propose(A, 1, { ...atlas, predicate }))
    assert.deepEqual(books(A), [])
  })
  fresh('undo takes one passage away and leaves the other, then none', () => {
    const one = propose(A, 1, atlas)
    accept(A, one)
    const two = propose(A, 3, { target: { entity: entity(A), title: 'Sequences' } })
    accept(A, two, 'sequences')
    assert.deepEqual(books(A), [1, 3])
    undo(A, one)
    assert.deepEqual(books(A), [3])
    undo(A, two)
    assert.deepEqual(books(A), [])
    assert.equal(psql('select count(*) from bza_public.knowledge_anchor_reviews'), '0')
    assert.equal(psql('select count(*) from bza_public.knowledge_entities'), '0')
  })
  fresh('a new atlas link does not speak for a book accepted before it', () => {
    const own = propose(A, 3, {})
    accept(A, own)
    accept(A, propose(A, 1, atlas))
    assert.equal(psql(`select canonical_concept_id from bza_public.knowledge_entities where kind = 'concept'`), 'sequences')
    assert.deepEqual(books(A), [1])
  })
  fresh('accepting without being shown the concept does not count, and re-accepting asks again', () => {
    accept(A, propose(A, 1, atlas))
    const p = propose(A, 3, { target: { entity: entity(A), title: 'Sequences' } })
    accept(A, p)
    assert.deepEqual(books(A), [1])
    undo(A, p); accept(A, p, 'sequences')
    assert.deepEqual(books(A), [1, 3])
    undo(A, p); accept(A, p)
    assert.deepEqual(books(A), [1])
  })
  const readings = () => as(A, `select concept_id || ' ' || book_id from bza_public.knowledge_readings order by 1`).split('\n').filter(Boolean)
  const ideas = () => psql(`select title_key from bza_public.knowledge_entities where kind = 'concept' order by length(title_key), 1`).split('\n').filter(Boolean)
  fresh('two concepts under one title stay two ideas, each with its own passages', () => {
    const other = { target: { canonical: 'other-sequences', title: 'Sequences' } }
    accept(A, propose(A, 1, atlas)); accept(A, propose(A, 3, other)); accept(A, propose(A, 1, other)); accept(A, propose(A, 3, atlas))
    assert.equal(ideas().length, 2)
    assert.deepEqual(readings(), ['other-sequences 1', 'other-sequences 3', 'sequences 1', 'sequences 3'])
  })
  fresh('the reader can keep a second meaning apart, and undo only that', () => {
    accept(A, propose(A, 1, atlas))
    const p = propose(A, 3, { sense: 'separate' })
    accept(A, p)
    assert.deepEqual(ideas(), ['sequences', `sequences #${p.slice(0, 8)}`])
    assert.deepEqual(readings(), ['sequences 1'])
    undo(A, p)
    assert.deepEqual(ideas(), ['sequences'])
    accept(A, p); accept(A, propose(A, 3, {}))
    assert.equal(ideas().length, 2)
  })
  fresh('an older passage counts once the reader confirms it, and nobody else can', () => {
    const own = propose(A, 3, {})
    accept(A, own); accept(A, propose(A, 1, atlas))
    assert.deepEqual(books(A), [1])
    const confirm = `select bza_public.knowledge_confirm_anchor('${own}', 'sequences')`
    refused(B, confirm, /has changed/)
    as(A, confirm)
    assert.deepEqual(books(A), [1, 3])
  })
  fresh('an idea older than a thousand others is still found, and first', () => {
    const add = (title, age, more = {}) => psql(`insert into bza_public.knowledge_entities (user_id, kind, title, title_key, aliases, canonical_concept_id, created_at)
      values ('${more.user ?? A}', 'concept', ${q(title)}, ${q(title.toLowerCase())}, ${q(`{${more.alias ?? ''}}`)}, ${more.concept ? q(more.concept) : 'null'}, now() - interval '${age} days')`)
    add('Release times', 900); add('Slack', 900, { alias: 'spare capacity' }); add('Orderings', 900, { concept: 'sequences' }); add('Release valves', 899); add('Release times', 1, { user: B })
    psql(`insert into bza_public.knowledge_entities (user_id, kind, title, title_key, created_at) select '${A}', 'concept', 'Filler ' || g, 'filler ' || g, now() from generate_series(1, 1200) g`)
    const find = (who, user = A) => as(who, `select title || ' ' || tier || ' ' || total from bza_public.knowledge_candidates('${user}', 'Jobs have release times; spare capacity helps.', array['sequences'], null, 5)`).split('\n').filter(Boolean)
    assert.deepEqual(find(A).slice(0, 3).sort(), ['Orderings 0 1204', 'Release times 0 1204', 'Slack 0 1204'])
    assert.equal(find(A)[3], 'Release valves 1 1204')
    assert.deepEqual(find(B, A), [])
    assert.equal(as(A, `select count(*) from bza_public.knowledge_candidates('${A}', '& | ! () '' <->')`), '120')
  })
  fresh('disputed ideas and open questions can be listed', () => {
    accept(A, propose(A, 1, { kind: 'question', title: 'Why?', predicate: 'raises' })); accept(A, propose(A, 1, atlas))
    as(A, `update bza_public.knowledge_entities set stance = 'disagree' where kind = 'concept'`)
    assert.equal(as(A, 'select title, disputed, unanswered from bza_public.knowledge_ideas order by 1'), 'Sequences|t|f\nWhy?|f|t')
    assert.equal(as(B, 'select count(*) from bza_public.knowledge_ideas'), '0')
  })
  fresh('a link that changed since it was shown refuses the whole accept', () => {
    accept(A, propose(A, 1, atlas))
    const p = propose(A, 3, { target: { entity: entity(A), title: 'Sequences' } })
    assert.throws(() => accept(A, p, 'something-else'), e => /has changed/.test(String(e.stderr)))
    assert.equal(psql(`select status from bza_public.knowledge_proposals where id = '${p}'`), 'pending')
  })
  fresh("nobody can accept, link or mark another reader's", () => {
    const a = propose(A, 1, atlas)
    accept(B, a)
    assert.equal(psql(`select status from bza_public.knowledge_proposals where id = '${a}'`), 'pending')
    accept(A, a)
    refused(B, `insert into bza_public.knowledge_anchor_reviews values ('${A}', '${a}', '${entity(A)}', 'sequences')`, /row-level security/)
    as(B, 'update bza_public.knowledge_evidence set stale_at = now()')
    assert.deepEqual(books(A), [1])
  })
  fresh('a passage that is gone, or a book in the bin, is not offered', () => {
    accept(A, propose(A, 1, atlas)); accept(A, propose(A, 3, { ...atlas }))
    as(A, 'update bza_public.knowledge_evidence set stale_at = now() where book_id = 3')
    assert.deepEqual(books(A), [1])
    psql('update bza_public.books set deleted_at = now() where id = 1')
    assert.deepEqual(books(A), [])
    psql('update bza_public.books set deleted_at = null')
  })
  fresh('running the files again changes nothing', () => {
    accept(A, propose(A, 1, atlas, 2))
    all()
    assert.equal(as(A, 'select count(*) from bza_public.knowledge_readings'), '2')
  })
  fresh('twenty thousand kept passages are read by index', () => {
    psql(`with e as (insert into bza_public.knowledge_entities (user_id, kind, title, title_key, canonical_concept_id, book_id)
        select u, k, t, t, c, b from (
          select '${A}'::uuid u, 'work' k, 'book:1' t, null c, 1::bigint b union all
          select '${A}', 'concept', 'c' || g, 'c' || g, null from generate_series(1, 20000) g) x returning id, kind, title),
      i as (insert into bza_public.knowledge_ingestions (user_id, book_id, section_title, start_page, end_page, start_offset, content_hash, model, prompt_version)
        values ('${A}', 1, 's', 1, 1, 0, 'big', 'm', '1') returning id),
      x as (insert into bza_public.knowledge_assertions (user_id, subject_id, predicate, object_id)
        select '${A}', w.id, 'explains', c.id from e w, e c where w.kind = 'work' and c.kind = 'concept' returning id),
      p as (insert into bza_public.knowledge_proposals (user_id, ingestion_id, position, section, operation, payload, evidence, subject_key, status, result_assertion)
        select '${A}', i.id, 0, 'known', 'LINK', '{"target":{"canonical":"none"}}', '[{}]', 'k', 'accepted', x.id from x, i returning id, result_assertion)
      insert into bza_public.knowledge_evidence (user_id, assertion_id, proposal_id, book_id, page, char_offset, content_hash, excerpt)
        select '${A}', p.result_assertion, p.id, 1, 1, 1, 'h', 'e' from p;
      update bza_public.knowledge_entities set canonical_concept_id = title where kind = 'concept'; analyze;`)
    const plan = JSON.parse(as(A, `explain (analyze, format json) select * from bza_public.knowledge_readings where user_id = '${A}' and concept_id in ('c7', 'c9000')`))[0]
    assert.match(JSON.stringify(plan), /knowledge_entities_canonical_idx/)
    assert.ok(plan['Execution Time'] < 100, `${plan['Execution Time']} ms`)
  })
} catch (e) {
  failed++
  console.error(e.stderr || e)
} finally {
  try { execFileSync('pg_ctl', ['-D', join(dir, 'd'), '-m', 'immediate', 'stop'], { env, stdio: 'ignore' }) } catch {}
  rmSync(dir, { recursive: true, force: true })
}
console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
