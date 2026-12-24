/**
 * The Game Master for RPG mode: scenes for a journey the rules already decided.
 *
 * ── THE DIVISION OF LABOUR, WHICH IS THE WHOLE DESIGN ─────────────────────
 *
 * RPG mode had a board and no game. You stood on a map, pressed a concept
 * name, and read "the road opens to Long division" — which is a graph
 * operation wearing a cloak. What a tabletop game has that this did not is
 * somebody describing the place you are standing in and what just happened to
 * you.
 *
 * So: the TRAVERSAL rules, and the GM narrates. In a tabletop game the dice
 * and the rulebook decide, and the GM says what it looked like. Here
 * `offerKey` and the strength gate decide — whether a road opens, where it
 * leads, what is missing — and every one of those answers is computed before
 * a single token is generated and handed to the model as settled fact.
 *
 * The model is a `narrator` in the sense lib/connection/games.ts means it, not
 * a `verifier`. It has no say in the outcome. That is not a stylistic
 * preference: a GM who could decide whether you had met a prerequisite would
 * be a learning system whose gate is a language model's opinion, and the
 * refusal in traversal.ts — the one thing that "must never relax" — would
 * relax every time the prose came out encouraging.
 *
 * ── WHAT THE GM MAY NOT DO ────────────────────────────────────────────────
 *
 * Four prohibitions, all in `SYSTEM`, and each is a specific failure this
 * surface would otherwise have:
 *
 *  1. It must not say the player has learned, mastered or understood
 *     anything. Only the verifier may say that, from a ruling on work. A
 *     scene that congratulates you on grasping long division is a false
 *     transcript of your own competence.
 *  2. It must not teach, define, hint, or pose a problem. The practice engine
 *     does that, under a verifier. Mathematics that arrives inside fiction
 *     arrives unchecked.
 *  3. It must not invent an outcome or contradict the one it was given. The
 *     outcome is an input.
 *  4. It must not promise what is through a door it was not told about. It
 *     knows where you are and where you just came from, and nothing else about
 *     the map.
 *
 * ── IT WORKS WITH NO MODEL AT ALL ─────────────────────────────────────────
 *
 * `unnarratedScene` builds a scene from the region's own recorded character,
 * so RPG mode is playable with `OPENROUTER_API_KEY` unset. Same discipline as
 * `unphrasedQuestion` in socratic.ts and `verifierConfig` in verify.ts: a
 * missing piece is named, and everything that does not depend on it keeps
 * working.
 */

import type { PlacedRegion } from './armature'

/** What the rules decided, which the GM is told and may not alter. */
export type SceneKind =
  /** First landfall: the journey begins here. */
  | 'start'
  /** A road opened and the party travelled. */
  | 'arrive'
  /** The key was real and opened nothing. `missing` says what is wanted. */
  | 'blocked'
  /** The key is not one the party holds. */
  | 'not-yours'
  /** Everything this key leads to has already been reached. */
  | 'spent'

export interface SceneContext {
  kind: SceneKind
  /** Where the party is standing now. For a refusal, where they still are. */
  region: PlacedRegion
  /** Where they came from, when they moved. */
  from?: PlacedRegion | null
  /** The concept offered as a key. */
  offered?: string
  /** The concept arrived at, for `start` and `arrive`. */
  arrivedAt?: string
  /** What is still wanted, for `blocked`. Names, not ids. */
  missing?: string[]
  /** Places already visited, newest last. Continuity, capped by the caller. */
  visited?: string[]
}

const MAX_VISITED = 6

/**
 * The part of a region's `because` that is about the PLACE.
 *
 * `because` is two things welded together: a sentence of setting — the
 * institutions, the law, the trade — and then the argument for why that
 * setting earned this area of mathematics. The second half is written for
 * somebody reading the map in an editor, and it frequently names the area
 * outright: Hasspab's says "Number theory is the mathematics that feels found
 * rather than built", Taiga's names real analysis.
 *
 * Sending that to the GM would hand a narrator the curriculum and then ask it
 * not to teach, which is a prohibition fighting its own context window. The
 * first sentence is the setting half and names no area in any of the
 * nineteen — checked by the test, not assumed, because the split is a
 * convention of how they were written rather than a guaranteed shape.
 *
 * Falls back to the whole string if there is no sentence break, which keeps a
 * future one-sentence `because` working rather than silently empty.
 */
export function settingOf(because: string): string {
  const first = because.split(/(?<=\.)\s+/)[0]
  return first && first.length > 20 ? first : because
}

/**
 * The GM's standing instructions.
 *
 * Long, and deliberately so: every line is a failure mode this surface would
 * otherwise have, and a short prompt here produces a narrator that teaches,
 * congratulates, and invents doors.
 */
export const SYSTEM = [
  'You are the Game Master of a tabletop role-playing session set on Armat, a continent of',
  'twenty-one city states. One player. Second person, present tense.',
  '',
  'WHAT YOU DO: describe where the player is standing and what just happened to them. Two short',
  'paragraphs, four sentences at the very most. Concrete physical detail over atmosphere: who is',
  'in the room, what it smells like, what somebody is doing with their hands. End on the',
  'situation the player is now in, not on a question and not on a summary.',
  '',
  'WHAT DECIDES THINGS: not you. The outcome of the move is given to you below as settled fact,',
  'and it was decided by the rules before you were asked. Narrate THAT outcome. Never invent a',
  'different one, never soften a refusal into a success, never hint that the refusal might lift.',
  '',
  'YOU MUST NOT:',
  '- Say or imply that the player has learned, mastered, understood or now knows anything. You',
  '  are not the judge of that and you have not seen them do any work. Describe the place and the',
  '  event, never their competence.',
  '- Teach, define, explain, hint at, or pose any mathematics. Not a worked example, not a riddle,',
  '  not a "the scribe asks you to consider...". If mathematics belongs in the scene at all it is',
  '  as something people in the world DO for a living, never as something put to the player.',
  '- Invent what lies through a door you were not told about, or name a region you were not given.',
  '- Congratulate, cheer, or editorialise about the journey. No "well done", no "your journey',
  '  continues", no closing flourish.',
  '',
  'Write plain prose. No markdown, no headings, no bullet points, no bold.',
].join('\n')

/**
 * The three things a game master that KNOWS what the work is about must still
 * not do.
 *
 * Written for `COMMISSION_SYSTEM`, which has been handed a concept name and a
 * task kind since it was built, and now shared with `TABLE_SYSTEM`, which has
 * just started being handed the same two things.
 *
 * ── WHY THE TABLE NEEDED THEM THE MOMENT IT COULD SEE ─────────────────────
 *
 * The table used to be blind on purpose: it wrote `WORK:` knowing nothing, so
 * there was nothing it could restate. Blindness was doing the work these three
 * lines do, and it was doing it at a price — the game master set a scene before
 * it could know what would land underneath, so the prose and the problem agreed
 * only by luck. Reported from play: Lady Orsanna demanded a ruined ledger column
 * be recopied and the engine supplied the fourth root of 4096.
 *
 * So the table can see now, and the instant it can see it acquires every
 * failure mode the commission route was already fenced against. Shared rather
 * than re-worded, because two paraphrases of one prohibition drift apart and
 * the drift is invisible until a model finds the gap.
 */
const SIGHTED_WORK_PROHIBITIONS = [
  '- State, restate, invent or imply the problem, any part of it, or any number in it. Not as a',
  '  worked example, not as "the ledger reads 48 crates", not as a quantity in passing. The work is',
  '  mathematics the engine chose and only the engine states it.',
  '- Have anybody in the scene do the work, check it, or know the answer. Nobody knows: the player',
  '  has not done it yet and the verifier has not ruled.',
  '- Say or hint whether it will go well, be hard, be easy, or be beneath them.',
]

/**
 * The game master taking a turn at the table, as opposed to describing a move
 * the traversal made.
 *
 * This is the half that makes RPG mode a session rather than a narrated map.
 * The player writes what they do; the GM answers in the fiction, and when the
 * outcome is genuinely uncertain it CALLS FOR A ROLL rather than deciding.
 *
 * ── THE ROLL IS REQUESTED, NEVER PERFORMED ────────────────────────────────
 *
 * The model returns a tag expression and stops. It never writes a number, and
 * it is told so twice, because a GM that rolls its own dice is a GM whose
 * dice are prose. The server rolls (`rollFor` in rpg.ts, with the draw
 * injected), and the result comes back into the next turn as fact — which is
 * exactly the loop a table runs: describe, call for a roll, roll, describe the
 * result.
 *
 * ── AND IT STILL MAY NOT TEACH ────────────────────────────────────────────
 *
 * Every prohibition in `SYSTEM` carries over and the two most load-bearing are
 * repeated here, because a free-text turn is where they are most likely to
 * break: a player types "I work out the ratio" and the obliging thing is to
 * check their arithmetic. It must not. Mathematics inside fiction is
 * mathematics nobody ruled on, and the engine that does rule is one tab away.
 */
