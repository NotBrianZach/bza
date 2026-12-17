/**
 * Common Thread — the one game that is not the exchange.
 *
 * ── What it is ────────────────────────────────────────────────────────────
 *
 * The partner lays two to four offerings that share one thing. The player says
 * what they share. A referee rules on it and reveals what the setter had
 * committed to.
 *
 * ── Why it is a module and not a registry entry ───────────────────────────
 *
 * games.ts opens by saying that every game is the same engine with different
 * answers to the six questions in `GamePieces`, so adding one is a data edit.
 * That is true of all eleven and it is not true of this one. The turn loop there
 * is always
 *
 *   your offering → a reading of it → a reply offering → what carried across
 *
 * and this inverts every term of it: the partner moves first, the move on the
 * table is a *set* rather than one record, the player's answer is prose rather
 * than an offering, and what comes back is a ruling rather than a reply. None of
 * those is expressible by changing the six fields, so the registry entry carries
 * the game's voice and this file carries its rules.
 *
 * `turnShape: 'puzzle'` in the registry is the one-field declaration of that, and
 * everything structural reads it rather than reading the id — see `switchTier` in
 * ./switching.ts, which uses it to refuse a switch in either direction. A twelfth
 * game that also inverts the exchange lands in the right place by setting the
 * field instead of by somebody remembering to add its id to a list.
 *
 * ── Two rows per puzzle, and why not one ──────────────────────────────────
 *
 * A puzzle is a set-laying turn and a guess turn that answers it:
 *
 *   A  move_by 'partner', set_offerings = the items, guess null
 *   B  move_by 'player',  parent_turn_id = A, guess = the prose, guess_verdict,
 *      reading = the ruling and the reveal
 *
 * One row holding both would have to be created when the set is laid and
 * *updated* when the guess arrives, which makes a turn a thing with a lifecycle
 * in an engine where a turn is an exchange that happened. Two rows keep it
 * append-only, and they buy three things that fall out of the graph for free:
 *
 *  - the set is a turn, so it renders in the tree, travels in a share link and
 *    can be branched from, which is migration 79's reversal about station picks
 *    applied to the same question — "parity is worth more than a table in which
 *    every row happens to be a judgement";
 *  - the reveal sits on B rather than on A, so going back to an earlier set shows
 *    the answer that was given *there* and not one from a line the player did not
 *    take;
 *  - a set with no child is an open question and a set with a ruled child is a
 *    closed one, which is a fact about the graph rather than a status column, so
 *    the two cannot disagree.
 *
 * What two rows deliberately do NOT buy is a second guess at the same set. The
 * guess route refuses one, and the reason is the reveal: once B exists, the
 * thread is on the board, so a sibling of B would be typing in an answer rather
 * than finding it. That is the stance the claim route takes with its unique
 * (from_turn_id, to_turn_id) index — a ruling stands — and it binds harder here.
 *
 * The committed thread hangs off A in `listen_puzzle_keys`, which the browser
 * cannot read. See migration 85.
 */

import type {
  CorrelationGame, CorrelationTurn, MediumId, Offering, PuzzleVerdict,
} from './types'
import { getMedium } from './media'
import { offeringLine } from './prompt'

/* Re-exported so a caller that only deals with this mode has one import. The
   declaration lives in ./types beside `Judge`, for the reason that file gives. */
export type { PuzzleVerdict }

/** The registry id. Exported so nothing has to spell it. */
export const COMMON_THREAD_ID = 'commonality'

/**
 * How many offerings a set may hold.
 *
 * Two is the floor because one thing shares nothing, and four is the ceiling for
 * a reason that is about the puzzle rather than about cost: past four, a thread
 * true of every item is almost always a thread so general that naming it is not a
 * perception — "they are all about loss" is true of four arbitrary records and of
 * most sets of ten. The ceiling is what keeps the answer specific.
 */
export const SET_MIN = 2
export const SET_MAX = 4

/**
 * Three, and the middle is not the reason.
 *
 * Two items is a different game: with a pair, every thread anyone names is
 * *between* them, which is what Tag and Correlation Chain already are from the
 * other side. Three is the smallest set where the thread has to survive an item
 * that was not chosen to rhyme with either of the others, which is the whole
 * difficulty of this mode.
 */
export const SET_DEFAULT = 3

