/**
 * Connection games — shared types.
 *
 * A connection game is one where a turn proposes a *connection* between two
 * things and makes that connection perceptible by offering a second thing. The
 * connection may be discovered or invented; what matters is that it is
 * explainable, and that the reply is real enough to be met.
 *
 * This generalises the music-only section that came before it. There the unit
 * was a track. Here it is an Offering, and the medium a player answers in is
 * itself a move: answering a frantic song with a stretch says "what I hear in
 * this is a need for release", and no single-medium game can say that.
 */

// ---------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------

export type MediumId =
  | 'music'
  | 'artwork'
  | 'passage'
  | 'gesture'
  | 'stretch'
  | 'exercise'
  | 'movement'
  | 'scene'
  // The knowledge media. Catalogued rather than composed, and the reason is the
  // most important thing about them: a theorem is a *proposition*, so its content
  // can be confidently wrong rather than merely bad, and performability — the
  // guard that makes a composed medium honest — catches vague mush, not fluent
  // error. See lib/offerings/knowledge.ts.
  | 'theorem'
  | 'phenomenon'
  | 'organism'
  | 'place'
  // The open medium, and the one entry here that is not a kind of thing. Every
  // id above names what the offering IS; this one says only that the player
  // named the kind themselves — recipes, buildings, chess games, knots — and no
  // catalogue here holds it. It is therefore the only medium with no resolver,
  // no share, no persona at home in it and no place in `MEDIUM_LIST`, which is
  // what keeps it out of every picker and every tuning slider. Common Thread
  // admits it as a set REQUEST and composes the items; see `OPEN_MEDIUM` in
  // lib/connection/media.ts for the whole of why it is shaped this way.
  | 'other'

/**
 * How an offering comes into being, and therefore what stops it being a lie.
 *
 *  - 'catalogue'  It resolves to a record in an external collection. A miss is
 *                 possible, and a miss is the guard: the interpreter names a
 *                 query, the server searches, and nothing is asserted to exist
 *                 that does not.
 *  - 'library'    It resolves against the reader's own books. Same guard, no
 *                 network — and the only medium that connects this section to
 *                 the rest of the product.
 *  - 'composed'   It is authored on the spot. There is nothing to search, so
 *                 "the search found it" cannot be the guard. Performability is:
 *                 a composed offering must carry ordered, concrete steps and a
 *                 framing, because vague mush is the composed-medium equivalent
 *                 of an invented track.
 *
 * The open medium `other` is composed and does NOT carry steps, which is the one
 * exception and not a loophole: steps are what make an *action* doable by a
 * second person, and a recipe or a building is not an action. Its guard is the
 * same guard in the shape its content allows — a title, a concrete body, a
 * framing — and it is `checkOpen` in lib/offerings/open.ts.
 */
export type OfferingOrigin = 'catalogue' | 'library' | 'composed'

/** How an offering can actually be perceived in the page. */
export type Perceptible =
  | { kind: 'audio'; url: string }
  | { kind: 'image'; url: string; alt: string }
  | { kind: 'text'; body: string }
  | { kind: 'none' }

/**
 * Whether a physical offering is being depicted or requested.
 *
 * This is not a preference. 'shown' describes or depicts an action; 'invited'
 * asks someone to perform it. The engine additionally guarantees that a reply
 * may always be made in any medium the game has enabled, so participation never
 * depends on matching anyone's mobility, equipment, space or skill — which is
 * also precisely what makes translation and embodiment possible at all.
 */
export type ActionIntent = 'shown' | 'invited'

