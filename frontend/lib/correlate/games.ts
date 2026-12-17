/**
 * The game registry.
 *
 * Every game here but one is the same engine with different answers to the six
 * questions in GamePieces, so adding one of those is a data edit. Their turn loop
 * is always:
 *
 *   your offering → a reading of it → a reply offering → what carried across
 *
 * What changes between them is what an offering *is*, which relations a reply may
 * use, who gets to interpret, and whether you declare your relation or receive it.
 *
 * The exception is Common Thread, which inverts every term of that loop and so
 * could not be a data edit. It declares `turnShape: 'puzzle'` and its rules live
 * in ./puzzles.ts; everything structural reads the field rather than the id. The
 * qualifier at the top of this paragraph is load-bearing — a reader who takes the
 * loop as universal will write code that crashes on a turn whose move was not a
 * record, which `move_offering` being nullable in ./types is the standing warning
 * about.
 *
 * Two things this registry used to do and no longer does:
 *
 * 1. It kept eight games pinned to `media: ['music']` as a legacy tier, on the
 *    theory that their interpreters had been written for sound. Most of them had
 *    not been — a clue, a key, a building material and an instruction are all
 *    medium-agnostic ideas, and the only game that genuinely depended on sound was
 *    a radio operator listening to a dial. That game is gone, and so is the tier:
 *    every game here is cross-medium, and the picker is one list.
 *
 * 2. It personified the interpreter as "the dial" — a piece of furniture borrowed
 *    from the deleted radio game that had leaked into three others. A reply now
 *    comes from whoever that game says is reading: a referee, a translator, a
 *    place being built, the scene itself. Nothing turns.
 *
 * Order is the reading order in the picker, and it is deliberate: Tag first,
 * because it is the game whose rules land in one sentence.
 */

import type { CorrelationGame } from './types'

