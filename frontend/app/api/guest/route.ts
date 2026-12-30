import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { serverData } from '@/lib/supabaseSchema'
import { makeTicket, readTicket } from '@/lib/guestTicket'

export const dynamic = 'force-dynamic'

/** What a guest does on /learn. Each is moved only into an account that has none of its own. */
const TABLES = ['concept_observations', 'concept_point_strength', 'concept_claims', 'concept_traversals', 'concept_scratchpads'] as const

/** Connection games. A game stands on its own, so these join whatever games the account has. */
const GAMES = ['listen_claims', 'listen_puzzle_keys', 'listen_turns', 'listen_sessions'] as const

/**
 * POST {}          as a guest          → { ticket }
 * POST { ticket }  as a real account   → { moved: rows of practice, games: connection games brought over }
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY!
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, secret, { ...serverData })
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  const user = token ? (await db.auth.getUser(token)).data.user : null
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })
  const body = await req.json().catch(() => ({})) as { ticket?: unknown }

  if (user.is_anonymous) return NextResponse.json({ ticket: await makeTicket(secret, user.id) })

  const guest = await readTicket(secret, body?.ticket)
  if (!guest) return NextResponse.json({ error: 'That is not a guest this browser was' }, { status: 400 })
  // Only ever from a guest, whatever the ticket says.
  const { data: from } = await db.auth.admin.getUserById(guest)
  if (!from.user?.is_anonymous) return NextResponse.json({ moved: 0, games: 0 })

  // An account with practice of its own keeps it. Adding a guest's strengths to
  // somebody else's would make both wrong.
  const has = async (t: string) => {
    const { count, error } = await db.from(t).select('user_id', { count: 'exact', head: true }).eq('user_id', user.id)
    if (error) throw new Error(`${t}: ${error.message}`)
    return !!count
  }
  try {
    let games = 0
    // The game itself last, so one cut off half way is found again next time.
    for (const t of GAMES) {
      const { data, error } = await db.from(t).update({ user_id: user.id }).eq('user_id', guest).select(t === 'listen_sessions' ? 'deleted_at' : 'user_id')
      if (error) throw new Error(`${t}: ${error.message}`)
      if (t === 'listen_sessions') games = (data as unknown as { deleted_at: string | null }[]).filter(g => !g.deleted_at).length
    }
    // Saved settings, one at a time: a name the account already uses keeps the account's.
    const { data: presets, error: unread } = await db.from('connection_presets').select('id').eq('user_id', guest)
    if (unread) throw new Error(`connection_presets: ${unread.message}`)
    for (const { id } of (presets ?? []) as { id: string }[]) {
      const { error } = await db.from('connection_presets').update({ user_id: user.id }).eq('id', id)
      if (error && error.code !== '23505') throw new Error(`connection_presets: ${error.message}`)
    }
    if (await has('concept_observations') || await has('concept_point_strength')) return NextResponse.json({ moved: 0, games })
    let moved = 0
    for (const t of TABLES) {
      if (await has(t)) continue
      const { data, error } = await db.from(t).update({ user_id: user.id }).eq('user_id', guest).select('user_id')
      if (error) throw new Error(`${t}: ${error.message}`)
      if (t === 'concept_observations') moved = data?.length ?? 0
    }
    return NextResponse.json({ moved, games })
  } catch (e) {
    console.error('[guest]', e)
    return NextResponse.json({ error: 'What you did as a guest could not all be brought over' }, { status: 500 })
  }
}
