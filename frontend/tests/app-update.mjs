#!/usr/bin/env node
/**
 * Which address is staging, when a tab is told of a new version, and what the
 * deploy script refuses. No network. Run: node tests/app-update.mjs   (from frontend/)
 */
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const dir = mkdtempSync(join(tmpdir(), 'app-update-'))
let failed = 0, passed = 0
const test = (name, fn) => { try { fn(); passed++ } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.message}`) } }

try {
  execFileSync(process.execPath, [join(ROOT, 'node_modules/typescript/bin/tsc'), '--outDir', dir, '--module', 'commonjs',
    '--target', 'es2020', '--lib', 'es2022,dom', '--types', 'node', '--typeRoots', join(ROOT, 'node_modules/@types'), '--strict', '--skipLibCheck',
    ...['appHost', 'appUpdate', 'missingFiles', 'supabaseCookieOptions'].map(f => join(ROOT, 'lib', `${f}.ts`))], { cwd: ROOT, stdio: 'inherit' })
  process.env.NEXT_PUBLIC_APP_ENV = 'production'
  const need = createRequire(import.meta.url)
  const { siteFor } = need(join(dir, 'appHost.js'))
  const { sight, isReady, isMissingChunk, reloadOnce } = need(join(dir, 'appUpdate.js'))
  const { supabaseCookieOptions } = need(join(dir, 'supabaseCookieOptions.js'))
  const STAGING = 'staging-aireadalong.poinkcompany.workers.dev'

  test('only the live addresses are production', () => {
    for (const h of ['aireadalong.com', 'www.aireadalong.com', 'AIReadAlong.com', 'aireadalong.com:443']) assert.equal(siteFor(h), 'production', h)
    for (const h of [STAGING, 'aireadalong.poinkcompany.workers.dev', 'localhost:8787', 'staging.aireadalong.com', 'aireadalong.com.evil.test']) assert.equal(siteFor(h), 'preview', h)
    assert.equal(siteFor(null), 'production')
    assert.equal(siteFor('aireadalong.com', 'development'), 'development')
  })
  test('the session cookie names the live domain only on the live site', () => {
    assert.equal(supabaseCookieOptions('www.aireadalong.com').domain, '.aireadalong.com')
    assert.equal('domain' in supabaseCookieOptions(STAGING), false)
  })
  test('two answers in a row are needed before a tab is told', () => {
    const one = sight(null, 'B', 'A')
    assert.equal(isReady(one), false)
    assert.equal(isReady(sight(one, 'B', 'A')), true)
    assert.equal(isReady(sight(one, 'C', 'A')), false, 'a third version starts the count again')
    assert.equal(sight(one, 'A', 'A'), null, 'the old answer again: the release is still spreading')
  })
  test('an answer that says nothing changes nothing', () => {
    const one = sight(null, 'B', 'A')
    for (const a of [undefined, null, '', 'unknown', 7]) { assert.equal(sight(null, a, 'A'), null); assert.equal(sight(one, a, 'A'), one) }
    assert.equal(sight(null, 'B', 'unknown'), null)
  })
  test('a file the release took away is told from an ordinary error', () => {
    assert.ok(isMissingChunk(Object.assign(new Error('x'), { name: 'ChunkLoadError' })))
    for (const m of ['Loading chunk 4821 failed.', 'Loading CSS chunk app/page failed.', 'Failed to fetch dynamically imported module: https://x/y.js', 'Importing a module script failed.']) assert.ok(isMissingChunk(new Error(m)), m)
    for (const e of [new Error('Failed to fetch'), new TypeError('x is undefined'), null, 'text']) assert.equal(isMissingChunk(e), false)
  })
  test('a page reloads itself once, not in a loop', () => {
    const kept = {}, store = { getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = v } }
    let reloads = 0
    const go = now => reloadOnce(store, () => reloads++, now)
    assert.equal(go(1_000_000), true); assert.equal(go(1_060_000), false); assert.equal(reloads, 1)
    assert.equal(go(1_000_000 + 5 * 60_000), true)
    assert.equal(reloadOnce({ getItem: () => { throw new Error('blocked') }, setItem() {} }, () => reloads++), false)
    assert.equal(reloads, 2)
  })
  test('a build takes the earlier ones with it, keeps its own, and forgets old ones', () => {
    const work = join(dir, 'build'), kept = join(dir, 'kept'), out = join(work, '.open-next/assets/_next/static/chunks')
    const build = (id, chunks) => {
      rmSync(work, { recursive: true, force: true })
      mkdirSync(join(work, '.next'), { recursive: true }); mkdirSync(out, { recursive: true })
      writeFileSync(join(work, '.next/BUILD_ID'), id)
      for (const [n, text] of Object.entries(chunks)) writeFileSync(join(out, n), text)
      const r = spawnSync(process.execPath, [join(ROOT, 'scripts/keep-static.mjs')], { cwd: work, encoding: 'utf8', env: { ...process.env, BZA_STATIC_ARCHIVE: kept } })
      assert.equal(r.status, 0); assert.equal(r.stderr, '')
      return readdirSync(out).sort()
    }
    assert.deepEqual(build('one', { 'a-1.js': 'a', 'same.js': 'first' }), ['a-1.js', 'same.js'])
    assert.deepEqual(build('two', { 'a-2.js': 'a', 'same.js': 'second' }), ['a-1.js', 'a-2.js', 'same.js'])
    assert.equal(readFileSync(join(out, 'same.js'), 'utf8'), 'second', 'never replaces a file of the new build')
    assert.ok(!existsSync(join(kept, 'two/chunks/a-1.js')), 'only its own files are kept under its name')
    writeFileSync(join(kept, 'one/.whole'), '2020-01-01T00:00:00Z')
    assert.deepEqual(build('three', { 'a-3.js': 'a' }), ['a-2.js', 'a-3.js', 'same.js'])
    assert.ok(!existsSync(join(kept, 'one')))
    assert.match(readFileSync(join(work, '.open-next/assets/_headers'), 'utf8'), /^\/_next\/static\/\*\n {2}Cache-Control: .*immutable\n$/)
  })
  test('a build is not stopped when the earlier files cannot be had', () => {
    const r = spawnSync(process.execPath, [join(ROOT, 'scripts/keep-static.mjs')], { cwd: dir, encoding: 'utf8', env: { ...process.env, BZA_STATIC_ARCHIVE: join(dir, 'none') } })
    assert.equal(r.status, 0); assert.match(r.stderr, /WARNING/)
  })
  test('the script in the page can be read by a browser', () => {
    const { missingFilesScript } = need(join(dir, 'missingFiles.js'))
    new Function(missingFilesScript)
    assert.ok(!/<\/script/i.test(missingFilesScript))
  })
  test('the deploy script refuses a target it does not know, before it does anything', () => {
    for (const word of ['dev', 'stagin', 'prod']) {
      const r = spawnSync('bash', [join(ROOT, '../scripts/deploy.sh'), word], { encoding: 'utf8' })
      assert.equal(r.status, 1); assert.match(r.stderr, /unknown target/); assert.equal(r.stdout, '')
    }
  })
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log(`${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
