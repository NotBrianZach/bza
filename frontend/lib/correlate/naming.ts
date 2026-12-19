/**
 * What a game is called.
 *
 * Every session was titled after its own game type, so a player with four games
 * of Tag had four rows all reading "Tag" — which names the rules rather than the
 * game, and the rules are the one thing already shown by the chip beside the
 * title. A chain is much closer to a playlist: what it is *about* is whatever it
 * started from.
 *
 * Pure and here rather than inline in the turn route, because the interesting
 * part is a rule about when NOT to act, and a rule about restraint is exactly
 * the kind that gets quietly dropped during a refactor unless something asserts
 * it.
 *
 * `turnLabel` at the bottom is what a single TURN is called, which is a different
 * question with the same answer to "why here": it used to live in the component
 * that draws the tree, where nothing could test it, and it was wrong about three
 * of the five turn shapes for exactly that long.
 */

import type { CorrelationTurn } from './types'
import { getMedium } from './media'
import { isAppealTurn, isGuessTurn, setItems } from './puzzles'

/**
 * Whether a title is still the one `createSession` assigns by default.
 *
 * The whole safety of auto-naming rests on this. `createSession` falls back to
 * the game definition's own name when the player types nothing, so a title equal
 * to that name means nobody has chosen one — and any other value was either
 * typed at creation or set by a rename, in which case it belongs to the player
 * and the engine must not touch it.
 *
 * Comparing against the game name rather than against an empty string is what
 * makes those two cases distinguishable at all. A blank-title convention would
 * have been simpler and would have thrown away the distinction, leaving no way
 * to tell "unnamed" from "named, coincidentally, after the game".
 *
 * Trimmed and case-insensitive: the comparison is about provenance, and
 * "tag" with a trailing space did not come from a person who meant something
 * different by it.
 */
export function isDefaultTitle(title: string | null | undefined, gameName: string): boolean {
  return (title ?? '').trim().toLowerCase() === gameName.trim().toLowerCase()
}

/** The longest a generated title may be. Long enough for a real work's name. */
export const MAX_AUTO_TITLE = 120

/**
 * What to say as a track starts, in radio with narration on.
 *
 * ── Why the name comes first and the reading second ──────────────────────
 *
 * The reading talks *about* the track, so hearing it without knowing what is
 * playing is hearing the second half of a sentence — the same ordering `absorb`
 * uses when it speaks a landed turn. A listener who recognises the record from
 * its name stops needing the rest.
 *
 * ── Why only the first sentence of the reading ───────────────────────────
 *
 * This is spoken into a gap the music has been paused to make, so every word
 * costs silence in the thing the player actually came for. A preview is thirty
 * seconds; a six-sentence reading is twenty. The first sentence is the claim and
 * the rest is the argument for it, and the board is still there for the
 * argument.
 *
 * Returns null when there is nothing worth stopping the music for — which is
 * most composed offerings, where the title IS the content and announcing it
 * would read the player their own words back.
 */
export function announcementFor(
  offering: { title?: string | null; attribution?: string | null; origin?: string },
  reading: string | null,
  opening: (text: string) => { opening: string } = (t) => ({ opening: t }),
  /**
   * Who is playing it, on the announcements that say so — see `shouldIdent`.
   *
   * A NAME, not a manner of speaking. The reading that follows is already in
   * the partner's taste, because the partner wrote it; what was missing was
   * anybody saying whose taste it is, which on radio is the one thing every
   * station does and this one did not. Null on most tracks and that is the
   * point: an ident on every record is a jingle.
   */
  ident?: string | null,
): string | null {
  const title = (offering.title ?? '').trim()
  if (!title) return null
  const named = offering.attribution?.trim()
    ? `${title}, ${offering.attribution.trim()}.`
    : `${title}.`
  const who = (ident ?? '').trim()
  // Before the title, because it is the frame for everything after it — and
  // because a name arriving after the reading reads as an afterthought rather
  // than as an attribution.
  const head = who ? `${who}. ${named}` : named
  const rest = (reading ?? '').trim()
  if (!rest) return head
  return `${head} ${opening(rest).opening}`.trim()
}

/**
 * Whether this announcement should say who is playing.
 *
 * The first one, and then every fifth. Radio idents because a listener who
 * joined halfway needs to know what they are listening to; it does NOT ident
 * every track, because a name before every record stops being information and
 * becomes a jingle — and this one is spoken into a gap the music was paused to
 * make, so it is charged in silence.
 *
 * Pure and here rather than inline in the board for the reason the rest of this
 * file exists: the interesting part is a rule about when NOT to speak, and a
 * rule about restraint is exactly the kind that gets quietly dropped.
 */
export const IDENT_EVERY = 5

export function shouldIdent(announced: number): boolean {
  if (!Number.isFinite(announced) || announced < 0) return false
  return announced % IDENT_EVERY === 0
}

/**
 * The title to give a game whose first move has just landed, or null to leave it.
 *
 * Null in every case where there is any doubt, which is most of them:
 *
 *  - not the first turn. A later turn renaming the game would change a label
 *    while the player was looking at it, and once a game branches "the first
 *    turn" stops being well defined anyway.
 *  - the player has already named it. See `isDefaultTitle`.
 *  - the offering has no usable title, which no catalogue should produce but a
 *    composed offering with a blank field could.
 *
 * Named after the MOVE rather than the reply. The move is what the player chose,
 * and a playlist is named after what you put in it, not after what came back. On
 * a first turn that is a self-reply the move is the partner's own offering, which
 * is still the thing the game opened on.
 */
