#!/usr/bin/env node
/**
 * Arcade saves, across two real browsers signed in to one account.
 *
 * tests/arcade.mjs covers the rules against a stand-in account. This covers
 * what it cannot: the frame, the events the browser really sends, and the live
 * table. It writes to Save 3 of each game in the test account and deletes
 * nothing.
 *
 * Run: node tests/e2e-arcade.mjs      (from frontend/, needs the network)
 */
import { BASE, device, done, ok, read, sleep, until } from './e2e-lib.mjs'

const frame = p => until(async () => p.frames().find(f => f.url().includes('/play')))
const put = async (p, k, v) => (await frame(p)).evaluate((k, v) => localStorage.setItem(k, v), k, v)
const get = (p, k) => p.evaluate(k => localStorage.getItem(k), k)

console.log(BASE, await (await fetch(BASE + '/api/version')).text())
const devices = []
try {
  const A = await device(); devices.push(A)
  const B = await device(); devices.push(B)
  for (const [game, key] of [['sequencebreaker', 'breaker.s3.v1'], ['the-manifold', 'manifold.s3.chapter1.1']]) {
    console.log(game)
    const seq = game === 'sequencebreaker'
    // New numbers each time, so an earlier run's save cannot pass for this one's.
    const base = Math.floor(Date.now() / 1000) % 1000000
    const val = n => (seq ? JSON.stringify({ state: { floor: base + n }, meta: { wins: 0 }, at: Date.now() }) : JSON.stringify({ step: base + n }))
    const has = (s, n) => !!s && s.includes(`${seq ? '"floor"' : '"step"'}:${base + n}`)
    const kept = async n => (await read(`game_saves?game=eq.${game}&select=data`)).some(r => r.data && has(JSON.parse(r.data)[key], n))
    const open = p => p.goto(`${BASE}/games/${game}/open`, { waitUntil: 'networkidle2', timeout: 60000 })
    /** Presses "use the account's copy" if there is a question, and says whether there was. */
    const takeAccount = async p => {
      for (const b of await p.$$('button, label')) {
        if (/account|other/i.test(await b.evaluate(x => x.innerText))) { await b.click(); return true }
      }
      return false
    }

    await open(A.p); await sleep(1500)
    if (!A.p.frames().some(f => f.url().includes('/play'))) await takeAccount(A.p)
    ok('the game opens in its frame', !!await frame(A.p))
    ok('and draws something', await (await frame(A.p)).evaluate(() => document.body.innerText.length + document.querySelectorAll('canvas, button').length) > 0)
    await put(A.p, key, val(2))
    ok('a save reaches the account', !!await until(() => kept(2)))
    await open(B.p); await frame(B.p)
    ok('a second device gets it', !!await until(async () => has(await get(B.p, key), 2)))

    await A.p.goto(BASE + '/games', { waitUntil: 'networkidle2' })
    await put(B.p, key, val(3))
    ok('the second device sends its own back', !!await until(() => kept(3)))

    await A.p.evaluate((k, v) => localStorage.setItem(k, v), key, val(7))
    await open(A.p); await sleep(3000)
    ok('changed in both: neither is replaced before asking', has(await get(A.p, key), 7) && await kept(3))
    console.log('    ' + (await A.p.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 260))
    ok('it offers the account copy', await takeAccount(A.p))
    ok('which replaces the other', !!await until(async () => has(await get(A.p, key), 3)), await get(A.p, key))
    ok('and the game opens', !!await frame(A.p))
  }
} catch (e) { ok('ran to the end', false, e.stack) } finally { for (const d of devices) await d.b.close() }
done()
