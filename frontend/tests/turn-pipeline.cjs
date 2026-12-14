// Exercise the real route with deterministic adapters and no paid calls.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
const Module = require('node:module')
const path = require('node:path')
const session = {
  id: 's',
  title: 'Tag',
  user_id: 'u',
  mode: 'tag',
  status: 'active',
  world_state: {},
  media: ['music'],
  turn_count: 0,
  updated_at: 'now',
}
const rows = []
let calls = 0,
  lookups = 0,
  billed = 0
const offering = (id) => ({
  id,
  medium: 'music',
  title: id,
  attribution: 'artist',
  framing: 'intro',
  perceptible: {},
  meta: {},
})
const db = {
  from(name) {
    const chain = {
      eq() {
        return chain
      },
      select() {
        return chain
      },
      order() {
        return chain
      },
      limit() {
        return { data: rows }
      },
      maybeSingle() {
        return { data: session }
      },
    }
    return chain
  },
  async rpc(name, args) {
    assert.equal(name, 'commit_listen_turn')
    if (!args.proposed) return { data: null }
    const turn = { id: String(rows.length), ...args.proposed }
    rows.push(turn)
    return { data: { ...args.extras, turn, session: { ...session, ...args.patch, turn_count: rows.length } } }
  },
}
const mocks = {
  '@supabase/supabase-js': { createClient: () => db },
  '@/lib/apiQuota': { getUserFromToken: async (h) => (h ? 'u' : null), checkQuota: async () => null },
  '@/lib/apiCost': {
    providerUsage: () => ({ input: 1, output: 1, cacheRead: 0, cacheWrite: 0, reasoning: 0 }),
    logProviderCall: () => billed++,
  },
  '@/lib/offerings': {
    lookupOffering: async () => offering('first'),
    resolveReply: async () => (++lookups === 1 ? null : offering('second')),
  },
}
const original = Module._load
Module._load = function (name, ...rest) {
  if (Object.hasOwn(mocks, name)) return mocks[name]
  return original.call(this, name.startsWith('@/') ? path.resolve(name.slice(2)) : name, ...rest)
}
require.extensions['.ts'] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, 'utf8'), {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    }).outputText,
    f,
  )
delete process.env.OPENROUTER_API_KEY
process.env.OPENAI_API_KEY = 'offline'
global.fetch = async () => {
  calls++
  return Response.json({
    choices: [
      {
        message: {
          content:
            calls === 1
              ? 'broken'
              : JSON.stringify({
                  reading: 'one',
                  reply: { medium: 'music', query: 'a track', framing: 'intro' },
                  facts: [],
                }),
        },
      },
    ],
  })
}
const { POST } = require('../app/api/correlate/turn/route')
const { requestKeys } = require('../lib/correlate/requestKey')
const { buildGraph, pathTo, worldAlong } = require('../lib/correlate/graph')
const { auditSession } = require('../lib/correlate/recovery')
const { turnWriter } = require('../lib/correlate/commit')
const { markdown, snapshot, fresh } = require('../lib/notebook')
const req = (body, auth = true) =>
  new Request('http://localhost/api/correlate/turn', {
    method: 'POST',
    headers: auth ? { authorization: 'stub' } : {},
    body: JSON.stringify(body),
  })
async function run() {
  const keys = requestKeys(),
    a = keys.start('a')
  assert.equal(keys.start('a').key, a.key)
  a.finish()
  assert.notEqual(keys.start('a').key, a.key)
  assert.equal((await POST(req({}, false))).status, 401)
  assert.equal((await POST(req({}))).status, 400)
  assert.equal((await POST(req({ sessionId: 's', selfReply: true }))).ok, false)
  assert.equal(calls, 0)
  const result = await POST(req({ sessionId: 's', medium: 'music', offeringId: 'first' }))
  const data = await result.json()
  assert.equal(result.status, 200, JSON.stringify(data))
  assert.equal(data.replySource, 'retry')
  assert.equal(data.turn.reply_offering.id, 'second')
  assert.equal(billed, 3)
  assert.equal(data.timings.interpreterCalls, 3)
  const note = { ...fresh('Test'), exchange: snapshot(data.turn) }
  assert(markdown(note, 'http://localhost').includes('AI interpretation'))
  const replay = req({})
  replay.headers.set('Idempotency-Key', crypto.randomUUID())
  const cached = await turnWriter({ rpc: async () => ({ data }) }, replay, 'u', 's', {})
  assert.deepEqual(await cached.json(), data)
  assert.equal(billed, 3)
  for (let seed = 1; seed <= 80; seed++) {
    const turns = Array.from({ length: 60 }, (_, i) => ({
      id: String(i),
      session_id: 's',
      turn_index: i,
      legal: true,
      mode: 'tag',
      parent_turn_id: i ? String((i * 97 + seed * 71) % i) : null,
      world_delta: { last: i },
      facts: [String(i)],
    }))
    const graph = buildGraph([...turns].reverse())
    const path = pathTo(graph, '59')
    const expected = []
    for (let t = turns[59]; t; t = turns[Number(t.parent_turn_id ?? -1)]) expected.unshift(t.id)
    assert.deepEqual(
      path.map((t) => t.id),
      expected,
    )
    assert.deepEqual(worldAlong({}, path).facts, expected)
    const { patch } = auditSession(session, turns)
    assert.equal(patch.turn_count, 60)
    assert.deepEqual(patch.world_state.facts, expected)
  }
  console.log('Offline turn pipeline, retry, recovery and 80 generated histories passed')
}
run()
