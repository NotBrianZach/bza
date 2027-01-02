import type { ReactNode } from 'react'
import type { ChanceBranch, LessonPicture as Picture } from '@/lib/concepts/types'

const W = 360
const INK = { fill: 'currentColor', fontSize: 11 } as const
/*
 * Colours that read on a dark panel and on a white page, because lessons are shown on both.
 */
/** Main, second and everything else. The words beside a mark always say which it is, too. */
const FILL = { 1: 'fill-[#059669]', 2: 'fill-[#2563eb]', 0: 'fill-gray-500/40' } as const
const STROKE = { 1: 'stroke-[#059669]', 2: 'stroke-[#2563eb]' } as const
/** Words on top of each fill. */
const ON = { 1: 'fill-white', 2: 'fill-white', 0: 'fill-current' } as const
const AXIS = 'stroke-gray-500'

/** Roughly how wide a label is drawn. */
const wide = (text: string, size = 11) => text.length * size * 0.56
const num = (n: number) => String(+n.toFixed(4)).replace('-', '−')
const ticks = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step + 1e-6) + 1 }, (_, i) => from + i * step)

function line(p: Extract<Picture, { kind: 'line' }>): [number, ReactNode] {
  const x = (v: number) => 20 + (v - p.from) / (p.to - p.from) * (W - 40)
  const jumps = p.jumps ?? []
  // Labels that would touch go on a second row.
  const rows: number[] = []
  const sorted = [...p.marks].sort((a, b) => a.at - b.at).map(m => {
    const half = wide(m.label ?? '') / 2, at = Math.min(W - half - 2, Math.max(half + 2, x(m.at)))
    let row = 0
    while (m.label && rows[row] !== undefined && at - half < rows[row] + 6) row++
    if (m.label) rows[row] = at + half
    return { ...m, row, text: at }
  })
  const top = jumps.length * 20 + 8, base = top + rows.length * 14 + 10
  return [base + (p.step ? 26 : 12), <>
    {jumps.map((j, i) => {
      const y = 16 + i * 20, a = x(j.from), b = x(j.to), way = Math.sign(b - a), mid = (a + b) / 2
      const half = wide(j.label) / 2
      return <g key={i}>
        <path d={`M${a} ${y}H${b}m${-way * 5} -4l${way * 5} 4l${-way * 5} 4`} fill="none" strokeWidth={2} className={STROKE[1]} />
        <text x={Math.min(W - half - 2, Math.max(half + 2, mid))} y={y - 5} textAnchor="middle" {...INK}>{j.label}</text>
      </g>
    })}
    <line x1={8} x2={W - 8} y1={base} y2={base} className={AXIS} strokeWidth={1.5} />
    {p.step && ticks(p.from, p.to, p.step).map(t => <g key={t}>
      <line x1={x(t)} x2={x(t)} y1={base} y2={base + 5} className={AXIS} />
      <text x={x(t)} y={base + 18} textAnchor="middle" {...INK} opacity={0.7}>{num(t)}</text>
    </g>)}
    {sorted.map((m, i) => <g key={i}>
      {m.label && <text x={m.text} y={base - 9 - m.row * 14} textAnchor="middle" {...INK}>{m.label}</text>}
      <circle cx={x(m.at)} cy={base} r={4.5} className={FILL[m.tone ?? 1]} stroke="none"><title>{m.label ?? num(m.at)}</title></circle>
    </g>)}
  </>]
}

