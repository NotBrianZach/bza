/**
 * The clock for the site's background work: due librarian tasks, queued
 * reading plans, and chapters waiting to be read for concepts.
 *
 * It only calls routes. All the work, and every claim that stops work being
 * done twice, lives in the site. The site's Worker cannot carry the schedule
 * itself because OpenNext generates its entry file, and it could not do the
 * work after answering anyway: a request that something is WAITING on may run
 * for minutes, one that nobody waits on is stopped. So this waits.
 *
 * It replaced two timers on a desktop machine, which stopped whenever that
 * machine was asleep or offline.
 */

// Free Workers may make 50 requests per run. 3 readers x 12, plus 2, is 38.
const READERS = 3
const MAX_CHAPTERS_EACH = 12
const KEEP_READING_MS = 45_000
const WAIT_MS = 290_000

async function call(env, path, header, secret) {
  if (!secret) throw new Error(`${path}: its secret is not set on this Worker`)
  const res = await fetch(env.SITE + path, {
    method: 'POST',
    headers: { [header]: secret, 'content-type': 'application/json' },
    signal: AbortSignal.timeout(WAIT_MS),
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status} ${text.slice(0, 300)}`)
  let body
  try { body = JSON.parse(text) } catch { throw new Error(`${path}: not JSON: ${text.slice(0, 300)}`) }
  // Quiet when there was nothing to do, which is nearly every minute.
  if (body.ran !== 0) console.log(path, text.slice(0, 1000))
  return body
}

// Chapters are short jobs, so each reader keeps going until none are left.
async function readChapters(env, now) {
  const until = now() + KEEP_READING_MS
  for (let i = 0; i < MAX_CHAPTERS_EACH && now() < until; i++) {
    const body = await call(env, '/api/knowledge/cron', 'x-plans-cron', env.PLANS_CRON_SECRET)
    if (!body.ran) return
  }
}

export async function tick(env, now = Date.now) {
  const jobs = [
    call(env, '/api/librarian/cron', 'x-librarian-cron', env.LIBRARIAN_CRON_SECRET),
    call(env, '/api/plans/cron', 'x-plans-cron', env.PLANS_CRON_SECRET),
    ...Array.from({ length: READERS }, () => readChapters(env, now)),
  ]
  // Every job finishes before any failure is raised, so one cannot stop another.
  const failed = (await Promise.allSettled(jobs)).filter(r => r.status === 'rejected')
  for (const f of failed) console.error(String(f.reason?.message ?? f.reason))
  // Throwing is what marks the run as failed in Cloudflare.
  if (failed.length) throw new Error(`${failed.length} of ${jobs.length} jobs failed`)
}

export default {
  async scheduled(_event, env) { await tick(env) },
}
