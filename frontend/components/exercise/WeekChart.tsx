'use client'

import { useState } from 'react'
import { addDays, dateOf, duration, type Week } from '@/lib/exercise/log'

const W = 640, H = 196, LEFT = 60, TOP = 14, BASE = 160
const short = (day: string) => dateOf(day).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

/** Minutes each week against the goal. The table under it says the same in words. */
export default function WeekChart({ weeks, goal }: { weeks: Week[]; goal: number }) {
  const [on, setOn] = useState<number | null>(null)
  const top = Math.max(goal, ...weeks.map(w => w.minutes)) * 1.1
  const y = (m: number) => BASE - (m / top) * (BASE - TOP)
  const slot = (W - LEFT) / weeks.length, bar = 28
  const said = (w: Week) => `${short(w.start)} to ${short(addDays(w.start, 6))}`
  return (
    <div>
      <div className="relative" onMouseLeave={() => setOn(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden="true">
          <line x1={LEFT} x2={W} y1={BASE} y2={BASE} className="stroke-gray-300 dark:stroke-gray-600" />
          {weeks.map((w, i) => {
            const x = LEFT + slot * i + (slot - bar) / 2, h = BASE - y(w.minutes), r = Math.min(4, h)
            return (
              <g key={w.start} onMouseEnter={() => setOn(i)} onClick={() => setOn(i)}>
                <rect x={LEFT + slot * i} y={0} width={slot} height={H} fill="transparent" />
                {w.minutes > 0 && <path d={`M${x} ${BASE}v${-(h - r)}q0 ${-r} ${r} ${-r}h${bar - 2 * r}q${r} 0 ${r} ${r}v${h - r}z`}
                  className={on === i ? 'fill-blue-700 dark:fill-blue-300' : 'fill-blue-600 dark:fill-blue-400'} />}
                <text x={x + bar / 2} y={BASE + 26} textAnchor="middle" className="fill-gray-600 text-[26px] sm:text-[13px] dark:fill-gray-300">
                  {i === weeks.length - 1 ? 'Now' : (weeks.length - 1 - i) % 2 ? '' : short(w.start)}
                </text>
              </g>
            )
          })}
          <line x1={LEFT} x2={W} y1={y(goal)} y2={y(goal)} strokeDasharray="5 4" className="pointer-events-none stroke-gray-500 dark:stroke-gray-400" />
          <text x={LEFT - 6} y={y(goal) + 4} textAnchor="end" className="fill-gray-600 text-[26px] sm:text-[13px] dark:fill-gray-300">Goal</text>
        </svg>
        {on !== null && (
          <div className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs text-gray-800 shadow dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            style={{ left: `${((LEFT + slot * (on + 0.5)) / W) * 100}%`, transform: `translateX(${on > weeks.length / 2 ? '-100%' : '0'})` }}>
            <strong>{duration(weeks[on].minutes)}</strong>, {weeks[on].sessions} time{weeks[on].sessions === 1 ? '' : 's'}<br />{said(weeks[on])}
          </div>
        )}
      </div>
      <details className="mt-1 text-xs text-gray-600 dark:text-gray-300">
        <summary className="cursor-pointer">As a table</summary>
        <table className="mt-1 w-full max-w-sm text-left">
          <thead><tr><th className="py-1">Week</th><th>Time</th><th>Times</th></tr></thead>
          <tbody>{[...weeks].reverse().map(w => (
            <tr key={w.start} className="border-t border-gray-200 dark:border-gray-700"><td className="py-1">{said(w)}</td><td>{duration(w.minutes)}</td><td>{w.sessions}</td></tr>
          ))}</tbody>
        </table>
      </details>
    </div>
  )
}