export const TABLE_SYSTEM = [
  SYSTEM,
  '',
  'AT THE TABLE:',
  'The player will tell you what their character does. Answer as the game master: what happens,',
  'what the world does back, what is now in front of them. Two short paragraphs at most.',
  '',
  'WHEN THE OUTCOME IS UNCERTAIN, CALL FOR A ROLL. Do not decide it yourself and do not write a',
  'number. On the last line of your reply, alone, write:',
  'ROLL: (tag) + (tag~) - (opposing tag+)',
  'Tag markers are the setting\'s: # is a flat 1, ~ is a d3, no marker is a d6, + is a d10.',
  'Subtract what opposes. Use the character\'s own tags where they genuinely bear on the action,',
  'and name difficulty tags for what stands in the way. Three to five tags is usual.',
  '',
  'DO NOT call for a roll when failure would not be interesting, or when success is impossible —',
  'say what happens instead. Never roll to find out whether the player knows some mathematics:',
  'that is not a question dice answer here, and the answer is never yours to give.',
  '',
  'You still may not teach, define, hint at or pose any mathematics, and you still may not say',
  'the player has learned or understood anything. If they describe doing a calculation, narrate',
  'the doing and the room around it, never the result and never whether it was right.',
  '',
  'WHEN THE SCENE GENUINELY NEEDS A QUANTITY SETTLED, ASK FOR WORK. Exactly like a roll: you',
  'request it and stop, and something other than you supplies it. On the last line of your reply,',
  'alone, write:',
  'WORK:',
  'That is the whole line. The engine chooses a problem the player is ready for and puts it on the',
  'table underneath what you wrote.',
  '',
  'You are told below what work is ON OFFER here — what it is ABOUT and what SHAPE it takes. You',
  'are NOT told the problem, the numbers or the answer, and you must not ask for them. Knowing the',
  'subject is not permission to write it: you may ASK for work, you may never WRITE it.',
  '',
  'WRITE THE SCENE SO THE WORK FITS IT. You can see which work is coming, so a scene that demands',
  'one kind of figure and then receives another is a scene you misled the player about. If the',
  'offer is a prime factorisation, do not have anybody demand a corrected ledger column; set up',
  'the thing the offer actually settles.',
  '',
  'Set the scene that needs it — who wants the figure, what turns on it, what the room is like',
  'while they wait — and end on WORK:.',
  '',
  'If NOTHING is on offer, do not ask. Write the scene without work in it, and do not promise any.',
  '',
  'Use it when a number genuinely matters to what happens next: a consignment to reconcile, a span',
  'to measure, a dose to divide. Do NOT use it to gate progress you have already decided, do not',
  'use it as a punishment, and do not ask for work and a roll in the same reply — they are two',
  'different things being settled and only one can be on the table at a time.',
  '',
  'WHEN WORK IS ON OFFER YOU MUST ALSO NOT:',
  ...SIGHTED_WORK_PROHIBITIONS,
  '',
  'WHEN THE SCENE WANTS A DEADLINE, DECLARE A STAKE. The third marker, and the same bargain as',
  'the other two: you declare it, you do not keep it and you do not resolve it. On its own line:',
  'STAKE: 3 | three more rows before the bell',
  'A whole number, a vertical bar, then what was promised in your own words. The number is how',
  'many pieces of work it takes to satisfy, and the engine counts them.',
  '',
  'You will be told on every later turn how much is left, as settled fact. Do not revise the',
  'count, do not restate the stake as though it were new, and above all do not resolve it',
  'yourself — you will be told when it is met and when it has run out, and THAT is the turn you',
  'write the bell ringing or the door closing.',
  '',
  'One stake at a time, and the scene will usually tell you when it wants one. DECLARE A STAKE',
  'whenever any of these is true, which is often:',
  '- the player offers a deadline or takes one on — "before the gate shuts", "I will clear the',
  '  backlog today", "I can have it done by the bell"',
  '- you name a quantity of work yourself — "four, counting that one", "three more rows", "the',
  '  rest of the shelf"',
  '- somebody in the scene is waiting on a NUMBER of things rather than on one',
  '',
  'These are ordinary, not rare. A scene that names a count and does not stake it has promised a',
  'reckoning nothing will deliver, which is the failure this marker exists to fix: if you say a',
  'thing must happen before the bell, only a STAKE can make the bell ring.',
  '',
  'What NOT to stake: the player\'s ability or character, anything whose outcome you have already',
  'decided, and anything you are using as a threat. Do not declare a second stake while one is',
  'open — you will be told when one is.',
].join('\n')

/**
 * The GM framing a piece of work the ENGINE chose.
 *
 * docs/RPG_AND_THE_GRAPH.md §2 calls this the third row of a table this
 * codebase has already filled in twice:
 *
 *   offerKey + the strength gate decide  → the GM narrates the arrival or refusal
 *   the server's dice decide             → the GM narrates the result
 *   assemble() picks and the verifier rules → the GM frames it and narrates the ruling
 *
 * So this is not a new kind of trust. It is the existing kind, applied to a
 * third decider.
 *
 * ── THE GM IS NOT SHOWN THE MATHEMATICS, AND THAT IS NOT A COMPROMISE ─────
 *
 * The design says the GM "is handed both and writes the ask in the world's
 * terms". Handed the task text, a model restates it — that is the obliging
 * thing to do with a problem you have been shown, and §10's first item is
 * "mathematics the verifier never saw: if a scene contains a sum, the sum came
 * from assemble() and the answer went to the verifier".
 *
 * A prohibition can ask a model not to restate what it was given. Not giving
 * it makes restating impossible. So the GM gets three things — where the
 * player is, what the work is ABOUT (a concept name) and what SHAPE it takes
 * (the task's kind: evaluate, simplify, factor) — and never the prompt, the
 * given, the numbers or the answer.
 *
 * The consequence is deliberate and worth stating plainly: the framing is
 * scenery for the work, not a paraphrase of it. "The quartermaster needs the
 * consignment reconciled before the gate shuts" sits ABOVE the real task,
 * which the app renders verbatim from `assemble()` exactly as the Practice tab
 * does. A learner reads the reason to care from the GM and the mathematics
 * from the engine, and the two are visibly different kinds of text.
 *
 * ── WHAT IT MAY NOT DO, ON TOP OF THE FOUR ────────────────────────────────
 *
 * A fifth prohibition, because this is the one surface where a GM is told that
 * mathematics is about to happen: it must not have anybody in the scene do the
 * work, state what the work comes to, or say whether it went well. It has not
 * been told, and at the moment this prompt runs nobody knows — the learner has
 * not answered yet and the verifier has not ruled.
 */
export const COMMISSION_SYSTEM = [
  SYSTEM,
  '',
  'FRAMING A PIECE OF WORK:',
  'The player has taken on a piece of work in this place. You are told what the work is ABOUT and',
  'what shape it takes. You are NOT told the problem itself and you must not ask for it: the',
  'problem is put to the player by the engine, directly below what you write, and it is not yours.',
  '',
  'Write who in this place needs the work done, and why it matters to them today. One short',
  'paragraph, three sentences at most. Concrete and local: a name, a trade, a deadline, a',
  'consequence. End on the work being handed over, not on encouragement.',
  '',
  'YOU MUST NOT, IN ADDITION TO EVERYTHING ABOVE:',
  /* Shared with TABLE_SYSTEM — see SIGHTED_WORK_PROHIBITIONS for why the table
     acquired these the moment it stopped being blind. */
  ...SIGHTED_WORK_PROHIBITIONS,
].join('\n')

export interface CommissionContext {
  region: PlacedRegion
  /** What the work is about. A concept name, never an id. */
  conceptName: string
  /**
   * The shape of the task the engine chose — `evaluate`, `simplify`, `factor`.
   * The nearest thing to the mathematics the GM is allowed, and it is allowed
   * because a kind is a category rather than a problem.
   */
  kind: string
  /** Why the work came up: the road this concept was blocking. */
  blockedRoad?: string | null
}

/**
 * The framing request.
 *
 * Same shape as `scenePrompt` and the same omission: the AREA is not sent, for
 * the reason given there. The concept NAME is sent, which is a narrower thing
 * — "Long division" tells the GM what trade to invent, where "number theory"
 * tells it what to write a lesson about.
 */
