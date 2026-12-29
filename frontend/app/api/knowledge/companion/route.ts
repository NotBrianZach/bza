import { NextRequest, NextResponse } from 'next/server'
import { checkQuota, getUserFromToken } from '@/lib/apiQuota'
import { drawMap, readTogether, reconsider } from '@/lib/knowledge/companionRun'
import { IngestError } from '@/lib/knowledge/ingest'

/**
 * Reading with a companion.
 *
 * POST { bookId, page, take }   both sides of a chapter
 * POST { belief, words }        the reader disagrees with one of its notes
 * POST { draw: true }           it connects the reader's ideas its own way
 *   → one JSON object per line, as /analyze does:
 *     {type:'status',text} … then {type:'done'} or {type:'error',error}
 */
export const dynamic = 'force-dynamic'
export const maxDuration = 300

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

export async function POST(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return NextResponse.json({ error: 'Sign in to read with a companion.' }, { status: 401 })
  const body = await req.json().catch(() => null) as Record<string, unknown> | null
  const said = (v: unknown, max: number) => (typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim() : null)
  const [take, words] = [said(body?.take, 4000), said(body?.words, 2000)]
  const [bookId, page] = [Number(body?.bookId), Number(body?.page)]
  const belief = typeof body?.belief === 'string' && UUID.test(body.belief) ? body.belief : null
  const chapter = take && Number.isInteger(bookId) && bookId > 0 && Number.isInteger(page) && page > 0
  const draw = body?.draw === true
  if (!chapter && !draw && !(belief && words)) return NextResponse.json({ error: 'Write something first.' }, { status: 400 })
  const quota = await checkQuota(userId)
  if (quota) return NextResponse.json({ error: quota }, { status: 429 })

  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: object) => { try { controller.enqueue(encoder.encode(JSON.stringify(e) + '\n')) } catch {} }
      try {
        if (chapter) await readTogether({ userId, bookId, page, take, onStatus: text => send({ type: 'status', text }) })
        else if (draw) {
          send({ type: 'status', text: 'Your companion is drawing its map…' })
          await drawMap({ userId })
        } else {
          send({ type: 'status', text: 'Your companion is thinking it over…' })
          await reconsider({ userId, belief: belief!, words: words! })
        }
        send({ type: 'done' })
      } catch (e) {
        if (!(e instanceof IngestError)) console.error('[companion]', (e as Error)?.message)
        send({ type: 'error', error: e instanceof IngestError ? e.message : 'Something went wrong. What you wrote is still here, so try again.' })
      } finally {
        try { controller.close() } catch {}
      }
    },
  })
  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' },
  })
}
