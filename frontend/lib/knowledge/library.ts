/**
 * A first map from a whole library: which chapter to read of each book, what is
 * kept of what was found, and where to draw it. Pure.
 */
import type { ProposalPayload, ReviewSection } from './types'

export interface Chapter { title: string; page: number; endPage: number; start: number; end: number; hash: string }

/** The one they are in, or the next they have not had read. Otherwise the fullest near the front, as the first is often a title page. */
export function pickChapter<C extends Pick<Chapter, 'page' | 'endPage' | 'start' | 'end'>>(left: C[], reading: number | null): C | null {
  const now = reading && reading > 1 ? left.find(c => c.endPage >= reading) : null
  return now ?? left.slice(0, 5).reduce<C | null>((a, b) => (a && a.end - a.start >= b.end - b.start ? a : b), null)
}

export interface Found { id: string; ingestion: string; section: ReviewSection; payload: ProposalPayload }
/** What to accept. A connection goes with its ideas: without both, it is left waiting. `held`: accepted before. */
export function toKeep(found: Found[], off: Set<string>, held: Set<string>): Found[] {
  const ideas = found.filter(f => f.section !== 'connection' && f.section !== 'practice' && !off.has(f.id))
  const on = new Set([...ideas.map(f => f.id), ...held])
  const there = (e: ProposalPayload['from']) => !!e && ('entity' in e || on.has(e.proposal))
  return [...ideas, ...found.filter(f => f.section === 'connection' && !off.has(f.id) && there(f.payload.from) && there(f.payload.to))]
}

/** What to turn down when what is unticked is not wanted: that, and any connection that needs it. */
export function toRefuse(found: Found[], off: Set<string>): Found[] {
  const gone = (e: ProposalPayload['from']) => !!e && 'proposal' in e && off.has(e.proposal)
  return found.filter(f => f.section !== 'practice' && (off.has(f.id) || (f.section === 'connection' && (gone(f.payload.from) || gone(f.payload.to)))))
}

export interface DrawnNode { id: string; title: string; book: boolean }
export interface DrawnEdge { id: string; from: string; to: string; predicate: string; own: boolean }
export const MOST_DRAWN = 50

/** Joined ideas first, the reader's own joins before others, then as many more as fit. A book is drawn if an idea from it is. */
export function chooseDrawn(edges: DrawnEdge[], nodes: Map<string, DrawnNode>): { nodes: DrawnNode[]; edges: DrawnEdge[]; left: number } {
  const isBook = (id: string) => !!nodes.get(id)?.book
  const real = edges.filter(e => nodes.has(e.from) && nodes.has(e.to))
  const between = real.filter(e => !isBook(e.from) && !isBook(e.to)).sort((a, b) => Number(b.own) - Number(a.own))
  const pick = new Set<string>()
  const add = (...ids: string[]) => { const more = ids.filter(id => !pick.has(id)); if (pick.size + more.length <= MOST_DRAWN) more.forEach(id => pick.add(id)) }
  for (const e of between) add(e.from, e.to)
  const spokes = real.filter(e => isBook(e.from) !== isBook(e.to))
  for (const e of spokes) if (pick.has(isBook(e.from) ? e.to : e.from)) add(e.from, e.to)
  for (const e of spokes) add(e.from, e.to)
  return { nodes: [...pick].map(id => nodes.get(id)!), edges: real.filter(e => pick.has(e.from) && pick.has(e.to)), left: nodes.size - pick.size }
}

/** Room for one idea and its name. */
export const ROOM = { w: 150, h: 34 }
export const heightFor = (n: number) => Math.min(1100, Math.max(380, 200 + n * 15))

/** Pushed apart and pulled together where joined, fitted to the box, and moved until no name covers another. The same map is always drawn the same way. */
export function layout(ids: string[], edges: { from: string; to: string }[], w: number, h: number): Map<string, { x: number; y: number }> {
  const at = ids.map((_, i) => {
    const r = Math.sqrt((i + 0.5) / ids.length), a = i * 2.39996
    return { x: Math.cos(a) * r * 10, y: Math.sin(a) * r * 10 }
  })
  const n = new Map(ids.map((id, i) => [id, i]))
  const joins = edges.map(e => [n.get(e.from), n.get(e.to)]).filter((e): e is [number, number] => e[0] !== undefined && e[1] !== undefined && e[0] !== e[1])
  const STEPS = 250
  for (let s = 0; s < STEPS; s++) {
    // Towards the middle, or parts that are not joined drift off and squash the rest.
    const move = at.map(p => ({ x: -p.x * 0.35, y: -p.y * 0.35 }))
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
      const dx = at[i].x - at[j].x, dy = at[i].y - at[j].y
      const f = 4 / Math.max(0.05, dx * dx + dy * dy)
      move[i].x += dx * f; move[i].y += dy * f; move[j].x -= dx * f; move[j].y -= dy * f
    }
    for (const [i, j] of joins) {
      const dx = at[i].x - at[j].x, dy = at[i].y - at[j].y
      const f = Math.hypot(dx, dy) / 2
      move[i].x -= dx * f; move[i].y -= dy * f; move[j].x += dx * f; move[j].y += dy * f
    }
    const most = 1.5 * (1 - s / STEPS) + 0.02
    at.forEach((p, i) => {
      const d = Math.hypot(move[i].x, move[i].y) || 1
      p.x += (move[i].x / d) * Math.min(d, most); p.y += (move[i].y / d) * Math.min(d, most)
    })
  }
  const [left, right, top, bottom] = [ROOM.w / 2, w - ROOM.w / 2, 16, h - 26]
  const fit = (of: 'x' | 'y', from: number, to: number) => {
    const all = at.map(p => p[of]), low = Math.min(...all), span = Math.max(...all) - low
    for (const p of at) p[of] = span > 0.01 ? from + ((p[of] - low) / span) * (to - from) : (from + to) / 2
  }
  fit('x', left, right); fit('y', top, bottom)
  for (let s = 0; s < 400; s++) {
    let moved = false
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
      const dx = at[j].x - at[i].x, dy = at[j].y - at[i].y
      const [ox, oy] = [ROOM.w - Math.abs(dx), ROOM.h - Math.abs(dy)]
      if (ox <= 0.5 || oy <= 0.5) continue
      moved = true
      // Whichever way is shorter, counting what each has room for.
      if (oy / ROOM.h <= ox / ROOM.w) { const d = ((dy < 0 ? -1 : 1) * oy) / 2; at[i].y -= d; at[j].y += d }
      else { const d = ((dx < 0 ? -1 : 1) * ox) / 2; at[i].x -= d; at[j].x += d }
    }
    for (const p of at) { p.x = Math.min(right, Math.max(left, p.x)); p.y = Math.min(bottom, Math.max(top, p.y)) }
    if (!moved) break
  }
  return new Map(ids.map((id, i) => [id, at[i]]))
}