export interface Offering {
  medium: MediumId
  /**
   * Stable identity within the medium. A catalogue id for catalogued media, a
   * deterministic `composed:<medium>:<slug>` for authored ones. Used for
   * playback, the chain, and the exclusion set that stops a reply repeating
   * something already in play.
   */
  id: string
  title: string
  /** Artist, author, choreographer, director. Null when composed. */
  attribution: string | null
  /**
   * Which part of it is in play — the whole canvas, ten seconds of a scene, one
   * gesture, the sensation of a stretch. Required, and never defaulted to "all
   * of it": without it two players answer different things without noticing.
   */
  framing: string
  /** Composed media only: the ordered instructions that make it performable. */
  steps?: string[]
  /** Composed physical media only. */
  intent?: ActionIntent
  perceptible: Perceptible
  sourceUrl: string | null
  origin: OfferingOrigin
  /** Per-medium extras: genre, year, date_display, book title, hold time… */
  meta: Record<string, string | number | null>
}

// ---------------------------------------------------------------------------
// Relations
// ---------------------------------------------------------------------------

export type RelationId =
  | 'association'
  | 'translation'
  | 'transformation'
  | 'counterpoint'
  | 'embodiment'
  | 'continuation'
  | 'reinterpretation'

export interface Relation {
  id: RelationId
  name: string
  /** What a reply of this kind does, in one line. */
  does: string
  /** A worked example, shown in the picker. */
  example: string
  /**
   * True when the relation is only meaningful across a change of medium.
   * Translation and embodiment are; association is not. The engine uses this to
   * reject a declared relation that the chosen medium cannot support.
   */
  requiresMediumChange: boolean
  /** Appended to the interpreter prompt when this relation is in play. */
  guidance: string
}

// ---------------------------------------------------------------------------
// Games
// ---------------------------------------------------------------------------

/**
 * Who reads the offering.
 *
 *  - 'player'    social. You judge the connection; the interpreter argues but
 *                does not rule.
 *  - 'narrator'  story. An in-fiction interpreter turns the offering into an
 *                event, and the event sticks.
 *  - 'verifier'  mechanical. A worker rules, and its ruling may be
 *                *inconclusive* — which is a first-class outcome and never
 *                scored against the player.
 *
 * The first two are interpretive, and the difference between them is who the
 * ruling binds. The third is a different kind altogether, and it does not belong
 * to any of the eleven connection games: no game in games.ts sets it, nothing in
 * app/api/connection/turn/route.ts branches on it, and the reply guarantee the turn
 * route makes would be a lie under it — when a learner is wrong the correct
 * response is "wrong, and here is the step that broke", not a salvaged offering
 * that keeps the chain alive.
 *
 * It is declared here rather than in lib/concepts because this is the enum, and a
 * second judge enum living somewhere else is how two subsystems end up disagreeing
 * about what a judge is. See lib/concepts/verify.ts for the engine that uses it.
 */
export type Judge = 'player' | 'narrator' | 'verifier'

/**
 * Whether a game plays the exchange, or inverts it.
 *
 *  - 'exchange'  your offering → a reading of it → a reply offering. Eleven of
 *                twelve, and the thing games.ts means when it says adding a game
 *                is a data edit.
 *  - 'puzzle'    the partner lays a set, the player answers in prose, a referee
 *                rules. Common Thread, and nothing else. See lib/connection/puzzles.ts.
 *
 * Absent means 'exchange', because that is what every game written before this
 * field existed is and because the default should be the shape the engine is
 * built around.
 *
 * Declared as a field rather than inferred from the id for the same reason
 * `openingGames()` is derived from `canSwitch` rather than listed: a thirteenth
 * game that also inverts the exchange should land in the right place by setting
 * one field, not by somebody remembering to add its id to a list somewhere. The
 * structural reader is `switchTier` in lib/connection/switching.ts, which refuses
 * a switch between two games of different shape in both directions — there is no
 * honest answer to what a set on the table becomes when you switch into Tag, and
 * none to where a set comes from when you switch out of it.
 */
export type TurnShape = 'exchange' | 'puzzle'

