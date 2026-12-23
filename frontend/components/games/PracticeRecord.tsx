'use client'

import { useEffect, useRef, useState } from 'react'
import { drain, summarise, type PracticeSummary } from '@/lib/games/practiceOutbox'

/**
 * What the player has practised in Sequencebreaker's Codex, read off the outbox.
 *
 * A CLIENT component, unavoidably: the outbox is localStorage, which only exists
 * in the browser. That is the opposite constraint from GameConcepts.tsx, which is
 * a server component specifically so the 60k lines of ontology never reach the
 * page — and the two sit on the same route, which is why each one says which it
 * is and why. This file imports nothing heavy; practiceOutbox.ts has no imports
 * at all.
 *
 * It renders nothing when the queue is empty, which is the common case: a visitor
 * who has not played, or has already had a record drawn, should not be shown an
 * empty panel implying they are missing something.
 *
 * ── THE WORDING IS LOAD-BEARING ───────────────────────────────────────────
 *
 * Three counts, never one percentage. A learner who found six answers unaided and
 * one who revealed six would share a "7 practised" and have nothing else in
 * common, and collapsing them is the exact conflation the per-attempt outbox
 * exists to prevent. And the footnote says plainly that this moves no mastery —
 * because it does not, and because ConceptGraph.tsx makes the same promise on the
 * concept side and the two must not drift.
 *
 * ── DRAINING IS DESTRUCTIVE AND HAPPENS ONCE ──────────────────────────────
 *
 * `drain()` clears the queue, so this is the only chance to show it. The effect
 * is guarded to run a single time: in development, React's StrictMode mounts
 * effects twice, and a second `drain()` would return nothing and blank a record
 * that had just been displayed.
 */
export default function PracticeRecord() {
  const [rows, setRows] = useState<PracticeSummary[] | null>(null)
  // A ref, not a local `let`: a local is re-initialised on every render, so it
  // guards nothing. This has to survive the unmount-remount StrictMode performs
  // in development, and a ref is the only thing on this component that does.
  const drained = useRef(false)

  useEffect(() => {
    if (drained.current) return
    drained.current = true
    const found = summarise(drain())
    if (found.length) setRows(found)
  }, [])

  if (!rows?.length) return null

  const total = rows.reduce((n, r) => n + r.attempts, 0)
  const unaided = rows.reduce((n, r) => n + r.unaided, 0)

  return (
    <>
      <h2>What you practised</h2>
      <p>
        {total} Codex {total === 1 ? 'question' : 'questions'} from this browser, {unaided} answered
        on the first pick with no reveal.
      </p>
      <table>
        <thead>
          <tr>
            <th>Sequence</th>
            <th>First pick</th>
            <th>After a miss</th>
            <th>Revealed</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.a}>
              <td>
                <a href={`https://oeis.org/A${r.a}`} target="_blank" rel="noopener noreferrer">
                  A{r.a}
                </a>
              </td>
              <td>{r.unaided}</td>
              <td>{r.recovered}</td>
              <td>{r.revealed}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        <small>
          Read from this browser once and then cleared, so it is a note on the session you just
          played rather than a running total. It moves no mastery and is recorded against nothing —
          answering a question here is not evidence the practice room will accept.
        </small>
      </p>
    </>
  )
}
