import { conceptById, gatingPrerequisitesOf, interferenceReason, interferesWith } from './registry'
import { conceptStrength, emptyStrength, MASTERY_FLOOR, type StrengthTable } from './scheduling'
import type { ConceptOntology } from './types'

/**
 * What the graph says about this learner and this problem, for a tutor to read.
 *
 * It informs a hint and decides nothing: the verifier rules, and the scheduler
 * chooses. "Not practised here" is said in those words, because no record of a
 * skill is not evidence that it is missing.
 */
export function standing(o: ConceptOntology, table: StrengthTable, id: string, now: number): string {
  if (conceptStrength(o, table, id, now) >= MASTERY_FLOOR) return 'solid, shown unaided'
  const points = (conceptById(o, id)?.knowledgePoints ?? []).map(p => table[p.id] ?? emptyStrength(p.id))
  if (points.some(p => p.unaidedSuccesses > 0)) return 'shown unaided in part, or a while ago'
  if (points.some(p => p.assistedSuccesses > 0)) return 'only done with help so far'
  if (points.some(p => p.failures > 0)) return 'tried, not right yet'
  return 'not practised here, so unknown'
}

export function learnerCard(o: ConceptOntology, table: StrengthTable, conceptId: string, now: number): string {
  const concept = conceptById(o, conceptId)
  if (!concept) return ''
  const name = (id: string) => conceptById(o, id)?.name ?? id
  const needs = gatingPrerequisitesOf(o, conceptId)
  const mixed = interferesWith(o, conceptId).slice(0, 3)
  return [
    `WHAT THIS LEARNER HAS SHOWN, from practice that was checked:`,
    `- This problem is on ${concept.name}: ${standing(o, table, conceptId, now)}.`,
    ...needs.map(id => `- It rests on ${name(id)}: ${standing(o, table, id, now)}.`),
    ...mixed.map(id => {
      const why = interferenceReason(o, conceptId, id)
      return `- People often confuse it with ${name(id)}${why ? `: ${why.slice(0, 240)}` : ''}.`
    }),
    `Use this to choose where to start and how much to say. If their working goes wrong at something they have only done with help, begin there. Do not re-teach what is solid. "Unknown" does not mean they cannot do it. Judge the working by what it says, never by this record, and do not recite the record to them.`,
  ].join('\n')
}
