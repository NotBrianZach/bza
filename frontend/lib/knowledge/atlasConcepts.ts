import { MATHEMATICS } from '@/lib/concepts/atlas'
import { conceptHref } from '@/lib/concepts/offerings'
import { practisableConcepts } from '@/lib/concepts/tasks'
import type { KnownConcept } from './connections'

/** The atlas as the connections need it. Server only: it is the whole atlas. */
let known: Map<string, KnownConcept> | null = null

export function atlasConcepts(): Map<string, KnownConcept> {
  if (known) return known
  const ready = new Set(practisableConcepts(MATHEMATICS))
  known = new Map(MATHEMATICS.concepts.map(c => [c.id, {
    id: c.id, name: c.name, practiceHref: ready.has(c.id) ? conceptHref({ id: c.id, practisable: true }) : null,
  }]))
  return known
}
