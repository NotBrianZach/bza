import { createClient } from '@supabase/supabase-js'
import { EVENTS, funnel, type Logged } from './funnel'
import { serverData } from './supabaseSchema'

const PAGE = 1000
/** A Worker may only make about 50 requests for one of its own. */
const MOST_PAGES = 30

/** Where new visitors stopped in the last so many days. Totals only: no browser or person is named. */
export async function readFunnel(asked: number) {
  const days = asked >= 1 && asked <= 365 ? Math.trunc(asked) : 30
  const since = new Date(Date.now() - days * 86_400_000).toISOString()
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { ...serverData })
  const rows: Logged[] = []
  let more = true
  for (let p = 0; more && p < MOST_PAGES; p++) {
    // Newest first, so if it is ever too many it is the oldest that are left out.
    const { data, error } = await db.from('analytics_events').select('session_id, event_name, props, user_agent, created_at')
      .in('event_name', EVENTS).gte('created_at', since).order('id', { ascending: false }).range(p * PAGE, p * PAGE + PAGE - 1)
    if (error) throw new Error(error.message)
    rows.push(...(data as Logged[]))
    more = data.length === PAGE
  }
  const { data: first } = await db.from('analytics_events').select('created_at').eq('event_name', 'visit').order('id').limit(1)
  return { days, ...funnel(rows, since), started: (first?.[0] as { created_at: string } | undefined)?.created_at ?? null, cutShort: more }
}