function bars(p: Extract<Picture, { kind: 'bars' }>): [number, ReactNode] {
  const total = (r: typeof p.rows[number]) => r.parts.reduce((n, s) => n + s.size, 0)
  const most = Math.max(...p.rows.map(total))
  return [p.rows.length * 46, p.rows.map((r, i) => {
    let at = 0
    const unit = W / (p.same ? total(r) : most), y = i * 46
    return <g key={i}>
      <text x={0} y={y + 12} {...INK}>{r.label}</text>
      {r.parts.map((s, j) => {
        const x = at, w = s.size * unit
        at += w
        return <g key={j}>
          <rect x={x} y={y + 18} width={Math.max(1.5, w - 2)} height={20} rx={2} className={FILL[s.tone ?? 0]}><title>{s.label ?? String(s.size)}</title></rect>
          {s.label && wide(s.label) + 4 < w && <text x={x + w / 2 - 1} y={y + 32} textAnchor="middle" fontSize={11} className={ON[s.tone ?? 0]}>{s.label}</text>}
        </g>
      })}
    </g>
  })]
}

function grid(p: Extract<Picture, { kind: 'grid' }>): [number, ReactNode] {
  const left = Math.max(...p.rows.map(r => wide(r))) + 8, size = Math.min(p.text ? 38 : 24, (W - left) / p.cols.length)
  const widest = Math.max(...p.cols.map(c => wide(c)))
  // Long column names would run into each other; the rows always have room.
  const cell = Math.min((W - left) / p.cols.length, Math.max(size, widest + 6)), has = (list: number[][] | undefined, r: number, c: number) => !!list?.some(([a, b]) => a === r && b === c)
  const head = p.across ? 30 : 16
  return [head + p.rows.length * size + 2, <>
    {p.across && <text x={left + cell * p.cols.length / 2} y={10} textAnchor="middle" {...INK}>{p.across}</text>}
    {p.cols.map((c, j) => <text key={j} x={left + (j + 0.5) * cell} y={head - 5} textAnchor="middle" {...INK}>{c}</text>)}
    {p.rows.map((r, i) => <g key={i}>
      <text x={left - 6} y={head + (i + 0.5) * size + 4} textAnchor="end" {...INK}>{r}</text>
      {p.cols.map((c, j) => {
        if (has(p.blank, i, j)) return null
        const on = has(p.on, i, j), said = p.text?.[i]?.[j]
        return <g key={j}>
          <rect x={left + j * cell} y={head + i * size} width={cell - 2} height={size - 2} rx={2} className={FILL[on ? 1 : 0]}><title>{`${r}, ${c}`}</title></rect>
          {said && <text x={left + (j + 0.5) * cell - 1} y={head + (i + 0.5) * size + 3} textAnchor="middle" fontSize={11} className={ON[on ? 1 : 0]}>{said}</text>}
        </g>
      })}
    </g>)}
  </>]
}

function columns(p: Extract<Picture, { kind: 'columns' }>): [number, ReactNode] {
  const most = Math.max(...p.columns.map(c => c.value)), step = W / p.columns.length, w = Math.min(48, step - 2)
  return [p.under ? 146 : 132, <>
    {p.columns.map((c, i) => {
      const h = c.value / most * 90, x = (i + 0.5) * step, r = Math.min(4, h)
      return <g key={i}>
        {h > 0 && <path d={`M${x - w / 2} 112v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z`} className={FILL[c.on ? 1 : 0]}><title>{`${c.label}: ${c.text ?? c.value}`}</title></path>}
        {c.text && <text x={x} y={108 - h} textAnchor="middle" {...INK}>{c.text}</text>}
        <text x={x} y={126} textAnchor="middle" {...INK}>{c.label}</text>
      </g>
    })}
    <line x1={0} x2={W} y1={112} y2={112} className={AXIS} />
    {p.under && <text x={W / 2} y={142} textAnchor="middle" {...INK} opacity={0.7}>{p.under}</text>}
  </>]
}