export function commissionPrompt(ctx: CommissionContext): { system: string; user: string } {
  const lines: string[] = []
  lines.push(`PLACE: ${ctx.region.name}, "${ctx.region.epithet}".`)
  lines.push(`WHAT THIS PLACE IS: ${settingOf(ctx.region.because)}`)
  lines.push('')
  lines.push(`THE WORK IS ABOUT: ${ctx.conceptName}.`)
  lines.push(`THE SHAPE OF IT: a ${ctx.kind} task. You are not told the task.`)
  if (ctx.blockedRoad) {
    /* Why the player is here at all. Given because it is the one thing that
       makes this scene follow from the last one — they were refused a road and
       went looking for the work that would satisfy it. Stated as the reason
       for the errand, not as a promise: the road opens when the strength gate
       is satisfied, and nothing in this scene may suggest the work is a key. */
    lines.push(`WHY IT CAME UP: the player was refused the road to ${ctx.blockedRoad} and is doing `
      + 'this work because of it. Do not promise that it will open the road, and do not mention the '
      + 'road opening at all.')
  }
  lines.push('')
  lines.push('Write the hand-over.')
  return { system: COMMISSION_SYSTEM, user: lines.join('\n') }
}

/**
 * A hand-over with no model behind it.
 *
 * Flat, like `unnarratedScene`, and for the same reason. It still names the
 * place and the concept, so the work is situated even with no key configured.
 */
export function unframedCommission(ctx: CommissionContext): string {
  return `In ${ctx.region.name}, there is work to be done on ${ctx.conceptName}.`
    + (ctx.blockedRoad ? ` The road to ${ctx.blockedRoad} wanted it.` : '')
}

/**
 * The GM narrating a ruling it did not make and could not have made.
 *
 * The other half of §3's third row. `commissionPrompt` frames work the engine
 * chose; this describes what the room does about the verifier's answer. Both
 * ends are hand-offs and neither is a judgement.
 *
 * ── INCONCLUSIVE IS A SCENE, NOT A FAILURE ────────────────────────────────
 *
 * §6, and it is the reason this prompt is longer than it looks like it needs
 * to be. The verifier's default ruling is `inconclusive` — it refuses rather
 * than guesses — and a narrator handed a word it does not understand will
 * round it to one it does. Both roundings are claims the engine explicitly
 * declined to make.
 *
 * The chart makes the same point structurally: `ruled.inconclusive` is a
 * sibling of `correct` and `incorrect` with no edge to either. This is the
 * prose half of that, and both exist because one of them will be edited by
 * somebody who has not read the other.
 *
 * ── AND CONGRATULATION IS WORST EXACTLY HERE ──────────────────────────────
 *
 * §10's fifth item: a scene following a `correct` ruling is the most tempting
 * place in the product to tell somebody they have mastered something, and
 * mastery is a number with a floor rather than a feeling. The standing
 * prohibition in `SYSTEM` already covers it; it is restated because this is
 * the one surface where the model has a reason to break it.
 *
 * ── IT STILL SEES NO MATHEMATICS ──────────────────────────────────────────
 *
 * Same as the framing: the concept name and the task's kind, plus the ruling
 * word and whether help was used. Never the problem, never the answer, never
 * what the answer should have been. A scene cannot leak a solution it was not
 * given.
 */
export const RULING_SYSTEM = [
  SYSTEM,
  '',
  'NARRATING A RULING:',
  'The player took on a piece of work in this place and it has now been ruled on by the engine.',
  'You are told the ruling as settled fact. Describe what the room does about it — one short',
  'paragraph, three sentences at most. The people who wanted the work done react; the day moves on.',
  '',
  'THE FOUR RULINGS AND WHAT EACH ONE IS:',
  '- CORRECT: the work was right. The room accepts it and uses it. Do NOT tell the player they have',
  '  learned, mastered or understood anything — you have seen one piece of work and nothing else,',
  '  and whether they know this is a number you have not been shown. Describe the work being',
  '  accepted, never the person being competent.',
  '- INCORRECT: the work was wrong. Something in the world is now inconvenient because of it. Do',
  '  not say what the right answer was — you were not told it — and do not have anybody explain it.',
  '- INCONCLUSIVE: the engine could not settle whether it was right. This is NOT a failure and it',
  '  is NOT a success. Nobody in the room can say, and the honest scene is one where the question',
  '  stays open and somebody has to decide what to do anyway. Never imply it was wrong. Never imply',
  '  it was accepted. Both are claims the engine refused to make and they are not yours to make',
  '  either.',
  '- ABANDONED: the work was put down unfinished. Describe it being set aside. No reproach.',
  '',
  'YOU MUST NOT, IN ADDITION TO EVERYTHING ABOVE:',
  '- State the problem, the answer, or what the answer should have been. You have not been told any',
  '  of them.',
  '- Congratulate, or say the player is getting better, or that anything is now unlocked, open, or',
  '  within reach. Whether a road opens is decided elsewhere by a number, and you are not told it.',
  '- Soften a ruling, hedge it, or suggest it might be revisited.',
].join('\n')

export interface RulingContext {
  region: PlacedRegion
  conceptName: string
  /** The verifier's word. The four the engine can produce, and nothing else. */
  ruling: 'correct' | 'incorrect' | 'inconclusive' | 'abandoned'
  /**
   * Whether the learner used help.
   *
   * Told because it is a CIRCUMSTANCE, which is the one thing §5 says the
   * fiction may know about: a commission completed with help moves strength
   * less, as `summarise()` already models, and a scene in which the
   * quartermaster's own clerk sat alongside you is both true and better. It is
   * not permission to editorialise about it — the prohibitions above still
   * stand.
   */
  assisted?: boolean
}

/** What the engine settled, stated as fact in the same shape as `outcomeLine`. */
function rulingLine(ctx: RulingContext): string {
  switch (ctx.ruling) {
    case 'correct':
      return 'RULING: CORRECT. The work was right. Show it being accepted and used. Say nothing '
        + 'about what the player now knows.'
    case 'incorrect':
      return 'RULING: INCORRECT. The work was wrong. Show the inconvenience that follows. Do not '
        + 'reveal or have anybody work out the right answer.'
    case 'inconclusive':
      return 'RULING: INCONCLUSIVE. The engine could not settle it, so nobody in the room can say '
        + 'whether it was right. Write the scene where the question stays open and a decision has '
        + 'to be made anyway. Do not imply it was wrong and do not imply it was accepted.'
    case 'abandoned':
      return 'RULING: ABANDONED. The work was put down unfinished. Show it being set aside, '
        + 'without reproach.'
  }
}

export function rulingPrompt(ctx: RulingContext): { system: string; user: string } {
  const lines: string[] = []
  lines.push(`PLACE: ${ctx.region.name}, "${ctx.region.epithet}".`)
  lines.push(`WHAT THIS PLACE IS: ${settingOf(ctx.region.because)}`)
  lines.push('')
  lines.push(`THE WORK WAS ABOUT: ${ctx.conceptName}. You were never told the problem itself.`)
  if (ctx.assisted) {
    lines.push('THE PLAYER USED HELP. That is a circumstance of the scene, not a fault to remark on.')
  }
  lines.push('')
  lines.push(rulingLine(ctx))
  lines.push('')
  lines.push('Write what the room does.')
  return { system: RULING_SYSTEM, user: lines.join('\n') }
}

/**
 * A ruling with no model behind it.
 *
 * Flat, and `inconclusive` gets the longest line of the four because it is the
 * one a bare sentence most easily turns into a failure.
 */
export function unnarratedRuling(ctx: RulingContext): string {
  const where = ctx.region.name
  switch (ctx.ruling) {
    case 'correct':
      return `The work on ${ctx.conceptName} was right, and ${where} takes it.`
    case 'incorrect':
      return `The work on ${ctx.conceptName} was wrong. ${where} will have to manage.`
    case 'inconclusive':
      return `Nobody in ${where} could say whether the work on ${ctx.conceptName} was right. `
        + 'The question is still open; it was not ruled against you.'
    case 'abandoned':
      return `The work on ${ctx.conceptName} was set aside unfinished.`
  }
}

