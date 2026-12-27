'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Check, Layers, Loader2, Rss } from 'lucide-react'
import type { Offer } from '@/lib/librarian/offers'
import { emitFeedsChanged } from '@/lib/libraryEvents'
import { isFeedPinned, pinFeed } from '@/lib/pinnedFeeds'
import { flashcardQueries } from '@/lib/queries/flashcards'

/** Flashcards and feeds the librarian offered, each with the button that does it. */
export default function LibrarianOffers({ offers }: { offers?: Offer[] }) {
  return (
    <>
      {offers?.map((o, i) => o.kind === 'feed'
        ? <FeedOffer key={o.url} offer={o} />
        : <CardsOffer key={`${o.bookId}-${i}`} offer={o} />)}
    </>
  )
}

const BOX = 'mt-1.5 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/30 px-2.5 py-2 text-xs text-left'
const BUTTON = 'mt-2 inline-flex min-h-[36px] items-center gap-1.5 font-medium px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 transition-colors'
const DONE = 'mt-2 flex items-center gap-2 text-green-700 dark:text-green-400'
const LINK = 'font-medium text-indigo-600 dark:text-indigo-400 hover:underline'

function CardsOffer({ offer }: { offer: Extract<Offer, { kind: 'flashcards' }> }) {
  /** Cards the reader has unticked. Everything is kept unless they say so. */
  const [dropped, setDropped] = useState<number[]>([])
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle')
  const [error, setError] = useState('')
  const kept = offer.cards.filter((_, i) => !dropped.includes(i))

  const save = async () => {
    setState('busy')
    setError('')
    try {
      await flashcardQueries.createMany(offer.bookId, kept)
      setState('done')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save those cards')
      setState('idle')
    }
  }

  return (
    <div className={BOX}>
      <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">Flashcards · {offer.bookTitle}</p>
      <ul className="mt-1.5 space-y-1.5 max-h-72 overflow-y-auto">
        {offer.cards.map((c, i) => (
          <li key={i}>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 flex-shrink-0"
                checked={!dropped.includes(i)}
                disabled={state !== 'idle'}
                onChange={() => setDropped(d => (d.includes(i) ? d.filter(x => x !== i) : [...d, i]))}
              />
              <span className="min-w-0 break-words">
                <span className="block font-medium text-gray-800 dark:text-gray-100">{c.front}</span>
                <span className="block text-gray-600 dark:text-gray-300">{c.back}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      {state === 'done' ? (
        <p className={DONE}>
          <Check size={12} /> {kept.length} saved <Link href="/quiz" className={LINK}>Review them →</Link>
        </p>
      ) : (
        <button onClick={save} disabled={state === 'busy' || !kept.length} className={BUTTON}>
          {state === 'busy' ? <Loader2 size={12} className="animate-spin" /> : <Layers size={12} />}
          Save {kept.length} flashcard{kept.length === 1 ? '' : 's'}
        </button>
      )}
      {error && <p className="mt-1.5 text-amber-700 dark:text-amber-400">{error}</p>}
    </div>
  )
}

function FeedOffer({ offer }: { offer: Extract<Offer, { kind: 'feed' }> }) {
  const [state, setState] = useState<'idle' | 'had' | 'added'>('idle')
  // After mount, because the list of feeds lives in this browser.
  useEffect(() => { if (isFeedPinned(offer.url)) setState('had') }, [offer.url])

  return (
    <div className={BOX}>
      <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{offer.label}</p>
      <p className="mt-0.5 break-all text-gray-600 dark:text-gray-300">
        {offer.url.replace(/^https?:\/\/(www\.)?/, '')}{offer.entries ? ` · ${offer.entries} recent items` : ''}
      </p>
      {state === 'idle' ? (
        <button
          onClick={() => { pinFeed(offer.label, offer.url); emitFeedsChanged(); setState('added') }}
          className={BUTTON}
        >
          <Rss size={12} /> Add to My Feeds
        </button>
      ) : (
        <p className={DONE}>
          <Check size={12} /> {state === 'had' ? 'Already in My Feeds' : 'Added to My Feeds'}
          <Link href="/" className={LINK}>Home →</Link>
        </p>
      )}
    </div>
  )
}