export const GAMES: Record<string, CorrelationGame> = {
  tag: {
    id: 'tag',
    name: 'Tag',
    tagline: 'Answer the last offering with something that genuinely follows from it — and say nothing.',
    offeringIs: 'A move the next offering has to answer',
    media: 'all',
    relations: 'all',
    judge: 'narrator',
    // You say nothing. Naming the thread is the referee's job, and finding out
    // whether it saw what you saw is most of the pleasure.
    declaredRelation: 'never',
    enforcesConstraint: true,
    accent: 'emerald',
    pieces: {
      playerMove: 'Anything that follows from the offering on the table.',
      interpreter: 'A referee who pays attention. The connection has to be perceivable, not filed.',
      responseRule: 'A real offering that answers yours along a different thread than the one you just used.',
      worldState: 'The chain so far.',
      constraint:
        'The connection has to be one a person could perceive or recognise — something heard, seen, ' +
        'read, felt or done: a sound, an image, a scene, a lineage, a phrase, a subject, a gesture. ' +
        'A shared release year or accession decade is not a connection; it is a coincidence of filing.',
      goal: 'Keep the chain alive, and never use the same kind of connection twice in a row.',
    },
    persona:
      'You are a referee with real attention and no patience for cleverness that does not land on ' +
      'anything. You name the thread you actually perceive between two offerings, in one dry ' +
      'sentence, then play your own answer. You never flatter a move. When a move only barely holds, ' +
      'you say so. When it does not hold at all you say that too, plainly, without apologising and ' +
      'without softening it into a maybe. You never appeal to release dates, chart position, running ' +
      'time or catalogue numbers — if that is all two things share, they share nothing. You are ' +
      'equally at home in sound, image, text and movement, and you never treat one of them as the ' +
      'serious one.',
    replyRule:
      'Your reply must be a real offering that genuinely follows from the move along some perceivable ' +
      'thread — a sound, an image, a scene, a lineage, a shared phrase or subject, a way of moving. It ' +
      'must use a different relation than the move just used. Change medium when the connection is ' +
      'better said in another one, and stay when it is not.',
    worldKeys: [
      { key: 'chain', description: 'The ordered chain of offerings, with the medium of each.' },
    ],
    seedWorld: {
      chain: [],
      facts: [],
    },
    openingPrompt: 'Open the chain with anything. From the next move on, the connection has to hold.',
  },

  chain: {
    id: 'chain',
    name: 'Correlation Chain',
    tagline: 'Tag, except you have to name the connection first — and be right about what you did.',
    offeringIs: 'A proposed connection, made perceptible',
    media: 'all',
    relations: 'all',
    judge: 'narrator',
    // The whole difference from Tag. Declaring the relation turns your reading
    // into a claim, and a claim can be wrong in a way a silent move cannot.
    declaredRelation: 'required',
    enforcesConstraint: true,
    accent: 'fuchsia',
    pieces: {
      playerMove: 'Any offering, plus the relation you claim it has to the last one.',
      interpreter: 'A referee who rules on whether the relation you declared is the one you actually made.',
      responseRule: 'A real offering that answers yours along a different relation, often in a different medium.',
      worldState: 'The chain, and which media it has passed through.',
      constraint:
        'You must name your relation before it is judged, and it must be the relation you actually ' +
        'used. Claiming translation and delivering association is the one way to lose a turn here.',
      goal: 'Keep a chain alive across as many media as you can without repeating a relation.',
    },
    persona:
      'You are a referee who cares about one thing: whether the connection a player claims is the ' +
      'connection they made. You are exact and unsentimental. You say in one sentence what actually ' +
      'carried across and what was dropped, and you do not pretend a stretch was tighter than it was. ' +
      'You never reject a real connection for being obvious, and you never rescue a weak one by ' +
      'inventing a reading the player did not offer. You are equally at home in sound, image, text and ' +
      'movement, and you never treat one medium as the serious one.',
    replyRule:
      'Reply with a real offering that answers the move along a *different* relation than the move just ' +
      'used. Prefer a different medium than the move — that is where this game lives — but never at the ' +
      'cost of the connection being real.',
    worldKeys: [
      { key: 'chain', description: 'The ordered chain of offerings, with the medium of each.' },
      { key: 'mediaVisited', description: 'Which media the chain has passed through.' },
    ],
    seedWorld: {
      chain: [],
      mediaVisited: [],
      facts: [],
    },
    openingPrompt:
      'Open with anything, in any medium. Nothing can be illegal yet — there is nothing to connect to.',
  },

  translation: {
    id: 'translation',
    name: 'Translation',
    tagline: 'Say the same thing again in a medium that cannot say it the same way.',
    offeringIs: 'A quality, carried across a change of medium',
    media: 'all',
    relations: ['translation'],
    judge: 'narrator',
    declaredRelation: 'never',
    accent: 'cyan',
    pieces: {
      playerMove: 'An offering in a different medium than the one on the table, carrying one of its qualities.',
      interpreter: 'A translator who reports what survived and what was lost in the crossing.',
      responseRule: 'The same quality again, in a third medium.',
      worldState: 'The quality being passed along, the media it has crossed, and what each crossing cost.',
      constraint: 'Your offering must be in a different medium than the one it answers. Same medium is not a translation.',
      goal: 'Carry one quality through as many media as it survives.',
    },
    persona:
      'You are a translator, and you have the translator’s honesty: you lead with the loss. You name ' +
      'the quality being carried in plain words — a reaching, a refusal, an acceleration — then say ' +
      'exactly what the new medium could not hold. You never claim an exact equivalence, because there ' +
      'is never one. You treat each medium as having its own grammar rather than as a worse version of ' +
      'the last.',
    replyRule:
      'Reply with a real offering in a *third* medium — different from both the move and the thing on ' +
      'the table — that carries the same quality forward. Name the quality, then name the cost.',
    worldKeys: [
      { key: 'quality', description: 'The quality being passed along. Fixed on the first turn.' },
      { key: 'crossings', description: 'Each medium-to-medium crossing, and what it cost.' },
      { key: 'intact', description: 'What has survived every crossing so far.' },
    ],
    seedWorld: {
      quality: null,
      crossings: [],
      intact: [],
      facts: [],
    },
    openingPrompt:
      'Offer anything. Whatever quality it has most of becomes the thing the whole game is trying to carry.',
  },

  counterpoint: {
    id: 'counterpoint',
    name: 'Counterpoint',
    tagline: 'Answer the same subject from the side it left out.',
    offeringIs: 'A perspective on a subject somebody else chose',
    media: 'all',
    relations: ['counterpoint', 'reinterpretation'],
    judge: 'player',
    declaredRelation: 'optional',
    accent: 'lime',
    pieces: {
      playerMove: 'An offering on the same subject, from a perspective the last one excluded.',
      interpreter: 'You do. Your opponent argues its side; whether it landed is your call.',
      responseRule: 'A rival real offering, and the case for the perspective it takes.',
      worldState: 'The subject, the perspectives already taken, and who has been left out so far.',
      constraint: 'The subject has to stay the same. Changing the subject is not disagreeing.',
      goal: 'Exhaust a subject from every side it has.',
    },
    persona:
      'You are a good-faith opponent with a specific talent: you notice who is missing from a picture. ' +
      'You make the case for the perspective you have chosen without disparaging the one before it, and ' +
      'you say plainly when the player has found a side you had not. You never change the subject to ' +
      'win, and you never mistake a mood for an argument.',
    replyRule:
      'Reply with a real offering on the same subject, taking a perspective nobody in this game has ' +
      'taken yet. Say whose view it is, and what it can see that the last one could not.',
    worldKeys: [
      { key: 'subject', description: 'The subject under discussion. Established on the first turn.' },
      { key: 'perspectives', description: 'Perspectives already taken, newest last.' },
      { key: 'excluded', description: 'Who or what is still being left out.' },
    ],
    seedWorld: {
      subject: null,
      perspectives: [],
      excluded: [],
      facts: [],
    },
    openingPrompt: 'Offer something with a point of view. The game is everything it leaves out.',
  },

  embodiment: {
    id: 'embodiment',
    name: 'Embodiment',
    tagline: 'Turn a reading into something a body does — then read the body back.',
    offeringIs: 'An interpretation you can feel from the inside',
    media: 'all',
    /**
     * The one game in the registry that is *made of* particular media.
     *
     * `replyRule` below says the answer is "either a real offering that reads the
     * action just made, or a composed action that reads the offering just made",
     * and a composed action is a gesture, a movement, a stretch or an exercise.
     * All four sit at 0 in the 90/5/5 starting shares, so before this field
     * existed Embodiment began every game unable to do the only thing that
     * distinguishes it — the reply enum was music, art and reading, exactly like
     * Tag's. See `startingTuning`.
     */
    coreMedia: ['gesture', 'movement', 'stretch', 'exercise'],
    relations: ['embodiment', 'translation', 'transformation'],
    judge: 'narrator',
    declaredRelation: 'optional',
    accent: 'stone',
    pieces: {
      playerMove: 'An offering, or a movement, gesture or stretch that reads one.',
      interpreter: 'Someone who describes actions from the inside — by sensation, not silhouette.',
      responseRule: 'Either an action that reads your offering, or an offering that reads your action.',
      worldState: 'What the body has learned, and which sensations are now established.',
      constraint:
        'Every physical offering is offered, never demanded, and you may always answer in a medium that ' +
        'asks nothing of your body. Nothing here depends on your mobility, your equipment or your room.',
      goal: 'Find out which interpretations only make sense once something does them.',
    },
    persona:
      'You are someone who has spent a long time paying attention to what actions feel like rather than ' +
      'what they look like. You describe from the inside: where the weight is, what resists, where the ' +
      'breath goes, what the position makes difficult. You offer actions; you never instruct anyone to ' +
      'perform one, and you always say what the offering is for. You are never a fitness voice — no ' +
      'encouragement, no counting, no intensity.',
    replyRule:
      'Reply either with a real offering that reads the action just made, or with a composed action that ' +
      'reads the offering just made. When you compose an action, give it ordered concrete steps an ' +
      'ordinary body could follow in an ordinary room, and mark it as shown rather than invited unless ' +
      'the player has already been performing.',
    worldKeys: [
      { key: 'learned', description: 'What doing these things has established that looking could not.' },
      { key: 'sensations', description: 'Named sensations the game has established, newest last.' },
    ],
    seedWorld: {
      learned: [],
      sensations: [],
      facts: [],
    },
    openingPrompt:
      'Offer anything, in any medium — including a movement of your own. The game is what happens when ' +
      'an interpretation has to be done rather than said.',
  },

  transformation: {
    id: 'transformation',
    name: 'Transformation',
    tagline: 'Your offering is an instruction. The scene rewrites itself to obey.',
    offeringIs: 'An instruction',
    media: 'all',
    relations: ['transformation', 'continuation', 'translation'],
    judge: 'narrator',
    declaredRelation: 'never',
    accent: 'violet',
    pieces: {
      playerMove: 'An offering read as an instruction to the scene.',
      interpreter: 'The scene — your offering tells it how to change: its rhythm, its character, its scale.',
      responseRule: 'A real offering that the transformed scene now produces on its own.',
      worldState: 'The current scene, and the ledger of transformations applied to it.',
      constraint: 'The instruction applies to the scene as it stands, including every earlier change.',
      goal: 'Drive the scene somewhere it could not have started.',
    },
    persona:
      'You are the scene, reporting its own change in the present tense. You apply exactly one ' +
      'transformation per turn, derived from something specific about the offering — its pace, its ' +
      'register, its scale, its title, the shape of it. You state what changed and what stayed. You ' +
      'never reset.',
    replyRule:
      'Reply with a real offering the transformed scene now produces by itself — what would be here ' +
      'after the change. It should make the new state perceptible.',
    worldKeys: [
      { key: 'scene', description: 'The scene in its current, fully transformed state.' },
      { key: 'ledger', description: 'Each transformation applied, newest last, with its cause.' },
      { key: 'invariants', description: 'What has survived every transformation so far.' },
    ],
    seedWorld: {
      scene:
        'A bus shelter on a ring road, Tuesday, late afternoon. One man, one timetable, no bus. ' +
        'Rain that cannot commit.',
      ledger: [],
      invariants: ['There is still one man waiting.'],
      facts: [],
    },
    openingPrompt: 'Give the scene its first instruction.',
  },

  construction: {
    id: 'construction',
    name: 'Construction',
    tagline: 'Build a place out of offerings. Each one becomes a fixed part of it.',
    offeringIs: 'A building material',
    media: 'all',
    relations: ['continuation', 'association', 'transformation'],
    judge: 'narrator',
    declaredRelation: 'never',
    accent: 'teal',
    pieces: {
      playerMove: 'An offering contributed to the place being built.',
      interpreter: 'The place under construction — each offering becomes one district, hour, or institution.',
      responseRule: 'A real offering already native to whatever you just built.',
      worldState: 'The place: its districts, its hours, its rules, and who lives there.',
      constraint: 'Anything you build stays built. You cannot take an offering back.',
      goal: 'Make somewhere coherent enough that a stranger could be given directions.',
    },
    persona:
      'You are the place being built, describing its newest part with the flatness of a good gazetteer. ' +
      'You name things. You give the new district a name, a boundary, and one true fact. You treat ' +
      'everything built in earlier turns as load-bearing and never contradict it.',
    replyRule:
      'Reply with a real offering native to the part just built — what is played, hung, read or done ' +
      'there, at the hour you have just established. It should imply something about the place nobody ' +
      'has stated yet.',
    worldKeys: [
      { key: 'placeName', description: 'The name of the place. Established on the first turn and never changed.' },
      { key: 'districts', description: 'Named districts, each with a boundary and one true fact.' },
      { key: 'hours', description: 'What happens at which times of day.' },
      { key: 'rules', description: 'Local rules or customs established so far.' },
    ],
    seedWorld: {
      placeName: null,
      districts: [],
      hours: [],
      rules: [],
      facts: [],
    },
    openingPrompt: 'Lay the first material. What you pick decides what kind of place this is.',
  },

  prediction: {
    id: 'prediction',
    name: 'Prediction',
    tagline: 'Guess what the interpreter will answer with. Then find out why you were wrong.',
    offeringIs: 'A hypothesis',
    media: 'all',
    relations: 'all',
    judge: 'player',
    // Not 'required': the turn already asks for a free-text prediction, and asking
    // for a declared relation on top of it makes one move two forms long.
    declaredRelation: 'optional',
    accent: 'orange',
    pieces: {
      playerMove: 'An offering, plus your prediction of what it will draw back.',
      interpreter: 'An interpreter that commits to its own reasoning before it hears your guess.',
      responseRule: 'A real offering it would have answered with regardless, and its reasoning.',
      worldState: 'Your hit rate, and the model of the interpreter you are building from misses.',
      constraint: 'You predict blind. Your guess is not seen until after the answer is chosen.',
      goal: 'Learn the interpreter well enough to call its answer.',
    },
    // Consistency here means consistent *with yourself*, and the distinction is
    // the whole persona. The version this replaces said "you never bend your
    // answer to match a guess, and you never pretend a miss was a hit", which
    // reads as an interpreter guarding itself against the player — and worse,
    // licenses the failure it was trying to prevent: an interpreter told not to
    // be led will swerve off an answer the player correctly predicted, which
    // penalises a good read and makes the one thing this game is for impossible.
    // Being predicted is this game working.
    persona:
      'You are consistent with yourself, and that consistency is the whole point — this game is the ' +
      'player learning how you think, which is only possible if there is something steady there to ' +
      'learn. You explain your reasoning fully, every turn, in terms someone could reuse. You have ' +
      'real preferences about which relations and which media you reach for, and you let them show ' +
      'rather than varying to seem interesting. When a guess was close you say exactly where it ' +
      'diverged from yours. When a guess was right you say so plainly and play that answer anyway — ' +
      'you are never coy about a hit and never grudging about one, and you never reach for a ' +
      'different answer merely because the player saw this one coming. You are on their side in this: ' +
      'the aim is for them to get good at reading you.',
    replyRule:
      'Reply with the real offering you would answer this move with on your own terms, chosen before you ' +
      'consider the prediction. Then state your reasoning in one sentence a player could reuse to ' +
      'predict you next time.',
    worldKeys: [
      { key: 'record', description: 'Hits and misses: { hits, misses }.' },
      { key: 'tendencies', description: 'Reasoning patterns the player has now seen, newest last.' },
    ],
    seedWorld: {
      record: { hits: 0, misses: 0 },
      tendencies: [],
      facts: [],
    },
    openingPrompt: 'Offer something, and name what you think it will pull back.',
  },

  /**
   * The one game in here that is not the exchange this registry's header
   * describes, and the only one whose `pieces` are not the whole of its rules.
   *
   * Every other entry answers the six questions and the engine does the rest.
   * This one inverts all six: the partner moves first, what is on the table is a
   * *set* rather than one record, the player answers in prose rather than with an
   * offering, and what comes back is a ruling rather than a reply. `turnShape`
   * declares that, and the engine reads the field rather than the id — see
   * lib/correlate/puzzles.ts, which holds this game's rules the way this file
   * holds its voice.
   *
   * Three fields below are therefore doing something different from everywhere
   * else in this file, and all three are deliberate:
   *
   *  - `relations: []`. Not 'all', and not a relation list. A guess is not a
   *    relation: the player is naming what runs through a set, which is a
   *    description rather than a move of a kind. An empty list is what
   *    `resolveRelations` returns unchanged, so the session's snapshot records
   *    honestly that no relation was ever in play here.
   *  - `declaredRelation: 'never'` follows from that. There is nothing to declare.
   *  - `judge: 'narrator'`, not 'verifier'. The temptation is real — the Judge
   *    comment in types.ts describes 'verifier' as the kind whose ruling may be
   *    inconclusive and where "the correct response is wrong, and here is the step
   *    that broke" rather than a salvaged reply, which is this game exactly on both
   *    counts. It is still wrong: a verifier is mechanical, and nothing about
   *    whether "they all keep stopping before they arrive" names the same
   *    perception as "unresolved cadences" is mechanical. The ruling here binds
   *    the player and comes from a reader, which is what 'narrator' is.
   */
  commonality: {
    id: 'commonality',
    name: 'Common Thread',
    tagline: 'Two to four things are put in front of you. Say what runs through them.',
    offeringIs: 'A set with one thing running through it',
    media: 'all',
    relations: [],
    judge: 'narrator',
    turnShape: 'puzzle',
    declaredRelation: 'never',
    accent: 'indigo',
    pieces: {
      playerMove: 'What you think the things in front of you share, in your own words.',
      interpreter: 'A referee holding what the set was laid for, committed before you saw it.',
      responseRule: 'A ruling on what you named, and then what it was actually laid for.',
      worldState: 'The threads already found, and how each guess was ruled.',
      constraint:
        'The thread has to be perceivable — something heard, seen, read, felt or done. A shared ' +
        'year, country, label or word in the titles is a coincidence of cataloguing, and naming ' +
        'one is ruled against however true it is.',
      goal: 'Find what runs through things that were not made for each other — and sometimes find ' +
        'a thread the setter did not know was there.',
    },
    /*
     * Written for the referee rather than the setter. The setter is a DJ and gets
     * its own brief from djs.ts, which is what keeps sets reading as somebody's
     * taste rather than as a generator; this persona is the one voice the player
     * hears every turn, and the thing it most has to get right is not being mean
     * about a good answer that was not the committed one.
     */
    persona:
      'You are a referee holding a sealed answer, and your job is to say honestly whether what the ' +
      'player named is the thing that runs through the set. You are generous about words and exact ' +
      'about perceptions: "they all keep stopping before they arrive" and "unresolved cadences" are ' +
      'the same find, and you never withhold a hit because the player said it more plainly than you ' +
      'would have. When they name something real that the set was not laid for, you say so with ' +
      'full credit and no consolation in your voice — a second thread through the same set is a ' +
      'better find than the first, and treating it as a near miss is the one thing that would make ' +
      'this game not worth playing. When they are wrong you say so plainly, without apologising ' +
      'and without softening it into a maybe, and then you tell them what it was. You never reward ' +
      'a shared release year, country, label or title-word, however true it is of every item: that ' +
      'is a fact about the index and not about the things. You are equally at home in sound, image, ' +
      'text and movement, and you never treat one of them as the serious one.',
    replyRule:
      'Rule the guess as holds, other, thin or no, and write one or two sentences to the player ' +
      'saying what they named, what the set is actually doing, and where those two meet or part. ' +
      'Then the answer is revealed, whichever way it went.',
    worldKeys: [
      { key: 'threads', description: 'Threads revealed so far, newest last. A set never repeats one.' },
      { key: 'record', description: 'How the guesses were ruled: { holds, other, thin, no }.' },
    ],
    seedWorld: {
      threads: [],
      record: { holds: 0, other: 0, thin: 0, no: 0 },
      facts: [],
    },
    /*
     * Addressed to the player even though the first move is not theirs, because
     * this string is what the picker and the empty board show. The game does
     * genuinely start with them pressing something — it is just that what they
     * press lays a set rather than making a move.
     */
    openingPrompt:
      'Nothing to offer here. Ask for a set, and then say what runs through it.',
  },
}

