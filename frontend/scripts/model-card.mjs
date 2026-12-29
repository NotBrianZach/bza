#!/usr/bin/env node
/**
 * What a model gets right, concept by concept, on the problems learners are set.
 *
 * It sees what a learner sees, answers in the same notation, and is marked by the
 * same verifier. Some problems ask for two things and mark one, so it is also told
 * which value is marked. Each problem is asked three times: one slip is not a weakness. An answer that cannot be read is sent back once, as the page does.
 * One that is still unreadable, or that the verifier will not rule on, is not counted.
 *
 * `transform_to_form` is left out: it needs the maths worker.
 *
 *   OPENROUTER_API_KEY=… node scripts/model-card.mjs <openrouter model> [--limit N] [--write]
 *
 * Every answer is kept in ~/.cache/bza-model-card, so a run that stops goes on
 * from there. --write puts the counts in lib/concepts/modelCards.ts. Costs money.
 */
import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const args = process.argv.slice(2)
const model = args[0]
const key = process.env.OPENROUTER_API_KEY
if (!model || model.startsWith('--') || !key) {
  console.error('usage: OPENROUTER_API_KEY=… node scripts/model-card.mjs <model> [--limit N] [--write]')
  process.exit(2)
}
const limit = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : Infinity
const AT_ONCE = 80
const ROUNDS = 3

const name = model.replace(/\W+/g, '-')
const CACHE = join(homedir(), '.cache/bza-model-card')
const out = join(CACHE, 'js', name)
mkdirSync(out, { recursive: true })
writeFileSync(join(out, 'tsconfig.json'), JSON.stringify({
  compilerOptions: {
    outDir: out, rootDir: join(ROOT, 'lib'), baseUrl: ROOT, paths: { '@/*': ['./*'] }, module: 'commonjs', target: 'es2020', lib: ['es2022', 'dom'],
    moduleResolution: 'node', skipLibCheck: true, strict: true, types: ['node'], typeRoots: [join(ROOT, 'node_modules/@types')],
  },
  files: ['tasks', 'atlas', 'verify', 'modelCards'].map(f => join(ROOT, 'lib/concepts', `${f}.ts`)),
}))
execFileSync(process.execPath, [join(ROOT, 'node_modules/typescript/bin/tsc'), '-p', out], { cwd: ROOT, stdio: 'inherit' })
const need = createRequire(import.meta.url)
const { TASKS } = need(join(out, 'concepts/tasks.js'))
const { MATHEMATICS } = need(join(out, 'concepts/atlas.js'))
const { conceptOfPoint } = need(join(out, 'concepts/registry.js'))
const { rule } = need(join(out, 'concepts/verify.js'))
const { MODEL_CARDS } = need(join(out, 'concepts/modelCards.js'))

const ASK = `Solve this problem. Work through it, then finish with one line:
ANSWER: <your answer>
Write the answer in plain text, not LaTeX, as you would type it: 3/4, 2*x^2 - 1, sqrt(2), log(8, 2), -5. Give an exact value and not a decimal approximation. No units, no words and no "x =".`
const shown = t => [
  t.prompt, t.given && `Given: ${t.given}`,
  t.at && Object.keys(t.at).length && `At: ${Object.entries(t.at).map(([k, v]) => `${k} = ${v}`).join(', ')}`,
  t.kind === 'evaluate' && t.given && `Show your working first. The ANSWER line is for the value of the given expression${t.at && Object.keys(t.at).length ? ' at those values' : ''}.`,
  t.form && `The answer must be in the form: ${t.form}`,
].filter(Boolean).join('\n')
const last = s => {
  const lines = s.split('\n').filter(l => /^\W*ANSWER\W/i.test(l))
  return (lines.pop() ?? '').replace(/^\W*ANSWER[\s:*]*/i, '').replace(/^[*`$\s]+|[*`$\s.]+$/g, '')
}

let cost = 0
async function chat(messages) {
  let why = ''
  for (let go = 0; go < 4; go++) {
    if (go) await new Promise(r => setTimeout(r, 1500 * 2 ** go))
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(60_000),
        body: JSON.stringify({ model, messages, max_tokens: 3000, usage: { include: true } }),
      })
      if (!res.ok) {
        why = `HTTP ${res.status}`
        if (res.status < 429 && res.status !== 408) break
        continue
      }
      const d = await res.json()
      cost += d.usage?.cost ?? 0
      if (d.choices?.[0]?.message?.content) return d.choices[0].message.content
      why = 'empty'
    } catch (e) { why = e.name }
  }
  throw new Error(why)
}

