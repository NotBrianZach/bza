'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Loader2, Pencil, Plus, Shuffle, Trash2 } from 'lucide-react'
import { track } from '@/lib/analytics'
import { timeAgo } from '@/lib/timeAgo'
import { correlateQueries, fetchAvailableMedia } from '@/lib/queries/correlate'
import { ACCENT_CLASSES, getGame } from '@/lib/correlate/games'
import { openingGames } from '@/lib/correlate/switching'
import { getMedium, resolveMedia } from '@/lib/correlate/media'
import type { CorrelationSession, MediumId } from '@/lib/correlate/types'
import { getSetRequest } from '@/lib/setStore'

/**
 * Correlation games, on the front page.
 *
 * This used to be a pill in the header, which is where features go to be ignored.
 * It is a strip here, matching how "Due for revisit" presents, and it participates
 * in the home layout machinery so anyone who does not want it can hide or reorder
 * it like any other section.
 *
 * Games in progress come first, because a half-finished chain is a stronger
 * invitation than an empty one. Then every game that opens on a scene of its
 * own — `openingGames()`, which is five.
 *
 * DERIVED, NOT LISTED. This read a hard-coded FEATURED_GAME_IDS of four, which
 * had gone stale twice: once offering cold starts to games that had become
 * switch-into variants, and once by omitting Navigation, which opens on a scene
 * of its own and simply never appeared here. `openingGames()` answers the same
 * question from `canSwitch`, so it cannot drift and a twelfth game arrives by
 * existing.
 *
 * The six VARIANTS are deliberately still not here. They are the same exchange
 * under different rules, and switching.ts works out why eleven flat cards read
 * as eleven unrelated games — that is what /play is for, which is also why the
 * link to it now says Browse.
 */
/** The order listSessions() returns, so a restored card lands back in its place. */
const byRecency = (a: CorrelationSession, b: CorrelationSession) =>
  b.updated_at.localeCompare(a.updated_at)

