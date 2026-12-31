'use client'

import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import { choices, clock, cueCommand, summary, timing, type Done, type Effort, type Setup } from '@/lib/exercise/guided'
import { dayOf, weeks } from '@/lib/exercise/log'
import { useLog } from '../exercise/useLog'
import type { MoveDraft } from './OfferingPicker'
import type { VoiceControl } from './useVoiceControl'

type Props = {
  enabled: boolean
  medium?: MoveDraft['medium']
  target?: string
  focus: string | null
  busy: boolean
  voice: VoiceControl
  command: MutableRefObject<((line: string) => boolean) | null>
  /** Whether the turn landed, so one that did not can be tried again. */
  play: (move: MoveDraft) => Promise<boolean>
}
type Phase = 'setup' | 'warm' | 'move' | 'rest' | 'cool' | 'summary'
const button = 'tap min-h-[44px] px-3 disabled:opacity-40'
const primary = 'btn btn-primary min-h-[48px]'
const initial: Setup = { minutes: 10, pace: 'Steady', chair: false, avoid: 'None' }

export default function GuidedWorkout(props: Props) {
  const [open, setOpen] = useState(false)
  if (!open) return props.enabled ? (
    <button type="button" onClick={() => setOpen(true)} className={button}>
      Guided workout · 10–30 min
    </button>
  ) : null
  return <Session {...props} close={() => setOpen(false)} />
}

