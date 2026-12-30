'use client'

import { useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Pencil, Trash2 } from 'lucide-react'
import { ACTIVITIES, HAS_DISTANCE, dateOf, dayOf, duration, newestFirst, problem, run, weeks, type Activity, type Entry } from '@/lib/exercise/log'
import { useLog } from './useLog'
import WeekChart from './WeekChart'

const box = 'rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800/40'
const field = 'input text-base sm:text-sm'
const FIRST = 15
const dayWords = (day: string) => dateOf(day).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

export default function ExerciseTracker() {
  const { log, failed, where, waiting, read, save: keep, remove: drop, setGoal: putGoal, bringIn } = useLog()
  const [form, setForm] = useState({ activity: 'Walk' as Activity, minutes: '30', km: '', day: '', note: '' })
  const [editing, setEditing] = useState<string | null>(null)
  const [wrong, setWrong] = useState('')
  const [said, setSaid] = useState('')
  const [undo, setUndo] = useState<Entry | null>(null)
  const [all, setAll] = useState(false)
  const [goal, setGoal] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  /** The next one's id, kept through a failed try so that trying again cannot add it twice. */
  const next = useRef(newId())
  const doing = async (what: () => Promise<boolean>) => { setBusy(true); try { return await what() } finally { setBusy(false) } }

  if (!log) return failed ? <p role="alert" className="text-sm">{failed} <button type="button" className="underline" onClick={() => void read()}>Try again</button></p> : <div className="h-64 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
  // Read on every draw, so a page left open past midnight does not keep yesterday.
  const today = dayOf(new Date())
  const shown = weeks(log.entries, today, 8), now = shown[7], row = run(log, today)
  const list = newestFirst(log.entries)
  const far = HAS_DISTANCE.includes(form.activity)
  const set = (patch: Partial<typeof form>) => setForm(f => ({ ...f, ...patch }))

  const save = async (ev: FormEvent) => {
    ev.preventDefault()
    if (busy) return
    const entry: Omit<Entry, 'id'> = {
      day: form.day || today, activity: form.activity, minutes: Math.round(Number(form.minutes)),
      ...(far && form.km.trim() ? { km: Number(form.km) } : {}),
      ...(form.note.trim() ? { note: form.note.trim() } : {}),
    }
    const bad = problem(entry, today)
    setWrong(bad ?? '')
    if (bad) return
    if (!await doing(() => keep({ ...entry, id: editing ?? next.current }))) return
    if (!editing) next.current = newId()
    setSaid(editing ? 'Changed.' : `Added: ${entry.activity.toLowerCase()}, ${duration(entry.minutes)}.`)
    setUndo(null); setEditing(null); set({ km: '', note: '', day: '' })
  }
  const edit = (e: Entry) => {
    setEditing(e.id); setWrong(''); setSaid('')
    setForm({ activity: e.activity, minutes: String(e.minutes), km: e.km === undefined ? '' : String(e.km), day: e.day, note: e.note ?? '' })
    document.getElementById('exercise-form')?.scrollIntoView({ block: 'center' })
  }
  const remove = async (e: Entry) => {
    if (busy || !await doing(() => drop(e.id))) return
    if (editing === e.id) setEditing(null)
    setUndo(e); setSaid('Deleted.')
  }
  const keepGoal = async () => {
    const n = Math.round(Number(goal))
    if (!(n >= 1 && n <= 10080) || await doing(() => putGoal(n))) setGoal(null)
  }

  return (
    <div className="space-y-6 text-gray-900 dark:text-gray-100">
      {waiting > 0 && (
        <section aria-label="From before you signed in" className={`${box} flex flex-wrap items-center gap-3 text-sm`}>
          <p className="min-w-0 flex-1 basis-60">{waiting === 1 ? 'One entry is' : `${waiting} entries are`} still in this browser from before you signed in.</p>
          <button type="button" className="tap-sm" disabled={busy} onClick={async () => { if (await doing(bringIn)) setSaid('Added to your account.') }}>Add to my account</button>
        </section>
      )}
      <section aria-label="This week" className={box}>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 className="text-sm text-gray-600 dark:text-gray-300">This week</h2>
            <p className="text-3xl font-bold">{duration(now.minutes)}</p>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-300">
            {goal === null
              ? <p>{now.minutes >= log.goal ? 'Goal met' : `${duration(log.goal - now.minutes)} to go`} of {duration(log.goal)} <button type="button" className="ml-1 underline" onClick={() => setGoal(String(log.goal))}>Change goal</button></p>
              : <form className="flex items-center gap-2" onSubmit={e => { e.preventDefault(); void keepGoal() }}>
                  <label className="flex items-center gap-2">Minutes a week <input type="number" min={1} max={10080} required autoFocus value={goal} onChange={e => setGoal(e.target.value)} className={`${field} !w-24`} /></label>
                  <button className="tap-sm">Save</button>
                </form>}
            {row > 0 && <p>{row} week{row === 1 ? '' : 's'} in a row at your goal</p>}
          </div>
        </div>
        <div className="mt-4"><WeekChart weeks={shown} goal={log.goal} /></div>
      </section>

      <form id="exercise-form" onSubmit={save} noValidate className={box}>
        <h2 className="text-base font-semibold">{editing ? 'Change this one' : 'Add exercise'}</h2>
        <div role="group" aria-label="Activity" className="mt-3 flex flex-wrap gap-1.5">
          {ACTIVITIES.map(a => (
            <button key={a} type="button" aria-pressed={form.activity === a} onClick={() => set({ activity: a })}
              className={`min-h-[40px] rounded-full border px-3 text-sm ${form.activity === a ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300 dark:border-gray-600'}`}>{a}</button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="text-sm">Minutes<input type="number" inputMode="numeric" min={1} max={1440} value={form.minutes} onChange={e => set({ minutes: e.target.value })} className={field} /></label>
          {far && <label className="text-sm">Distance, km<input type="number" inputMode="decimal" min={0} step="any" value={form.km} onChange={e => set({ km: e.target.value })} placeholder="Optional" className={field} /></label>}
          <label className="text-sm">Day<input type="date" max={today} value={form.day || today} onChange={e => set({ day: e.target.value })} className={field} /></label>
          <label className="col-span-2 text-sm sm:col-span-4">Note<input value={form.note} maxLength={300} onChange={e => set({ note: e.target.value })} placeholder="Optional: sets and weights, the route, how it felt" className={field} /></label>
        </div>
        {(wrong || failed) && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">{wrong || failed}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" disabled={busy}>{editing ? 'Save' : 'Add'}</button>
          {editing && <button type="button" className="text-sm underline" onClick={() => { setEditing(null); setWrong(''); set({ km: '', note: '', day: '' }) }}>Cancel</button>}
          <p role="status" className="text-sm text-gray-600 dark:text-gray-300">{said}</p>
          {undo && <button type="button" className="text-sm underline" disabled={busy} onClick={async () => { if (await doing(() => keep(undo))) { setUndo(null); setSaid('Put back.') } }}>Undo</button>}
        </div>
      </form>

      <section aria-label="What you have done">
        {list.length > 0 && <h2 className="text-base font-semibold">What you have done</h2>}
        <ul className="mt-2 divide-y divide-gray-200 dark:divide-gray-700">
          {(all ? list : list.slice(0, FIRST)).map(e => (
            <li key={e.id} className="flex items-center gap-2 py-2">
              <div className="min-w-0 flex-1">
                <p className="text-sm"><span className="font-medium">{e.activity}</span> {duration(e.minutes)}{e.km !== undefined && `, ${e.km} km`}</p>
                <p className="break-words text-xs text-gray-600 dark:text-gray-300">{dayWords(e.day)}{e.note && `. ${e.note}`}</p>
              </div>
              <button type="button" className="tap-icon" onClick={() => edit(e)} aria-label={`Change ${e.activity}, ${dayWords(e.day)}`}><Pencil size={16} /></button>
              <button type="button" className="tap-icon" onClick={() => remove(e)} aria-label={`Delete ${e.activity}, ${dayWords(e.day)}`}><Trash2 size={16} /></button>
            </li>
          ))}
        </ul>
        {!all && list.length > FIRST && <button type="button" className="mt-2 text-sm underline" onClick={() => setAll(true)}>Show all {list.length}</button>}
        <p className="mt-3 text-xs text-gray-600 dark:text-gray-300">{where === 'account' ? 'Kept in your account, on every device you sign in on. Only you can see it.'
          : <>Kept in this browser only: it will not appear on your other devices, and clearing your browsing data deletes it. <Link href="/auth/login" className="underline">Sign in</Link> to keep it in your account.</>}</p>
      </section>
    </div>
  )
}
