'use client'

import { ArrowLeft, Flag, Hourglass, Loader2, Pencil, Share2, Shuffle } from 'lucide-react'
import { getGame } from '@/lib/connection/games'
import type { ConnectionGame, ConnectionSession, ConnectionTurn } from '@/lib/connection/types'

/**
 * The top of the board: where you are, what the rules are, and the two things
 * you can do to the game as a whole.
 *
 * Takes `session` and `game` whole rather than a dozen scalars off them. The
 * alternative was tried and it is worse here than the plumbing suggests: a
 * header's job IS to render a session under a game, so `title`, `mode`,
 * `turn_limit` and `share_token` arriving separately would be four props that
 * must stay mutually consistent to mean anything, and nothing would hold them
 * to it. The handlers and flags below are passed individually because those are
 * genuinely the board's business and not the session's.
 *
 * `game` is the BRANCH's game and `session.mode` is where it started — both are
 * needed, and the difference is what keeps the chip honest. A player looking at
 * "Embodiment" on a session their library calls Tag should be able to see why
 * from here rather than from the log.
 */
export default function BoardHeader({
  session,
  game,
  boundaries,
  accentChip,
  isOver,
  turnsLeft,
  outOfTurns,
  hasTurns,
  sharing,
  onShare,
  closing,
  onFinish,
  onBack,
  renaming,
  draftTitle,
  onDraftTitle,
  onStartRename,
  onCommitRename,
  onCancelRename,
}: {
  session: ConnectionSession
  /** The branch's game, not the session's. See the note above. */
  game: ConnectionGame
  /**
   * Every place this branch switched game, for the "started as" marker and its
   * tooltip. Empty in a game nobody switched, which is every turn of most games
   * — drawing the marker on all of them would make the real ones invisible.
   */
  boundaries: { turn: ConnectionTurn; from: string; to: string }[]
  accentChip: string
  isOver: boolean
  /** Turns remaining, or null when the game has no limit. */
  turnsLeft: number | null
  outOfTurns: boolean
  /** Whether anything has been played — both controls are furniture before that. */
  hasTurns: boolean
  sharing: boolean
  /**
   * Copies when there is already a token and creates one when there is not. One
   * handler, because the button is one button and the distinction is the
   * session's to make; the revoke lives in `ShareBar`, deliberately away from
   * the thing you reach for when you want Copy.
   */
  onShare: () => void
  closing: boolean
  onFinish: () => void
  onBack: () => void
  renaming: boolean
  draftTitle: string
  onDraftTitle: (next: string) => void
  onStartRename: () => void
  onCommitRename: () => void
  onCancelRename: () => void
}) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6">
      <div className="min-w-0">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors mb-2">
          <ArrowLeft size={14} /> All games
        </button>
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          {/* Editable in place, because a game is a playlist and the one thing
              you do to a playlist is rename it. A pencil beside a heading is a
              smaller affordance than a settings panel for a single string, and
              the heading is already where the eye goes. */}
          {renaming ? (
            <form
              onSubmit={e => { e.preventDefault(); onCommitRename() }}
              className="flex items-center gap-1.5 min-w-0 w-full sm:w-auto"
            >
              <input
                autoFocus
                value={draftTitle}
                onChange={e => onDraftTitle(e.target.value)}
                onBlur={() => onCommitRename()}
                onKeyDown={e => { if (e.key === 'Escape') { onCancelRename() } }}
                maxLength={120}
                aria-label="Game name"
                className="w-full text-2xl font-bold bg-transparent border-b-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-gray-500 min-w-0"
              />
            </form>
          ) : (
            <h1 className="group flex items-center gap-1.5 text-2xl font-bold text-gray-900 dark:text-gray-100 min-w-0 max-w-full">
              {/* `title` so the full name is recoverable on hover once it has
                  been cut. It is cut often: measured against the production
                  stylesheet, a 390px viewport leaves this box 222px, which is
                  about twenty characters.
                  No `min-w-0` here, and an earlier version of this had one
                  with a comment calling it load-bearing. It was not —
                  `truncate` sets `overflow: hidden`, and an overflow other
                  than visible already zeroes a flex item's automatic minimum
                  size, so truncation was never the broken part. */}
              <span className="truncate" title={session.title}>{session.title}</span>
              <button
                onClick={() => onStartRename()}
                title="Rename this game"
                aria-label="Rename this game"
                // Always visible on touch, where there is no hover to reveal
                // it — an affordance that only appears on hover is absent on a
                // phone, which is the case this whole change is about.
                className="flex-shrink-0 text-gray-300 dark:text-gray-600 hover:text-gray-600 dark:hover:text-gray-300 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all"
              >
                <Pencil size={14} />
              </button>
            </h1>
          )}
          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${accentChip}`}>{game.name}</span>
          {/* The game this branch became, not the one the session is filed
              under. Saying where it started is what keeps the chip honest: a
              player looking at "Embodiment" on a session their library calls
              Tag should be able to see why from here rather than from the log. */}
          {boundaries.length > 0 && (
            <span
              title={boundaries
                .map(b => `turn ${b.turn.turn_index + 1}: ${getGame(b.from)?.name ?? b.from} → ${getGame(b.to)?.name ?? b.to}`)
                .join(' · ')}
              className="flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500"
            >
              <Shuffle size={10} />
              started as {getGame(session.mode)?.name ?? session.mode}
            </span>
          )}
          {isOver && <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400">Finished</span>}
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          An offering here is {game.offeringIs.toLowerCase()}. {game.pieces.constraint}
        </p>
        {/* The countdown, as a sentence rather than a bare number: "4 left of
            12" is what a player needs to pace against, and the second clause is
            what makes a branch feel expensive — which is the point of a limit. */}
        {turnsLeft !== null && !isOver && (
          <p className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mt-1.5">
            <Hourglass size={12} className="flex-shrink-0" />
            {turnsLeft === 0
              ? `All ${session.turn_limit} turns played.`
              : `${turnsLeft} turn${turnsLeft === 1 ? '' : 's'} left of ${session.turn_limit} — a branch spends one too.`}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Sharing stays available on a finished game — a closed chain with its
            closing reading is the most shareable thing this section makes. */}
        {/* Two labels, and `share_token` picks. A new game is private, so the
            first press of this button is what makes the link — "Share", one
            click, link on the clipboard. Once there is a token it reads "Copy
            link" and only copies. The revoke is in the bar below — see
            `onShare` and `ShareBar`.

            That both labels already existed is why private-by-default cost
            nothing here: this header was written for a game with no token
            before any game could have none. */}
        {hasTurns && (
          <button
            onClick={onShare}
            disabled={sharing}
            title={session.share_token
              ? 'Copy the read-only link to this chain'
              : 'Make a read-only link anyone can open'}
            aria-label={session.share_token ? 'Copy the share link' : 'Share this game'}
            className="btn btn-secondary text-sm flex items-center gap-1.5 disabled:opacity-50"
          >
            {sharing ? <Loader2 size={14} className="animate-spin" /> : <Share2 size={14} />}
            {/* Icon only on a narrow screen. Two labelled buttons are about
                160px, which on a 390px viewport is most of what the title had
                to live in — and the icons are the recognisable part anyway.
                `aria-label` above carries the name once the text is gone. */}
            <span className="hidden sm:inline">{session.share_token ? 'Copy link' : 'Share'}</span>
          </button>
        )}
        {!isOver && hasTurns && (
          <button
            onClick={onFinish}
            disabled={closing}
            title={outOfTurns
              ? 'Out of turns. Close it and find out what it was.'
              : 'End this game and find out what it was'}
            className={`text-sm flex items-center gap-1.5 disabled:opacity-50 ${
              // Emphasised only once the turns have run out, because that is
              // the one moment closing is the *only* thing left to do. Before
              // then it is one option among several and should not look like
              // the call to action.
              outOfTurns ? 'btn btn-primary' : 'btn btn-secondary'
            }`}
            aria-label={outOfTurns ? 'Close this game' : 'Finish this game'}
          >
            {closing ? <Loader2 size={14} className="animate-spin" /> : <Flag size={14} />}
            {/* Kept visible while closing even on mobile: it is the one state
                where the label is news rather than decoration, and the button
                is disabled anyway so nothing is competing for the room. */}
            <span className={closing ? '' : 'hidden sm:inline'}>
              {closing ? 'Closing…' : outOfTurns ? 'Close it' : 'Finish'}
            </span>
          </button>
        )}
      </div>
    </div>
  )
}
