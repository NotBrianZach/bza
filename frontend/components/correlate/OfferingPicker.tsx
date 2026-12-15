'use client'

import { noteId, storeFor } from '@/lib/notebook'
import { MATHEMATICS } from '@/lib/concepts/atlas'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Accessibility, AlertTriangle, Atom, BookOpen, ChevronDown, Clapperboard, Dumbbell, Footprints,
  Frame, Hand, Leaf, Loader2, Mountain, Music2, Plus, Repeat2, Search, Send, Sigma, Trash2, X,
} from 'lucide-react'
import { authedFetch } from '@/lib/authedFetch'
import { djHomeLabel, suggestDjsFor, SWITCHES_OFFERED, type Dj } from '@/lib/correlate/djs'
import { getMedium } from '@/lib/correlate/media'
import { RELATIONS } from '@/lib/correlate/relations'
import type {
  ActionIntent, MediumId, Offering, RelationDeclaration, RelationId,
} from '@/lib/correlate/types'

const ICONS: Record<string, any> = {
  Music2, Frame, BookOpen, Clapperboard, Sigma, Atom, Leaf, Mountain,
  Hand, Footprints, Accessibility, Dumbbell,
}

/**
 * Search tuning.
 *
 * Every catalogued provider is rate-limited by IP, and server-side that IP is ours
 * and shared by every player, so each keystroke that escapes the debounce spends
 * from a common budget. Two characters at 350ms fires mid-word — typing "rainy day"
 * with ordinary pauses sent "ra", "rain", "rainy", "rainy d" before the player had
 * finished thinking. Three characters at 600ms fires on words rather than
 * fragments, which is both fewer calls and better queries.
 */
const SEARCH_MIN_CHARS = 3
const SEARCH_DEBOUNCE_MS = 600

export interface MoveDraft {
  medium: MediumId
  offeringId?: string
  composed?: { title: string; steps: string[]; intent: ActionIntent }
  framing: string
  claimedRelation?: RelationId
}

/**
 * Make a move.
 *
 * There are two choices in every turn here, not one: which connection to follow,
 * and which medium can express it. That second choice is the expressive one —
 * answering a frantic song with a stretch says "what I hear in this is a need for
 * release", and no single-medium game can say that. So the medium tabs come first
 * and are never collapsed into a dropdown.
 *
 * Catalogued media search; composed media compose. Same component, because the
 * difference should be visible in what the field asks for, not in where the player
 * has to go to find it.
 */
