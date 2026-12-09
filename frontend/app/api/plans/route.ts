import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { checkQuota, getUserFromToken } from '@/lib/apiQuota'
import { buildPlan } from '@/lib/plans/build'
import { conceptRoute } from '@/lib/plans/atlas'
import { serverData } from '@/lib/supabaseSchema'

/**
 * Reading plans: a goal in, an ordered list of things to read out.
 *
 *   POST /api/plans            { goal }        -> { id, status: 'building' }
 *   GET  /api/plans                            -> { plans: [...] }
 *   GET  /api/plans?id=<uuid>                  -> { plan, items }
 *
 * ── WHY POST RETURNS BEFORE THE WORK IS DONE ──────────────────────────────
 *
 * Because the work takes a minute. `s.jina.ai` is the only web search this app
 * has and it was measured at 23.5s for a first query and 9.9s after; a plan
 * makes several, plus two model calls. So POST writes a `building` row, starts
 * the build WITHOUT awaiting it, and returns the id for the client to poll.
 *
 * The un-awaited call is a deliberate trade with a known hazard. On Cloudflare
 * an isolate may be torn down once the response completes, so the build is not
 * guaranteed to finish — app/api/chat/route.ts records the same thing biting a
 * usage log. `buildPlan` is written for that: it writes its items in ONE batch
 * at the end, so a torn-down build leaves a row stuck at `building` rather than
 * a half-written plan that looks complete. A `building` row older than a few
 * minutes should be rebuilt, and the client can say so.
 *
 * The alternative — awaiting it — makes POST a 60-second request that the
 * platform will cut off anyway, which is the same failure with worse ergonomics.
 *
 * ── CONCEPT ITEMS GET THEIR ROUTE HERE ────────────────────────────────────
 *
 * `reading_plan_items.url` is null for `kind = 'concept'` and the /learn route
 * is derived on read. A stored path would go stale the first time a route
 * moved, and lib/librarian/surfaces.ts exists because a stale path is a
 * confident wrong answer rather than a broken one.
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

  // Not awaited. See the header for why, and for what `buildPlan` does to make
  // the failure mode survivable.
  void buildPlan(data.id as string, userId, goal)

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
