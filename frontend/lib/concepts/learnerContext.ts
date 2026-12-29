import { readerPassages } from '@/lib/knowledge/store'
import { MATHEMATICS } from './atlas'
import { learnerCard } from './learnerCard'
import { conceptById } from './registry'
import { loadStrengths } from './store'

/** The learner's card and what they have kept on this concept. Never throws: help without it is still help. */
export async function learnerContext(userId: string | null, conceptId: unknown): Promise<string> {
  const concept = userId && typeof conceptId === 'string' ? conceptById(MATHEMATICS, conceptId) : null
  if (!userId || !concept) return ''
  const [strengths, passages] = await Promise.all([
    loadStrengths(userId).catch(e => { console.error('[learner card] strengths not read:', e); return null }),
    readerPassages(userId, concept.name),
  ])
  return [strengths && learnerCard(MATHEMATICS, strengths, concept.id, Date.now()), passages].filter(Boolean).map(s => `\n\n${s}`).join('')
}