function sets(p: Extract<Picture, { kind: 'sets' }>): [number, ReactNode] {
  const three = p.names.length === 3
  const at = three ? [[140, 78], [220, 78], [180, 142]] : [[140, 78], [220, 78]]
  const words = three ? [[22, 20], [338, 20], [252, 198]] : [[60, 20], [300, 20]]
  const spot = three
    ? { a: [112, 66], b: [248, 66], c: [180, 176], ab: [180, 52], ac: [136, 122], bc: [224, 122], abc: [180, 98] } : { a: [108, 82], b: [252, 82], ab: [180, 82] }
  return [three ? 204 : 144, <>
    {at.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={60} fill="none" strokeWidth={2} className={i === 0 ? STROKE[1] : i === 1 ? STROKE[2] : 'stroke-gray-500'} />)}
    {p.names.map((n, i) => <text key={i} x={words[i][0]} y={words[i][1]} textAnchor={i === 1 ? 'end' : 'start'} {...INK}>{n}</text>)}
    {Object.entries(spot).map(([k, [x, y]]) => <text key={k} x={x} y={y} textAnchor="middle" {...INK} fontSize={13}>{p.holds[k as keyof typeof p.holds]}</text>)}
  </>]
}

function graph(p: Extract<Picture, { kind: 'graph' }>): [number, ReactNode] {
  const H = 210, x = (v: number) => 30 + (v - p.x[0]) / (p.x[1] - p.x[0]) * (W - 44), y = (v: number) => H - 24 - (v - p.y[0]) / (p.y[1] - p.y[0]) * (H - 40)
  const pts = p.points ?? []
  return [H + 16 * p.lines.length, <>
    {ticks(p.x[0], p.x[1], p.x[2]).map(t => <text key={t} x={x(t)} y={H - 8} textAnchor="middle" {...INK} opacity={0.7}>{num(t)}</text>)}
    {ticks(p.y[0], p.y[1], p.y[2]).map(t => <g key={t}>
      <line x1={x(p.x[0])} x2={x(p.x[1])} y1={y(t)} y2={y(t)} className="stroke-gray-500/30" />
      <text x={25} y={y(t) + 4} textAnchor="end" {...INK} opacity={0.7}>{num(t)}</text>
    </g>)}
    {p.lines.map((l, i) => {
      // Cut the line where it leaves the picture.
      const ends = [...p.x.slice(0, 2), ...(l.m ? [(p.y[0] - l.c) / l.m, (p.y[1] - l.c) / l.m] : [])]
        .filter(v => v >= p.x[0] - 1e-9 && v <= p.x[1] + 1e-9 && l.m * v + l.c >= p.y[0] - 1e-9 && l.m * v + l.c <= p.y[1] + 1e-9)
      const a = Math.min(...ends), b = Math.max(...ends), tone = i ? 2 : 1
      return <g key={i}>
        <line x1={x(a)} y1={y(l.m * a + l.c)} x2={x(b)} y2={y(l.m * b + l.c)} strokeWidth={2} strokeDasharray={i ? '6 4' : undefined} className={STROKE[tone]} />
        <line x1={30} x2={54} y1={H + 6 + 16 * i} y2={H + 6 + 16 * i} strokeWidth={2} strokeDasharray={i ? '6 4' : undefined} className={STROKE[tone]} />
        <text x={60} y={H + 10 + 16 * i} {...INK}>{l.label}</text>
      </g>
    })}
    {pts.map((q, i) => {
      const right = !q.left && x(q.x) + 16 + wide(q.label) < W
      // Keep the words off the lines: above two that fall, below two that climb, and between the rest.
      const falls = p.lines.filter(l => l.m < 0).length
      const [dx, dy] = !right ? [-8, -6] : falls === p.lines.length ? [6, -7] : falls ? [16, 3] : [8, 12]
      return <g key={i}>
        <circle cx={x(q.x)} cy={y(q.y)} r={4.5} fill="currentColor"><title>{q.label}</title></circle>
        <text x={x(q.x) + dx} y={y(q.y) + dy} textAnchor={right ? 'start' : 'end'} {...INK}>{q.label}</text>
      </g>
    })}
  </>]
}