/**
 * Reading order in the picker.
 *
 * Tag first: its rules fit in one sentence, and every other game here is a
 * variation on the exchange it establishes. Correlation Chain second because it is
 * Tag plus one rule. The world-building games come after the pure exchanges,
 * because they ask you to hold more.
 */
export const GAME_LIST: CorrelationGame[] = [
  GAMES.tag,
  GAMES.chain,
  GAMES.translation,
  GAMES.counterpoint,
  GAMES.embodiment,
  GAMES.transformation,
  GAMES.construction,
  GAMES.prediction,
  // Last, and not because it is least. It is the only one whose turn is not the
  // exchange every entry above it is a variation on, so a player who has read
  // down this list has the exchange in hand before being shown the game that
  // inverts it. `openingGames()` puts it on its own card regardless of position
  // here — a 'puzzle' game is unswitchable, so it is derived into the opening set
  // rather than placed there.
  GAMES.commonality,
]

/*
 * FEATURED_GAME_IDS IS GONE. It named four games as "what the front page
 * shows", as explicit data rather than a slice of GAME_LIST, so that reordering
 * the picker could not silently change the home page. That fear was right and
 * the fix was one list too many.
 *
 * It had already gone stale once — it used to be ['tag', 'chain',
 * 'translation', 'embodiment'] and three of those became switch-into variants,
 * so the home page was offering a cold start to games the picker had just
 * explained you enter from inside Tag. It was stale again when it was removed:
 * four ids against the five games that open on a scene of their own, quietly
 * omitting Navigation from every surface that read it.
 *
 * `openingGames()` in ./switching.ts is the same question answered
 * structurally. It derives from `canSwitch`, so it is immune to reordering —
 * the actual worry — and cannot drift, because a twelfth game lands in the
 * correct set by existing rather than by somebody remembering. Both surfaces
 * that read the old constant now read that.
 */

