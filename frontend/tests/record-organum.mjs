#!/usr/bin/env node
/**
 * Not a test: records public/games/organum/play/compose.gif, the picture of a
 * song being made that Organum's guide and page show, by playing the real game.
 * Run it again when the game looks different. Needs ffmpeg and Chromium.
 *
 * Run: node tests/record-organum.mjs [folder to put compose.gif and compose.png in]
 */
import puppeteer from 'puppeteer-core'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'

const PLAY = new URL('../public/games/organum/play/', import.meta.url).pathname, OUT = process.argv[2] || PLAY
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
const server = createServer((q, r) => {
  const f = join(PLAY, new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html'))
  try { r.setHeader('content-type', types[extname(f)] ?? 'application/octet-stream'); r.end(readFileSync(f)) } catch { r.statusCode = 404; r.end() }
}).listen(0)
const dir = mkdtempSync(join(tmpdir(), 'organum-'))
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || `${process.env.HOME}/.nix-profile/bin/chromium`, headless: 'new', env: { ...process.env, LD_LIBRARY_PATH: '' }, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] })
const sleep = ms => new Promise(r => setTimeout(r, ms))
try {
  const p = await b.newPage()
  await p.setViewport({ width: 1120, height: 700 })
  await p.goto(`http://localhost:${server.address().port}/`)
  await p.addStyleTag({ content: `#cap{position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:99;display:flex;gap:12px;align-items:center;padding:12px 22px;border-radius:14px;background:#03080cf2;border:2px solid #f7d590;color:#fff;font:600 27px system-ui;white-space:nowrap;pointer-events:none}
    #cap kbd{font:700 27px system-ui;padding:3px 14px;border-radius:8px;background:#f7d590;color:#0d1821}#cap:empty{display:none}
    header{display:none!important}#mission,#hint{visibility:hidden}#info,#math,#keys{opacity:.55}#pads button{font-size:19px!important;padding:8px 14px!important}#padHint{font-size:16px}` })
  await p.evaluate(() => { document.body.append(Object.assign(document.createElement('div'), { id: 'cap' })); document.getElementById('free').click(); const s = document.getElementById('bpm'); s.value = 150 })
  const say = html => p.evaluate(h => { document.getElementById('cap').innerHTML = h }, html)
  const cdp = await p.createCDPSession(), frames = []
  let still
  cdp.on('Page.screencastFrame', async f => { frames.push([f.metadata.timestamp, f.data]); await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 3 })

  const drag = async (x0, y0, x1, y1, n = 14) => { await p.mouse.move(x0, y0); await p.mouse.down(); for (let k = 1; k <= n; k++) { await p.mouse.move(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n); await sleep(45) } await p.mouse.up() }
  const keep = async n => { await say(`<kbd>Shift</kbd> + <kbd>${n}</kbd> keeps it`); await sleep(500); await p.keyboard.down('Shift'); await p.keyboard.press(`Digit${n}`); await p.keyboard.up('Shift'); await sleep(900) }
  const play = async (keys, ms = 200) => { for (const k of keys) { await p.keyboard.press(`Digit${k}`, { delay: ms * .7 }); await sleep(ms * .3) } }

  await say('Drag to shape a sound'); await drag(430, 400, 640, 260); await sleep(300)
  await keep(1)
  await say('Change it'); await p.keyboard.press('v', { delay: 250 }); await drag(640, 260, 760, 330, 8)
  await keep(2)
  await p.keyboard.press('n', { delay: 250 }); await drag(760, 330, 560, 230, 8)
  await keep(3)
  await say('Play them: <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>'); await play('123', 330); still = Date.now() / 1000
  await say('<kbd>R</kbd> records a loop'); await sleep(300); await p.keyboard.press('r')
  await p.waitForFunction('cycle>=0&&running', { timeout: 15000 }).catch(() => {})
  await play('1232123212321', 200)
  await p.waitForFunction('armed<0', { timeout: 15000 }); await say('It loops'); await sleep(1300)
  await say('<kbd>P</kbd> then <kbd>4</kbd> picks another instrument'); await sleep(500)
  await p.keyboard.press('p'); await sleep(350); await p.keyboard.press('Digit4'); await sleep(900)
  await say('Add a part on top'); await drag(420, 420, 620, 300, 8); await p.keyboard.press('r')
  await sleep(500); await p.waitForFunction('armed<0||cycle<.1', { timeout: 15000 }).catch(() => {})
  for (const k of ['z', 'v', 'c', 'n']) await p.keyboard.press(k, { delay: 600 })
  await p.waitForFunction('armed<0', { timeout: 15000 }); await p.keyboard.press('y'); await say('A song'); await sleep(2600)
  await cdp.send('Page.stopScreencast')
  const made = await p.evaluate(() => ({ parts: total(), keys: Object.keys(library) }))
  if (made.parts !== 2 || made.keys.length !== 3) throw new Error('the song did not come out as planned: ' + JSON.stringify(made))

  const list = frames.map(([t, data], k) => { const f = join(dir, `${k}.jpg`); writeFileSync(f, Buffer.from(data, 'base64')); return `file '${f}'\nduration ${(((frames[k + 1]?.[0] ?? t + 1) - t)).toFixed(3)}` })
  writeFileSync(join(dir, 'list'), list.join('\n'))
  const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list'), ...a], { stdio: 'inherit', env: { ...process.env, LD_LIBRARY_PATH: '' } })
  ff('-vf', 'fps=8,scale=640:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=56:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', join(OUT, 'compose.gif'))
  ff('-ss', String(still - frames[0][0] - .3), '-frames:v', '1', '-vf', 'scale=640:-1', join(OUT, 'compose.png'))
  console.log(`${frames.length} frames, ${Math.round(frames.at(-1)[0] - frames[0][0])}s`)
} finally { await b.close(); server.close(); rmSync(dir, { recursive: true, force: true }) }
