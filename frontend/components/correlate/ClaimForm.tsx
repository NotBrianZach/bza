'use client'

import { Link2, Loader2 } from 'lucide-react'
import type { CorrelationTurn } from '@/lib/correlate/types'
import { VoiceHint } from './VoiceBar'

/**
 * Claim that two exchanges rhyme, and say what runs through both.
 *
 * Opened FROM a turn, which is what fixes one half of the pair — so the form
 * only has to ask for the other half and the reason, and the reason is the
 * claim. That is why this takes `fromIndex` as a number rather than a turn id to
 * look up: by the time the form is open the caller has already resolved which
 * end is fixed, and handing it the graph would be handing it a second way to
 * answer a question that is already answered.
 *
 * `candidates` is likewise pre-filtered rather than filtered here. Which turns
 * may be the other end is a rule about the game — legal, earlier, not itself —
 * and it is the board that knows the path; a form that re-derived it would be a
 * second copy of that rule, free to disagree with the one the server enforces.
 */
export default function ClaimForm({
  fromIndex,
  candidates,
  selectedId,
  onSelect,
  note,
  onNoteChange,
  onSubmit,
  onCancel,
  submitting,
  voicePhrase,
  accentRing,
  accentBg,
  accentChip,
  accentText,
}: {
  /** 1-based turn number of the fixed end, for the heading. */
  fromIndex: number
  /** Every turn allowed to be the other end, already filtered by the board. */
  candidates: CorrelationTurn[]
  selectedId: string | null
  onSelect: (id: string) => void
  note: string
  onNoteChange: (next: string) => void
  onSubmit: () => void
  onCancel: () => void
  submitting: boolean
  /** The spoken form of this control, or null when voice is not listening. */
  voicePhrase: string | null
  accentRing: string
  accentBg: string
  accentChip: string
  accentText: string
}) {
  return (
    <div className={`mb-6 rounded-2xl border ${accentRing} ${accentBg} p-4`}>
      <p className="flex items-center gap-1.5 text-xs font-medium text-gray-700 dark:text-gray-200 mb-1">
        <Link2 size={13} className={accentText} />
        Turn {fromIndex} rhymes with…
      </p>
      <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed mb-3">
        Point at an earlier exchange and say what runs through both. This is the one
        thing here you can be straightforwardly right about — and it is ruled on
        squarely rather than generously, so name the thread you actually see.
      </p>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {candidates.map(t => (
          <button
            key={t.id}
            onClick={() => onSelect(t.id)}
            className={`text-[11px] px-2 py-1 rounded-full transition-colors ${
              selectedId === t.id
                ? `${accentChip} font-medium`
                : 'bg-white/70 text-gray-600 hover:bg-white dark:bg-gray-800/70 dark:text-gray-300 dark:hover:bg-gray-800'
            }`}
          >
            {/* `move_offering` is nullable — a turn whose move was a set or a
                guess carries none. Unreachable from this form, which no puzzle
                game renders, but the fallback is the board's own wording for the
                same gap rather than a new one. */}
            turn {t.turn_index + 1} · {t.reply_offering?.title ?? t.move_offering?.title ?? 'a move'}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={note}
        onChange={e => onNoteChange(e.target.value)}
        disabled={submitting}
        maxLength={400}
        placeholder="What runs through both of them?"
        className="w-full mb-3 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 disabled:opacity-50"
      />
      <div className="flex items-center gap-2">
        <button
          onClick={onSubmit}
          disabled={submitting || !selectedId || !note.trim()}
          className="flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-full bg-gray-900 text-white hover:bg-gray-700 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300 transition-colors disabled:opacity-40"
        >
          {submitting ? <Loader2 size={11} className="animate-spin" /> : <Link2 size={11} />}
          Claim it
        </button>
        <button
          onClick={onCancel}
          className="text-[11px] text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
        >
          Never mind
        </button>
        {!selectedId && (
          <p className="text-[11px] text-gray-400 dark:text-gray-500">Pick an earlier turn.</p>
        )}
        <VoiceHint phrase={voicePhrase} />
      </div>
    </div>
  )
}
