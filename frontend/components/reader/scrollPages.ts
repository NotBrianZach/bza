/**
 * Which of the book's pages is at the top of the screen in scroll view, and back.
 *
 * Both views count the book's own pages. Each block of text knows where it starts
 * in the source, so the answer comes from the text on screen and not from how far
 * down it is: pictures and formulas make some pages much taller than others.
 */

/** Rehype step: writes each top-level block's place in the source on it. Goes before rehype-raw. */
export function markPlaces() {
  return (tree: any) => {
    for (const node of tree.children ?? []) {
      const at = node.position?.start?.offset
      if (node.type === 'element' && typeof at === 'number') node.properties = { ...node.properties, dataAt: at }
    }
  }
}

/** Page starts in the text as drawn, which preparing it for display makes a little longer. */
export function drawnBreaks(text: string, breaks: number[], prepare: (s: string) => string): number[] {
  const starts: number[] = []
  let sum = 0
  breaks.forEach((b, i) => { starts.push(sum); sum += prepare(text.slice(b, breaks[i + 1] ?? text.length)).length })
  const scale = sum ? prepare(text).length / sum : 1
  return starts.map(s => s * scale)
}

/** The page an offset is on, from 1. */
export function pageOf(offset: number, starts: number[]): number {
  let lo = 0, hi = starts.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (starts[mid] <= offset) lo = mid; else hi = mid - 1
  }
  return lo + 1
}

type Point = { at: number; y: number }

/** `value` on one axis to the other, along a straight line between two known points. */
function between(a: Point, b: Point, from: 'at' | 'y', value: number): number {
  const to = from === 'at' ? 'y' : 'at'
  const part = b[from] > a[from] ? (value - a[from]) / (b[from] - a[from]) : 0
  return a[to] + Math.min(1, Math.max(0, part)) * (b[to] - a[to])
}

/** The known points either side of a value. Measures only the few blocks it needs. */
function around(el: HTMLElement, from: 'at' | 'y', value: number, end: number): [Point, Point] {
  const nodes = el.querySelectorAll<HTMLElement>('[data-at]')
  const zero = el.getBoundingClientRect().top - el.scrollTop
  const point = (i: number): Point =>
    i < 0 ? { at: 0, y: 0 }
      : i >= nodes.length ? { at: end, y: el.scrollHeight }
        : { at: Number(nodes[i].dataset.at), y: nodes[i].getBoundingClientRect().top - zero }
  let lo = -1, hi = nodes.length
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (point(mid)[from] <= value) lo = mid; else hi = mid
  }
  return [point(lo), point(hi)]
}

/** The page at the top of the screen. At the very end it is the last one. */
export function pageAtTop(el: HTMLElement, starts: number[], end: number): number {
  if (el.scrollTop >= el.scrollHeight - el.clientHeight - 2) return el.scrollTop > 0 ? Math.max(1, starts.length) : 1
  const y = el.scrollTop + 4 // a page scrolled to its start is that page, whatever the rounding
  return pageOf(between(...around(el, 'y', y, end), 'y', y), starts)
}

/** How far to scroll for a page to start at the top. */
export function topOfPage(el: HTMLElement, page: number, starts: number[], end: number): number {
  const at = starts[Math.min(starts.length, Math.max(1, page)) - 1] ?? 0
  return at ? between(...around(el, 'at', at, end), 'at', at) : 0
}

/** The saved place: how far down, and the page that was. Older ones have no page. */
export function readPlace(saved: string | null): { frac: number; page: number | null } | null {
  const [f, p] = (saved ?? '').split(':').map(Number)
  if (!(f > 0 && f <= 1)) return null
  return { frac: f, page: Number.isInteger(p) && p > 0 ? p : null }
}