function Session({ enabled, medium, target, focus, busy, voice, command, play, close }: Props & { close: () => void }) {
  const [setup, setSetup] = useState(initial)
  const [phase, setPhase] = useState<Phase>('setup')
  const [round, setRound] = useState(1)
  const [extra, setExtra] = useState(0)
  const [index, setIndex] = useState(0)
  const [done, setDone] = useState<Done[]>([])
  const [confirmed, setConfirmed] = useState(false)
  const [late, setLate] = useState(false)
  const [offered, setOffered] = useState(false)
  const [source, setSource] = useState({ focus, target })
  const [cues, setCues] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [paused, setPaused] = useState(false)
  const deadline = useRef(0)
  const lastCue = useRef('')
  const options = choices(setup)
  const move = options[index % options.length]
  const plan = timing(setup)
  const rounds = plan.rounds + extra
  const active = phase !== 'setup' && phase !== 'summary'
  const title = phase === 'warm' ? 'Warm up' : phase === 'cool' ? 'Cool down' :
    phase === 'rest' ? 'Recover' : move.title
  const cue = phase === 'warm' ? 'Start slowly with ' + move.title + '. ' + move.cue :
    phase === 'cool' ? 'Slow down gradually. Rest when you are ready.' :
    phase === 'rest' ? 'What changed when you turned the idea into movement?' : move.cue

  function begin(next: Phase, duration: number) {
    deadline.current = Date.now() + duration * 1000
    setPhase(next)
    setSeconds(duration)
    setPaused(false)
    if (next === 'move') {
      setSource({ focus, target })
      setLate(false)
      setConfirmed(false)
      setOffered(false)
    }
  }

  function nextRound() {
    if (round >= rounds) return begin('cool', 60)
    setRound(r => r + 1)
    setIndex(i => i + 1)
    begin('move', plan.work)
  }

  function pause(value: boolean) {
    if (!value) deadline.current = Date.now() + seconds * 1000
    if (value && cues) voice.hush()
    setPaused(value)
  }

  function swap() {
    setIndex(i => i + 1)
    begin('move', plan.work)
  }

  function easier() {
    setSetup(s => ({ ...s, pace: 'Easy' }))
    begin('move', 40)
    setPaused(true)
  }

  function confirm(effort: Effort) {
    if (confirmed || paused) return
    setDone(list => [...list, { movement: move, seconds: plan.work, effort }])
    setLate(seconds === 0)
    setConfirmed(true)
  }

  // A hidden tab never earns time. The deadline prevents interval drift.
  useEffect(() => {
    if (!active || paused) return
    function hide() { if (document.hidden) setPaused(true) }
    const timer = setInterval(() => setSeconds(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))), 250)
    document.addEventListener('visibilitychange', hide)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [active, paused])

  useEffect(() => {
    if (!active || paused || seconds > 0 || document.hidden) return
    if (phase === 'warm') begin('move', plan.work)
    else if (phase === 'move') begin('rest', plan.rest)
    else if (phase === 'cool') begin('summary', 0)
    else if (phase === 'rest' && confirmed && !late && !busy) nextRound()
  })

  useEffect(() => {
    const key = [round, phase, title, seconds <= 3 ? seconds : 'start'].join('/')
    if (!active || paused || !seconds || !cues || lastCue.current === key || voice.speaking) return
    lastCue.current = key
    if (seconds === 3) voice.say('Three seconds left.')
    else if (seconds > 3) voice.say(title + '. ' + cue)
  })

  // Use the board's microphone and its echo protection. No second recognizer.
  useEffect(() => {
    command.current = line => {
      if (!active) return false
      switch (cueCommand(line)) {
        case 'pause': pause(true); return true
        case 'resume': pause(false); return true
        case 'swap': if (phase === 'move') swap(); return true
        case 'easier': if (phase === 'move') easier(); return true
        case 'repeat': if (phase === 'rest') setExtra(n => n + 1); return true
        default: return false
      }
    }
    return () => { command.current = null }
  })

  async function offer() {
    if (!medium || offered || busy || !confirmed || source.focus !== focus || !enabled) return
    setOffered(true)
    const landed = await play({
      medium, composed: { title: move.title, steps: [move.cue], intent: 'shown' },
      framing: move.link + (source.target ? ' in response to ' + source.target.slice(0, 90) : '') + '.',
    })
    if (!landed) setOffered(false)
  }

  return (
    <section aria-label="Guided workout" className="my-4 rounded-2xl border border-teal-500/50 bg-teal-50 p-4 text-slate-900 dark:bg-slate-900 dark:text-slate-100 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <strong>Guided workout · {setup.minutes + extra * 2} min</strong>
        {active ? <button type="button" className={button} onClick={() => { if (cues) voice.hush(); begin('summary', 0) }}>End workout</button>
          : <button type="button" className={button} onClick={close}>Close</button>}
      </div>
      {phase === 'setup' && (
        <div className="space-y-3">
          <p>Use movement to answer the current turn. Skip any prompt or keep playing without moving.</p>
          <div className="flex flex-wrap gap-3">
            {([
              ['minutes', 'Minutes', [10, 20, 30]], ['pace', 'Pace', ['Easy', 'Steady', 'Brisk']],
              ['avoid', 'Avoid using', ['None', 'Arms', 'Legs']],
            ] as const).map(([key, label, values]) => (
              <label key={key}>{label}
                <select className="input block" value={setup[key]} onChange={e => setSetup({
                  ...setup, [key]: key === 'minutes' ? Number(e.target.value) : e.target.value,
                })}>
                  {values.map(value => <option key={value}>{value}</option>)}
                </select>
              </label>
            ))}
          </div>
          <label className="block"><input type="checkbox" checked={setup.chair} onChange={e => setSetup({ ...setup, chair: e.target.checked })} /> Seated only · otherwise no equipment needed</label>
          <p>1 min warm-up · {plan.rounds} rounds of {plan.work}s moving and {plan.rest}s rest · 1 min cool-down</p>
          <button type="button" disabled={!enabled} className={primary} onClick={() => begin('warm', 60)}>Start on this board</button>
        </div>
      )}
      {active && (
        <>
          <p className="mt-3 text-sm">Round {round} of {rounds} · {setup.pace}{setup.chair && ' · Seated'}</p>
          <h3 className="mt-2 text-2xl font-semibold">{title}</h3>
          <div role="timer" className="my-2 text-6xl font-bold tabular-nums">{clock(seconds)}</div>
          <p className="text-lg">{cue}</p>
          {(phase === 'move' || phase === 'rest') && (
            <p className="my-2 rounded-xl bg-white/70 p-3 dark:bg-black/20">
              {move.link} {source.target ? <>in <strong>{source.target}</strong></> : 'to start a new thread'}.
            </p>
          )}
          <div className="my-3 flex flex-wrap gap-2">
            {(seconds > 0 || paused) && <button type="button" className={primary} onClick={() => pause(!paused)}>{paused ? 'Resume' : 'Pause'}</button>}
            {phase === 'move' && <>
              <button type="button" className={button} onClick={swap}>Swap this</button>
              <button type="button" className={button} onClick={easier}>Too hard · pause & reset</button>
              <button type="button" className={button} onClick={nextRound}>Skip round</button>
            </>}
            {phase === 'rest' && <button type="button" className={button} onClick={() => setExtra(n => n + 1)}>Another round (+2 min)</button>}
          </div>
          {phase === 'rest' && !confirmed && (
            <div className="space-y-2">
              <p role="status">Completed {clock(plan.work)} of {move.title}? Tap your effort to count it.</p>
              <div className="flex flex-wrap gap-2">
                {(['Light', 'Moderate', 'Hard'] as const).map(e => <button key={e} type="button" disabled={paused} className={button} onClick={() => confirm(e)}>{e}</button>)}
                <button type="button" className={button} onClick={nextRound}>Skip without counting</button>
              </div>
            </div>
          )}
          {phase === 'rest' && confirmed && (
            <div className="my-2">
              {late && <button type="button" className={primary} disabled={busy} onClick={nextRound}>Continue</button>}
              {enabled && source.focus === focus && medium && !offered ?
                <button type="button" className={button} disabled={busy} onClick={offer}>Play {move.title} as my turn</button>
                : <p>Counted for your workout. Continue on the board.</p>}
            </div>
          )}
        </>
      )}
      {phase !== 'summary' && (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <label><input type="checkbox" checked={cues} onChange={e => { setCues(e.target.checked); if (!e.target.checked) voice.hush() }} /> Spoken cues</label>
          {voice.supported && <button type="button" className={button} onClick={voice.toggle}>{voice.listening ? 'Stop board mic' : 'Use board mic'}</button>}
          {voice.listening && <p>Say “pause workout”, “resume workout”, “swap this”, “too hard” or “another round” between cues.</p>}
        </div>
      )}
      {phase === 'summary' && <Results done={done} />}
    </section>
  )
}

