#!/usr/bin/env node
/**
 * A rewritten lesson as a learner meets it: a problem in words with no formula
 * beside it, the lesson with its table, and a wrong answer explained.
 * Leaves one wrong answer on the test account's practice record.
 *
 * Run: node tests/e2e-lessons.mjs      (from frontend/)
 */
import { BASE, device, done, ok, sleep, until } from './e2e-lib.mjs'

const { b, p } = await device()
const shot = async n => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/lessons-${n}.png` }) }
const press = text => p.evaluate(t => { const x = [...document.querySelectorAll('button')].find(e => e.textContent.trim().startsWith(t) && !e.disabled); x?.click(); return !!x }, text)
const sent = {}
p.on('response', async r => { if (r.url().includes('/api/learn/session')) { const s = await r.json().catch(() => null); if (s?.subject) sent[s.subject.id] = s.tasks } })
try {
  for (const subject of ['counting-and-arrangements', 'data-summaries']) {
    await p.goto(`${BASE}/learn?subject=${subject}`, { waitUntil: 'networkidle2', timeout: 60000 })
    const tasks = await until(async () => sent[subject])
    ok(`${subject}: there are problems`, tasks?.length > 0)
    ok('  sent without their set-up', tasks?.every(t => !t.given && !t.at && !t.variables.length && t.hint), tasks?.[0])
    await press('Practice'); await sleep(800)
    ok('  the first is on screen, with no formula', await until(() => p.evaluate(t => document.body.innerText.includes(t) && !document.body.innerText.includes('Variables:') && !!document.querySelector('input[placeholder^="A number"]'), tasks[0].prompt)))
    await shot(subject)
  }
  await press('I need a hint'); await sleep(300)
  ok('a hint gives the rule', await p.evaluate(t => document.body.innerText.includes(t), sent['data-summaries'][0].hint))
  await p.type('input[placeholder^="A number"]', '123456')
  await press('Submit')
  ok('a wrong answer is told the right one, and why', await until(() => p.evaluate(() => /the answer is .*, and yours is 123456/.test(document.body.innerText))))
  await shot('ruled')
  await press('Concepts'); await sleep(1500)
  const first = await until(() => p.evaluate(() => {
    const row = [...document.querySelectorAll('button')].find(e => /Describing data/.test(e.textContent)); if (!row) return null
    const li = row.closest('li'); if (!li.querySelector('ol')) { row.click(); return null }
    const open = li.querySelector('details[open] ol > li')
    return open && { size: parseFloat(getComputedStyle(open).fontSize), text: li.innerText }
  }))
  ok('a lesson opens on its first example, in text of 16px or more', first?.size >= 16, first?.size)
  ok('  with the search hint and pattern out of sight', first && !/search hint|membership pattern/i.test(first.text))
  await shot('opened')
  const opened = await until(() => p.evaluate(() => {
    const row = [...document.querySelectorAll('button')].find(e => /Describing data/.test(e.textContent)); if (!row) return false
    if (!document.querySelector('details table')) row.click()
    document.querySelectorAll('details').forEach(d => { d.open = true })
    return !!document.querySelector('details table') && /Watch out\./.test(document.body.innerText)
  }))
  ok('the lesson has its table and what to watch for', opened)
  await p.evaluate(() => document.querySelector('details table')?.scrollIntoView({ block: 'center' })); await shot('lesson')
  ok('and its pictures, each with words for a screen reader', await p.evaluate(() => { const all = [...document.querySelectorAll('details figure svg')]; return all.length >= 3 && all.every(s => s.getAttribute('aria-label') && s.getBoundingClientRect().height > 30) }))
  await p.evaluate(() => document.querySelector('details figure')?.scrollIntoView({ block: 'center' })); await shot('picture')
  await p.setViewport({ width: 390, height: 844 }); await sleep(600)
  ok('it fits a phone', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); await shot('lesson-390')
} catch (e) { ok('ran to the end', false, e.stack) } finally { await b.close() }
done()
