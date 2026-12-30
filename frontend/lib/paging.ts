/** One page of a list. A page past the end, as after deleting the last book on it, is the last page. Pure. */
export interface Paged<T> { shown: T[]; page: number; pages: number; from: number; to: number; total: number }

export function pageOf<T>(all: T[], page: number, size: number): Paged<T> {
  const pages = Math.max(1, Math.ceil(all.length / size))
  const at = Math.min(pages, Math.max(1, Math.floor(page) || 1))
  const start = (at - 1) * size
  const shown = all.slice(start, start + size)
  return { shown, page: at, pages, from: shown.length ? start + 1 : 0, to: start + shown.length, total: all.length }
}

/** Page numbers to offer: the ends, this one and its neighbours. 0 is a gap, and a gap of one page is that page. */
export function pageNumbers(page: number, pages: number): number[] {
  const want = [...new Set([1, page - 1, page, page + 1, pages])].filter(n => n >= 1 && n <= pages).sort((a, b) => a - b)
  return want.flatMap((n, i) => {
    const gap = i ? n - want[i - 1] : 1
    return gap === 1 ? [n] : gap === 2 ? [n - 1, n] : [0, n]
  })
}
