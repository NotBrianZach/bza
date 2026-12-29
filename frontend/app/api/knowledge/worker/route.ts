import { NextRequest, NextResponse } from 'next/server'
import { getUserFromToken } from '@/lib/apiQuota'
import { forgetWorker, localAnswer, localBeat, localNext, localStop, newWorkerToken, workerOwner } from '@/lib/knowledge/queue'

/**
 * Reading on the reader's own computer (public/knowledge-worker.mjs).
 *
 *   PUT     signed in → { token }, shown once. Replaces any earlier one.
 *   DELETE  signed in → forgets it.
 *   POST    with `Authorization: Bearer bzk_…`, { action, model, … }:
 *     next                      → { job } a chapter's first questions, or null
 *     answer {item,lease,key,text} → the same shape, with what to ask next
 *     beat   {item,lease}       → { ours }
 *     stop   {item,lease,why}
 */
export const dynamic = 'force-dynamic'

const bearer = (req: NextRequest) => (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
const no = (error: string, status: number) => NextResponse.json({ error }, { status })
const isId = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f-]{36}$/i.test(v)
const MAX_BODY = 200_000

export async function PUT(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return no('Sign in first.', 401)
  try { return NextResponse.json({ token: await newWorkerToken(userId) }, { headers: { 'Cache-Control': 'no-store' } }) }
  catch (e) { console.error('[knowledge worker]', (e as Error)?.message); return no('Something went wrong. Try again.', 500) }
}

export async function DELETE(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return no('Sign in first.', 401)
  try { await forgetWorker(userId); return NextResponse.json({ ok: true }) }
  catch (e) { console.error('[knowledge worker]', (e as Error)?.message); return no('Something went wrong. Try again.', 500) }
}

export async function POST(req: NextRequest) {
  const raw = await req.text()
  if (raw.length > MAX_BODY) return no('Too long', 413)
  let b: Record<string, unknown>
  try { b = JSON.parse(raw) ?? {} } catch { return no('Not JSON', 400) }
  const model = typeof b.model === 'string' ? b.model.replace(/[^\w.:/-]/g, '').slice(0, 80) : ''
  if (!model) return no('model is required', 400)
  try {
    const userId = await workerOwner(bearer(req), model)
    if (!userId) return no('That key is not in use. Make a new one from the book.', 401)
    if (b.action === 'next') return NextResponse.json({ job: await localNext(userId, model) })
    if (!isId(b.item) || !isId(b.lease)) return no('item and lease are required', 400)
    const { item, lease } = b as { item: string; lease: string }
    if (b.action === 'answer' && typeof b.key === 'string' && typeof b.text === 'string') {
      return NextResponse.json({ job: await localAnswer(userId, model, { item, lease, key: b.key, text: b.text }) })
    }
    if (b.action === 'beat') return NextResponse.json({ ours: await localBeat(userId, item, lease) })
    if (b.action === 'stop') {
      await localStop(userId, item, lease, b.why === 'offline' ? 'offline' : 'unreadable')
      return NextResponse.json({ ok: true })
    }
    return no('Unknown action', 400)
  } catch (e) {
    console.error('[knowledge worker]', (e as Error)?.message)
    return no('Something went wrong.', 500)
  }
}
