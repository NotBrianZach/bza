/**
 * Cutting a section into numbered passages, and finding a quotation in them.
 *
 * The second half is the safeguard this feature rests on. A model is asked to
 * quote the text for everything it says, and the quotation is looked up here.
 * What is kept is the book's own words at that place, never the model's copy,
 * and an idea whose quotation is not in the book is dropped.
 */

export interface Passage {
  /** 1-based, and what the model cites. */
  n: number
  page: number
  /** Where the raw passage starts in the whole text. */
  offset: number
  /** Raw, as stored. Hash this. */
  raw: string
  /** Readable: no image markup, no link targets. */
  text: string
}

export interface Located { passage: Passage; excerpt: string }

const TARGET = 500
const LONGEST = 1_600

export function readable(raw: string): string {
  return raw
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>\n]{1,200}>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim()
}

export function splitPassages(text: string, start: number, end: number, breaks: number[]): Passage[] {
  const out: Passage[] = []
  let page = 1
  const push = (from: number, to: number) => {
    const raw = text.slice(from, to)
    const clean = readable(raw)
    if (clean.length < 20) return
    while (page < breaks.length && breaks[page] <= from) page++
    out.push({ n: out.length + 1, page, offset: from, raw, text: clean })
  }

  let from = start
  const gaps = /\n\s*\n/g
  gaps.lastIndex = start
  for (;;) {
    const m = gaps.exec(text)
    const stop = !m || m.index >= end ? end : m.index
    // One very long paragraph is cut at the ends of sentences.
    while (stop - from > LONGEST) {
      const window = text.slice(from, from + LONGEST)
      const cut = Math.max(window.lastIndexOf('. '), window.lastIndexOf('? '), window.lastIndexOf('。'), window.lastIndexOf('\n'))
      const to = from + (cut > TARGET ? cut + 1 : LONGEST)
      push(from, to)
      from = to
    }
    if (stop - from >= TARGET || stop === end) {
      if (stop > from) push(from, stop)
      from = stop
    }
    if (stop === end) break
  }
  return out
}

/** Letters and digits only, lowercased, with the way back to the original. */
export function skeleton(s: string): { key: string; at: number[] } {
  let key = ''
  const at: number[] = []
  for (let i = 0; i < s.length; i++) {
    const c = s[i].toLowerCase()
    if (/[\p{L}\p{N}]/u.test(c)) {
      for (const ch of c) { key += ch; at.push(i) }
    }
  }
  return { key, at }
}

/** Enough characters that a match is a quotation and not a coincidence. */
const enough = (key: string) => (/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(key) ? 6 : 16)

export function locateQuote(quote: string, passages: Passage[], hint?: number): Located | null {
  // A model joins two places with an ellipsis. Either half will do.
  const parts = quote.split(/\.{3}|…/).map(p => skeleton(p).key).sort((a, b) => b.length - a.length)
  const wanted = parts[0] ?? ''
  if (wanted.length < enough(wanted)) return null

  const ordered = [...passages].sort((a, b) =>
    Math.abs(a.n - (hint ?? a.n)) - Math.abs(b.n - (hint ?? b.n)))
  const find = (needle: string): Located | null => {
    for (const p of ordered) {
      const { key, at } = skeleton(p.text)
      const i = key.indexOf(needle)
      if (i < 0) continue
      return { passage: p, excerpt: whole(p.text, at[i], at[i + needle.length - 1]) }
    }
    return null
  }
  // A long quotation often drifts by a word near its end, so a long opening is
  // accepted as well. What is stored is still what the book says there.
  return find(wanted) ?? (wanted.length >= 48 ? find(wanted.slice(0, 32)) : null)
}

/** The sentence around a match, within reason. */
function whole(text: string, from: number, to: number): string {
  const before = text.slice(0, from)
  const open = Math.max(before.lastIndexOf('. '), before.lastIndexOf('? '), before.lastIndexOf('! '), before.lastIndexOf('\n'))
  const a = from - open < 160 ? (open < 0 ? 0 : open + 1) : from
  const rest = text.slice(to + 1)
  const close = rest.search(/[.?!。](\s|$)|\n/)
  const b = close >= 0 && close < 200 ? to + 1 + close + (rest[close] === '\n' ? 0 : 1) : to + 1
  const out = text.slice(a, b).replace(/\s+/g, ' ').trim()
  return out.length <= 420 ? out : `${out.slice(0, 419).trimEnd()}…`
}
