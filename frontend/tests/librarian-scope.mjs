#!/usr/bin/env node
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const tsc = join(root, 'node_modules/typescript/bin/tsc')
const out = mkdtempSync(join(tmpdir(), 'librarian-scope-'))
try {
  // Match the other librarian tests in regular project installs. Node 22+
  // can also run these dependency-free modules without installed packages.
  let scope, page
  if (existsSync(tsc)) {
    execFileSync(process.execPath, [tsc, join(root, 'lib/librarian/scope.ts'),
      join(root, 'lib/librarian/page.ts'), '--outDir', out, '--module', 'commonjs',
      '--target', 'es2020', '--strict', '--skipLibCheck'], { stdio: 'inherit' })
    const require = createRequire(import.meta.url)
    scope = require(join(out, 'scope.js'))
    page = require(join(out, 'page.js'))
  } else {
    scope = await import(pathToFileURL(join(root, 'lib/librarian/scope.ts')).href)
    page = await import(pathToFileURL(join(root, 'lib/librarian/page.ts')).href)
  }
  const { DEFAULT_SCOPE, parseScope, resolveScope, currentSections, gameNeeded, beyondBookDefault, sectionNames } = scope
  const none = { library: false, feed: false, practice: false, game: false }
  const on = (...keys) => ({ ...none, ...Object.fromEntries(keys.map(k => [k, true])) })
  const intent = { feed: true, practice: true, game: true }
  const off = { feed: false, practice: false }
  const pick = (mode, sections = DEFAULT_SCOPE.sections) => ({ mode, sections })
  const run = (mode, path, needs = intent, surface = 'dock') => resolveScope(pick(mode), path, surface, needs)

  assert.equal(DEFAULT_SCOPE.mode, 'current')
  for (const [path, expected] of [
    ['/', on('library')], ['/dashboard/', on('library')], ['/suggest?item=7', on('feed')],
    ['/learn?tab=world', on('practice')], ['/quiz/', on('practice')], ['/play?game=123', on('game')],
    ['/settings', none], ['/billing', none], ['/upload', none], ['/suggestion', none], ['/learning', none],
    ['/playground', none], ['/books/1', none],
  ]) {
    assert.deepEqual(run('current', path), expected, 'current scope must not widen from keywords: ' + path)
  }
  assert.deepEqual(currentSections('/books/1', 'reader'), on('library'))
  assert.equal(beyondBookDefault(DEFAULT_SCOPE).mode, 'library')
  assert.equal(beyondBookDefault(pick('feed')).mode, 'feed')
  assert.deepEqual(run('smart', '/suggest', off), on('library', 'feed'))
  assert.deepEqual(run('smart', '/learn', off), on('library', 'practice'))
  assert.deepEqual(run('smart', '/play', off), on('library', 'game'))
  assert.deepEqual(run('smart', '/settings', intent), on('library', 'feed', 'practice', 'game'))
  for (const key of ['library', 'feed', 'practice', 'game']) {
    assert.deepEqual(run(key, '/suggest'), on(key), key + ' only must override page and intent')
  }
  assert.deepEqual(run('all', '/settings'), on('library', 'feed', 'practice', 'game'))
  assert.deepEqual(run('app', '/suggest'), none)
  assert.deepEqual(resolveScope(pick('custom', on('practice', 'game')), '/', 'dock', intent), on('practice', 'game'))
  assert.deepEqual(resolveScope(pick('custom', none), '/learn', 'dock', intent), none)
  assert.equal(sectionNames(none), 'App guide only')

  for (const bad of [null, 'all', {}, { mode: 'unknown' }, { mode: 'custom' },
    { mode: 'custom', sections: { ...none, feed: 'true' } },
    { mode: 'custom', sections: { library: true } }]) assert.equal(parseScope(bad), null)
  assert.deepEqual(parseScope({ mode: 'custom', sections: on('feed') }), pick('custom', on('feed')))
  assert.deepEqual(parseScope({ mode: 'smart', sections: on('game') }), pick('smart', on('game')))
  assert.equal(gameNeeded([{ content: 'What did I offer in my last game?' }]), true)
  assert.equal(gameNeeded([{ content: 'Explain game theory in this book' }]), false)
  assert.match(page.pageContext('/play').blind, /selected branch/)
  assert.match(page.pageContext('/suggest').blind, /selected/)
  assert.match(page.pageContext('/books/45', 'reader').blind, /never guess/)
  assert.ok(!page.describePage(page.pageContext('/unrecognised/secret')).includes('secret'))

  // Architecture guards: all three surfaces send the same scope contract,
  // and service-role reads have an explicit owner boundary. Live DB/provider
  // tests still need a signed-in environment.
  const read = path => readFileSync(join(root, path), 'utf8')
  for (const path of ['components/LibrarianDock.tsx', 'components/MetaDrawer.tsx', 'components/PageSidebar.tsx']) {
    assert.match(read(path), /contextScope:/, path + ' did not send selected scope')
    assert.match(read(path), /<ScopePicker/, path + ' has no scope control')
  }
  const route = read('app/api/library-chat/route.ts')
  assert.match(route, /selectedScope\s*\? resolveScope/)
  assert.match(route, /sections\.library\s*\? userId\s*\? loadLibraryContext/)
  assert.match(route, /selectedScope && sections\.game\s*\? userId \? loadGameContext/)
  assert.match(route, /librarianContext\(userId, sections/)
  for (const file of ['library-context.ts', 'game-context.ts']) {
    const src = read('lib/librarian/' + file)
    assert.match(src, /\.eq\('user_id', userId\)/)
    assert.match(src, /\.is\('deleted_at', null\)/)
    assert.match(src, /\.\.\.serverData/)
  }
  assert.ok(!read('lib/librarian/game-context.ts').includes(".from('listen_puzzle_keys')"))
  console.log('Librarian scope: route defaults, overrides, custom, validation, game intent and wiring passed.')
} finally {
  rmSync(out, { recursive: true, force: true })
}
