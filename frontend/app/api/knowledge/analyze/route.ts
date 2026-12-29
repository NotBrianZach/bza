import { NextRequest, NextResponse } from 'next/server'
import { checkQuota, getUserFromToken } from '@/lib/apiQuota'
import { analyzeSection, IngestError } from '@/lib/knowledge/ingest'

/**
 * Read the chapter a page is in, and propose what to keep from it.
 *
 * POST { bookId, page, again?: true | 'links' } → one JSON object per line:
 *   {type:'status',text} … then {type:'done',ingestionId} or {type:'error',error}
 *
 * Nothing here adds to the reader's map. Proposals are written as `pending`, and
 * only knowledge_accept(), called as the reader, moves them.
 */
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function POST(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return NextResponse.json({ error: 'Sign in to analyze what you read.' }, { status: 401 })
  const body = await req.json().catch(() => null) as { bookId?: unknown; page?: unknown; again?: unknown } | null
  const bookId = Number(body?.bookId)
  const page = Number(body?.page)
  if (!Number.isInteger(bookId) || !Number.isInteger(page) || page < 1) {
    return NextResponse.json({ error: 'bookId and page are required' }, { status: 400 })
  }
  const quota = await checkQuota(userId)
  if (quota) return NextResponse.json({ error: quota }, { status: 429 })

  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: object) => { try { controller.enqueue(encoder.encode(JSON.stringify(e) + '\n')) } catch {} }
      try {
        const done = await analyzeSection({
          userId, bookId, page, again: body?.again === 'links' ? 'links' : body?.again === true, onStatus: text => send({ type: 'status', text }),
        })
        send({ type: 'done', ...done })
      } catch (e) {
        send({ type: 'error', error: e instanceof IngestError ? e.message : 'Something went wrong while reading. Try again.' })
      } finally {
        try { controller.close() } catch {}
      }
    },
  })
  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' },
  })
}
