/**
 * The exercise log: what is in it and what the numbers say. Pure.
 *
 * Days are 'YYYY-MM-DD' in the reader's own time zone, never a UTC instant: a
 * run at 11pm belongs to that evening wherever it is read back.
 */
export const ACTIVITIES = ['Walk', 'Run', 'Cycle', 'Swim', 'Strength', 'Yoga', 'Sport', 'Other'] as const
export type Activity = (typeof ACTIVITIES)[number]
export const HAS_DISTANCE: Activity[] = ['Walk', 'Run', 'Cycle', 'Swim']

export interface Entry { id: string; day: string; activity: Activity; minutes: number; km?: number; note?: string }
export interface Log { goal: number; entries: Entry[] }

/** 150 minutes a week is what the World Health Organization advises adults as a minimum. */
export const EMPTY: Log = { goal: 150, entries: [] }

const pad = (n: number) => String(n).padStart(2, '0')
export const dayOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
/** Noon, so that no clock change can move it to another day. */
export const dateOf = (day: string) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, 12) }
export const addDays = (day: string, n: number) => { const d = dateOf(day); d.setDate(d.getDate() + n); return dayOf(d) }
/** The Monday of that week. */
export const weekOf = (day: string) => addDays(day, -((dateOf(day).getDay() + 6) % 7))

const isDay = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && dayOf(dateOf(s)) === s
const between = (n: unknown, low: number, high: number): n is number => typeof n === 'number' && Number.isFinite(n) && n >= low && n <= high

/** What is wrong with it, or null. */
export function problem(e: Omit<Entry, 'id'>, today: string): string | null {
  if (!ACTIVITIES.includes(e.activity)) return 'Pick an activity.'
  if (!isDay(e.day)) return 'Pick a day.'
  if (e.day > today) return 'That day has not happened yet.'
  if (!between(e.minutes, 1, 1440)) return 'Say how many minutes, from 1 to 1440.'
  if (e.km !== undefined && !between(e.km, 0.01, 2000)) return 'The distance should be more than 0 km and at most 2000 km.'
  return null
}

/** Reads what was stored. One bad entry is dropped, not the whole log. Null if it is not a log at all. */
export function parse(text: string | null): Log | null {
  if (!text) return { ...EMPTY, entries: [] }
  let raw: any
  try { raw = JSON.parse(text) } catch { return null }
  if (!raw || !Array.isArray(raw.entries)) return null
  const entries = raw.entries.filter((e: any) => e && typeof e.id === 'string' && !problem(e, '9999-12-31'))
  return { goal: between(raw.goal, 1, 10080) ? raw.goal : EMPTY.goal, entries }
}

export const newestFirst = (entries: Entry[]) => entries.map((e, i) => ({ e, i })).sort((a, b) => b.e.day.localeCompare(a.e.day) || b.i - a.i).map(x => x.e)

export interface Week { start: string; minutes: number; sessions: number }
/** The last `n` weeks, oldest first, the quiet ones included. The last is this week. */
export function weeks(entries: Entry[], today: string, n: number): Week[] {
  const all = new Map<string, Week>()
  const now = weekOf(today)
  for (let i = n - 1; i >= 0; i--) { const start = addDays(now, -7 * i); all.set(start, { start, minutes: 0, sessions: 0 }) }
  for (const e of entries) { const w = all.get(weekOf(e.day)); if (w) { w.minutes += e.minutes; w.sessions++ } }
  return [...all.values()]
}

/**
 * Weeks in a row that met the goal. Weeks and not days, so that a rest day
 * costs nothing; and this week counts once it is met but breaks nothing before.
 */
export function run(log: Log, today: string): number {
  const by = new Map<string, number>()
  for (const e of log.entries) by.set(weekOf(e.day), (by.get(weekOf(e.day)) ?? 0) + e.minutes)
  const met = (w: string) => (by.get(w) ?? 0) >= log.goal
  let week = weekOf(today), n = 0
  if (!met(week)) week = addDays(week, -7)
  while (met(week)) { n++; week = addDays(week, -7) }
  return n
}

export const duration = (m: number) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`)
