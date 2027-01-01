import { parseSave } from '@/lib/games/rpgSave'
import { NextRequest, NextResponse } from 'next/server'
import { checkQuota, getUserFromToken } from '@/lib/apiQuota'
import { regionBy } from '@/lib/concepts/armature'
import {
  openStake, parseRollExpression, splitRollRequest, splitStakeRequest, splitWorkRequest,
  tablePrompt, unansweredWork, type TableTurn,
} from '@/lib/concepts/narrate'
import { callNarrator } from '@/lib/concepts/narratorCall'
import {
  fairDraw, normalizeCharacter, rollFor, sheetFor, type Tag, type Tier,
} from '@/lib/concepts/rpg'

/**
 * One turn at the table: the player says what they do, the game master answers.
 *
 * POST { regionId, character, held[], log[], action?, resolved?, ruled? }
 *   → 200 { text, roll?, work?, note?, source }
 *
 * ── THE WORK IS CHOSEN BEFORE THE GAME MASTER WRITES, NOT AFTER ───────────
 *
 * It used to be after: the model wrote its scene, ended on `WORK:`, and then
 * `pickWork` ran and the card was rendered underneath whatever had already
 * been said. Nothing connected the two, and play showed what that costs — a
 * scribe was set to recopying a ruined ledger column and handed the fourth
 * root of 4096; then, asked to amend a wrong gcd, was handed a correct ruling
 * on an unrelated prime factorisation and told they had struck the correction
 * "just as she said". That amendment never happened.
 *
 * So `pickWork` runs first and its result goes INTO the prompt as an offer of
 * two fields — a concept name and a task kind, the same two `commissionPrompt`
 * has always been given. The order costs nothing: `pickWork` is database reads
 * and `assemble()`, with no model call and no writes, so an offer the game
 * master declines is simply unused.
 *
 * What did NOT change is the rule underneath: the model still cannot write
 * mathematics, because it still never sees the prompt, the given, the
 * variables or the answer. Being able to see WHICH mathematics is coming is
 * what lets it write a scene that fits; it is not the ability to pose one.
 *
 * ── THE SERVER ROLLS, NOT THE MODEL AND NOT THE BROWSER ───────────────────
 *
 * The game master returns a tag expression and stops; this route parses it and
 * rolls it with `fairDraw`. Both halves of that matter and for different
 * reasons.
 *
 * Not the model, because a game master that writes its own numbers is a game
 * master whose dice are prose — it will roll what the scene wants, every time,
 * and the tag system becomes decoration.
 *
 * Not the browser, because a roll the player owns is a roll the player can
 * retake. That is tolerable in a single-player game and still not what a table
 * is: the dice being outside your reach is the entire reason anybody trusts
 * them.
 *
 * ── IT STILL CANNOT MOVE ANYBODY ──────────────────────────────────────────
 *
 * Like /api/learn/narrate, this reads and writes no journey. The traversal in
 * `concept_traversals` is untouched: no sentence a player types and no number
 * these dice produce can open a prerequisite, reach a concept, or rule on an
 * answer. Dice settle what happens in the fiction. What you know is settled by
 * the verifier, on work, one tab away.
 *
 * `held` arrives from the client and is used only as FLAVOUR — the names on
 * the character sheet the model is shown. A caller could inflate it and the
 * only consequence is a game master that mentions tags they have not earned,
 * which changes nothing about the map, the roads, or what the practice engine
 * will give them. It is not a gate, so it does not need to be trusted like one.
 */

export const dynamic = 'force-dynamic'

const MODEL = process.env.NARRATE_MODEL || process.env.CONNECTION_MODEL || 'anthropic/claude-haiku-4-5'
const MAX_TOKENS = 500
/** Enough rope for a scene, not enough to paste a chapter into the context. */
const MAX_ACTION = 600

