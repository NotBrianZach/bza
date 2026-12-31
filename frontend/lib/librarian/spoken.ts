import type { Proposal } from '@/components/librarian/AddProposal'
import type { Offer } from './offers'

/** An answer as words alone, for keeping: its buttons work only while it is on screen. */
export function spoken(a: { content: string; additions: Proposal[]; offers: Offer[] }): string {
  const found = a.additions.map(p => (p.url ? `- [${p.title}](${p.url})` : `- ${p.title}`))
  return [a.content.trim(), found.length ? `Offered to add:\n\n${found.join('\n')}` : ''].filter(Boolean).join('\n\n') || (a.offers.length ? 'Here is what I found.' : 'No answer came back.')
}
