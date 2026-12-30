import { supabase } from '@/lib/supabase'
import type { Cloud } from '@/lib/games/arcade'

const must = (error: { message: string } | null) => { if (error) throw new Error(error.message) }
const WEEK = 7 * 86_400_000

/** Who is signed in, or null when there is no account to keep saves in. A guest has none. */
export async function player(): Promise<{ user: string; fresh: boolean } | null> {
  const { data: { session } } = await supabase.auth.getSession()
  const u = session?.user
  return u?.email ? { user: u.id, fresh: Date.now() - Date.parse(u.created_at) < WEEK } : null
}

/** RLS scopes every call to the player. Each throws if it did not happen. */
export const gameSaves: Cloud = {
  async list(game) {
    const { data, error } = await supabase.from('game_saves').select('slot, rev, mark').eq('game', game)
    must(error)
    return data!
  },
  async read(game, slot) {
    const { data, error } = await supabase.from('game_saves').select('rev, data').eq('game', game).eq('slot', slot).single()
    must(error)
    return data!
  },
  async write(game, slot, was, mark, data) {
    const row = { rev: was + 1, mark, data, updated_at: new Date().toISOString() }
    if (!was) {
      const { error } = await supabase.from('game_saves').insert({ game, slot, ...row })
      if (error?.code === '23505') return false
      must(error)
      return true
    }
    const { data: done, error } = await supabase.from('game_saves').update(row).eq('game', game).eq('slot', slot).eq('rev', was).select('rev')
    must(error)
    return done!.length === 1
  },
}