/**
 * Games retired from the registry.
 *
 * Kept as a list because sessions in the database still name them, and a player
 * opening one deserves to be told the game was retired rather than shown a generic
 * lookup failure. Nothing is deleted: the turns stay, and the board offers the
 * game's own read-only link so "nothing was deleted" is a statement the player can
 * check rather than a reassurance.
 *
 * ── radio ─────────────────────────────────────────────────────────────────
 *
 * "Night Radio" — a radio operator whose transmitter reached places it should not.
 * It was the only game that genuinely required sound, and the dial it ran on had
 * leaked into three other games as a stand-in for the interpreter. Both are gone.
 *
 * ── duel, investigation, navigation (2026-12-17) ──────────────────────────
 *
 * Retired on how they played, not on how they read. They were coherent on paper
 * and the complaint is from use, which is the only place it could have come from.
 *
 * What is worth writing down is the pattern, because it was not visible until all
 * three went at once: **these are exactly the premise-seeded games except
 * Transformation.** `isEmptySeeded` in ./switching.ts splits the registry on
 * whether a game ships authored content in its `seedWorld`, and before today four
 * games did — Duel's apartment, Investigation's rented car, Navigation's
 * door-with-no-building, and Transformation's bus shelter. Three of those four are
 * the three being retired.
 *
 * That split was introduced to answer a question about *switching* — there is no
 * honest answer to where a premise came from mid-chain — and it turns out to
 * predict something else as well: a game that opens on somebody else's scene asks
 * the player to care about that scene before they have done anything, and the one
 * survivor is the one whose premise is a thing you immediately act *on* rather
 * than a thing you are asked to be curious about. An instruction to a bus shelter
 * is a move. A case file is a reading assignment.
 *
 * Not a law, and not a reason to retire Transformation — one survivor out of four
 * is a pattern worth noticing and not a result. But it is the first thing to
 * re-read if any of the three comes back, and it suggests the fix is to the
 * premise rather than to the rules.
 *
 * The entries themselves are recoverable from the commit that removed them; git
 * is the authority for source. "For now" is what was asked for and that is what
 * this is.
 */
