import { logProviderCall, providerUsage } from '@/lib/apiCost'
import { type SystemPrompt } from '@/lib/correlate/prompt'
import { readingLengths } from '@/lib/correlate/tuning'
import type { MediumId } from '@/lib/correlate/types'

import type { PreparedTurn } from './prepare'
const MODEL = process.env.LISTEN_MODEL || process.env.CORRELATE_MODEL || 'anthropic/claude-haiku-4-5'

/**
 * How long the interpreter gets before the turn gives up on it.
 *
 * Sixty seconds, chosen against the thing it must not interrupt rather than as a
 * round number: the slowest legitimate call is a first pass on the widest token
 * budget this engine sends, which is comfortably inside it. Before this there was
 * no deadline at all.
 */
const INTERPRETER_TIMEOUT_MS = 60_000

/**
 * How much the interpreter is allowed to think before it answers.
 *
 * Measured against the real API rather than reasoned about, because the default
 * turned out to be the single largest cost in the turn. Five samples on the
 * production prompt with a warm cache, `max_tokens: 2800`:
 *
 *   | reasoning        | latency      | output    | of which thinking |
 *   |------------------|--------------|-----------|-------------------|
 *   | default (on)     | 11–35s       | 866–2662  | 591–2047          |
 *   | `effort: low`    | 10–15s       | 636–1086  | 180–674           |
 *   | disabled         | 3.6–8.3s     | 217–529   | 0                 |
 *
 * **Default was spending most of the turn thinking**: one sample wrote 2,047
 * thinking tokens inside a 2,662-token response and came within 138 tokens of
 * the cap. That is not an abstract cost — it is the §21e truncation, arriving
 * from a direction nothing in the route could see. `low` leaves the same budget
 * two to four times the headroom.
 *
 * **Disabled is faster and is not safe here.** On a Radiohead-answering-Millet
 * turn it replied with the move itself — the one record `inPlay` forbids — and
 * its reading described the player as "replaying the same offering". That answer
 * would be rejected downstream and cost a retry, so the 3.6s is not really 3.6s.
 * `low` produced a valid, non-self reply on four turns out of four.
 *
 * So `low`, on the reading that this game does not want private deliberation:
 * the reading *is* the output here, not a conclusion derived from hidden work.
 * One knob, one place, measurements attached — raise it if readings get thin.
 *
 * Kept constant on purpose. Toggling it between turns would invalidate the
 * prompt cache every time, which the measurement also showed: the samples that
 * changed this setting reported `cached=0, write=4229` and the ones that did not
 * reported `cached=4229`.
 */
const REASONING_EFFORT = 'low'

/** One image put in front of the interpreter, with what it is of. */
export type InterpreterImage = { url: string; of: string; medium: MediumId }

