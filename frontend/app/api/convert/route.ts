import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getUserFromToken, checkConvertQuota, checkQuota } from '@/lib/apiQuota'
import { logUnitCall } from '@/lib/apiCost'
import { serverData } from '@/lib/supabaseSchema'

/**
 * Book conversion — proxies to Cloud Run background job.
 * POST: start conversion → returns { jobId }
 * GET: poll status → returns { status, progress, total, result, error }
 *
 * Who is asking comes from the access token and never from the body. POST used
 * to fall back to `body.userId` when there was no token, so anybody could start
 * paid work in another person's name, and doing so skipped the quota check.
 *
 * A guest session counts. A visitor with no session at all loses nothing here:
 * their books are in their browser, where the worker cannot read them.
 */
export async function POST(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return NextResponse.json({ error: 'Sign in to convert a book' }, { status: 401 })
  const quotaErr = await checkQuota(userId) ?? await checkConvertQuota(userId)
  if (quotaErr) return NextResponse.json({ error: quotaErr }, { status: 429 })

  const body = await req.json().catch(() => null)
  if (!body?.book_id) return NextResponse.json({ error: 'book_id required' }, { status: 400 })

  const workerUrl = process.env.WORKER_URL
  const workerSecret = process.env.WORKER_SECRET
  if (!workerUrl || !workerSecret) return NextResponse.json({ error: 'Not configured' }, { status: 501 })

  /* The worker reads the book with its own credentials, so whether this person
     may read it is settled here, by asking as them and letting row security
     answer. */
  const asCaller = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      ...serverData,
      global: { ...serverData.global, headers: { Authorization: req.headers.get('authorization')! } },
      auth: { persistSession: false },
    },
  )
  const { data: book, error: bookErr } = await asCaller
    .from('books').select('id').eq('id', body.book_id).maybeSingle()
  if (bookErr) return NextResponse.json({ error: 'Could not look that book up' }, { status: 502 })
  if (!book) return NextResponse.json({ error: 'Book not found' }, { status: 404 })

  // Counted before it starts, and in api_usage, which the reader cannot edit.
  // convert_jobs they can.
  await logUnitCall(userId, 'conversion', 1, { model: 'convert', endpoint: 'convert', provider: 'cloud-run' })

  // Forward to Cloud Run — starts background job
  const res = await fetch(`${workerUrl.replace(/\/$/, '')}/convert`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Worker-Secret': workerSecret },
    body: JSON.stringify({ ...body, userId: undefined, user_id: userId }),
  })

  if (!res.ok) {
    const err = await res.text().catch(() => '')
    return NextResponse.json({ error: err || `Worker error (${res.status})` }, { status: res.status })
  }

  return NextResponse.json(await res.json())
}

export async function GET(req: NextRequest) {
  const jobId = req.nextUrl.searchParams.get('jobId')
  if (!jobId) return NextResponse.json({ error: 'jobId required' }, { status: 400 })

  const workerUrl = process.env.WORKER_URL
  const workerSecret = process.env.WORKER_SECRET
  if (!workerUrl || !workerSecret) return NextResponse.json({ error: 'Not configured' }, { status: 501 })

  const res = await fetch(`${workerUrl.replace(/\/$/, '')}/convert/status/${jobId}`, {
    headers: { 'X-Worker-Secret': workerSecret },
  })

  if (!res.ok) return NextResponse.json({ error: 'Job not found' }, { status: 404 })
  return NextResponse.json(await res.json())
}
