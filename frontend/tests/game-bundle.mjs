#!/usr/bin/env node
/**
 * Checks that each hosted game in public/games/<slug>/play will open.
 *
 * WHY: Sequencebreaker was live but broken for returning players. Its service
 * worker cached `index.html`, which this host redirects to the directory, and
 * Chrome refuses to open a page from a redirected response. The first visit
 * worked and later ones failed with ERR_FAILED, so the health checks passed.
 *
 * The other way to break it is a missing file: a worker installs all of its
 * files or none, so one absent file ends offline play without any error.
 *
 * Needs only Node, no packages, because it runs before every deploy. A failure
 * here means players would get a broken game. Fix the bundle, not the test.
 *
 * Run: node tests/game-bundle.mjs [games directory]      (from frontend/)
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'

const GAMES = resolve(process.argv[2] ?? fileURLToPath(new URL('../public/games', import.meta.url)))
let failed = 0
const check = async (name, fn) => {
  try { await fn(); console.log('  ok   ' + name) }
  catch (e) { failed++; console.error('  FAIL ' + name + '\n       ' + e.message) }
}

/** Installs the real worker against a host that redirects index.html. */
async function install(source, dir) {
  const base = 'https://host.test/play/', on = {}, store = new Map(), listed = []
  const get = url => url === base + 'index.html' ? { url: base, redirected: true, ok: true } : { url, redirected: false, ok: true }
  const href = r => new URL(typeof r === 'string' ? r : r.url, base).href
  const cache = {
    addAll: async list => { for (const u of list) { listed.push(href(u)); store.set(href(u), get(href(u))) } },
    add: async u => { listed.push(href(u)); store.set(href(u), get(href(u))) },
    put: async (r, res) => { store.set(href(r), res) },
  }
  runInNewContext(source, {
    URL, Promise, console,
    self: { location: new URL(base + 'sw.js'), addEventListener: (k, f) => { on[k] = f }, skipWaiting() {}, clients: { claim() {} } },
    caches: { open: async () => cache, keys: async () => [], delete: async () => true, match: async r => store.get(href(r)) },
    fetch: async r => ({ ...get(href(r)), clone() { return this } }),
  })
  let ready
  on.install({ waitUntil: p => { ready = p } })
  await ready
  const files = listed.map(u => decodeURIComponent(new URL(u).pathname.slice('/play/'.length)) || 'index.html')
  const open = async name => {
    let out
    on.fetch({ request: { url: base + name, mode: 'navigate', method: 'GET' }, respondWith: p => { out = p } })
    return out // undefined: the worker left it to the browser, which follows redirects
  }
  return { files, open, missing: files.filter(f => !existsSync(join(dir, f))) }
}

const slugs = existsSync(GAMES)
  ? readdirSync(GAMES).filter(s => existsSync(join(GAMES, s, 'play'))) : []
await check('the hosted games are here', () => assert(slugs.includes('sequencebreaker'), 'no sequencebreaker/play in ' + GAMES))

for (const slug of slugs) {
  const dir = join(GAMES, slug, 'play')
  console.log(slug)
  await check('every file the page loads exists', () => {
    const html = readFileSync(join(dir, 'index.html'), 'utf8')
    const refs = [...html.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)="([^"]+)"/g)]
      .map(m => m[1]).filter(u => !/^(?:[a-z]+:|\/|#)/i.test(u)).map(u => u.split(/[?#]/)[0])
    const missing = refs.filter(u => !existsSync(join(dir, u)))
    assert.deepEqual(missing, [], 'missing: ' + missing.join(', '))
  })
  if (!existsSync(join(dir, 'sw.js'))) {
    // A page that registers a worker it does not ship would fail silently.
    await check('the page does not register a missing service worker', () =>
      assert(!/serviceWorker/.test(readFileSync(join(dir, 'index.html'), 'utf8')), 'sw.js is missing'))
    continue
  }
  const source = readFileSync(join(dir, 'sw.js'), 'utf8')
  await check('every file the service worker installs exists', async () => {
    const { files, missing } = await install(source, dir)
    assert(files.length > 0, 'the worker installs nothing')
    assert.deepEqual(missing, [], 'missing: ' + missing.join(', '))
  })
  await check('returning players can open the page', async () => {
    const { open } = await install(source, dir)
    for (const name of ['', 'index.html']) {
      const res = await open(name)
      assert(!res?.redirected, `play/${name} is answered with a redirected response, which Chrome refuses to open`)
    }
  })
}

/** Organum is a studio with no save slots to choose from, so it opens straight in. */
const NO_SLOTS = ['organum']
console.log('start screen')
await check('every hosted game with save slots opens on the same start screen', () => {
  for (const file of ['startscreen.js', 'startscreen.css']) {
    const copies = slugs.filter(s => !NO_SLOTS.includes(s)).map(s => readFileSync(join(GAMES, s, 'play', file), 'utf8'))
    assert(copies.every(c => c === copies[0]), `${file} differs between games; copy the newer one to all of them and to their own repositories`)
  }
})
await check('RPG mode draws the same start screen', () => {
  const script = readFileSync(join(GAMES, 'sequencebreaker', 'play', 'startscreen.js'), 'utf8')
  const page = readFileSync(fileURLToPath(new URL('../components/games/StartScreen.tsx', import.meta.url)), 'utf8')
  const missing = [...new Set(script.match(/\bss[A-Z]\w+/g))].filter(c => !new RegExp(`\\b${c}\\b`).test(page))
  assert.deepEqual(missing, [], 'StartScreen.tsx does not use: ' + missing.join(', '))
})

if (failed) { console.error(`\n${failed} check(s) failed. This bundle would break the live game.`); process.exit(1) }
console.log('Hosted games open')