/**
 * The work a `WORK:` request resolves to, or null when there is none here.
 *
 * Mirrors the task fields the practice panel is given, and withholds the same
 * one: the reference answer stays on the server. A table that held the answer
 * is a table that can be read.
 */
interface TableWork {
  taskId: string
  conceptId: string
  conceptName: string
  subjectId: string
  kind: string
  prompt: string
  given: string
  form: unknown
  at: Record<string, string> | null
  variables: { name: string; assumptions?: Record<string, boolean> }[]
  domainConditions: string[]
}

/**
 * Choose the work, from the scheduler rather than from the story.
 *
 * docs/RPG_AND_THE_GRAPH.md §3: "A model asked to invent a task will invent
 * one that sounds good, and the engine's task selection is doing real work —
 * introducibility, interference, cooldown, the mastery floor." So the GM says
 * that work is needed and this decides what it is, through the same
 * `assemble()` the Practice tab calls.
 *
 * ── THE SUBJECT IS THE PLACE'S ────────────────────────────────────────────
 *
 * Work in Krull is Krull's mathematics. A region declares its authored
 * subjects in `armature.ts`, and most do not have any — so a `WORK:` in one of
 * those resolves to NOTHING, deliberately, and the caller says so rather than
 * reaching for another region's material.
 *
 * This said "only 5 of the 21" and it had drifted to 10 of 21 by the time
 * anybody checked, because subjects get authored and prose does not. The live
 * count is asserted in the atlas suite now ("ten of the twenty-one regions
 * declare an authored subject") so the next person to author one is told, and
 * no number is repeated in a comment that cannot be checked.
 *
 * That is §8's first option ("say so") and it is also the only honest answer:
 * a commission in a region with nothing recorded is the failure mode that
 * whole section exists to avoid. It doubles as the demand signal §8 wants —
 * a `WORK:` that found nothing is a player asking for material in a named
 * place, which is a more specific authoring request than any heuristic.
 *
 * ── AND IT MAY STILL COME BACK EMPTY ──────────────────────────────────────
 *
 * Even in an authored region, `assemble()` can return nothing: everything may
 * be on cooldown, or blocked behind an unmet prerequisite. Null again, and
 * the scene stands on its own. A table that invented a problem because the
 * scheduler had none would be the exact thing this function exists to stop.
 */
async function pickWork(userId: string, region: { id: string }, save: number): Promise<TableWork | null> {
  const { regions } = await import('@/lib/concepts/armature')
  const { getOntology } = await import('@/lib/concepts/ontology')
  const { conceptById } = await import('@/lib/concepts/registry')
  const { assemble } = await import('@/lib/concepts/scheduling')
  const { liveClaims, loadJourney, loadStrengths } = await import('@/lib/concepts/store')

  const placed = regions().find(r => r.id === region.id)
  const authored = placed?.authored ?? []
  if (authored.length === 0) return null

  const now = new Date().toISOString()
  const [strengths, world] = await Promise.all([
    loadStrengths(userId),
    loadJourney(userId, save),
  ])

  for (const subjectId of authored) {
    const ontology = getOntology(subjectId)
    if (!ontology) continue
    let claimed: Set<string> | undefined
    try {
      claimed = await liveClaims(userId, subjectId)
    } catch {
      claimed = undefined
    }
    /*
     * `reached`, derived exactly as /api/learn/session derives it, including
     * the empty-means-undefined rule: `reached` is a HARD filter in
     * `assemble`, so an empty array would serve nothing at all, and "has not
     * reached anything in THIS subject" has to fall back to the mastery floor
     * rather than to silence.
     *
     * Passing it matters more here than it looks. Omitting it would make work
     * at the table LOOSER than work on the Practice tab for the same player —
     * the table could pose a concept they have not reached in the traversal,
     * while the tab would not. A surface inside the fiction being the lax one
     * is precisely backwards.
     */
    const reachedHere = world.route.filter(id => conceptById(ontology, id))
    const reached = reachedHere.length > 0 ? reachedHere : undefined
    /* size 1: the table seats one problem at a time. A scene with a queue
       behind it would be a practice set wearing a costume. */
    const assembly = assemble({ ontology, strengths, now, size: 1, reached, claimed })
    const task = assembly.tasks[0]
    if (!task) continue
    const concept = ontology.concepts.find(
      c => c.knowledgePoints.some(p => p.id === task.knowledgePointId))
    if (!concept) continue
    return {
      taskId: task.id,
      conceptId: concept.id,
      conceptName: conceptById(ontology, concept.id)?.name ?? concept.id,
      subjectId,
      kind: task.kind,
      prompt: task.prompt,
      given: task.wordProblem ? '' : task.given,
      form: task.form ?? null,
      at: task.wordProblem ? null : task.at ?? null,
      variables: task.wordProblem ? [] : task.variables,
      domainConditions: task.domainConditions ?? [],
    }
  }
  return null
}

