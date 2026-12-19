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
import { getMedium, isComposed, OPEN_MEDIUM } from './media'
import { offeringBrief, offeringLine } from './prompt'
import {
  NOTES_MAX, SET_KIND_MAX, TUNING_AXES, axisValue, type Tuning, type TuningAxisId,
} from './tuning'
import { describeScopes } from './scope'

/* Re-exported so a caller that only deals with this mode has one import. The
   declaration lives in ./types beside `Judge`, for the reason that file gives. */
export type { PuzzleVerdict }

/* Likewise. `OPEN_MEDIUM` is declared in ./media because ./tuning needs it too
   and this file already imports ./tuning, but every caller that names it is a
   caller of this mode — see `requestableSetMedia`. */
export { OPEN_MEDIUM } from './media'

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
 * How many already-laid records the setter is shown.
 *
 * Twelve sets' worth at the default size of three, which is longer than almost
 * any real game and short enough that the list cannot become the prompt. The cap
 * exists for the pathological chain rather than the ordinary one — `MAX_TURNS` is
 * 400 in both puzzle routes, so without a bound this block has no ceiling at all.
 *
 * It costs nothing in correctness when it bites: the resolver's exclusion set is
 * built from the whole path regardless, so a record dropped from this list is
 * still unreachable. What is lost is only the setter's chance to avoid wasting an
 * attempt on it — which is why the prompt says the list is partial instead of
 * presenting a truncated one as complete.
 */
export const LAID_SHOWN = 36

/**
 * The media a set may be drawn from, out of whatever is otherwise on offer.
 *
 * Two exclusions, the same two the opening route makes. Composed media are out
 * because a set item has to survive being stored and read back as a record, and
 * `passage` is out because it searches the player's own books — a set built
 * partly from your shelf is a different feature with its own consent question
 * attached.
 *
 * Lives here rather than in the route because the medium picker needs the same
 * answer: a control offering `stretch` would be offering something the route
 * then silently drops, which is the worst of the three available behaviours. The
 * route kept its own copy while nothing else needed one; the moment a second
 * caller appeared, one definition read by both is the only arrangement in which
 * the control and the route cannot disagree.
 */
export function settableMedia(media: MediumId[]): MediumId[] {
  return media.filter(m => !isComposed(m) && m !== 'passage')
}

/**
 * The media a set may be REQUESTED in: the settable ones, plus the open medium.
 *
 * ── WHY THIS IS A SECOND FUNCTION AND NOT A LINE IN THE FIRST ─────────────
 *
 * Because `settableMedia` answers "what may the WEIGHTING draw a set from", and
 * the open medium must never be one of those answers. It has no share, so a
 * weighting cannot reach it; it has no catalogue, so a set drawn from it by
 * default would be three authored things nobody asked for. Appending it inside
 * `settableMedia` would have put it in `weighted` — the fallback the route uses
 * when there is no request at all — which is precisely the one place it must not
 * appear, and would also have made it read as muted in the chip row, since
 * `mutedMedia` asks about shares and it has none.
 *
 * So: the weighting may reach seven media, and a player may ask for eight. The
 * eighth is reachable only by being named, which is the whole contract of a
 * medium that exists because somebody typed what it is.
 *
 * Both the chip row and the laying route narrow with this one, for the reason
 * `settableMedia` gives about the two never being allowed to disagree.
 */
export function requestableSetMedia(media: MediumId[]): MediumId[] {
  return [...settableMedia(media), OPEN_MEDIUM]
}

/**
 * The kind the setter is to write items in, or '' when it is not being asked for.
 *
 * Both halves have to be true: the chip names the open medium AND the player
 * typed a kind. Either alone is not a request — a chip with no kind would ask a
 * setter to compose "something", which is the vaguest instruction in the file and
 * would produce the category-not-a-thing failure `checkOpen` exists to refuse,
 * and a kind with no chip is a field the player has filled in and not yet used.
 *
 * Capped here as well as in `normalizeTuning`, because this is the function
 * standing between the field and a prompt and a cap enforced only at the storage
 * boundary is a cap that a body value walks around.
 */
export function openKindFor(tuning: Tuning, asked: MediumId[]): string {
  if (!asked.includes(OPEN_MEDIUM)) return ''
  return (tuning.setKind ?? '').replace(/\s+/g, ' ').trim().slice(0, SET_KIND_MAX)
}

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