/**
 * How a guess at a set's thread was ruled. Common Thread only.
 *
 * Four-valued, and `other` is the one that is not in `ConnectionClaim.verdict`.
 * It means "not the thread the setter committed to, but what you named genuinely
 * runs through every item" — a second real thread through the same set, which a
 * three-valued verdict would file as a near miss. It is the best outcome the mode
 * produces and a `thin` would be a lie about it.
 *
 * Declared here rather than in lib/connection/puzzles.ts for the reason `Judge`
 * one block down gives for itself: this is the enum, `ConnectionTurn` below has
 * to name it, and a second copy living next to the engine that reads it is how
 * two halves of a subsystem end up disagreeing about what a verdict is.
 */
export type PuzzleVerdict = 'holds' | 'other' | 'thin' | 'no'

/** The six pieces every game has to answer for. */
export interface GamePieces {
  /** What can I offer? */
  playerMove: string
  /** How is that offering read? */
  interpreter: string
  /** What comes back? */
  responseRule: string
  /** What persists between turns? */
  worldState: string
  /** What makes an offering interesting? */
  constraint: string
  /** Why keep playing? */
  goal: string
}

/**
 * Whether the player claims their relation or receives it.
 *
 * This changes play more than a label does. 'required' makes your reading a
 * claim you can be judged on. 'never' makes it a reading you are given.
 */
export type RelationDeclaration = 'required' | 'optional' | 'never'

export interface ConnectionGame {
  id: string
  name: string
  tagline: string
  /** What an offering *is* in this game — a move, an argument, a clue, a key… */
  offeringIs: string
  /** Media in play. 'all' means every medium the build supports. */
  media: MediumId[] | 'all'
  /**
   * Media this game cannot be *played* without, as opposed to the ones it will
   * accept.
   *
   * The distinction `media` could not make, and the gap it left was real. Every
   * game is `media: 'all'`, so the registry said nothing about which media a game
   * is actually made of — and `startingTuning` therefore applied one default
   * weighting to all eleven. At 90/5/5 that default mutes nine of twelve media,
   * which for Embodiment mutes every medium it can compose an action in: the game
   * whose whole subject is "turn a reading into something a body does" started
   * unable to answer with a body.
   *
   * A medium listed here gets a floor in `startingTuning` and is never muted by a
   * default the player did not set. They may still mute it themselves — the panel
   * is theirs — but that is then a choice, and a visible one.
   *
   * Absent for most games, and absent means something precise: this game's
   * `replyRule` can be followed in any medium, so no medium is load-bearing. Do
   * not list a medium a game merely *suits*; the test is whether `replyRule`
   * becomes impossible without it.
   */
  coreMedia?: MediumId[]
  /** Relations a reply may use. 'all' means all seven. */
  relations: RelationId[] | 'all'
  judge: Judge
  /**
   * Whether this game plays the exchange or inverts it. Absent means 'exchange'.
   *
   * The one field in this interface that changes what the turn route does rather
   * than what it says: a 'puzzle' game is not played through
   * app/api/connection/turn at all, because the move it would make real is a set
   * and the answer it would read is prose. Its routes are
   * app/api/connection/puzzle (lay a set) and app/api/connection/guess (rule one).
   */
  turnShape?: TurnShape
  declaredRelation: RelationDeclaration
  /**
   * Can the interpreter's judgement actually reject a move?
   *
   * Most games read a move and carry on — the reading *is* the outcome. A game
   * that sets this is one where a move can simply fail: an illegal move does not
   * advance the world or the offering on the table, and the turn is still logged
   * so the miss stays legible.
   */
  enforcesConstraint?: boolean
  pieces: GamePieces
  persona: string
  /** How the reply must be chosen, in the interpreter's own terms. */
  replyRule: string
  worldKeys: { key: string; description: string }[]
  seedWorld: Record<string, unknown>
  openingPrompt: string
  accent: AccentId
}

export type AccentId =
  | 'indigo' | 'emerald' | 'amber' | 'rose'
  | 'sky' | 'violet' | 'teal' | 'orange'
  | 'fuchsia' | 'lime' | 'cyan' | 'stone'

