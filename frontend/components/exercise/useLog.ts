'use client'

import { useCallback, useEffect, useState } from 'react'
import { parse, type Log } from '@/lib/exercise/log'

const KEY = 'bza-exercise'

/**
 * The log, kept in this browser. `log` is null until it has been read.
 * A change is made to what is stored now, not to what this tab last saw, so two
 * tabs do not undo each other. Something unreadable is left as it is.
 */
export function useLog() {
  const [log, setLog] = useState<Log | null>(null)
  const [failed, setFailed] = useState('')
  const read = useCallback(() => {
    let found: Log | null = null
    try { found = parse(localStorage.getItem(KEY)) } catch {}
    if (found) setLog(found)
    else setFailed('Your exercise log could not be read from this browser.')
    return found
  }, [])
  useEffect(() => {
    read()
    const heard = (e: StorageEvent) => { if (e.key === KEY || e.key === null) read() }
    window.addEventListener('storage', heard)
    return () => window.removeEventListener('storage', heard)
  }, [read])
  const change = (how: (log: Log) => Log): boolean => {
    const now = read()
    if (!now) return false
    const next = how(now)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { setFailed('This browser would not save that.'); return false }
    setFailed(''); setLog(next)
    return true
  }
  return { log, failed, change }
}
