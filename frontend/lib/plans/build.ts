import { createClient } from '@supabase/supabase-js'
import { logProviderCall } from '@/lib/apiCost'
import { CHAT_MODEL } from '@/lib/models'
import { serverData } from '@/lib/supabaseSchema'
import { conceptSequence } from './atlas'
import { judge } from './gate'
import { SearchUnavailable, search } from './websearch'

/**
 * Turn a goal into a reading plan.
 *
 * The pipeline, and the order is the argument:
 *
 *   1. ASK THE ATLAS FIRST. Free, synchronous, and better than search for the
 *      ground it covers — prerequisite edges ARE reading order. See atlas.ts.
 *   2. Ask a model for a handful of search queries, not one. A goal is not a
 *      query: "maths for 3D modelling" needs vectors, matrices and quaternions
 *      asked about separately, and a single search returns the overview pages
 *      that teach none of them.
 *   3. Search each query.
 *   4. Gate the results. `s.jina.ai` never misses, so this is the stage that
 *      decides whether the plan says anything. It may reject everything.
 *   5. Write what survived.
 *
 * ── IT MAY PRODUCE NOTHING, AND THAT IS A SUCCESS ─────────────────────────
 *
 * `status = 'empty'` with `searched` and `kept` recorded. A niche goal SHOULD
 * come back empty rather than padded, and the counters are what let somebody
 * reading the row tell "we looked at 40 results and none qualified" from "the
 * builder crashed". Both would otherwise be a plan with no items.
 *
 * ── WHY IT RUNS DETACHED ──────────────────────────────────────────────────
 *
 * Measured: 23.5s for a first Jina query and 9.9s thereafter. Four queries plus
 * two model calls is a minute or more, which is past any sensible request
 * timeout and well past a person's patience. The route writes the `building`
 * row, returns its id, and calls this without awaiting — the reader polls.
 *
 * On Cloudflare that detachment has a known hazard, and it is the reason this
 * writes its results in ONE batch at the end rather than streaming items in: an
 * isolate can be torn down when the response completes, so work after the
 * response is not guaranteed to finish. A plan that half-wrote itself would be
 * indistinguishable from a plan still building. One write means the row is
 * either `building` (possibly abandoned) or complete, and a stale `building`
 * row older than a few minutes is recoverable by rebuilding.
 */

const MAX_QUERIES = 4

function db() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { ...serverData, auth: { persistSession: false, autoRefreshToken: false } },
  )
}

const QUERY_SYSTEM = `You turn a learning goal into web search queries.

Give between 2 and ${MAX_QUERIES} queries, each aimed at ONE prerequisite or sub-topic rather than the whole goal. Prefer the phrasing a good tutorial or textbook chapter would actually use. Avoid the word "best", avoid "top 10", avoid anything that would return a listicle or a course catalogue.

Also give a short plain title for the plan, under 60 characters.

Return ONLY JSON: {"title":"...","queries":["...","..."]}`

/**
 * Ask for the queries. Falls back to the goal itself as a single query.
 *
 * The fallback is deliberate and narrow: one search on the raw goal is a worse
 * plan but still a real one, where failing the whole build because the query
 * writer was unreachable would throw away the atlas half too — which costs
 * nothing and is often the more useful half.
 */
async function plannedQueries(
  userId: string,
  goal: string,
): Promise<{ title: string | null; queries: string[] }> {
  const key = process.env.OPENROUTER_API_KEY
  if (!key) return { title: null, queries: [goal] }

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: CHAT_MODEL,
        max_tokens: 400,
        usage: { include: true },
        messages: [
          { role: 'system', content: QUERY_SYSTEM },
          { role: 'user', content: `GOAL: ${goal}` },
        ],
      }),
      signal: AbortSignal.timeout(45_000),
    })
    if (!res.ok) return { title: null, queries: [goal] }
    const data = await res.json()
    await logProviderCall(userId, data, { model: CHAT_MODEL, endpoint: 'plan-queries' })

    const text: string = (data?.choices?.[0]?.message?.content ?? '').trim()
    const start = text.indexOf('{')
    const end = text.lastIndexOf('}')
    if (start < 0 || end <= start) return { title: null, queries: [goal] }
    const obj = JSON.parse(text.slice(start, end + 1)) as { title?: string; queries?: unknown[] }
    const queries = (obj.queries ?? [])
      .filter((q): q is string => typeof q === 'string' && q.trim().length > 2)
      .map(q => q.trim())
      .slice(0, MAX_QUERIES)
    return {
      title: typeof obj.title === 'string' && obj.title.trim() ? obj.title.trim().slice(0, 120) : null,
      // An empty list means the model declined to split the goal; one search on
      // the goal is better than none.
      queries: queries.length ? queries : [goal],
    }
  } catch {
    return { title: null, queries: [goal] }
  }
}