// ---------------------------------------------------------------------------
// Sessions and turns
// ---------------------------------------------------------------------------

export interface WorldFact {
  text: string
  /** Turn index that established it — later turns can contradict it. */
  turn: number
}

/**
 * Who played the move a turn answers.
 *
 * 'partner' means the partner answered its own previous offering — the player
 * stood back for that turn. See lib/connection/continuation.ts.
 *
 * 'station' means neither of them did: the track was picked from catalogue
 * listening data and no interpreter was involved. Those rows carry no relation,
 * no claim and no reading, and everything a player is shown about them is
 * derived from this field rather than stored as prose — see
 * lib/connection/station.ts and migration 79.
 */
export type MoveBy = 'player' | 'partner' | 'station'

/**
 * What the player has asked of their partner, adjustable mid-game.
 *
 * Kept structurally identical to the registry's `Tuning` (lib/connection/tuning.ts)
 * and declared here rather than imported so the session shape stays readable in one
 * file. Canonical form stores only what differs from the default, so `{}` means
 * neutral.
 */
export interface SessionTuning {
  /**
   * How much of the partner's answering each medium gets, 0–100. Absent means
   * the default, and the proportions are enforced rather than requested — see
   * `owedMedia` in lib/connection/tuning.ts.
   */
  shares?: Partial<Record<MediumId, number>>
  /**
   * The retired four-stop scale (0 never · 1 rarely · 2 freely · 3 mostly).
   *
   * Still present on every row written before 2026-10-04 and still read, but only
   * when `shares` is absent: a stored `2` means "freely" on this scale and
   * "all but muted" on the new one, so the key is what decides which scale a
   * value is on. Nothing writes it any more.
   */
  weights?: Partial<Record<MediumId, number>>
  /** 0–4 per axis. Absent means the axis is resting and says nothing. */
  axes?: Record<string, number>
  /**
   * How many turns the partner takes by itself after one of yours. 0 is off.
   *
   * Stored here because it is something the player asks of their partner and
   * changes mid-game, which is this column's whole job. It is *not* part of the
   * weighting: it governs who takes the next turn rather than what the partner
   * reaches for, and it is deliberately never shown to the interpreter. See
   * lib/connection/continuation.ts.
   */
  continuation?: number
  /**
   * Whether the partner keeps taking turns without being asked again.
   *
   * The open-ended form of the field above, stored beside it for the same reason and
   * kept from the interpreter for the same reason. It lifts the server-side cap on
   * consecutive self-replies, which makes it the one tuning field that changes what
   * the engine will refuse — see lib/connection/continuation.ts.
   */
  radio?: boolean
}

export interface ConnectionSession {
  id: string
  user_id: string
  /** Column is still named `mode` in the database. */
  mode: string
  title: string
  /** Snapshot of the rules at creation, so editing the registry cannot change
   *  how an in-progress game is read. */
  rules: {
    offeringIs: string
    judge: Judge
    pieces: GamePieces
    replyRule: string
    declaredRelation: RelationDeclaration
  }
  media: MediumId[]
  relations: RelationId[]
  /**
   * The world at the end of the branch most recently played.
   *
   * Authoritative only while a game is a line. Once it branches, the world is a
   * property of a path and is folded from the turns' own deltas — see
   * `worldFor()` in lib/connection/graph.ts. This column stays as the display
   * value and as the complete record for every session played before branching
   * existed.
   */
  world_state: Record<string, any>
  /** What the player has asked of their partner. `{}` is neutral. */
  tuning: SessionTuning
  status: 'active' | 'finished'
  turn_count: number
  created_at: string
  updated_at: string
  /**
   * Set when the game is in the trash: hidden from every list, intact, and
   * restorable. Null — or absent, on a row selected before migration 54 ran —
   * means live. Same column and same meaning as `books.deleted_at`.
   */
  deleted_at?: string | null
  /**
   * How many turns this game is played to. Null is open-ended.
   *
   * Counted against `turn_count`, which is the whole session and not the branch —
   * so going back and taking a different line spends the allowance rather than
   * getting a fresh one. That is deliberate: it is what makes a branch cost
   * something, and a limit nobody could overspend would not be a limit.
   */
  turn_limit?: number | null
  /** What the chain turned out to be about, written once when it closes. */
  closing_reading?: string | null
  /** Opaque token for read-only public access. Null means private. */
  share_token?: string | null
}

