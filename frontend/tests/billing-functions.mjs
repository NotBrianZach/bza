#!/usr/bin/env node
/**
 * The Stripe edge functions, run for real against a stand-in Stripe and database.
 *
 * The stand-in database refuses columns that do not exist, because that is the
 * fault these functions had: they read `profiles.stripe_customer_id` after it
 * moved, ignored the error, and told paying readers they had no billing account.
 *
 * Run: node tests/billing-functions.mjs      (from frontend/)
 */
import { readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'

const ts = createRequire(import.meta.url)('typescript')
let failures = 0
const check = (what, ok, saw) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : ` — saw ${JSON.stringify(saw)}`}`); if (!ok) failures++ }

const COLUMNS = {
  profiles: ['id', 'email', 'tier', 'storage_limit_bytes', 'prefs'],
  billing_customers: ['user_id', 'stripe_customer_id', 'payment_method_id', 'billing_email'],
  invoices: ['user_id', 'stripe_invoice_id', 'period_start', 'period_end', 'total_charged_cost', 'status', 'paid_at'],
}
let tables, stripeState, signedIn, failWrites, handler
const fail = message => ({ data: null, error: { message } })

const db = {
  auth: { getUser: async () => ({ data: { user: signedIn }, error: signedIn ? null : { message: 'no' } }) },
  from(table) {
    const cols = COLUMNS[table]
    const q = { where: [], op: 'select' }
    const run = () => {
      const named = [...(q.select ?? []), ...q.where.map(([c]) => c), ...Object.keys(q.values ?? {})]
      const bad = named.find(c => !cols.includes(c))
      if (bad) return fail(`column ${table}.${bad} does not exist`)
      if (q.op !== 'select' && failWrites) return fail('database is down')
      const hit = r => q.where.every(([c, v]) => r[c] === v)
      if (q.op === 'upsert') {
        const key = q.on ?? 'id'
        const row = tables[table].find(r => r[key] === q.values[key])
        const clash = table === 'billing_customers' && tables[table].find(r => r !== row && r.stripe_customer_id === q.values.stripe_customer_id)
        if (clash) return fail('duplicate key value')
        if (table === 'invoices' && !(q.values.period_end > q.values.period_start)) return fail('violates check constraint "valid_period"')
        if (row) Object.assign(row, q.values); else tables[table].push({ ...q.values })
        return { data: null, error: null }
      }
      const rows = tables[table].filter(hit)
      if (q.op === 'update') { rows.forEach(r => Object.assign(r, q.values)); return { data: rows, error: null } }
      return { data: rows[0] ?? null, error: null }
    }
    const chain = {
      select: s => { q.select = s.split(',').map(x => x.trim()); return chain },
      update: v => { q.op = 'update'; q.values = v; return chain },
      upsert: (v, o) => { q.op = 'upsert'; q.values = v; q.on = o?.onConflict; return chain },
      eq: (c, v) => { q.where.push([c, v]); return chain },
      maybeSingle: async () => run(), single: async () => run(),
      then: (ok, no) => Promise.resolve(run()).then(ok, no),
    }
    return chain
  },
}

const made = []
class Stripe {
  static createFetchHttpClient() {} static createSubtleCryptoProvider() {}
  customers = {
    retrieve: async id => stripeState.customers.find(c => c.id === id) ?? Promise.reject(Object.assign(new Error('gone'), { code: 'resource_missing' })),
    search: async ({ query }) => ({ data: stripeState.customers.filter(c => !c.deleted && query.includes(`'${c.metadata?.supabase_user_id}'`)) }),
    list: async ({ email }) => ({ data: stripeState.customers.filter(c => !c.deleted && c.email === email) }),
    create: async c => { const n = { id: 'cus_new', created: 9, ...c }; stripeState.customers.push(n); return n },
  }
  subscriptions = { list: async ({ customer }) => ({ data: stripeState.subs.filter(s => s.customer === customer) }) }
  checkout = { sessions: { create: async p => { made.push(p); return { url: 'https://checkout.test/' + p.customer } } } }
  billingPortal = { sessions: { create: async p => ({ url: 'https://portal.test/' + p.customer }) } }
  webhooks = { constructEventAsync: async (body, sig) => { if (sig !== 'good') throw new Error('bad signature'); return JSON.parse(body) } }
}
const env = { STRIPE_PRO_PRICE_ID: 'price_pro', STRIPE_STORAGE_PRICE_ID: 'price_gb', STRIPE_WEBHOOK_SECRET: 'x', SITE_URL: 'https://site.test' }
globalThis.Deno = { env: { get: k => env[k] } }

const cache = new Map()
function load(rel) {
  if (cache.has(rel)) return cache.get(rel)
  const src = readFileSync(new URL(`../../supabase/functions/${rel}`, import.meta.url), 'utf8')
  const js = ts.transpileModule(src, { compilerOptions: { module: 'commonjs', target: 'es2022', esModuleInterop: true } }).outputText
  const m = { exports: {} }
  new Function('module', 'exports', 'require', js)(m, m.exports, id => {
    if (id.includes('_shared/')) return load('_shared/' + id.split('_shared/')[1])
    if (id.startsWith('./')) return load('_shared/' + id.slice(2))
    if (id.includes('http/server')) return { serve: h => { handler = h } }
    if (id.includes('supabase-js')) return { createClient: (_u, _k, o) => { if (o?.db?.schema !== 'bza_public') throw new Error('wrong schema'); return db } }
    if (id.includes('stripe@')) return { __esModule: true, default: Stripe }
    throw new Error('unexpected import ' + id)
  })
  cache.set(rel, m.exports)
  return m.exports
}
const fns = {}
for (const f of ['stripe-webhook', 'stripe-checkout', 'stripe-portal', 'sync-subscription', 'buy-storage']) { load(f + '/index.ts'); fns[f] = handler }

const call = async (f, body = {}, headers = { Authorization: 'Bearer t' }) => {
  const res = await fns[f](new Request('https://x.test', { method: 'POST', headers, body: JSON.stringify(body) }))
  const text = await res.text()
  let json; try { json = JSON.parse(text) } catch { json = text }
  return { status: res.status, json }
}
const event = (type, object, sig = 'good') => call('stripe-webhook', { id: 'evt', type, data: { object } }, { 'Stripe-Signature': sig })
const sub = (customer, price = 'price_pro', status = 'active', quantity = 1) => ({ customer, status, items: { data: [{ price: { id: price }, quantity }] } })
const ME = { id: 'me', email: 'Me@x.test', email_confirmed_at: '2026-01-01' }
const reset = () => {
  tables = { profiles: [{ id: 'me', tier: 'free', storage_limit_bytes: 0 }], billing_customers: [], invoices: [] }
  stripeState = { customers: [], subs: [] }; signedIn = ME; failWrites = false; made.length = 0
}
const tier = () => tables.profiles[0].tier
const quiet = console.error; console.error = () => {}; const log = console.log; const say = log;
const hush = async f => { console.log = () => {}; try { return await f() } finally { console.log = say } }
const T = async (what, f) => { reset(); let r; try { r = await hush(f) } catch (e) { r = [false, e.message] } check(what, r[0], r[1]) }

/* ── Buying ─────────────────────────────────────────────────────────────── */
await T('checkout makes a customer, remembers whose it is, and returns a link', async () => {
  const r = await call('stripe-checkout')
  return [r.json.url === 'https://checkout.test/cus_new' && tables.billing_customers[0]?.user_id === 'me' && made[0].client_reference_id === 'me', r]
})
await T('a guest is asked to sign in rather than sold a plan they would lose', async () => {
  signedIn = { id: 'me' }
  const r = await call('stripe-checkout')
  return [r.status === 400 && /sign in/.test(r.json.error) && !made.length && !stripeState.customers.length, r]
})
await T('somebody already paying is not sold a second plan, and is put right', async () => {
  stripeState = { customers: [{ id: 'c1', created: 1, metadata: { supabase_user_id: 'me' } }], subs: [sub('c1')] }
  const r = await call('stripe-checkout')
  return [r.status === 400 && !made.length && tier() === 'pro', { r, tier: tier() }]
})

/* ── Stripe telling us ──────────────────────────────────────────────────── */
await T('a paid subscription makes the reader Pro', async () => {
  tables.billing_customers.push({ user_id: 'me', stripe_customer_id: 'c1' }); stripeState.subs.push(sub('c1'), sub('c1', 'price_gb', 'active', 2))
  const r = await event('customer.subscription.updated', sub('c1'))
  return [r.status === 200 && tier() === 'pro' && tables.profiles[0].storage_limit_bytes === 3 * 2 ** 31, tables.profiles]
})
await T('even when the event arrives before we have linked the customer', async () => {
  stripeState = { customers: [{ id: 'c1', created: 1, metadata: { supabase_user_id: 'me' } }], subs: [sub('c1')] }
  await event('customer.subscription.updated', sub('c1'))
  return [tier() === 'pro' && tables.billing_customers.length === 1, tables]
})
await T('cancelling takes Pro away', async () => {
  tables.profiles[0].tier = 'pro'; tables.billing_customers.push({ user_id: 'me', stripe_customer_id: 'c1' })
  await event('customer.subscription.deleted', sub('c1', 'price_pro', 'canceled'))
  return [tier() === 'free', tier()]
})
await T('a subscription not yet paid for changes nothing', async () => {
  tables.billing_customers.push({ user_id: 'me', stripe_customer_id: 'c1' })
  await event('customer.subscription.created', sub('c1', 'price_pro', 'incomplete'))
  return [tier() === 'free', tier()]
})
await T('a hand-granted enterprise account is left alone', async () => {
  tables.profiles[0].tier = 'enterprise'; tables.billing_customers.push({ user_id: 'me', stripe_customer_id: 'c1' })
  await event('customer.subscription.deleted', sub('c1', 'price_pro', 'canceled'))
  return [tier() === 'enterprise', tier()]
})
await T('a failed write answers 500, so Stripe tries again', async () => {
  tables.billing_customers.push({ user_id: 'me', stripe_customer_id: 'c1' }); stripeState.subs.push(sub('c1')); failWrites = true
  const r = await event('customer.subscription.updated', sub('c1'))
  return [r.status === 500, r]
})
await T('a forged event is refused and changes nothing', async () => {
  stripeState = { customers: [{ id: 'c1', created: 1, metadata: { supabase_user_id: 'me' } }], subs: [sub('c1')] }
  const r = await event('customer.subscription.updated', sub('c1'), 'forged')
  return [r.status === 400 && tier() === 'free', r]
})
await T('a customer from some other business is ignored, not an error', async () => {
  stripeState.customers.push({ id: 'c9', created: 1, metadata: {} })
  const r = await event('customer.subscription.updated', sub('c9'))
  return [r.status === 200 && !tables.billing_customers.length, r]
})
await T('a first invoice, which starts and ends at once, is recorded', async () => {
  tables.billing_customers.push({ user_id: 'me', stripe_customer_id: 'c1' })
  const r = await event('invoice.paid', { id: 'in_1', customer: 'c1', amount_paid: 655, period_start: 100, period_end: 100, lines: { data: [{ period: { start: 100, end: 2700000 } }] } })
  return [r.status === 200 && tables.invoices[0]?.total_charged_cost === 6.55, { r, i: tables.invoices }]
})

/* ── Managing it ────────────────────────────────────────────────────────── */
await T('the portal opens for the reader’s own customer', async () => {
  tables.billing_customers.push({ user_id: 'me', stripe_customer_id: 'c1' }); stripeState.customers.push({ id: 'c1', created: 1, email: 'me@x.test', metadata: {} })
  const r = await call('stripe-portal')
  return [r.json.url === 'https://portal.test/c1', r]
})
await T('writing somebody else’s customer id into your row does not open theirs', async () => {
  tables.billing_customers.push({ user_id: 'me', stripe_customer_id: 'theirs' }); stripeState.customers.push({ id: 'theirs', created: 1, email: 'them@x.test', metadata: { supabase_user_id: 'them' } })
  const r = await call('stripe-portal')
  return [r.status === 400 && !r.json.url, r]
})
await T('an unconfirmed address does not prove a customer is yours', async () => {
  signedIn = { ...ME, email: 'them@x.test', email_confirmed_at: null }; stripeState.customers.push({ id: 'theirs', created: 1, email: 'them@x.test', metadata: {} })
  const r = await call('stripe-portal')
  return [r.status === 400 && !r.json.url, r]
})
await T('a sync finds the paying customer when the stored one was deleted, and keeps Pro', async () => {
  tables.profiles[0].tier = 'pro'; tables.profiles[0].storage_limit_bytes = 2 ** 31
  tables.billing_customers.push({ user_id: 'me', stripe_customer_id: 'old' })
  stripeState = { customers: [{ id: 'old', deleted: true }, { id: 'c1', created: 1, email: 'Me@x.test', metadata: { supabase_user_id: 'guest' } }], subs: [sub('c1')] }
  const r = await call('sync-subscription')
  return [r.json.tier === 'pro' && tier() === 'pro' && tables.billing_customers[0].stripe_customer_id === 'c1', { r, tables }]
})
await T('storage can be bought by a Pro reader', async () => {
  tables.profiles[0].tier = 'pro'; stripeState.customers.push({ id: 'c1', created: 1, metadata: { supabase_user_id: 'me' } })
  const r = await call('buy-storage', { quantity: 2 })
  return [r.json.url === 'https://checkout.test/c1' && made[0].line_items[0].quantity === 2, r]
})

await T('every plan stops at its allowance, and Pro is not told to upgrade', async () => {
  const { overLimit } = load('_shared/quota.ts')
  const at = (tier, spent, most) => overLimit({ rpc: async () => ({ data: tier ? [{ tier, spend_this_month: spent, spend_limit: most }] : null }) }, 'me')
  const saw = [await at('anonymous', '2.0000', '2.0000'), await at('anonymous', 1.99, 2), await at('free', 5, 5), await at('free', 4, 5), await at('pro', 4.99, 5), await at(null), await at('pro', '5.0000', '5.0000')]
  return [/for guests/.test(saw[0]) && saw[1] === null && /allowance \(\$5\)/.test(saw[2]) && saw[3] === null && saw[4] === null && /could not check/.test(saw[5]) && /allowance \(\$5\)/.test(saw[6]) && !/upgrade/i.test(saw[2] + saw[6]), saw]
})
await T('every function that calls a model asks about the allowance first', async () => {
  const dir = new URL('../../supabase/functions/', import.meta.url)
  const paid = readdirSync(dir).filter(f => f !== '_shared').map(f => [f, readFileSync(new URL(`${f}/index.ts`, dir), 'utf8')])
    .filter(([, s]) => /api\.openai\.com|openrouter\.ai|api\.anthropic\.com|fal\.run/.test(s))
  const bad = paid.filter(([, s]) => {
    const body = s.slice(s.indexOf('serve(async')), asked = body.indexOf('await overLimit(')
    const first = body.search(/api\.openai\.com|openrouter\.ai|api\.anthropic\.com|fal\.run/)
    return asked < 0 || (first >= 0 && first < asked)
  }).map(([f]) => f)
  return [paid.length >= 17 && !bad.length, { count: paid.length, bad }]
})

await T('a call is priced even when its model is not on offer to readers, and never at nothing', async () => {
  const { priceOf, costOf } = load('_shared/spend.ts')
  const rows = [
    { model: 'gpt-4o-mini', active: false, input_cost_per_1m: '0.15', output_cost_per_1m: '0.60', markup_multiplier: '2.00' },
    { model: 'gpt-4o', active: false, input_cost_per_1m: '2.5', output_cost_per_1m: '10', markup_multiplier: '2.00' },
    { model: 'openai/only-there', active: true, input_cost_per_1m: '1', output_cost_per_1m: '1', markup_multiplier: '3.00' },
  ]
  const prices = data => ({ from: () => ({ select: () => ({ in: async (_c, names) => ({ data: data && data.filter(r => names.includes(r.model)) }) }) }) })
  const used = { prompt_tokens: 1e6, completion_tokens: 1e6 }
  const cost = async (m, u = used, d = rows) => +costOf(await priceOf(prices(d), m), u).toFixed(6)
  const saw = [await cost('gpt-4o-mini'), await cost('gpt-4o'), await cost('openai/gpt-4o-mini'), await cost('only-there'), await cost('new-model'), await cost('gpt-4o', used, null), await cost('x/y', { ...used, cost: 0.5 })]
  return [JSON.stringify(saw) === '[0.75,12.5,0.75,2,90,90,0.5]', saw]
})
await T('a streamed reply is counted, whoever sent it and however it is cut up', async () => {
  const { streamedUsage } = load('_shared/spend.ts')
  const stream = (text, size, breaks) => new ReadableStream({ start(c) {
    const b = new TextEncoder().encode(text); for (let i = 0; i < b.length; i += size) c.enqueue(b.slice(i, i + size)); if (breaks) c.error(new Error('gone')); else c.close()
  } })
  const lines = xs => xs.map(x => 'data: ' + (typeof x === 'string' ? x : JSON.stringify(x))).join('\n\n') + '\n\n'
  const openai = lines([{ choices: [{ delta: { content: 'héllo'.repeat(20) } }], usage: null }, { choices: [], usage: { prompt_tokens: 40, completion_tokens: 7 } }, '[DONE]'])
  const claude = lines([{ type: 'message_start', message: { usage: { input_tokens: 30, output_tokens: 1 } } }, { type: 'content_block_delta', delta: { text: 'hi' } }, { type: 'message_delta', usage: { output_tokens: 9 } }])
  const cut = lines([{ choices: [{ delta: { content: 'x'.repeat(400) } }] }])
  const saw = [await streamedUsage(stream(openai, 3), 8), await streamedUsage(stream(claude, 5), 8), await streamedUsage(stream(cut, 1e4), 800)]
  return [JSON.stringify(saw.map(u => [u.prompt_tokens, u.completion_tokens])) === '[[40,7],[30,9],[200,100]]', saw]
})
await T('every function that calls a model records what it spent, at a real price', async () => {
  const dir = new URL('../../supabase/functions/', import.meta.url)
  const paid = readdirSync(dir).filter(f => f !== '_shared').map(f => [f, readFileSync(new URL(`${f}/index.ts`, dir), 'utf8')])
    .filter(([, s]) => /api\.openai\.com\/v1\/chat|openrouter\.ai|api\.anthropic\.com/.test(s))
  // The database client returns errors rather than throwing them: it has no .catch, and calling it fails the request.
  const bad = paid.filter(([, s]) => !/from\('api_usage'\)\s*\.insert\(/.test(s) || !/costOf\(/.test(s) || /\}\)\.catch\(\(\) => \{\}\)/.test(s)).map(([f]) => f)
  return [paid.length >= 15 && !bad.length, { count: paid.length, bad }]
})

console.error = quiet
console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed')
process.exit(failures ? 1 : 0)
