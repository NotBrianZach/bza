import { NextRequest, NextResponse } from 'next/server'
import { getUserFromToken } from '@/lib/apiQuota'
import { IngestError } from '@/lib/knowledge/ingest'
import { bookQueue, changeQueue, queueBook, queueOne } from '@/lib/knowledge/queue'

/**
 * A reader's queue for one book. Nothing is read until they POST.
 *
 *   GET   ?book=ID[&plan=1]   where it has got to, and with `plan` what is left
 *   POST  { bookId, provider: 'cloud'|'local', budget?, fromPage?, toPage? } → { batch }
 *   POST  { bookId, sample: true } → { batch }   one chapter of it, online
 *   PATCH { batch, action: 'pause'|'resume'|'retry'|'cancel', budget? } → { state }
 */
export const dynamic = 'force-dynamic'

const page = (v: unknown) => (Number.isInteger(v) && (v as number) > 0 ? v as number : undefined)
const isId = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f-]{36}$/i.test(v)

async function run(req: NextRequest, work: (userId: string) => Promise<object>) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return NextResponse.json({ error: 'Sign in to analyze what you read.' }, { status: 401 })
  try {
    return NextResponse.json(await work(userId), { headers: { 'Cache-Control': 'no-store' } })
  } catch (e) {
    if (e instanceof IngestError) return NextResponse.json({ error: e.message }, { status: e.status })
    console.error('[knowledge batches]', (e as Error)?.message)
    return NextResponse.json({ error: 'Something went wrong. Try again.' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const book = Number(req.nextUrl.searchParams.get('book'))
  if (!Number.isInteger(book) || book < 1) return NextResponse.json({ error: 'book is required' }, { status: 400 })
  return run(req, userId => bookQueue(userId, book, req.nextUrl.searchParams.get('plan') === '1'))
}

export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => null) as Record<string, unknown> | null
  const bookId = Number(b?.bookId)
  const provider = b?.provider
  if (Number.isInteger(bookId) && b?.sample === true) return run(req, async userId => ({ batch: await queueOne(userId, bookId) }))
  if (!Number.isInteger(bookId) || (provider !== 'cloud' && provider !== 'local')) {
    return NextResponse.json({ error: 'bookId and provider are required' }, { status: 400 })
  }
  return run(req, async userId => ({
    batch: await queueBook(userId, { bookId, provider, budget: Number(b?.budget), fromPage: page(b?.fromPage), toPage: page(b?.toPage) }),
  }))
}

export async function PATCH(req: NextRequest) {
  const b = await req.json().catch(() => null) as Record<string, unknown> | null
  const action = b?.action
  const batch = b?.batch
  if (!isId(batch) || (action !== 'pause' && action !== 'resume' && action !== 'retry' && action !== 'cancel')) {
    return NextResponse.json({ error: 'batch and action are required' }, { status: 400 })
  }
  return run(req, async userId => ({ state: await changeQueue(userId, batch, action, b?.budget === undefined ? undefined : Number(b.budget)) }))
}
