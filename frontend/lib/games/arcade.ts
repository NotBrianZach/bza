/**
 * The saves of the games under public/games, kept in the player's account.
 *
 * The games know nothing of this. They write their saves to local storage, and
 * the page that opens them (components/games/ArcadeFrame.tsx) copies those saves
 * to and from `game_saves`. The key names below are the games' own: `saves.js`
 * in Sequencebreaker, `slots.js` and `chronicle.js` in The Manifold.
 * tests/arcade.mjs checks that they still match.
 *
 * Every rule here serves one aim: nobody loses a game they did not agree to
 * lose. A save changed in one place goes to the other. One changed in both is
 * asked about. One already in the browser when somebody signs in to an older
 * account is asked about too, as the browser may not be theirs.
 */

type Data = Record<string, string>
export interface Slot { game: string; slot: number; id: string; name: string; keys: string[]; at: string | null; pages: boolean }
export interface Row { slot: number; rev: number; mark: string | null }
export interface Cloud {
  list(game: string): Promise<Row[]>
  read(game: string, slot: number): Promise<{ rev: number; data: string | null }>
  /** Writes over `was`, or adds a row when it is 0. False if the account has moved on from it. */
  write(game: string, slot: number, was: number, mark: string | null, data: string | null): Promise<boolean>
}
interface Base { rev: number; mark: string | null; left?: true }
interface Kept { user: string; slots: Record<string, Base>; was: Record<string, string | null> }

export const ARCADE_KEY = 'bza-arcade'
const slot = (game: string, n: number, keys: string[], at: string | null = null, pages = false): Slot =>
  ({ game, slot: n, id: `${game}/${n}`, name: pages ? 'Story pages' : `Save ${n + 1}`, keys, at, pages })
const parts = ['chapter1', 'cathedral', 'library']
export const SLOTS: Slot[] = [
  ...[0, 1, 2].map(n => slot('sequencebreaker', n, [n ? `breaker.s${n + 1}.v1` : 'breaker.v1'])),
  ...[0, 1, 2].map(n => slot('the-manifold', n, [...parts.map(p => (n ? `manifold.s${n + 1}.${p}.1` : `manifold.${p}.1`))], n ? `manifold.s${n + 1}.stamp` : 'manifold.stamp')),
  // Story pages belong to the player and not to one save. Found pages only add up.
  slot('the-manifold', 3, ['manifold.chronicle.1'], null, true),
]
const slotsOf = (game: string) => SLOTS.filter(s => s.game === game)

const parse = (s: string | null | undefined): any => { try { return JSON.parse(s ?? 'null') } catch { return null } }

/** Not for security. It only has to tell a player's own saves apart. */
function hash(s: string): string {
  let a = 0xdeadbeef, b = 0x41c6ce57
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36)
}

export function readSlot(s: Slot): Data | null {
  const d: Data = {}
  for (const k of s.keys) { const v = localStorage.getItem(k); if (v !== null) d[k] = v }
  if (!Object.keys(d).length) return null
  const at = s.at && localStorage.getItem(s.at)
  if (at) d[s.at!] = at
  return d
}

/** All of it or none: a browser that is full keeps what it had. */
function writeSlot(s: Slot, d: Data | null): void {
  const keys = s.at ? [...s.keys, s.at] : s.keys
  const before = keys.map(k => localStorage.getItem(k))
  const put = (k: string, v: string | null | undefined) => { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v) }
  try { for (const k of keys) put(k, d?.[k]) } catch (e) {
    keys.forEach(k => localStorage.removeItem(k)); keys.forEach((k, i) => put(k, before[i]))
    throw e
  }
}

/** What is in a save, leaving out when it was written: opening a game rewrites the time. */
export function markOf(s: Slot, d: Data | null): string | null {
  if (!d) return null
  if (s.pages) { const p = parse(d[s.keys[0]]); return hash(JSON.stringify([[...(p?.seen ?? [])].sort(), p?.ending ?? ''])) }
  return hash(JSON.stringify(s.keys.map(k => {
    const v = parse(d[k])
    if (s.game !== 'sequencebreaker' || !v || typeof v !== 'object') return d[k] ?? null
    const { at: _at, ...rest } = v
    return JSON.stringify(rest)
  })))
}

export function savedAt(s: Slot, d: Data | null): number | null {
  if (!d) return null
  return Number(s.at ? d[s.at] : parse(d[s.keys[0]])?.at) || null
}

function union(s: Slot, here: Data, there: Data): Data {
  const a = parse(here[s.keys[0]]), b = parse(there[s.keys[0]])
  return { [s.keys[0]]: JSON.stringify({ seen: [...new Set([...(a?.seen ?? []), ...(b?.seen ?? [])])], ending: a?.ending || b?.ending || '' }) }
}

export type Step = 'same' | 'take' | 'send' | 'merge' | 'ask' | 'offer' | 'left'

/**
 * What to do with one slot. `here` and `row` are what the browser and the
 * account hold; `base` is what they last agreed on; `was` is what an account
 * signed in here before had safely stored, so it may be replaced.
 */
