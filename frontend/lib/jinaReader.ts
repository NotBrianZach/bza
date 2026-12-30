/**
 * r.jina.ai puts a few lines of its own above what it read: `Title:`,
 * `URL Source:`, sometimes `Published Time:`, `Warning:` or `Number of Pages:`,
 * and then `Markdown Content:`. For an uploaded PDF the source is a signed link
 * to the reader's own file, so those lines must not become page one.
 *
 * `Markdown Content:` is what proves the lines are Jina's. Without it nothing is
 * removed: a document may really open "Title: Of Mice and Men".
 */
export function splitJinaHeader(raw: string): { header: Record<string, string>; body: string; framed: boolean } {
  const lines = raw.split('\n')
  const header: Record<string, string> = {}
  // Capped: a document made entirely of `Key: value` lines is not a header.
  for (let i = 0, seen = 0; i < lines.length && seen < 12; i++) {
    if (!lines[i].trim()) continue
    seen++
    const m = lines[i].match(/^([A-Z][A-Za-z ]{1,24}):\s*(.*)$/)
    if (!m) break
    const key = m[1].toLowerCase()
    header[key] = m[2].trim()
    if (key === 'markdown content') return { header, body: lines.slice(i + 1).join('\n').trim(), framed: true }
  }
  return { header: {}, body: raw.trim(), framed: false }
}