/**
 * A rhyme the *player* claims between two turns.
 *
 * The other half of `listen_turns.link_turn_id`. That column holds the same kind
 * of edge, volunteered by the interpreter and rendered as a footnote; this is the
 * player asserting one and being ruled on. See migration 78 for why it is a row
 * of its own rather than a column on either turn.
 */
export interface ConnectionClaim {
  id: string
  session_id: string
  user_id: string
  /** The turn the claim was made from. */
  from_turn_id: string
  /** The earlier turn it is said to rhyme with. */
  to_turn_id: string
  /** The player's own words for what the two share. */
  note: string
  /**
   * How it was ruled.
   *
   * Three-valued, and not a boolean. "Thin, but real" is the most interesting
   * ruling this engine produces — the section is built on connections that are
   * explainable rather than exact — and a boolean would file it as a failure.
   * Null means the ruling itself failed, which is not the same as 'no'.
   */
  verdict: 'holds' | 'thin' | 'no' | null
  /** The interpreter's sentence on the claim. The part the player is owed. */
  ruling: string | null
  created_at: string
}

export interface ConnectionTurn {
  id: string
  session_id: string
  user_id: string
  /** Creation order within the session. Still a counter, not a position: once a
   *  game branches, turn 7 may answer turn 3. */
  turn_index: number
  /**
   * The turn this one answers, or null for a thread with nothing behind it.
   *
   * The structural edge. It decides what was on the table, which turns the
   * interpreter was shown, which relations counted as spent, and which world the
   * exchange happened in. Several turns may name the same parent — that is what a
   * branch is.
   */
  parent_turn_id: string | null
  /**
   * Who authored the move this turn answers.
   *
   * 'partner' is a self-reply: the move is the partner's own previous answer, and
   * the player took no turn. Stored rather than derived because nothing else in the
   * row distinguishes the two, and the distinction is load-bearing in both
   * directions — the engine caps consecutive self-replies from it, and the board
   * must never label a partner-authored move "you offered". Null on every row
   * written before migration 59, which means 'player'.
   */
  move_by: MoveBy | null
  /**
   * The record the move was made with, or null when the move was not a record.
   *
   * Nullable since Common Thread, and nullable in Postgres since long before
   * that — the column has accepted null since migration 52 and the type was the
   * only thing claiming otherwise. Two kinds of turn carry none:
   *
   *  - a **set-laying** turn, whose move is `set_offerings` — a set of two to
   *    four, which is not one offering and must not be made to look like one by
   *    putting its first item here;
   *  - a **guess** turn, whose move is `guess` — prose, which no record
   *    expresses.
   *
   * Widening this rather than giving the puzzle turns a shape of their own is
   * deliberate: they are turns, they sit on the branch, they travel in a share
   * link, and every reader of this table should be made to say what it does with
   * a turn whose move was not a record rather than crashing on the one case the
   * type told it could not happen. `offeringOnTable` in lib/connection/graph.ts
   * already handled it correctly — which is the evidence the nullability was real
   * and merely undeclared.
   */
  move_offering: Offering | null
  reply_offering: Offering | null
  reply_query: string | null
  /** The relation the reply actually used, as ruled. */
  relation: RelationId | null
  /** What the player claimed, when they declared it. Kept alongside the ruling
   *  so a disagreement between the two is visible rather than silently lost. */
  claimed_relation: RelationId | null
  reading: string | null
  narration: string | null
  /**
   * What survived the change of representation, and what did not. The whole
   * point of a cross-medium game: rhythm becoming repetition in an image,
   * dissonance becoming conflict in a scene. The connection is rarely exact, so
   * naming what crossed and what was dropped is part of play.
   */
  carried: string | null
  lost: string | null
  facts: string[]
  /**
   * The interpreter's own merge into the world, kept per turn.
   *
   * Recorded because a branched game has no single world: the world at any point
   * is the fold of the deltas along the path that reached it. Null on turns written
   * before the graph existed.
   */
  world_delta: Record<string, any> | null
  /**
   * An earlier turn this exchange rhymes with, if the interpreter noticed one.
   *
   * Not structural — it changes nothing about what was answered. It exists because
   * the observation it carries is the one a chain could not make: that turn 9 is
   * doing again, in another medium, what turn 2 did, possibly on a branch nobody
   * has visited since.
   */
  link_turn_id: string | null
  /** Why those two turns rhyme, in the interpreter's words. */
  link_note: string | null
  /** The weighting in force when this turn was played, so the log stays legible
   *  after the player changes it. Null on turns played before tuning existed. */
  tuning: SessionTuning | null
  /**
   * The game this turn was played under, which is not necessarily the session's.
   *
   * Exactly the same arrangement as `tuning` one line up, for exactly the same
   * reason: the game as of this turn is a property of the turn, because a player
   * may switch games mid-session and the record of what they actually played
   * must survive it. Null means the session's own `mode` — true of every row
   * written before migration 76 and of nothing written after.
   *
   * Resolved only through lib/connection/switching.ts, which also owns what a
   * change in this column means: a replay boundary for the world, and the point
   * at which spent relations lapse.
   */
  mode: string | null
  /** False only in games that enforce their constraint, when the move was
   *  ruled not to connect. The row is still written. */
  legal: boolean
  /**
   * The player's guess at what this move would draw back, verbatim.
   *
   * Stored rather than consumed. It used to go into the prompt and vanish, which
   * left the ruling beside it uncheckable — and the ruling is what the whole
   * Prediction world is built from. Null on turns where nobody guessed, and on
   * every row written before migration 77.
   */
  prediction: string | null
  /**
   * Whether that guess was right. Null means there was none.
   *
   * The engine folds `record` in the world from this column rather than asking
   * the interpreter to keep a tally, which is the same move `relations.ts`
   * describes making when `threadsUsed` became a real `relation` column.
   */
  prediction_called: boolean | null
  /**
   * Common Thread only: the set laid for the player to find the thread through.
   *
   * Two to four offerings, ordered, and non-null is exactly what makes this a
   * set-laying turn — `isSetTurn` in lib/connection/puzzles.ts is the one place
   * that question is answered, and it reads this column rather than the session's
   * mode. Mode is a property of a turn in this engine, so asking the session
   * would be wrong on any chain that ever held a turn of something else.
   *
   * What the set was laid *for* is deliberately not here. See migration 85: the
   * client reads this table directly with `select('*')` under RLS, so a committed
   * answer stored on the row would be in the browser before the player guessed.
   * It lives in `listen_puzzle_keys`, which has no grant to `authenticated` at
   * all.
   */
  set_offerings?: Offering[] | null
  /**
   * Common Thread only: the player's guess at the thread, verbatim.
   *
   * Stored rather than consumed, for the reason `prediction` above is: the ruling
   * beside it is uncheckable without the words it was ruling on.
   */
  guess?: string | null
  guess_verdict?: PuzzleVerdict | null
  /**
   * Common Thread only: what the set turned out to have been laid for.
   *
   * Written onto the guess turn at the moment it is ruled, which is the moment
   * the answer stops being a secret. Null while a set is open and null forever on
   * a set nobody answered.
   */
  revealed_commonality?: string | null
  /**
   * Common Thread only: the player's argument against the ruling on the parent
   * turn, verbatim.
   *
   * Non-null is what identifies an appeal turn — `isAppealTurn` in
   * ./puzzles.ts is the one place that question is answered, the same way
   * `set_offerings` answers "is this a set" and `guess` answers "is this a
   * guess". An appeal carries its own `guess_verdict`, which is a RE-RULING of
   * the parent's guess and may be worse than the verdict it replaces.
   *
   * `guess` stays null here and so does `revealed_commonality`. The guess being
   * argued about has not moved — it is on the parent row — and the thread was
   * revealed there too, so writing either again would make one exchange look
   * like two to everything that folds the path. See migration 86.
   */
  appeal?: string | null
  created_at: string
}