/** Build the plan and write the result. Never throws; records failure on the row. */
export async function buildPlan(planId: string, userId: string, goal: string): Promise<void> {
  const supabase = db()

  const finish = async (fields: Record<string, unknown>) => {
    // `user_id` in the filter as well as `id`, because this runs under the
    // service-role client where RLS is off and the explicit filter is the
    // access control — the subject of migration 81.
    await supabase.from('reading_plans')
      .update({ ...fields, updated_at: new Date().toISOString() })
      .eq('id', planId).eq('user_id', userId)
  }

  try {
    // ── 1. The atlas half. Free, and often the better half. ──────────────
    const concepts = conceptSequence(goal)

    // ── 2-4. The web half. ───────────────────────────────────────────────
    const { title, queries } = await plannedQueries(userId, goal)

    let searched = 0
    const seenUrl = new Set<string>()
    const kept: { title: string; url: string; why: string; relevance: number }[] = []

    for (const q of queries) {
      let results
      try {
        results = await search(userId, q)
      } catch (e) {
        if (e instanceof SearchUnavailable) {
          // One dead query does not kill the plan: the others may work and the
          // atlas half already stands. Logged so a systematic outage is
          // visible rather than showing up as consistently thin plans.
          console.warn(`[plan] search failed for "${q}": ${e.message}`)
          continue
        }
        throw e
      }
      searched += results.length

      // Deduped BEFORE judging, so the gate is not paid to rank the same url
      // twice — four queries about one goal overlap heavily.
      const fresh = results.filter(r => !seenUrl.has(r.url))
      fresh.forEach(r => seenUrl.add(r.url))

      for (const j of await judge(userId, goal, fresh)) {
        kept.push({ title: j.title, url: j.url, why: j.why, relevance: j.relevance })
      }
    }

    // ── 5. Write once. ───────────────────────────────────────────────────
    const rows: Record<string, unknown>[] = []
    let position = 0
    for (const c of concepts) {
      rows.push({
        plan_id: planId, user_id: userId, position: position++,
        kind: 'concept', title: c.name, ref: c.conceptId, url: null,
        why: c.hits > 0
          ? 'Mapped in the concept atlas — practise it directly.'
          : 'A prerequisite the atlas puts before the part you asked about.',
        // No relevance: this is a graph fact rather than a judgement, and
        // writing a number here would invite comparing it with the gate's.
        relevance: null,
      })
    }
    for (const k of kept) {
      rows.push({
        plan_id: planId, user_id: userId, position: position++,
        kind: 'source', title: k.title.slice(0, 300), url: k.url, ref: null,
        why: k.why, relevance: k.relevance,
      })
    }

    if (rows.length === 0) {
      await finish({
        status: 'empty', title, searched, kept: 0,
        note: searched === 0
          ? 'No search results came back at all, and the concept atlas has nothing mapped for this goal yet.'
          : `Looked at ${searched} results and none of them would actually teach this. Try naming a narrower starting point.`,
      })
      return
    }

    // `upsert` rather than `insert`: the unique index on (plan_id, url) makes a
    // retry after a partial write a no-op instead of a duplicate-key failure.
    const { error } = await supabase.from('reading_plan_items')
      .upsert(rows, { onConflict: 'plan_id,url', ignoreDuplicates: true })
    if (error) throw new Error(`writing items failed: ${error.message}`)

    await finish({ status: 'ready', title, searched, kept: kept.length })
  } catch (e) {
    const msg = String((e as Error)?.message ?? e).slice(0, 300)
    console.warn(`[plan] build failed for ${planId}: ${msg}`)
    await finish({ status: 'failed', note: msg })
  }
}
