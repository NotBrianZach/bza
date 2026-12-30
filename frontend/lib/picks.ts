/** Ticking many things at once. Pure. */

/** Everything from one to the other, both included, in the order shown. Just `to` if `from` is not shown. */
export function between(shown: string[], from: string | null, to: string): string[] {
  const a = from === null ? -1 : shown.indexOf(from), b = shown.indexOf(to)
  if (b < 0) return []
  return a < 0 ? [to] : shown.slice(Math.min(a, b), Math.max(a, b) + 1)
}

export const stateOf = (ids: string[], on: (id: string) => boolean): 'all' | 'some' | 'none' => {
  const n = ids.filter(on).length
  return n === 0 ? 'none' : n === ids.length ? 'all' : 'some'
}

/** The words typed, in any order, anywhere in the text. */
export const matches = (typed: string, ...texts: (string | undefined)[]) => {
  const text = texts.filter(Boolean).join(' ').toLowerCase()
  return typed.toLowerCase().split(/\s+/).every(w => text.includes(w))
}
