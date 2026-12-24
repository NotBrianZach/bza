'use client'

import { ALL_MEDIUM_IDS, OPEN_MEDIUM } from '@/lib/connection/media'
import { SET_KIND_MAX } from '@/lib/connection/tuning'
import type { MediumId } from '@/lib/connection/types'

/**
 * What a player last asked a Common Thread set to be made of.
 *
 * Browser-side, in its own file, for exactly the reason `djStore.ts` gives for
 * being one: `lib/connection/tuning.ts` is a pure registry that the laying route
 * validates against, and it must not acquire a localStorage dependency on the way.
 * The registry says what a valid request is; this says what this browser asked
 * for last.
 *
 * ── WHY A MEMORY AT ALL, WHEN THE REQUEST IS ALREADY STORED ───────────────
 *
 * `tuning.setIn` already survives a reload — it is on the session row, and the
 * copy under the chips says the request stands "for this set and the next, until
 * you clear it". What it does not survive is a NEW GAME, because a new game gets
 * `startingTuning`, which deliberately carries no request.
 *
 * That default is right for every other field and wrong for this one, and the
 * difference is who the field is about. Shares, axes and notes are things a
 * player decides *about a game*; the media a set may be drawn from is closer to a
 * standing taste — somebody who plays Common Thread with art and music has not
 * changed their mind by starting a second one, and re-ticking two chips at the
 * top of every game is the kind of friction that teaches people the control is
 * not worth using.
 *
 * ── IT IS A DEFAULT, NOT A SETTING ────────────────────────────────────────
 *
 * Applied once, at creation, through the same `setFrom`/`setKindFrom` the panel
 * uses — so it lands as an ordinary request the player can clear, and clearing it
 * in the new game does not reach back and change this. The next game then
 * remembers the cleared state, which is the behaviour anyone would predict from a
 * control that says "whatever you picked last time".
 */

const KEY = 'bza-connection-set-request'

export interface SetRequest {
  setIn: MediumId[]
  setKind: string
}

export const EMPTY_SET_REQUEST: SetRequest = { setIn: [], setKind: '' }

/**
 * Valid ids only, re-checked on the way OUT.
 *
 * Not trusted because it was trusted once, which is `getCustomDjs`'s rule and is
 * sharper here: `setKind` reaches a prompt, localStorage is editable by hand, and
 * a value stored before a change to the cap would otherwise be grandfathered past
 * it. The medium list has to admit `OPEN_MEDIUM` explicitly for the reason
 * `normalizeTuning` does — it is absent from `MEDIUM_LIST`, so every list derived
 * from that one says it does not exist.
 */
function admissible(id: unknown): id is MediumId {
  return typeof id === 'string'
    && (ALL_MEDIUM_IDS.includes(id as MediumId) || id === OPEN_MEDIUM)
}

export function getSetRequest(): SetRequest {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return EMPTY_SET_REQUEST
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return EMPTY_SET_REQUEST
    const setIn = Array.isArray(parsed.setIn)
      ? [...new Set(parsed.setIn.filter(admissible))] as MediumId[]
      : []
    const setKind = typeof parsed.setKind === 'string'
      ? parsed.setKind.replace(/\s+/g, ' ').trim().slice(0, SET_KIND_MAX)
      : ''
    return { setIn, setKind }
  } catch {
    return EMPTY_SET_REQUEST
  }
}

/**
 * Remember this request.
 *
 * Writes an empty one rather than removing the key, because "I cleared the chips"
 * is a thing the player said and the next game should honour it. Removing would
 * make a cleared request indistinguishable from never having used the control,
 * and those two produce different defaults.
 */
export function setSetRequest(req: SetRequest): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({
      setIn: [...new Set(req.setIn.filter(admissible))],
      setKind: (req.setKind ?? '').replace(/\s+/g, ' ').trim().slice(0, SET_KIND_MAX),
    }))
  } catch {
    /* A browser with storage refused is a browser that does not remember. Nothing
       downstream depends on this having worked — the game is created with the
       default request either way. */
  }
}