export default function OfferingPicker({
  noteOwner, gameId,
  media,
  mutedMedia,
  relations,
  declaredRelation,
  spentRelations = [],
  previousMedium,
  dj,
  customDjs = [],
  onSwitchDj,
  afterMedia,
  disabled,
  onSubmit,
}: {
  noteOwner?: string
  gameId?: string
  media: MediumId[]
  /**
   * The media the tuning has silenced, so the tabs can say which of them can
   * answer back. Undefined means "no tuning to consult" — the row is then one
   * undivided list, which is the honest rendering for a host that does not know.
   */
  mutedMedia?: MediumId[]
  relations: RelationId[]
  declaredRelation: RelationDeclaration
  spentRelations?: RelationId[]
  /** Medium of the offering on the table, so medium-change relations can be marked. */
  previousMedium?: MediumId | null
  /**
   * Who is answering this game, so the medium tabs can offer somebody at home in
   * whichever one was just chosen. Null for "the game's own", in which case there
   * is no partner to be the wrong one and nothing is suggested.
   */
  dj?: Dj | null
  /** The player's own personas, so a suggestion can land on one of theirs too. */
  customDjs?: Dj[]
  /** Absent means the board is not offering the switch, and the line is not drawn. */
  onSwitchDj?: (id: string) => void
  /**
   * The host's own reply-side block, rendered between the medium tabs and the
   * rest of the form.
   *
   * A slot and not a sibling because the position is the whole point and neither
   * end of it was reachable from outside. What goes in here is about the ANSWER —
   * what may come back, what you predict will — and it has two neighbours it has
   * to stay between: the medium tabs, because the composer's heading should be
   * followed by the choice the turn actually starts with rather than by a readout
   * about its consequences, and the submit button at the bottom of this form,
   * because a statement about the reply belongs on the near side of the control
   * that posts the move. Rendering it above this component satisfies the second
   * and breaks the first; below it satisfies neither.
   *
   * Takes `space-y-3` from the stack like every other section, so the host
   * passing a fragment of two blocks gets them spaced as siblings here.
   */
  afterMedia?: ReactNode
  disabled?: boolean
  onSubmit: (draft: MoveDraft) => void
}) {
  /**
   * The two halves of the tab row.
   *
   * `silenced` is intersected with `media` rather than trusted whole, so a
   * tuning carrying a share for a medium this deployment does not serve cannot
   * put a tab on the row for it. Empty when `mutedMedia` is undefined, which
   * collapses the two rows back into one.
   *
   * `liveMedia` keeps `media`'s order rather than being rebuilt, because that
   * order is deliberate — `media.ts` sorts the registry so the tabs do not make
   * you cross a composed medium to get between two catalogues.
   */
  const silenced = useMemo(
    () => (mutedMedia ? media.filter(m => mutedMedia.includes(m)) : []),
    [media, mutedMedia],
  )
  const liveMedia = useMemo(
    () => media.filter(m => !silenced.includes(m)),
    [media, silenced],
  )

  /**
   * Opens on the first medium that can answer, not on `media[0]`.
   *
   * These coincide at the default — music is both first and the only unmuted one
   * — and come apart for a player who muted music, who would otherwise land on a
   * one-way tab on arrival. `liveMedia[0]` is computed above from props, so this
   * initialiser needs nothing from render.
   */
  const [medium, setMedium] = useState<MediumId>(liveMedia[0] ?? media[0] ?? 'music')
  const [framing, setFraming] = useState('')
  const [claimed, setClaimed] = useState<RelationId | ''>('')
  /** Whether the muted media are on the row. See the comment on the tab row. */
  const [showMuted, setShowMuted] = useState(false)

  // Catalogue state
  const [q, setQ] = useState('')
  const [results, setResults] = useState<Offering[]>([])
  const [picked, setPicked] = useState<Offering | null>(null)
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const seq = useRef(0)

  // Composed state
  const [title, setTitle] = useState('')
  const [steps, setSteps] = useState<string[]>([''])
  const [intent, setIntent] = useState<ActionIntent>('shown')
  const [vocabulary, setVocabulary] = useState<{ title: string; steps: string[]; framing: string }[]>([])

  const def = getMedium(medium)
  const isComposed = def?.origin === 'composed'

  /**
   * Who else is at home in the medium just chosen — empty for "the one you have
   * is fine", which is what this gives on a music tab with a music partner and
   * on every tab when the partner is one the player wrote.
   *
   * The player's own come first, so a dozen personas of theirs do not get
   * crowded out of a three-slot row by the built-in roster.
   */
  const candidates = useMemo(
    () => suggestDjsFor(medium, dj ?? null, customDjs),
    [medium, dj, customDjs],
  )
  const offered = candidates.slice(0, SWITCHES_OFFERED)
  const hidden = candidates.length - offered.length

  // Reset the medium-specific half whenever the medium changes: a framing written
  // for a painting is not a framing for a stretch, and carrying it over silently
  // would be worse than making someone retype it.
  useEffect(() => {
    setQ(''); setResults([]); setPicked(null); setSearchError('')
    setTitle(''); setSteps(['']); setIntent('shown')
    setFraming('')
  }, [medium])

  // Only a user-confirmed atlas term may reach catalogue search.
  const seeded = useRef(false)
  useEffect(() => {
    if (seeded.current || !noteOwner || !media.includes('theorem')) return
    const note = storeFor(noteOwner).get(noteId())
    if (!note || note.game !== gameId) return
    const concept = MATHEMATICS.concepts.find(c => c.id === note.concept)
    if (!concept) return
    if (medium !== 'theorem') { setShowMuted(true); setMedium('theorem'); return }
    seeded.current = true
    setQ(concept.scope.hint || concept.name)
  }, [medium, media, noteOwner, gameId])

  // Composed media have nothing to search, so the same endpoint hands back their
  // vocabulary instead — starting points, not a closed list.
  useEffect(() => {
    if (!isComposed) { setVocabulary([]); return }
    let cancelled = false
    authedFetch(`/api/offerings/search?medium=${medium}`)
      .then(r => r.json())
      .then(d => { if (!cancelled) setVocabulary(d.vocabulary ?? []) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [medium, isComposed])

  useEffect(() => {
    if (isComposed) return
    const query = q.trim()
    if (query.length < SEARCH_MIN_CHARS) { setResults([]); setSearchError(''); setSearching(false); return }

    setSearching(true)
    const mine = ++seq.current
    const timer = setTimeout(async () => {
      try {
        const res = await authedFetch(`/api/offerings/search?medium=${medium}&q=${encodeURIComponent(query)}`)
        const data = await res.json()
        // A slower earlier request must not overwrite a newer result set.
        if (mine !== seq.current) return
        if (data.error) {
          // Name the catalogue and its status. The previous version showed one
          // generic string for every failure, which is how a hard refusal from one
          // provider read as a rate limit on another.
          setSearchError(data.upstreamStatus
            ? `${data.error} (${data.provider}, HTTP ${data.upstreamStatus})`
            : data.error)
          setResults([])
        }
        else { setSearchError(''); setResults(data.offerings ?? []) }
      } catch {
        if (mine === seq.current) setSearchError('Search failed')
      } finally {
        if (mine === seq.current) setSearching(false)
      }
    }, SEARCH_DEBOUNCE_MS)

    return () => clearTimeout(timer)
  }, [q, medium, isComposed])

  const applyVocabulary = useCallback((v: { title: string; steps: string[]; framing: string }) => {
    setTitle(v.title)
    setSteps([...v.steps])
    setFraming(v.framing)
  }, [])

  const relationRequired = declaredRelation === 'required'
  const relationOffered = declaredRelation !== 'never'

  /**
   * The framing the provider already supplied for whatever is picked.
   *
   * Every catalogued provider writes one — "The whole track", "The whole
   * picture", "The whole passage" — and `lookupOffering` keeps it unless the
   * player sends their own, so for those media a blank field is not a missing
   * answer: it is the player accepting the default. The one catalogued medium
   * with nothing to inherit is `scene`, whose provider deliberately returns an
   * empty framing because "there is nothing here to describe until someone does"
   * — a film is not an offering, a scene in it is.
   *
   * READ OFF THE PICKED OFFERING, NOT OFF A LIST OF MEDIA. A `needsFraming` flag
   * in the media registry would be a second copy of a decision each provider
   * already makes, and it would go stale the day one of them starts or stops
   * writing a default. This cannot: the field it tests is the field the server
   * will fall back to.
   */
  const inheritedFraming = isComposed ? '' : (picked?.framing?.trim() ?? '')

  /**
   * Whether the player has to type a framing before they can offer anything.
   *
   * It used to be always, and that made this the only mandatory typed field in a
   * turn — asking "which part is in play?" of somebody who has not yet seen a
   * reading and so does not yet know what a framing is for. The 90% case is a
   * catalogued record whose provider already answered it.
   *
   * Composed media keep the requirement, and that is not an inconsistency: there
   * is no provider to inherit from, `checkPerformability` rejects a composed
   * offering with `no-framing` server-side, and a player who has just authored a
   * title and three steps is already composing — one more field is marginal where
   * the first field is not.
   */
  const framingRequired = isComposed || !inheritedFraming

  const cleanSteps = steps.map(s => s.trim()).filter(Boolean)
  const ready = !disabled
    && (!framingRequired || !!framing.trim())
    && (isComposed ? !!title.trim() && cleanSteps.length > 0 : !!picked)
    && (!relationRequired || !!claimed)

  const submit = () => {
    if (!ready) return
    onSubmit({
      medium,
      offeringId: picked?.id,
      composed: isComposed ? { title: title.trim(), steps: cleanSteps, intent } : undefined,
      framing: framing.trim(),
      claimedRelation: claimed || undefined,
    })
    setQ(''); setResults([]); setPicked(null)
    setTitle(''); setSteps(['']); setFraming(''); setClaimed('')
  }

  /**
   * How many muted media the toggle is actually holding back.
   *
   * Not `silenced.length`: the chosen tab is drawn whether or not the row is
   * expanded, so quoting the raw count would promise one more than a click
   * produces whenever the player is standing on a muted medium — and the toggle
   * would still be offered after the last one had been pinned onto the row.
   *
   * NOT gated on `showMuted`. Deriving this as "0 while expanded" was the first
   * version and it made the control one-way: the toggle vanished the moment it
   * was used, so a player who opened the row could never close it again. The
   * count is a fact about the pinning, not about the disclosure state.
   */
  const stillHidden = silenced.filter(id => id !== medium).length

  const tab = (id: MediumId, muted: boolean) => {
    const m = getMedium(id)
    if (!m) return null
    const Icon = ICONS[m.icon] ?? Music2
    const active = id === medium
    const changesMedium = !!previousMedium && id !== previousMedium
    return (
      <button
        key={id}
        onClick={() => setMedium(id)}
        disabled={disabled}
        title={muted
          ? `${m.provider} — muted in your tuning, so offering one here is a one-way move until you unmute it`
          : m.provider}
        className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-full border transition-colors disabled:opacity-50 ${
          active
            ? 'border-gray-900 dark:border-gray-100 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
            : muted
              ? 'border-dashed border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-500 hover:border-gray-400 dark:hover:border-gray-500'
              : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-gray-400 dark:hover:border-gray-500'
        }`}
      >
        <Icon size={12} />
        {m.plural}
        {changesMedium && !active && (
          <span className="text-[9px] text-gray-400 dark:text-gray-500" title="A different medium than the offering on the table">↗</span>
        )}
      </button>
    )
  }

  return (
    <div className="space-y-3">
      {/* ── Medium tabs — the first of the turn's two choices ───────────────
          THE ROW USED TO BE EVERY MEDIUM IN THE BUILD, AND THAT WAS A FALSE
          OFFER OF A CONVERSATION. These tabs are what you may *offer* in, and
          offering is unrestricted — but the tuning governs what may come *back*,
          and at the default (`STARTING_SHARES` is `{music: 100}`, `MUTED_SHARE`
          is 0, which is a prohibition rather than a low weight) that is music
          plus whatever the game declares as `coreMedia`. So eight or nine of
          eleven tabs led to an exchange that could only answer in music, and
          nothing said so: a muted medium does not fail, it answers with a
          perfectly good track.

          Hence two rows rather than a filter. The live media are the ones that
          can hold a two-way exchange and they stay where they were; the muted
          ones are NOT removed — a player is allowed to offer into a medium the
          partner will not answer in, and a picker that silently dropped
          `mediaVisited` from reach would be the tuning deciding what you may
          say as well as what you may hear. They go one click back, drawn dashed,
          with the mute named in the title.

          `mutedMedia` ABSENT MEANS "DO NOT DRAW THIS DISTINCTION" rather than
          "nothing is muted", which is why the fallback is one undivided row:
          the shared-chain view and any future read-only host have no tuning to
          consult, and a row that silently called every medium live would be
          making the same false claim in the other direction. */}
      <div className="flex flex-wrap gap-1.5">
        {liveMedia.map(id => tab(id, false))}
        {/* The chosen tab survives the collapse unconditionally — the same rule
            `TuningPanel` applies to a selected persona a filter would hide. A
            control that can remove the thing it is currently set to leaves the
            form in a state its own row denies. */}
        {silenced.filter(id => showMuted || id === medium).map(id => tab(id, true))}
      </div>
      {stillHidden > 0 && (
        <button
          onClick={() => setShowMuted(v => !v)}
          aria-expanded={showMuted}
          className="flex items-center gap-1 -mt-1.5 text-[11px] text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          <ChevronDown size={11} className={`transition-transform ${showMuted ? 'rotate-180' : ''}`} />
          {/* Named rather than "show more", for the reason the games list on
              /play names its own expander: a count a player can act on beats a
              label that makes them click to find out. */}
          {showMuted
            ? 'Hide the muted media'
            : `${stillHidden} more — muted, so they cannot answer back yet`}
        </button>
      )}

      {/* The host's reply-side block. Below the tabs and their expander rather
          than above them, so that what the player chose to offer in is settled
          before anything describes what can come back to it — the row is read as
          a consequence of the tab, and above it, it would be a readout of a
          choice not yet made. See `afterMedia`. */}
      {afterMedia}

      {/* ── WHO IS ANSWERING THIS, GIVEN WHAT YOU JUST PICKED ──────────────
          The medium tabs are the loudest choice on this form, and until now the
          partner was deaf to them: choose artworks and a sound-system selector
          whose entire disposition is about what a bass line does would answer,
          because the built-in personas were all record people.

          This is the switch, offered where the choice was made. It is NOT a
          correction — `DJ_REACH` means any persona may reach into any medium and
          that is the good case — so the line says who ELSE is in the room rather
          than that the current one is wrong, and it is one click rather than a
          trip to the panel two sections down.

          `suggestDjsFor` is empty whenever the partner is already at home here,
          which is most of the time. That silence is the feature: a line that
          appeared on every tab would be learned and then ignored on the turn it
          mattered. A persona the player wrote is never second-guessed, so one on
          duty silences this entirely.

          The player's own come FIRST and are capped at `SWITCHES_OFFERED`, with
          the remainder counted rather than dropped. A dozen personas of theirs
          is a list they built themselves, and it is the one list that could push
          the composer's own fields off a 390px column. */}
      {offered.length > 0 && onSwitchDj && (
        <div className="text-[11px] space-y-1">
          <p className="text-gray-400 dark:text-gray-500">
            {dj?.name} knows {djHomeLabel(dj)}. For {def?.plural ?? medium}:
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
                {/* A persona of theirs is marked as theirs rather than left to be
                    recognised, since a name they chose can look exactly like a
                    built-in and the point of putting them first is lost if they
                    cannot tell which is which. */}
                <span className="text-gray-400 dark:text-gray-500">
                  {d.custom ? 'yours' : d.from}
                </span>
              </button>
            ))}
            {/* Stated, not silently dropped. A capped list that says nothing
                reads as the whole list, and then "it does not offer mine" is
                indistinguishable from "mine is fourth". */}
            {hidden > 0 && (
              <span className="text-gray-400 dark:text-gray-500">
                +{hidden} more in Your partner
              </span>
            )}
          </div>
        </div>
      )}

      {def && (
        <p className="text-[11px] text-gray-400 dark:text-gray-500">{def.provider}</p>
      )}

      {/* ── Catalogued: search and pick ─────────────────────────────────── */}
      {!isComposed && (
        picked ? (
          <div className="flex items-center gap-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/40 p-2.5">
            {typeof picked.meta.thumb === 'string' || typeof picked.meta.coverImage === 'string' ? (
              <img src={(picked.meta.thumb ?? picked.meta.coverImage) as string} alt="" className="w-10 h-10 rounded object-cover flex-shrink-0" />
            ) : null}
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{picked.title}</span>
              {picked.attribution && <span className="block text-xs text-gray-500 dark:text-gray-400 truncate">{picked.attribution}</span>}
            </span>
            <button onClick={() => setPicked(null)} disabled={disabled} title="Choose something else" className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              <X size={14} />
            </button>
          </div>
        ) : (
          <div>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              {searching && <Loader2 size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 animate-spin" />}
              <input
                type="text"
                value={q}
                onChange={e => setQ(e.target.value)}
                disabled={disabled}
                placeholder={def?.searchPlaceholder ?? 'Search…'}
                className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-50"
              />
            </div>

            {searchError && <p className="mt-2 text-xs text-red-500 dark:text-red-400">{searchError}</p>}

            {results.length > 0 && (
              <ul className="mt-2 max-h-72 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
                {results.map(o => (
                  <li key={o.id}>
                    <button
                      onClick={() => { setPicked(o); setResults([]); setQ(''); if (!framing) setFraming(o.framing) }}
                      disabled={disabled}
                      className="w-full flex items-center gap-3 p-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
                    >
                      <span className="flex-shrink-0 w-10 h-10 rounded overflow-hidden bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        {typeof o.meta.thumb === 'string' || typeof o.meta.coverImage === 'string'
                          ? <img src={(o.meta.thumb ?? o.meta.coverImage) as string} alt="" className="w-full h-full object-cover" />
                          : <Music2 size={14} className="text-gray-400" />}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{o.title}</span>
                        <span className="block text-xs text-gray-500 dark:text-gray-400 truncate">
                          {[o.attribution, o.meta.year, o.meta.date, o.meta.book].filter(Boolean).join(' · ')}
                        </span>
                        {o.perceptible.kind === 'text' && (
                          <span className="block text-[11px] text-gray-400 dark:text-gray-500 line-clamp-2 mt-0.5">{o.perceptible.body}</span>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      )}

      {/* ── Composed: author something doable ──────────────────────────── */}
      {isComposed && (
        <div className="space-y-2">
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            disabled={disabled}
            placeholder={def?.searchPlaceholder ?? 'Name it…'}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-50"
          />

          <div className="space-y-1.5">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs text-gray-400 dark:text-gray-500 w-4 flex-shrink-0">{i + 1}.</span>
                <input
                  type="text"
                  value={s}
                  onChange={e => setSteps(prev => prev.map((v, j) => (j === i ? e.target.value : v)))}
                  disabled={disabled}
                  placeholder="One concrete thing to do — what moves, and where to"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-50"
                />
                {steps.length > 1 && (
                  <button onClick={() => setSteps(prev => prev.filter((_, j) => j !== i))} disabled={disabled} className="p-1 text-gray-300 hover:text-red-500">
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            ))}
            {steps.length < 5 && (
              <button onClick={() => setSteps(prev => [...prev, ''])} disabled={disabled} className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 ml-6">
                <Plus size={11} /> another step
              </button>
            )}
          </div>

          {/* Performability, stated rather than only enforced. */}
          <p className="flex items-start gap-1.5 text-[11px] text-gray-400 dark:text-gray-500">
            <AlertTriangle size={11} className="flex-shrink-0 mt-0.5" />
            Concrete steps only — a second person has to be able to do this. “A movement expressing longing” is not a step.
          </p>

          {/* Shown vs invited. Not a preference: it is the difference between
              depicting an action and asking someone to perform one. */}
          <div className="flex gap-1.5">
            {(['shown', 'invited'] as ActionIntent[]).map(v => (
              <button
                key={v}
                onClick={() => setIntent(v)}
                disabled={disabled}
                className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors disabled:opacity-50 ${
                  intent === v
                    ? 'border-gray-900 dark:border-gray-100 text-gray-900 dark:text-gray-100'
                    : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400'
                }`}
              >
                {v === 'shown' ? 'I am describing it' : 'I am offering it to try'}
              </button>
            ))}
          </div>

          {vocabulary.length > 0 && !title && (
            <div>
              <p className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-1.5">Somewhere to start</p>
              <div className="flex flex-wrap gap-1.5">
                {vocabulary.map(v => (
                  <button
                    key={v.title}
                    onClick={() => applyVocabulary(v)}
                    disabled={disabled}
                    className="text-[11px] px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
                  >
                    {v.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Framing: required only where there is nothing to inherit ───────
          The placeholder carries the default rather than a prompt, because those
          are different questions. "Which part is in play?" is the right question
          when the answer is load-bearing and the player has to supply it; when
          the provider has already answered it, the useful thing to show is the
          answer that is about to be used, so leaving the field alone is a visible
          choice instead of a blank one.

          The hint stays under both, because it is what tells somebody what a
          framing even is — and the whole reason this field could be dropped from
          the required set is that it is unanswerable before you know that. */}
      <div>
        <input
          type="text"
          value={framing}
          onChange={e => setFraming(e.target.value)}
          disabled={disabled}
          placeholder={framingRequired
            ? 'Which part is in play?'
            : `${inheritedFraming} — narrow it, or leave it`}
          aria-label={framingRequired ? 'Which part is in play?' : 'Narrow what is in play (optional)'}
          className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-50"
        />
        {def && <p className="mt-1 text-[11px] text-gray-400 dark:text-gray-500">{def.framingHint}</p>}
      </div>

      {/* ── The relation: the turn's other choice ──────────────────────── */}
      {relationOffered && (
        <div>
          <p className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-1.5">
            {relationRequired ? 'The relation you are claiming' : 'The relation, if you want to name it'}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {relations.map(id => {
              const r = RELATIONS[id]
              const spent = spentRelations.includes(id)
              // Translation and embodiment only mean anything across a change of
              // medium. Marking that here saves a wasted turn.
              const needsChange = r.requiresMediumChange && !!previousMedium && medium === previousMedium
              return (
                <button
                  key={id}
                  onClick={() => setClaimed(c => (c === id ? '' : id))}
                  disabled={disabled || spent || needsChange}
                  title={spent ? 'Just used — pick another' : needsChange ? `${r.name} needs a change of medium` : `${r.does}. e.g. ${r.example}`}
                  className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors disabled:opacity-30 ${
                    claimed === id
                      ? 'border-gray-900 dark:border-gray-100 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-gray-400'
                  }`}
                >
                  {r.name}
                </button>
              )
            })}
          </div>
          {claimed && (
            <p className="mt-1.5 text-[11px] text-gray-500 dark:text-gray-400">{RELATIONS[claimed].does}. {RELATIONS[claimed].guidance}</p>
          )}
        </div>
      )}

      <button
        onClick={submit}
        disabled={!ready}
        className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-sm font-medium hover:brightness-110 dark:hover:brightness-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
      >
        {disabled ? <><Loader2 size={14} className="animate-spin" /> Reading it…</> : <><Send size={14} /> Offer it</>}
      </button>
    </div>
  )
}
