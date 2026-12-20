import { createClient } from '@supabase/supabase-js'
import { serverData } from '@/lib/supabaseSchema'

/** Only exchange modes with public-facing readings. Never inspect hidden puzzle keys,
 * world state, tuning, or unrevealed solutions, even when using the service role. */
const EXCHANGE_MODES = new Set(['tag', 'chain', 'translation', 'counterpoint'])
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const short = (value: unknown, max = 300) => typeof value === 'string' ? value.slice(0, max) : ''
function offering(value: unknown) {
  if (!value || typeof value !== 'object') return '(no stored offering)'
  const o = value as Record<string, unknown>
  return [short(o.title, 150), short(o.attribution, 100), short(o.medium, 40), short(o.framing, 150)].filter(Boolean).join(' / ') || '(no stored offering)'
}

export async function loadGameContext(userId: string, gameId: unknown): Promise<string> {
  try {
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      ...serverData, auth: { persistSession: false, autoRefreshToken: false },
    })
    const owned = () => db.from('listen_sessions').select('id, title, mode, status, turn_count')
      .eq('user_id', userId).is('deleted_at', null)
    if (!gameId) {
      const { data, error } = await owned().order('updated_at', { ascending: false }).limit(12)
      if (error) throw error
      return ['GAME CONTEXT: recent saved games (up to 12; no game selected).',
        ...(data ?? []).map(g => `- ${short(g.title)} (${g.mode}, ${g.status}, ${g.turn_count} stored turns)`),
        'Only this recent list is loaded, not individual exchanges.'].join('\n')
    }
    if (typeof gameId !== 'string' || !UUID.test(gameId)) return 'GAME CONTEXT: game id unavailable; no game loaded.'
    const { data: game, error } = await owned().eq('id', gameId).maybeSingle()
    if (error || !game) return 'GAME CONTEXT: selected game could not be loaded. Do not guess at it.'
    const lines = [`GAME CONTEXT: ${short(game.title)} (${game.mode}, ${game.status}); ${game.turn_count} stored turns.`]
    if (!EXCHANGE_MODES.has(game.mode)) {
      return [...lines, 'Only metadata is loaded for this mode; moves and puzzle state are not available.'].join('\n')
    }
    const { data: turns, error: turnError } = await db.from('listen_turns')
      .select('id, parent_turn_id, turn_index, move_by, move_offering, reply_offering, relation, reading, carried, lost')
      .eq('session_id', game.id).eq('user_id', userId).order('turn_index', { ascending: false }).limit(12)
    if (turnError) return [...lines, 'Exchanges could not be loaded.'].join('\n')
    lines.push('Up to 12 most recently created exchanges, possibly from DIFFERENT branches; the selected branch or current unsaved turn is not known. Interpretations are the stored rulings, not new rulings.')
    const rows = turns ?? []
    const byId = new Map(rows.map(t => [t.id, t.turn_index]))
    for (const t of [...rows].reverse()) {
      const parent = t.parent_turn_id ? byId.get(t.parent_turn_id) ?? 'outside sample' : 'none'
      lines.push(`- Turn ${t.turn_index} (parent: ${parent}): ${t.move_by === 'partner' ? 'partner' : 'player'} offered ${offering(t.move_offering)}; reply ${offering(t.reply_offering)}. Stored relation: ${short(t.relation, 80) || 'unavailable'}. Reading: ${short(t.reading, 500) || 'unavailable'}. Carried: ${short(t.carried)}. Lost: ${short(t.lost)}.`)
    }
    return lines.join('\n')
  } catch {
    return 'GAME CONTEXT: could not be loaded. Do not invent exchanges.'
  }
}
