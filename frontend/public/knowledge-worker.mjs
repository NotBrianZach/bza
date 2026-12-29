#!/usr/bin/env node
/**
 * Reads the chapters you queue on aireadalong.com with a model on this computer.
 *
 *   node knowledge-worker.mjs
 *
 * It asks the site for questions about your book, puts them to your model, and
 * sends the answers back. It only calls out. Nothing it receives is run.
 *
 *   BZA_TOKEN        the key the site showed you. Asked for if not set.
 *   LOCAL_LLM_URL    any OpenAI-compatible server. Default: Ollama's,
 *                    http://127.0.0.1:11434/v1
 *   LOCAL_LLM_MODEL  default: the first model that server lists
 *   BZA_URL          default: https://aireadalong.com
 *
 * Needs Node 18 or later and a model that can hold about 16,000 tokens.
 */
import { createInterface } from 'node:readline/promises'

const SITE = (process.env.BZA_URL || 'https://aireadalong.com').replace(/\/$/, '')
const LLM = (process.env.LOCAL_LLM_URL || 'http://127.0.0.1:11434/v1').replace(/\/$/, '')
const IDLE = Number(process.env.BZA_IDLE_MS) || 15_000
const BEAT = 60_000
const pause = ms => new Promise(r => setTimeout(r, ms))
const say = text => console.log(`${new Date().toLocaleTimeString()}  ${text}`)

let token = process.env.BZA_TOKEN?.trim()
if (!token) {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  token = (await rl.question('Key from the site: ')).trim()
  rl.close()
}

/** The model to use, or null while there is nothing there to ask. */
async function localModel() {
  try {
    const res = await fetch(`${LLM}/models`, { signal: AbortSignal.timeout(5_000) })
    if (!res.ok) return null
    const names = ((await res.json()).data ?? []).map(m => m.id)
    return process.env.LOCAL_LLM_MODEL || names[0] || null
  } catch { return null }
}

async function site(body) {
  const res = await fetch(`${SITE}/api/knowledge/worker`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body), signal: AbortSignal.timeout(120_000),
  })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401) { console.error(data.error ?? 'That key was refused.'); process.exit(1) }
  if (!res.ok) throw new Error(data.error ?? `the site answered ${res.status}`)
  return data
}

/** Null if the model could not be reached. */
async function think(model, prompt, signal) {
  try {
    const res = await fetch(`${LLM}/chat/completions`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
      body: JSON.stringify({
        model, temperature: 0.2, max_tokens: 6_000, response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: prompt.system }, { role: 'user', content: prompt.user }],
      }),
    })
    if (!res.ok) return null
    return (await res.json()).choices?.[0]?.message?.content ?? ''
  } catch { return null }
}

async function chapter(model, job) {
  const held = { model, item: job.item, lease: job.lease }
  const stop = new AbortController()
  // A slow model is not a dead one. This says so, and hears if it was cancelled.
  const beat = setInterval(() => {
    site({ action: 'beat', ...held }).then(r => { if (!r.ours) stop.abort() }, () => {})
  }, BEAT)
  try {
    while (job.state === 'waiting') {
      const [prompt] = job.prompts
      let next = null
      for (let i = 0; i < 2 && (!next || next.state === 'unreadable'); i++) {
        const text = await think(model, prompt, stop.signal)
        if (stop.signal.aborted) return 'stopped'
        if (text === null) { await site({ action: 'stop', why: 'offline', ...held }); return 'put back: the model stopped answering' }
        next = (await site({ action: 'answer', ...held, key: prompt.key, text })).job
      }
      if (next.state === 'unreadable') { await site({ action: 'stop', why: 'unreadable', ...held }); return 'put back: the answer could not be read' }
      job = next
    }
    return job.state === 'ready' ? 'ready to review' : job.state === 'lapsed' ? 'stopped' : job.state
  } finally { clearInterval(beat) }
}

let last = ''
const once = text => { if (text !== last) say(text); last = text }
for (;;) {
  const model = await localModel()
  if (!model) { once(`No model at ${LLM}. Waiting for it.`); await pause(IDLE); continue }
  try {
    const { job } = await site({ action: 'next', model })
    if (!job) { once(`Ready, with ${model}. Nothing is waiting.`); await pause(IDLE); continue }
    say(`Reading “${job.title}”`)
    once(`“${job.title}”: ${await chapter(model, job)}`)
  } catch (e) { once(`Could not reach ${SITE}: ${e.message}`); await pause(IDLE) }
}
