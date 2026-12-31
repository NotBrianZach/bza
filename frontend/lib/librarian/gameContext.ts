import { createClient } from '@supabase/supabase-js'
import { serverData } from '@/lib/supabaseSchema'

/**
 * The reader's saved connection games, for a librarian asked about them.
 *
 * Turns are read only for the games with nothing to give away. The rest keep an
 * answer the player has not found yet, so only their title and length are said.
 */
const OPEN_MODES = new Set(['tag', 'chain', 'translation', 'counterpoint'])
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const TURNS = 12

const short = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
function offering(v: unknown): string {
  const o = (v ?? {}) as Record<string, unknown>
  return [short(o.title, 150), short(o.attribution, 100), short(o.medium, 40)].filter(Boolean).join(', ') || 'something not recorded'
}

export interface SavedTurn {
  turn_index: number; move_by: string | null; legal: boolean | null
  move_offering: unknown; reply_offering: unknown
  relation: string | null; reading: string | null; carried: string | null; lost: string | null
}

export function describeTurn(t: SavedTurn): string {
  const move = `- Turn ${t.turn_index}: the ${t.move_by === 'partner' ? 'partner' : 'player'} offered ${offering(t.move_offering)}.`
  const why = short(t.reading, 500)
  // A refused move answered nothing and is not a link in the chain.
  if (t.legal === false) return `${move} THIS MOVE WAS REFUSED and is not part of the chain.${why ? ` The ruling: ${why}` : ''}`
  return [
    move, t.reply_offering ? `The reply was ${offering(t.reply_offering)}.` : '',
    t.relation ? `Connection: ${short(t.relation, 80)}.` : '', why ? `The ruling: ${why}` : '',
    t.carried ? `Carried over: ${short(t.carried)}` : '', t.lost ? `Lost: ${short(t.lost)}` : '',
  ].filter(Boolean).join(' ')
}

export async function gameContext(userId: string, gameId?: unknown): Promise<string> {
  try {
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      ...serverData, auth: { persistSession: false, autoRefreshToken: false },
    })
    const mine = () => db.from('listen_sessions').select('id, title, mode, status, turn_count')
      .eq('user_id', userId).is('deleted_at', null)

    if (!gameId) {
      const { data, error } = await mine().order('updated_at', { ascending: false }).limit(TURNS)
      if (error) throw error
      if (!data?.length) return 'SAVED GAMES: they have no saved connection games.'
      return [`SAVED GAMES, newest first (at most ${TURNS}). Only this list is loaded, not what was played:`,
        ...data.map(g => `- "${short(g.title, 150)}" (${g.mode}, ${g.turn_count} turns)`)].join('\n')
    }

    if (typeof gameId !== 'string' || !UUID.test(gameId)) throw new Error('not a game id')
    const { data: game, error } = await mine().eq('id', gameId).maybeSingle()
    if (error || !game) throw error ?? new Error('no such game')
    const head = `THE GAME THEY HAVE OPEN: "${short(game.title, 150)}" (${game.mode}, ${game.turn_count} turns).`
    if (!OPEN_MODES.has(game.mode)) return `${head} What was played is not loaded, because this kind of game has an answer to find. Do not guess at it.`

    const turns = await db.from('listen_turns')
      .select('turn_index, move_by, legal, move_offering, reply_offering, relation, reading, carried, lost')
      .eq('session_id', game.id).eq('user_id', userId).order('turn_index', { ascending: false }).limit(TURNS)
    if (turns.error) throw turns.error
    return [`${head} Its last ${TURNS} turns at most, as saved. A game can branch, so these may not all be on the branch they are looking at. The rulings are the game's own; do not make new ones.`,
      ...((turns.data ?? []) as SavedTurn[]).reverse().map(describeTurn)].join('\n')
  } catch (e) {
    console.error('[librarian] could not read saved games:', e)
    return 'SAVED GAMES: could not be loaded. Say so if asked, and do not guess what was played.'
  }
}
