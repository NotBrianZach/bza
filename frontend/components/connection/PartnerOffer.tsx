'use client'

import { Repeat2 } from 'lucide-react'
import { djHomeLabel, suggestDjsForReply, SWITCHES_OFFERED, type Dj } from '@/lib/connection/djs'
import type { MediumId } from '@/lib/connection/types'

/**
 * "Somebody else knows this better" — shown under a row of medium tags.
 *
 * Shared by `ReplyCategories` and Common Thread's composer. It offers and never
 * swaps, and it is silent whenever the partner is at home in any one of the
 * asked media: see `suggestDjsForReply`.
 */
export default function PartnerOffer({ asked, dj, customDjs = [], onSwitchDj, lead, disabled }: {
  asked: MediumId[]
  /** The resolved partner, not `tuning.dj`: taking an offer is what makes one real. */
  dj?: Dj | null
  /** The player's own personas, so theirs can be offered first. */
  customDjs?: Dj[]
  onSwitchDj: (id: string) => void
  /** What the names are being offered for, ending in a colon. */
  lead: string
  disabled?: boolean
}) {
  const candidates = suggestDjsForReply(asked, dj ?? null, customDjs)
  const offered = candidates.slice(0, SWITCHES_OFFERED)
  // Counted rather than dropped: a silent cut would read as "these are the only three".
  const hidden = candidates.length - offered.length
  if (!dj || offered.length === 0) return null

  return (
    <div className="text-[11px] space-y-1 mt-2">
      <p className="text-gray-400 dark:text-gray-500">
        {/* What this partner DOES know. The asked media are already lit one line up. */}
        {dj.name} knows {djHomeLabel(dj)}. {lead}
      </p>
      <div className="flex items-center gap-1.5 flex-wrap">
        {offered.map(d => (
          <button
            key={d.id}
            onClick={() => onSwitchDj(d.id)}
            disabled={disabled}
            title={d.is}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border transition-colors disabled:opacity-50 ${
              d.custom
                ? 'border-gray-400 dark:border-gray-400 text-gray-800 dark:text-gray-100 font-medium'
                : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-gray-400 dark:hover:border-gray-500'
            }`}
          >
            <Repeat2 size={11} />
            {d.name}
            <span className="text-gray-400 dark:text-gray-500">{d.custom ? 'yours' : d.from}</span>
          </button>
        ))}
        {hidden > 0 && (
          <span className="text-gray-400 dark:text-gray-500">+{hidden} more in Your partner</span>
        )}
      </div>
    </div>
  )
}
