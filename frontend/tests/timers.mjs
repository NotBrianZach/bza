/**
 * The timer Worker (timers/index.js) starts all background work. Nobody sees
 * it run, so what it calls, how often, and how it fails are checked here.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { tick } from '../../timers/index.js'

const env = { SITE: 'https://site.test', LIBRARIAN_CRON_SECRET: 'lib', PLANS_CRON_SECRET: 'plans' }
let ok = 0
async function test(name, run) {
  const { fetch, console: c } = globalThis
  const saved = { log: c.log, error: c.error }
  const calls = []
  try {
    c.log = c.error = () => {}
    await run(answer => {
      globalThis.fetch = async (url, init) => {
        const path = String(url).replace(env.SITE, '')
        calls.push({ path, ...init })
        const a = answer(path, calls.length)
        return new Response(typeof a.body === 'string' ? a.body : JSON.stringify(a.body), { status: a.status ?? 200 })
      }
      return calls
    })
  } finally { globalThis.fetch = fetch; Object.assign(c, saved) }
  ok++; console.log(`  ok  ${name}`)
}
const count = (calls, path) => calls.filter(c => c.path === path).length
const idle = () => ({ body: { ran: 0 } })

await test('an idle minute asks each route, with its own secret', async use => {
  const calls = use(idle)
  await tick(env)
  assert.equal(count(calls, '/api/librarian/cron'), 1)
  assert.equal(count(calls, '/api/plans/cron'), 1)
  assert.equal(count(calls, '/api/knowledge/cron'), 3)
  for (const c of calls) {
    assert.equal(c.method, 'POST')
    const [h, s] = c.path.includes('librarian') ? ['x-librarian-cron', 'lib'] : ['x-plans-cron', 'plans']
    assert.equal(c.headers[h], s)
    const route = readFileSync(new URL(`../app${c.path}/route.ts`, import.meta.url), 'utf8')
    assert.ok(route.includes(`'${h}'`), `${c.path} does not read ${h}`)
  }
})

await test('chapters repeat until none are left', async use => {
  let left = 7
  const calls = use(p => ({ body: { ran: p.includes('knowledge') && left > 0 ? (left--, 1) : 0 } }))
  await tick(env)
  assert.equal(count(calls, '/api/knowledge/cron'), 10)
})

await test('an endless queue stays under 50 requests', async use => {
  const calls = use(() => ({ body: { ran: 1 } }))
  await tick(env)
  assert.ok(calls.length < 50, `${calls.length} requests`)
})

await test('no chapter is started after 45 seconds', async use => {
  let t = 0
  const calls = use(() => ({ body: { ran: 1 } }))
  await tick(env, () => (t += 10_000))
  assert.ok(count(calls, '/api/knowledge/cron') <= 6)
})

for (const [why, bad] of [['an error', { status: 500, body: 'no' }], ['a web page', { body: '<html>' }]]) {
  await test(`${why} from one route fails the run but not the others`, async use => {
    const calls = use(p => (p.includes('librarian') ? bad : idle()))
    await assert.rejects(tick(env), /1 of 5 jobs failed/)
    assert.equal(count(calls, '/api/plans/cron'), 1)
  })
}

await test('a missing secret fails the run', async use => {
  use(idle)
  await assert.rejects(tick({ ...env, LIBRARIAN_CRON_SECRET: '' }), /1 of 5/)
})

await test('it runs every minute', async () => {
  const cfg = readFileSync(new URL('../../timers/wrangler.jsonc', import.meta.url), 'utf8')
  assert.match(cfg, /"crons": \["\* \* \* \* \*"\]/)
})
console.log(`${ok} passed`)