export async function POST(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  const body = await req.json().catch(() => null) as Record<string, unknown> | null
  const region = regionBy(String(body?.regionId ?? ''))
  if (!region) return NextResponse.json({ error: 'no such region' }, { status: 400 })

  const save = parseSave(body?.save)
  if (save === null) return NextResponse.json({ error: 'No such save' }, { status: 400 })

  const action = String(body?.action ?? '').trim().slice(0, MAX_ACTION)
  const resolved = body?.resolved as TableTurn['roll'] | undefined
  /*
   * A ruling to narrate, validated against the four words the verifier can
   * produce. Same discipline as the commission route: this reaches a prompt,
   * so an unvalidated string here would be a free-text slot with a game
   * master on the other end.
   *
   * The CLIENT reporting the ruling is not a trust hole worth closing — it is
   * telling the table what the verify route already recorded, and a caller who
   * lied would get a paragraph of fiction about work whose real ruling is
   * already in `practice_observations`. Strength, the gate and the next
   * problem are all unaffected. Same reasoning the header gives for `held`.
   */
  const RULINGS = ['correct', 'incorrect', 'inconclusive', 'abandoned'] as const
  const rawRuled = body?.ruled as { conceptName?: unknown; ruling?: unknown; assisted?: unknown } | undefined
  const ruled = rawRuled && RULINGS.includes(rawRuled.ruling as typeof RULINGS[number])
    ? {
      conceptName: String(rawRuled.conceptName ?? 'the work').slice(0, 80),
      ruling: rawRuled.ruling as typeof RULINGS[number],
      assisted: rawRuled.assisted === true,
    }
    : undefined
  /* The fourth trigger. A player may now open a turn by asking for work and
     nothing else, which is the whole point of the button — see `wanted` in
     tablePrompt for why hoping the narrator offers was not good enough. */
  const wantWork = body?.wantWork === true
  if (!action && !resolved && !ruled && !wantWork) {
    return NextResponse.json({ error: 'say what you do' }, { status: 400 })
  }

  /* Normalised, not cast. The cast was a claim about a request body. */
  const character = normalizeCharacter(body?.character)
  const held = Array.isArray(body?.held)
    ? (body.held as unknown[]).filter((h): h is string => typeof h === 'string')
    : []
  const log = Array.isArray(body?.log) ? (body.log as TableTurn[]) : []

  const quota = await checkQuota(userId)
  if (quota) return NextResponse.json({ text: quota, source: 'unnarrated' })

  /*
   * The offer, computed BEFORE the prompt. See the header for why the order
   * is the whole change.
   *
   * Skipped on a dice turn, which is the condition the old post-hoc version
   * carried too: a turn narrating `resolved` dice is mid-exchange, and a
   * `WORK:` on it would make one turn settle two things. Not computing the
   * offer and not mentioning it in the prompt are the same decision, so
   * `tablePrompt` is handed `null` and says nothing about work at all.
   */
  /*
   * Work already out and unanswered, which blocks a new offer entirely.
   *
   * Found by playing a live scene: nothing stopped a second card arriving
   * while the first sat unanswered, and nine turns left three orphaned
   * answerable cards — two of them the same `taskId`, since `assemble()`
   * returns the same task until an observation lands. One piece of work, two
   * live cards, two recordable observations. See `unansweredWork`.
   *
   * Checked BEFORE `pickWork` so the offer is not even computed, which is what
   * also keeps it out of the prompt: a game master told work was available
   * while a card was pending writes a scene demanding a figure that never
   * arrives.
   */
  const pending = unansweredWork(log)
  const offer = resolved || pending ? null : await pickWork(userId, region, save)

  /*
   * The player pressed Work while a card was already out. Answered straight
   * and without a model call, like the unauthored-region case below it — the
   * honest reply is a fact about the table, and a scene about it would be a
   * scene about the player not having answered yet.
   */
  if (wantWork && pending) {
    return NextResponse.json({
      text: '',
      note: `There is already work on the table — the figure on ${pending.conceptName} — and it `
        + 'has not been answered yet. Hand that one over first.',
      source: 'gm',
    })
  }

  /*
   * A player who asked for work in a place that has none gets told so without
   * a model call at all.
   *
   * Most regions are in that position, so this is an ordinary answer rather
   * than an error, and there is nothing for a game master to add to it — a
   * scene about the absence of work is a scene about nothing. Short-circuiting
   * also means the one case where the player is owed a straight answer is the
   * one case that cannot time out.
   */
  if (wantWork && !offer) {
    return NextResponse.json({
      text: '',
      note: `Nothing in ${region.name} has mathematics written for it yet, so there is no work to `
        + 'take on here. The scene stands; the map still works.',
      source: 'gm',
    })
  }

  /* Where the open stake stands, derived from the log rather than tracked.
     See `openStake` — a stored counter is one that can disagree with the
     turns around it. */
  const stake = openStake(log)

  const prompt = tablePrompt({
    sheet: sheetFor(character, held, `${region.name} — ${region.epithet}`),
    region,
    log,
    action,
    resolved,
    ruled,
    /* Two fields of it, and only ever these two. The rest of `offer` — the
       prompt, the given, the variables, the form — goes to the client and
       never into the model's context. */
    offer: offer ? { conceptName: offer.conceptName, kind: offer.kind } : null,
    /* The name only. A pending card's problem is already on screen and the
       game master never saw it the first time either. */
    pending: pending ? { conceptName: pending.conceptName } : null,
    wanted: wantWork,
    stake: stake && {
      label: stake.label,
      remaining: stake.remaining,
      count: stake.count,
      met: stake.met,
      expired: stake.expired,
    },
  })

  const outcome = await callNarrator({
    system: prompt.system,
    user: prompt.user,
    model: MODEL,
    maxTokens: MAX_TOKENS,
    userId,
    endpoint: 'learn-table',
  })

  if (!outcome.ok) {
    /*
     * Four failures, four sentences, because they are four different things
     * for a player to do about it. The retry already happened inside
     * `callNarrator`; this is what is left after two attempts.
     *
     * All of them keep `source: 'unnarrated'`, which is the flag the client
     * reads to keep this text OUT of the transcript. It used to be written
     * into the log as a game master turn, and `tablePrompt` renders every log
     * turn as `GM: <text>` — so the next prompt was being told, as in-world
     * history, that the game master could not be reached.
     */
    const text = outcome.why === 'unconfigured'
      ? 'No game master is configured here (OPENROUTER_API_KEY is unset), so there is nobody '
        + 'to answer at the table. Travelling on the map still works.'
      : outcome.why === 'refused'
        ? `The game master could not be reached (${outcome.status}). Nothing at the table has changed.`
        : outcome.why === 'empty'
          ? 'The game master had nothing to say, twice. Nothing at the table has changed.'
          : 'The game master could not be reached in time. Nothing at the table has changed.'
    return NextResponse.json({
      text,
      source: 'unnarrated',
      /* Retrying is worth offering for everything but a missing key, which no
         amount of trying again will supply. */
      retryable: outcome.why !== 'unconfigured',
    })
  }

  /*
   * Order matters: work is stripped first and wins. See splitWorkRequest
   * for why — a dropped roll costs a flourish, a dropped WORK: would turn a
   * scene that was meant to contain real mathematics into one that only
   * talks about it.
   */
  const asked = splitWorkRequest(outcome.content)
  const declared = splitStakeRequest(asked.text)
  const { text, expression } = splitRollRequest(declared.text)

  /*
   * The offer, taken. Not re-picked — that is the point of the reorder. The
   * game master wrote its scene knowing this concept was coming, so handing
   * it a different task now would reintroduce the exact mismatch the order
   * was changed to remove.
   *
   * `wantWork` wins over the marker: the player asked, so whether the model
   * remembered to write `WORK:` is beside the point. That is the whole reason
   * the button exists.
   *
   * `!resolved` is already folded into `offer` being null on a dice turn.
   */
  const work = wantWork || asked.wantsWork ? offer : null

  /*
   * A stake declared, and a stake closed.
   *
   * Only one may be open, so a new declaration is dropped while one is live
   * rather than replacing it — a game master that could overwrite its own
   * deadline is back to having none. The prompt says so too; this is the
   * parser half of that, because a prompt is not a parser.
   */
  const stakeDeclared = !stake && !resolved ? declared.stake : null

  /*
   * And the resolution, reported so the CLIENT can mark the turn that declared
   * it. Written once, which is what stops a met stake being narrated on every
   * turn after the one it paid out on — `openStake` skips a stake that carries
   * an outcome.
   */
  const stakeResolved = stake && (stake.met || stake.expired)
    ? { turn: stake.turn, outcome: stake.met ? 'met' as const : 'expired' as const }
    : undefined

  /*
   * And the case where it asked and there was nothing: said, rather than left
   * to be inferred from a card that never arrives.
   *
   * Most regions have no authored subject, so this is the ordinary outcome in
   * most places and it used to be indistinguishable from the game master
   * simply not asking. The prompt now tells it when nothing is on offer, so
   * reaching here means it asked anyway — worth saying plainly, since the
   * alternative is a player who cannot tell a quiet scene from a broken one.
   */
  const note = !asked.wantsWork || offer
    ? undefined
    /* Two reasons the ask found nothing, and they are different facts about
       the table. Telling a player "nothing is authored here" when actually
       their own unanswered card is the blocker would send them to another
       region to fix a problem they are standing on. */
    : pending
      ? `The game master asked for another figure, but the one on ${pending.conceptName} is still `
        + 'unanswered, so nothing new was put on the table.'
      : `Nothing in ${region.name} has mathematics written for it yet, so there is no work to put `
        + 'on the table here. The scene stands; the map still works.'

  /*
   * A roll the GM asked for, rolled here. A malformed expression is dropped
   * rather than guessed at: the scene still stands, and inventing a reading
   * of something that did not parse would be the one dishonest thing this
   * route could do with dice.
   */
  let roll: TableTurn['roll'] | undefined
  /* `!work` rather than `!asked.wantsWork`: the condition was always "is
     there work on this turn", and with the button there are two ways for that
     to be true. One turn settles one thing. */
  if (expression && !resolved && !ruled && !work) {
    const parsed = parseRollExpression(expression)
    if (parsed) {
      const tags: Tag[] = parsed.map(p => ({
        name: p.name, tier: (p.tier || '') as Tier, against: p.against,
      }))
      const result = rollFor(tags, fairDraw)
      roll = {
        expression,
        dice: result.dice,
        results: result.results,
        total: result.total,
        reading: result.reading,
      }
    }
  }

  return NextResponse.json({
    text, roll, work, note, stake: stakeDeclared, stakeResolved, source: 'gm',
  })
}
