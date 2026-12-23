/**
 * Draining Sequencebreaker's practice outbox.
 *
 * The bundle under public/games/sequencebreaker/play/ writes one record per
 * answered Codex question to `localStorage['breaker.obs.v1']`, a ring of the last
 * 200. It cannot send them anywhere: it is reached by a plain <a> to a static
 * asset and is never framed, so `window.parent === window` and there is nobody to
 * postMessage. The bundle and this app do share an origin, which is what makes an
 * outbox work and is also the reason the bundle must never reach for the Supabase
 * token sitting beside its own keys. So the bundle queues and this module
 * collects.
 *
 * ── WHAT THIS DELIBERATELY DOES NOT DO ────────────────────────────────────
 *
 * It does not write to `knowledge_nodes`, and that is a decision rather than an
 * omission. Three reasons, in descending order of how much they should stop you:
 *
 *  1. It would need a synthetic `books` row, and that question is now SETTLED: no.
 *     `knowledge_nodes.book_id` is `not null references books (id)`
 *     (supabase/setup/archive/62_knowledge_graph_ddl.sql), so crediting here means
 *     minting a row in a table that means "a thing the learner is reading"
 *     everywhere else in the app. `booksQueries.getBooks` is `.select('*')` with no
 *     kind filter and more than a dozen modules read `from('books')` — the library
 *     listing, search, analytics, reading streaks, the librarian. A game row would
 *     surface in all of them until every one grew a special case, and the first
 *     person to add a thirteenth reader would not know to.
 *
 *     If practice is ever credited, the destination is the CONCEPT ATLAS, not this
 *     table: its scheduler is assistance-aware, which is the exact distinction the
 *     per-attempt outbox exists to record, while `knowledge_nodes`'s SM-2 is
 *     graph-blind and stores an assisted and an independent success identically.
 *     That route is blocked on its own prerequisite — the forty sequence concepts
 *     are `fidelity: 'guided'`, so `tests/games-logic.mjs` forbids citing them and
 *     nothing can be practised against them yet.
 *  2. The evidence is weaker than that graph's own bar. One observation is one
 *     four-option question, so an unaided first pick is 1/4 by chance and the
 *     two-consecutive-pass gate is guessable about 6% of the time; the reading
 *     quiz it would share a table with is five questions at a 0.6 threshold,
 *     twice — roughly 1%.
 *  3. SPEC-LEARNING §9 in the math workbench says an admired game move
 *     "contributes nothing to any strength, interval, or mastery value", and
 *     components/concepts/ConceptGraph.tsx prints "nothing here is scored or
 *     recorded" on every concept a game declares. An answered question is
 *     arguably not a game move, but it is close enough that the person who wrote
 *     §9 should say so rather than have it inferred here.
 *
 * So this reads, summarises and clears. Showing a learner their own practice
 * record is useful and claims nothing. `docs/knowledge-sync.md` in the oeisgame
 * repo holds the design for the crediting path if it is ever wanted.
 *
 * Everything below is pure except `drain`, so tests/games-outbox.mjs can cover
 * the parsing and the arithmetic without a browser.
 */

export const PRACTICE_OUTBOX = 'breaker.obs.v1'

/** One answered Codex question, as the bundle writes it. */
export interface PracticeObservation {
  /** OEIS A-number without the `A`, matching the bundle's `seqs[i][1]`. */
  a: string
  /** The index the question asked for. */
  term: number
  /** Correct on the first pick, before any wrong one. */
  firstTry: boolean
  /** How many wrong picks preceded the answer. */
  wrong: number
  /** Whether `reveal` had already shown the answer. */
  revealed: boolean
  at: number
}

export interface PracticeSummary {
  a: string
  attempts: number
  /** Unaided and first pick. The only count worth calling evidence. */
  unaided: number
  /** Answered, but only after a wrong pick. */
  recovered: number
  /** The answer was revealed rather than found. */
  revealed: number
  /** Most recent `at`, so a caller can sort by recency without re-scanning. */
  lastAt: number
}

/**
 * Parse an outbox payload, discarding anything that is not a well-formed record.
 *
 * Permissive on purpose, and the reason is that the producer is a static bundle
 * nobody versions in step with this file: an older build writing a field this one
 * has not heard of must not take the whole queue down, and a corrupted entry must
 * not strand the 199 beside it. Anything missing a field this module actually
 * reads is dropped rather than defaulted, because a defaulted `firstTry` would
 * invent evidence.
 */
export function parseOutbox(raw: string | null): PracticeObservation[] {
  if (!raw) return []
  let parsed: unknown
  try { parsed = JSON.parse(raw) } catch { return [] }
  if (!Array.isArray(parsed)) return []
  return parsed.filter((o): o is PracticeObservation =>
    !!o && typeof o === 'object' &&
    typeof (o as PracticeObservation).a === 'string' &&
    /^\d{6}$/.test((o as PracticeObservation).a) &&
    typeof (o as PracticeObservation).term === 'number' &&
    typeof (o as PracticeObservation).firstTry === 'boolean' &&
    typeof (o as PracticeObservation).wrong === 'number' &&
    typeof (o as PracticeObservation).revealed === 'boolean' &&
    typeof (o as PracticeObservation).at === 'number',
  )
}

/**
 * Fold observations into one row per sequence.
 *
 * The three counts are kept apart rather than summed into a rate, because that is
 * the whole point of recording per attempt: a learner who found six answers
 * unaided and one who revealed six have the same "7 practised" and nothing else
 * in common. Sorted by most recent first — a practice list is read as "what have
 * I just been doing", not alphabetically.
 */
export function summarise(obs: PracticeObservation[]): PracticeSummary[] {
  const by = new Map<string, PracticeSummary>()
  for (const o of obs) {
    const row = by.get(o.a) ?? { a: o.a, attempts: 0, unaided: 0, recovered: 0, revealed: 0, lastAt: 0 }
    row.attempts++
    if (o.revealed) row.revealed++
    else if (o.firstTry) row.unaided++
    else row.recovered++
    row.lastAt = Math.max(row.lastAt, o.at)
    by.set(o.a, row)
  }
  return [...by.values()].sort((x, y) => y.lastAt - x.lastAt)
}

/**
 * Read the outbox and clear it.
 *
 * Clearing after a successful read, not before: a caller that throws while
 * rendering has already lost the batch either way, and the alternative — clear
 * last — would re-show the same practice forever if anything downstream failed.
 * Returns an empty array outside the browser so a server render is a no-op rather
 * than a crash.
 */
export function drain(): PracticeObservation[] {
  if (typeof window === 'undefined') return []
  let raw: string | null = null
  try { raw = window.localStorage.getItem(PRACTICE_OUTBOX) } catch { return [] }
  const obs = parseOutbox(raw)
  if (raw !== null) {
    try { window.localStorage.removeItem(PRACTICE_OUTBOX) } catch { /* quota or privacy mode */ }
  }
  return obs
}
