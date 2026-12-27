#!/usr/bin/env node
/**
 * Automatic covers: that they are on by default, and that the prompt is about
 * the text. Both failed silently before — no cover, or a generic one.
 *
 * Run: node tests/cover-prompt.mjs      (from frontend/)
 */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const ts = createRequire(import.meta.url)('typescript')
const load = (path, req = () => ({})) => {
  const src = readFileSync(new URL(path, import.meta.url), 'utf8')
  const js = ts.transpileModule(src, { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText
  const m = { exports: {} }
  new Function('module', 'exports', 'require', js)(m, m.exports, req)
  return m.exports
}

let failures = 0
const check = (what, ok) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failures++ }
const settle = () => new Promise(r => setTimeout(r, 20))

const cover = load('../lib/coverPrompt.ts')

const BEES = `---
author: x
---
# Notes

Copyright 2019 Someone. All rights reserved. ISBN 978-0-00-000000-0. No part may be reproduced.

![logo](https://x.test/logo.png)

## The waggle dance

A returning honeybee [dances](https://x.test/a) on the vertical comb, and the angle of her run tells the others where the flowers are.

## Swarming
`
{
  const p = cover.buildCoverPrompt('notes-final', null, BEES)
  check('the prompt carries what the text is about', p.includes('returning honeybee dances on the vertical comb'))
  check('and its section headings', p.includes('The waggle dance; Swarming'))
  check('front matter, links and images are left out', !/Copyright|ISBN|https?:|author/.test(p))
  check('a very short text still contributes', cover.buildCoverPrompt('x', null, 'Tyger Tyger,\nburning bright').includes('burning bright'))
  check('a whole novel stays a prompt', cover.buildCoverPrompt('x', null, ('Long paragraph about whales. '.repeat(20) + '\n\n').repeat(3000)).length < 3000)
  check('with nothing but a title it still asks for something', cover.buildCoverPrompt('Moby-Dick').includes('Moby-Dick'))
}

/* The real lib/queries/images.ts, with Supabase, storage and fetch stubbed. */
const store = new Map()
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) }
globalThis.window = new EventTarget()
const announced = []
const events = load('../lib/libraryEvents.ts')
const pendingLog = []
events.onCoverPending(({ id, pending }) => pendingLog.push(`${id}:${pending}`))
const images = load('../lib/queries/images.ts', id => {
  if (id === '../coverPrompt') return cover
  if (id === '../libraryEvents') return { ...events, emitCoverReady: (...a) => announced.push(a) }
  if (id === '../supabase') return { supabase: {
    auth: { getSession: async () => ({ data: { session: { access_token: 't' } } }) },
    storage: { from: () => ({ download: async () => ({ data: new Blob([BEES]) }) }) },
  } }
  return {}
})
let sent = []
const answer = (...replies) => {
  sent = []; announced.length = 0
  globalThis.fetch = async (_u, init) => {
    sent.push(JSON.parse(init.body))
    const [status, body] = replies[Math.min(sent.length, replies.length) - 1]
    return new Response(JSON.stringify(body), { status })
  }
}
const book = { id: 7, title: 'notes-final', file_path: 'u/1.md' }
const drawn = [200, { image: { image_url: 'u/7_page0.png' } }]

answer(drawn); images.maybeAutoCover(book); await settle()
check('a reader who never touched the setting gets a cover', sent.length === 1 && sent[0].pageNum === 0)
check('drawn from the text', sent[0]?.prompt.includes('returning honeybee'))
check('and the shelf is told when it lands', announced[0]?.[0] === 7 && announced[0]?.[1] === '/api/img/page-images/u/7_page0.png')

check('the card can say it is being drawn, from the start until it lands',
  pendingLog.join() === '7:true,7:false' && !events.isCoverPending(7), pendingLog.join())
events.setCoverPending(8, true)
check('a card made later, or after a reload, still knows', events.isCoverPending(8) && !events.isCoverPending(9))
{
  const now = Date.now; Date.now = () => now() + events.COVER_PENDING_MS + 1
  check('one that never finished stops being shown', !events.isCoverPending(8))
  Date.now = now
}

store.set('bza-auto-cover', 'false')
answer(drawn); images.maybeAutoCover(book); await settle()
check('switching it off stops it', sent.length === 0)
store.clear()

const warn = console.warn; console.warn = () => {}
answer([400, { error: 'Image API error: rejected by the safety system' }], drawn)
images.maybeAutoCover(book); await settle()
check('a refused prompt is retried once from the title', sent.length === 2 && !sent[1].prompt.includes('honeybee'))

answer([429, { error: 'Monthly AI quota reached.' }]); images.maybeAutoCover(book); await settle()
check('an exhausted budget is not retried', sent.length === 1)
console.warn = warn

const msg = await images.imageQueries.generateCover(book).catch(e => e.message)
check('the reason reaches the reader who pressed Generate', msg === 'Monthly AI quota reached.')
check('and a failure clears the indicator', !events.isCoverPending(7))

console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed')
process.exit(failures ? 1 : 0)
