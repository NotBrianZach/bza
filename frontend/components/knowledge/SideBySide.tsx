'use client'

import { useCallback, useEffect, useState } from 'react'
import { companionQueries, type TwoMaps } from '@/lib/queries/companion'
import { apart, FEWEST_IDEAS, type MapLink, type Row, type YourLink } from '@/lib/knowledge/companionMap'
import { PREDICATE_WORDS } from '@/lib/knowledge/types'

const muted = 'text-xs text-gray-500 dark:text-gray-400'

/** The same ideas, connected by the reader and by the companion. */
export default function SideBySide({ onOpen, onBack }: { onOpen: (id: string) => void; onBack: () => void }) {
  const [maps, setMaps] = useState<TwoMaps | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [unread, setUnread] = useState(false)
  const load = useCallback(async () => {
    try { setMaps(await companionQueries.sideBySide()); setUnread(false) } catch { setUnread(true) }
  }, [])
  useEffect(() => { void load() }, [load])

  const draw = async () => {
    setError(null); setStatus('Starting…')
    try { await companionQueries.draw(setStatus); await load() } catch (e) { setError((e as Error).message) }
    setStatus(null)
  }

  const Says = ({ link }: { link: MapLink }) => {
    const end = (id: string) => (
      <button type="button" onClick={() => onOpen(id)} className="text-left font-medium text-blue-600 hover:underline dark:text-blue-400">{maps!.titles.get(id)}</button>
    )
    return <p className="text-sm leading-snug">{end(link.from)} {PREDICATE_WORDS[link.predicate] ?? link.predicate} {end(link.to)}</p>
  }
  const Section = ({ name, about, rows }: { name: string; about: string; rows: Row<YourLink>[] }) => (rows.length === 0 ? null : (
    <section aria-label={name} className="space-y-2">
      <h3 className="text-sm font-semibold">{name} <span className="font-normal text-gray-500 dark:text-gray-400">{rows.length}</span></h3>
      <p className={muted}>{about}</p>
      <ul className="space-y-2">
        {rows.map((r, i) => (
          <li key={i} className="grid gap-3 rounded-xl border border-gray-200 p-3 dark:border-gray-700 sm:grid-cols-2">
            <div>
              <p className={muted}>You</p>
              {r.yours.length ? r.yours.map((l, n) => <div key={n}><Says link={l} /><p className={muted}>{l.own ? 'You drew this' : 'Suggested to you, and you kept it'}</p></div>) : <p className={muted}>Not connected</p>}
            </div>
            <div>
              <p className={muted}>Your companion</p>
              {r.its ? <><Says link={r.its} /><p className="mt-1 text-sm leading-relaxed text-gray-700 dark:text-gray-300">{r.its.why}</p></> : <p className={muted}>Not connected</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  ))

  const c = maps?.compared
  const own = c && apart(c)
  return (
    <div className="space-y-5">
      <button type="button" onClick={onBack} className="text-sm text-blue-600 hover:underline dark:text-blue-400">Your companion’s notebook</button>
      <div>
        <h2 className="text-lg font-semibold">Side by side</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          The same ideas, connected twice. Your companion sees the ideas on your map, and not how you connected them.
          Your side is the connections you drew, and the suggestions you kept. Draw your own first, from any idea on your map, to see how the two of you differ without either leading the other.
        </p>
      </div>
      {unread && <p role="alert" className="text-sm">The two maps could not be loaded. <button type="button" className="underline" onClick={() => void load()}>Try again</button></p>}
      {maps && !unread && (
        <div className="space-y-2">
          {maps.drawn && (
            <p className={muted}>
              Drawn {new Date(maps.drawn).toLocaleDateString()} from {maps.shown} of your {maps.total} ideas. {maps.total > maps.shown ? 'Connected and newer ideas come first.' : ''}
            </p>
          )}
          {maps.total < FEWEST_IDEAS
            ? <p className="text-sm">Keep at least {FEWEST_IDEAS} ideas from what you read, and your companion can draw its own map of them.</p>
            : <button type="button" disabled={!!status} onClick={() => void draw()} className="btn btn-primary text-sm">{maps.drawn ? 'Ask it to draw again' : 'Ask it to draw its map'}</button>}
          {status && <p role="status" className="text-sm">{status}</p>}
          {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
        </div>
      )}
      {c && maps?.drawn && !unread && (
        <>
          {!!own?.drew && (
            <p className="text-sm">
              You drew {own.drew} of these yourself before it had drawn anything. It joined {own.joined} of the same pairs, {own.same} of them the same way.
            </p>
          )}
          <Section name="You connect these differently" about="You both joined these two, and say different things about them." rows={c.differ} />
          <Section name="Only your companion" about="It joined these. You have not." rows={c.onlyIts} />
          <Section name="Only you" about="You joined these. It saw both ideas and left them apart." rows={c.onlyYours} />
          <Section name="You both see" about="Joined the same way by both." rows={c.same} />
          {!c.differ.length && !c.onlyIts.length && !c.onlyYours.length && !c.same.length && <p className="text-sm">Neither of you has connected these ideas yet.</p>}
        </>
      )}
    </div>
  )
}