/**
 * ── THE GAME MASTER SPEAKS ONCE PER SET, NOT ONCE PER PROBLEM ─────────────
 *
 * A commission used to be one problem: frame it, rule it, narrate the ruling,
 * and the player clicks for another. Across a problem set that is a model call
 * and a paragraph of fiction between every question — the thing somebody
 * working through ten problems least wants, and expensive besides.
 *
 * So the errand now spans a RUN and the ruling scene comes once, at the end.
 * Which raises the only hard question in this change: what is the GM told?
 *
 * ── WHY A TALLY AND NOT A VERDICT ─────────────────────────────────────────
 *
 * The tempting shape is to collapse the run — "mostly right", "passed" — and
 * hand that over as if it were a ruling. It is not one. The verifier produces
 * four words about ONE piece of work; there is no engine anywhere in this
 * system that rules on a set, and inventing a fifth word here would be this
 * module doing exactly what its own header forbids: forming a judgement and
 * then narrating it as though something else had made it.
 *
 * `rulingPrompt` could have been reused by passing the LAST ruling, which is
 * worse and quieter. It is a true statement about one problem presented as the
 * resolution of five, so a player who got four wrong and the last one right
 * reads a scene about acceptance. That is the "scene about the wrong problem"
 * failure the page's own `onRuled` note names, one level up.
 *
 * So the GM is given COUNTS and is forbidden from scoring them. It may say the
 * room received a sheaf of work of which some was right and some was not; it
 * may not say the player did well, nor compute a proportion, nor call the set
 * passed or failed. The counts are facts the engine produced. Anything derived
 * from them is not.
 *
 * `inconclusive` keeps the property it has everywhere else: it is counted
 * separately and folded into neither side. A run of five that came back three
 * correct and two inconclusive is NOT "three out of five" — two of them were
 * never settled, and presenting them as misses would be the engine's refusal
 * rounded into a judgement against the player. §6, for the fourth time.
 */
export interface RunContext {
  region: PlacedRegion
  conceptName: string
  /**
   * How many of each word the verifier produced across the set.
   *
   * Counts, never a verdict. See the header above for why this is not reduced
   * to one of the four rulings before it reaches the prompt.
   */
  tally: { correct: number; incorrect: number; inconclusive: number; abandoned: number }
  /** True when help was used on ANY problem in the run. A circumstance, as in `RulingContext`. */
  assisted?: boolean
}

export const RUN_SYSTEM = [
  SYSTEM,
  '',
  'NARRATING A SET OF WORK:',
  'The player took on a piece of work in this place and has now finished a SET of problems on it.',
  'The engine ruled on each one separately. You are told how many of each ruling came back, as',
  'settled fact. Describe what the room does about the finished work — one short paragraph, three',
  'sentences at most.',
  '',
  'YOU ARE TOLD COUNTS. YOU MAY NOT TURN THEM INTO A SCORE:',
  '- Do NOT compute or state a proportion, percentage, fraction or ratio, and do not say "most",',
  '  "mostly", "nearly all" or "half". You were given numbers; converting them into a judgement is',
  '  the one thing you are not allowed to do with them.',
  '- Do NOT call the set passed, failed, good, poor, strong or weak. No engine in this system rules',
  '  on a set. There is no such ruling for you to report.',
  '- Do NOT say the player has learned, mastered, improved or understood anything. You have seen a',
  '  count of outcomes and nothing about what anybody knows.',
  '',
  'WHAT THE COUNTS MEAN:',
  '- CORRECT work was right. The room accepts those pieces and uses them.',
  '- INCORRECT work was wrong. Something is inconvenient because of those. Do not say what the',
  '  right answers were — you were not told them — and do not have anybody work them out.',
  '- INCONCLUSIVE work was work the engine could not settle. It is NOT wrong and it is NOT',
  '  accepted. Those pieces are set aside for somebody else to look at. Never fold them in with',
  '  the incorrect ones, and never imply they count against the player.',
  '- ABANDONED work was put down unfinished. Set aside, no reproach.',
  '',
  'If every piece came back the same way, say so plainly. If they were mixed, the honest scene is a',
  'room sorting through work that is not all of one kind — that is a situation, not a grade.',
  '',
  'YOU MUST NOT, IN ADDITION TO EVERYTHING ABOVE:',
  '- State any problem, any answer, or what an answer should have been. You have not been told any',
  '  of them.',
  '- Congratulate, or say anything is now unlocked, open, or within reach. Whether a road opens is',
  '  decided elsewhere by a number, and you are not told it.',
].join('\n')

/**
 * The counts, stated as fact.
 *
 * Number-agreeing throughout, which is not fussiness. These lines are the
 * entire factual content of the prompt, and "3 pieces of work was right" is a
 * seam a model reads as carelessness — the repair it reaches for is to rewrite
 * the sentence, and rewriting a count is the one thing this prompt spends
 * thirty lines forbidding. A line that reads correctly is a line there is no
 * reason to improve.
 */
function tallyLines(tally: RunContext['tally']): string[] {
  const piece = (n: number) => (n === 1 ? '1 piece' : `${n} pieces`)
  const was = (n: number) => (n === 1 ? 'was' : 'were')
  const out: string[] = []
  if (tally.correct > 0) {
    out.push(`CORRECT: ${piece(tally.correct)} of work ${was(tally.correct)} right.`)
  }
  if (tally.incorrect > 0) {
    out.push(`INCORRECT: ${piece(tally.incorrect)} of work ${was(tally.incorrect)} wrong.`)
  }
  if (tally.inconclusive > 0) {
    out.push(`INCONCLUSIVE: ${piece(tally.inconclusive)} of work the engine could not settle. `
      + 'Not wrong, not accepted.')
  }
  if (tally.abandoned > 0) {
    out.push(`ABANDONED: ${piece(tally.abandoned)} of work ${was(tally.abandoned)} `
      + 'put down unfinished.')
  }
  return out
}

export function runPrompt(ctx: RunContext): { system: string; user: string } {
  const lines: string[] = []
  lines.push(`PLACE: ${ctx.region.name}, "${ctx.region.epithet}".`)
  lines.push(`WHAT THIS PLACE IS: ${settingOf(ctx.region.because)}`)
  lines.push('')
  lines.push(`THE WORK WAS ABOUT: ${ctx.conceptName}. You were never told the problems themselves.`)
  if (ctx.assisted) {
    lines.push('THE PLAYER USED HELP ON AT LEAST ONE. That is a circumstance of the scene, not a '
      + 'fault to remark on.')
  }
  lines.push('')
  lines.push(...tallyLines(ctx.tally))
  lines.push('')
  lines.push('Write what the room does with the finished work. Do not score it.')
  return { system: RUN_SYSTEM, user: lines.join('\n') }
}

/**
 * A finished set with no model behind it.
 *
 * Deliberately a list of counts and not a sentence that reads them. The
 * fallback is the one place where "mostly right" would be easiest to write and
 * it is held to the same rule as the prompt: these are the numbers, and nothing
 * here turns them into how it went.
 */
export function unnarratedRun(ctx: RunContext): string {
  const t = ctx.tally
  const parts: string[] = []
  if (t.correct > 0) parts.push(`${t.correct} right`)
  if (t.incorrect > 0) parts.push(`${t.incorrect} wrong`)
  if (t.inconclusive > 0) parts.push(`${t.inconclusive} the engine could not settle`)
  if (t.abandoned > 0) parts.push(`${t.abandoned} set aside`)
  const body = parts.length ? parts.join(', ') : 'nothing settled'
  return `${ctx.region.name} has the work on ${ctx.conceptName}: ${body}.`
}

/** The line that states the outcome as fact, which the GM narrates around. */
function outcomeLine(ctx: SceneContext): string {
  const here = ctx.region.name
  switch (ctx.kind) {
    case 'start':
      return `OUTCOME: the player's journey begins. They have just arrived in ${here} and are `
        + 'setting out from here. Nothing has been refused and nothing has been earned.'
    case 'arrive':
      return `OUTCOME: the road opened. The player has travelled${
        ctx.from ? ` from ${ctx.from.name}` : ''} and has just arrived in ${here}.`
    case 'blocked':
      return `OUTCOME: the way is CLOSED and the player does not travel. They remain in ${here}. `
        + `The road they tried needs ${
          ctx.missing?.length ? ctx.missing.join(' and ') : 'something they do not have'
        }, which they do not have. Show the road being shut to them. Do not let them through and `
        + 'do not suggest a way around it.'
    case 'not-yours':
      return `OUTCOME: the player reached for something they do not actually hold, and nothing `
        + `happens. They remain in ${here}. Show the attempt falling flat.`
    case 'spent':
      return `OUTCOME: this road leads only to places the player has already been. They remain in `
        + `${here}. Show the familiarity of it, and that there is nothing new this way.`
  }
}

/**
 * The scene request.
 *
 * The region's `because` is included because it is the one sentence anybody
 * wrote about what that place IS — institutions, law, trade — and it is drawn
 * from the setting rather than from the mathematics. It is what makes Hasspab
 * read differently from Krull. The AREA is deliberately NOT sent: naming
 * "number theory" in the GM's context is the surest way to get a scene about
 * number theory, which prohibition two forbids.
 */
