import { ONTOLOGIES } from '@/lib/concepts/ontology'
import { practisableConcepts } from '@/lib/concepts/tasks'
import { GAME_LIST } from '@/lib/connection/games'
import { gameHref, HOSTED_GAMES, RPG_MODE } from '@/lib/games/registry'
import { atlasConcepts } from '@/lib/knowledge/atlasConcepts'
import type { PlayableGame, PracticeTopic } from './play'

/** Every game that can be started, from the registries that define them. */
export const PLAYABLE_GAMES: PlayableGame[] = [
  ...GAME_LIST.map(g => ({ id: g.id, name: g.name, tagline: g.tagline, href: null })),
  ...HOSTED_GAMES.map(g => ({ id: g.slug, name: g.name, tagline: g.tagline, href: gameHref(g.slug),
    exercises: g.conceptIds.flatMap(id => atlasConcepts().get(id)?.name ?? []) })),
  { id: 'rpg', name: RPG_MODE.name, tagline: RPG_MODE.tagline, href: RPG_MODE.href },
]

/** Every concept with a problem to serve. Not the whole atlas: most of that is only mapped. */
export function practiceTopics(): PracticeTopic[] {
  return ONTOLOGIES.flatMap(o => {
    const served = new Set(practisableConcepts(o))
    return o.concepts.filter(c => served.has(c.id)).map(c => ({
      id: c.id, name: c.name, subjectId: o.subject.id, subjectName: o.subject.name,
    }))
  })
}
