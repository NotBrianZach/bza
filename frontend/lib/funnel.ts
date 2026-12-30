/**
 * Where new visitors stop, counted from analytics events. Pure.
 *
 * A visitor is a browser. Only one that first arrived signed out, inside the time
 * asked about, is counted, so the people who already have accounts are not.
 */
export interface Logged { session_id: string | null; event_name: string; props: Record<string, unknown> | null; user_agent: string | null; created_at: string }

const TRIED = {
  demo_answered: 'Answered the demo question', learn_answered: 'Answered a maths problem', tutor_answered: 'Talked to the maths tutor',
  connection_game_started: 'Started a connection game', book_open: 'Opened a book', book_upload: 'Added a book',
} as const
const SIGNED = 'signup_completed'

export const STEPS = [
  { id: 'arrived', name: 'Arrived', events: ['visit'] },
  { id: 'tried', name: 'Tried something', events: Object.keys(TRIED) },
  { id: 'opened', name: 'Opened the sign-up page', events: ['signup_opened'] },
  { id: 'sent', name: 'Sent the sign-up form', events: ['signup_google', SIGNED] },
  { id: 'ready', name: 'Got into their account', events: ['account_ready'] },
  { id: 'book', name: 'Had a book in it', events: ['account_book'] },
] as const

export const EVENTS: string[] = [...new Set(STEPS.flatMap(s => [...s.events]))]

const ROBOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|python|curl|wget|facebookexternalhit/i

export interface Funnel {
  steps: { id: string; name: string; visitors: number }[]
  tried: { name: string; visitors: number }[]
  from: { name: string; visitors: number }[]
}

export function funnel(rows: Logged[], since: string): Funnel {
  const by = new Map<string, Logged[]>()
  for (const r of rows) if (r.session_id && !ROBOT.test(r.user_agent ?? '')) by.set(r.session_id, [...(by.get(r.session_id) ?? []), r])
  const reached = STEPS.map(() => 0)
  const tried = new Map<string, number>(), from = new Map<string, number>()
  const add = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1)
  for (const all of by.values()) {
    all.sort((a, b) => (a.created_at < b.created_at ? -1 : 1))
    const first = all.find(r => r.event_name === 'visit')
    // `new` is false for a browser that was here before visits were written down.
    if (!first || first.props?.signed_in !== false || first.props?.new === false || first.created_at < since) continue
    const did = new Set(all.map(r => r.event_name))
    // Somebody at a later step has passed the earlier ones, whichever way they came.
    let furthest = 0
    STEPS.forEach((s, i) => { if (s.events.some(e => did.has(e))) furthest = i })
    for (let i = 0; i <= furthest; i++) reached[i]++
    for (const [e, name] of Object.entries(TRIED)) if (did.has(e)) add(tried, name)
    add(from, typeof first.props?.from === 'string' && first.props.from ? first.props.from : 'Typed in, or not said')
  }
  const list = (m: Map<string, number>) => [...m].map(([name, visitors]) => ({ name, visitors })).sort((a, b) => b.visitors - a.visitors || a.name.localeCompare(b.name))
  return { steps: STEPS.map((s, i) => ({ id: s.id, name: s.name, visitors: reached[i] })), tried: list(tried), from: list(from).slice(0, 8) }
}
