import type { Link } from '@/lib/queries/knowledgeMap'
import { PREDICATE_WORDS } from '@/lib/knowledge/types'

const MOST = 8
const W = 560, H = 300
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)

/**
 * The nearest few, drawn. Everything here is in the list beneath it as well, with
 * the same thing happening when it is picked, so a screen reader skips this.
 */
export default function Neighbours({ title, links, picked, onPick }: {
  title: string; links: Link[]; picked: string | null; onPick: (id: string) => void
}) {
  if (!links.length) return null
  // The reader's own are always among them.
  const shown = [...links].sort((a, b) => Number(b.own) - Number(a.own)).slice(0, MOST)
  const at = (i: number) => {
    const a = (i / shown.length) * 2 * Math.PI - Math.PI / 2 + (shown.length === 2 ? Math.PI / 2 : 0)
    return { x: W / 2 + Math.cos(a) * 200, y: H / 2 + Math.sin(a) * 115 }
  }
  const box = (x: number, y: number, text: string, bold = false) => (
    <>
      <rect x={x - 72} y={y - 16} width={144} height={32} rx={8} className={bold ? 'fill-blue-600' : 'fill-white stroke-gray-400 dark:fill-gray-800 dark:stroke-gray-500'} />
      <text x={x} y={y + 4} textAnchor="middle" className={`text-[12px] ${bold ? 'fill-white font-semibold' : 'fill-gray-900 dark:fill-gray-100'}`}>{cut(text, 21)}</text>
    </>
  )
  return (
    <div aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} className="hidden w-full sm:block">
        {shown.map((l, i) => {
          const p = at(i)
          return <line key={l.id} x1={W / 2} y1={H / 2} x2={p.x} y2={p.y} strokeWidth={l.own || picked === l.id ? 3 : 1.5} strokeDasharray={l.own ? undefined : '6 4'}
            className={picked === l.id ? 'stroke-blue-600' : l.own ? 'stroke-emerald-600 dark:stroke-emerald-400' : 'stroke-gray-400 dark:stroke-gray-500'} />
        })}
        {shown.map((l, i) => {
          const p = at(i)
          return (
            <g key={l.id} onClick={() => onPick(l.id)} className="cursor-pointer">
              <title>{l.outward ? `${title} ${PREDICATE_WORDS[l.predicate]} ${l.other.title}` : `${l.other.title} ${PREDICATE_WORDS[l.predicate]} ${title}`}</title>
              {box(p.x, p.y, l.other.title)}
            </g>
          )
        })}
        {box(W / 2, H / 2, title, true)}
      </svg>
      {shown.some(l => l.own) && <p className="hidden text-xs text-gray-500 sm:block">Solid lines are connections you drew.</p>}
      {links.length > MOST && <p className="hidden text-xs text-gray-500 sm:block">{MOST} of {links.length}. The rest are listed below.</p>}
    </div>
  )
}
