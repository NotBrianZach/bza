import { sameWork } from './readingList'

/**
 * Things the librarian can offer besides a text: flashcards, a feed, and, from
 * play.ts, a game or practice.
 *
 * Same bargain as `propose_addition`. The model proposes, the server checks,
 * and nothing happens until the reader presses the button. Pure, so it is
 * tested directly; findFeed.ts is the half that needs the network.
 */

export interface CardDraft { front: string; back: string }

export type Offer =
  | { kind: 'flashcards'; bookId: number; bookTitle: string; cards: CardDraft[] }
  | { kind: 'feed'; url: string; label: string; entries: number | null }
  /** `href` is null for a connection game, which is created when it starts. */
  | { kind: 'game'; id: string; name: string; tagline: string; href: string | null }
  | { kind: 'practice'; name: string; subject: string; href: string }

export const CARDS_TOOL = 'propose_flashcards'
export const FEED_TOOL = 'propose_feed'
export const MAX_CARDS = 20
export const MAX_OFFERS = 6

export function offerTools(): unknown[] {
  return [
    {
      type: 'function',
      function: {
        name: CARDS_TOOL,
        description:
          'Offer flashcards for a book in their library. This does NOT save them: it shows the '
          + 'cards with a button. Every card belongs to a book, so name one they own.',
        parameters: {
          type: 'object',
          properties: {
            book: { type: 'string', description: 'The title of the book, as it is in their library.' },
            cards: {
              type: 'array',
              description: `Up to ${MAX_CARDS} cards. One fact each, answerable without seeing the others.`,
              items: {
                type: 'object',
                properties: {
                  front: { type: 'string', description: 'The question.' },
                  back: { type: 'string', description: 'The answer, short. LaTeX goes in $...$.' },
                },
                required: ['front', 'back'],
                additionalProperties: false,
              },
            },
          },
          required: ['book', 'cards'],
          additionalProperties: false,
        },
      },
    },
    {
      type: 'function',
      function: {
        name: FEED_TOOL,
        description:
          'Offer a feed for their home page. This does NOT add it: it draws a button. The address '
          + 'is checked first, and a site\'s own address will do if you do not know its feed.',
        parameters: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: 'An RSS or Atom address, a website, or feed://hn, feed://4chan/<board>. Not Reddit.',
            },
            label: { type: 'string', description: 'What to call it.' },
          },
          required: ['url', 'label'],
          additionalProperties: false,
        },
      },
    },
  ]
}

export function describeOffers(): string {
  return [
    'FLASHCARDS AND FEEDS.',
    `Asked for flashcards, call ${CARDS_TOOL} with the cards. Do not write them out in your answer `
    + 'as well: they are shown with a button that saves them. You cannot see the pages of a book '
    + 'from here, so make cards from what is in this conversation, from the summaries and concepts '
    + 'above, or from what you reliably know of the subject, and say which. If it is not clear which '
    + 'book they mean, ask.',
    `Asked to follow a site, blog or podcast, call ${FEED_TOOL}. It puts a button that `
    + 'adds the feed to My Feeds on their home page. Offer a feed only when they want one. '
    + 'Reddit feeds are not available in this app: do not suggest one, and if asked, say so.',
    'Neither is done until they press the button, so never say it has been.',
  ].join('\n\n')
}

/** The one book on the shelf this title means, or null if none or several. */
export function resolveBook(
  title: string,
  shelf: { id: number; title: string }[],
): { id: number; title: string } | null {
  const plain = (t: string) => t.trim().toLowerCase()
  if (!plain(title)) return null
  const exact = shelf.filter(b => plain(b.title) === plain(title))
  if (exact.length) return exact[0]
  const near = shelf.filter(b => sameWork({ title }, b) || sameWork(b, { title }))
  return near.length === 1 ? near[0] : null
}

/** Usable cards only: both sides filled, no repeats, capped. */
export function cleanCards(raw: unknown): CardDraft[] {
  if (!Array.isArray(raw)) return []
  const out: CardDraft[] = []
  for (const c of raw) {
    const front = typeof c?.front === 'string' ? c.front.trim().slice(0, 1000) : ''
    const back = typeof c?.back === 'string' ? c.back.trim().slice(0, 2000) : ''
    if (!front || !back || out.some(o => o.front.toLowerCase() === front.toLowerCase())) continue
    out.push({ front, back })
    if (out.length >= MAX_CARDS) break
  }
  return out
}