export function scenePrompt(ctx: SceneContext): { system: string; user: string } {
  const lines: string[] = []
  lines.push(`PLACE: ${ctx.region.name}, "${ctx.region.epithet}".`)
  lines.push(`WHAT THIS PLACE IS: ${settingOf(ctx.region.because)}`)
  lines.push(`DISTANCE FROM THE CONTINENTAL CENTRE: ${ctx.region.km} km.`)
  if (ctx.from) lines.push(`TRAVELLED FROM: ${ctx.from.name}, "${ctx.from.epithet}".`)
  const seen = (ctx.visited ?? []).slice(-MAX_VISITED)
  if (seen.length > 0) lines.push(`ALREADY VISITED, oldest first: ${seen.join(', ')}.`)
  lines.push('')
  lines.push(outcomeLine(ctx))
  lines.push('')
  lines.push('Write the scene.')
  return { system: SYSTEM, user: lines.join('\n') }
}

/**
 * A scene with no model behind it.
 *
 * Assembled from what the region already records, so it is true rather than
 * invented — and flat on purpose. It should read as a stage direction, which
 * is honest about being unnarrated, rather than as a GM having an off day.
 */
/** One exchange at the table, as the log holds it. */
export interface TableTurn {
  who: 'player' | 'gm'
  text: string
  /** Present on a gm turn that called for one, once the server has rolled it. */
  roll?: { expression: string; dice: string; results: number[]; total: number; reading: string }
  /**
   * Work the engine put on the table in answer to a `WORK:` request.
   *
   * The problem lives on the TURN rather than in component state, so it is
   * part of the transcript: a player who closes the tab mid-problem comes
   * back to the scene with the problem still in it, which is the behaviour a
   * log already promises for everything else at the table.
   *
   * `prompt` and `given` are the engine's own strings, passed through
   * untouched, and the game master never sees either — so there is nothing
   * here it could have paraphrased.
   *
   * It does now see `conceptName` and `kind`, which it did not when this was
   * written. That is the `offer` in `tablePrompt`, and the distinction is the
   * one `commissionPrompt` has always drawn: a concept name says what trade to
   * invent and a kind is a category, where `prompt` and `given` are the
   * mathematics itself. Seeing the first two is what lets a scene fit the work;
   * seeing the last two would let it restate the work.
   */
  work?: {
    taskId: string
    conceptName: string
    kind: string
    prompt: string
    given: string
    at?: Record<string, string> | null
    domainConditions?: string[]
    /** The verifier's word, once the player has answered. */
    ruling?: 'correct' | 'incorrect' | 'inconclusive' | 'abandoned'
    /**
     * Whether the player declared help, recorded next to the ruling it belongs
     * to.
     *
     * It used to live only in `WorkCard`'s local state, which meant a reload
     * forgot it and — more to the point — a ruling whose narration failed
     * could not be re-narrated, because the retry had no way to know what to
     * send. Stored here, a retry needs nothing but the turn index.
     */
    assisted?: boolean
    /**
     * WHY the verifier ruled that way, in its own words — `Verdict.brokeAt.detail`.
     *
     * The table used to keep the word and throw this away. /api/learn/verify
     * has always returned it, and for an `evaluate` task it is the whole of
     * what a learner needs: "the value at p = 2, a = 1, q = 3, b = 3 is 54,
     * and this is 18" names the right answer and the mistake in one line. The
     * Practice tab renders it. The table showed "Ruled incorrect" and nothing
     * else, so the same wrong answer taught you something in one tab and
     * nothing in the other.
     *
     * On the turn rather than in component state for the reason `work` itself
     * is: a transcript that forgets why you were marked wrong is worse than
     * one that forgets the problem, because you cannot reconstruct it by
     * re-reading the prompt.
     *
     * NOT SENT TO THE GAME MASTER, and that is deliberate. `tablePrompt`'s
     * `ruled` carries the conceptName and one of four validated words,
     * because it reaches a model prompt — see the route's note on why the
     * ruling is validated against exactly those words. This is verifier prose
     * arriving from the client, so putting it in the prompt would be the
     * free-text slot that validation exists to prevent. It is for the player
     * to read, not for the narrator to retell.
     */
    verdictDetail?: string
  }
  /**
   * Something the machinery has to say about this turn, in its own voice.
   *
   * One use so far: the game master asked for work in a place that has none
   * authored. Most regions are in that position, and the
   * old behaviour was to return no card and say nothing — leaving a player
   * unable to tell a scene that did not want a figure from one that wanted a
   * figure and could not get one.
   *
   * On the turn and in the transcript, because it is part of what happened.
   * NOT shown to the model: `tablePrompt` renders a log turn's `text` and
   * nothing else, which is the rule that keeps this out of the fiction. A note
   * fed back as in-world history is how the previous version of this panel
   * ended up telling the game master, in character, that the game master could
   * not be reached.
   */
  note?: string
  /**
   * A commitment the game master made, which something other than the game
   * master now keeps.
   *
   * ── WHY THE BELL NEVER RANG ───────────────────────────────────────────────
   *
   * Reported from play: a scribe was told to recopy a page "before the bell",
   * and for six turns the bell-rope creaked, swung, half-swung and went slack
   * without ever ringing. Nothing was broken. There was simply nowhere to put
   * a deadline — `log` was the only state a scene had, so every stake the game
   * master invented was unenforceable the moment it was written, and a player
   * learns fast not to believe prose that never pays out.
   *
   * So a stake is a marker, like `ROLL:` and `WORK:`, and the same division of
   * labour applies: the game master declares it and may not resolve it.
   *
   * ── AND WHY ONLY TWO FIELDS ARE STORED ────────────────────────────────────
   *
   * `count` and `label` are the declaration. Everything else — how much is
   * left, whether it has been met, whether it has gone stale — is DERIVED from
   * the log by `openStake`, because a stored counter is a counter that can
   * disagree with the turns around it. The one exception is `outcome`, which is
   * written once when a stake closes, so a resolution is narrated exactly once
   * rather than on every turn after it.
   */
  stake?: {
    /** How many pieces of work it takes. Declared, never recomputed. */
    count: number
    /** What was promised, in the fiction's words. */
    label: string
    /** Written when the stake closes, so it closes only once. */
    outcome?: 'met' | 'expired'
  }
}

const MAX_LOG = 10

/**
 * How many exchanges a stake may stay open before it has gone stale.
 *
 * Tied to `MAX_LOG` rather than picked, and the reasoning is the useful part:
 * a stake has to resolve while the turns that created it are still in the
 * model's context, or the game master is narrating the collapse of a promise
 * it can no longer read. Two turns inside the window leaves room for the
 * expiry itself to be narrated against the scene that opened it.
 */
const STAKE_PATIENCE = MAX_LOG - 2

/**
 * Work already on the table that nobody has answered.
 *
 * ── FOUND BY PLAYING A SCENE, WHICH IS THE ONLY WAY IT WOULD HAVE BEEN ────
 *
 * Nothing used to stop a second offer arriving while a card sat unanswered,
 * and a nine-turn live scene left THREE orphaned answerable cards. Two of them
 * were the same `taskId`, because `assemble()` keeps returning the same task
 * until an observation lands against it — so one piece of work had two live
 * cards and could take two recorded observations.
 *
 * That is an evidence-record problem, not a tidiness one. It is the same thing
 * the second-look step was built to avoid on the other side: a task the
 * verifier rules on twice is a task whose strength moved twice for one piece
 * of thinking, and the scheduler then reasons from a number nobody earned.
 *
 * Three doors had to be shut to fix it, and they are all downstream of this
 * one function: the `WORK:` marker, the player's button, and the offer being
 * mentioned in the prompt at all. A game master told work was available while
 * a card was pending would write a scene demanding a figure that then never
 * arrives — the failure wearing its opposite face.
 *
 * `abandoned` counts as settled, like the other three rulings. Setting work
 * aside unfinished is an answer about the work.
 */
export function unansweredWork(log: TableTurn[]): { turn: number; conceptName: string } | null {
  for (let i = log.length - 1; i >= 0; i--) {
    const w = log[i].work
    if (w && !w.ruling) return { turn: i, conceptName: w.conceptName }
  }
  return null
}

/**
 * The open stake and where it stands, derived from the log.
 *
 * Pure, and called from both sides: the route needs it to build the prompt and
 * the panel needs it to draw the counter. A second implementation on the
 * client is how the number under the scene starts disagreeing with the number
 * in the prompt.
 *
 * `remaining` counts DOWN from `count` by the number of correct rulings that
 * landed after the stake was declared. Correct rulings only — an incorrect
 * answer is a setback in the fiction and should not advance a deadline, and an
 * `inconclusive` one is explicitly not evidence of anything.
 */
