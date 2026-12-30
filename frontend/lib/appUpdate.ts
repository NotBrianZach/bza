/**
 * Has a newer version been released since this tab was opened?
 *
 * The page asks /api/version, which names the commit the server is running, and
 * compares it with the commit built into the page.
 */
export const RUNNING = process.env.BUILD_SHA ?? 'unknown'

/** While a release spreads, one server may answer new and the next one old. */
export const ANSWERS_NEEDED = 2

export interface Sighting { sha: string; times: number }

/** Count answers in a row that name the same other version. Null: nothing new. */
export function sight(before: Sighting | null, answer: unknown, running = RUNNING): Sighting | null {
  if (typeof answer !== 'string' || !answer || answer === 'unknown' || running === 'unknown') return before
  if (answer === running) return null
  return { sha: answer, times: before?.sha === answer ? before.times + 1 : 1 }
}

export const isReady = (s: Sighting | null): boolean => !!s && s.times >= ANSWERS_NEEDED

/** A page asking for a file that the release after it took away. */
export function isMissingChunk(error: unknown): boolean {
  const e = error as { name?: string; message?: string } | null
  return e?.name === 'ChunkLoadError'
    || /loading (css )?chunk \S+ failed|dynamically imported module|importing a module script failed/i.test(e?.message ?? '')
}

const RELOADED = 'bza-reloaded-for-update'

/**
 * Reload by itself at most once in five minutes. If the file is still missing
 * after that, reloading is not the cure and would only loop.
 */
export function reloadOnce(store: Pick<Storage, 'getItem' | 'setItem'>, reload: () => void, now = Date.now()): boolean {
  try {
    if (now - Number(store.getItem(RELOADED) ?? 0) < 5 * 60_000) return false
    store.setItem(RELOADED, String(now))
  } catch { return false }
  reload()
  return true
}
