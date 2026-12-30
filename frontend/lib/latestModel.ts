/**
 * "Follow latest": what the tutor, the librarian and the buddy use unless
 * somebody picks a particular model.
 *
 * OpenRouter moves this name to the newest Claude Haiku as soon as there is one,
 * so nobody has to come back and change a setting. Measured 2026-12-30: it bills
 * exactly what the dated id does (the doubling in lib/models.ts is DeepSeek's),
 * and it can call tools. The leading tilde is part of the id.
 *
 * No imports, so the routes and the tests can both load it.
 */
export const FOLLOW_LATEST = '~anthropic/claude-haiku-latest'

/** Set in the stored choices once the old defaults have been taken out. */
const CLEANED = 'followLatest'

/** What Settings used to save for people who had never chosen it. */
const OLD_DEFAULTS: Record<string, string[]> = {
  chat: ['gpt-4o-mini', 'anthropic/claude-haiku-5.5'],
  problemSet: ['gpt-4o-mini', 'anthropic/claude-haiku-5.5'],
  libraryChat: ['gpt-4o-mini', 'anthropic/claude-haiku-4-5'],
  chatBook: ['anthropic/claude-haiku-4-5'],
}

/**
 * The stored choices, with leftover defaults removed so those features follow
 * the latest. Happens once: a model picked afterwards stays, even an old one.
 */
export function cleanChoices(raw: string | null): { choices: Record<string, string>; changed: boolean } {
  let parsed: unknown = null
  try { parsed = JSON.parse(raw ?? '') } catch { /* nothing usable stored */ }
  const choices: Record<string, string> = {}
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    for (const [k, v] of Object.entries(parsed)) if (typeof v === 'string') choices[k] = v
  }
  if (choices[CLEANED]) return { choices, changed: false }
  for (const [feature, ids] of Object.entries(OLD_DEFAULTS)) if (ids.includes(choices[feature])) delete choices[feature]
  choices[CLEANED] = 'yes'
  return { choices, changed: true }
}