export function normalizeSetSize(value: unknown): number {
  const n = typeof value === 'number' ? Math.round(value) : Number.parseInt(String(value ?? ''), 10)
  if (!Number.isFinite(n)) return SET_DEFAULT
  return Math.min(SET_MAX, Math.max(SET_MIN, n))
}

/** How the referee may rule a guess. See migration 85 for why there are four. */
export const VERDICTS: Record<PuzzleVerdict, {
  /** What the player is told it was. */
  label: string
  /** One line, for the chip's tooltip and the rules panel. */
  means: string
  /** True when the guess found something real, whether or not it was the key. */
  found: boolean
}> = {
  holds: {
    label: 'that is the thread',
    means: 'What you named is the thread the setter laid the set for.',
    found: true,
  },
  other: {
    label: 'another thread, and it is real',
    means:
      'Not the one the setter committed to — but what you named runs through every item too. ' +
      'The set turned out to have two.',
    found: true,
  },
  thin: {
    label: 'thin, but you were reaching for it',
    means:
      'What you named is in the neighbourhood of what is there and weaker than it. ' +
      'Not wrong; not yet the thread.',
    found: false,
  },
  no: {
    label: 'not that',
    means: 'What you named does not run through the set.',
    found: false,
  },
}

export function normalizeVerdict(value: unknown): PuzzleVerdict | null {
  return value === 'holds' || value === 'other' || value === 'thin' || value === 'no'
    ? value
    : null
}

// ---------------------------------------------------------------------------
// Reading the graph
// ---------------------------------------------------------------------------

/**
 * A turn that laid a set.
 *
 * Derived from the column rather than from the session's mode, and that is the
 * rule the whole file follows: `mode` is a property of a *turn* in this engine
 * (see `modeOf` in ./switching.ts) and a row either carries a set or it does
 * not. Asking the session would make the answer wrong on any chain that ever
 * held a turn of something else.
 */
export function isSetTurn(turn: CorrelationTurn): boolean {
  return Array.isArray(turn.set_offerings) && turn.set_offerings.length > 0
}

/** A turn that answered one with a guess. */
export function isGuessTurn(turn: CorrelationTurn): boolean {
  return typeof turn.guess === 'string' && turn.guess.trim().length > 0
}

/** The items on a set turn, or an empty list on anything else. */
export function setItems(turn: CorrelationTurn | null): Offering[] {
  return turn && isSetTurn(turn) ? turn.set_offerings as Offering[] : []
}

/**
 * The set this path is standing on and has not answered yet.
 *
 * Null when the last thing on the path is not an unanswered set — which is the
 * case the board turns into "lay one", and the case the guess route refuses.
 * Reading the end of the path rather than searching it is deliberate: going back
 * to an earlier set and guessing again is a branch, and on that branch the
 * earlier set *is* the end of the path.
 */
export function openSet(path: CorrelationTurn[]): CorrelationTurn | null {
  const last = path[path.length - 1] ?? null
  return last && isSetTurn(last) ? last : null
}

/**
 * Every thread already revealed along this path, oldest first.
 *
 * Handed to the setter so it does not lay the same thread three times, which is
 * the failure a set-laying model falls into first. Only *revealed* threads are
 * in here, and that is not a privacy measure — an unruled set's thread is not in
 * the database anywhere this code can reach.
 */
export function threadsRevealed(path: CorrelationTurn[]): string[] {
  return path
    .filter(t => isGuessTurn(t) && t.revealed_commonality)
    .map(t => t.revealed_commonality as string)
}

/**
 * The tally, folded from the rows.
 *
 * Folded rather than kept, for the reason `record` in Prediction's world is
 * folded from `prediction_called` — see migration 77. A count a model is asked to
 * maintain is a count that drifts.
 */
export function foldRecord(path: CorrelationTurn[]): Record<PuzzleVerdict, number> {
  const record: Record<PuzzleVerdict, number> = { holds: 0, other: 0, thin: 0, no: 0 }
  for (const turn of path) {
    const verdict = normalizeVerdict(turn.guess_verdict)
    if (verdict) record[verdict] += 1
  }
  return record
}

/**
 * How many sets this path has put in front of the player, ruled or not.
 *
 * Used for the one thing the setter needs a sense of scale for: a first set
 * should be findable and a tenth should not be.
 */
