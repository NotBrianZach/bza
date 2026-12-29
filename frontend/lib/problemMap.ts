/**
 * A book's problems: finding them, how they relate, and a story through them. The
 * prompts are here, and what a model's answer becomes. Pure.
 *
 * Problems are numbered for the model and matched back by number. Two problems in
 * a book often share a title, and a title it retyped would match nothing.
 */
export interface MapProblem { id: string; title: string; text: string }
export interface MapEdge { from: string; to: string; label: string; type: string }
export interface StoryNode { id: string; narrative: string; imagePrompt: string; choices: { targetId: string; text: string }[] }

const TYPES = ['prerequisite', 'builds_on', 'same_technique', 'alternative', 'harder_version']
export const MOST_EDGES = 60
export const MOST_SCENES = 12

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const numbered = (problems: MapProblem[], each: number) => problems.map((p, i) => `[${i}] ${p.title}: ${p.text.slice(0, each)}`).join('\n')

function rows(raw: string): Record<string, unknown>[] | null {
  try {
    const all = JSON.parse(raw.slice(raw.indexOf('['), raw.lastIndexOf(']') + 1))
    return Array.isArray(all) ? all.filter(r => r && typeof r === 'object') : null
  } catch { return null }
}

export const edgesPrompt = (book: string, problems: MapProblem[]) => `You are a math curriculum expert. These problems are from ${book}, numbered:

${numbered(problems, 200)}

Which of them really bear on each other? Reply with a JSON array of at most ${MOST_EDGES}, the most useful first:
[{"from": 0, "to": 1, "label": "why, in a few words", "type": "prerequisite|builds_on|same_technique|alternative|harder_version"}]
"from" and "to" are the numbers in brackets. Return ONLY the JSON array.`

/** Null if it could not be read, which is not the same as finding none. */
export function readEdges(raw: string, problems: MapProblem[]): MapEdge[] | null {
  const seen = new Set<string>()
  return rows(raw)?.flatMap(r => {
    const [from, to, type] = [problems[Number(r.from)], problems[Number(r.to)], String(r.type)]
    const key = `${from?.id} ${to?.id}`
    if (!from || !to || from === to || !TYPES.includes(type) || seen.has(key)) return []
    seen.add(key)
    return [{ from: from.id, to: to.id, label: text(r.label, 200), type }]
  }).slice(0, MOST_EDGES) ?? null
}

export function storyPrompt(book: string, problems: MapProblem[], edges: MapEdge[], style: string) {
  const at = new Map(problems.map((p, i) => [p.id, i]))
  const known = edges.filter(e => at.has(e.from) && at.has(e.to)).map(e => `${at.get(e.from)} to ${at.get(e.to)}: ${e.type}, ${e.label}`)
  return `You are a creative math storyteller. These problems are from ${book}, numbered:

${numbered(problems, 150)}${known.length ? `\n\nHow they relate:\n${known.join('\n')}` : ''}

Write a choose-your-own-adventure story${style ? ` in the style of: ${style}` : ''} that leads a student through ${problems.length > MOST_SCENES ? `the best ${MOST_SCENES}` : 'them'} in a sensible order. One scene for each problem, the first scene first:
[{"problem": 0, "text": "2 or 3 sentences that lead into the problem", "image": "what a picture of the scene would show", "choices": [{"text": "what the student does next", "problem": 1}]}]
"problem" is a number in brackets, and a choice may only lead to a problem that has a scene. The last scene has no choices. Do not solve or change the problems. Use $...$ for math. Return ONLY the JSON array.`
}

export function readStory(raw: string, problems: MapProblem[]): StoryNode[] | null {
  const scenes = new Map<string, Record<string, unknown>>()
  const all = rows(raw)
  if (!all) return null
  for (const r of all) {
    const p = problems[Number(r.problem)]
    if (p && text(r.text, 2000) && !scenes.has(p.id)) scenes.set(p.id, r)
  }
  return [...scenes].map(([id, r]) => ({
    id, narrative: text(r.text, 2000), imagePrompt: text(r.image, 500),
    choices: (Array.isArray(r.choices) ? r.choices as Record<string, unknown>[] : []).flatMap(c => {
      const to = problems[Number(c?.problem)]?.id
      const said = text(c?.text, 300)
      return to && to !== id && scenes.has(to) && said ? [{ targetId: to, text: said }] : []
    }),
  }))
}

// ── Finding them on a page ─────────────────────────────────────────────────

export const EXERCISE_HEADER_RE = /^(?:#{1,4}\s+)?(?:\*{0,2})?(?:EXERCISES?\b|PROBLEMS?\s*(?:SETS?)?\b|HOMEWORK|WORKSHEET|PRACTICE|ASSIGNMENT|DRILL)\b/i
const SECTION_BREAK_RE = /^(?:#{1,4}\s|\\(?:section|subsection|chapter)\*?\{|(?:\*{0,2})?(?:EXERCISES?|EXAMPLES?|PROBLEMS?\s|THEOREMS?|LEMMAS?|DEFINITIONS?|PROOFS?|SOLUTIONS?)\s+[\d\[])/i
/** "Exercise 1.2 Prove that…", with the number and the words. */
const PROBLEM_RE = /^(?:\*{0,2})?(?:Exercise|Problem|Question)\s+(\d+(?:[.\-–]\d+)*[a-z]?)[.):]?\s*(?:\*{0,2})?[.:]?\s*(.{8,})/i

/**
 * The numbered problems on a page that has any, or else its exercise sections
 * whole. A page with no exercises gives nothing, so contents and prose stay out.
 */
export function extractProblems(source: string, pageNum: number): (MapProblem & { pageNum: number })[] {
  const lines = source.split('\n').map(l => l.trim())
  if (!lines.some(l => EXERCISE_HEADER_RE.test(l))) return []
  const found = lines.flatMap((line, start) => {
    const title = line.match(PROBLEM_RE)?.[1]
    if (!title) return []
    let end = start + 1
    while (end < lines.length && lines[end] && !PROBLEM_RE.test(lines[end]) && !SECTION_BREAK_RE.test(lines[end])) end++
    return [{ id: `map-${pageNum}-${start}`, title, text: lines.slice(start, end).join('\n'), pageNum }]
  })
  if (found.length) return found
  return lines.flatMap((line, start) => {
    if (!EXERCISE_HEADER_RE.test(line)) return []
    const next = lines.findIndex((l, i) => i > start && (EXERCISE_HEADER_RE.test(l) || SECTION_BREAK_RE.test(l)))
    const text = lines.slice(start, next < 0 ? lines.length : next).join('\n').trim()
    const title = line.replace(/^#{1,4}\s+/, '').replace(/\*{1,2}/g, '').trim()
    return text.length > 20 ? [{ id: `map-blk-${pageNum}-${start}`, title: title.length > 45 ? `${title.slice(0, 45)}…` : title, text, pageNum }] : []
  })
}
