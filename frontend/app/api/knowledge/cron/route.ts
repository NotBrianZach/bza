import { NextRequest, NextResponse } from 'next/server'
import { readNextQueued } from '@/lib/knowledge/queue'

/**
 * Read one queued chapter: POST with `x-plans-cron: <PLANS_CRON_SECRET>`.
 *
 * Called by the timer Worker (timers/), which waits for the answer. Nothing else on
 * this platform can hold a minute's work (app/api/plans/cron says how that was
 * learned). One chapter a request, because a request is stopped at 50 calls out.
 */
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function POST(req: NextRequest) {
  const secret = process.env.PLANS_CRON_SECRET
  if (!secret) return NextResponse.json({ error: 'PLANS_CRON_SECRET is not set, so this endpoint is closed.' }, { status: 503 })
  if (req.headers.get('x-plans-cron') !== secret) return NextResponse.json({ error: 'Not authorised' }, { status: 401 })
  try {
    return NextResponse.json(await readNextQueued())
  } catch (e) {
    console.error('[knowledge cron]', (e as Error)?.message)
    return NextResponse.json({ error: 'failed' }, { status: 500 })
  }
}
