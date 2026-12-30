'use client'

import { IDEAS, LINKS } from '@/lib/demo/clifford'
import { PREDICATE_WORDS } from '@/lib/knowledge/types'

const FILL: Record<string, string> = {
  example: 'fill-amber-500', concept: 'fill-blue-600 dark:fill-blue-400', argument: 'fill-blue-600 dark:fill-blue-400',
  claim: 'fill-emerald-600 dark:fill-emerald-400', question: 'fill-fuchsia-600 dark:fill-fuchsia-400',
}

/** The demo's ideas, drawn. Placed by hand, so it reads the same at every size. */
export default function IdeaMap({ all, picked, onPick }: { all: boolean; picked: string | null; onPick: (id: string) => void }) {
  const ideas = IDEAS.filter(i => all || !i.after)
  const at = new Map(IDEAS.map(i => [i.id, i]))
  return (
    <svg viewBox={`0 0 420 ${all ? 340 : 204}`} className="w-full" role="group" aria-label="The ideas in this passage, and how they join">
      {LINKS.filter(l => all || !l.after).map(l => {
        const [a, b] = [at.get(l.from)!, at.get(l.to)!]
        const on = picked === l.from || picked === l.to
        return (
          <g key={`${l.from}-${l.to}`}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={on ? 2.5 : 1.5} className={on ? 'stroke-indigo-500' : 'stroke-gray-300 dark:stroke-gray-600'} />
            <title>{`${a.title} ${PREDICATE_WORDS[l.predicate]} ${b.title}`}</title>
          </g>
        )
      })}
      {ideas.map(i => (
        <g key={i.id} role="button" tabIndex={0} aria-pressed={picked === i.id} aria-label={i.title} className="group cursor-pointer outline-none"
          onClick={() => onPick(i.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(i.id) } }}>
          {/* Big enough for a finger. */}
          <rect x={i.x - 80} y={i.y - 18} width={160} height={50} rx={8} className="fill-transparent stroke-transparent group-focus-visible:stroke-indigo-500" strokeWidth={2} />
          <circle cx={i.x} cy={i.y} r={picked === i.id ? 10 : 7} strokeWidth={picked === i.id ? 3 : 0} className={`${FILL[i.kind]} stroke-indigo-300 dark:stroke-indigo-300`} />
          <text x={i.x} y={i.y + 23} textAnchor="middle" strokeWidth={4} paintOrder="stroke"
            className={`fill-gray-900 stroke-white text-[13px] dark:fill-gray-100 dark:stroke-gray-800 ${picked === i.id ? 'font-semibold' : ''}`}>{i.title}</text>
        </g>
      ))}
    </svg>
  )
}