function tree(p: Extract<Picture, { kind: 'tree' }>): [number, ReactNode] {
  const ends = (b: ChanceBranch): number => b.then?.reduce((n, c) => n + ends(c), 0) ?? 1
  const out: ReactNode[] = []
  let row = 0
  const walk = (list: ChanceBranch[], x: number, from: number | null, path: string): number[] => list.map((b, i) => {
    const key = `${path}${i}`, first = row
    const kids = b.then ? walk(b.then, x + 120, null, key) : []
    if (!b.then) row++
    const y = b.then ? (kids[0] + kids[kids.length - 1]) / 2 : first * 34 + 18
    kids.forEach((k, j) => {
      const c = b.then![j]
      out.push(<g key={`${key}-${j}`}>
        <line x1={x + 14} y1={y} x2={x + 102} y2={k} className={AXIS} />
        <text x={x + 60} y={(y + k) / 2 - 4} textAnchor="middle" {...INK}>{c.chance}</text>
      </g>)
    })
    out.push(<text key={key} x={x} y={y + 4} textAnchor="middle" {...INK} fontWeight={600}>{b.label}</text>)
    if (b.result) out.push(<text key={`${key}r`} x={x + 24} y={y + 4} {...INK}>{b.result}</text>)
    return y
  })
  const ys = walk(p.branches, 124, null, 'b'), start = (ys[0] + ys[ys.length - 1]) / 2
  ys.forEach((y, i) => out.push(<g key={`s${i}`}>
    <line x1={10} y1={start} x2={104} y2={y} className={AXIS} />
    <text x={57} y={(start + y) / 2 - 4} textAnchor="middle" {...INK}>{p.branches[i].chance}</text>
  </g>))
  return [p.branches.reduce((n, b) => n + ends(b), 0) * 34 + 2, out]
}

