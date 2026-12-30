import { readTurns, type Said } from './clifford'

/** How far a visitor got with the demo, in this browser only. */
export interface DemoProgress {
  said: Said[]
  /** They have seen what the author says. */
  shown: boolean
  /** They asked to keep it. It is added to their library once they have an account. */
  keep: boolean
}
const KEY = 'bza-demo'
const FRESH: DemoProgress = { said: [], shown: false, keep: false }

export function readDemo(): DemoProgress {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<DemoProgress> | null
    if (!p) return FRESH
    // The last thing said can be the tutor's, which readTurns refuses as an answer.
    const said = Array.isArray(p.said) ? p.said.filter(t => readTurns([{ who: 'you', text: t?.text }]) && (t.who === 'you' || t.who === 'tutor')) : []
    return { said, shown: p.shown === true, keep: p.keep === true }
  } catch { return FRESH }
}
export function saveDemo(p: DemoProgress): void {
  try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* private mode: it lasts as long as the page */ }
}
export function clearDemo(): void {
  try { localStorage.removeItem(KEY) } catch { /* nothing kept */ }
}
