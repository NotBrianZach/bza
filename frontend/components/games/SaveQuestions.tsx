'use client'

import type { Choice, Question } from '@/lib/games/arcade'

const when = (t: number | null) => t ? new Date(t).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'date unknown'

/** Saves only the player can decide about. Nothing is changed until they choose. */
export default function SaveQuestions({ questions, busy, onChoose, onLater }: {
  questions: Question[]; busy: boolean; onChoose: (choices: Record<string, Choice>) => void; onLater?: () => void
}) {
  const loose = questions.filter(q => !q.both || q.name === 'Story pages'), clash = questions.filter(q => !loose.includes(q))
  const all = (c: Choice) => onChoose(Object.fromEntries(loose.map(q => [q.id, c])))
  const asked = loose.some(q => q.kind === 'offer')
  return (
    <div className="not-prose space-y-4 rounded-xl border border-gray-300 bg-white p-4 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100">
      {!!loose.length && (
        <div>
          <p>This browser has saves that are not in your account: {loose.map(q => q.here ? `${q.name} (${when(q.here)})` : q.name).join(', ')}.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" disabled={busy} className="tap" onClick={() => all('here')}>Add to my account</button>
            {asked && <button type="button" disabled={busy} className="tap" onClick={() => all('leave')}>Leave in this browser</button>}
          </div>
        </div>
      )}
      {clash.map(q => (
        <div key={q.id}>
          <p>{q.name} is different here and in your account. Which one do you want to keep? The other is replaced.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" disabled={busy} className="tap" onClick={() => onChoose({ [q.id]: 'here' })}>This browser’s, {when(q.here)}</button>
            <button type="button" disabled={busy} className="tap" onClick={() => onChoose({ [q.id]: 'account' })}>My account’s, {when(q.there)}</button>
          </div>
        </div>
      ))}
      {onLater && <button type="button" disabled={busy} className="min-h-[40px] text-gray-600 hover:underline dark:text-gray-300" onClick={onLater}>Decide later and play</button>}
    </div>
  )
}