export function openStake(log: TableTurn[]): {
  /** Index of the turn that declared it. */
  turn: number
  count: number
  label: string
  remaining: number
  /** Exchanges since it was declared, against `STAKE_PATIENCE`. */
  turnsOpen: number
  met: boolean
  expired: boolean
} | null {
  /* The newest unresolved one. A stake already marked met or expired is
     history, and the prompt has been told about it once already. */
  let at = -1
  for (let i = log.length - 1; i >= 0; i--) {
    if (log[i].stake && !log[i].stake!.outcome) { at = i; break }
  }
  if (at === -1) return null

  const { count, label } = log[at].stake!
  const after = log.slice(at + 1)
  const done = after.filter(t => t.work?.ruling === 'correct').length
  const remaining = Math.max(0, count - done)
  const turnsOpen = after.filter(t => t.who === 'gm').length
  return {
    turn: at,
    count,
    label,
    remaining,
    turnsOpen,
    met: remaining === 0,
    /* Met wins over expired on the turn both could be true: a stake finished
       at the last possible moment was finished. */
    expired: remaining > 0 && turnsOpen >= STAKE_PATIENCE,
  }
}

/**
 * The turn request: the sheet, the place, what has happened lately, and the
 * thing the player just did.
 *
 * The log is capped at the last ten exchanges. A session that ran all evening
 * would otherwise spend its whole context on its own beginning, and the recent
 * turns are what a scene is actually about. The cap is stated to the model so
 * it knows the history is partial rather than complete — a GM that believes it
 * has seen everything will contradict something it never read.
 */
