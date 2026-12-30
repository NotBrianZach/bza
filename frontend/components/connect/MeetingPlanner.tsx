'use client'

import { useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { Loader2, MapPin, Plus, Sparkles, Trash2, Users, X, ExternalLink, Scissors } from 'lucide-react'
import { authedFetch } from '@/lib/authedFetch'
import {
  CRITERIA, distanceKm, meetingOptions, splitGroup,
  type Criterion, type LatLon, type MeetingPoint, type Person,
} from '@/lib/connect/geometry'
import { PLACE_KINDS, type Place } from '@/lib/connect/places'
import { searchPlaces } from '@/lib/connect/overpass'
import type { Meeting } from './MeetingMap'

const hasMap = !!process.env.NEXT_PUBLIC_MAPBOX_TOKEN

/* Browser only: Leaflet reads `window` when it is imported. */
const MeetingMap = dynamic(() => import('./MeetingMap'), {
  ssr: false,
  loading: () => <div className="h-72 sm:h-96 rounded-xl bg-gray-100 dark:bg-gray-800" />,
})

/**
 * Where should we meet?
 *
 * ── THE SHAPE OF THE SCREEN FOLLOWS THE SHAPE OF THE PROBLEM ──────────────
 *
 * Three steps, and the middle one is the one most tools skip: say who is
 * coming, DECIDE WHAT FAIR MEANS, then look at what is there. The second step
 * exists because "the midpoint" is not one place — least-total-travel and
 * no-awful-journeys are different points, often different towns, and which one
 * a group wants is a decision about each other rather than about geography.
 * Hiding that behind a single pin would be deciding it for them.
 *
 * ── NOTHING ON THIS SCREEN IS GUESSED ─────────────────────────────────────
 *
 * Every distance comes from `lib/connect/geometry.ts` and every venue from
 * OpenStreetMap. The model is given both and asked only to choose among what
 * it was handed — see the note in app/api/connect/suggest/route.ts. So a
 * suggestion can be wrong about whether a cafe suits you, which you can judge,
 * and cannot be wrong about where it is, which you cannot.
 *
 * Straight-line distance throughout, and the screen says so. It is a good
 * proxy and it is not a route: a river or a one-way railway can make the
 * nearer place the longer trip, and a reader deciding between two options
 * fifteen minutes apart deserves to know which kind of number they are
 * holding.
 */

interface Row {
  id: string
  name: string
  address: string
  /** Set once geocoded. Absent means this row has not been placed yet. */
  at?: LatLon & { displayName: string }
  /** Put there by dragging, so an address does not move them back. */
  byHand?: boolean
  error?: string
  /**
   * Whose journey counts for more. See the weights note in geometry.ts —
   * it is for somebody without a car, and for taking a turn at travelling.
   */
  weight: number
}

const newRow = (): Row => ({
  id: `p${Math.random().toString(36).slice(2, 9)}`,
  name: '',
  address: '',
  weight: 1,
})

/** What to call them, on the map and in the lists. */
const labelOf = (r: Row, i: number) =>
  r.name.trim() || (r.at && !r.byHand ? r.at.displayName.split(',')[0] : `Person ${i + 1}`)

const km = (n: number) => (n < 10 ? `${n.toFixed(1)} km` : `${Math.round(n)} km`)
const osmLink = (p: LatLon) => `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=15/${p.lat}/${p.lon}`

export default function MeetingPlanner() {
  const [rows, setRows] = useState<Row[]>([newRow(), newRow()])
  const [locating, setLocating] = useState(false)
  const [criterion, setCriterion] = useState<Criterion>('fairest-total')

  const [kinds, setKinds] = useState<string[]>(['cafe', 'food'])
  const [radiusKm, setRadiusKm] = useState(2)
  const [places, setPlaces] = useState<Place[] | null>(null)
  const [findingPlaces, setFindingPlaces] = useState(false)

  const [occasion, setOccasion] = useState('')
  const [constraints, setConstraints] = useState('')
  const [shortlist, setShortlist] = useState<
    { suggestions: { id: string; place: Place; km: number; why: string; caveat?: string }[]; note: string; dropped: number; considered: number } | null
  >(null)
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')
  const [splitInto, setSplitInto] = useState(0)

  /** Only rows that have actually been put on the map can be solved over. */
  const people: Person[] = useMemo(
    () => rows
      .flatMap((r, i) => (r.at ? [{ id: r.id, label: labelOf(r, i), lat: r.at.lat, lon: r.at.lon, weight: r.weight }] : [])),
    [rows],
  )

  const options = useMemo(
    () => (people.length >= 2 ? meetingOptions(people) : null),
    [people],
  )
  const chosen: MeetingPoint | null = options ? options[criterion] : null

  const clusters = useMemo(
    () => (splitInto >= 2 && people.length > splitInto ? splitGroup(people, splitInto, criterion) : null),
    [people, splitInto, criterion],
  )

  /*
   * How far apart the group is, which decides whether splitting is even worth
   * offering. Two people 400 km apart have no good single meeting point and
   * the honest suggestion is two meetings — but saying that to four friends in
   * one city would be noise, so the control only appears when the number says
   * it might help.
   */
  const spreadKm = useMemo(() => {
    let worst = 0
    for (let i = 0; i < people.length; i++) {
      for (let j = i + 1; j < people.length; j++) worst = Math.max(worst, distanceKm(people[i], people[j]))
    }
    return worst
  }, [people])

  /** Where the map puts its meeting pins: one, or one for each group. */
  const meetings: Meeting[] = useMemo(() => {
    if (clusters) {
      return clusters.map((c, i) => ({
        label: `Group ${i + 1} meets here`, point: c.meeting.point, memberIds: c.members.map(m => m.id),
      }))
    }
    return chosen ? [{ label: 'Meet here', point: chosen.point, memberIds: people.map(p => p.id) }] : []
  }, [clusters, chosen, people])
  const shownPlaces = useMemo(() => places ?? [], [places])
  const picks = useMemo(() => shortlist?.suggestions.map(s => s.id) ?? [], [shortlist])

  const waiting = useMemo(() => rows.flatMap((r, i) => (r.at ? [] : [{ id: r.id, label: labelOf(r, i) }])), [rows])

  const setRow = (id: string, patch: Partial<Row>) =>
    setRows(rs => rs.map(r => (r.id === id ? { ...r, ...patch } : r)))

  /** Somebody was dropped on the map, or moved. What was found was around a point that has now moved too. */
  const place = (id: string, p: LatLon) => {
    setPlaces(null); setShortlist(null); setError('')
    setRow(id, { at: { ...p, displayName: `${p.lat.toFixed(4)}, ${p.lon.toFixed(4)}` }, byHand: true, error: undefined })
  }

  /** Put every address on the map. Serial server-side — see the geocode route. */
  const locate = async () => {
    const pending = rows.filter(r => r.address.trim() && !r.at)
    if (!pending.length) {
      setError(rows.some(r => r.at) ? '' : hasMap ? 'Type an address first, or drag somebody onto the map.' : 'Add at least two addresses first.')
      return
    }
    setError('')
    setLocating(true)
    // The downstream results all describe a group that no longer exists.
    setPlaces(null); setShortlist(null)
    try {
      const res = await fetch('/api/connect/geocode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queries: pending.map(r => r.address.trim()) }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not look those up')
      setRows(rs => {
        const byQuery = new Map<string, any>()
        for (const r of data.results ?? []) byQuery.set(String(r.query).toLowerCase(), r)
        return rs.map(r => {
          const hit = byQuery.get(r.address.trim().toLowerCase())
          // Dragged into place while this was being looked up: that wins.
          if (!hit || r.at) return r
          if ('error' in hit) return { ...r, at: undefined, error: hit.error }
          return { ...r, at: { lat: hit.lat, lon: hit.lon, displayName: hit.displayName }, error: undefined }
        })
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not look those up')
    } finally {
      setLocating(false)
    }
  }

  const findPlaces = async (around: LatLon) => {
    setError(''); setFindingPlaces(true); setShortlist(null)
    try {
      setPlaces(await searchPlaces({ lat: around.lat, lon: around.lon, radiusKm, kinds }))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not search there')
    } finally {
      setFindingPlaces(false)
    }
  }

  const askForShortlist = async (around: LatLon) => {
    if (!places?.length) return
    setError(''); setAsking(true)
    try {
      const res = await authedFetch('/api/connect/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          point: around,
          places,
          constraints: constraints.trim() || undefined,
          occasion: occasion.trim() || undefined,
          people: people.map(p => p.label),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not put a shortlist together')
      setShortlist(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not put a shortlist together')
    } finally {
      setAsking(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* ── 1. WHO IS COMING ────────────────────────────────────────────── */}
      <section className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100 mb-1">
          <Users size={15} /> Who is coming
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
          {hasMap ? 'Drag each person onto the map, or type a town, a postcode or an address.' : 'A town, a postcode or a full address for each person — whatever they are happy to share.'}{' '}
          Nothing is stored; this all lives in the page until you close it.
        </p>

        <div className="space-y-2">
          {rows.map(r => (
            <div key={r.id} className="flex flex-wrap items-start gap-2">
              <input
                value={r.name}
                onChange={e => setRow(r.id, { name: e.target.value })}
                placeholder="Name"
                className="input text-sm w-28 flex-shrink-0"
              />
              <div className="flex-1 min-w-[12rem]">
                <input
                  value={r.address}
                  onChange={e => setRow(r.id, { address: e.target.value, at: undefined, byHand: undefined, error: undefined })}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void locate() } }}
                  placeholder={hasMap ? 'Address, or drag them onto the map' : 'Where they are starting from'}
                  className="input text-sm w-full"
                />
                {r.at && (
                  <p className="text-[11px] text-green-700 dark:text-green-400 mt-0.5 truncate">
                    {r.byHand ? `Placed on the map at ${r.at.displayName}` : r.at.displayName}
                  </p>
                )}
                {r.error && <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">{r.error}</p>}
              </div>
              {/* The weight, as a plain question rather than a number. A reader
                  should not have to know what a weight is to use the idea. */}
              <select
                value={r.weight}
                onChange={e => setRow(r.id, { weight: Number(e.target.value) })}
                title="How much this person's journey should count"
                className="input text-xs w-36 flex-shrink-0"
              >
                <option value={1}>Travels normally</option>
                <option value={2}>Harder for them</option>
                <option value={3}>Much harder</option>
                <option value={0.5}>Happy to travel</option>
              </select>
              <button
                onClick={() => setRows(rs => (rs.length > 1 ? rs.filter(x => x.id !== r.id) : rs))}
                aria-label="Remove"
                className="p-2 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-3">
          <button onClick={() => setRows(rs => [...rs, newRow()])} className="btn btn-secondary text-xs px-2.5 py-1.5">
            <Plus size={13} className="mr-1" /> Add someone
          </button>
          <button onClick={() => void locate()} disabled={locating} className="btn btn-primary text-xs px-3 py-1.5">
            {locating ? <><Loader2 size={13} className="animate-spin mr-1.5" />Placing everyone…</> : 'Find these addresses'}
          </button>
          {locating && (
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              One lookup a second — that is OpenStreetMap&apos;s rule, not a slow connection.
            </span>
          )}
        </div>
      </section>

      {error && (
        <p className="text-sm text-amber-700 dark:text-amber-400 flex items-start gap-2">
          <X size={15} className="mt-0.5 flex-shrink-0" />{error}
        </p>
      )}

      {hasMap && (
        <MeetingMap
          people={people}
          waiting={waiting}
          onPlace={place}
          meetings={meetings}
          places={shownPlaces}
          picks={picks}
          radiusKm={chosen ? radiusKm : null}
        />
      )}

      {/* ── 2. WHAT FAIR MEANS ──────────────────────────────────────────── */}
      {options && chosen && (
        <section className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100 mb-1">
            <MapPin size={15} /> Where to meet
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
            These are genuinely different places. Pick the one that matches what your group is like.
          </p>

          <div className="grid sm:grid-cols-3 gap-2">
            {CRITERIA.map(c => {
              const o = options[c.id]
              const active = c.id === criterion
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    if (active) return
                    setCriterion(c.id)
                    // The places found were around the point just left.
                    setPlaces(null); setShortlist(null)
                  }}
                  className={`text-left p-3 rounded-lg border-2 transition-colors ${
                    active
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="text-xs font-semibold text-gray-800 dark:text-gray-100">{c.label}</div>
                  <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">{c.blurb}</div>
                  {/* The three numbers an argument is actually about. */}
                  <dl className="mt-2 text-[11px] text-gray-600 dark:text-gray-300 space-y-0.5">
                    <div className="flex justify-between"><dt>Total</dt><dd>{km(o.totalKm)}</dd></div>
                    <div className="flex justify-between"><dt>Longest trip</dt><dd>{km(o.maxKm)}</dd></div>
                    <div className="flex justify-between"><dt>Most unequal by</dt><dd>{km(o.spreadKm)}</dd></div>
                  </dl>
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <a
              href={osmLink(chosen.point)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
            >
              {chosen.point.lat.toFixed(4)}, {chosen.point.lon.toFixed(4)} — open the map
              <ExternalLink size={11} />
            </a>
          </div>

          <ul className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-1">
            {chosen.journeys.slice().sort((a, b) => b.km - a.km).map(j => (
              <li key={j.id} className="flex justify-between text-xs text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-800 py-1">
                <span className="truncate">{j.label}</span>
                <span className="flex-shrink-0 tabular-nums">{km(j.km)}</span>
              </li>
            ))}
          </ul>

          <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-2">
            Straight-line distances. A river or a one-way railway can make the nearer place the longer trip.
          </p>

          {/* ── WHEN ONE MEETING IS THE WRONG ANSWER ────────────────────
              Only offered when the group is spread far enough for it to be a
              real question. Suggesting two meetings to four friends in one
              city would be noise. */}
          {spreadKm > 80 && (
            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
              <p className="text-xs text-gray-600 dark:text-gray-300">
                Your group spans {km(spreadKm)}. One meeting may be the wrong shape.
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {[0, 2, 3].map(k => (
                  <button
                    key={k}
                    onClick={() => setSplitInto(k)}
                    className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                      splitInto === k
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
                    }`}
                  >
                    {k === 0 ? 'One meeting' : <><Scissors size={11} className="inline mr-1" />{k} meetings</>}
                  </button>
                ))}
              </div>
              {clusters && (
                <div className="mt-2 space-y-1">
                  {clusters.map((c, i) => (
                    <div key={i} className="text-xs text-gray-600 dark:text-gray-300 flex flex-wrap gap-x-2">
                      <span className="font-medium">Group {i + 1}:</span>
                      <span className="truncate">{c.members.map(m => m.label).join(', ')}</span>
                      <a
                        href={osmLink(c.meeting.point)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        meet here ({km(c.meeting.totalKm)} total)
                      </a>
                    </div>
                  ))}
                  <p className="text-[11px] text-gray-400 dark:text-gray-500">
                    {km(clusters.reduce((s, c) => s + c.meeting.totalKm, 0))} of travel altogether,
                    against {km(chosen.totalKm)} for one meeting.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* ── 3. WHAT IS THERE ────────────────────────────────────────────── */}
      {chosen && (
        <section className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-3">What is around there</h2>

          <div className="flex flex-wrap gap-1.5 mb-3">
            {Object.entries(PLACE_KINDS).map(([id, def]) => {
              const on = kinds.includes(id)
              return (
                <button
                  key={id}
                  onClick={() => setKinds(ks => (on ? ks.filter(k => k !== id) : [...ks, id]))}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                    on
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300'
                  }`}
                >
                  {def.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 mb-3">
            <label className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-2">
              Within
              <input
                type="range" min={0.5} max={10} step={0.5}
                value={radiusKm}
                onChange={e => setRadiusKm(Number(e.target.value))}
                className="w-32"
              />
              <span className="tabular-nums w-12">{radiusKm} km</span>
            </label>
            <button
              onClick={() => void findPlaces(chosen.point)}
              disabled={findingPlaces || !kinds.length}
              className="btn btn-primary text-xs px-3 py-1.5 disabled:opacity-50"
            >
              {findingPlaces ? <><Loader2 size={13} className="animate-spin mr-1.5" />Searching…</> : 'Find places'}
            </button>
          </div>

          {places && !places.length && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Nothing of that kind within {radiusKm} km. Try a wider radius or another category — or a
              different meeting point, which is often the better fix.
            </p>
          )}

          {!!places?.length && (
            <>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                {places.length} place{places.length === 1 ? '' : 's'} from OpenStreetMap.
              </p>

              <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 p-3 space-y-2">
                <input
                  value={occasion}
                  onChange={e => setOccasion(e.target.value)}
                  placeholder="What is it for? (a catch-up, a birthday, a working session…)"
                  className="input text-sm w-full"
                />
                <textarea
                  value={constraints}
                  onChange={e => setConstraints(e.target.value)}
                  rows={2}
                  placeholder="Anything that matters — dietary needs, step-free access, quiet enough to talk, bringing kids, budget…"
                  className="input text-sm w-full resize-y"
                />
                <button
                  onClick={() => void askForShortlist(chosen.point)}
                  disabled={asking}
                  className="btn btn-primary text-xs px-3 py-1.5 disabled:opacity-50"
                >
                  {asking
                    ? <><Loader2 size={13} className="animate-spin mr-1.5" />Reading the list…</>
                    : <><Sparkles size={13} className="mr-1.5" />Narrow it down for us</>}
                </button>
                <p className="text-[11px] text-gray-400 dark:text-gray-500">
                  It chooses from the list above and nothing else — it cannot invent a venue, and the only
                  distances it has are the ones measured here.
                </p>
              </div>

              {shortlist && (
                <div className="mt-3 space-y-2">
                  {shortlist.suggestions.map(s => (
                    <div key={s.id} className="rounded-lg border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20 p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-semibold text-sm text-gray-800 dark:text-gray-100">{s.place.name}</p>
                        <span className="text-[11px] text-gray-500 dark:text-gray-400 flex-shrink-0 tabular-nums">{km(s.km)}</span>
                      </div>
                      {s.why && <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 leading-relaxed">{s.why}</p>}
                      {s.caveat && (
                        <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-1">{s.caveat}</p>
                      )}
                      <div className="flex flex-wrap gap-3 mt-1.5 text-[11px]">
                        <a href={osmLink(s.place)} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline">map</a>
                        {s.place.website && (
                          <a href={s.place.website} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline">website</a>
                        )}
                        {s.place.openingHours && <span className="text-gray-500 dark:text-gray-400">{s.place.openingHours}</span>}
                      </div>
                    </div>
                  ))}
                  {shortlist.note && (
                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{shortlist.note}</p>
                  )}
                  {/* Said out loud rather than quietly truncated — a shortlist
                      from forty of eighty is a different claim from one drawn
                      from all of them. */}
                  {shortlist.dropped > 0 && (
                    <p className="text-[11px] text-gray-400 dark:text-gray-500">
                      Chosen from the {shortlist.considered} nearest; {shortlist.dropped} further out were not looked at.
                    </p>
                  )}
                </div>
              )}

              <details className="mt-3">
                <summary className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer">
                  All {places.length} places
                </summary>
                <ul className="mt-2 space-y-1">
                  {places.slice().sort((a, b) => distanceKm(chosen.point, a) - distanceKm(chosen.point, b)).map(p => (
                    <li key={p.id} className="text-xs text-gray-600 dark:text-gray-300 flex justify-between gap-2 border-b border-gray-100 dark:border-gray-800 py-1">
                      <a href={osmLink(p)} target="_blank" rel="noopener noreferrer" className="truncate hover:underline">
                        {p.name}
                        {p.detail && <span className="text-gray-400 dark:text-gray-500"> · {p.detail}</span>}
                      </a>
                      <span className="flex-shrink-0 tabular-nums text-gray-400">{km(distanceKm(chosen.point, p))}</span>
                    </li>
                  ))}
                </ul>
              </details>
            </>
          )}
        </section>
      )}

      {people.length < 2 && (
        <p className="text-xs text-gray-400 dark:text-gray-500">
          Two people is the minimum. {hasMap ? 'Drag them onto the map, or type' : 'Type'} their addresses above and press
          &ldquo;Find these addresses&rdquo;.
        </p>
      )}
    </div>
  )
}