export default function CorrelationGamesSection({
  isAuthenticated,
}: {
  isAuthenticated: boolean | null
}) {
  const router = useRouter()
  const [sessions, setSessions] = useState<CorrelationSession[]>([])
  const [media, setMedia] = useState<MediumId[]>(['music'])
  const [starting, setStarting] = useState<string | null>(null)
  const [error, setError] = useState('')
  // The last game sent to the trash, kept only to offer an undo. Nothing on the
  // front page lists the trash itself — that is /play's job.
  const [trashed, setTrashed] = useState<CorrelationSession | null>(null)
  /** The card being renamed, and the text in its field. */
  const [renaming, setRenaming] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  useEffect(() => {
    fetchAvailableMedia().then(setMedia).catch(() => {})
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false
    correlateQueries.listSessions(6)
      // Retired games are filtered out here but NOT on /play. This strip is an
      // invitation — a card for a game that cannot take another turn reads as
      // "Night Radio still exists", which is exactly the wrong thing to say on the
      // front page. /play keeps them, labelled, because there the list is a record
      // of what you have played rather than a prompt to play it.
      .then(s => {
        if (!cancelled) setSessions(s.filter(x => x.status === 'active' && !!getGame(x.mode)))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [isAuthenticated])

  const start = useCallback(async (gameId: string) => {
    // Without an account there is nowhere to keep a session, so hand off to /play
    // rather than failing here — it creates an anonymous one on load.
    if (!isAuthenticated) { router.push('/play'); return }
    setStarting(gameId)
    setError('')
    try {
      // The remembered set request, same as /play. See lib/setStore.ts, and the
      // note at that call site on why both of them pass it.
      const session = await correlateQueries.createSession(gameId, media, undefined, undefined, getSetRequest())
      track('correlate_game_started', { game: gameId, from: 'home' })
      router.push(`/play?game=${session.id}`)
    } catch (e: any) {
      setError(e?.message ?? 'Could not start that game')
      setStarting(null)
    }
  }, [isAuthenticated, media, router])

  /**
   * Move a game to the trash.
   *
   * Optimistic, and reversible twice over: the card goes immediately, an Undo
   * appears, and a failed write puts the card back where it was rather than at
   * the front of the strip. Nothing here deletes — see /play for the trash and
   * the one button that does.
   */
  const trash = useCallback(async (session: CorrelationSession) => {
    setSessions(list => list.filter(x => x.id !== session.id))
    setTrashed(session)
    setError('')
    try {
      await correlateQueries.trashSession(session.id)
      track('correlate_game_trashed', { game: session.mode, from: 'home' })
    } catch (e: any) {
      setSessions(list => [...list, session].sort(byRecency))
      setTrashed(null)
      setError(e?.message ?? 'Could not move that game to the trash')
    }
  }, [])

  /**
   * Rename a game, optimistically.
   *
   * Same posture as `trash`: the new name appears at once and a failed write
   * puts the old one back. A rename is a label on a card the player is looking
   * at, so a round trip before it changes reads as the control not working.
   *
   * Empty or unchanged is a cancel rather than an error — clearing the field and
   * clicking away is not a request for a nameless game.
   */
  const commitRename = useCallback(async (session: CorrelationSession) => {
    const next = draft.trim()
    setRenaming(null)
    if (!next || next === session.title) return
    setSessions(list => list.map(x => (x.id === session.id ? { ...x, title: next } : x)))
    setError('')
    try {
      await correlateQueries.renameSession(session.id, next)
      track('correlate_renamed', { game: session.mode, from: 'home', chars: next.length })
    } catch (e: any) {
      setSessions(list => list.map(x => (x.id === session.id ? { ...x, title: session.title } : x)))
      setError(e?.message ?? 'Could not rename that game')
    }
  }, [draft])

  const undoTrash = useCallback(async () => {
    const session = trashed
    if (!session) return
    setTrashed(null)
    try {
      await correlateQueries.restoreSession(session.id)
      setSessions(list => [...list, session].sort(byRecency))
    } catch (e: any) {
      setError(e?.message ?? 'Could not restore that game')
    }
  }, [trashed])

  return (
    <div className="mb-8">
      {/* The heading is the link people actually aim at, because a section title
          that looks like a title but is not clickable reads as a dead end — so
          the icon and the words both go to /play, as one Link rather than two,
          which keeps the hover a single target.

          There was also an "All eleven" affordance on the right and a paragraph
          below describing the games. Both are gone. This section only ever
          renders inside the open Play band, which carries its own blurb and its
          own link to /play, so the band and the section were saying the same
          thing twice and pointing at the same page three times. What is left is
          the one thing the band does NOT already say: which games are in
          progress. Hence "Active" in the title — it names what the strip holds
          rather than restating the feature.

          The wrapper div stays despite now holding a single child: it is what
          keeps the Link shrunk to its content. Promoting the flex to the Link
          itself would make it block-level and full-width, so hovering anywhere
          along the empty right-hand side would highlight the title. */}
      <div className="flex items-center gap-2 mb-3">
        <Link href="/play" className="group flex items-center gap-2">
          <Shuffle size={16} className="text-fuchsia-500" />
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
            Active correlation games
          </h2>
        </Link>
      </div>

      {error && <p className="mb-2 text-xs text-red-500 dark:text-red-400">{error}</p>}

      {trashed && (
        <p className="mb-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <span className="truncate">Moved “{trashed.title}” to the trash.</span>
          <button
            onClick={undoTrash}
            className="flex-shrink-0 font-medium text-fuchsia-600 dark:text-fuchsia-400 hover:underline"
          >
            Undo
          </button>
          <Link href="/play" className="flex-shrink-0 text-gray-400 dark:text-gray-500 hover:underline">
            Trash
          </Link>
        </p>
      )}

      {/* ── START ONE, IN ONE CLICK ─────────────────────────────────────────
          The five openable games as pills, above the strip rather than inside
          it. They used to be cards appended AFTER the active sessions in the
          same `overflow-x-auto` row, which meant a player with six games on the
          go had to scroll horizontally past all six to reach "Play Tag" — the
          commonest thing anybody wants from this section was the least
          reachable thing in it, and on a phone the Play buttons were entirely
          off-screen.

          Pills rather than a second row of cards because the information a card
          carried — tagline, media chips — is browsing, and browsing is what
          /play is for and what the band's own link offers. The tagline survives
          as the title attribute, so it is still one hover away.

          `openingGames()` is derived, not listed, so a twelfth game arrives
          here by existing; see switching.ts. It is five today: Tag, Duel,
          Transformation, Investigation, Navigation. */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        <span className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mr-0.5">
          Start one
        </span>
        {openingGames().map(game => {
          const accent = ACCENT_CLASSES[game.accent]
          return (
            <button
              key={game.id}
              onClick={() => start(game.id)}
              disabled={starting !== null}
              title={game.tagline}
              className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors disabled:opacity-50 ${accent.ring} ${accent.bg} ${accent.text} hover:brightness-95 dark:hover:brightness-110`}
            >
              {starting === game.id
                ? <Loader2 size={10} className="animate-spin" />
                : <Plus size={10} />}
              {game.name}
            </button>
          )
        })}
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1">
        {sessions.map(s => {
          const game = getGame(s.mode)
          const accent = ACCENT_CLASSES[game?.accent ?? 'indigo']
          return (
            // The delete button is a sibling of the Link, not a child of it: a
            // button inside an anchor is invalid markup and navigates on click.
            <div key={s.id} className={`group relative flex-shrink-0 w-44 rounded-xl border ${accent.ring} ${accent.bg}`}>
              <Link
                href={`/play?game=${s.id}`}
                className="flex h-full flex-col justify-between p-3 hover:brightness-95 dark:hover:brightness-110 transition-all"
              >
                <div>
                  <p className={`text-[10px] font-semibold uppercase tracking-wide ${accent.text} mb-1 pr-5`}>
                    {game?.name ?? s.mode}
                  </p>
                  <p className="text-xs font-medium text-gray-800 dark:text-gray-100 line-clamp-2 leading-snug">{s.title}</p>
                </div>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-2">
                  {s.turn_count} turn{s.turn_count === 1 ? '' : 's'} · {timeAgo(new Date(s.updated_at))}
                </p>
              </Link>
              {/* Rename beside trash, both revealed on hover.
                  Here as well as on the board because the list is where several
                  games are visible at once, which is when a name is worth
                  changing — and because the whole point of auto-naming is that
                  the result may be wrong and should be cheap to correct from
                  where you noticed. */}
              <button
                onClick={() => { setRenaming(s.id); setDraft(s.title) }}
                title="Rename this game"
                aria-label={`Rename “${s.title}”`}
                className="absolute top-1.5 right-7 p-1 rounded-md text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-white/70 dark:hover:bg-gray-900/40 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
              >
                <Pencil size={12} />
              </button>
              <button
                onClick={() => trash(s)}
                title="Move this game to the trash"
                aria-label={`Move “${s.title}” to the trash`}
                className="absolute top-1.5 right-1.5 p-1 rounded-md text-gray-400 dark:text-gray-500 hover:text-red-500 hover:bg-white/70 dark:hover:bg-gray-900/40 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
              >
                <Trash2 size={12} />
              </button>

              {/* Over the card rather than replacing its text, so the row does
                  not change height and the list does not reflow while typing. */}
              {renaming === s.id && (
                <form
                  onSubmit={e => { e.preventDefault(); void commitRename(s) }}
                  className="absolute inset-0 flex items-center bg-white/95 dark:bg-gray-900/95 rounded-xl p-2"
                >
                  <input
                    autoFocus
                    value={draft}
                    onChange={e => setDraft(e.target.value)}
                    onBlur={() => void commitRename(s)}
                    onKeyDown={e => { if (e.key === 'Escape') setRenaming(null) }}
                    maxLength={120}
                    aria-label="Game name"
                    className="w-full min-w-0 text-xs px-2 py-1 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </form>
              )}
            </div>
          )
        })}

        {/* The full cards survive for the empty state ONLY.
            With games in progress they said the same five things the pill row
            above now says, and said them further to the right — duplication
            that cost exactly the scroll this change exists to remove. With
            nothing in progress there is no strip to compete with and no scroll
            to cause, and a first-time visitor gets the taglines and the media
            each game can be played in, which is the one moment that reading is
            worth the space. */}
        {sessions.length === 0 && openingGames().map(game => {
          const accent = ACCENT_CLASSES[game.accent]
          const playable = resolveMedia(game.media).filter(m => media.includes(m))
          return (
            <button
              key={game.id}
              onClick={() => start(game.id)}
              disabled={starting !== null}
              className="flex-shrink-0 flex flex-col justify-between w-44 text-left rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3 hover:border-gray-400 dark:hover:border-gray-500 transition-colors disabled:opacity-50"
            >
              <div>
                <p className="text-xs font-semibold text-gray-800 dark:text-gray-100 mb-1">{game.name}</p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-3 leading-snug">{game.tagline}</p>
              </div>
              <div className="mt-2">
                <div className="flex flex-wrap gap-1 mb-2">
                  {playable.slice(0, 3).map(id => (
                    <span key={id} className="text-[9px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                      {getMedium(id)?.plural ?? id}
                    </span>
                  ))}
                  {playable.length > 3 && (
                    <span className="text-[9px] px-1.5 py-0.5 text-gray-400 dark:text-gray-500">+{playable.length - 3}</span>
                  )}
                </div>
                <span className={`flex items-center gap-1 text-[11px] font-medium ${accent.text}`}>
                  {starting === game.id ? <><Loader2 size={11} className="animate-spin" /> Starting…</> : <>Play <ArrowRight size={11} /></>}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