export function tablePrompt(args: {
  sheet: string
  region: PlacedRegion
  log: TableTurn[]
  action: string
  /** A roll the player just made, which this turn must narrate the result of. */
  resolved?: TableTurn['roll']
  /**
   * Work the verifier has just ruled on, which this turn must narrate.
   *
   * The exact counterpart of `resolved`, and the symmetry is the argument:
   * dice and the verifier are both things that settle something the game
   * master asked for and may not decide. Each comes back as fact and each
   * gets narrated as it stands.
   */
  ruled?: { conceptName: string; ruling: NonNullable<NonNullable<TableTurn['work']>['ruling']>; assisted?: boolean }
  /**
   * The work the scheduler has ALREADY chosen, which this turn may put on the
   * table by ending on `WORK:`.
   *
   * ── THE ORDER IS THE POINT ────────────────────────────────────────────────
   *
   * `assemble()` used to run AFTER this prompt: the game master wrote its
   * scene, said `WORK:`, and the route then picked a task and rendered it
   * underneath. Prose first, mathematics second, and nothing connecting them.
   *
   * Reported from play, and it is the whole argument for this field: the game
   * master set a scribe to recopying a ruined ledger column — "from the last
   * clean total", "nobody is going to tell you what the numbers are" — and the
   * engine supplied the fourth root of 4096. Then, worse, it demanded an
   * amendment to a wrong gcd, was handed a correct ruling on an unrelated
   * prime factorisation, and wrote that the player had struck the correction on
   * the line "just as she said". That amendment never happened. A model handed
   * an outcome that does not fit its own setup bridges the gap, because
   * bridging is the obliging thing to do with a mismatch you cannot see.
   *
   * So the pick moves earlier. `pickWork` is a database read and no model call,
   * so running it first costs one round trip and mutates nothing — an offer the
   * game master declines is simply unused.
   *
   * ── AND IT IS STILL ONLY TWO FIELDS ───────────────────────────────────────
   *
   * A concept NAME and a task KIND, which is exactly what `commissionPrompt`
   * has always been trusted with, and for the reason given there: a kind is a
   * category rather than a problem. The prompt, the given, the variables and
   * the reference answer stay on the server. Seeing which mathematics is coming
   * is not the same as being able to write it, and `SIGHTED_WORK_PROHIBITIONS`
   * is the fence that keeps those apart.
   */
  offer?: { conceptName: string; kind: string } | null
  /**
   * Work already on the table, unanswered, from `unansweredWork`.
   *
   * Mutually exclusive with `offer` at the call site, and the reason it is a
   * separate field rather than just a null offer is that the two want
   * different prose. "Nothing is authored here" and "you already asked and
   * they have not answered yet" are different facts about the scene, and a
   * game master told only the first would write the second one wrong.
   */
  pending?: { conceptName: string } | null
  /**
   * The player pressed the button rather than hoping the scene would offer.
   *
   * `WORK:` could be lost three ways — truncated off the end of a reply,
   * written inline, or simply declined, since the prompt tells the game master
   * to ration it ("let the scene breathe", "never ask merely because the last
   * one was answered"). Play showed what that adds up to: a player typed "give
   * me a math task dm" and got three paragraphs of atmosphere, then "lets get
   * started on the work" before a task arrived.
   *
   * A learner asking to practise should not have to persuade a narrator. When
   * this is set the work is attached regardless of what the model writes, and
   * the game master's job narrows to framing a decision already taken.
   */
  wanted?: boolean
  /**
   * The open stake and where it stands, from `openStake`.
   *
   * Arrives as fact for the same reason `resolved` and `ruled` do: the game
   * master declared it and the engine counts it, so by the time it reads this
   * the number is not its to argue with.
   */
  stake?: {
    label: string
    remaining: number
    count: number
    met: boolean
    expired: boolean
  } | null
}): { system: string; user: string } {
  const lines: string[] = []
  lines.push(args.sheet)
  lines.push('')
  lines.push(`PLACE: ${args.region.name}, "${args.region.epithet}".`)
  lines.push(`WHAT THIS PLACE IS: ${settingOf(args.region.because)}`)
  lines.push('')

  const recent = args.log.slice(-MAX_LOG)
  if (recent.length > 0) {
    lines.push(`RECENT PLAY (the last ${recent.length} exchanges; earlier ones are not shown):`)
    for (const turn of recent) {
      lines.push(`${turn.who === 'player' ? 'PLAYER' : 'GM'}: ${turn.text}`)
      if (turn.roll) {
        lines.push(`ROLLED: ${turn.roll.expression} = ${turn.roll.dice} = ${turn.roll.total}. ${turn.roll.reading}`)
      }
    }
    lines.push('')
  }

  if (args.resolved) {
    /* The result is given as settled fact, same as a traversal outcome. The
       model asked for this roll on the previous turn and does not get to
       revisit what it means now that it can see the number. */
    lines.push(`THE DICE HAVE BEEN ROLLED, and this is the result. Narrate it as it stands:`)
    lines.push(`  ${args.resolved.expression}`)
    lines.push(`  ${args.resolved.dice} = ${args.resolved.results.join(' ')} = ${args.resolved.total}`)
    lines.push(`  ${args.resolved.reading}`)
    lines.push('Do not call for another roll in this reply.')
  } else if (args.ruled) {
    /* The ruling as settled fact, with the four readings restated inline
       rather than by importing RULING_SYSTEM wholesale. At the table the GM
       is mid-scene and needs the one ruling it got, not a rubric for all
       four — and §6's rule about `inconclusive` is the one that has to
       survive the abbreviation, so it is the line that gets the most words. */
    lines.push(`THE WORK HAS BEEN RULED ON by the engine. You did not see the problem and you did `
      + `not judge the answer. Narrate what the room does about this result, as it stands:`)
    lines.push(`  the work was on ${args.ruled.conceptName}`)
    switch (args.ruled.ruling) {
      case 'correct':
        lines.push('  RULING: CORRECT — the work was right. Show it accepted and used. Say nothing '
          + 'about what the player now knows or understands.')
        break
      case 'incorrect':
        /*
         * The ceiling, which this branch was the only one of the four without.
         *
         * `correct` is fenced against praise ("say nothing about what the
         * player now knows"), `inconclusive` gets the longest guard in the
         * switch and `abandoned` says "no reproach". `incorrect` said "show
         * the inconvenience" and stopped, which is an instruction with no
         * upper bound on it.
         *
         * Reported from play, across two wrong answers in one scene: the work
         * was pushed back "the way you'd push back a plate of food that had
         * gone off", then came "the particular tiredness of someone who has
         * watched this exact kind of mistake walk through her door a hundred
         * times before you", then "even the tower is done pretending
         * patience". The escalation is not the model misbehaving. It is what
         * "show the inconvenience" asks for when nothing says how far.
         *
         * And the third of those is a competence judgement, which SYSTEM
         * already forbids in as many words — "describe the place and the
         * event, never their competence". So the unbounded version of this
         * line reliably induced a violation of the standing prompt, which is
         * the specific reason it is the switch arm that gets rewritten rather
         * than a tone preference.
         *
         * One figure is also all the evidence there is. A scene may be put
         * out; nobody in it has grounds to draw a conclusion about the player
         * from a single wrong number, and the second of those two errors was
         * a misread operator in an 11px monospace line.
         */
        lines.push('  RULING: INCORRECT — the work was wrong. Show the inconvenience in the world: '
          + 'what now has to wait, be redone, or be worked around. Do not reveal the right answer; '
          + 'you were not told it.')
        lines.push('  Keep it to the inconvenience. You have seen ONE figure, which is no grounds '
          + 'for a judgement about the player — so do not characterise their ability, their effort, '
          + 'their attention or their history, do not have anybody in the room despair of them, '
          + 'lose patience with them, pity them or compare them to anybody else, and do not escalate '
          + 'if an earlier answer was also wrong. The room is inconvenienced, not disappointed.')
        break
      case 'inconclusive':
        lines.push('  RULING: INCONCLUSIVE — the engine could not settle whether it was right. This '
          + 'is NOT a failure and NOT a success. Nobody in the room can say. Write the scene where '
          + 'the question stays open and a decision has to be made anyway. Do not imply it was '
          + 'wrong and do not imply it was accepted.')
        break
      case 'abandoned':
        lines.push('  RULING: ABANDONED — the work was set aside unfinished. No reproach.')
        break
    }
    if (args.ruled.assisted) {
      lines.push('  The player used help. A circumstance of the scene, not a fault to remark on.')
    }
    /*
     * The roll ban stays; the work ban was wrong and is gone.
     *
     * Reported from play: the game master gave an exercise, and after it was
     * ruled the player had to prompt again to get another. This line was why
     * — the turn that narrates a ruling was forbidden from asking for more,
     * so the thread could only continue if the player restarted it.
     *
     * The ban came from treating work and dice as symmetric. They are not,
     * here. A roll in this reply WOULD be a second settlement narrated blind:
     * the model would be asking for dice in the same breath it describes an
     * outcome it has just been handed. A `WORK:` is a request for the NEXT
     * exchange — nothing is settled by it in this turn — so the symmetry was
     * mine rather than the mechanism's, and it cost the feature its flow.
     *
     * What stays is the thing that stops a scene becoming a worksheet: the
     * GM is told to continue only when the fiction actually wants another
     * figure. A tutor that asks for one more sum after every answer, forever,
     * is the failure mode on this side.
     */
    lines.push('Do not call for a roll in this reply.')
    lines.push('You MAY end this reply with WORK: if the scene genuinely needs another figure — '
      + 'the same errand continuing, a second consignment, the next span. Do that when the work '
      + 'follows from what just happened, and let the scene breathe when it does not. Never ask '
      + 'for work merely because the last one was answered.')
  } else if (args.wanted && !args.action) {
    /* The button, with no typed action behind it. Said as a decision rather
       than a request, because the work is already attached by the time this
       prompt runs — the game master is framing, not deciding. */
    lines.push('THE PLAYER HAS ASKED FOR WORK, and it is already on the table beneath whatever you '
      + 'write. Set the scene that wants it: who needs the figure, what turns on it, what the room '
      + 'is like while they wait. You do NOT need to write WORK: — that is settled.')
  } else {
    lines.push(`PLAYER DOES: ${args.action}`)
    if (args.wanted) {
      lines.push('AND HAS ASKED FOR WORK with it, which is already on the table beneath whatever '
        + 'you write. You do NOT need to write WORK: — that is settled.')
    }
  }

  /*
   * The stake, as fact. Before the offer, because a deadline is a condition of
   * the whole scene where an offer is one thing in it.
   *
   * The three branches are the whole point of the marker: a game master that
   * could resolve its own deadline never resolved one, so the two closing
   * cases are stated in the imperative and the open case is stated flatly
   * enough to be hard to re-announce.
   */
  if (args.stake) {
    lines.push('')
    if (args.stake.met) {
      lines.push(`THE STAKE HAS BEEN MET: "${args.stake.label}". All ${args.stake.count} are done. `
        + 'This is the turn it pays out — write the thing that was promised actually happening, '
        + 'now, in this reply. Do not defer it, do not hint that it may yet come, and do not '
        + 'replace it with a new deadline.')
    } else if (args.stake.expired) {
      lines.push(`THE STAKE HAS RUN OUT: "${args.stake.label}". It was not met and the time for it `
        + 'is gone. Write what happens because it was missed — concretely, in the world, as an '
        + 'event rather than a reproach. Nobody comments on the player\'s character; something '
        + 'simply does not happen, or happens without them. Do not declare a replacement stake in '
        + 'this reply.')
    } else {
      lines.push(`A STAKE IS OPEN: "${args.stake.label}". ${args.stake.remaining} of `
        + `${args.stake.count} still to go. This is a fact of the scene and the engine is counting `
        + 'it: do not restate it as though it were new, do not revise the number, and do not '
        + 'resolve it. You will be told the turn it closes.')
    }
  }

  /*
   * The offer, last, so it is the nearest thing to the reply on both the
   * action path and the ruling path.
   *
   * Stated as availability rather than as an instruction: the game master
   * decides whether the scene wants work, and the one thing it may not do is
   * write a scene that asks for something else. Naming the concept is what
   * makes that possible to obey — a blind game master could not have obeyed it
   * however it was worded.
   *
   * ── EXCEPT ON A DICE TURN, WHERE IT IS NOT MENTIONED AT ALL ───────────────
   *
   * A turn narrating `resolved` dice is mid-exchange, and the route drops a
   * `WORK:` on it for the reason it always has: one turn may settle one thing.
   * Offering work the route would then discard is how you get a scene that
   * promises a figure and renders no card — the same broken shape as the
   * unauthored regions, arriving from the opposite direction.
   */
  if (args.resolved) return { system: TABLE_SYSTEM, user: lines.join('\n') }

  lines.push('')
  if (args.pending) {
    /* The third branch, and the one a live scene made necessary: work is out
       and unanswered. Said before the offer is even considered, because the
       route does not compute an offer in this case — see `unansweredWork`. */
    lines.push(`WORK IS ALREADY ON THE TABLE and not yet answered: the figure on `
      + `${args.pending.conceptName}, which you asked for and they have not handed back. Do not ask `
      + 'for more and do not end this reply with WORK:. Write the scene around the wait — somebody '
      + 'is still working, and what the room does while that happens is the turn.')
  } else if (args.offer) {
    lines.push(`WORK ON OFFER HERE: ${args.offer.conceptName} — a ${args.offer.kind} task. You are `
      + 'not told the problem itself, the numbers in it or the answer, and you do not need them.')
    lines.push(args.wanted
      /* Already taken, so the instruction is to frame rather than to choose.
         Offering the choice again would invite a reply that declines work the
         player has already been given. */
      ? 'This is the work the player just asked for. Build the scene around THIS work.'
      : 'If the scene wants a figure settled, build it around THIS work and end your reply '
        + 'with WORK: on its own line. If the scene does not want one, leave it and write no WORK:.')
  } else {
    /* The most-regions case, said rather than left to be inferred
       from a card that never appears. See `pickWork` in the table route. */
    lines.push('NO WORK IS ON OFFER HERE: nothing in this place has mathematics written for it yet, '
      + 'or everything it has is already in hand. Do not end this reply with WORK:, do not have '
      + 'anybody offer the player a figure to settle, and do not promise work later.')
  }

  /*
   * And the stake, when there is not one — a nudge at the point of decision,
   * the same shape the offer gets.
   *
   * Added because the marker under-triggered in play: across two openings
   * where the player explicitly offered a deadline, and one where the game
   * master itself wrote "Four, counting that one", no STAKE was declared.
   * Describing the protocol once in the system prompt was not enough; the
   * decision is per-turn, so the reminder has to be too.
   */
  if (!args.stake) {
    lines.push('NO STAKE IS OPEN. If this scene names a deadline or a number of things to be done — '
      + 'including one the player just offered — declare it with STAKE: on its own line.')
  }

  return { system: TABLE_SYSTEM, user: lines.join('\n') }
}

/**
 * Pull a `ROLL:` line off the end of a reply.
 *
 * Returns the prose without it and the expression if there was one. Tolerant
 * of the model putting it anywhere on its own line, and of it being absent,
 * which is the common case — most turns need no dice.
 */
export function splitRollRequest(reply: string): { text: string; expression: string | null } {
  const lines = reply.split('\n')
  const idx = lines.findIndex(l => /^\s*ROLL:\s*\S/.test(l))
  if (idx === -1) return { text: reply.trim(), expression: null }
  const expression = lines[idx].replace(/^\s*ROLL:\s*/, '').trim()
  lines.splice(idx, 1)
  return { text: lines.join('\n').trim(), expression: expression || null }
}

