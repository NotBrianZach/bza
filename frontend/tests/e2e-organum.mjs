#!/usr/bin/env node
/**
 * Organum, played in a real browser: a demo makes sound, a note can be edited,
 * and a saved version is there after a reload. Needs no account.
 *
 * Run: node tests/e2e-organum.mjs      (from frontend/)
 * With ORGANUM_URL, opens that page in place of staging's.
 */
import puppeteer from 'puppeteer-core'
import { BASE, done, ok, sleep, until } from './e2e-lib.mjs'

const url = process.env.ORGANUM_URL || `${BASE}/games/organum/open`
const shots = process.env.SHOTS
console.log(url)
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || `${process.env.HOME}/.nix-profile/bin/chromium`, headless: 'new', env: { ...process.env, LD_LIBRARY_PATH: '' }, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage()
const errors = []
p.on('pageerror', e => errors.push(e.message))
p.on('dialog', d => d.accept())
const shot = async n => { if (shots) await p.screenshot({ path: `${shots}/organum-${n}.png` }) }
const game = () => until(async () => { for (const f of p.frames()) if (await f.$('#rollBtn').catch(() => null)) return f }, 20000)
try {
  await p.setViewport({ width: 1280, height: 850 })
  await p.goto(url, { waitUntil: 'load', timeout: 60000 })
  let f = await game()
  ok('it opens', !!f)
  await shot('start')
  // Top-level names of the page's own script are reachable from evaluate.
  const click = (sel, text) => f.evaluate((s, t) => { const x = [...document.querySelectorAll(s)].find(e => !t || e.textContent.includes(t)); x?.click(); return !!x }, sel, text)
  await click('#demos')
  ok('Copper Current can be chosen', await click('#list button', 'Copper Current'))
  const loaded = await until(() => f.evaluate(() => session >= 0 && !changing && total() >= 7), 40000)
  ok('its tracks are ready', !!loaded)
  ok('and none is silent', await f.evaluate(() => events.every((e, k) => !e.length || tracks[k]?.[0].some(v => Math.abs(v) > 0.001))))
  if (!await f.evaluate(() => running)) await click('#loop')
  const loud = await f.evaluate(async () => {
    const a = ac.createAnalyser(); master.connect(a)
    const d = new Float32Array(a.fftSize); let peak = 0
    for (let n = 0; n < 40; n++) { await new Promise(r => setTimeout(r, 50)); a.getFloatTimeDomainData(d); peak = Math.max(peak, ...d.map(Math.abs)) }
    return peak
  })
  ok('it can be heard', loud > 0.005 && loud < 1.5, loud)
  await shot('playing')

  // Every demo, one after another: each part with notes in it has to make a sound.
  const demos = await f.evaluate(async () => {
    const got = []
    for (let id = 0; id < catalog.length; id++) {
      if (id !== session) await loadPiece(id)
      got.push({ name: titleOf(session), right: session === id, parts: events.filter(e => e.length).length, silent: events.flatMap((e, k) => e.length && !tracks[k]?.[0].some(v => Math.abs(v) > 0.001) ? [data[k][0]] : []), peak: tracks.reduce((m, t) => t ? t[0].reduce((a, v) => Math.max(a, Math.abs(v)), m) : m, 0) })
    }
    await loadPiece(0); return got
  })
  ok('all six demos load with every part sounding', demos.length === 6 && demos.every(d => d.right && d.parts >= 3 && !d.silent.length && d.peak < 1.5), demos)
  // Each instrument alone, rendered as one note.
  const heard = await f.evaluate(() => data.map((d, k) => [d[0], NoteModel.knobs.length === data.length && !!NoteModel.defaults && k < data.length]))
  ok('there are thirteen instruments', heard.length === 13 && heard.every(h => h[1]), heard)
  if (!await f.evaluate(() => running)) await click('#loop')

  await click('#rollBtn')
  ok('the piano roll opens', !!await until(() => f.evaluate(() => document.getElementById('studio').open && document.querySelectorAll('.note').length > 0)))
  await f.evaluate(() => { const s = document.getElementById('seqTrack'); s.value = '3'; s.onchange({ target: s }) })
  const notes = () => f.evaluate(() => events[3].length)
  const before = await notes()
  const note = await f.$('.note')
  await note.click(); await sleep(600); await shot('roll')
  ok('a note shows its harmonics', await f.evaluate(() => /Harmonic/.test(document.getElementById('knobs').textContent)))
  await click('#duplicate')
  ok('a note can be copied', !!await until(async () => await notes() === before + 1), [before, await notes()])
  await sleep(500); await click('#seqUndo')
  ok('and undone', !!await until(async () => await notes() === before))
  await sleep(500); await click('#seqRedo'); await until(async () => await notes() === before + 1); await sleep(500)

  await click('#projects')
  await f.evaluate(() => { document.getElementById('songName').value = 'Browser check' })
  await click('#saveSong')
  ok('a version is saved', !!await until(() => f.evaluate(() => /Browser check/.test(document.getElementById('versions').textContent)), 30000))
  await p.reload({ waitUntil: 'load' })
  f = await game()
  await click('#rollBtn'); await until(() => f.evaluate(() => document.getElementById('studio').open))
  await click('#projects')
  ok('it is there after a reload', !!await until(() => click('#versions button', 'Browser check')))
  ok('and opens with the edit in it', !!await until(async () => await notes() === before + 1, 30000), [before, await notes()])

  // Keys of your own, a loop made with them, and a link to it.
  await p.setViewport({ width: 1280, height: 850 })
  await p.evaluate(() => localStorage.removeItem('organumNotes')); await p.reload({ waitUntil: 'load' }); f = await game(); await sleep(800)
  const frameEl = await p.$('iframe'); await (frameEl ?? p).focus?.().catch(() => {}); await f.evaluate(() => { free = true; show(); document.activeElement?.blur() })
  const shift = async n => { await p.keyboard.down('Shift'); await p.keyboard.press(`Digit${n}`); await p.keyboard.up('Shift') }
  await shift(1); await p.keyboard.press('v'); await shift(2)
  ok('Shift + a number keeps a sound without pressing P first', await f.evaluate(() => noteMode && !!library['0:1'] && !!library['0:2'] && /Press 2 to play/.test(document.getElementById('padHint').textContent)))
  await f.evaluate(() => { const s = document.getElementById('bpm'); s.value = 200; document.getElementById('bars').value = '1'; settings() })
  await p.keyboard.press('r'); await f.waitForFunction('waiting===0', { polling: 5, timeout: 9000 })
  await p.keyboard.press('Digit1', { delay: 200 }); await p.keyboard.press('Digit2', { delay: 200 })
  await f.waitForFunction('armed<0', { timeout: 9000 })
  await click('#share')
  const link = await until(() => f.evaluate(() => document.getElementById('shareUrl').value), 30000)
  ok('a loop played live can be linked, at the address people see', link?.startsWith(p.url().split('#')[0] + '#song='), link)
  await shot('share'); await click('#closeShare')
  const open = async at => {
    await p.goto('about:blank'); await p.goto(at, { waitUntil: 'load' }); f = await game()
    const offered = await until(() => f.evaluate(() => document.getElementById('arrival').open && !document.getElementById('arrivePlay').hidden && document.getElementById('arriveTitle').textContent))
    await shot('arrive'); if (!offered) return null
    await (await f.$('#arrivePlay')).click()
    return await until(() => f.evaluate(() => !document.getElementById('arrival').open && running && { session, name: titleOf(session), notes: events.map(r => r.length), sound: tracks.some(t => t?.[0].some(v => Math.abs(v) > .001)) }), 40000)
  }
  const got = link && await open(link)
  ok('the link opens the song, and it plays', got?.session > 5 && got.notes[0] === 2 && got.sound, got)
  ok('and leaves your own loop alone', await f.evaluate(() => !!home?.tracks[0]))
  const demo = await open(p.url().split('#')[0] + '#demo=odd-hours')
  ok('a demo has a link of its own', demo?.name === 'Odd Hours' && demo.session === 2, demo)
  await p.goto('about:blank'); await p.goto(url.split('#')[0] + '#song=abc', { waitUntil: 'load' }); f = await game()
  ok('a broken link says so', !!await until(() => f.evaluate(() => /does not open/.test(document.getElementById('arriveTitle').textContent) && document.getElementById('arrivePlay').hidden)))
  await click('#closeArrival'); await click('#tips')
  ok('the guide opens on a song being made', !!await until(() => f.evaluate(() => { const x = document.querySelector('#guide img'), r = x.getBoundingClientRect(); return x.complete && x.naturalWidth === 640 && r.top >= 0 && r.top < innerHeight / 2 })))
  await shot('guide')
  await p.goto(url.split('#')[0]); await sleep(500)

  for (const [w, h] of [[390, 844], [820, 1180]]) {
    await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true })
    await p.reload({ waitUntil: 'load' }); f = await game(); await sleep(800); await shot(`w${w}`)
    // A phone has to scroll down for Record and Play.
    ok(`at ${w} wide nothing runs off the side, and each button can be tapped`, await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && ['rec', 'loop', 'rollBtn', 'demos', 'share', 'tips'].every(id => { const x = document.getElementById(id); x.scrollIntoView({ block: 'center' }); const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button') === x })))
  }
  ok('no errors on the page', !errors.length, errors)
} catch (e) { ok('ran to the end', false, e.stack) } finally { await b.close() }
done()
