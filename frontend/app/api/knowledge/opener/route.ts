import { NextRequest, NextResponse } from 'next/server'
import { checkQuota, getUserFromToken } from '@/lib/apiQuota'
import { IngestError } from '@/lib/knowledge/ingest'
import { answerBack, ask } from '@/lib/knowledge/openerRun'

/**
 * A question for the reader, and the reply to their answer. Read back from
 * buddy_openers.
 *
 * POST {}                   today's, if there is not one yet
 * POST { another: true }    a different one
 * POST { voice }            from the companion, the tutor or the librarian
 * POST { link }             one about a connection they drew
 * POST { id, words }        what they say to it
 */
export const dynamic = 'force-dynamic'
export const maxDuration = 200

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const VOICES = ['companion', 'tutor', 'librarian'] as const
const isId = (v: unknown): v is string => typeof v === 'string' && UUID.test(v)

export async function POST(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
  const b = await req.json().catch(() => null) as Record<string, unknown> | null
  const words = typeof b?.words === 'string' ? b.words.trim() : ''
  if (!b || (b.link !== undefined && !isId(b.link)) || (b.id !== undefined && (!isId(b.id) || !words || words.length > 2000))) {
    return NextResponse.json({ error: 'Write something first, up to 2,000 letters.' }, { status: 400 })
  }
  const quota = await checkQuota(userId)
  if (quota) return NextResponse.json({ error: quota }, { status: 429 })
  try {
    if (isId(b.id)) { await answerBack({ userId, id: b.id, words }); return NextResponse.json({ id: b.id }) }
    return NextResponse.json({ id: await ask({ userId, link: isId(b.link) ? b.link : undefined, another: b.another === true, voice: VOICES.find(v => v === b.voice) }) })
  } catch (e) {
    if (e instanceof IngestError) return NextResponse.json({ error: e.message }, { status: e.status })
    console.error('[opener]', (e as Error)?.message)
    return NextResponse.json({ error: 'Something went wrong. Try again.' }, { status: 500 })
  }
}
