import { NextRequest, NextResponse } from 'next/server'
import { checkQuota, getUserFromToken } from '@/lib/apiQuota'
import { IngestError } from '@/lib/knowledge/ingest'
import { findConnections } from '@/lib/knowledge/synthesis'

/**
 * Look for connections between books, among what the reader has kept from them.
 *
 * POST { books: [id, id, …] } → one JSON object per line, as /analyze does:
 *   {type:'status',text} … then {type:'done',found} or {type:'error',error}
 */
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function POST(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return NextResponse.json({ error: 'Sign in to connect what you read.' }, { status: 401 })
  const body = await req.json().catch(() => null) as { books?: unknown } | null
  const books = Array.isArray(body?.books) ? body!.books.map(Number) : []
  if (!books.length || !books.every(b => Number.isInteger(b) && b > 0)) return NextResponse.json({ error: 'books are required' }, { status: 400 })
  const quota = await checkQuota(userId)
  if (quota) return NextResponse.json({ error: quota }, { status: 429 })

  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: object) => { try { controller.enqueue(encoder.encode(JSON.stringify(e) + '\n')) } catch {} }
      try {
        send({ type: 'done', ...await findConnections({ userId, books, onStatus: text => send({ type: 'status', text }) }) })
      } catch (e) {
        if (!(e instanceof IngestError)) console.error('[knowledge across]', (e as Error)?.message)
        send({ type: 'error', error: e instanceof IngestError ? e.message : 'Something went wrong. Try again.' })
      } finally {
        try { controller.close() } catch {}
      }
    },
  })
  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' },
  })
}