/** Triangles, angles, circles and curves, to one scale. */
function figure(p: Extract<Picture, { kind: 'figure' }>): [number, ReactNode] {
  const pts = Object.values(p.points), M = 24
  const bend = p.curve && ticks(p.curve.from, p.curve.to, (p.curve.to - p.curve.from) / 40).map(x => [x, p.curve!.a * x * x + p.curve!.b * x + p.curve!.c])
  const reach = [...pts, ...(bend ?? []), ...(p.circles ?? []).flatMap(c => [[c.x - c.r, c.y - c.r], [c.x + c.r, c.y + c.r]])]
  const xs = reach.map(q => q[0]), ys = reach.map(q => q[1])
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  const scale = Math.min((W - 2 * M - 16) / (x1 - x0), 210 / (y1 - y0))
  const left = (W - (x1 - x0) * scale) / 2
  const put = ([x, y]: number[]) => [left + (x - x0) * scale, M + (y1 - y) * scale]
  const at = (name: string) => put(p.points[name])
  // Words go on the outside of the shape they belong to, so find the middle of everything joined to a point.
  const middle = (name: string) => {
    const group = new Set([name])
    for (let size = 0; size < group.size;) {
      size = group.size
      for (const l of p.lines) if (group.has(l.from) || group.has(l.to)) group.add(l.from).add(l.to)
    }
    const all = [...group].map(at)
    return [0, 1].map(i => all.reduce((n, q) => n + q[i], 0) / all.length)
  }
  return [(y1 - y0) * scale + 2 * M, <>
    {(p.circles ?? []).map((c, i) => {
      const [cx, cy] = put([c.x, c.y])
      return <circle key={i} cx={cx} cy={cy} r={c.r * scale} fill="none" strokeWidth={2} className={STROKE[c.tone || 1]} />
    })}
    {bend && <path d={'M' + bend.map(q => put(q).join(' ')).join('L')} fill="none" strokeWidth={2} className={STROKE[1]} />}
    {(p.angles ?? []).map((a, i) => {
      const [cx, cy] = at(a.corner), [f, t] = [a.from, a.to].map(n => { const [x, y] = at(n); return Math.atan2(y - cy, x - cx) })
      // The smaller way round from one side to the other.
      const turn = Math.atan2(Math.sin(t - f), Math.cos(t - f)), on = (angle: number, r: number) => [cx + r * Math.cos(angle), cy + r * Math.sin(angle)]
      if (!a.label) {
        const [q1, q2, q3] = [on(f, 10), on(f + turn / 2, 10 * Math.SQRT2), on(t, 10)]
        return <path key={i} d={`M${q1}L${q2}L${q3}`} fill="none" strokeWidth={1.5} className={AXIS} />
      }
      // A narrow angle has room for its words only further out, and a wide one has room close in.
      const open = Math.abs(turn), half = f + turn / 2, r = open < 0.6 ? 26 : open > 1.9 ? 12 : 18
      const far = Math.max(r + 13, (11 * Math.abs(Math.sin(half)) + 5 * Math.abs(Math.cos(half)) + 3) / Math.sin(open / 2)), [x, y] = on(half, far)
      return <g key={i}>
        <path d={`M${on(f, r)}A${r} ${r} 0 0 ${turn > 0 ? 1 : 0} ${on(t, r)}`} fill="none" strokeWidth={2} className={a.tone ? STROKE[a.tone] : AXIS} />
        <text x={x} y={y + 4} textAnchor="middle" {...INK}>{a.label}</text>
      </g>
    })}
    {p.lines.map((l, i) => {
      const [ax, ay] = at(l.from), [bx, by] = at(l.to), [mx, my] = [(ax + bx) / 2, (ay + by) / 2], [gx, gy] = middle(l.from)
      const long = Math.hypot(bx - ax, by - ay), nx = (by - ay) / long, ny = (ax - bx) / long
      const out = (mx - gx) * nx + (my - gy) * ny < 0 ? -1 : 1, away = 9 + Math.abs(nx) * wide(l.label ?? '') / 2
      return <g key={i}>
        <line x1={ax} y1={ay} x2={bx} y2={by} strokeWidth={2} strokeLinecap="round" strokeDasharray={l.dash ? '5 4' : undefined} className={l.tone ? STROKE[l.tone] : AXIS} />
        {l.label && <text x={mx + out * nx * away} y={my + out * ny * away + 4} textAnchor="middle" {...INK}>{l.label}</text>}
      </g>
    })}
    {Object.keys(p.points).map(name => {
      const [x, y] = at(name), dot = p.dots?.includes(name)
      if (!dot && name.startsWith('_')) return null
      const [gx, gy] = middle(name), long = Math.hypot(x - gx, y - gy) || 1
      return <g key={name}>
        {dot && <circle cx={x} cy={y} r={4} fill="currentColor" />}
        {name.startsWith('_') ? null : dot
          ? Math.abs(x - W / 2) < 20
            ? <text x={x} y={y < M + (y1 - y0) * scale / 2 ? y - 10 : y + 18} textAnchor="middle" {...INK}>{name}</text>
            : <text x={x + Math.sign(x - W / 2) * 9} y={y + 4} textAnchor={x > W / 2 ? 'start' : 'end'} {...INK}>{name}</text>
          : <text x={x + (x - gx) / long * 12} y={y + (y - gy) / long * 12 + 4} textAnchor="middle" {...INK} fontWeight={600}>{name}</text>}
      </g>
    })}
  </>]
}

/** The picture in a worked example, drawn from its numbers. The caption says in words what it shows. */
export default function LessonPicture({ picture: p }: { picture?: Picture }) {
  if (!p) return null
  const [height, drawing] = p.kind === 'line' ? line(p) : p.kind === 'bars' ? bars(p) : p.kind === 'grid' ? grid(p)
    : p.kind === 'columns' ? columns(p) : p.kind === 'sets' ? sets(p) : p.kind === 'graph' ? graph(p) : p.kind === 'figure' ? figure(p) : tree(p)
  return (
    <figure className="my-3 max-w-[420px]">
      <svg viewBox={`0 0 ${W} ${height}`} className="block h-auto w-full" role="img" aria-label={p.caption}>{drawing}</svg>
      <figcaption className="mt-1.5 opacity-80">{p.caption}</figcaption>
    </figure>
  )
}
