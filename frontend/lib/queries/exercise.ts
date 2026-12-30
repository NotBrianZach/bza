import { supabase } from '@/lib/supabase'
import { EMPTY, parse, type Entry, type Log } from '@/lib/exercise/log'

/** The exercise log of a signed-in reader. RLS scopes every call to them. Everything here throws if it did not happen. */

const COLUMNS = 'id, day, activity, minutes, km, note'
const PAGE = 1000
type Failed = { message: string } | null
const must = (error: Failed) => { if (error) throw new Error(error.message) }
const row = (e: Entry) => ({ id: e.id, day: e.day, activity: e.activity, minutes: e.minutes, km: e.km ?? null, note: e.note ?? null })

const prefsOf = async (id: string) => {
  const { data, error } = await supabase.from('profiles').select('prefs').eq('id', id).single()
  must(error)
  return (data!.prefs ?? {}) as Record<string, unknown>
}

export const exerciseQueries = {
  /** The reader's id, or null when there is no account to keep things in. An anonymous session is not one. */
  async account(): Promise<string | null> {
    const { data: { session } } = await supabase.auth.getSession()
    return session?.user?.email ? session.user.id : null
  },

  /** `goal` is null if they never set one here. */
  async load(user: string): Promise<{ log: Log; goal: number | null }> {
    const rows: Record<string, unknown>[] = []
    const [prefs] = await Promise.all([prefsOf(user), (async () => {
      for (;;) {
        const { data, error } = await supabase.from('exercise_entries').select(COLUMNS)
          .order('created_at').order('id').range(rows.length, rows.length + PAGE - 1)
        must(error)
        rows.push(...data!)
        if (data!.length < PAGE) return
      }
    })()])
    const entries = rows.map(r => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== null)))
    const log = parse(JSON.stringify({ goal: prefs.exercise_goal, entries }))!
    return { log, goal: prefs.exercise_goal === undefined ? null : log.goal }
  },

  async save(e: Entry): Promise<void> {
    must((await supabase.from('exercise_entries').upsert(row(e), { onConflict: 'user_id,id' })).error)
  },

  async remove(id: string): Promise<void> {
    must((await supabase.from('exercise_entries').delete().eq('id', id)).error)
  },

  async setGoal(user: string, goal: number): Promise<void> {
    // Read first, and stop if that fails: the other preferences are in the same value.
    const prefs = await prefsOf(user)
    const { error } = await supabase.from('profiles').update({ prefs: { ...prefs, exercise_goal: goal } }).eq('id', user).select('id').single()
    must(error)
  },

  /** What this browser had kept. One already there is left as it is. */
  async bringIn(user: string, from: Log, hasGoal: boolean): Promise<void> {
    if (from.entries.length) {
      must((await supabase.from('exercise_entries').upsert(from.entries.map(row), { onConflict: 'user_id,id', ignoreDuplicates: true })).error)
    }
    if (!hasGoal && from.goal !== EMPTY.goal) await exerciseQueries.setGoal(user, from.goal)
  },
}
