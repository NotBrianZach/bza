'use client'

/**
 * AiModelsSection — model selector per AI feature (chat, problemSet, libraryChat).
 *
 * Extracted from app/settings/page.tsx. Self-contained: bza-model-choices
 * localStorage key. Owns the modelChoices dict.
 *
 * See ScoreBarsSection for the extraction pattern (task #5).
 */

import { useEffect, useState } from 'react'
import { liveModelId } from '@/lib/persona'

/**
 * The models offered per feature.
 *
 * An id with a slash routes to OpenRouter and one without goes to OpenAI —
 * `getModelChoice` in lib/persona.ts infers the provider from exactly that, and
 * the API routes pass whatever arrives straight through. There is no allowlist
 * on the server, so an id that is wrong here is a 404 the user sees.
 *
 * Which makes these ids worth checking against the provider rather than
 * remembering. Every one below was confirmed with a live call on 2026-11-19;
 * `curl https://openrouter.ai/api/v1/models` lists the text catalogue, but note
 * it is NOT the whole truth in either direction — it omits image models that
 * work fine, and it lists canonical ids while accepting dashed aliases
 * (`anthropic/claude-haiku-4-5` is served as `claude-haiku-4.5`). A 404 from a
 * real request is the only reliable test.
 *
 * `anthropic/claude-sonnet-4` used to sit here as "Best quality" and had gone
 * 404 — "no longer available on OpenRouter: no provider serves this model".
 * Anyone who picked it got an error, so it is now Sonnet 5.
 *
 * AND IT HAPPENED AGAIN, to the model next to it. `google/gemini-2.5-flash`
 * was "Google, fast" and returned the identical message on 2026-12-12 — a
 * one-click dead button, same as the last one, found the same way. The fix is
 * `google/gemini-3.8-flash`, confirmed with a live call: $0.75/$3.75 per
 * million against 2.5-flash's old slot, 1M context.
 *
 * Twice in one list is the argument for the script rather than for vigilance.
 * `OPENROUTER_API_KEY=… node scripts/check-models.mjs` reads the ids straight
 * out of this literal and calls every one. It is not in `npm test` on purpose
 * — network, a key, a fraction of a cent — so it only helps if somebody runs
 * it. Run it when touching this list.
 */
const AI_MODELS = [
  { id: 'anthropic/claude-haiku-5.5', label: 'Claude Haiku 5.5', provider: 'openrouter', desc: 'Fast & cheap', tier: 'free' },
  { id: 'openai/gpt-6-luna', label: 'GPT-6 Luna', provider: 'openrouter', desc: 'OpenAI, fast & cheap', tier: 'free' },
  { id: 'anthropic/claude-haiku-4-5', label: 'Claude Haiku 4.5', provider: 'openrouter', desc: 'Older, costs more', tier: 'free' },
  { id: 'anthropic/claude-sonnet-5', label: 'Claude Sonnet 5', provider: 'openrouter', desc: 'Best quality', tier: 'free' },
  { id: 'google/gemini-3.8-flash', label: 'Gemini 3.8 Flash', provider: 'openrouter', desc: 'Google, fast', tier: 'free' },
  /*
   * DeepSeek, via OpenRouter. Both carry a 1M context and cost a fraction of
   * the rest — Flash is $0.05/$0.20 per million against Haiku's $1/$5.
   *
   * One behaviour worth knowing before wiring either into a new call path:
   * they spend roughly 40 completion tokens of preamble before the answer, and
   * the upstream providers return `content: null` rather than partial text when
   * that runs into `max_tokens`. Below about 50 you get nothing at all. Every
   * route here budgets 600 or more, so this is safe as it stands, but a
   * low-max_tokens call added later would fail in a way that looks like an
   * empty reply rather than an error.
   */
  { id: 'deepseek/deepseek-v4.1-flash', label: 'DeepSeek V4.1 Flash', provider: 'openrouter', desc: 'Cheapest, huge context', tier: 'free' },
  { id: 'deepseek/deepseek-v4-pro', label: 'DeepSeek V4 Pro', provider: 'openrouter', desc: 'Strong reasoning, low cost', tier: 'free' },
] as const

const MODEL_FEATURES = [
  { key: 'chat', label: 'Book Chat', desc: 'Sidebar tutor / Q&A' },
  { key: 'problemSet', label: 'Problem Set', desc: 'Links and stories between a book’s problems' },
  { key: 'libraryChat', label: 'Library Chat', desc: 'Cross-book intelligence' },
] as const

const STORAGE_KEY = 'bza-model-choices'

const DEFAULTS: Record<string, string> = {
  chat: 'anthropic/claude-haiku-5.5',
  problemSet: 'anthropic/claude-haiku-5.5',
  libraryChat: 'anthropic/claude-haiku-4-5',
}

export default function AiModelsSection() {
  const [choices, setChoices] = useState<Record<string, string>>(DEFAULTS)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const stored = JSON.parse(raw) as Record<string, string>

      /*
       * Repair retired ids on the way in, and WRITE THE REPAIR BACK.
       *
       * `liveModelId` already covers every read that goes through
       * `getModelChoice`, but MetaDrawer parses this key inline for its
       * library-chat call and does not. Rewriting the stored dict here fixes
       * that reader too, for anyone who opens this page — which is cheap
       * insurance against the next death, since one more line in
       * RETIRED_MODELS then repairs everybody rather than only the call paths
       * that happen to use the getter.
       *
       * Written only when something actually changed, so a normal visit does
       * not touch storage.
       */
      const repaired: Record<string, string> = {}
      let changed = false
      for (const [feature, id] of Object.entries(stored)) {
        const live = liveModelId(id)
        repaired[feature] = live
        if (live !== id) changed = true
      }
      if (changed) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(repaired)) } catch { /* ignore */ }
      }
      setChoices(prev => ({ ...prev, ...repaired }))
    } catch { /* ignore */ }
  }, [])

  const save = (feature: string, modelId: string) => {
    const next = { ...choices, [feature]: modelId }
    setChoices(next)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch { /* ignore */ }
  }

  return (
    <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
      <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2 mb-1">
        ⚡ AI Models
      </h2>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
        Choose which model powers each feature. Pro models use more credits.
      </p>
      <div className="space-y-4">
        {MODEL_FEATURES.map(({ key, label, desc }) => (
          <div key={key}>
            <div className="flex items-center justify-between mb-1.5">
              <div>
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{label}</span>
                <p className="text-[10px] text-gray-400">{desc}</p>
              </div>
              {/* What is actually selected, when it is not one of the seven.

                  This grid is a curated shortlist, but the full OpenRouter
                  catalogue is now reachable from the reader's chat sidebar and
                  the Chat tab of the upload modal — and those write the SAME
                  stored choice this grid reads. Without this line, a reader
                  who picked Gemini 3.1 Flash Lite in the sidebar comes here
                  and sees no button highlighted, which reads as "no model
                  chosen" rather than "chosen, just not from this row". */}
              {choices[key] && !AI_MODELS.some(m => m.id === choices[key]) && (
                <span
                  title={choices[key]}
                  className="shrink-0 ml-2 max-w-[12rem] truncate text-[10px] text-indigo-600 dark:text-indigo-400"
                >
                  using {choices[key]}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {AI_MODELS.map(m => (
                <button
                  key={m.id}
                  onClick={() => save(key, m.id)}
                  className={`px-2.5 py-2 rounded-lg border text-left text-xs transition-colors ${
                    choices[key] === m.id
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium">{m.label}</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">{m.desc}</div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
