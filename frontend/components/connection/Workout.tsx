'use client'

import { useRef, useState } from 'react'
import { useLog } from '../exercise/useLog'
import { ACTIVITIES, dayOf, problem, weeks, type Activity } from '@/lib/exercise/log'

/** Mount only when requested. A long board should not load a log per turn. */
export default function Workout({ turn, label }: { turn: string; label: string }) {
  const [open, setOpen] = useState(false)
  return open ? <LogForm id={'connection-' + turn} label={label} close={() => setOpen(false)} /> :
    <button type="button" className="tap-sm underline" onClick={() => setOpen(true)}>Log workout</button>
}

function LogForm({ id, label, close }: { id: string; label: string; close: () => void }) {
  const { log, save, failed, where, read } = useLog()
  const [activity, choose] = useState<Activity>('Other')
  const [minutes, change] = useState('')
  const [note, describe] = useState(('Connections · ' + label).slice(0, 300))
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const today = dayOf(new Date())
  const entry = { id, day: today, activity, minutes: Number(minutes), note }
  const invalid = problem(entry, today) || !Number.isInteger(entry.minutes)
  const existing = log?.entries.find(e => e.id === id)
  return (
    <section aria-label="Workout for this turn" className="rounded-xl border p-3 text-sm space-y-2">
      {existing ? <p role="status">{existing.activity} · {existing.minutes} min logged on {existing.day}.</p> :
        log ? <form className="flex flex-wrap items-end gap-3" onSubmit={async e => {
          e.preventDefault()
          if (pending.current || invalid) return
          pending.current = true
          setBusy(true)
          try { await save(entry) } finally { pending.current = false; setBusy(false) }
        }}>
          <p className="w-full">What did you do today? Count active minutes only. Saved to {where === 'account' ? 'your account' : 'this browser'}.</p>
          <label>Activity <select className="input" value={activity} onChange={e => choose(e.target.value as Activity)}>
            {ACTIVITIES.map(a => <option key={a}>{a}</option>)}
          </select></label>
          <label>Minutes <input className="input" type="number" required min={1} max={1440} step={1} value={minutes} onChange={e => change(e.target.value)} /></label>
          <label>Note <input className="input" maxLength={300} value={note} onChange={e => describe(e.target.value)} /></label>
          <button className="btn btn-primary" disabled={busy || !!invalid}>Save workout</button>
        </form> : !failed && <p>Loading exercise log…</p>}
      {failed && <p role="alert">{failed} <button type="button" onClick={() => void read()}>Retry</button></p>}
      {log && <p>{weeks(log.entries, today, 1)[0].minutes} of {log.goal} minutes this week</p>}
      <a href="/connect/exercise" target="_blank" rel="noopener noreferrer" className="underline">View or edit exercise log ↗</a>
      <button type="button" className="tap-sm ml-3" disabled={busy} onClick={close}>Close</button>
    </section>
  )
}
