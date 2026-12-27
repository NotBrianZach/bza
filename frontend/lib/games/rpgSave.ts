/**
 * RPG mode's three saves: which one is open, and where each keeps its story.
 *
 * The journey itself is on the account (`loadJourney` in lib/concepts/store.ts).
 * The character and the scenes are in this browser. Save 1 uses the keys from
 * before there were three, so an existing journey and character are save 1.
 *
 * No imports, so the routes, the store and client components can all use it.
 */
export const RPG_SAVES = 3

/** A save number from a request. Absent means save 1; anything else bad is null. */
export function parseSave(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return 1
  const n = Number(value)
  return Number.isInteger(n) && n >= 1 && n <= RPG_SAVES ? n : null
}

const OPEN_KEY = 'bza-rpg-save'

/**
 * The save last opened here, which is the one the Practice page works from.
 *
 * Practice only offers concepts the journey has reached, so practising for a
 * road closed in save 2 has to look at save 2. RPG mode itself passes its save
 * explicitly, so a second tab cannot switch it mid-game.
 */
export function openSave(): number {
  try { return parseSave(window.localStorage.getItem(OPEN_KEY)) ?? 1 } catch { return 1 }
}

export function setOpenSave(save: number): void {
  try { window.localStorage.setItem(OPEN_KEY, String(save)) } catch { /* save 1 is the fallback */ }
}

const prefix = (save: number) => (save === 1 ? 'bza-table-' : `bza-table-s${save}-`)
export const characterKey = (save: number) => `${prefix(save)}character`
export const storyKey = (save: number, regionId: string) => `${prefix(save)}${regionId}`

/** The character's name, for the save's row. Empty when there is none. */
export function characterName(save: number): string {
  try {
    const name = JSON.parse(window.localStorage.getItem(characterKey(save)) ?? 'null')?.name
    return typeof name === 'string' ? name.trim() : ''
  } catch { return '' }
}

/** Forget the character and scenes of one save. */
export function eraseStory(save: number, regionIds: string[]): void {
  try {
    for (const key of [characterKey(save), ...regionIds.map(id => storyKey(save, id))]) {
      window.localStorage.removeItem(key)
    }
  } catch { /* storage is unavailable, so there is nothing kept */ }
}