export function setsLaid(path: CorrelationTurn[]): number {
  return path.filter(isSetTurn).length
}

// ---------------------------------------------------------------------------
// Prompts
// ---------------------------------------------------------------------------

/**
 * The rule that decides whether this mode is any good, stated once.
 *
 * Tag's persona has the perceivability clause and Tag can afford for it to be
 * advice: a move that connects by release year is merely a weak move there. Here
 * it is the difference between a game and a quiz. A setter left to its own
 * devices lays three French records from 1972 and commits "they are all French
 * records from 1972", which is unguessable in the only sense that matters — there
 * is nothing to perceive, so attention does not help and the player is reduced to
 * reciting metadata.
 *
 * Kept in one constant because both prompts need it to mean the same thing: the
 * setter is bound by it when it commits a thread, and the referee is bound by it
 * when it rules on one. A referee holding a looser rule than the setter would
 * accept filing coincidences the setter was forbidden to lay.
 */
export const PERCEIVABLE_RULE =
  'A THREAD HAS TO BE PERCEIVABLE.\n' +
  'It must be something a person could hear, see, read, feel or do: a sound, a texture, an image, ' +
  'a gesture, a scene, a subject, a shared phrase, a way of moving, a kind of attention, something ' +
  'each one does to whoever meets it. It must NOT be a fact about the filing — a shared year, ' +
  'country, language, label, medium, catalogue, chart position or running time is a coincidence of ' +
  'cataloguing and not a thread, even when it is true of every item. Nor is a shared word in the ' +
  'titles: that is a pun on the index, and the records themselves are not doing anything in common.'

/**
 * What a catalogue can actually be asked for, where that is not obvious.
 *
 * ── MEASURED, NOT ASSUMED ─────────────────────────────────────────────────
 *
 * Fourteen queries against the live providers on 2026-12-17, through
 * /api/offerings/search on production:
 *
 *   | asked for                                  | year | found |
 *   |--------------------------------------------|------|-------|
 *   | Bosch — The Garden of Earthly Delights      | 1500 | 24    |
 *   | Rembrandt — The Night Watch                 | 1642 | 13    |
 *   | Hokusai — The Great Wave off Kanagawa       | 1831 | 18    |
 *   | van Gogh — Sunflowers                       | 1888 | 24    |
 *   | Munch — The Scream                          | 1893 | **0** |
 *   | Picasso — Les Demoiselles d'Avignon         | 1907 | wrong record |
 *   | Duchamp — Nude Descending a Staircase No. 2 | 1912 | wrong record |
 *   | Hopper — Nighthawks                         | 1942 | **0** |
 *   | Pollock — Autumn Rhythm                     | 1950 | **0** |
 *   | Warhol — Electric Chair                     | 1964 | **0** |
 *
 * The artwork providers are open collections — the Cleveland Museum of Art and
 * Wikimedia Commons — so what they hold is, in practice, what is out of
 * copyright. Nothing from the twentieth century in that sample resolved at all.
 * This is not a defect to route around; it is what the catalogue *is*, and a
 * setter that does not know it will keep naming the most famous paintings of the
 * last hundred years and keep having its sets refused.
 *
 * The two "wrong record" rows are a separate and worse problem and this constant
 * does not fix them: the Picasso query returned an Iberian stone head and the
 * Duchamp query returned a Muybridge motion study — thematic near-misses that
 * cleared the resolver's relevance bar. For this mode that is poison rather than
 * mere noise, because the thread was committed against the set the setter named
 * and a silently substituted item makes the committed answer false about the set
 * the player is shown. lib/offerings/music.ts verifies every candidate against
 * its query for exactly this reason; the artwork resolver does not, and telling
 * the setter to stay where the catalogue is strong is a mitigation rather than
 * the fix.
 */
export const CATALOGUE_REACH: Record<string, string> = {
  artwork:
    'ABOUT THE ARTWORK CATALOGUE, BECAUSE IT DECIDES WHAT YOU CAN NAME.\n'
    + 'It is open museum collections, so in practice it holds work that is out of copyright. '
    + 'Paintings, prints, sculpture and photographs from before about 1900 are there in quantity and '
    + 'resolve reliably. Famous twentieth-century work mostly is NOT: Munch\'s The Scream, Hopper\'s '
    + 'Nighthawks, Pollock, Warhol and Picasso were all searched for and none of them came back. '
    + 'Naming one does not get you a worse version of the set — it gets you no set at all, because '
    + 'every item has to be found. Reach for the older collections, where this catalogue is deep.',
}

