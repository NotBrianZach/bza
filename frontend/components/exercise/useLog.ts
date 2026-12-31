'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { exerciseQueries } from '@/lib/queries/exercise'
import { EMPTY, parse, type Entry, type Log } from '@/lib/exercise/log'

const KEY = 'bza-exercise'
/** Said on this page after a change, so every log open on it shows the same. */
const CHANGED = 'bza:exercise-log'
const stored = (): Log | null => { try { return parse(localStorage.getItem(KEY)) } catch { return null } }

/** In place of the one with its id, or after the rest. */
const withEntry = (l: Log, e: Entry): Log =>
  ({ ...l, entries: l.entries.some(x => x.id === e.id) ? l.entries.map(x => (x.id === e.id ? e : x)) : [...l.entries, e] })

/**
 * The log, in the reader's account when they have one and in this browser when
 * they do not. `log` is null until it has been read.
 *
 * In an account, a change is shown once the account has it. In a browser, it is
 * made to what is stored now, not to what this tab last saw, so two tabs do not
 * undo each other; and something unreadable is left as it is.
 *
 * `waiting` is how many are still in this browser from before signing in. They
 * go to the account when asked and not before, as the browser may be shared.
 */
export function useLog() {
  const [log, setLog] = useState<Log | null>(null)
  const [failed, setFailed] = useState('')
  const [where, setWhere] = useState<'account' | 'browser' | null>(null)
  const [waiting, setWaiting] = useState(0)
  const user = useRef<string | null>(null)
  const hasGoal = useRef(false)

  const read = useCallback(async () => {
    try {
      user.current = await exerciseQueries.account()
      if (user.current) {
        const got = await exerciseQueries.load(user.current)
        hasGoal.current = got.goal !== null
        setLog(got.log); setWaiting(stored()?.entries.length ?? 0)
      } else {
        const found = stored()
        if (!found) { setFailed('Your exercise log could not be read from this browser.'); return }
        setLog(found); setWaiting(0)
      }
      setWhere(user.current ? 'account' : 'browser'); setFailed('')
    } catch { setFailed('Your exercise log could not be loaded.') }
  }, [])

  useEffect(() => {
    void read()
    const heard = (e: StorageEvent) => { if (e.key === KEY || e.key === null) void read() }
    // Coming back to it, perhaps after adding something on a phone.
    const seen = () => { if (document.visibilityState === 'visible') void read() }
    const beside = (e: Event) => { if ((e as CustomEvent).detail !== user) void read() }
    window.addEventListener('storage', heard)
    window.addEventListener(CHANGED, beside)
    document.addEventListener('visibilitychange', seen)
    return () => { window.removeEventListener('storage', heard); window.removeEventListener(CHANGED, beside); document.removeEventListener('visibilitychange', seen) }
  }, [read])

  const change = async (how: (log: Log) => Log, send: (user: string) => Promise<void>): Promise<boolean> => {
    try {
      if (user.current) {
        await send(user.current)
        setLog(l => l && how(l))
      } else {
        const now = stored()
        if (!now) throw new Error('unreadable')
        const next = how(now)
        localStorage.setItem(KEY, JSON.stringify(next))
        setLog(next)
      }
      setFailed('')
      // This hook's own ref says who spoke: it has the change already.
      window.dispatchEvent(new CustomEvent(CHANGED, { detail: user }))
      return true
    } catch {
      setFailed(user.current ? 'That was not saved. Check your connection and try again.' : 'This browser would not save that.')
      return false
    }
  }

  return {
    log, failed, where, waiting, read,
    save: (e: Entry) => change(l => withEntry(l, e), () => exerciseQueries.save(e)),
    remove: (id: string) => change(l => ({ ...l, entries: l.entries.filter(e => e.id !== id) }), () => exerciseQueries.remove(id)),
    setGoal: (goal: number) => change(l => ({ ...l, goal }), async u => { await exerciseQueries.setGoal(u, goal); hasGoal.current = true }),
    /** Move this browser's entries to the account. They leave the browser only once the account has them. */
    bringIn: async (): Promise<boolean> => {
      const from = stored()
      if (!user.current || !from) return false
      try {
        await exerciseQueries.bringIn(user.current, from, hasGoal.current)
        const moved = new Set(from.entries.map(e => e.id))
        localStorage.setItem(KEY, JSON.stringify({ goal: EMPTY.goal, entries: (stored()?.entries ?? []).filter(e => !moved.has(e.id)) }))
      } catch { setFailed('Those were not all added. They are still in this browser, so you can try again.'); return false }
      await read()
      return true
    },
  }
}
