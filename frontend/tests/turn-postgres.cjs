// Run only against a disposable local cluster. No remote connection option.
const { Pool } = require('pg')
const { readFileSync } = require('node:fs')
const assert = require('node:assert/strict')
const id = () => crypto.randomUUID()
const db = new Pool({
  host: '127.0.0.1',
  port: 55432,
  database: 'postgres',
  user: require('node:os').userInfo().username,
  ssl: false,
})
const sql = (text) => db.query(text)
const read = (name) => readFileSync('../supabase/setup/' + name + '.sql', 'utf8')
async function run() {
  const base = read('00_baseline_bza_public')
  await sql(
    'create schema bza_public; create role anon; create role authenticated; create role service_role bypassrls',
  )
  for (const table of ['listen_sessions', 'listen_turns', 'api_usage']) {
    const start = base.indexOf('CREATE TABLE bza_public.' + table + ' (')
    await sql(base.slice(start, base.indexOf(';', start) + 1))
    await sql('alter table bza_public.' + table + ' add primary key(id)')
  }
  await sql(
    'alter table bza_public.listen_turns add unique(session_id,turn_index); alter table bza_public.listen_sessions add column turn_limit integer',
  )
  for (const file of [
    '76_listen_turn_mode',
    '77_prediction_is_a_fact',
    '79_station_turns',
    '85_commit_listen_turn',
    '86_usage_ref',
  ])
    await sql(read(file))
  const actor = id(),
    sid = id(),
    key = id()
  const charge = (key, user) =>
    db.query(
      `insert into bza_public.api_usage
  (id,user_id,api_provider,model,endpoint_type,base_cost,request_metadata)
  values ($1,$2,'mock','mock','mock',1,'{"ref":"same"}')`,
      [key, user],
    )
  const charges = await Promise.allSettled([charge(1, actor), charge(2, actor)])
  assert.equal(charges.filter((x) => x.status === 'fulfilled').length, 1)
  assert.equal(charges.find((x) => x.status === 'rejected').reason.code, '23505')
  await charge(3, id())
  const version = async () =>
    (await sql('select updated_at::text from bza_public.listen_sessions')).rows[0].updated_at
  await db.query(
    "insert into bza_public.listen_sessions(id,user_id,mode,title,turn_limit) values($1,$2,'tag','Test',3)",
    [sid, actor],
  )
  const initial = await version()
  const play = async (rid, expected, idx, move = 'player', hash = 'hash', user = actor, patch = {}) =>
    (
      await db.query('select bza_public.commit_listen_turn($1,$2,$3,$4,$5,$6,$7,$8) result', [
        sid,
        user,
        rid,
        hash,
        expected,
        idx === null ? null : { turn_index: idx, facts: [], move_by: move, legal: move !== 'player' },
        patch,
        { marker: true },
      ])
    ).rows[0].result
  assert.equal(await play(key, null, null), null)
  const pair = await Promise.all([play(key, initial, 0), play(key, initial, 0)])
  assert.equal(pair[0].turn.id, pair[1].turn.id)
  assert.equal(pair.filter((a) => a.replayed).length, 1)
  assert.equal((await play(key, null, null)).marker, true)
  assert.equal((await play(key, null, null, 'player', 'other')).status, 409)
  assert.equal((await play(key, null, null, 'player', 'hash', id())).status, 404)
  const v = await version()
  assert.equal((await play(id(), initial, 1)).status, 409)
  const race = await Promise.all(['partner', 'station'].map((m) => play(id(), v, 1, m)))
  assert.equal(race.filter((a) => a.status === 409).length, 1)
  await sql("alter table bza_public.listen_sessions add check(title <> 'fail')")
  await assert.rejects(play(id(), await version(), 2, 'station', 'hash', actor, { title: 'fail' }), {
    code: '23514',
  })
  assert.equal((await sql('select * from bza_public.listen_turns')).rowCount, 2)
  assert.equal((await play(id(), await version(), 2, 'station')).session.turn_count, 3)
  assert.equal((await play(id(), await version(), 3)).status, 409)
  console.log('Postgres turn races, replay, stale revision, ownership, rollback and limit passed')
}
run().finally(() => db.end())
