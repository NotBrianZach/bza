import type { Offer } from './offers'

/**
 * Starting something from the chat: a game, or practice on a topic.
 *
 * Same bargain as the other offers: the model names it, the server checks it
 * exists, and nothing starts until the reader presses the button. Pure, with
 * the registries passed in, so it is tested directly; playCatalog.ts reads them.
 */

export interface PlayableGame {
  id: string
  name: string
  tagline: string
  /** Where it is played, or null for a connection game, which has to be created. */
  href: string | null
  /** Names of the atlas concepts it makes you use, from the game registry. */
  exercises?: string[]
}
export interface PracticeTopic {
  id: string
  name: string
  subjectId: string
  subjectName: string
}

type GameOffer = Extract<Offer, { kind: 'game' }>
type PracticeOffer = Extract<Offer, { kind: 'practice' }>

export const GAME_TOOL = 'propose_game'
export const PRACTICE_TOOL = 'propose_practice'

export function playTools(games: PlayableGame[]): unknown[] {
  return [
    {
      type: 'function',
      function: {
        name: GAME_TOOL,
        description: 'Offer to start a game. This does NOT start it: it draws a button that does.',
        parameters: {
          type: 'object',
          properties: { game: { type: 'string', enum: games.map(g => g.id) } },
          required: ['game'],
          additionalProperties: false,
        },
      },
    },
    {
      type: 'function',
      function: {
        name: PRACTICE_TOOL,
        description:
          'Offer a maths practice session on one topic. This does NOT start it: it draws a button '
          + 'that opens the practice page there. The topic is checked against what has problems.',
        parameters: {
          type: 'object',
          properties: {
            topic: { type: 'string', description: 'A concept or subject, for example "long division" or "Plane geometry".' },
          },
          required: ['topic'],
          additionalProperties: false,
        },
      },
    },
  ]
}

export function describePlay(games: PlayableGame[]): string {
  return [
    'GAMES AND PRACTICE.',
    `Asked to play something, call ${GAME_TOOL}. If they did not say which, pick the one that suits `
    + 'what they said, or Tag, and mention one other. The games are:',
    ...games.map(g => `- ${g.id}: ${g.name}. ${g.tagline}`),
    `Asked to practise maths, or what to practise next, call ${PRACTICE_TOOL} with one topic. If they `
    + 'named a topic, offer that one, even if it is listed as blocked: the page lets them open it. '
    + 'Say what it rests on if that helps. If they did not, choose one listed above as available. It '
    + 'is mathematics only: for anything else, offer flashcards.',
    'Call the tool instead of asking whether to: the button is the question, and ignoring it costs '
    + 'them nothing. If no topic has the name they used, offer the one that covers it.',
    'Neither starts until they press the button, so never say it has.',
  ].join('\n')
}

/** Which game uses which idea. True for everyone, so it is said signed out as well. */
export function describeExercises(games: PlayableGame[]): string {
  const listed = games.filter(g => g.exercises?.length)
  if (!listed.length) return ''
  return [
    'WHICH GAMES USE WHICH IDEAS. Asked what to play for a topic, answer from this list and nothing else:',
    ...listed.map(g => `- ${g.name} (${g.href}): ${g.exercises!.join(', ')}`),
    'Playing is not scored and does not show that they have mastered anything.',
  ].join('\n')
}

export function gameOffer(id: string, games: PlayableGame[]): GameOffer | null {
  const plain = (t: string) => t.trim().toLowerCase()
  const g = games.find(x => plain(x.id) === plain(id) || plain(x.name) === plain(id))
  return g ? { kind: 'game', id: g.id, name: g.name, tagline: g.tagline, href: g.href } : null
}

/** Words that say what a topic is about, with a plural and its singular alike. */
const words = (t: string) => (t.toLowerCase().match(/[a-z0-9]+/g) ?? [])
  .filter(w => !['the', 'a', 'an', 'of', 'and', 'in', 'to', 'with', 'by', 'for', 'on'].includes(w))
  .map(w => (w.length > 3 ? w.replace(/ies$/, 'y').replace(/s$/, '') : w))

/**
 * The topic they mean, or the nearest ones to choose from.
 *
 * A near miss is handed back rather than taken: practising the wrong thing
 * looks just like practising the right one.
 */
export function practiceOffer(
  topic: string, topics: PracticeTopic[],
): { offer: PracticeOffer } | { near: string[] } {
  const want = words(topic)
  if (!want.length) return { near: [] }
  const link = (t: PracticeTopic, whole: boolean): { offer: PracticeOffer } => ({
    offer: {
      kind: 'practice',
      name: whole ? t.subjectName : t.name,
      subject: t.subjectName,
      href: `/learn?tab=practice&subject=${encodeURIComponent(t.subjectId)}`
        + (whole ? '' : `&concept=${encodeURIComponent(t.id)}`),
    },
  })
  const same = (t: string) => { const w = words(t); return w.length === want.length && want.every(x => w.includes(x)) }
  const exact = topics.find(t => same(t.name) || same(t.id))
  if (exact) return link(exact, false)
  const subject = topics.find(t => same(t.subjectName) || same(t.subjectId))
  if (subject) return link(subject, true)

  const holds = topics.filter(t => { const w = words(t.name); return want.every(x => w.includes(x)) })
  if (holds.length === 1) return link(holds[0], false)
  const shared = (t: PracticeTopic) => words(`${t.name} ${t.subjectName}`).filter(w => want.includes(w)).length
  const near = holds.length ? holds
    : topics.filter(t => shared(t) > 0).sort((a, b) => shared(b) - shared(a))
  return { near: near.slice(0, 8).map(t => t.name) }
}

/**
 * Buttons for an answer that named something to start and offered nothing.
 *
 * Asked to practise, the model sometimes describes the topic and asks whether
 * to open it. So what it names in bold, in quotes or as a link is read off the
 * answer, only when they asked, and only where the name is exactly a real one.
 */
export function namedOffers(
  asked: string, answer: string, games: PlayableGame[], topics: PracticeTopic[],
): Offer[] {
  const practise = /\b(practi[cs]\w*|drills?|exercises?)\b/i.test(asked)
  const play = /\b(play\w*|games?)\b/i.test(asked)
  if (!practise && !play) return []
  const names = [...answer.matchAll(/\*\*([^*\n]{2,60})\*\*|["“]([^"”\n]{2,60})["”]|\[([^\]\n]{2,60})\]\(/g)]
    .map(m => (m[1] ?? m[2] ?? m[3]).replace(/[.,:;!?]+$/, '').trim())
  const out: Offer[] = []
  for (const name of names) {
    const topic = practise && topics.find(t => t.name.toLowerCase() === name.toLowerCase())
    const found = topic ? practiceOffer(topic.name, topics) : null
    const offer = found && 'offer' in found ? found.offer : play ? gameOffer(name, games) : null
    if (offer && !out.some(o => 'name' in o && o.name === offer.name)) out.push(offer)
    if (out.length === 2) break
  }
  return out
}
