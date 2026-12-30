import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { checkQuota, getUserFromToken } from '@/lib/apiQuota'
import { callNarrator } from '@/lib/concepts/narratorCall'
import { MOST_TYPED, PLAIN_REPLY, readTurns, tutorPrompt } from '@/lib/demo/clifford'
import { serverData } from '@/lib/supabaseSchema'

export const dynamic = 'force-dynamic'

const ENDPOINT = 'demo-tutor'
const MODEL = process.env.SOCRATIC_MODEL || process.env.CONNECTION_MODEL || 'anthropic/claude-haiku-4-5'

/**
 * One reply in the home page demo. The passage and the instructions are the
 * server's own, so this cannot be used to ask a model anything else for long:
 * a guest gets a few replies, and after that the one written by hand.
 *
 * POST { turns: [{ who, text }] } → { reply, written: true when no model wrote it }
 */
export async function POST(req: NextRequest) {
  const plain = () => NextResponse.json({ reply: PLAIN_REPLY, written: true })
  const turns = readTurns(((await req.json().catch(() => null)) as { turns?: unknown } | null)?.turns)
  if (!turns) return NextResponse.json({ error: 'There is no answer to reply to' }, { status: 400 })
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return plain()

  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { ...serverData })
  const { count, error } = await db.from('api_usage').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('endpoint_type', ENDPOINT)
  // Twice the replies the page offers: a retry is billed as well.
  if (error || (count ?? 0) >= MOST_TYPED * 2 || await checkQuota(userId)) return plain()

  const { system, user } = tutorPrompt(turns)
  const out = await callNarrator({ system, user, model: MODEL, maxTokens: 220, userId, endpoint: ENDPOINT })
  return out.ok ? NextResponse.json({ reply: out.content.replace(/^Tutor:\s*/i, ''), written: false }) : plain()
}
