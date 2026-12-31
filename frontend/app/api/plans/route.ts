import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { checkQuota, getUserFromToken } from '@/lib/apiQuota'
import { conceptRoute } from '@/lib/plans/atlas'
import { serverData } from '@/lib/supabaseSchema'

/**
 * Reading plans: a goal in, an ordered list of things to read out.
 *
 *   POST  /api/plans           { goal }                  -> { id, status: 'building' }
 *   GET   /api/plans                                     -> { plans: [...] }
 *   GET   /api/plans?id=<uuid>                           -> { plan, items }
 *   PATCH /api/plans           { itemId, status, bookId } -> { ok: true }
 *   PATCH /api/plans           { id, rebuild: true }      -> { id, status: 'building' }
 *
 * ── POST DOES NOT BUILD THE PLAN. A TIMER DOES. ───────────────────────────
 *
 * This route owns the row; app/api/plans/cron/route.ts owns the work. The split
 * is not tidiness, it is the second rewrite of this file, and the reason is
 * measured:
 *
 *   * `void buildPlan(...)` after the response NEVER RAN. Zero `plan-%` rows in
 *     api_usage — not one stage. Unregistered work is dropped when the isolate
 *     is torn down at the end of the response.
 *   * `ctx.waitUntil(buildPlan(...))` DID start it, and it billed correctly,
 *     and then it was killed after one ~25s cycle of a job needing four. The
 *     row never advanced off `building` again.
 *
 * So `waitUntil` buys tens of seconds, not the minutes a plan takes — s.jina.ai
 * at 23.5s for a first query and 9.9s after, several of them, plus two model
 * calls. The previous version of this header called awaiting it "the same
 * failure with worse ergonomics", and that was right about a request a PERSON
 * is waiting on. It is wrong about one a TIMER is waiting on, which is the
 * whole of the fix: POST writes the row and returns, and the timer Worker calls the
 * cron route, which claims the row and awaits the build with the connection
 * held open. Work before the response is safe here; work after it is not.
 *
 * What this costs is up to a minute of queue before the build starts, which is
 * why the client is told `building` and the UI says "queued". What it buys is a
 * plan that finishes.
 *
 * ── CONCEPT ITEMS GET THEIR ROUTE HERE ────────────────────────────────────
 *
 * `reading_plan_items.url` is null for `kind = 'concept'` and the /learn route
 * is derived on read. A stored path would go stale the first time a route
 * moved, and lib/librarian/surfaces.ts exists because a stale path is a
 * confident wrong answer rather than a broken one.
 *
 * ── ADOPTION IS RECORDED HERE, NOT PERFORMED HERE ─────────────────────────
 *
 * PATCH takes the OUTCOME of an adoption. The import itself runs on the client
 * through /api/fetch-url and `importMarkdownAsBook`, which is the same path the
 * Add button uses. Doing it server-side would mean a second implementation of
 * the library contract — the synthetic File, the anonymous/signed-in split, the
 * two fire-and-forget enrichments — and components/upload/importMarkdown.ts
 * says in terms what a copy of that costs. See app/plans/page.tsx.
 */

export const dynamic = 'force-dynamic'

function db() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { ...serverData, auth: { persistSession: false, autoRefreshToken: false } },
  )
}

const MAX_GOAL = 500

export async function POST(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  /*
   * Gated, and this one matters more than most. A plan is the most expensive
   * single thing a reader can ask for — several paid searches plus two model
   * calls — so an ungated endpoint here would be the cheapest way to run up
   * somebody's bill, or the platform's.
   */
  const blocked = await checkQuota(userId)
  if (blocked) return NextResponse.json({ error: blocked }, { status: 429 })

  const body = await req.json().catch(() => null) as { goal?: unknown } | null
  const goal = typeof body?.goal === 'string' ? body.goal.trim() : ''
  if (goal.length < 4) {
    return NextResponse.json(
      { error: 'Say what you want to learn, in a few words at least.' },
      { status: 400 },
    )
  }
  if (goal.length > MAX_GOAL) {
    return NextResponse.json({ error: `Keep the goal under ${MAX_GOAL} characters.` }, { status: 400 })
  }

  const supabase = db()

  /*
   * One build at a time per reader. Not a nicety: each is a minute of paid
   * searches, and the obvious client bug — a double-submitting button — would
   * otherwise bill twice for the same plan and leave two rows nobody asked for.
   */
  const { data: inflight } = await supabase.from('reading_plans')
    .select('id').eq('user_id', userId).eq('status', 'building').limit(1)
  if (inflight?.length) {
    return NextResponse.json(
      { error: 'A plan is still being built. Give it a minute.', id: inflight[0].id },
      { status: 409 },
    )
  }

  const { data, error } = await supabase.from('reading_plans')
    .insert({ user_id: userId, goal, status: 'building' })
    .select('id').single()
  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? 'Could not start a plan' }, { status: 500 })
  }

  /*
   * AND THAT IS ALL POST DOES. The row IS the request for work.
   *
   * No `buildPlan` call here, in any form. Both forms were tried and both lost
   * the work — see the header. `status = 'building'` with `claimed_at` null is
   * what the cron route selects on, so writing the row is the handoff, and
   * migration 83 added the two columns that make the handoff claimable exactly
   * once.
   *
   * The reader waits up to a tick. That is the price of the work happening at
   * all, and it is visible rather than hidden: the UI says "queued" until the
   * row moves.
   */
  return NextResponse.json({ id: data.id, status: 'building' })
}