/**
 * A turn that argued with the ruling on its parent.
 *
 * Read off the column, like `isSetTurn` and `isGuessTurn` above and for the rule
 * this file follows throughout: a row either carries an argument or it does not,
 * and asking the graph instead would make the answer depend on how much of the
 * tree a caller happened to load.
 *
 * It is NOT a guess turn and the two predicates are deliberately disjoint — an
 * appeal leaves `guess` null, because the guess being argued about has not moved
 * and lives on the parent row. Anything that wants "what did the player name
 * here" wants the parent; anything that wants "what verdict stands" wants this.
 */
export function isAppealTurn(turn: CorrelationTurn): boolean {
  return typeof turn.appeal === 'string' && turn.appeal.trim().length > 0
}

/**
 * How long an argument may be.
 *
 * Longer than a guess, which is capped at 400 because past that it is a *list* of
 * guesses and a referee handed six candidate threads will find one defensible.
 * An argument has the opposite failure: it is one claim with reasons under it, so
 * the cap is there to stop an essay rather than to stop a list, and it is set
 * where two or three real paragraphs fit and a wall of text does not.
 */
export const APPEAL_MAX = 1200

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
  /*
   * ── ONE SET, ONE OUTCOME, THE LATEST ONE ──────────────────────────────────
   *
   * Summing every verdict was right while a set could carry at most one. An
   * appealed set carries two — the original ruling on the guess turn and the
   * re-ruling on its child — and both are real rows that both have to survive,
   * because the original is half of what the player disputed. Counting both would
   * make one set contribute twice to a tally of how the player is doing, and a
   * player who appealed a `no` into a `holds` would read as having answered two
   * sets, one wrongly.
   *
   * So an appeal REPLACES rather than adds. Looked up by `parent_turn_id` rather
   * than by position, even though a path is an ancestor chain in which the parent
   * is always the element before: the lookup says what the rule is, and the
   * position says what the data structure happens to be. See migration 86.
   */
  for (const turn of path) {
    const verdict = normalizeVerdict(turn.guess_verdict)
    if (!verdict) continue
    if (isAppealTurn(turn)) {
      const parent = path.find(t => t.id === turn.parent_turn_id)
      const overturned = parent ? normalizeVerdict(parent.guess_verdict) : null
      // Guarded rather than assumed. An appeal whose parent is not on this path
      // cannot happen through the route, and a decrement on a count of zero would
      // put a negative number in front of the player if it ever did.
      if (overturned && record[overturned] > 0) record[overturned] -= 1
    }
    record[verdict] += 1
  }
  return record
}

/**
 * Every record already laid in a set on this path, oldest first.
 *
 * ── THE EXCLUSION SET WAS ALREADY COMPLETE; THE SETTER WAS BLIND ──────────
 *
 * `offeringIdsAlong` has covered `set_offerings` from the start, so a re-laid
 * record could never actually reach the board — the resolver is handed the ids
 * and will not return them. What was missing is that nothing TOLD the setter, and
 * the two are not the same guarantee.
 *
 * A blind setter that re-proposes a record it already used does not get a polite
 * refusal. The query goes to the catalogue with that id excluded, so either the
 * next-best match comes back — a worse record, which `answersQuery` then usually
 * rejects as drift — or nothing does. Both land as "these could not be used",
 * which sends the next attempt looking for a different *thread* when the thread
 * was fine and only the record was spent. Three attempts can go that way on a set
 * that was always reachable.
 *
 * ── THE PATH, NOT THE GAME ────────────────────────────────────────────────
 *
 * Deliberately the same scope the exclusion set uses. A game can branch, and a
 * set laid down a line the player did not take is not in play — telling the setter
 * to avoid it would narrow a fresh branch on the strength of a game nobody is in,
 * and would disagree with the exclusion set about what "already" means.
 */
