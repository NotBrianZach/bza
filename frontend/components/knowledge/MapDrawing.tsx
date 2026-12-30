'use client'

import { useEffect, useMemo, useState } from 'react'
import { libraryQueries } from '@/lib/queries/libraryMap'
import { heightFor, layout } from '@/lib/knowledge/library'
import { PREDICATE_WORDS } from '@/lib/knowledge/types'

const W = 760
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)

/**
 * The map, drawn. Every idea in it is also in the list, and every connection on
 * its idea's page, so a screen reader is told that and skips the picture.
 */
export default function MapDrawing({ onOpen }: { onOpen: (id: string) => void }) {
  const [map, setMap] = useState<Awaited<ReturnType<typeof libraryQueries.drawing>> | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => { libraryQueries.drawing().then(setMap, () => setFailed(true)) }, [])
  const H = heightFor(map?.nodes.length ?? 0)
  const at = useMemo(() => map && layout(map.nodes.map(n => n.id), map.edges, W, H), [map, H])
  if (failed) return <p role="alert" className="text-sm">The drawing could not be loaded.</p>
  if (!map || !at || !map.nodes.length) return null
  const title = new Map(map.nodes.map(n => [n.id, n.title]))
  const isBook = new Set(map.nodes.filter(n => n.book).map(n => n.id))
  const own = map.edges.filter(e => e.own).length
  return (
    <section aria-label="Your map, drawn">
      <p className="sr-only">A picture of your map. Everything in it is in the list of ideas.</p>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800/40" aria-hidden="true">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[560px]">
          {[...map.edges].sort((a, b) => Number(a.own) - Number(b.own)).map(e => {
            const [a, b] = [at.get(e.from)!, at.get(e.to)!]
            const spoke = isBook.has(e.from) || isBook.has(e.to)
            return (
              <line key={e.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={e.own ? 3 : spoke ? 1 : 1.75} strokeDasharray={e.own || spoke ? undefined : '6 4'}
                className={e.own ? 'stroke-emerald-600 dark:stroke-emerald-400' : spoke ? 'stroke-gray-200 dark:stroke-gray-700' : 'stroke-gray-500 dark:stroke-gray-400'}>
                <title>{`${title.get(e.from)} ${PREDICATE_WORDS[e.predicate] ?? e.predicate} ${title.get(e.to)}`}</title>
              </line>
            )
          })}
          {map.nodes.map(n => {
            const p = at.get(n.id)!
            return (
              <g key={n.id} onClick={n.book ? undefined : () => onOpen(n.id)} className={n.book ? '' : 'cursor-pointer'}>
                <title>{n.title}</title>
                {n.book ? <rect x={p.x - 7} y={p.y - 7} width={14} height={14} rx={3} className="fill-amber-500" />
                  : <circle cx={p.x} cy={p.y} r={6} className="fill-blue-600 dark:fill-blue-400" />}
                <text x={p.x} y={p.y + 19} textAnchor="middle" strokeWidth={3} paintOrder="stroke"
                  className={`stroke-white text-[12px] dark:stroke-gray-900 ${n.book ? 'fill-gray-600 italic dark:fill-gray-300' : 'fill-gray-900 dark:fill-gray-100'}`}>{cut(n.title, 23)}</text>
              </g>
            )
          })}
        </svg>
      </div>
      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        Squares are books and dots are ideas. Thick green lines are connections you drew{own ? '' : ' (none yet: open an idea to draw one)'}, dashed ones are suggestions you kept.
        {map.left > 0 && ` ${map.left} more did not fit.`}
      </p>
    </section>
  )
}
