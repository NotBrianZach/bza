#!/usr/bin/env node
/**
 * Stopping at the monthly AI limit, in a real browser and against the released
 * functions. The account's figures are faked in the page, so nobody's limit is
 * touched. Changes nothing and calls no model: every function request is empty.
 *
 * Run: node tests/e2e-billing.mjs      (from frontend/, needs the network)
 * SHOTS=<folder> saves a picture of each page.
 */
import { BASE, device, done, ok, setting, sleep } from './e2e-lib.mjs'
import { readFileSync } from 'node:fs'

const said = readFileSync(new URL('../lib/plans.ts', import.meta.url), 'utf8')
const amount = plan => Number(said.match(new RegExp(`${plan}: (\\d+)`))[1])

async function functions() {
  const url = setting('SUPABASE_URL')
  const apikey = setting('NEXT_PUBLIC_SUPABASE_ANON_KEY')
  const post = (path, token, body) => fetch(url + path, {
    method: 'POST', headers: { apikey, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })
  const login = await post('/auth/v1/token?grant_type=password', apikey, { email: setting('BZA_TEST_EMAIL'), password: setting('BZA_TEST_PASSWORD') })
  const token = (await login.json()).access_token
  // Each should refuse an empty request for what is missing, not fail to start.
  const names = ['ai-tutor', 'analyze-characters', 'analyze-structure', 'build-knowledge-graph', 'chat-with-book', 'cyoa', 'detect-concepts',
    'dive-in-prompt', 'generate-discussion', 'generate-flashcard', 'generate-image', 'generate-picturebook', 'generate-quiz', 'manga-ocr', 'suggest-character-merges']
  await Promise.all(names.map(async name => {
    const res = await post(`/functions/v1/${name}`, token, {})
    const body = (await res.text()).slice(0, 140)
    ok(`${name} starts (${res.status})`, res.status !== 429 && !/BOOT|not defined|not a function|WORKER/i.test(body), body)
  }))
}

async function billing(tier, spent, width) {
  const limit = amount(tier)
  const { b, p } = await device({ width, height: 900 })
  const row = { tier, books_used: 1, books_limit: 9, spend_this_month: spent, spend_limit: limit, storage_bytes_used: 0, storage_limit_bytes: 0 }
  await p.setRequestInterception(true)
  p.on('request', r => {
    if (r.method() === 'POST' && r.url().includes('/rpc/get_user_quota')) {
      return r.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify([row]) })
    }
    return r.continue()
  })
  const text = () => p.evaluate(() => document.body.innerText)
  const shot = name => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/${name}-${tier}-${spent}.png` })
  await p.goto(`${BASE}/billing`, { waitUntil: 'networkidle2' })
  await sleep(1500)
  const page = await text()
  const who = `${tier} at $${spent}`
  ok(`${who}: the notice is ${spent >= limit ? 'shown' : 'absent'}`, page.includes('allowance is used up') === (spent >= limit), page.slice(0, 700))
  ok(`${who}: use and limit are right`, page.includes(`$${spent.toFixed(2)} / $${limit.toFixed(2)} included`), page.slice(0, 900))
  ok(`${who}: nothing offers to charge more`, !/pay-as-you-go|over included|next invoice/i.test(page))
  await shot('bill')
  for (const x of await p.$$('button')) if ((await x.evaluate(e => e.innerText.trim())) === 'Pricing') await x.click()
  await sleep(800)
  const plans = await text()
  ok(`${who}: the plans list the real amounts`, ['free', 'pro'].every(t => plans.includes(`$${amount(t)} of AI included per month`)), plans.slice(0, 900))
  await shot('plans')
  await b.close()
}

console.log(BASE, await (await fetch(`${BASE}/api/version`)).text())
await Promise.all([functions(), billing('pro', 5.02, 1280), billing('pro', 0.81, 1280), billing('free', 5, 390)])
done()