export async function GET(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  const supabase = db()
  const id = req.nextUrl.searchParams.get('id')

  if (!id) {
    const { data, error } = await supabase.from('reading_plans')
      .select('id, goal, title, status, note, searched, kept, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(30)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ plans: data ?? [] })
  }

  const [{ data: plan }, { data: items }] = await Promise.all([
    supabase.from('reading_plans')
      .select('id, goal, title, status, note, searched, kept, created_at')
      .eq('id', id).eq('user_id', userId).maybeSingle(),
    supabase.from('reading_plan_items')
      .select('id, position, kind, title, url, ref, why, relevance, status, book_id')
      .eq('plan_id', id).eq('user_id', userId)
      .order('position', { ascending: true }),
  ])

  if (!plan) return NextResponse.json({ error: 'No such plan' }, { status: 404 })

  return NextResponse.json({
    plan,
    // The route is attached on read rather than stored. See the header.
    items: (items ?? []).map(i => ({
      ...i,
      href: i.kind === 'concept' && i.ref ? conceptRoute(i.ref as string) : i.url,
    })),
  })
}

/** What a reader is allowed to move an item to. `proposed` is the undo. */
const ITEM_STATUSES = new Set(['proposed', 'adopted', 'rejected', 'failed'])

/**
 * Record what became of an item, or send a plan back to be rebuilt.
 *
 * Two shapes in one handler because they are two sentences about the same plan
 * and both are one short UPDATE. They are told apart by which key is present,
 * not by a `mode` field, so a body carrying neither is a 400 rather than a
 * silent no-op that returns 200.
 */
export async function PATCH(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  const body = await req.json().catch(() => null) as {
    itemId?: unknown; status?: unknown; bookId?: unknown
    id?: unknown; rebuild?: unknown
  } | null

  const supabase = db()

  // ── Rebuild a finished or abandoned plan ────────────────────────────────
  if (body?.rebuild === true) {
    const id = typeof body.id === 'string' ? body.id : ''
    if (!id) return NextResponse.json({ error: 'rebuild needs the plan id' }, { status: 400 })

    /*
     * Quota-checked like POST, and for the identical reason: a rebuild is a
     * fresh set of paid searches, not a cached read. An un-gated rebuild button
     * is a cheaper way to run up a bill than the create form, because the goal
     * is already typed.
     */
    const blocked = await checkQuota(userId)
    if (blocked) return NextResponse.json({ error: blocked }, { status: 429 })

    const { data: existing } = await supabase.from('reading_plans')
      .select('id, status').eq('id', id).eq('user_id', userId).maybeSingle()
    if (!existing) return NextResponse.json({ error: 'No such plan' }, { status: 404 })

    /*
     * A plan already waiting or in flight is left alone. Not an error — the
     * reader pressed a button whose job is "make this build", and it is
     * building — but emphatically not a reset either: clearing `claimed_at`
     * under a running build hands the row to the next tick as well, and both
     * workers then search and bill the same goal.
     */
    if (existing.status === 'building') {
      return NextResponse.json({ id, status: 'building', note: 'already queued' })
    }

    /*
     * Items go first. If this deleted them AFTER clearing the claim, a tick
     * landing in between would build into a list still holding the old rows and
     * the (plan_id, url) index would silently swallow the overlap — a "rebuilt"
     * plan that is mostly the previous one.
     */
    const { error: delErr } = await supabase.from('reading_plan_items')
      .delete().eq('plan_id', id).eq('user_id', userId)
    if (delErr) return NextResponse.json({ error: delErr.message }, { status: 500 })

    const { error } = await supabase.from('reading_plans').update({
      status: 'building',
      // Cleared together: these four are the previous attempt's report, and a
      // half-cleared row reads as a build that found nothing rather than one
      // that has not started.
      note: null, searched: 0, kept: 0, title: null,
      // `attempts` back to zero because this is a new request, not a retry of
      // the old one — the cron's cap is about a build that cannot finish, and a
      // person pressing rebuild is evidence they want it tried again.
      claimed_at: null, attempts: 0,
      updated_at: new Date().toISOString(),
    }).eq('id', id).eq('user_id', userId)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ id, status: 'building' })
  }

  // ── Record an item's fate ───────────────────────────────────────────────
  const itemId = typeof body?.itemId === 'string' ? body.itemId : ''
  const status = typeof body?.status === 'string' ? body.status : ''
  if (!itemId || !ITEM_STATUSES.has(status)) {
    return NextResponse.json(
      { error: 'Send { itemId, status } or { id, rebuild: true }.' }, { status: 400 })
  }

  const bookId = typeof body?.bookId === 'number' && Number.isFinite(body.bookId)
    ? body.bookId
    : null
  if (status === 'adopted' && bookId === null) {
    /*
     * Refused rather than defaulted. `book_id` is the only link from a plan to
     * what it produced, and an `adopted` row with a null book is a claim the
     * reader has the thing when they do not — the plan would show a tick and
     * link nowhere.
     */
    return NextResponse.json(
      { error: 'An adopted item needs the id of the book it became.' }, { status: 400 })
  }

  // `user_id` as well as `id`: this is the service-role client, RLS is off, and
  // the explicit filter is the access control. Migration 81's subject.
  const { error } = await supabase.from('reading_plan_items')
    .update({
      status,
      // Only written when adopting. A reader who rejects an item they had
      // already adopted keeps the book — it is in their library and deleting it
      // from under them is not what "not in my plan" means — so the link stays.
      ...(status === 'adopted' ? { book_id: bookId } : {}),
    })
    .eq('id', itemId).eq('user_id', userId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ ok: true })
}