export function autoTitleFor(opts: {
  turnIndex: number
  currentTitle: string | null | undefined
  gameName: string
  moveTitle: string | null | undefined
}): string | null {
  if (opts.turnIndex !== 0) return null
  if (!isDefaultTitle(opts.currentTitle, opts.gameName)) return null
  const name = (opts.moveTitle ?? '').trim()
  if (!name) return null
  return name.slice(0, MAX_AUTO_TITLE)
}

/**
 * The longest a turn's label may be.
 *
 * Generous enough for two record titles and an arrow, which is what an exchange
 * row has always shown — the cap is not here to shorten those. It is here because
 * three of the five turn shapes carry PROSE: a guess runs to 400 characters, an
 * argument to 1200, and both of them reach this label. Uncapped, one appealed
 * turn puts a paragraph in a tree of fifty rows and in the tooltip that quotes it.
 *
 * Smaller than `MAX_AUTO_TITLE`, deliberately. A game's title is read once, on a
 * row of its own; a turn label is read fifty times in a column two inches wide.
 */
export const TURN_LABEL_MAX = 90

/**
 * Cut a label to length without cutting a word in half.
 *
 * Same shape as `trimExtract` in lib/offerings/knowledge.ts and for the same
 * reason — a label that ends mid-word reads as a rendering bug rather than as a
 * label that was too long.
 */
function clip(text: string, max = TURN_LABEL_MAX): string {
  const flat = text.replace(/\s+/g, ' ').trim()
  if (flat.length <= max) return flat
  return `${flat.slice(0, max).replace(/\s+\S*$/, '')}…`
}

/**
 * What a turn is called in the tree.
 *
 * ── WHY IT IS NOT JUST THE TWO OFFERING TITLES ANY MORE ───────────────────
 *
 * It used to be `move_offering.title → reply_offering.title`, with the string
 * "an offering" standing in whenever the move had no record. That was fine for
 * eleven games and silently useless for the twelfth: a Common Thread set carries
 * its items in `set_offerings` and nothing in `move_offering`, a guess carries
 * prose, and an appeal carries prose — so EVERY row of a Common Thread game read
 * "an offering", and a panel whose stated job is to let a player "recognise a
 * turn and get back to it" could not distinguish a set of three paintings from
 * the ruling on a guess about them.
 *
 * ── THE VOCABULARY IS THE BOARD'S ─────────────────────────────────────────
 *
 * "said" and "argued" are the words `PuzzleBlock` already puts above those two
 * blocks, and "a set of 3" is its chip. Inventing a second vocabulary for the
 * same three things would make the tree and the log disagree about what happened,
 * which is worse than either wording on its own.
 *
 * ── HERE RATHER THAN IN THE COMPONENT ─────────────────────────────────────
 *
 * It was a private function in `BranchMap.tsx`, which is a .tsx component and
 * therefore outside the one test harness that covers this logic. The rule it
 * encodes is now five-way and has a length cap, which is exactly the kind of
 * thing that should be asserted rather than eyeballed.
 */
export function turnLabel(turn: CorrelationTurn): string {
  const items = setItems(turn)
  if (items.length > 0) {
    // The items ARE the identity of a set. The count leads so that a set is
    // distinguishable from an exchange at a glance even once `clip` has eaten the
    // tail, which on three record titles it usually will.
    return clip(`a set of ${items.length}: ${items.map(o => o.title).join(' · ')}`)
  }

  // Before the guess branch: an appeal leaves `guess` null, so the order does not
  // strictly matter — but it reads as the more specific case and `isGuessTurn`
  // being false here is a fact about the column rather than about the ordering.
  if (isAppealTurn(turn)) return clip(`argued: ${turn.appeal}`)
  if (isGuessTurn(turn)) return clip(`said: ${turn.guess}`)

  const move = turn.move_offering?.title
  const reply = turn.reply_offering?.title
  if (move && reply) return clip(`${move} → ${reply}`)
  if (move) return clip(move)
  /*
   * Nothing to name it after. Unreachable through either route today — an
   * exchange turn always carries a move and the three puzzle shapes are handled
   * above — and kept as a sentence about the row rather than a crash, because the
   * tree is also used to read games written by older deployments.
   */
  return 'a turn with nothing on it'
}

/**
 * What the medium column beside a turn says, or null for no chip at all.
 *
 * ── A SET HAS MEDIA, AND HAD NONE ─────────────────────────────────────────
 *
 * The column read `reply_offering?.medium ?? move_offering?.medium`, which a set
 * turn answers with neither — so a row showing three paintings showed no medium,
 * in the one game where what a set is MADE OF is a thing the player chose.
 *
 * ── "MIXED" IS THE INTERESTING ANSWER, NOT A FALLBACK ─────────────────────
 *
 * A set drawn from one medium gets that medium's name. A set drawn from several
 * gets "mixed", and that is the label worth having rather than a shrug: the
 * prompt's own cross-medium rule says a thread "better said by a painting and a
 * song and a passage together" is "where this game is most itself", so a row
 * marked mixed is a row marked interesting. Listing two or three plurals was the
 * alternative and does not fit — the column is nine pixels and uppercase.
 *
 * Null rather than a word for a guess or an argument. Those are prose and have no
 * medium, and inventing one would be the column claiming something about a turn
 * that has nothing of the kind on it.
 */
export function turnMedium(turn: CorrelationTurn): string | null {
  const items = setItems(turn)
  if (items.length > 0) {
    const distinct = [...new Set(items.map(o => o.medium))]
    if (distinct.length === 1) return getMedium(distinct[0])?.plural ?? distinct[0]
    return 'mixed'
  }

  /*
   * Reply before move, which is the order the row already used and is right for
   * the same reason the play button uses it: the reply is what the turn produced.
   */
  const medium = turn.reply_offering?.medium ?? turn.move_offering?.medium
  if (!medium) return null
  return getMedium(medium)?.plural ?? medium
}