/**
 * Ask a DJ to lay a set and commit what it shares.
 *
 * Both halves in one call, deliberately. The thread has to be committed before
 * the player sees the set — see migration 85 — and a second call to ask "so what
 * do these share" would be exactly the derived-after-the-fact answer the whole
 * arrangement exists to prevent.
 *
 * The queries are searches, not descriptions, and the stake is higher here than
 * in the opening route: there, a miss costs the player a button press. Here the
 * thread was committed against the full set, so an item that cannot be found
 * makes the committed answer false. The route therefore requires *every* query to
 * resolve, which is why this asks for plain findable records rather than the
 * deep cut a DJ would otherwise reach for.
 */
export function buildSetPrompt(opts: {
  game: CorrelationGame
  /** The DJ's brief, already built by `djBrief`. */
  brief: string
  /** Media this set may draw from, as ids. */
  media: MediumId[]
  size: number
  /** Threads already revealed in this game, so a set does not repeat one. */
  threads: string[]
  /** How many sets have been laid here, for the difficulty ramp. */
  laid: number
}): string {
  const { game, brief, media, size, threads, laid } = opts

  const mediaLines = media
    .map(m => `  ${m} — ${getMedium(m)?.plural ?? m}`)
    .join('\n')

  /*
   * Rule 4 has to know how many media are actually on offer.
   *
   * The unconditional version — "reach across media where the thread genuinely
   * runs across them" — is good advice when there is somewhere to reach and
   * actively misleading when there is not. A new game starts at `music: 100`
   * (see STARTING_SHARES), so the first set anybody ever asks for is offered one
   * medium, and the first live round against production came back having named
   * "Marcel Duchamp — Nude Descending a Staircase, No. 2" **as a record**: told
   * to cross media and given only `music` to do it in, the model crossed anyway
   * and filed a painting under the only id it had. The music catalogue
   * understandably did not have it, so the set was refused and the player was
   * told the records could not be found — true, and unhelpful about why.
   */
  const crossMediumRule = media.length > 1
    ? `4. Reach across media where the thread genuinely runs across them. A set of ${size} records is `
      + '   fine when the thread is a sound; a thread that is a gesture, a kind of attention or a '
      + '   subject is better said by a painting and a song and a passage together, and that is where '
      + '   this game is most itself. Never cross media for the sake of it.'
    : `4. Every item in this set is ${getMedium(media[0])?.plural ?? media[0]} — that is the only `
      + '   medium on offer here, so the thread has to be one that runs between things of the same '
      + '   kind. Do NOT name something from another medium: there is no id for it, and it will be '
      + '   looked up in the wrong catalogue and not found.'

  /*
   * The ramp. Not a number handed to a model, which would be read as a style
   * note: it is said in terms of what the player has already had to do, so
   * "harder" means "the thread is less available at a glance" rather than "the
   * records are more obscure". Obscurity is not difficulty here — a set of three
   * records nobody has heard of is not harder to find a thread through, it is
   * only harder to care about.
   */
  const ramp = laid === 0
    ? 'This is the first set of the game. Make the thread findable: somebody giving these three ' +
      'their real attention should be able to name it, even if it takes them a minute. Do not open ' +
      'with your hardest one.'
    : laid < 4
      ? 'Make this one a little less available than the last. The thread should still be there to ' +
        'be found, but it should not be the first thing anyone notices about any of the items.'
      : 'By now the player has read several of your sets. You may lay a thread that only shows up ' +
        'once all the items are held side by side — one that no single item would suggest on its own.'

  return [
    'You are laying a set for somebody to find the thread through. Here is who you are:',
    '',
    brief,
    '',
    `THE GAME: ${game.name}. ${game.pieces.goal}`,
    '',
    `Lay exactly ${size} offerings that share ONE thing, and commit to what that thing is.`,
    '',
    PERCEIVABLE_RULE,
    '',
    'FOUR MORE RULES, AND THE FIRST IS THE ONE THAT BREAKS SETS.',
    '',
    '1. The thread must be true of EVERY item, not of most of them. A set where one item is only ' +
    '   loosely in is a broken set, and it is broken in the way the player cannot recover from: ' +
    '   they will find the thread through the other two and be told they are wrong.',
    '2. One thread, not a cluster. "They are all restless and all about cities and all use ' +
    '   repetition" is three threads and the player cannot name it.',
    '3. Do not say the thread in the framings. The framing tells the player which part of each item ' +
    '   is in play, which is necessary — but a framing that paraphrases the answer gives it away.',
    crossMediumRule,
    '',
    ramp,
    '',
    threads.length > 0
      ? 'Threads you have already used in this game — do not lay another set for any of these:\n'
        + threads.map(t => `  · ${t}`).join('\n')
      : '',
    '',
    'You may draw from these media, by id:',
    mediaLines,
    '',
    ...(media.includes('artwork') ? [CATALOGUE_REACH.artwork, ''] : []),
    'Answer with JSON and nothing else:',
    '{',
    `  "items": [ ${Array.from({ length: size }, () =>
      '{"medium":"<id>","query":"<Artist — Title, or the plainest search that finds it>",' +
      '"framing":"<which part of it is in play, one short phrase>"}').join(', ')} ],`,
    '  "commonality": "<the thread, in one sentence, as plainly as you can say it>"',
    '}',
    '',
    'Each query is a SEARCH handed to a catalogue, not a description, and it has to find the ' +
    'record. Every one of them has to be found or the set is not laid at all — your thread was ' +
    'committed against the whole set, so a missing item makes it false. Name records plainly and ' +
    'name real ones. A confident invention is the one unrecoverable mistake here.',
  ].filter(Boolean).join('\n')
}