function Results({ done }: { done: Done[] }) {
  const { log, save, failed, read } = useLog()
  const [id] = useState(() => 'guided-' + Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8, '0')).join(''))
  const [busy, setBusy] = useState(false)
  const saving = useRef(false)
  const report = summary(done)
  const today = dayOf(new Date())
  const saved = log?.entries.some(e => e.id === id)
  async function record() {
    if (!log || saved || saving.current || !report.minutes) return
    saving.current = true
    setBusy(true)
    try {
      await save({ id, day: today, activity: 'Other', minutes: report.minutes,
        note: ('Connections · Guided workout · ' + done.map(d => d.movement.title + ' (' + d.effort + ')').join(', ')).slice(0, 300) })
    } finally { saving.current = false; setBusy(false) }
  }
  return (
    <div className="space-y-3">
      <h3 className="text-2xl font-bold">{clock(report.seconds)} confirmed movement</h3>
      <p>{done.length} completed rounds. Warm-up, rest, skipped rounds and cool-down excluded.</p>
      <ul>{done.map((d, i) => <li key={i}>{d.movement.title} · {clock(d.seconds)} · {d.effort}</li>)}</ul>
      <p>{report.next}</p>
      {saved && log ? <p role="status">Saved · {weeks(log.entries, today, 1)[0].minutes} / {log.goal} min this week</p> :
        report.minutes > 0 ? <>
          <p>Save whole minutes only. Skip this if you logged individual turns.</p>
          <button type="button" disabled={busy || !log} className={primary} onClick={record}>Save {report.minutes} min to exercise log</button>
        </> : <p>The exercise log accepts one minute or more.</p>}
      {failed && <p role="alert">{failed} <button onClick={() => void read()}>Retry loading</button></p>}
    </div>
  )
}