export function decide(here: string | null, row: Row | undefined, base: Base | undefined, was: string | null | undefined, fresh: boolean, pages: boolean): Step {
  const there = row?.mark ?? null
  if (here === there) return 'same'
  if (base && !base.left) {
    if (!row) return 'send'
    if (here === base.mark) return 'take'
    if (row.rev === base.rev) return 'send'
    // Both changed. An erased save gives way to one that was played.
    if (here === null) return 'take'
    if (there === null) return 'send'
    return pages ? 'merge' : 'ask'
  }
  if (here === null || here === was) return 'take'
  if (base?.left) return 'left'
  if (there === null) return fresh ? 'send' : 'offer'
  return pages ? (fresh ? 'merge' : 'offer') : 'ask'
}

const readKept = (user: string): Kept => {
  const k = parse(localStorage.getItem(ARCADE_KEY)) as Kept | null
  if (k?.user === user) return k
  const was = { ...k?.was }
  for (const [id, b] of Object.entries(k?.slots ?? {})) if (!b.left) was[id] = b.mark
  return { user, slots: {}, was }
}

/** Whether this browser has anything the account has not been sent. Asks nobody. */
export function unsent(user: string, game?: string): boolean {
  const k = readKept(user)
  return SLOTS.some(s => {
    if (game && s.game !== game) return false
    const m = markOf(s, readSlot(s)), b = k.slots[s.id]
    if (b?.left) return false
    return b ? m !== b.mark : m !== null && m !== k.was[s.id]
  })
}

export type Choice = 'here' | 'account' | 'leave'
export interface Question { id: string; name: string; game: string; kind: 'ask' | 'offer' | 'left'; here: number | null; there: number | null; both: boolean }
export interface Result { questions: Question[]; took: number; sent: number; added: number }

/**
 * Bring one game's saves in the browser and in the account into step.
 *
 * `beforeWriting` is awaited before anything in the browser is changed, so the
 * game can be closed first: a running game would write its own copy back.
 * Without it nothing in the browser is changed unless `choices` says so.
 */
export async function sync(o: {
  user: string; fresh: boolean; game: string; cloud: Cloud
  choices?: Record<string, Choice>; beforeWriting?: () => Promise<void>
}): Promise<Result> {
  const out: Result = { questions: [], took: 0, sent: 0, added: 0 }
  let rows = await o.cloud.list(o.game)
  for (const s of slotsOf(o.game)) {
    // Another device may write between the look and the change, so look again a few times.
    for (let tries = 0; ; tries++) {
      if (tries === 4) throw new Error('The account kept changing')
      if (tries) rows = await o.cloud.list(o.game)
      const row = rows.find(r => r.slot === s.slot)
      const data = readSlot(s), here = markOf(s, data)
      const kept = readKept(o.user), base = kept.slots[s.id]
      const agree = (b: Base) => {
        const k = readKept(o.user)
        k.slots[s.id] = b; delete k.was[s.id]
        localStorage.setItem(ARCADE_KEY, JSON.stringify(k))
      }
      let step = decide(here, row, base, kept.was[s.id], o.fresh, s.pages)
      const choice = o.choices?.[s.id]
      if (choice && (step === 'ask' || step === 'offer' || step === 'left')) {
        if (choice === 'leave') { agree({ rev: row?.rev ?? 0, mark: here, left: true }); break }
        step = choice === 'account' ? 'take' : s.pages && row?.mark ? 'merge' : 'send'
      }

      if (step === 'same') {
        if (!base || base.left || base.rev !== (row?.rev ?? 0) || base.mark !== here) agree({ rev: row?.rev ?? 0, mark: here })
        break
      }
      if (step === 'ask' || step === 'offer' || step === 'left') {
        const there = step !== 'offer' && row?.mark ? parse((await o.cloud.read(o.game, s.slot)).data) : null
        out.questions.push({ id: s.id, name: s.name, game: s.game, kind: step, here: savedAt(s, data), there: savedAt(s, there), both: !!row?.mark })
        break
      }
      if (step === 'send') {
        if (!await o.cloud.write(o.game, s.slot, row?.rev ?? 0, here, data && JSON.stringify(data))) continue
        agree({ rev: (row?.rev ?? 0) + 1, mark: here })
        out.sent++
        if (!base || base.left) out.added++
        break
      }

      // Taking or merging: the browser's copy changes.
      if (!o.beforeWriting && !choice) break
      const got = row?.mark ? await o.cloud.read(o.game, s.slot) : null
      if (got && got.rev !== row!.rev) continue
      const there = got ? parse(got.data) as Data | null : null
      if (row?.mark && !there) throw new Error('A save in the account could not be read')
      await o.beforeWriting?.()
      // The game may have saved as it closed.
      if (markOf(s, readSlot(s)) !== here) continue
      if (step === 'take') {
        writeSlot(s, there)
        agree({ rev: row?.rev ?? 0, mark: markOf(s, there) })
        out.took++
        break
      }
      const both = union(s, data!, there!), mark = markOf(s, both)
      if (mark !== row!.mark && !await o.cloud.write(o.game, s.slot, row!.rev, mark, JSON.stringify(both))) continue
      writeSlot(s, both)
      agree({ rev: row!.rev + (mark !== row!.mark ? 1 : 0), mark })
      break
    }
  }
  return out
}
