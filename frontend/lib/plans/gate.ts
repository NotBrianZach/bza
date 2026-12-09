import { logProviderCall } from '@/lib/apiCost'
import { CHAT_MODEL } from '@/lib/models'
import type { SearchResult } from './websearch'

/**
 * Which search results are actually about the goal, and in what order.
 *
 * ── WHY THIS IS A SEPARATE STAGE AND NOT PART OF THE SEARCH ───────────────
 *
 * Because `s.jina.ai` never misses. Measured 2026-12-09: the nonsense query
 * "zzqx glorbnax treatise on wimbulation 7741" returned HTTP 200 with ten
 * results, led by "A Treatise on the Astrolabe". A plan built on result count
 * would therefore produce a confident, plausible, entirely useless curriculum
 * for any goal the web does not cover — and would look identical to a good one.
 *
 * So relevance is decided here, after the fact, and this module's contract is
 * that IT MAY RETURN NOTHING. That is not an error path; it is the correct
 * answer to a niche goal, and the caller records it as `status = 'empty'` with
 * the searched/kept counts intact so a successful-but-empty run can be told
 * from a crash.
 *
 * ── WHY A MODEL AND NOT AN EMBEDDING SIMILARITY ───────────────────────────
 *
 * The app already has embeddings (lib/librarian/embeddings.ts) and cosine
 * similarity would be cheaper. It would also answer the wrong question. "Is
 * this text about the same subject as the goal" is what similarity measures;
 * what a curriculum needs is "would reading this teach the thing", and those
 * part company exactly where it matters — a course catalogue page, a listicle
 * and a paywalled abstract all score high on subject and teach nothing.
 *
 * ── THE PROMPT IS WRITTEN TO MAKE REJECTION EASY ──────────────────────────
 *
 * A model asked to rank N items will rank them; asked to score them it will
 * find something to like. The instructions below therefore state the null
 * outcome explicitly, name the failure modes to reject by example, and ask for
 * a reason per item. The reason is not decoration: it becomes
 * `reading_plan_items.why`, which is the reader's answer to "why is this in my
 * plan" — and the suggested feed already established that such an answer must
 * come from a stored decision rather than be regenerated later.
 */

export interface JudgedResult extends SearchResult {
  /** 0..1. The caller keeps what clears `KEEP_ABOVE`. */
  relevance: number
  /** One sentence, the model's own, stored as the item's `why`. */
  why: string
}

/**
 * The floor a result has to clear.
 *
 * 0.6 and not 0.5: the midpoint is where a model puts things it has no opinion
 * about, so a 0.5 threshold keeps the shrug. Chosen in the same spirit as the
 * suggested feed's 0.15 bridge floor — a weak item withheld costs the reader
 * nothing, and a weak item kept costs them the trust they had in the list.
 */
export const KEEP_ABOVE = 0.6

/** At most this many survive, however good they look. A curriculum is not a bibliography. */
export const MAX_KEPT = 8

const SYSTEM = `You are judging whether search results would actually teach somebody a stated goal.

For each result, give a relevance from 0 to 1 and one short sentence saying what it is for.

The search engine you are reading results from NEVER returns nothing. It pads any query with loosely-related matches, so a result set that looks full may contain nothing relevant at all. Assume that is the case until a specific result proves otherwise.

Score at or below 0.3, and say so plainly:
- course catalogues, syllabus index pages, "top 10" listicles, link farms
- paywalled abstracts and anything that is mostly a sign-up form
- a page about the right SUBJECT that teaches none of it
- a result whose connection to the goal is a single shared word

Score above 0.6 only if reading the thing would move somebody toward the goal.

An empty result is a correct answer. If none of them qualify, return an empty array. Do not pad, do not promote the least bad option, and do not rescore to fill a list.

Return ONLY JSON: {"judged":[{"index":0,"relevance":0.8,"why":"..."}]}
Omit results you are rejecting entirely rather than scoring them low, unless a low score is informative.`

/**
 * Judge one batch of results against the goal.
 *
 * Fails CLOSED. If the model is unreachable or returns something unparseable,
 * the answer is an empty array rather than the unjudged input — admitting
 * everything on a judge failure is how a safety stage becomes decoration, and
 * it is the same reasoning app/api/learn/verify/route.ts gives for returning an
 * inconclusive ruling as inconclusive instead of rounding it.
 */
export async function judge(
  userId: string,
  goal: string,
  results: SearchResult[],
): Promise<JudgedResult[]> {
  if (results.length === 0) return []

  const key = process.env.OPENROUTER_API_KEY
  if (!key) return []

  const listed = results
    .map((r, i) => `[${i}] ${r.title}\n    ${r.url}\n    ${r.snippet.slice(0, 400)}`)
    .join('\n\n')

  let data: any
  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: CHAT_MODEL,
        max_tokens: 1500,
        usage: { include: true },
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: `GOAL: ${goal}\n\nRESULTS:\n${listed}` },
        ],
      }),
      signal: AbortSignal.timeout(60_000),
    })
    if (!res.ok) {
      console.warn(`[plan-gate] judge returned ${res.status} — rejecting the batch`)
      return []
    }
    data = await res.json()
  } catch (e) {
    console.warn(`[plan-gate] judge unreachable: ${(e as Error)?.message ?? e}`)
    return []
  }

  await logProviderCall(userId, data, { model: CHAT_MODEL, endpoint: 'plan-gate' })

  const content: string = data?.choices?.[0]?.message?.content ?? ''
  const parsed = parseJudgement(content)
  if (!parsed) {
    console.warn('[plan-gate] unparseable judgement — rejecting the batch')
    return []
  }

  const out: JudgedResult[] = []
  for (const j of parsed) {
    const src = results[j.index]
    // An index the model invented refers to nothing. Dropped rather than
    // clamped: a clamp would attach one result's verdict to another's url,
    // which is worse than losing the verdict.
    if (!src) continue
    if (!(j.relevance > KEEP_ABOVE)) continue
    out.push({ ...src, relevance: j.relevance, why: j.why })
  }

  // Best first, so `position` is a reading order rather than a search order.
  out.sort((a, b) => b.relevance - a.relevance)
  return out.slice(0, MAX_KEPT)
}

/**
 * Pull the judgement out of a completion.
 *
 * Tolerant of a fenced block and of prose around the object, because those are
 * the two things every model does occasionally regardless of instructions.
 * Returns null — not an empty array — when nothing parses, so the caller can
 * tell "the judge rejected everything" from "the judge malfunctioned". Those
 * are the same outcome for this plan and different for whoever reads the log.
 */
function parseJudgement(raw: string): { index: number; relevance: number; why: string }[] | null {
  const text = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) return null
  let obj: any
  try { obj = JSON.parse(text.slice(start, end + 1)) } catch { return null }
  if (!Array.isArray(obj?.judged)) return null
  return obj.judged
    .map((j: any) => ({
      index: Number(j?.index),
      relevance: Number(j?.relevance),
      why: typeof j?.why === 'string' ? j.why.trim().slice(0, 300) : '',
    }))
    .filter((j: any) => Number.isInteger(j.index) && Number.isFinite(j.relevance))
}