const file = join(CACHE, `${name}.jsonl`)
const lines = existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean) : []
const saved = new Map(lines.map(l => JSON.parse(l)).map(r => [`${r.task}\n${r.asked}\n${r.round ?? 0}`, r]))

const tasks = TASKS.filter(t => t.kind !== 'transform_to_form')
// A small run takes some of everything, and not only the first subject.
const step = Math.max(1, Math.floor(tasks.length / limit))
const chosen = tasks.filter((_, i) => i % step === 0).slice(0, limit)
const results = []
let failed = 0
async function one([t, round]) {
  const asked = shown(t)
  const had = saved.get(`${t.id}\n${asked}\n${round}`)
  if (had) { results.push(had); return }
  const messages = [{ role: 'user', content: `${ASK}\n\n${asked}` }]
  let r
  for (let go = 0; go < 2; go++) {
    const said = await chat(messages)
    const answer = last(said)
    const ruling = answer ? await rule(t, answer, { url: null, token: null, timeoutMs: 1000 }) : { status: 'unreadable', message: 'there is no ANSWER line' }
    r = {
      task: t.id, round, asked, answer, result: ruling.status === 'ruled' ? ruling.verdict.ruling : ruling.status,
      note: ruling.message, reference: t.reference, tries: go + 1,
    }
    if (ruling.status !== 'unreadable') break
    messages.push({ role: 'assistant', content: said }, { role: 'user', content: `That could not be read: ${ruling.message}. Give only the line "ANSWER: …", in plain text.` })
  }
  appendFileSync(file, JSON.stringify(r) + '\n')
  results.push(r)
}
const queue = Array.from({ length: ROUNDS }, (_, round) => chosen.map(t => [t, round])).flat()
const wanted = queue.length
await Promise.all(Array.from({ length: AT_ONCE }, async () => {
  for (let t; (t = queue.shift());) {
    await one(t).catch(e => { failed++; if (failed < 4) console.error(`${t[0].id}: ${e.message}`) })
  }
}))

// Two numbers on the line is a problem that asked for two things, not a wrong answer.
for (const r of results) if (r.result === 'incorrect' && /^-?[\d./]+\s+-?[\d./]+$/.test(r.answer)) r.result = 'two answers'
const tally = {}
for (const r of results) tally[r.result] = (tally[r.result] ?? 0) + 1
console.log(`${model}: ${results.length} of ${wanted} answered, ${failed} failed, $${cost.toFixed(3)}`, tally)
const byId = new Map(TASKS.map(t => [t.id, t]))
const concepts = {}
for (const r of results) {
  const c = conceptOfPoint(MATHEMATICS, byId.get(r.task).knowledgePointId)
  if (!c || !['correct', 'incorrect'].includes(r.result)) continue
  const [right, marked] = concepts[c.id] ?? [0, 0]
  concepts[c.id] = [right + (r.result === 'correct' ? 1 : 0), marked + 1]
}
for (const r of results.filter(r => r.result !== 'correct').slice(0, 14)) {
  console.log(`  ${r.result}  ${r.task}: ${r.answer || '(none)'}  [${r.reference}]${r.note ? ` ${r.note.slice(0, 90)}` : ''}`)
}

if (args.includes('--write')) {
  if (failed || results.length !== tasks.length * ROUNDS) {
    console.error('Not written: every problem has to be answered first. Run it again.')
    process.exit(1)
  }
  const sorted = Object.entries(concepts).sort(([a], [b]) => a.localeCompare(b))
  const all = { ...MODEL_CARDS, [model]: { measured: new Date().toISOString().slice(0, 10), concepts: Object.fromEntries(sorted) } }
  const path = join(ROOT, 'lib/concepts/modelCards.ts')
  const src = readFileSync(path, 'utf8')
  const head = src.slice(0, src.indexOf('export const MODEL_CARDS'))
  const card = ([m, c]) => `  '${m}': {\n    measured: '${c.measured}',\n    concepts: {\n${
    Object.entries(c.concepts).map(([id, [a, b]]) => `      '${id}': [${a}, ${b}],`).join('\n')}\n    },\n  },\n`
  writeFileSync(path, `${head}export const MODEL_CARDS: Record<string, ModelCard> = {\n${Object.entries(all).map(card).join('')}}\n`)
  console.log(`wrote ${sorted.length} concepts`)
}
