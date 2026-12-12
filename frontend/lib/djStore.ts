'use client'

import { DJS, normalizeDj, type Dj } from '@/lib/correlate/djs'

/**
 * Where a player's own DJs live, and which one they picked.
 *
 * Browser-side on purpose, and in its own file for the reason `voices.ts`
 * documents: `lib/correlate/djs.ts` is a pure registry that `tuning.ts` and the
 * opening route both validate against, and it must not acquire a localStorage
 * dependency on the way. The registry says what a valid DJ is; this says which
 * ones this browser knows about.
 *
 * Local rather than in the database, which is a real trade and not an oversight:
 * a DJ written on a laptop will not appear on a phone. The alternative is a
 * table, a migration and a sync path for what is currently four strings, and the
 * feature it would protect — the same custom DJ across devices — is not the
 * feature being shipped. If people write them and keep them, that is the signal
 * to move this server-side.
 */

const CUSTOM_KEY = 'bza-correlate-djs'
const CHOSEN_KEY = 'bza-correlate-dj'

/** Enough that a list stays a list. Nobody needs a hundred DJs. */
export const MAX_CUSTOM_DJS = 12

export function getCustomDjs(): Dj[] {
  try {
    const raw = localStorage.getItem(CUSTOM_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    /* Re-normalized on the way OUT, not trusted because it was trusted once.
       Anything in localStorage is editable by hand, these strings end up in a
       prompt, and a stored value that predates a change to the caps would
       otherwise be grandfathered past them. */
    return parsed.map(d => normalizeDj(d)).filter((d): d is Dj => !!d).slice(0, MAX_CUSTOM_DJS)
  } catch {
    return []
  }
}

/**
 * Every DJ this browser can offer: the built-ins, then the player's own.
 *
 * COMPLETE on purpose, overrides included. This list is what the board RESOLVES
 * `tuning.dj` against, so filtering it is not a display tweak — a game pointing
 * at `cambridge` would find nothing, fall through to the deterministic
 * session pick, and be answered by a different character than the one it stored.
 * `overrides` is applied by `listedDjs` at the pickers instead. See `Dj.overrides`.
 */
export function allDjs(): Dj[] {
  return [...DJS, ...getCustomDjs()]
}

/**
 * Save one, or null when it was not a usable DJ.
 *
 * Returns the saved value rather than a boolean so the caller can select it
 * immediately: writing a DJ and then having to find it in a list would be a
 * strange way to be thanked for the effort.
 */
export function saveCustomDj(input: {
  name?: string
  from?: string
  is?: string
  brief?: string
  /**
   * Which media theirs is especially for, or empty for all of them.
   *
   * Passed straight through to `normalizeDj`, which validates the ids rather
   * than trusting them — the same treatment every other field here gets, and for
   * the same reason: this round-trips through localStorage, so the value coming
   * back out on the next read was writable by hand in between.
   */
  knows?: string[]
  /**
   * Take the place of the built-in of the same name, rather than sit beside it.
   *
   * The caller's answer to the question the save asks when a fork keeps its
   * original name. Validated in `normalizeDj` against the roster, so a `true`
   * here on an invented name is dropped rather than stored as a flag that hides
   * nothing.
   */
  overrides?: boolean
}): Dj | null {
  const dj = normalizeDj(input)
  if (!dj) return null
  try {
    // Replace-by-id rather than append: editing a DJ and saving it should not
    // leave the old one behind under the same name.
    const next = [...getCustomDjs().filter(d => d.id !== dj.id), dj].slice(-MAX_CUSTOM_DJS)
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(next))
  } catch {
    return null
  }
  return dj
}

export function removeCustomDj(id: string) {
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(getCustomDjs().filter(d => d.id !== id)))
    if (getChosenDjId() === id) setChosenDjId(null)
  } catch {}
}

/** The DJ this browser last chose, or null for "whichever this session has". */
export function getChosenDjId(): string | null {
  try { return localStorage.getItem(CHOSEN_KEY) } catch { return null }
}

export function setChosenDjId(id: string | null) {
  try {
    if (id) localStorage.setItem(CHOSEN_KEY, id)
    else localStorage.removeItem(CHOSEN_KEY)
  } catch {}
}
