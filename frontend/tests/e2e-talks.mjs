#!/usr/bin/env node
/**
 * The librarian, tutor and buddy in the home page's drawer, in a real browser.
 *
 * Asks the librarian and the maths tutor one thing each (a few cents at most),
 * and finds both again under past chats. Keeps what it said in the test account.
 *
 * Run: node tests/e2e-talks.mjs      (from frontend/, needs the network)
 * SHOTS=<folder> saves a picture of each step.
 */
import { BASE, device, done, ok, read, sleep, until } from './e2e-lib.mjs'

const shots = process.env.SHOTS
console.log(BASE, await (await fetch(BASE + '/api/version')).text())
const { b, p } = await device()
const shot = async n => { if (shots) await p.screenshot({ path: `${shots}/${n}.png` }) }
const text = () => p.evaluate(() => document.body.innerText)
/** Presses the last visible button that says this: the drawer comes after the page. */
const press = async (label, exact = true) => {
  const all = []
  for (const x of await p.$$('button')) {
    const hit = await x.evaluate((e, l, ex) => {
      const t = e.innerText.trim()
      return e.getClientRects().length > 0 && (ex ? t === l : t.includes(l))
    }, label, exact)
    if (hit) all.push(x)
  }
  if (!all.length) return false
  await all.at(-1).click()
  await sleep(1200)
  return true
}
const home = async () => {
  await p.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 60000 })
  await until(async () => /Librarian|Menu/.test(await text()))
  await sleep(2500)
}
const mark = `check ${Date.now()}`

try {
  await home()
  const top = await p.$$eval('button.tap', all => all.filter(x => x.offsetParent).map(x => ({ t: x.innerText.trim(), r: x.getBoundingClientRect().right, w: innerWidth })))
  ok('the header has all three', ['Librarian', 'Tutor', 'Buddy'].every(n => top.some(t => t.t === n && t.r <= t.w)), top)
  await shot('header')

  await press('Librarian')
  ok('the librarian opens on chat', /Chat with your library/.test(await text()))
  await p.type('input[placeholder^="Ask about your library"]', `Answer with one word only: ready. (${mark})`)
  await p.keyboard.press('Enter')
  const inLibrary = () => read('conversations?book_id=is.null&conversation_type=eq.chat&select=title&order=updated_at.desc&limit=3')
  ok('the librarian’s chat is kept', !!await until(async () => (await inLibrary()).some(c => c.title.includes(mark)), 90000))
  await press('Past chats'); await sleep(1500)
  ok('and listed', (await text()).includes(mark))
  await press(mark, false); await sleep(1500); await shot('librarian-past')
  ok('it can be carried on', await press('Carry on with this') && (await text()).includes(mark) && /Start a new chat/.test(await text()))

  await press('Tutor'); await sleep(2000); await shot('tutor')
  ok('the tutor has its tabs', /Problems/.test(await text()) && /Quiz/.test(await text()) && /Do some maths/.test(await text()))
  await press('Problems'); await press('Quiz')
  ok('its other tabs open', !/Application error/.test(await text()))

  await press('Buddy')
  ok('the buddy asks something, or says why not', !!await until(async () => /Your buddy/.test(await text()) && !/Thinking of something/.test(await text()), 90000), (await text()).slice(-300))
  await shot('buddy')
  await press('Past chats'); await sleep(1500); await shot('buddy-past')
  await press('Notebook'); await sleep(1500); await shot('notebook')
  ok('the notebook opens', /Your buddy’s notebook/.test(await text()))

  await p.goto(BASE + '/learn?tab=tutor', { waitUntil: 'networkidle2', timeout: 60000 })
  const box = await until(async () => p.$('textarea'), 40000)
  ok('the maths tutor asks', !!box)
  await sleep(4000)
  await box.click()
  await box.type(`I am not sure where to start, ${mark}`)
  await p.keyboard.down('Control'); await p.keyboard.press('Enter'); await p.keyboard.up('Control')
  const said = () => read(`chat_messages?content=ilike.*${encodeURIComponent(mark)}*&role=eq.user&select=conversation:conversations(conversation_type,title)&order=id.desc&limit=5`)
  const kept = (await until(async () => (await said()).find(m => m.conversation.conversation_type === 'discussion'), 60000))?.conversation
  ok('what was said to the maths tutor is kept', !!kept)
  await home(); await press('Tutor'); await sleep(2500)
  ok('and listed under the tutor', !!kept && (await text()).includes(kept.title))
  await press(kept?.title ?? '?', false); await sleep(2000); await shot('tutor-talk')
  ok('and reads back in full', (await text()).includes(mark))

  for (const width of [640, 768, 1024]) {
    await p.setViewport({ width, height: 900 }); await home()
    ok(`at ${width} wide nothing in the header runs off the side`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('button.tap')].filter(x => x.offsetParent).every(x => x.getBoundingClientRect().right <= innerWidth && x.getBoundingClientRect().left >= 0)))
    await shot(`header-${width}`)
  }
  await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true })
  await home()
  await (await p.$('button[aria-label="Menu"]')).click(); await sleep(500); await shot('phone-menu')
  await press('Buddy'); await sleep(3000); await shot('phone-buddy')
  const reach = await p.evaluate(() => [...document.querySelectorAll('[aria-label="Who to talk to"] button, button[aria-label="Close"]')].filter(x => x.getClientRects().length).map(x => {
    const r = x.getBoundingClientRect()
    return [x.innerText || 'Close', r.left >= 0 && r.right <= innerWidth && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button') === x]
  }))
  ok('on a phone every one of them can be pressed', reach.length === 4 && reach.every(w => w[1]), reach)
} catch (e) { ok('ran to the end', false, e.stack) } finally { await b.close() }
done()
