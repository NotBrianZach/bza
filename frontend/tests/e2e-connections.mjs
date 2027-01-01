#!/usr/bin/env node
/**
 * The home page's three choices, signed in and out, and a workout on the
 * Connections board: logged from a turn, and guided. Makes one game holding a
 * movement turn on the test account, and removes it and its log entries after.
 *
 * Run: node tests/e2e-connections.mjs      (from frontend/)
 */
import puppeteer from 'puppeteer-core'
import { randomUUID } from 'node:crypto'
import { BASE, device, done, ok, setting, sleep, until } from './e2e-lib.mjs'

const shots = process.env.SHOTS
const shot = async (p, n) => { if (shots) await p.screenshot({ path: `${shots}/connections-${n}.png` }) }
const press = (p, text, within = 'body') => p.evaluate((t, w) => {
  const x = [...document.querySelectorAll(`${w} button, ${w} a`)].find(e => e.textContent.trim().startsWith(t) && !e.disabled)
  x?.click(); return !!x
}, text, within)
const says = (p, text) => p.evaluate(t => document.body.innerText.includes(t), text)
const fits = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)

const url = setting('SUPABASE_URL'), apikey = setting('NEXT_PUBLIC_SUPABASE_ANON_KEY')
const auth = await (await fetch(`${url}/auth/v1/token?grant_type=password`, {
  method: 'POST', headers: { apikey, 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: setting('BZA_TEST_EMAIL'), password: setting('BZA_TEST_PASSWORD') }),
})).json()
const rest = async (method, path, body) => {
  const r = await fetch(`${url}/rest/v1/${path}`, { method, body: body && JSON.stringify(body), headers: {
    apikey, Authorization: `Bearer ${auth.access_token}`, 'Content-Type': 'application/json',
    'Accept-Profile': 'bza_public', 'Content-Profile': 'bza_public', Prefer: 'return=representation' } })
  if (!r.ok) throw new Error(`${path}: ${r.status} ${await r.text()}`)
  return r.json()
}

const game = randomUUID(), turn = randomUUID()
async function home(p, who) {
  for (const [w, h] of [[1280, 900], [390, 844]]) {
    await p.setViewport({ width: w, height: h, isMobile: w < 500, hasTouch: w < 500 })
    await p.goto(BASE, { waitUntil: 'networkidle2', timeout: 60000 }); await sleep(1500)
    ok(`${who}, ${w} wide: Read, Play and Connect are offered`, await until(() => p.evaluate(() => ['Read', 'Play', 'Connect'].every(t => [...document.querySelectorAll('button, a')].some(e => e.textContent.trim().startsWith(t) && e.offsetParent)))))
    ok('  and nothing runs off the side', await fits(p))
    await shot(p, `home-${who}-${w}`)
    for (const band of ['Play', 'Connect']) {
      await press(p, band); await sleep(1200)
      await shot(p, `home-${who}-${w}-${band}`)
      ok(`  ${band} opens`, await says(p, band === 'Play' ? 'Browse math games' : 'My map') && await fits(p))
    }
  }
}

let b, out
try {
  await rest('POST', 'listen_sessions', { id: game, user_id: auth.user.id, mode: 'embodiment', title: 'Browser check', status: 'active', turn_count: 1, media: ['movement', 'music'] })
  await rest('POST', 'listen_turns', { id: turn, session_id: game, user_id: auth.user.id, turn_index: 0, legal: true, mode: 'embodiment', move_by: 'player', reading: 'A check.',
    move_offering: { id: 'composed:movement:slow-circles', medium: 'movement', origin: 'composed', title: 'Slow circles', steps: ['Draw a circle with one arm.'], intent: 'shown', framing: 'A check.', meta: { intent: 'shown', stepCount: 1 }, sourceUrl: null, attribution: null, perceptible: { kind: 'text', body: '1. Draw a circle with one arm.' } } })

  out = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || `${process.env.HOME}/.nix-profile/bin/chromium`, headless: 'new', env: { ...process.env, LD_LIBRARY_PATH: '' }, args: ['--no-sandbox', '--disable-dev-shm-usage'] })
  const [, mine] = await Promise.all([home(await out.newPage(), 'signed-out'), device()])
  b = mine.b; const p = mine.p
  await home(p, 'signed-in')

  await p.setViewport({ width: 1280, height: 900 })
  // Moves the page's clock, so that a minute of warming up need not be waited for.
  await p.evaluateOnNewDocument(() => { const now = Date.now.bind(Date); window.skip = 0; Date.now = () => now() + window.skip })
  const skip = s => p.evaluate(n => { window.skip += n * 1000 }, s)
  await p.goto(`${BASE}/play?game=${game}`, { waitUntil: 'networkidle2', timeout: 60000 })
  await sleep(3000); await shot(p, 'game')
  ok('the game opens on its movement', !!await until(() => says(p, 'Slow circles')))
  ok('a movement turn can be logged', !!await until(() => press(p, 'Log workout')))
  await until(() => p.$('section[aria-label="Workout for this turn"] input[type=number]'))
  await p.type('section[aria-label="Workout for this turn"] input[type=number]', '7')
  await shot(p, 'log')
  await press(p, 'Save workout')
  ok('and says so', !!await until(() => says(p, '7 min logged on')))
  const rows = () => rest('GET', `exercise_entries?select=id,minutes&or=(id.eq.connection-${turn},id.like.guided-*)`)
  ok('in the account', (await rows()).some(r => r.id === 'connection-' + turn && r.minutes === 7), await rows())

  const G = 'section[aria-label="Guided workout"]'
  const guided = text => p.evaluate((s, t) => document.querySelector(s)?.innerText.includes(t), G, text)
  if (!await p.$(G)) await press(p, 'Guided workout')
  ok('the guided workout opens', !!await until(() => p.$(G)))
  await shot(p, 'guided')
  ok('it starts with a warm-up', await press(p, 'Start on this board', G) && !!await until(() => guided('1:00')))
  await press(p, 'Pause', G); await sleep(400)
  ok('it can be paused, and resumed', await press(p, 'Resume', G))
  await skip(61); ok('a round follows', !!await until(() => guided('Swap this')))
  await shot(p, 'round')
  await skip(60); ok('then a rest, asking how hard it was', !!await until(() => guided('Tap your effort')))
  await press(p, 'Moderate', G)
  ok('a round done can be played as a turn', !!await until(() => p.evaluate(s => /Play .* as my turn/.test(document.querySelector(s)?.innerText), G)))
  await shot(p, 'rest')
  await p.setViewport({ width: 390, height: 844 }); await sleep(500) // Turning touch on would reload the page.
  ok('it fits a phone', await fits(p)); await shot(p, 'rest-390')
  await press(p, 'End workout', G)
  ok('ending it shows what was done', !!await until(() => guided('confirmed movement')))
  await shot(p, 'summary')
} catch (e) { ok('ran to the end', false, e.stack) } finally {
  await rest('DELETE', `exercise_entries?id=eq.connection-${turn}`).catch(e => ok('the entry was removed', false, e.message))
  await rest('DELETE', `listen_turns?session_id=eq.${game}`).catch(() => {})
  await rest('DELETE', `listen_sessions?id=eq.${game}`).catch(e => ok('the game was removed', false, e.message))
  await b?.close(); await out?.close()
}
done()
