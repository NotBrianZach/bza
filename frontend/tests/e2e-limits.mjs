#!/usr/bin/env node
/**
 * On the running site: nobody spends without an account, what is free stays
 * free, and a visitor becomes a guest by asking. Makes one guest account and
 * one short AI reply.
 *
 * Run: node tests/e2e-limits.mjs      (from frontend/)
 */
import puppeteer from 'puppeteer-core'
import { BASE, done, ok, until } from './e2e-lib.mjs'

const say = [{ role: 'user', content: 'Say yes.' }]
const post = async (path, body) => {
  const r = await fetch(`${BASE}/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  return [r.status, await r.json().catch(() => ({}))]
}
console.log(BASE)
const problems = [{ id: 'a', title: 'A', text: '1+1' }, { id: 'b', title: 'B', text: '2+2' }]
const paid = {
  chat: { messages: say }, 'library-chat': { messages: say, books: [], concepts: [] }, tts: { text: 'yes' }, 'manga-parse': { imageBase64: 'eA==' },
  transform: { markdown: 'a', prompt: 'b' }, 'typst-ai': { prompt: 'a' }, 'score-book': { bookId: 1, content: 'a', bars: [{ id: 'a', label: 'a', prompt: 'a', enabled: true }] },
  'connect/suggest': { point: { lat: 1, lon: 1 }, places: [{ id: '1', name: 'a', kind: 'cafe', lat: 1, lon: 1 }] },
  'fetch-url': { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
}
const asked = await Promise.all([
  ...Object.entries(paid).map(async ([r, b]) => [r, (await post(r, b))[0]]),
  ...['extract', 'graph', 'narrative', 'check', 'step', 'hint'].map(async mode => [`problem-set-chat ${mode}`, (await post('problem-set-chat', { mode, problem: '1+1', scratchpad: '2', pageSource: 'Exercise 1. 1+1', problems }))[0]]),
])
ok(`${asked.length} ways to spend are all refused without an account`, asked.every(([, s]) => s === 401), asked.filter(([, s]) => s !== 401))
const [feed, page] = await Promise.all([post('fetch-url', { url: 'https://hnrss.org/frontpage' }), post('fetch-url', { url: 'https://en.wikipedia.org/wiki/Organum' })])
ok('a feed and an ordinary page still load without one', feed[1].type === 'rss' && page[1].type === 'wikipedia', [feed[0], feed[1].error, page[0], page[1].error])

const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || `${process.env.HOME}/.nix-profile/bin/chromium`, headless: 'new', env: { ...process.env, LD_LIBRARY_PATH: '' }, args: ['--no-sandbox', '--disable-dev-shm-usage'] })
try {
  const p = await b.newPage(), chats = []
  p.on('response', r => { if (r.url().endsWith('/api/chat')) chats.push(r.status()) })
  await p.setViewport({ width: 1280, height: 900 })
  await p.goto(`${BASE}/`, { waitUntil: 'networkidle2', timeout: 60000 })
  const guest = () => p.evaluate(() => /auth-token/.test(document.cookie))
  ok('opening the home page makes no account', !await guest())
  await p.goto(`${BASE}/upload`, { waitUntil: 'networkidle2', timeout: 60000 })
  await p.evaluate(() => [...document.querySelectorAll('button')].find(x => /chat/i.test(x.textContent))?.click())
  const box = await until(() => p.$('textarea'))
  await box.type('Answer with one word: yes'); await p.keyboard.press('Enter')
  ok('a visitor who writes to the AI becomes a guest and is answered', !!await until(async () => chats.includes(200) && await guest(), 40000), chats)
  ok('and only then', chats[0] === 401, chats)
} catch (e) { ok('ran to the end', false, e.stack) } finally { await b.close() }
done()
