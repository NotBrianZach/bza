import assert from 'node:assert/strict'
import { fixtures, evaluate, fixtureJudge, report } from './recovery.ts'
import { dataset, assess, literal, informed } from './compression.ts'
import { edges, nodes, tasks, observe, bestRoute, posterior, rateDistortion } from './transfer.ts'
const results = []
for (let seed = 1; seed <= 20; seed++) {
  const rows = await evaluate(fixtures(), fixtureJudge, seed)
  assert.deepEqual(rows, await evaluate(fixtures(), fixtureJudge, seed))
  results.push(...rows.map((r) => ({ ...r, index: seed * 100 + r.index })))
}
for (const kind of ['structural', 'surface', 'weak', 'ambiguous']) {
  for (const withCue of [false, true]) {
    const r = report(results.filter((x) => x.kind === kind && x.withCue === withCue))
    console.log(
      kind,
      withCue,
      JSON.stringify(r, (_, n) => (typeof n === 'number' ? +n.toFixed(3) : n)),
    )
    if (!withCue || kind === 'weak') assert.equal(r.bitsOverUniform, 0)
    if (withCue && kind === 'structural') assert.equal(r.top1, 1)
  }
}
await assert.rejects(evaluate(fixtures(), async () => [1, 1, 1, 1]))
for (const decode of [literal, informed]) {
  const scores = await Promise.all(dataset.map((x) => assess(x, decode)))
  assert.equal(scores.length, 99)
  const keywords = scores.filter((x) => x.kind === 'keyword')
  assert.equal(keywords.filter((x) => x.raw === 2).length, decode === literal ? 0 : 10)
  assert(keywords.every((x) => x.verdict === 'inconclusive'))
  assert(scores.filter((x) => x.kind === 'misleading').every((x) => x.conflict))
  console.log(
    decode.name,
    'full raw keyword recoveries',
    keywords.filter((x) => x.raw === 2).length,
    'supported',
    scores.filter((x) => x.verdict === 'supported').length,
  )
}
assert.equal(nodes.length, 12)
for (const e of edges) for (const id of [e.from, e.to]) assert(nodes.some((n) => n.id === id))
const data = { assistance: 'none', at: '2026-12-14T00:00:00Z' }
for (let n = 2; n <= 100; n++) {
  const set = tasks(n)
  assert.equal(set.length, 20)
  for (const task of set) {
    assert.equal(observe(task, { ...data, answer: String(task.answer) }).verdict, 'correct')
    assert.equal(observe(task, { ...data, answer: '?' }).verdict, 'inconclusive')
    assert.equal(observe(task, { ...data, answer: String(task.answer + 1) }).verdict, 'incorrect')
  }
}
const sample = tasks(3).slice(10, 13)
const observations = sample.map((t, i) => observe(t, { ...data, answer: i === 2 ? '6' : '12' }))
assert.equal(posterior(observations), 0.6)
assert.equal(
  bestRoute(edges, 'derivative/equation', 'derivative/application', () => 0.5),
  0.5,
)
assert.deepEqual(
  rateDistortion([0, 1, 2, 3], (x) => x - (x % 2)),
  { bits: 1, mse: 0.5 },
)
console.log(
  '1980 generated tasks passed scorer checks. Example:',
  observations.map((e) => e.verdict),
)