/**
 * Pull a `WORK:` line off the end of a reply.
 *
 * The same move as `splitRollRequest` and for the same reason: the model
 * requests, something else supplies. A roll is supplied by the server's dice;
 * work is supplied by `assemble()`. Neither is the model's to produce, and in
 * both cases the marker is how it says so without producing it.
 *
 * ── WHY IT CARRIES NOTHING ────────────────────────────────────────────────
 *
 * `ROLL:` has an expression because which tags bear on an action is a
 * narrative judgement and the GM is the thing that can make it. `WORK:` has
 * no argument because the equivalent judgement — WHICH mathematics — is not a
 * narrative one. It belongs to the scheduler, which knows what is
 * introducible, what is on cooldown, what interferes with what and where the
 * mastery floor sits. A `WORK: long division` would be a storyteller's sense
 * of pacing quietly replacing all of that.
 *
 * So the line is bare, and anything the model puts after it is discarded
 * rather than honoured — deliberately, because a model that has been told to
 * write `WORK:` alone will occasionally write `WORK: the ledger` anyway, and
 * the safe reading of that is "work was requested" rather than "work on the
 * ledger".
 *
 * ── A ROLL AND WORK TOGETHER ──────────────────────────────────────────────
 *
 * The prompt forbids it; this handles it anyway, because a prompt is not a
 * parser. Work wins and the roll is dropped: both are things being settled by
 * something other than the model, and settling two at once makes a turn whose
 * outcome has no single shape. Returning work rather than the roll is the
 * conservative half of that choice — a dropped roll costs a flourish, where a
 * dropped `WORK:` would silently turn a scene that was supposed to contain
 * real mathematics into one that only talks about it.
 *
 * ── AND WHY A TRAILING MARKER COUNTS EVEN WITHOUT ITS OWN LINE ────────────
 *
 * The prompt asks for the marker alone on the last line and this used to
 * require it, which made "end on WORK:" a thing the model could comply with
 * and still be read as declining. A game master that finishes a paragraph
 * `...while they wait. WORK:` has unambiguously asked; refusing it because of
 * a missing newline is the strict-parser mistake `parseRollExpression`
 * already documents, with the same consequence — the feature quietly not
 * happening.
 *
 * So a `WORK:` ending the final line is honoured and snipped off the prose.
 * Only a TRAILING one, and only with nothing after the colon: anywhere else in
 * a sentence it is far likelier to be the model talking about the protocol
 * than using it, and the safe reading of an ambiguous marker is the one that
 * does not put a card on the table nobody asked for.
 */
export function splitWorkRequest(reply: string): { text: string; wantsWork: boolean } {
  const lines = reply.split('\n')

  /* The one new case: prose, then the marker, then the end of the reply. A
     bare `WORK:` line is left to the original path below, which already
     handles it and handles `WORK: with junk after it` the same way. */
  const last = lines[lines.length - 1] ?? ''
  if (/\S[^\S\n]+WORK:[^\S\n]*$/i.test(last)) {
    lines[lines.length - 1] = last.replace(/[^\S\n]*WORK:[^\S\n]*$/i, '')
    return { text: lines.join('\n').trim(), wantsWork: true }
  }

  const idx = lines.findIndex(l => /^\s*WORK:/i.test(l))
  if (idx === -1) return { text: reply.trim(), wantsWork: false }
  lines.splice(idx, 1)
  return { text: lines.join('\n').trim(), wantsWork: true }
}

/**
 * Pull a `STAKE: n | label` line off a reply.
 *
 * The third of these, and the strictest, because it is the only marker that
 * carries a NUMBER the engine will then count against. `parseRollExpression`
 * can afford to be generous about the shape of a tag expression — the worst
 * case is a flourish nobody gets. A malformed count would put a deadline on
 * the table that resolves at a moment nothing chose, which is the failure this
 * marker was added to fix, arriving by a different road.
 *
 * So: a positive integer, a bar, and a non-empty label, or nothing. A count of
 * zero is refused rather than read as "already met", and anything above a
 * dozen is refused as well — a model that writes `STAKE: 400` has lost track
 * of what the number means, and a stake nobody could finish is worse than no
 * stake at all.
 */
export function splitStakeRequest(reply: string): {
  text: string
  stake: { count: number; label: string } | null
} {
  const lines = reply.split('\n')
  const idx = lines.findIndex(l => /^\s*STAKE:/i.test(l))
  if (idx === -1) return { text: reply.trim(), stake: null }

  const raw = lines[idx].replace(/^\s*STAKE:\s*/i, '')
  lines.splice(idx, 1)
  /* The line comes off the prose either way. A marker the parser rejected is
     still a marker, and leaving `STAKE: nonsense` in the scene would put the
     protocol in front of the player. */
  const text = lines.join('\n').trim()

  const match = raw.match(/^(\d+)\s*\|\s*(.+)$/)
  if (!match) return { text, stake: null }
  const count = Number(match[1])
  const label = match[2].trim().slice(0, 120)
  if (!Number.isInteger(count) || count < 1 || count > 12 || !label) {
    return { text, stake: null }
  }
  return { text, stake: { count, label } }
}

export interface ParsedTag { name: string; tier: string; against: boolean }

/** `name~` → `{ name, tier: '~' }`. A marker is one trailing #, ~ or +. */
function splitTier(raw: string): ParsedTag | null {
  let name = raw.trim()
  const marker = /[+#~]$/.test(name) ? name.slice(-1) : ''
  if (marker) name = name.slice(0, -1).trim()
  if (!name || /[+#~]/.test(name)) return null
  return { name, tier: marker, against: false }
}

/**
 * Parse `(tag) + (tag~) - (difficulty+)` into tags.
 *
 * ── Why it also accepts the form without parentheses ──────────────────────
 *
 * The parenthesised grammar is the game's own, from `roll_resolver`, and it is
 * what the prompt asks for. Models do not reliably give it. Asked for
 * `ROLL: (silver tongued) - (hostility~)`, a perfectly good game master
 * returns `ROLL: Place value + Surveyor - Guild protocol~` — which the strict
 * parser refused, correctly and uselessly, because the consequence was that
 * dice never appeared at all. That was caught by playing a turn against a real
 * model rather than by reading the prompt and believing it.
 *
 * So: parentheses first, since they are unambiguous and let a tag contain
 * anything. Failing that, split on the + and - signs. The only thing lost is a
 * tag whose NAME contains a sign, which no tag has.
 *
 * Genuine nonsense is still refused — empty, unbalanced, a bare marker — and
 * the caller narrates without dice rather than inventing a reading. Returning
 * something plausible for garbage would put numbers on the table that nothing
 * chose.
 */
export function parseRollExpression(expression: string): ParsedTag[] | null {
  const text = expression.trim()
  if (!text) return null

  if (text.includes('(') || text.includes(')')) {
    const pattern = /([+-]?)\s*\(([^()]*)\)/g
    const tags: ParsedTag[] = []
    let end = 0
    let match: RegExpExecArray | null
    while ((match = pattern.exec(text))) {
      if (text.slice(end, match.index).trim()) return null
      if (tags.length > 0 && !match[1]) return null
      const tag = splitTier(match[2])
      if (!tag) return null
      tags.push({ ...tag, against: match[1] === '-' })
      end = pattern.lastIndex
    }
    return tags.length > 0 && !text.slice(end).trim() ? tags : null
  }

  /* No parentheses: split before each sign that is followed by a space, so a
     hyphenated tag name stays whole. A leading sign is allowed. */
  const tags: ParsedTag[] = []
  for (const partRaw of text.split(/(?=[+-]\s)/)) {
    const part = partRaw.trim()
    if (!part) continue
    const against = part.startsWith('-')
    const body = against || part.startsWith('+') ? part.slice(1) : part
    const tag = splitTier(body)
    if (!tag) return null
    tags.push({ ...tag, against })
  }
  return tags.length > 0 ? tags : null
}

export function unnarratedScene(ctx: SceneContext): string {
  const here = `${ctx.region.name} — ${ctx.region.epithet}`
  switch (ctx.kind) {
    case 'start':
      return `You begin in ${here}. ${settingOf(ctx.region.because)}`
    case 'arrive':
      return `${ctx.from ? `You travel from ${ctx.from.name} to ` : 'You arrive in '}${here}. `
        + settingOf(ctx.region.because)
    case 'blocked':
      return `The road is closed. You are still in ${here}. It wants ${
        ctx.missing?.length ? ctx.missing.join(' and ') : 'something you do not have'
      } first.`
    case 'not-yours':
      return `Nothing comes of it — that is not something you are carrying. You are still in ${here}.`
    case 'spent':
      return `That road leads only where you have already been. You are still in ${here}.`
  }
}