// ---------------------------------------------------------------------------
// What the interpreter returns
// ---------------------------------------------------------------------------

/**
 * The reply, before it is real.
 *
 * A catalogued medium gets a `query` to search; a composed medium gets an
 * authored offering. Either way the server is what turns a plan into an
 * Offering, and either way the plan can fail to become one.
 */
export interface ReplyPlan {
  medium: MediumId
  /** Catalogued / library media: what to search for. */
  query?: string
  /** Composed media: the authored offering. */
  composed?: {
    title: string
    steps: string[]
    intent: ActionIntent
  }
  /**
   * The open medium only: the authored thing, with no steps.
   *
   * Its own key rather than a loosening of `composed`, because the two have
   * different guards and a shared key would have to satisfy the looser one.
   * `composed.steps` is what makes an action doable by a second person and is
   * required; `open.body` is what makes a named thing a particular one and is
   * required. A single optional-steps shape would let a gesture through with no
   * steps, which is the exact failure performability exists to catch.
   */
  open?: {
    title: string
    body: string
  }
  /** Which part of the reply is in play. Required either way. */
  framing: string
}

export interface Interpretation {
  /** How the move was read — the argument, not the story. */
  reading: string
  /** What the exchange did to the world. */
  narration: string
  reply: ReplyPlan | null
  /** Set when a reply was proposed but could not be used. Recorded on the turn
   *  so a dropped reply is never indistinguishable from one that found nothing. */
  replyRejection?: unknown
  /**
   * Self-reply turns only: which part of its own offering the partner is now
   * answering. Empty when it is answering the whole of it.
   *
   * This is what stops a self-reply being a restatement. Re-framing your own
   * offering — answering the stopping rather than the reach — is a move in the same
   * sense choosing a framing was in the first place, and `framing` was never
   * defaulted to "all of it" for exactly this reason.
   */
  reframing: string
  /** Why that reply answers this move. */
  replyReason: string
  /** The relation the reply uses. */
  relation: RelationId | null
  /**
   * An earlier turn this exchange rhymes with, volunteered by the interpreter and
   * validated against the turns it was actually shown. Null when it named none, or
   * named one that does not exist — a callback to an invented turn is the same class
   * of error as a reply to an invented record.
   */
  link: { turnIndex: number; note: string } | null
  carried: string
  lost: string
  facts: string[]
  /** Shallow merge into world_state. Never a wholesale rewrite. */
  worldDelta: Record<string, any>
  /** Games with `enforcesConstraint` only. Authoritative — nothing recomputes it. */
  verdict?: 'legal' | 'illegal'
  /**
   * Whether the player's prediction landed. Null when none was made.
   *
   * Asked for only when a prediction was supplied, and ruled once — on the first
   * pass, like `verdict`. A retry answers the move again; it does not re-judge
   * what the player guessed, and re-asking would let a second completion
   * overturn a ruling on a guess it was reading for the first time.
   *
   * This is the field that takes the hit rate out of the interpreter's hands.
   * `record` in the world is folded from it by the engine, the way
   * `mediaVisited` is — see migration 77 for why that mattered.
   */
  called?: boolean | null
}

export interface TurnResponse {
  turn: ConnectionTurn
  session: ConnectionSession
  replyReason?: string
  /** Set when the reply plan could not be made real. */
  missed?: boolean
}
