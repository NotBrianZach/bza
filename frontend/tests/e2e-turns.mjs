#!/usr/bin/env node
/**
 * Plays real turns in two Connections games at once and times them. Costs about
 * a cent. Makes the games on the test account, and removes them after.
 *
 * Run: node tests/e2e-turns.mjs      (from frontend/)
 */
import { randomUUID } from 'node:crypto'
import { BASE, done, ok, read, setting } from './e2e-lib.mjs'

const url = setting('SUPABASE_URL'), apikey = setting('NEXT_PUBLIC_SUPABASE_ANON_KEY')
const auth = await (await fetch(`${url}/auth/v1/token?grant_type=password`, {
  method: 'POST', headers: { apikey, 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: setting('BZA_TEST_EMAIL'), password: setting('BZA_TEST_PASSWORD') }),
})).json()
const rest = async (method, path, body) => {
  const r = await fetch(`${url}/rest/v1/${path}`, { method, body: body && JSON.stringify(body), headers: {
    apikey, Authorization: `Bearer ${auth.access_token}`, 'Content-Type': 'application/json', 'Accept-Profile': 'bza_public', 'Content-Profile': 'bza_public' } })
  if (!r.ok) throw new Error(`${path}: ${r.status} ${await r.text()}`)
}
const games = [randomUUID(), randomUUID()], took = []
const moves = [
  [{ medium: 'music', offeringId: 'dz:75123189' }, { medium: 'movement', composed: { title: 'Slow circles', steps: ['Draw a slow circle with one arm.', 'Do the same with the other arm.', 'Let both hands fall.'], intent: 'shown' }, framing: 'It keeps going round and never quite arrives.' }, { medium: 'music', offeringId: 'dz:4315142' }],
  [{ medium: 'movement', composed: { title: 'Heel to toe', steps: ['Stand with one heel touching the other toe.', 'Walk ten steps like that.', 'Turn and walk back.'], intent: 'shown' }, framing: 'It keeps going round and never quite arrives.' }, { medium: 'music', offeringId: 'dz:3491690131' }, { medium: 'music', offeringId: 'dz:75123189' }],
]
try {
  await Promise.all(games.map((id, i) => rest('POST', 'listen_sessions', { id, user_id: auth.user.id, mode: 'commonality', title: `Speed check ${i + 1}`, status: 'active', turn_count: 0, media: ['music', 'movement', 'text', 'artwork', 'poem'] })))
  await Promise.all(games.map(async (sessionId, g) => {
    let parentTurnId = null
    for (const move of moves[g]) {
      const from = performance.now()
      const answer = await fetch(`${BASE}/api/connection/turn`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.access_token}` }, body: JSON.stringify({ sessionId, ...move, parentTurnId }) })
      const r = { status: answer.status, body: await answer.json().catch(() => null), s: (performance.now() - from) / 1000 }
      const turn = r.body?.turn, reply = turn?.reply_offering ?? turn?.reply
      if (r.status === 200) took.push(r.s)
      parentTurnId = turn?.id ?? parentTurnId
      ok(`game ${g + 1}, ${move.medium}: answered in ${r.s.toFixed(1)} s`, r.status === 200 && !!reply, r.body?.error ?? Object.keys(turn ?? {}))
      if (reply) console.log(`       ${reply.medium}: ${reply.title}${reply.attribution ? `, ${reply.attribution}` : ''}\n       ${(turn.narration ?? turn.reading ?? '').slice(0, 260)}`)
    }
  }))
  took.sort((a, c) => a - c)
  console.log(`  ${took.length} turns: middle ${took[took.length >> 1]?.toFixed(1)} s, longest ${took.at(-1)?.toFixed(1)} s`)
  ok('the middle turn is under 12 seconds', took[took.length >> 1] < 12)
} catch (e) { ok('ran to the end', false, e.stack) } finally {
  for (const id of games) {
    await rest('DELETE', `listen_turns?session_id=eq.${id}`).catch(() => {})
    await rest('DELETE', `listen_sessions?id=eq.${id}`).catch(e => ok('the game was removed', false, e.message))
  }
  ok('the games were removed', !(await read(`listen_sessions?select=id&id=in.(${games})`)).length)
}
done()
