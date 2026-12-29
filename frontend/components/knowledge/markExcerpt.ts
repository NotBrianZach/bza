import { skeleton } from '@/lib/knowledge/passages'

/**
 * Light up an excerpt in the page once it has been drawn, and scroll to it.
 *
 * Uses the CSS highlight registry, so React's own nodes are left alone. Where the
 * browser has none, or a formula breaks the words up, the notice above the page
 * still shows them. Returns a function that takes it away.
 */
export function markExcerpt(excerpt: string): () => void {
  const wanted = skeleton(excerpt).key.slice(0, 60)
  if (wanted.length < 16) return () => {}
  const registry = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights
  let tries = 0
  const timer = setInterval(() => {
    if (++tries > 40) clearInterval(timer)
    for (const root of document.querySelectorAll('.bza-reader-text')) {
      const nodes: { node: Text; key: string; at: number[] }[] = []
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      while (walk.nextNode()) nodes.push({ node: walk.currentNode as Text, ...skeleton((walk.currentNode as Text).data) })
      const all = nodes.map(n => n.key).join('')
      const start = all.indexOf(wanted)
      if (start < 0) continue
      const place = (i: number): [Text, number] => {
        for (const n of nodes) { if (i < n.key.length) return [n.node, n.at[i]]; i -= n.key.length }
        throw new Error('past the end')
      }
      // As much of the excerpt as runs on from its opening words.
      const full = skeleton(excerpt).key
      let length = wanted.length
      while (length < full.length && all[start + length] === full[length]) length++
      const range = document.createRange()
      range.setStart(...place(start))
      const [last, at] = place(start + length - 1)
      range.setEnd(last, at + 1)
      const Highlight = (window as unknown as { Highlight?: new (r: Range) => unknown }).Highlight
      if (registry && Highlight) registry.set('kept-passage', new Highlight(range))
      range.startContainer.parentElement?.scrollIntoView({ block: 'center' })
      clearInterval(timer)
      return
    }
  }, 250)
  return () => { clearInterval(timer); registry?.delete('kept-passage') }
}
