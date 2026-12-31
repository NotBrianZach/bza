import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { CANNOT_CHECK, checkQuota } from '@/lib/apiQuota'
import { serverData } from '@/lib/supabaseSchema'
import { buildPlan } from '@/lib/plans/build'

/**
 * Build every reading plan that is waiting.
 *
 * POST /api/plans/cron  with header `x-plans-cron: <PLANS_CRON_SECRET>`
 *
 * ── WHY THE BUILD LIVES HERE AND NOT IN POST /api/plans ───────────────────
 *
 * Because POST cannot hold it. Both attempts are on the record:
 *
 *   * `void buildPlan(...)` after the response NEVER RAN — zero `plan-%` rows
 *     in api_usage, so not even the first stage executed. Unregistered work is
 *     dropped when the isolate goes.
 *   * `ctx.waitUntil(buildPlan(...))` started it, billed correctly, and was
 *     killed after one ~25s cycle of a four-cycle job. The row sat at
 *     `building` forever.
 *
 * `waitUntil` buys tens of seconds. A plan needs minutes: s.jina.ai is 23.5s
 * for a first query and 9.9s after, several queries, plus two model calls. The
 * fix is not a longer deadline, it is a request that is being WAITED ON — this
 * one, by the timer Worker (timers/) that holds the connection open for its duration. Work
 * before the response is safe; work after it is not.
 *
 * ── THE CLAIM COMES BEFORE THE WORK ──────────────────────────────────────
 *
 * Same rule as /api/librarian/cron, for a sharper reason: a build is a minute
 * of PAID searches. If a tick overlaps a previous one and the row still reads
 * claimable, the same goal is searched and billed twice. So each row is taken
 * by a conditional UPDATE first — atomic in one statement, exactly one tick
 * wins — and only the winner builds.
 *
 * The claim is a LEASE and that is deliberate: a worker killed mid-build cannot
 * release anything, which is the failure this whole file exists because of. A
 * claim older than STALE_AFTER_MS is treated as abandoned. `MAX_ATTEMPTS` is
 * what stops that from being an infinite paid retry — without it, a plan that
 * reliably kills the worker is rebuilt every ten minutes forever.
 *
 * ── ONE AT A TIME, AND A LOW CEILING ─────────────────────────────────────
 *
 * MAX_PER_TICK is 2 against the librarian's 5, because a plan is a minute and a
 * librarian note is seconds. Two is already most of the time a sensible client
 * timeout allows; the rest stay claimable and go on the next tick, which is a
 * minute away. Raising this does not drain a queue faster — it makes one
 * request long enough to be cut off, and a cut-off request is where the leases
 * come from.
 */
export const dynamic = 'force-dynamic'
export const maxDuration = 300

const MAX_PER_TICK = 2

/**
 * How long a claim is honoured before the row is assumed abandoned.
 *
 * Must exceed the longest honest build or a slow plan gets a second worker
 * while the first is still going. Longest observed is about two minutes; ten
 * is the margin. The cost of too LONG is a dead plan sitting idle for a few
 * extra minutes, which nobody notices; the cost of too SHORT is paying twice.
 */
const STALE_AFTER_MS = 10 * 60 * 1000

/**
 * Tries before a plan is declared failed.
 *
 * Three, not one, because the common death here is the platform rather than the
 * goal — a torn-down isolate or a Jina timeout, both of which a retry fixes.
 * And not unbounded, because the other cause is a goal that crashes the builder
 * every time, and that one bills on every attempt.
 */
const MAX_ATTEMPTS = 3

function db() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { ...serverData, auth: { persistSession: false, autoRefreshToken: false } },
  )
}

function authorised(req: NextRequest): boolean {
  const expected = process.env.PLANS_CRON_SECRET
  if (!expected) return false
  return (req.headers.get('x-plans-cron') ?? '') === expected
}

interface Claimable { id: string; user_id: string; goal: string; attempts: number }

export async function POST(req: NextRequest) {
  if (!process.env.PLANS_CRON_SECRET) {
    return NextResponse.json(
      { error: 'PLANS_CRON_SECRET is not set, so this endpoint is closed.' }, { status: 503 })
  }
  if (!authorised(req)) return NextResponse.json({ error: 'Not authorised' }, { status: 401 })

  const supabase = db()
  const now = new Date()
  const cutoff = new Date(now.getTime() - STALE_AFTER_MS).toISOString()

  /*
   * Unclaimed, or claimed so long ago that the claimant is assumed dead.
   *
   * Oldest first: a reader who asked five minutes ago is waiting, and one who
   * asked five seconds ago is still reading the "queued" line.
   */
  const { data: waiting, error } = await supabase
    .from('reading_plans')
    .select('id, user_id, goal, attempts')
    .eq('status', 'building')
    .or(`claimed_at.is.null,claimed_at.lt.${cutoff}`)
    .order('created_at', { ascending: true })
    .limit(MAX_PER_TICK)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!waiting?.length) return NextResponse.json({ ran: 0, results: [] })

  const results: { id: string; status: string; error?: string }[] = []

  for (const plan of waiting as Claimable[]) {
    const attempt = (plan.attempts ?? 0) + 1

    /*
     * THE CLAIM. Conditional on everything that made the row eligible, so the
     * UPDATE itself is the race winner — a second tick that read the same row a
     * millisecond earlier has already moved `claimed_at`, its own predicate
     * fails, and `select()` comes back empty. Checking first and then writing
     * would be the version with the race in it.
     */
    const { data: claimed } = await supabase
      .from('reading_plans')
      .update({ claimed_at: now.toISOString(), attempts: attempt })
      .eq('id', plan.id)
      .eq('status', 'building')
      .or(`claimed_at.is.null,claimed_at.lt.${cutoff}`)
      .select('id')
    if (!claimed?.length) {
      results.push({ id: plan.id, status: 'skipped', error: 'claimed by another tick' })
      continue
    }

    /*
     * Over the cap, so stop paying for it. Reported on the row rather than only
     * in a log, because the reader is the one staring at a plan that has said
     * "building" for half an hour and they are owed the reason.
     */
    if (attempt > MAX_ATTEMPTS) {
      await supabase.from('reading_plans').update({
        status: 'failed',
        note: `Gave up after ${MAX_ATTEMPTS} attempts — each one started and did not finish. Try rebuilding, or a narrower goal.`,
        updated_at: new Date().toISOString(),
      }).eq('id', plan.id)
      results.push({ id: plan.id, status: 'abandoned' })
      continue
    }

    // Asked again here, because POST asked when the plan was requested. If the
    // limit could not be read, the claim lapses and a later tick tries again.
    const blocked = await checkQuota(plan.user_id)
    if (blocked) {
      if (blocked !== CANNOT_CHECK) await supabase.from('reading_plans').update({
        status: 'failed', note: blocked, updated_at: new Date().toISOString(),
      }).eq('id', plan.id)
      results.push({ id: plan.id, status: 'refused', error: blocked })
      continue
    }

    /*
     * AWAITED, which is the entire point of this route existing. buildPlan does
     * not throw — it records `failed` on the row itself — but it is wrapped
     * anyway so that one plan dying cannot take the rest of the tick with it
     * and leave them leased-but-untouched for ten minutes.
     */
    try {
      await buildPlan(plan.id, plan.user_id, plan.goal)
      results.push({ id: plan.id, status: 'built' })
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'unknown failure'
      console.warn(`[plan-cron] ${plan.id} threw: ${msg}`)
      results.push({ id: plan.id, status: 'threw', error: msg })
    }
  }

  return NextResponse.json({ ran: results.length, results })
}