export function setItemsAlong(path: CorrelationTurn[]): Offering[] {
  const items: Offering[] = []
  for (const turn of path) {
    for (const item of setItems(turn)) items.push(item)
  }
  return items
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
  /*
   * Measured against live Wikipedia on 2026-12-19, through the real resolver,
   * after `scene` moved off TMDB. Twelve named works, twelve rank-0 hits:
   * Pulp Fiction, In the Mood for Love, Stalker, Paddington 2, Tampopo, Come and
   * See, Cinema Paradiso, Seven Samurai, Spirited Away, the Sopranos pilot, The
   * Wire and a Chernobyl episode. Films are not the artwork catalogue's problem.
   *
   * The one real limitation is the one this text exists to pass on: a BARE
   * television title loses to a film of a similar name, because the scope's search
   * hint is `film` and nothing in "Fleabag" says otherwise — it came back as
   * *Hexed (2026 film)*. "The Wire television series" resolved perfectly. Widening
   * the hint to "film television" was tried and is worse in both directions: it
   * matches the article *Television film* and pushed four films that had been
   * resolving off the front page.
   *
   * So the fix is a sentence to the setter rather than a change to the hint.
   */
  scene:
    'ABOUT THE FILM & TV CATALOGUE.\n'
    + 'It is Wikipedia, so it is deep in both and has no copyright horizon — a 2019 series and a '
    + '1927 silent both resolve. Name the work plainly and it is found.\n'
    + 'ONE THING TO SAY EXPLICITLY: for television, add "television series" or name the episode. '
    + 'A bare series title is searched as a film and loses to any film of a similar name — '
    + '"Fleabag" came back as an unrelated 2026 film, while "The Wire television series" was exact. '
    + 'An episode page is a better set item than a series page anyway, because this medium\'s '
    + 'offering is a MOMENT and an episode is nearer to one than seven seasons are.',
}

/**
 * The tuning axes a SETTER can act on, said in set terms.
 *
 * ── WHY THIS IS NOT `TUNING_AXES[id].stops` ───────────────────────────────
 *
 * Until now the setter was handed no tuning at all: the route normalised the
 * object, used it to narrow which media a set may draw from, stamped it on the
 * turn row, and never put a word of it in the prompt. So a player could set
 * Provenance to "Anywhere but here", write "I am reading Moby-Dick, lean
 * nautical" in their own words, and get a set laid as though they had said
 * nothing — the one mode where the player cannot steer by playing a move
 * instead.
 *
 * The obvious fix is to drop `describeTuning` in here, and it is wrong, for the
 * reason `crossMediumRule` below exists: a prompt that says things which are
 * false about this mode produces a model that acts on them anyway. Four of the
 * seven axes are defined relative to a move being answered and there is no move —
 * Obliquity is "how far a reply may travel from the move", Friction is whether to
 * build on "the player's reading", Abstraction is what in the move to answer. A
 * setter told to "push back on what the move overlooks" has nothing to push back
 * against. Two more are about prose this turn does not have: a set turn's
 * `reading` and `narration` are both null on purpose, so Register and Breadth
 * govern nothing here, and the ruling they would plausibly govern belongs to the
 * referee, which is deliberately not tuned at all.
 *
 * That leaves the two that are genuinely about *what is reached for*, which is
 * the whole of what laying a set is. They are restated rather than borrowed, and
 * the duplication is the point rather than a cost: this is different text for a
 * different act, not a second copy of the same sentence. The registry's stop
 * ordering and neutral-is-empty convention are preserved, so `axisValue` reads
 * this table exactly as it reads that one.
 */
const SET_AXIS_STOPS: Partial<Record<TuningAxisId, [string, string, string, string, string]>> = {
  nostalgia: [
    'Build the set out of work the player has almost certainly never met: the obscure, the ' +
    'recent, the unplaced. If an item is one they could have named themselves, find another — ' +
    'but not at the cost of the thread, which still has to run through all of them.',

    'Lean toward the unfamiliar. Where two records carry the thread equally well, lay the one ' +
    'nobody has told them about.',

    '',

    'Lean toward the remembered: the widely loved, the long-circulated, the work a person is ' +
    'likely to have met before. Recognition makes a set warmer to sit with, and it does not ' +
    'make the thread easier to see.',

    'Build the set out of what the player probably already carries — canonical, decades old, the ' +
    'kind of thing that arrives with a memory attached. The difficulty then lives entirely in ' +
    'the thread, which is where this setting wants it.',
  ],

  provenance: [
    'Draw every item from one tradition — the same scene, the same lineage, the people who were ' +
    'in the room. A thread inside a single tradition is harder than it sounds, because the easy ' +
    'answer is the tradition itself, and the tradition is not a thread.',

    'Keep the set close to home: one tradition and its obvious neighbours.',

    '',

    'Reach outside the Anglo-American default for at least some of the set, and notice that your ' +
    'own first instinct for all of it is almost always the English-language one.',

    'Spread the set across traditions: another language, another continent, another visual or ' +
    'musical grammar. What this cannot become is the thread itself — "they are from four ' +
    'different countries" is a fact about the filing, and a set whose only commonality is its ' +
    'own spread is a set with no thread in it at all.',
  ],
}