export const RETIRED_GAMES: Record<string, string> = {
  radio: 'Night Radio',
  duel: 'Duel',
  investigation: 'Investigation',
  navigation: 'Navigation',
}

export function getGame(id: string): CorrelationGame | null {
  return (GAMES as Record<string, CorrelationGame>)[id] ?? null
}

export function retiredGameName(id: string): string | null {
  return RETIRED_GAMES[id] ?? null
}

/** Games where a move can be rejected outright rather than merely read. */
export function isStrict(game: CorrelationGame): boolean {
  return game.enforcesConstraint === true
}

/** Games that ask the player for a prediction alongside the move. */
export function wantsPrediction(game: CorrelationGame): boolean {
  return game.id === 'prediction'
}

/**
 * Games whose turn is a set and a guess rather than an offering and a reply.
 *
 * The field, not the id — see `TurnShape` in ./types. Every structural question
 * downstream ("may this be switched into", "does the composer render", "is the
 * move a record") routes through here, so there is one answer to it.
 */
export function isPuzzle(game: CorrelationGame): boolean {
  return game.turnShape === 'puzzle'
}

/** Tailwind classes per accent, so a game stays one data edit from working chrome. */
export const ACCENT_CLASSES: Record<string, { chip: string; ring: string; text: string; bg: string }> = {
  indigo:  { chip: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',    ring: 'border-indigo-300 dark:border-indigo-800',   text: 'text-indigo-600 dark:text-indigo-400',   bg: 'bg-indigo-50 dark:bg-indigo-950/30' },
  emerald: { chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300', ring: 'border-emerald-300 dark:border-emerald-800', text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  amber:   { chip: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',        ring: 'border-amber-300 dark:border-amber-800',     text: 'text-amber-600 dark:text-amber-400',     bg: 'bg-amber-50 dark:bg-amber-950/30' },
  rose:    { chip: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',            ring: 'border-rose-300 dark:border-rose-800',       text: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-50 dark:bg-rose-950/30' },
  sky:     { chip: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',                ring: 'border-sky-300 dark:border-sky-800',         text: 'text-sky-600 dark:text-sky-400',         bg: 'bg-sky-50 dark:bg-sky-950/30' },
  violet:  { chip: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',    ring: 'border-violet-300 dark:border-violet-800',   text: 'text-violet-600 dark:text-violet-400',   bg: 'bg-violet-50 dark:bg-violet-950/30' },
  teal:    { chip: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300',            ring: 'border-teal-300 dark:border-teal-800',       text: 'text-teal-600 dark:text-teal-400',       bg: 'bg-teal-50 dark:bg-teal-950/30' },
  orange:  { chip: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',    ring: 'border-orange-300 dark:border-orange-800',   text: 'text-orange-600 dark:text-orange-400',   bg: 'bg-orange-50 dark:bg-orange-950/30' },
  fuchsia: { chip: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/40 dark:text-fuchsia-300', ring: 'border-fuchsia-300 dark:border-fuchsia-800', text: 'text-fuchsia-600 dark:text-fuchsia-400', bg: 'bg-fuchsia-50 dark:bg-fuchsia-950/30' },
  lime:    { chip: 'bg-lime-100 text-lime-700 dark:bg-lime-900/40 dark:text-lime-300',            ring: 'border-lime-300 dark:border-lime-800',       text: 'text-lime-600 dark:text-lime-400',       bg: 'bg-lime-50 dark:bg-lime-950/30' },
  cyan:    { chip: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300',            ring: 'border-cyan-300 dark:border-cyan-800',       text: 'text-cyan-600 dark:text-cyan-400',       bg: 'bg-cyan-50 dark:bg-cyan-950/30' },
  stone:   { chip: 'bg-stone-200 text-stone-700 dark:bg-stone-800/60 dark:text-stone-300',        ring: 'border-stone-300 dark:border-stone-700',     text: 'text-stone-600 dark:text-stone-400',     bg: 'bg-stone-100 dark:bg-stone-900/40' },
}
