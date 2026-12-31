#!/usr/bin/env node
/**
 * Whose book /api/convert converts, and in whose name.
 *
 * Until 2026-12-25 a caller with no token could name any user in the body. This
 * runs the real route against stubs and reads what it would send the worker.
 *
 * Run: node tests/convert-route.mjs        (from frontend/)
 */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const ts = require('typescript')
const source = readFileSync(new URL('../app/api/convert/route.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText

/* Row security, in miniature: alice can read book 1 and bob can read book 2. */
const READABLE = { 'Bearer alice-token': [1], 'Bearer bob-token': [2] }
let dbError = null
const createClient = (_url, _key, options) => {
  const mine = READABLE[options.global.headers.Authorization] ?? []
  let id
  const q = {
    from: () => q, select: () => q, eq: (_c, v) => { id = v; return q },
    maybeSingle: async () => ({ data: mine.includes(id) ? { id } : null, error: dbError }),
  }
  return q
}
let quota = null, used = null, counted = 0
const stubs = {
  'next/server': { NextResponse: { json: (body, init) => ({ body, status: init?.status ?? 200 }) } },
  '@supabase/supabase-js': { createClient },
  '@/lib/supabaseSchema': { serverData: { global: {} } },
  '@/lib/apiQuota': {
    getUserFromToken: async h => ({ 'Bearer alice-token': 'alice', 'Bearer bob-token': 'bob' })[h] ?? null,
    checkQuota: async () => quota,
    checkConvertQuota: async () => used,
  },
  '@/lib/apiCost': { logUnitCall: async (who, _kind, n, what) => { if (who === 'alice' && what.endpoint === 'convert') counted += n } },
}
process.env.WORKER_URL = 'https://worker.test'
process.env.WORKER_SECRET = 's'
let sent = []
globalThis.fetch = async (url, init) => { sent.push(JSON.parse(init.body)); return { ok: true, json: async () => ({ job_id: 'j' }) } }

const mod = { exports: {} }
new Function('require', 'module', 'exports', js)(id => {
  if (!(id in stubs)) throw new Error(`unstubbed import ${id}`)
  return stubs[id]
}, mod, mod.exports)

const call = async (token, body) => {
  sent = []
  const res = await mod.exports.POST({ headers: new Headers(token ? { authorization: token } : {}), json: async () => body })
  return { status: res.status, sent }
}

let pass = 0, fail = 0
const t = (name, ok, got) => { ok ? pass++ : fail++; console.log(`  ${ok ? '✓' : '✗'} ${name}${ok ? '' : ` — ${JSON.stringify(got)}`}`) }

const own = await call('Bearer alice-token', { book_id: 1, mode: 'audiobook' })
used = 'enough'
const spent = await call('Bearer alice-token', { book_id: 1 })
used = null
t('a conversion is counted, and past the month’s number none is started', counted === 1 && spent.status === 429 && !spent.sent.length, { counted, spent })
t('your own book is converted as you', own.status === 200 && own.sent[0]?.user_id === 'alice' && own.sent[0].mode === 'audiobook', own)
const forged = await call(null, { book_id: 2, userId: 'bob', user_id: 'bob' })
t('no token is refused, whoever the body names', forged.status === 401 && !forged.sent.length, forged)
const named = await call('Bearer alice-token', { book_id: 1, userId: 'bob', user_id: 'bob' })
t('a name in the body never reaches the worker', named.sent[0]?.user_id === 'alice' && !('userId' in named.sent[0]), named)
const theirs = await call('Bearer alice-token', { book_id: 2 })
t('a book you cannot read is not found', theirs.status === 404 && !theirs.sent.length, theirs)
dbError = { message: 'down' }
const broken = await call('Bearer alice-token', { book_id: 1 })
t('a failed lookup is not mistaken for permission', broken.status === 502 && !broken.sent.length, broken)
dbError = null
quota = 'over'
const over = await call('Bearer alice-token', { book_id: 1 })
t('the quota still applies', over.status === 429 && !over.sent.length, over)

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