/**
 * Ask the referee to rule on a guess against the committed thread.
 *
 * The referee is shown the set, the committed thread and the guess, and that
 * order is the order it has to read them in: it is ruling on whether two
 * descriptions are the same perception, not deciding what the set shares. The one
 * thing it is allowed to do beyond comparing them is award `other` — and that is
 * a judgement about the *set*, which is why it has the items in front of it and
 * not only the two sentences.
 */
export function buildRulingPrompt(opts: {
  items: Offering[]
  commonality: string
  guess: string
}): string {
  const { items, commonality, guess } = opts

  return [
    'A set was laid for a player, who has named what they think runs through it. Rule on it.',
    '',
    'THE SET',
    ...items.map((o, i) => `  ${i + 1}. ${offeringLine(o)}`),
    '',
    'THE THREAD IT WAS LAID FOR, committed before the player saw the set:',
    `  ${commonality}`,
    '',
    'WHAT THE PLAYER NAMED:',
    `  ${guess}`,
    '',
    PERCEIVABLE_RULE,
    '',
    'RULE IT AS ONE OF FOUR.',
    '',
    '  holds — they named the thread it was laid for. Same perception in different words counts, ' +
    '          and counts fully: this is not a vocabulary test, and a player who says "they all ' +
    '          keep stopping before they arrive" has named a committed thread of "unresolved ' +
    '          cadences". Do not withhold this because they said it more plainly than you would.',
    '  other — not the thread it was laid for, but what they named genuinely runs through EVERY ' +
    '          item. Give this its full due. A second real thread through the same set is a better ' +
    '          find than the first one, not a near miss, and saying so is most of what makes this ' +
    '          game worth playing. Check it against each item in turn before you award it — if it ' +
    '          only holds for two of three, that is `thin`, not `other`.',
    '  thin  — in the neighbourhood of what is there and weaker than it: the right region, the ' +
    '          wrong grain, or true of the set but barely. Say what it was reaching for.',
    '  no    — it does not run through the set. Say so plainly, without softening it into a maybe.',
    '',
    'Two things you must not do. Do not reward a filing coincidence even if the player found a real ' +
    'one — "they are all from 1972" is not a thread, and `no` is the honest ruling on it however ' +
    'true it is. And do not quietly change what the set was laid for to match what the player said; ' +
    'the committed thread above is fixed, and `other` is how you honour a different real answer.',
    '',
    'Answer with JSON and nothing else:',
    '{"verdict":"holds|other|thin|no","ruling":"<one or two sentences to the player, in your own ' +
    'voice: what they named, what the set is actually doing, and where those meet or part>"}',
    '',
    'The ruling is the part the player is owed. Write it to them, not about them.',
  ].join('\n')
}
