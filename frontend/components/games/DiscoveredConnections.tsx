'use client'

import { useEffect, useState } from 'react'
import { readOffers, clearOffers, type OfferingCheck } from '@/lib/games/offerOutbox'

/**
 * Connections found in Sequencebreaker's Link Atlas, shaped as correlation-game
 * offerings and waiting to be used.
 *
 * Read and NOT cleared on mount — see `readOffers`. A practice record is spent
 * once shown; a discovery is something the player may still want to carry into a
 * game, so clearing is an explicit action.
 *
 * ── IT DOES NOT POST, AND SAYS SO ─────────────────────────────────────────
 *
 * Posting needs a live `sessionId` and the caller's credentials, and which
 * correlate session a discovery belongs in is the player's choice. So this links
 * to /play rather than pretending to send anything. A button labelled "send"
 * that dropped the offering into whatever session happened to be newest would be
 * worse than no button.
 *
 * Entries that fail `checkOffering` are shown with their reasons rather than
 * hidden. The producer is a static bundle on a shared origin, versioned apart
 * from this file; a silently dropped entry would read as "the game found nothing"
 * when the truth is "the queue holds something this build cannot use".
 */
export default function DiscoveredConnections() {
  const [found, setFound] = useState<OfferingCheck[] | null>(null)

  useEffect(() => { setFound(readOffers()) }, [])

  if (!found?.length) return null

  const ok = found.filter(f => !f.problems.length)
  const bad = found.filter(f => f.problems.length)

  return (
    <>
      <h2>Connections you found</h2>
      <p>
        {found.length} {found.length === 1 ? 'connection' : 'connections'} from the Link Atlas, each
        written as a composed offering in the <strong>theorem</strong> medium — a derivation is
        ordered concrete steps, which is what a composed offering has to carry.
      </p>
      <ul>
        {ok.map(f => (
          <li key={`${f.offering.meta.a_number_from}-${f.offering.meta.a_number_to}`}>
            <strong>{f.offering.composed.title}</strong>
            <br />
            <small>
              {f.offering.framing} · <em>{f.offering.claimedRelation}</em> ·{' '}
              {String(f.offering.meta.transform)} of {String(f.offering.meta.witness)}
            </small>
          </li>
        ))}
      </ul>

      {bad.length > 0 && (
        <p>
          <small>
            {bad.length} queued {bad.length === 1 ? 'entry' : 'entries'} cannot be used by this
            build: {bad[0].problems[0]}
            {bad.length > 1 ? ', and others.' : '.'}
          </small>
        </p>
      )}

      <p>
        Take one into <a href="/play">the correlation games</a> and answer it in another medium.
        Nothing is sent from here — which session a connection belongs in is yours to choose.{' '}
        <button type="button" onClick={() => { clearOffers(); setFound([]) }}>
          Clear the list
        </button>
      </p>
    </>
  )
}