/**
 * What the player has asked of whoever lays the set. Empty when they have asked
 * nothing.
 *
 * `notes` is the reason this function exists. It is the one control a player can
 * use to say "a general direction" or "this subject" — see the field comment in
 * ./tuning.ts — and it has been reaching every other game's partner and not this
 * one.
 *
 * Fenced the way `describeTuning` fences it, and for the same two reasons stated
 * there: quoted and labelled as the player's words so an instruction that reads
 * as house rules is not obeyed like house rules, and with its precedence written
 * down rather than assumed. The precedence clause is load-bearing here in a way
 * it is not in an exchange, because the thing a steer can most easily ask for in
 * this mode is a set whose thread is the steer — "lean nautical" answered with
 * three sea shanties whose committed thread is "they are all nautical". That is a
 * subject used as a filing category, which `PERCEIVABLE_RULE` already forbids,
 * and this says so at the point where it would happen.
 */
export function describeSetterAsk(tuning: Tuning, media: MediumId[] = []): string {
  const lines: string[] = []

  for (const id of Object.keys(SET_AXIS_STOPS) as TuningAxisId[]) {
    const stops = SET_AXIS_STOPS[id]!
    const v = axisValue(tuning, id)
    const text = stops[v]
    if (text) {
      const axis = TUNING_AXES[id]
      lines.push(`- ${axis.name} (${v > axis.neutral ? axis.high : axis.low}): ${text}`)
    }
  }

  // Truncated again here rather than trusted. `normalizeTuning` is the single
  // coercion point and every path through this route goes through it, so in
  // practice this is already done — but this function is exported and a caller
  // handing it a raw stored row should not be able to forge a section of the
  // prompt with a long note.
  const notes = (tuning.notes ?? '').trim().replace(/\s+/g, ' ').slice(0, NOTES_MAX)
  if (notes) {
    lines.push(
      `- The player has asked for this set to go a particular way, in their own words: "${notes}"\n` +
      '  Take it as a direction to lay the set along — a subject, a mood, a region of a catalogue, ' +
      'something they are reading. Honour it in WHAT YOU REACH FOR. It does not change what counts ' +
      'as a thread, and specifically: what they asked for is not itself the answer. If they say ' +
      '"something nautical" and you lay three sea songs, "they are all nautical" is the subject ' +
      'they handed you and not a thread you found — lay the set inside their direction and commit ' +
      'to something that runs through those particular items. If the direction asks you to drop a ' +
      'rule rather than to lean a way, keep the rule and honour whatever else of it you can.',
    )
  }

  const asked = lines.length === 0 ? '' : 'WHAT THE PLAYER HAS ASKED OF YOU\n'
    + 'They set this and may change it before the next set, so it is the current instruction\n'
    + 'rather than a standing rule. It governs what you reach for. It does not loosen anything\n'
    + 'above: a thread still has to be perceivable, still has to be true of every item, and a\n'
    + 'shared subject is still a shared shelf.\n\n'
    + lines.join('\n')

  /*
   * The scopes, reused verbatim from ./scope.ts rather than restated.
   *
   * The opposite call from `SET_AXIS_STOPS` above, and the two are worth reading
   * together because the test is the same one. An axis stop is a sentence about
   * answering a move, and a setter has no move — so borrowing it hands the model
   * an instruction about a thing that is not there. A facet is a sentence about
   * what a resolved offering may be: "Era: before 1900" is the same requirement
   * whether the offering is a reply or a set item, so there is nothing to
   * restate, and a second copy would be a second thing to drift.
   *
   * `describeScopes` says "a reply outside this is discarded" on an enforced
   * facet. That is the one word in it that belongs to the other shape, and it is
   * true here in every sense that matters: the route treats a scope miss as a
   * catalogue miss, so the item IS discarded and the set is re-laid. Rewording it
   * would mean forking the function to change one noun.
   *
   * Now ACTUALLY ENFORCED on a set, which it was not before: the route passes
   * `scopes` into `resolveReply`, so a checked facet discards a drifting item the
   * same way `answersQuery` discards a substituted one.
   */
  const scoping = describeScopes(tuning.scopes ?? {}, media)

  return [asked, scoping].filter(Boolean).join('\n\n')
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
  /**
   * What the player has asked of the setter. See `describeSetterAsk` for which
   * parts of it reach this prompt and why the other four axes do not.
   *
   * Required rather than optional, so that a future caller cannot quietly
   * reintroduce the bug this parameter fixes by leaving it off. A game nobody has
   * tuned contributes nothing: `describeSetterAsk` returns '' and the block is
   * filtered out, which costs no tokens.
   */
  tuning: Tuning
  /**
   * Every record already laid in a set on this path, oldest first —
   * `setItemsAlong`. Empty on the first set of a game.
   */
  laid_items?: Offering[]
  /**
   * The kind of thing the player named, when they asked for the open medium.
   *
   * Empty unless both halves of that request are present — `openKindFor` is what
   * decides, and the route passes its result rather than the raw field, so a
   * stored kind nobody is currently asking with cannot reach this prompt.
   */
  openKind?: string
}): string {
  const { game, brief, media, size, threads, laid, tuning } = opts
  const openKind = (opts.openKind ?? '').trim()
  const open = openKind !== '' && media.includes(OPEN_MEDIUM)

  /*
   * The open medium names the player's kind rather than its registry plural.
   *
   * "other — Something else" is true and useless: it is the label the registry
   * carries for a medium whose whole content is supplied per request, so a setter
   * told that gets no instruction at all. The kind is the instruction.
   *
   * Dropped from the list entirely when there is no kind, which is the same
   * subtraction `openKindFor` performs one layer up and is repeated here because
   * this function is also reachable from the tests with a hand-built argument
   * list: an `other` line with nothing after the dash is worse than no line.
   */
  const mediaLines = media
    .filter(m => m !== OPEN_MEDIUM || open)
    .map(m => (m === OPEN_MEDIUM
      ? `  ${m} — ${openKind} (the player named this kind; nothing here catalogues it, so you write the items)`
      : `  ${m} — ${getMedium(m)?.plural ?? m}`))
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
  const soleMedium = media[0]
  const crossMediumRule = media.length > 1
    ? `4. Reach across media where the thread genuinely runs across them. A set of ${size} records is `
      + '   fine when the thread is a sound; a thread that is a gesture, a kind of attention or a '
      + '   subject is better said by a painting and a song and a passage together, and that is where '
      + '   this game is most itself. Never cross media for the sake of it.'
    /*
     * The open medium gets its own version of the single-medium rule, because the
     * standard one closes with "it will be looked up in the wrong catalogue and
     * not found" — and for this medium there is no catalogue to be the right one.
     * A setter told that about a set of knots has been given a warning it cannot
     * act on and a false picture of what happens to its answer, which is the
     * failure the standard version was itself written to fix.
     */
    : soleMedium === OPEN_MEDIUM
      ? `4. Every item in this set is ${openKind}, which the player named. Nothing here `
        + '   catalogues those, so you are writing them rather than naming records to look up, and '
        + '   the thread has to be one that runs between things of that one kind.'
      : `4. Every item in this set is ${getMedium(soleMedium)?.plural ?? soleMedium} — that is the only `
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
    /*
     * ── WHAT IS ALREADY ON THE BOARD ──────────────────────────────────────
     *
     * The records, beside the threads, because the two are different mistakes.
     * Repeating a thread makes a set the player has already solved; repeating a
     * record cannot reach the player at all — the resolver is handed every id on
     * this path and will not return one of them, so the attempt is simply spent.
     * See `setItemsAlong`, which says what that failure looks like from the
     * setter's side and why it is worth the tokens to prevent.
     *
     * One prohibition and no more, which is what the request for this asked for:
     * do not name these again. Everything else a setter might do with the
     * knowledge — circle back to an artist in a different medium, lay a set that
     * answers an earlier one, deliberately avoid a whole region it has been
     * living in — is left to it. The instruction names the one thing that is
     * mechanically impossible and stops.
     *
     * `offeringBrief`, not `offeringLine`: the question here is only which
     * records these are, and the full form would put the extract of every
     * knowledge article already in play into a prompt that has no use for it.
     *
     * Capped, and the cap is STATED when it bites rather than silently
     * truncating. Dropping the oldest is safe for correctness — the exclusion set
     * is complete whatever this says — so the honest thing is to tell the setter
     * the list is partial instead of letting it believe a ten-set game had four.
     */
    ...((): string[] => {
      const items = opts.laid_items ?? []
      if (items.length === 0) return []
      const shown = items.slice(-LAID_SHOWN)
      const dropped = items.length - shown.length
      return [
        dropped > 0
          ? `Records already in play on this line — the ${LAID_SHOWN} most recent of `
            + `${items.length}. Do NOT name any of these again; they are excluded from `
            + 'every search this set makes, so proposing one spends the attempt and lays '
            + 'nothing. What else you make of them is yours:'
          : 'Records already in play on this line. Do NOT name any of these again; they are '
            + 'excluded from every search this set makes, so proposing one spends the attempt '
            + 'and lays nothing. What else you make of them is yours:',
        ...shown.map(o => `  · ${offeringBrief(o)}`),
      ]
    })(),
    '',
    'You may draw from these media, by id:',
    mediaLines,
    '',
    ...(media.includes('artwork') ? [CATALOGUE_REACH.artwork, ''] : []),
    ...(media.includes('scene') ? [CATALOGUE_REACH.scene, ''] : []),
    /*
     * LAST, and the position is the finding rather than a layout choice.
     *
     * `restateTuning` in ./tuning.ts exists because the same instruction placed at
     * the top of a system prompt measurably does not bite: a game with Provenance
     * at "Anywhere but here" and a note reading "no American artists, and nothing
     * sad" answered Springsteen with Tom Waits, twice, having been told both
     * things four hundred lines earlier. Every candidate looks locally correct, so
     * the only honest lever left is position.
     *
     * An exchange turn can answer that with a second mention next to the choice,
     * because it has two prompts to put it in. This has one call doing both halves
     * — see this function's header on why the thread is committed in the same
     * breath as the set — so there is no "next to the decision" except the end.
     * Here it sits directly above the output schema, which is as close to the
     * answer as this prompt can put anything.
     */
    describeSetterAsk(tuning, media),
    '',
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
    /*
     * ── THE SECOND ITEM SHAPE, AND WHY IT IS SAID AFTER THE FIRST ─────────────
     *
     * Appended rather than branched, so a mixed set — two records and one knot —
     * has both shapes in front of it at once. Branching on `open` would have
     * meant choosing which shape to show, and the commonest open request is
     * exactly the mixed one: the player adds a kind to the media they already had
     * rather than replacing them, because the chips are a multi-select.
     *
     * After the catalogue instruction rather than before it, because it is the
     * exception and reads as one. "A confident invention is the one unrecoverable
     * mistake here" is the line immediately above, and this block has to be read
     * as narrowing that rather than contradicting it — the invention that is
     * unrecoverable is the one presented as a record, and an item written openly
     * in a kind the player named is not presented as anything.
     */
    ...(open ? [
      '',
      `ITEMS IN "${OPEN_MEDIUM}" ARE WRITTEN, NOT SEARCHED, and they take a different shape:`,
      `  {"medium":"${OPEN_MEDIUM}","open":{"title":"<the particular thing>",`
      + '"body":"<what it actually is, two or three sentences, concrete>"},'
      + '"framing":"<which part of it is in play>"}',
      '',
      `There is no catalogue of ${openKind}, which is why the player asked by typing. So:`,
      '  · The title names ONE PARTICULAR THING, never the category. "A dome on squinches" is '
      + 'not an item; "the dome of the Hagia Sophia" is.',
      '  · The body says what is specifically true of that one, and is refused if it is too thin '
      + 'to be about a particular — a set of three categories is a set with no items in it.',
      '  · Do NOT dress an invention as a famous particular. Nothing can check these, which is '
      + 'exactly why the honest move is to write openly rather than to assert a provenance, a '
      + 'date or an attribution you are not sure of. The player is shown these as composed.',
      `  · Every item you give this medium must actually be ${openKind}. The player asked for a `
      + 'kind, and an item outside it is the same broken set as a thread true of only two.',
    ] : []),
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
  /**
   * The direction the player gave the setter, if they gave one — `tuning.notes`
   * as it stood ON THE SET TURN, not as it stands now.
   *
   * ── IT IS HERE TO MAKE THE REFEREE STRICTER, NOT KINDER ───────────────────
   *
   * The first instinct is to keep this away from the referee entirely, and the
   * reason is sound: `notes` govern what the partner reaches for and never what
   * makes a connection hold, so a player writing "lean nautical" must not buy a
   * more generous ruling. Every other use of the field in this codebase carries
   * that fence.
   *
   * What the fence misses is that withholding it does not produce a neutral
   * referee — it produces a blind one, and blindness here costs the player the
   * one ruling they are most owed. A player asked for something nautical, was
   * handed three sea songs, and guessed "they are all about the sea". Without
   * this the referee sees a sentence that is perfectly true of all three items
   * and rules `other` on it, awarding a real second thread. With it, the referee
   * can see that the player has recited the subject they themselves supplied,
   * which is a fact about the filing and not a thread anybody found. The honest
   * verdict is `no`, and only a referee that knows what was asked for can reach
   * it.
   *
   * So the direction arrives with exactly one permission attached and it is a
   * restricting one: recognise the handed subject, rule against a guess that
   * only names it. It confers nothing else — it is not grounds for leniency, not
   * grounds for `other`, and not something to mention unless the guess leaned on
   * it. The prompt says all three.
   *
   * From the SET turn's snapshot deliberately. A direction edited between laying
   * and guessing was not the direction this set was laid under, and ruling
   * against a subject the player has since stopped asking for would be ruling on
   * a game nobody played.
   */
  direction?: string
}): string {
  const { items, commonality, guess } = opts
  const direction = (opts.direction ?? '').trim().replace(/\s+/g, ' ').slice(0, NOTES_MAX)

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
    /*
     * Before the four verdicts, because it bears on which of them is honest, and
     * fenced as tightly as the permission it carries. The wording does three jobs
     * in order: says what the direction was, says the one thing knowing it lets
     * the referee do, and shuts the other doors — because a referee handed a
     * player's own request without that last clause reads it as something to
     * please.
     */
    direction
      ? 'WHAT THE PLAYER ASKED THE SETTER FOR, BEFORE ANY OF THIS:\n'
        + `  "${direction}"\n`
        + '  You are shown this for ONE reason: a guess that merely names the subject the player '
        + 'themselves supplied has not found a thread. "They are all about the sea" is not a find '
        + 'when the player asked for something nautical — it is the brief read back, which is a '
        + 'fact about how the set was commissioned, and `no` is the honest ruling on it however '
        + 'true it is of every item. That is the whole of what this permits. It is not a reason to '
        + 'be lenient, not a reason to award `other`, and not a reason to withhold a verdict the '
        + 'guess has otherwise earned — a player who asked for something nautical and then named '
        + 'what those three particular records are actually doing has done the hard thing, and '
        + 'having asked for the subject takes nothing away from it. Do not mention the direction '
        + 'in your ruling unless the guess leaned on it.'
      : '',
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

/**
 * Re-rule a guess, with the player's argument against the first ruling in front
 * of the referee.
 *
 * ── WHAT MAKES THIS HARD, AND WHY IT IS NOT A SECOND GUESS ────────────────
 *
 * The player has seen the answer. `revealed_commonality` is written onto the
 * guess turn at the moment it is ruled, win or lose, because a mode that withheld
 * the answer on a miss would be one where being wrong teaches nothing — and that
 * means by the time anybody appeals, the committed thread is on the board and in
 * the player's hands.
 *
 * So the one thing this prompt has to refuse is the argument that is really a new
 * guess: "actually what I meant was <the revealed thread>". That is not a dispute
 * about a ruling, it is the answer being typed in after the fact, and it is the
 * exact cheat the guess route's one-ruling-per-set check was built to stop. The
 * refusal is stated here rather than guarded in code because no code can tell a
 * restatement from a reading — only something that has both sentences in front of
 * it can.
 *
 * The honest dispute is narrow and worth having: the player claims the words they
 * ALREADY SAID deserved a different verdict, and the referee reads those same
 * words again knowing what they were pointing at. A referee ruling in one pass on
 * one sentence of prose gets the grain wrong sometimes, which the four verdicts
 * concede by existing.
 *
 * ── IT MAY GO DOWN, AND IS TOLD SO ────────────────────────────────────────
 *
 * Said explicitly, and the reason is a measured failure mode of the first version
 * rather than a stance: a referee told only "reconsider" reconsiders upward, every
 * time, because an argument is an argument. Naming the downward move as available
 * is what makes the re-reading a reading rather than a concession — and it is what
 * makes the button honest, since the interface warns about exactly this.
 *
 * ── THE ORIGINAL RULING IS SHOWN, NOT HIDDEN ──────────────────────────────
 *
 * The alternative — re-rule blind, from the set and the guess alone — was the
 * first thing tried and it is worse, because it is not an appeal: it answers "what
 * would a second referee have said", which is a coin, not a judgement, and gives
 * the player no reason to have written anything. The argument is a reply TO a
 * ruling and is unreadable without it.
 */
export function buildAppealPrompt(opts: {
  items: Offering[]
  commonality: string
  /** The guess as it was made. It is not re-made and cannot be. */
  guess: string
  /** The verdict being disputed. */
  verdict: PuzzleVerdict
  /** The ruling the player is arguing with, verbatim. */
  ruling: string
  /** What the player said against it. */
  appeal: string
  /** `tuning.notes` as it stood on the SET turn — see `buildRulingPrompt`. */
  direction?: string
}): string {
  const { items, commonality, guess, verdict, ruling } = opts
  const appeal = (opts.appeal ?? '').trim().replace(/\s+/g, ' ').slice(0, APPEAL_MAX)
  const direction = (opts.direction ?? '').trim().replace(/\s+/g, ' ').slice(0, NOTES_MAX)

  return [
    'You ruled on a guess. The player disagrees and has said why. Rule again.',
    '',
    'THE SET',
    ...items.map((o, i) => `  ${i + 1}. ${offeringLine(o)}`),
    '',
    'THE THREAD IT WAS LAID FOR, committed before the player saw the set:',
    `  ${commonality}`,
    '',
    'WHAT THE PLAYER NAMED — fixed, and not re-made by anything below:',
    `  ${guess}`,
    '',
    'HOW YOU RULED IT:',
    `  ${verdict} — ${ruling}`,
    '',
    'WHAT THE PLAYER SAYS AGAINST THAT:',
    `  ${appeal}`,
    '',
    direction
      ? 'WHAT THE PLAYER ASKED THE SETTER FOR, BEFORE ANY OF THIS:\n'
        + `  "${direction}"\n`
        + '  Shown for the one reason it was shown the first time: a guess that merely names the '
        + 'subject the player supplied has not found a thread, and an argument that it did does not '
        + 'make it one. It is not grounds for leniency.'
      : '',
    PERCEIVABLE_RULE,
    '',
    'THE ONE THING THIS IS NOT.',
    '',
    'The player has already been told what the set was laid for — the thread above is in their '
    + 'hands, which is why they can argue about it at all. So an argument that amounts to "what I '
    + 'meant was <the committed thread>" is not a dispute, it is the answer read back after the '
    + 'fact, and it earns nothing: the words being ruled on are the ones in WHAT THE PLAYER NAMED '
    + 'and those cannot change. Ask whether THOSE words deserved a different verdict. If the '
    + 'argument is mostly a restatement of the revealed thread, say so plainly and leave the '
    + 'verdict where it was.',
    '',
    'WHAT A GOOD ARGUMENT LOOKS LIKE, so you can recognise one.',
    '',
    '  · The words they used mean more than you read them as meaning, and they show which part of '
    + '    the set they were pointing at.',
    '  · What they named does run through every item, including the one you thought it missed, and '
    + '    they say how it runs through that one.',
    '  · You and they are describing the same perception in different vocabularies, and they '
    + '    demonstrate the overlap rather than asserting it.',
    '  · The grain was wrong rather than the region — what they named is not weaker than what is '
    + '    there, and they show what it does that your reading left out.',
    '',
    'INSISTENCE IS NOT AN ARGUMENT. "It obviously does" and a restated guess with more adjectives '
    + 'are the same submission twice, and a referee that moves on volume is not a referee. Being '
    + 'annoyed is not evidence, and neither is being right about a different set.',
    '',
    'YOU MAY MOVE IT EITHER WAY, INCLUDING DOWN. Re-reading in good faith sometimes shows a first '
    + 'ruling was generous — a guess you called `other` that holds for only two of three items was '
    + 'always `thin`, and saying so now is more honest than leaving it. Do not go looking for a '
    + 'reason to lower it, and do not refuse to when the re-reading finds one. Leaving the verdict '
    + 'exactly where it was is a full answer and often the right one.',
    '',
    'RULE IT AS ONE OF THE SAME FOUR.',
    '',
    '  holds — they named the thread it was laid for, in whatever words.',
    '  other — not that thread, but what they named genuinely runs through EVERY item.',
    '  thin  — the right region, the wrong grain, or true of the set but barely.',
    '  no    — it does not run through the set.',
    '',
    'Answer with JSON and nothing else:',
    '{"verdict":"holds|other|thin|no","ruling":"<one or two sentences to the player: what you make '
    + 'of their argument, and why the verdict moved or did not>"}',
    '',
    'Address the argument they actually made. A re-ruling that repeats the first ruling without '
    + 'answering them is the thing this exists to stop, whether or not the verdict changes.',
  ].filter(Boolean).join('\n')
}