export function interpreter({ userId, apiKey, tuning, game }: PreparedTurn) {
  // One place that talks to the model, because the reply pipeline below may need
  // to ask twice and the second ask must be identical in every respect but its
  // prompt. Returns raw content, or null when the provider itself failed.
  //
  // Hoisted above the world because a tier-3 switch has to author part of the
  // new game's seed before there is a world to play in — see step 3b.
  const useOpenRouter = !!process.env.OPENROUTER_API_KEY
  const apiUrl = useOpenRouter
    ? 'https://openrouter.ai/api/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions'
  const modelId = useOpenRouter ? MODEL : 'gpt-4o-mini'

  // From the Breadth axis, because the whole response is one JSON object: a budget
  // that runs out truncates the *object*, not the prose, so the turn comes back
  // unparseable rather than merely short. A flat 1400 was already marginal for a
  // neutral turn on a model that writes long. See `ReadingLengths.maxTokens`.
  const { maxTokens } = readingLengths(tuning)

  /**
   * Where the turn's wall clock went.
   *
   * ── WHY THIS EXISTS, AND WHY IT IS NOT A LOG LINE ─────────────────────────
   *
   * "Replies are slow" could not be answered from anything this route recorded.
   * `api_usage` has one row per interpreter call, which was enough to establish
   * the useful negative — 105 rows against 99 turns over 30 days, so the fallback
   * ladder fires on about one turn in sixteen and retries are NOT the common case
   * — and enough for nothing else. The rest had to be measured outside the
   * running system, against a reconstructed prompt, which measures the model but
   * not this route.
   *
   * So the split is recorded per turn and travels in the response, where the
   * board folds it into the `correlate_turn_played` event it already sends. No
   * new table, no migration, and the one thing a latency question always wants
   * first — is it the model or the catalogues? — becomes a query instead of an
   * afternoon.
   *
   * Counts as well as milliseconds, because a mean hides the shape: four
   * interpreter calls totalling 12s and one taking 12s are the same number and
   * completely different problems.
   */
  const clock = {
    startedAt: Date.now(),
    interpreterMs: 0,
    interpreterCalls: 0,
    resolveMs: 0,
    resolveCalls: 0,
  }

  const runInterpreter = async (
    /**
     * Two parts when the prefix is worth caching, one string when it is not.
     *
     * A plain string is the ordinary case and means "no breakpoint": the retry,
     * the seed call, the salvage account and the composed floor are one-offs
     * whose prefix nothing reuses, and a `cache_control` marker there would pay
     * the write premium for a read that never happens. Only the first pass — the
     * call that repeats every turn with the same prefix — hands over a split.
     */
    system: SystemPrompt | string,
    user: string,
    /**
     * Images to put in front of it, when the offerings in play have any.
     *
     * Omitted on every call but the first pass. The retry, the salvage account
     * and the composed floor are all about *finding an answer*, and none of them
     * re-reads the move — so paying for two images on each of them would buy
     * nothing. See `lookAt`.
     */
    images: InterpreterImage[] = [],
  ): Promise<string | null> => {
    const content =
      images.length > 0
        ? [
            { type: 'text', text: user },
            ...images.map((i) => ({ type: 'image_url', image_url: { url: i.url } })),
          ]
        : user

    /**
     * A cache breakpoint on the stable half of the system prompt.
     *
     * Measured before writing this: the system prompt is **byte-identical**
     * between consecutive turns of the same game, 16kB of it, re-sent and
     * re-prefilled every turn. Prompt caching is a prefix match, so the one thing
     * it needs is for the stable part to come first and the per-turn part to come
     * after — which `systemPromptParts` is what guarantees. The breakpoint goes on
     * `stable`; `volatile` sits after it and is never cached.
     *
     * Sent as an array of content parts rather than a string, because that is the
     * only shape a `cache_control` marker can hang on. A provider that does not
     * understand the marker still reads the parts as text, so the worst case is
     * the behaviour we already had.
     */
    const systemContent =
      typeof system === 'string'
        ? system
        : [
            { type: 'text', text: system.stable, cache_control: { type: 'ephemeral' } },
            ...(system.volatile ? [{ type: 'text', text: system.volatile }] : []),
          ]

    /**
     * A deadline, because there was none.
     *
     * `fetch` here had no abort signal, so a provider request that hung rather
     * than failing held the turn open until the platform killed the worker — the
     * player sees an indefinite spinner instead of the "try that again" a clean
     * 502 produces, and none of the fallback ladder below ever runs. 60 seconds
     * is chosen against the thing it has to not interrupt: a long first pass on a
     * 2800-token budget, which is well inside it.
     */
    const abort = AbortSignal.timeout(INTERPRETER_TIMEOUT_MS)

    let res: Response
    try {
      res = await fetch(apiUrl, {
        method: 'POST',
        signal: abort,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          ...(useOpenRouter ? { 'HTTP-Referer': 'https://aireadalong.com', 'X-Title': 'AI Play Along' } : {}),
        },
        body: JSON.stringify({
          model: modelId,
          messages: [
            { role: 'system', content: systemContent },
            { role: 'user', content },
          ],
          max_tokens: maxTokens,
          // See `REASONING_EFFORT`: measured at two to three times faster than
          // the default, with the truncation pressure removed and no loss of
          // reading quality across four sampled turns.
          reasoning: { effort: REASONING_EFFORT },
          // Makes OpenRouter return what the turn cost, which is the only thing
          // that lets it be billed rather than estimated. lib/apiCost.ts permits
          // no price literals, so dropping this silently demotes every turn to
          // `unmetered` and charges nobody.
          ...(useOpenRouter ? { usage: { include: true } } : {}),
          // `temperature` is gone, and not as a tidy-up. Claude Sonnet 5 — which
          // `CORRELATE_MODEL` names — rejects a non-default `temperature`
          // outright. Since turns were landing, the value was being dropped or
          // normalized somewhere upstream, which means the 0.9 this used to send
          // had no effect and the comment-free `temperature: 0.9` was telling
          // every reader the engine had a variety knob it did not have. Variety
          // comes from the prompt now, which is where the rest of this engine
          // already puts it.
        }),
      })
    } catch (e) {
      // An abort looks like any other fetch rejection, so it is named: a timeout
      // and a dropped connection want different investigation.
      const why =
        (e as Error)?.name === 'TimeoutError'
          ? `no response in ${INTERPRETER_TIMEOUT_MS / 1000}s`
          : `${(e as Error)?.message ?? e}`
      console.warn(`[correlate] interpreter unreachable in ${game?.id ?? '?'}: ${why}`)
      return null
    }

    if (!res.ok) {
      const detail = await res.text().catch(() => '')
      console.warn(`[correlate] interpreter HTTP ${res.status}${detail ? `: ${detail.slice(0, 200)}` : ''}`)
      return null
    }

    const data = await res.json()

    /**
     * What the call actually cost, from the provider rather than from us.
     *
     * This read `logUsage(userId, 0.005, …)` — a flat estimate. The token
     * columns were fixed first; the COST stayed a guess until lib/apiCost.ts,
     * and a guess here is not a rounding error but a wrong invoice, since
     * `api_usage.charged_cost` is generated over `base_cost`.
     *
     * `logProviderCall` reads the real figure out of the response, which arrives
     * because the request now asks for `usage: { include: true }`. On the
     * `gpt-4o-mini` fallback path — only reachable with OPENROUTER_API_KEY unset
     * — OpenAI reports no cost and the call books as `unmetered` rather than as
     * an invented number.
     *
     * Still fire-and-forget: the player's turn must not wait on bookkeeping, and
     * a logging failure must not fail a turn that worked.
     */
    const u = providerUsage(data)
    logProviderCall(userId, data, { model: modelId, endpoint: 'correlate-turn' })
    // Logged unconditionally rather than only when a cache field is set: a zero
    // across every turn of one game is the signal that something is invalidating
    // the prefix, and a line that only appears when caching already works cannot
    // report that it stopped.
    console.log(
      `[correlate] tokens in=${u.input} out=${u.output} ` +
        `cache(read=${u.cacheRead} write=${u.cacheWrite}) reasoning=${u.reasoning}`,
    )

    return data?.choices?.[0]?.message?.content ?? ''
  }

  /**
   * Every interpreter call, timed and counted — including the ones that fail.
   *
   * A wrapper rather than timing inside `runInterpreter`, because that function
   * has several return paths (an unreachable provider, a non-200, an empty
   * choice) and a `finally` here covers all of them plus a throw. A failed call
   * still spent its wall clock, and the failures are the expensive ones: an
   * abort is the full 60-second `INTERPRETER_TIMEOUT_MS`.
   */
  const callInterpreter = async (
    system: SystemPrompt | string,
    user: string,
    images: InterpreterImage[] = [],
  ): Promise<string | null> => {
    const at = Date.now()
    clock.interpreterCalls++
    try {
      return await runInterpreter(system, user, images)
    } finally {
      clock.interpreterMs += Date.now() - at
    }
  }

  return { clock, callInterpreter, maxTokens }
}
