#!/usr/bin/env node
/**
 * Whose webhooks /api/webhooks/dispatch fires.
 *
 * The route signs with the webhook owner's secret, and until 2026-12-25 it took
 * the owner's id from the request body with no check. This runs the real route
 * against stubs and asks which user it looked up.
 *
 * Run: node tests/webhook-dispatch.mjs        (from frontend/)
 */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const ts = require('typescript')
const source = readFileSync(new URL('../app/api/webhooks/dispatch/route.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText

const lookedUp = []
const query = { select: () => query, eq: (k, v) => { if (k === 'user_id') lookedUp.push(v); return query },
  then: done => done({ data: [] }) }
const stubs = {
  'next/server': { NextResponse: { json: (body, init) => ({ body, status: init?.status ?? 200 }) } },
  '@supabase/supabase-js': { createClient: () => ({ from: () => query }) },
  '@/lib/supabaseSchema': { serverData: {} },
  '@/lib/apiQuota': { getUserFromToken: async h => (h === 'Bearer alice-token' ? 'alice' : null) },
}
const mod = { exports: {} }
new Function('require', 'module', 'exports', js)(id => {
  if (!(id in stubs)) throw new Error(`unstubbed import ${id}`)
  return stubs[id]
}, mod, mod.exports)

const call = async (token, body) => {
  lookedUp.length = 0
  const res = await mod.exports.POST({ headers: new Headers(token ? { authorization: token } : {}), json: async () => body })
  return { status: res.status, lookedUp: [...lookedUp] }
}

let pass = 0, fail = 0
const t = (name, ok, got) => { ok ? pass++ : fail++; console.log(`  ${ok ? '✓' : '✗'} ${name}${ok ? '' : ` — ${JSON.stringify(got)}`}`) }

const forged = await call(null, { userId: 'bob', event: 'book.deleted', payload: {} })
t('no token is refused, whoever the body names', forged.status === 401 && forged.lookedUp.length === 0, forged)
const bad = await call('Bearer nonsense', { userId: 'bob', event: 'book.deleted' })
t('a token that resolves to nobody is refused', bad.status === 401 && bad.lookedUp.length === 0, bad)
const cross = await call('Bearer alice-token', { userId: 'bob', event: 'book.deleted' })
t('a signed-in caller reaches only their own webhooks', cross.status === 200 && cross.lookedUp.join() === 'alice', cross)
const empty = await call('Bearer alice-token', {})
t('an event is required', empty.status === 400, empty)

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
