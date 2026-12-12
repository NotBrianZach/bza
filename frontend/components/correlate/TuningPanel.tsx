'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, Info, Plus, RotateCcw, SlidersHorizontal, Trash2, Volume2 } from 'lucide-react'
import { getMedium } from '@/lib/correlate/media'
import {
  AXIS_LIST, DEFAULT_SHARE, MUTED_SHARE, NOTES_MAX, SHARE_MAX, allShares, axisValue,
  choosePartner, continuationOf, isProportioned, isStarting, isUntouched, partnerMutedMedia,
  radioOf, shareLabel, startingTuning, tuningSummary, type Tuning, type TuningAxisId,
} from '@/lib/correlate/tuning'
import {
  CONTINUATION_HINTS, CONTINUATION_LABELS, CONTINUATION_OFF, CONTINUATION_STOPS,
} from '@/lib/correlate/continuation'
import { facetsFor, scopableMedia, selectedOptions, type Scopes } from '@/lib/correlate/scope'
import { DJS, djHomeLabel, djKnows, listedDjs, withKnows, type Dj } from '@/lib/correlate/djs'
import { allDjs, removeCustomDj, saveCustomDj } from '@/lib/djStore'
import {
  FOLLOW_PARTNER, VOICE_CHOICES, followsPartner, getVoice, speakingVoice,
} from '@/lib/correlate/voices'
import { personaSpeak } from '@/lib/persona'
import type { MediumId } from '@/lib/correlate/types'
import PresetPicker from './PresetPicker'

/** Snap points on the share slider. Fine-grained values are allowed; these are
 *  just where a drag settles, so a one-pixel wobble does not change a number. */
const SHARE_STEP = 5

/**
 * What the player asks of their partner, changeable between any two turns.
 *
 * This is the control for the one thing the two registries could not express:
 * proportion. "Mostly music, with an occasional stretch or art piece" was
 * previously only sayable by picking a different game, and the music-only tier that
 * would have made it sayable is exactly what this section deleted. So it becomes a
 * weighting instead of a game — which also makes it adjustable mid-game, and
 * adjustable mid-game is the better version: what you want from a partner changes
 * over twenty turns.
 *
 * Collapsed by default and summarised in one line, because a panel of controls open
 * above the composer would make the game look like a settings screen.
 */
export default function TuningPanel({
  media,
  coreMedia = [],
  tuning,
  onChange,
  accentText,
  disabled,
  onDuty,
}: {
  media: MediumId[]
  /**
   * The media this game cannot be played without, so "the default" means the same
   * thing here as it did at creation.
   *
   * Without it the reset button would mute the game's own media — `startingTuning`
   * gives them a floor and `isStarting` compares against it, so a panel that did
   * not know about them would both reset *away* from the default and report a
   * freshly created Embodiment game as already modified.
   */
  coreMedia?: MediumId[]
  tuning: Tuning
  onChange: (next: Tuning) => void
  accentText: string
  disabled?: boolean
  /**
   * The DJ actually on duty, for the voice row — which is not the same thing as
   * `tuning.dj` and cannot be derived from it here.
   *
   * `CorrelationBoard` resolves it from three sources and the last is a
   * deterministic pick off the session id, so the commonest case is a partner
   * with `tuning.dj` empty. The panel knows the roster but not the session, so
   * it has to be told; a panel that read `tuning.dj` would show "whoever's on
   * duty" with no name attached in exactly the case where a name exists.
   *
   * Optional because the voice row degrades to the generic label without it,
   * which is the right behaviour for any other caller rather than a bug.
   */
  onDuty?: Dj | null
}) {
  const [open, setOpen] = useState(false)
  /**
   * The DJs this browser knows about: the built-ins plus any the player wrote.
   *
   * Loaded in an effect rather than a useState initialiser because the list
   * comes from localStorage and this component server-renders — reading it
   * during the first render is a hydration mismatch. Empty until it lands,
   * which is why the row below renders nothing rather than an empty select.
   */
  const [djs, setDjs] = useState<Dj[]>([])
  /**
   * Narrow the picker to personas at home in one medium, or null for all of them.
   *
   * Reset whenever the panel is opened, in the same effect that reloads the
   * roster. A filter left over from last time would make the picker look like a
   * roster of three — and the player who set it has long since closed the panel
   * and forgotten, so the short list reads as personas having gone missing
   * rather than as a control still being on.
   */
  const [djFilter, setDjFilter] = useState<MediumId | null>(null)
  useEffect(() => { setDjs(allDjs()); setDjFilter(null) }, [open])
  /** Whether the write-or-edit form is showing, and what is in it. */
  const [writing, setWriting] = useState(false)
  const [draft, setDraft] = useState<{
    name: string; from: string; is: string; brief: string; knows: MediumId[]
    /**
     * For a fork keeping a built-in's name: take its place in the list, rather
     * than sit beside it under the same name. See `Dj.overrides`.
     *
     * Defaults TRUE when a built-in is forked, because keeping the name is the
     * default — the player opened this to keep that character, and the version
     * they just edited is the one they want under it. A rename makes the question
     * moot and the flag is dropped in `normalizeDj`.
     */
    overrides: boolean
  }>({ name: '', from: '', is: '', brief: '', knows: [], overrides: false })
  const [saveMiss, setSaveMiss] = useState('')
  /**
   * The roster, grouped by what each persona is at home in.
   *
   * Built in insertion order rather than sorted, so the groups come out in
   * roster order and the music ten stay at the top — which is where the default
   * tuning still points, and reordering a picker somebody has used before is a
   * worse cost than an alphabetised list is a benefit.
   *
   * A persona the player wrote has no declared home, so it would otherwise group
   * under 'whatever is on the table' beside nothing; 'Yours' is both shorter and
   * the thing they are actually looking for.
   */
  const djGroups = useMemo(() => {
    /*
     * Narrowed to one medium when the player has asked for that, which is the
     * question the headings answer slowly: "who is good for the medium I keep
     * playing in" against a roster of forty-one is nine optgroups of scrolling.
     *
     * `djKnows` rather than `djsFor`, and the difference is the whole reason the
     * two exist. `djsFor` is the suitability LIST and stays built-in, because
     * nobody but an author knows what their own untagged persona is about. This
     * is a player narrowing a picker by hand, and an untagged custom one is at
     * home with whatever is on the table — so hiding it from a filter the player
     * drove would be the interface overruling the field it told them to leave
     * blank.
     *
     * The selected persona survives the filter unconditionally. A `<select>`
     * whose `value` matches no option renders blank, so filtering the current
     * partner out would silently make the control claim nobody is answering.
     */
    /* `listedDjs` FIRST, so a built-in whose name one of theirs has taken over
       is gone before the medium filter runs. It keeps the selected one for the
       same reason this filter does, and the two have to agree about that or the
       select renders blank on a partner both of them dropped. */
    const listed = listedDjs(djs, tuning.dj)
    const shown = djFilter
      ? listed.filter(d => djKnows(d, djFilter) || d.id === tuning.dj)
      : listed
    const groups: { label: string; djs: Dj[] }[] = []
    for (const d of shown) {
      const label = d.custom ? 'Yours' : djHomeLabel(d)
      const found = groups.find(g => g.label === label)
      if (found) found.djs.push(d)
      else groups.push({ label, djs: [d] })
    }
    /* 'Yours' to the front. It is built last because customs come last out of
       `allDjs`, and leaving it there put somebody's own partners below eight
       headings of built-ins — the opposite of the ordering the composer's switch
       row already uses, and the complaint that prompted moving this here. */
    return groups.sort((a, b) => Number(b.label === 'Yours') - Number(a.label === 'Yours'))
  }, [djs, djFilter, tuning.dj])
  /**
   * The persona the select is pointing at, and whether it is one of theirs.
   *
   * Derived once rather than re-found at each of the five places that asked, which
   * is also what makes the three-way button below readable: "mine", "a built-in"
   * and "nothing selected" are three different offers and they were previously
   * two `djs.find(...)` calls apart.
   */
  /*
   * Widened by `tuning.djKnows`, so every one of those five places sees the
   * partner as the game actually has them — taught whatever the reply row asked
   * for. The board does the same thing to `onDuty` at its own resolution point;
   * this is the selected-by-id path, which is a different lookup for the same
   * object and would otherwise show the pristine built-in while the composer
   * showed the modified one.
   *
   * It matters most at the fork form below: the draft prefills from here, so the
   * taught media arrive already ticked and saving is what makes them permanent.
   * Prefilling from the unmodified roster entry would quietly discard the
   * modification at the exact moment the player was trying to keep it.
   */
  const selectedDj = withKnows(djs.find(d => d.id === tuning.dj) ?? null, tuning.djKnows)
  const myDj = selectedDj?.custom ? selectedDj : null
  /**
   * The media this partner has been taught but not saved, for the notice.
   *
   * Read off the roster entry rather than off `selectedDj`, which is already
   * widened — asking the widened one what it was taught would always answer
   * nothing.
   */
  const taught = useMemo(() => {
    const base = djs.find(d => d.id === tuning.dj)
    if (!base || base.knows.length === 0) return []
    return (tuning.djKnows ?? []).filter(m => !base.knows.includes(m))
  }, [djs, tuning.dj, tuning.djKnows])
  /** Which medium's facets are expanded. One at a time — twelve open at once is a wall. */
  const [openScope, setOpenScope] = useState<MediumId | null>(null)
  const summary = useMemo(() => tuningSummary(tuning, media), [tuning, media])
  // `isUntouched`, not `isNeutral`: continuation never reaches the interpreter, so
  // it is not part of the weighting — but it is something the player set, and a
  // reset button that hid itself while it was on would be lying.
  const neutral = isUntouched(tuning)
  // Two different resets, because the default is no longer the empty object. One
  // restores the default; the other clears it, which is a real thing to want and
  // would otherwise have no control at all now that "unweighted" is somewhere a
  // game has to be taken rather than where it starts.
  const atDefault = useMemo(() => isStarting(tuning, media, coreMedia), [tuning, media, coreMedia])
  const scopes: Scopes = tuning.scopes ?? {}
  const carry = continuationOf(tuning)
  // Held raw rather than normalized, so typing a space does not have the cursor
  // jump. `normalizeTuning` collapses and trims it server-side, which is the
  // coercion point every path goes through anyway.
  const notes = tuning.notes ?? ''
  const narrowable = useMemo(() => scopableMedia(media), [media])
  /**
   * The preview's cancel handle, so a second click replaces the first.
   *
   * Eight voices means a player auditions several in a row, and without this the
   * generated ones overlap — `personaSpeak`'s Cloud Run path plays its own
   * `Audio` element and does not stop a previous one.
   */
  const cancelPreview = useRef<(() => void) | null>(null)

  /** Every medium's raw share plus the proportion it works out to. */
  const shares = useMemo(() => allShares(tuning, media), [tuning, media])
  const proportioned = isProportioned(tuning)

  const setShare = (medium: MediumId, share: number) => {
    const next = { ...tuning.shares }
    // Dropping a value equal to the default keeps the stored object canonical, so
    // "nobody has touched this" stays a key count rather than a comparison.
    if (share === DEFAULT_SHARE) delete next[medium]
    else next[medium] = share
    onChange({ ...tuning, shares: next })
  }

  const setAxis = (id: TuningAxisId, value: number) => {
    const axes = { ...tuning.axes }
    const axis = AXIS_LIST.find(a => a.id === id)!
    if (value === axis.neutral) delete axes[id]
    else axes[id] = value
    onChange({ ...tuning, axes })
  }

  /**
   * Toggle one option of one facet.
   *
   * Pruning empty facets and empty media as it goes keeps the stored value in the
   * shape `normalizeScopes` would produce, so what the controls hold and what the
   * database holds never differ — and `isNeutral` stays a key count.
   */
  const toggleOption = (medium: MediumId, facetId: string, optionId: string) => {
    const next: Scopes = { ...scopes }
    const forMedium = { ...(next[medium] ?? {}) }
    const current = forMedium[facetId] ?? []

    const chosen = current.includes(optionId)
      ? current.filter(id => id !== optionId)
      : [...current, optionId]

    if (chosen.length === 0) delete forMedium[facetId]
    else forMedium[facetId] = chosen

    if (Object.keys(forMedium).length === 0) delete next[medium]
    else next[medium] = forMedium

    onChange({ ...tuning, scopes: next })
  }

  const clearMedium = (medium: MediumId) => {
    const next: Scopes = { ...scopes }
    delete next[medium]
    onChange({ ...tuning, scopes: next })
  }

  /** How many options are chosen across a medium's facets, for the collapsed row. */
  const narrowedCount = (medium: MediumId) =>
    Object.values(scopes[medium] ?? {}).reduce((n, ids) => n + ids.length, 0)

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
      >
        <SlidersHorizontal size={14} className={accentText} />
        <span className="text-xs font-semibold text-gray-700 dark:text-gray-200">Your partner</span>
        <span className="ml-auto flex items-center gap-1.5 min-w-0">
          <span className="text-[11px] text-gray-400 dark:text-gray-500 truncate max-w-[11rem]">
            {neutral ? 'unweighted' : summary}
          </span>
          <ChevronDown
            size={13}
            className={`text-gray-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {open && (
        <div className="px-4 pb-4 pt-1 border-t border-gray-100 dark:border-gray-700 space-y-4">
          <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
            This changes what your partner reaches <em>for</em>. It never changes what makes a
            connection hold, and it takes effect on your next move.
          </p>

          {/* ── WHO IS ANSWERING ───────────────────────────────────────────
              Here rather than only on the empty table, because a partner you
              can choose once and never change is a setting disguised as a
              choice — and because this panel is already the answer to "what
              does my partner reach for", which is the only thing a DJ changes.

              It writes `tuning.dj`, so it persists with the game and reaches
              the server on every turn, and "The game's own" writes null and
              gives back exactly the prompt this engine had before DJs existed. */}
          {djs.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-1">
                Who is answering
              </p>
              {/* ── NARROW THE LIST BY MEDIUM ──────────────────────────────
                  The headings already answer "who is good for Art", and they
                  answer it by scrolling: forty-one personas across nine
                  optgroups in a control that shows about six rows at a time.
                  These chips answer it in one tap.

                  Finding only — this writes no tuning and changes no data,
                  which is why it is local state and not a stored field. It is
                  the third of three things "change the selected persona's
                  medium" could have meant and the only one that is purely a
                  shortcut to something already reachable.

                  Same twelve chips, same order and same labels as the draft
                  form's `knows` row below, because they are the same question
                  about the same objects and two vocabularies for that is how an
                  interface teaches somebody it has two different things in it.
                  The count goes in the title rather than the label: it is the
                  answer to "is there anybody for Dance at all", which is worth
                  having and not worth the width. */}
              <div className="flex flex-wrap gap-1 mb-1.5">
                <button
                  onClick={() => setDjFilter(null)}
                  disabled={disabled}
                  className={`text-[10px] px-1.5 py-0.5 rounded-full border transition-colors disabled:opacity-50 ${
                    djFilter === null
                      ? 'border-gray-400 dark:border-gray-400 text-gray-800 dark:text-gray-100 font-medium'
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-400'
                  }`}
                >
                  Anyone
                </button>
                {media.map(id => {
                  const m = getMedium(id)
                  if (!m) return null
                  const n = djs.filter(d => djKnows(d, id)).length
                  return (
                    <button
                      key={id}
                      onClick={() => setDjFilter(f => (f === id ? null : id))}
                      disabled={disabled}
                      title={`${n} at home in ${m.plural}`}
                      className={`text-[10px] px-1.5 py-0.5 rounded-full border transition-colors disabled:opacity-50 ${
                        djFilter === id
                          ? 'border-gray-400 dark:border-gray-400 text-gray-800 dark:text-gray-100 font-medium'
                          : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-400'
                      }`}
                    >
                      {m.plural}
                    </button>
                  )
                })}
              </div>
              <select
                value={tuning.dj ?? ''}
                disabled={disabled}
                /* `choosePartner`, not a spread. It also lifts the mute off the
                   media the chosen persona is at home in, because `dj` and
                   `shares` are independent fields and nothing used to join them:
                   on the default `music: 100` tuning, choosing the Calculator
                   left mathematics and science at zero and the reply enum holding
                   music alone. See `partnerMutedMedia`. */
                onChange={e => onChange(choosePartner(
                  tuning, djs.find(d => d.id === e.target.value), media, coreMedia,
                ))}
                className="w-full text-[11px] px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:outline-none disabled:opacity-50"
              >
                <option value="">The game&rsquo;s own — no character added</option>
                {/* Yours first, because they are the ones somebody came here
                    looking for: a picker that opens on ten record people and
                    buries the partner you wrote under eight headings is one you
                    scroll past your own work in. */}
                {/* Grouped by what each one is at home in, because the roster is
                    no longer ten record people: twenty names in a flat list is a
                    wall, and the question somebody opens this with is "who is
                    good for the medium I keep playing in" rather than "who is
                    twelfth". The group headings are the medium tabs' own labels,
                    so the two controls name the same things the same way. */}
                {djGroups.map(g => (
                  <optgroup key={g.label} label={g.label}>
                    {g.djs.map(d => (
                      <option key={d.id} value={d.id}>{d.name} — {d.from}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {/* Why a heading the filter should have hidden is still showing.
                  The selected persona is kept unconditionally — a `<select>`
                  whose value matches no option renders blank — so filtering to
                  Art under a mathematics partner leaves one Mathematics row in
                  the list, and an unexplained row reads as a broken filter. */}
              {djFilter && selectedDj && !djKnows(selectedDj, djFilter) && (
                <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">
                  {selectedDj.name} is still listed because they are the one answering.
                </p>
              )}
              {/* ── YOUR OWN PARTNERS, WRITTEN AND EDITED HERE ─────────────
                  This used to live on the empty table and nowhere else, which
                  meant the one surface for making a partner was one you stop
                  seeing after the first move. So a player mid-game had a picker
                  listing every built-in character and no way to add one of their own
                  — and anybody who had written one had no way back in to fix a
                  brief that was not landing. A partner you can create once and
                  never modify is the same bug as one you can choose once and
                  never change, which is why the picker was moved here in the
                  first place.

                  The empty-table chooser stays: opening a game is exactly when
                  you want to pick who deals, and this is the panel for changing
                  your mind later. Both write `tuning.dj` through this same
                  `onChange`, so neither is the privileged one. */}
              <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                {/* ── AND A BUILT-IN CAN BE FORKED ────────────────────────
                    "From the persona list I should be able to change the
                    selected one to support a different medium" — asked for
                    directly, and this is it, because the form this opens already
                    has the twelve medium chips in it.

                    A built-in is not edited in place. `DJS` is a module constant
                    compiled into the bundle and shared by every game in every
                    browser, so "The Calculator also does Art" could only mean one
                    of two things: a per-game override threaded through `knows`
                    everywhere it is read (`djHomeLabel`, `djFamilies`,
                    `suggestDjsFor`, `choosePartner`), or a copy. The copy is the
                    one that needs no new concept — a custom persona ALREADY has
                    editable media, localStorage storage, `normalizeDj`
                    validation, first position in the composer's switch row, and
                    an author who may also rewrite the brief while they are there.

                    `saveCustomDj` derives the id from the name, so a fork keeping
                    the name becomes `custom:the-calculator` and cannot shadow
                    `cambridge` — which is the guarantee `normalizeDj` was written
                    for, arrived at from the other direction. */}
                <button
                  onClick={() => {
                    /* `selectedDj` is widened by `tuning.djKnows`, so a partner
                       taught artwork by the reply row opens this form with
                       artwork already ticked. That is the whole save path for the
                       in-place modification: the thing the player wants to keep
                       is already in the draft, and Save makes it permanent. */
                    setDraft(selectedDj
                      ? {
                        name: selectedDj.name, from: selectedDj.from, is: selectedDj.is,
                        brief: selectedDj.brief, knows: selectedDj.knows,
                        /* A fork of a BUILT-IN defaults to taking its place.
                           Editing one of their own is not a fork at all — it
                           replaces itself by id, and `normalizeDj` would drop the
                           flag anyway unless the name matched a built-in. */
                        overrides: !selectedDj.custom,
                      }
                      : { name: '', from: '', is: '', brief: '', knows: [], overrides: false })
                    setWriting(w => !w)
                    setSaveMiss('')
                  }}
                  disabled={disabled}
                  className="inline-flex items-center gap-1 text-[10px] text-gray-600 dark:text-gray-300 underline decoration-dotted underline-offset-2 hover:decoration-solid disabled:opacity-50"
                >
                  <Plus size={10} />
                  {/* Named for what it will do, because one button is three
                      different offers depending on whose partner is selected, and
                      a button that silently changes meaning is one somebody
                      presses expecting another of them. "A copy" rather than
                      "Edit", because editing the Calculator for everybody is what
                      it is NOT doing. */}
                  {myDj
                    ? `Edit ${myDj.name}`
                    : selectedDj
                      ? `Edit a copy of ${selectedDj.name}`
                      : 'Write your own partner'}
                </button>
                {myDj && (
                  <button
                    onClick={() => {
                      removeCustomDj(tuning.dj!)
                      setDjs(allDjs())
                      /* Hand the game back to its own voice rather than to an id
                         that no longer resolves: `normalizeTuning` would drop it
                         server-side anyway, so leaving it set would mean the
                         panel and the prompt disagreed until the next reload. */
                      /* Clears the partner and leaves every share where it is.
                         Removing somebody is not a reason to re-mute media the
                         game has been answering in. */
                      onChange(choosePartner(tuning, null, media))
                      setWriting(false)
                    }}
                    disabled={disabled}
                    className="inline-flex items-center gap-1 text-[10px] text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-50"
                  >
                    <Trash2 size={10} />
                    Remove
                  </button>
                )}
              </div>

              {writing && (
                <div className="mt-2 space-y-2 rounded-lg border border-gray-200 dark:border-gray-700 p-2">
                  {/* Said once, at the top, when the form was opened off a
                      built-in. Everything below is prefilled from somebody who is
                      still in the picker unchanged, and a form full of the
                      Calculator's own words with a Save button under it reads as
                      editing the Calculator — which is the one thing it does not
                      do. The medium chips are the row most people opened this for,
                      so the sentence names them. */}
                  {!myDj && selectedDj && (
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-relaxed">
                      A copy of {selectedDj.name}, saved under <em>Yours</em> — the original
                      stays as it is. Change the media below to have them answer somewhere
                      else, and the brief too if you like.
                    </p>
                  )}
                  <div className="flex gap-2">
                    <input
                      value={draft.name}
                      onChange={e => setDraft(d => ({ ...d, name: e.target.value }))}
                      placeholder="Name"
                      className="flex-1 min-w-0 text-[11px] px-2 py-1 rounded border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800"
                    />
                    <input
                      value={draft.from}
                      onChange={e => setDraft(d => ({ ...d, from: e.target.value }))}
                      placeholder="From (optional) — e.g. Hull, 2004"
                      className="flex-1 min-w-0 text-[11px] px-2 py-1 rounded border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800"
                    />
                  </div>
                  <textarea
                    value={draft.brief}
                    onChange={e => setDraft(d => ({ ...d, brief: e.target.value }))}
                    placeholder="What do they reach for? Write it to them: “You open with…”"
                    rows={3}
                    className="w-full text-[11px] px-2 py-1 rounded border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 resize-none"
                  />
                  {/* Which media theirs is especially for. Untagged means offered
                      for all of them, which is what an empty `knows` says, so
                      there is nothing anybody has to fill in here. */}
                  <div className="flex flex-wrap gap-1">
                    {media.map(id => {
                      const m = getMedium(id)
                      if (!m) return null
                      const on = draft.knows.includes(id)
                      return (
                        <button
                          key={id}
                          onClick={() => setDraft(d => ({
                            ...d,
                            knows: on ? d.knows.filter(x => x !== id) : [...d.knows, id],
                          }))}
                          className={`text-[10px] px-1.5 py-0.5 rounded-full border transition-colors ${
                            on
                              ? 'border-gray-900 dark:border-gray-100 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                              : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400'
                          }`}
                        >
                          {m.plural}
                        </button>
                      )
                    })}
                  </div>
                  <p className="text-[10px] text-gray-400 dark:text-gray-500">
                    {draft.knows.length === 0
                      ? 'Tap any they are especially for — or leave it blank and they are offered for everything.'
                      : 'Offered when you pick those.'}
                  </p>
                  {/* ── OVERRIDE THE NAME, OR TAKE A NEW ONE ─────────────────
                      Shown only while the draft name is still a BUILT-IN's,
                      because that is the only case where the answer changes
                      anything: a rename settles it by itself, and a persona of
                      their own already replaces itself by id.

                      The question is asked because the alternative was asking it
                      silently. A fork keeping its name saves as
                      `custom:the-calculator`, which cannot shadow `cambridge` —
                      a guarantee worth keeping — and the DISPLAY consequence was
                      two rows both reading "The Calculator", one of them the
                      version just rejected. The only way out was renaming yours,
                      which taxes exactly what the edit was for.

                      Still a pair of radio-ish buttons rather than a silent
                      default, because "my list no longer offers the original" is
                      a real consequence and somebody should have said yes to it.
                      Nothing is destroyed either way: `overrides` is a display
                      rule over `DJS`, which is a module constant and cannot be
                      edited, so unticking it brings the original straight back. */}
                  {DJS.some(d => d.name === draft.name.trim()) && (
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 flex-wrap">
                        {([true, false] as const).map(on => (
                          <button
                            key={String(on)}
                            onClick={() => setDraft(d => ({ ...d, overrides: on }))}
                            disabled={disabled}
                            className={`text-[10px] px-1.5 py-0.5 rounded-full border transition-colors disabled:opacity-50 ${
                              draft.overrides === on
                                ? 'border-gray-400 dark:border-gray-400 text-gray-800 dark:text-gray-100 font-medium'
                                : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-400'
                            }`}
                          >
                            {on ? `Use mine as ${draft.name.trim()}` : 'Keep both'}
                          </button>
                        ))}
                      </div>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500">
                        {draft.overrides
                          ? `Your version takes ${draft.name.trim()}'s place in the list. Untick, or rename, to keep the original too.`
                          : `Both will be listed as ${draft.name.trim()} — rename yours to tell them apart.`}
                      </p>
                    </div>
                  )}
                  {saveMiss && (
                    <p className="text-[10px] text-amber-600 dark:text-amber-400">{saveMiss}</p>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const saved = saveCustomDj(draft)
                        if (!saved) {
                          setSaveMiss('A partner needs a name and something they reach for.')
                          return
                        }
                        setDjs(allDjs())
                        /* Through `choosePartner` like every other door, though
                           this is the one where it usually does nothing: a
                           persona whose author tapped no media has an empty
                           `knows`, which claims nothing and so is contradicted by
                           nothing. It matters for the author who DID tap some. */
                        onChange(choosePartner(tuning, saved, media, coreMedia))
                        setWriting(false)
                        setSaveMiss('')
                      }}
                      disabled={disabled}
                      className={`text-[10px] font-medium px-2 py-1 rounded-full ${accentText} border border-current disabled:opacity-50`}
                    >
                      Save and pick them
                    </button>
                    <button
                      onClick={() => { setWriting(false); setSaveMiss('') }}
                      className="text-[10px] text-gray-500 dark:text-gray-400 px-1 py-1"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* ── TAUGHT, AND NOT YET SAVED ────────────────────────────────
                  The one notice this feature genuinely needs. The modification
                  is real and is already shaping replies, and it is also the only
                  state here that can vanish without the player doing anything to
                  it: `choosePartner` drops it on any change of partner, which is
                  correct — media taught to The Calculator say nothing about the
                  Steelworker — and is a surprise unless somebody said so first.

                  Keyed on `taught` and not on `tuning.djKnows`, so it disappears
                  the moment the media become part of a saved persona rather than
                  lingering as a warning about something already permanent. */}
              {taught.length > 0 && !writing && (
                <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1 leading-relaxed">
                  {selectedDj?.name} has picked up{' '}
                  {taught.map(m => getMedium(m)?.plural ?? m).join(', ')} for this game, from what
                  you asked for. Choosing a different partner drops that —{' '}
                  {myDj ? `save ${myDj.name}` : `save a copy of ${selectedDj?.name}`} to keep it.
                </p>
              )}

              {tuning.dj && !writing && (
                <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 leading-relaxed">
                  {selectedDj?.is}
                  {' '}Their taste chooses between the answers these settings allow; it never
                  overrules them.
                </p>
              )}

              {/* ── WHEN THE CHOSEN PARTNER CANNOT USE WHAT IT KNOWS ────────
                  The standing version of the mute bug, for the games
                  `choosePartner` cannot reach.

                  That function lifts the mute as part of the write, so a partner
                  picked from here or from either of the other two doors arrives
                  able to answer. Two cases are left over and both are real: a
                  game stored BEFORE this existed, which is every game anybody has
                  already played with a partner set, and a player who picked
                  somebody and then muted their media by hand further down this
                  same panel. In both the paragraph above is flatly untrue —
                  "their taste chooses between the answers these settings allow"
                  when these settings allow no answer their taste is about.

                  Stated rather than silently repaired, which is the distinction
                  `partnerMutedMedia` exists to hold. The second case is somebody
                  having moved a slider deliberately, after choosing the partner,
                  and a panel that undid that write the moment it rendered would
                  be arguing with the person using it. So: a sentence and a
                  button. It is also the one place in /play where a mute is ever
                  named out loud, and a mute that answers with a perfectly good
                  song instead of an error is the single failure in this engine
                  nobody has ever been able to see.

                  Keyed on `tuning.dj` and NOT on `onDuty`, which is the opposite
                  of the voice row directly below and deliberate. A partner nobody
                  picked leaves `tuning.dj` empty, and the turn route reads the
                  partner from that field alone — so an unpicked persona shapes no
                  reply, is contradicted by no mute, and warning about it would be
                  inventing a problem while the select above still correctly reads
                  "the game's own". */}
              {!writing && (() => {
                const stranded = partnerMutedMedia(tuning, selectedDj, media)
                if (stranded.length === 0) return null
                const names = stranded.map(m => getMedium(m)?.plural ?? m)
                const list = names.length === 1
                  ? names[0]
                  : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
                return (
                  <div className="mt-1.5 rounded-lg border border-amber-300/60 dark:border-amber-500/30 bg-amber-50/60 dark:bg-amber-500/5 px-2 py-1.5">
                    <p className="text-[10px] text-amber-700 dark:text-amber-400 leading-relaxed">
                      {selectedDj?.name} is at home in {djHomeLabel(selectedDj)}, and {list}{' '}
                      {names.length === 1 ? 'is' : 'are'} muted below — so nothing they know
                      can come back as a reply.
                    </p>
                    <button
                      onClick={() => onChange(choosePartner(tuning, selectedDj, media, coreMedia))}
                      disabled={disabled}
                      className="mt-1 text-[10px] font-medium text-amber-800 dark:text-amber-300 underline decoration-dotted underline-offset-2 hover:decoration-solid disabled:opacity-50"
                    >
                      Let them answer in {list.toLowerCase()}
                    </button>
                  </div>
                )
              })()}
            </div>
          )}

          <PresetPicker
            tuning={tuning}
            media={media}
            onRecall={onChange}
            accentText={accentText}
            disabled={disabled}
          />

          {/* How much of the answering each medium gets.
              The percentage on the right is the point of this control. The raw
              slider is a weight, and a weight on its own hides the thing the
              player actually set: 100 on music next to eleven media left at 50
              is fifteen per cent music, which reads as "mostly" and plays as a
              minority. The old four-stop version could not show that, and that
              is how a game set to mostly music filled up with stretches. */}
          <div>
            <div className="flex items-baseline gap-2 mb-1">
              <p className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500">
                How much of its answering
              </p>
              <p className="ml-auto text-[10px] text-gray-400 dark:text-gray-500">
                share of replies
              </p>
            </div>
            <ul className="space-y-2">
              {shares.map(({ medium: id, share, target }) => {
                const medium = getMedium(id)
                const off = share === MUTED_SHARE
                return (
                  <li key={id}>
                    <div className="flex items-center gap-2">
                      <span
                        title={medium?.provider}
                        className={`text-xs w-[5.5rem] flex-shrink-0 truncate ${
                          off
                            ? 'text-gray-400 dark:text-gray-500 line-through'
                            : 'text-gray-700 dark:text-gray-200'
                        }`}
                      >
                        {medium?.plural ?? id}
                      </span>
                      <input
                        type="range"
                        min={MUTED_SHARE}
                        max={SHARE_MAX}
                        step={SHARE_STEP}
                        value={share}
                        disabled={disabled}
                        onChange={e => setShare(id, Number(e.target.value))}
                        aria-label={`${medium?.plural ?? id} share`}
                        className="flex-1 min-w-0 accent-gray-700 dark:accent-gray-300 disabled:opacity-50"
                      />
                      <span
                        title={off
                          ? 'Never answers here. Still yours to play.'
                          : `weight ${share} of ${SHARE_MAX} — ${shareLabel(share)}`}
                        className={`text-[11px] w-10 text-right flex-shrink-0 tabular-nums ${
                          off ? 'text-gray-400 dark:text-gray-500' : accentText
                        }`}
                      >
                        {off ? 'off' : `${Math.round(target * 100)}%`}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
            <p className="mt-2 text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed">
              {proportioned
                ? 'Those percentages are enforced: a medium that has had more than its share ' +
                  'is removed from what your partner may answer in until the chain catches up. ' +
                  'Turning one to zero only stops it answering there — it stays yours to play.'
                : 'Drag one and the rest rebalance around it. Until you do, every medium is ' +
                  'equally available and nothing is enforced.'}
            </p>
          </div>

          {/* Where in each medium it may reach. One medium expanded at a time —
              twelve media times two or three facets is a wall of chips, and the
              player is looking for one of them. */}
          {narrowable.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-2">
                Where in each one
              </p>
              <ul className="space-y-1">
                {narrowable.map(id => {
                  const medium = getMedium(id)
                  const facets = facetsFor(id)
                  const count = narrowedCount(id)
                  const expanded = openScope === id
                  return (
                    <li key={id} className="rounded-lg border border-gray-100 dark:border-gray-700">
                      <button
                        onClick={() => setOpenScope(expanded ? null : id)}
                        className="w-full flex items-center gap-2 px-2 py-1.5 text-left hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors rounded-lg"
                      >
                        <span className="text-xs text-gray-700 dark:text-gray-200">
                          {medium?.plural ?? id}
                        </span>
                        <span className={`ml-auto text-[10px] ${count > 0 ? accentText : 'text-gray-400 dark:text-gray-500'}`}>
                          {count > 0 ? `${count} chosen` : 'anything'}
                        </span>
                        <ChevronDown
                          size={12}
                          className={`text-gray-400 flex-shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
                        />
                      </button>

                      {expanded && (
                        <div className="px-2 pb-2 space-y-2.5">
                          {facets.map(facet => {
                            const chosen = selectedOptions(scopes, id, facet.id)
                            return (
                              <div key={facet.id}>
                                <div className="flex items-baseline gap-1.5">
                                  <p className="text-[11px] font-medium text-gray-600 dark:text-gray-300">
                                    {facet.name}
                                  </p>
                                  {facet.enforcement === 'guided' && (
                                    <span
                                      title={facet.caveat}
                                      className="flex items-center gap-0.5 text-[9px] text-amber-600 dark:text-amber-500 cursor-help"
                                    >
                                      <Info size={9} /> steers only
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-gray-400 dark:text-gray-500 mb-1 leading-relaxed">
                                  {facet.does}
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {facet.options.map(option => {
                                    const on = chosen.includes(option.id)
                                    return (
                                      <button
                                        key={option.id}
                                        disabled={disabled}
                                        onClick={() => toggleOption(id, facet.id, option.id)}
                                        aria-pressed={on}
                                        className={`text-[10px] px-1.5 py-0.5 rounded-md transition-colors disabled:opacity-50 ${
                                          on
                                            ? 'bg-gray-800 text-white dark:bg-gray-100 dark:text-gray-900'
                                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600'
                                        }`}
                                      >
                                        {option.label}
                                      </button>
                                    )
                                  })}
                                </div>
                                {facet.enforcement === 'guided' && chosen.length > 0 && (
                                  <p className="mt-1 text-[10px] text-gray-400 dark:text-gray-500 leading-relaxed">
                                    {facet.caveat}
                                  </p>
                                )}
                              </div>
                            )
                          })}

                          {count > 0 && (
                            <button
                              onClick={() => clearMedium(id)}
                              disabled={disabled}
                              className="text-[10px] text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors disabled:opacity-50"
                            >
                              Anything in {(medium?.plural ?? id).toLowerCase()}
                            </button>
                          )}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
              <p className="mt-2 text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed">
                Picking several in one row means any of them. Narrowing only binds your
                partner — you may still play whatever you like.
              </p>
            </div>
          )}

          <div className="space-y-3">
            {AXIS_LIST.map(axis => {
              const value = axisValue(tuning, axis.id)
              return (
                <div key={axis.id}>
                  <div className="flex items-baseline gap-2">
                    <p className="text-xs font-medium text-gray-700 dark:text-gray-200">{axis.name}</p>
                    <p className={`text-[11px] ml-auto ${value === axis.neutral ? 'text-gray-400 dark:text-gray-500' : accentText}`}>
                      {axis.labels[value]}
                    </p>
                  </div>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed mb-1">{axis.does}</p>
                  <input
                    type="range"
                    min={0}
                    max={axis.labels.length - 1}
                    step={1}
                    value={value}
                    disabled={disabled}
                    onChange={e => setAxis(axis.id, Number(e.target.value))}
                    aria-label={axis.name}
                    className="w-full accent-gray-700 dark:accent-gray-300 disabled:opacity-50"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400 dark:text-gray-500">
                    <span>{axis.low}</span>
                    <span>{axis.high}</span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* How the partner sounds.
              Here rather than in app settings because it belongs to this game:
              two chains open in two tabs can reasonably have different partners,
              and a player who gives a Duel a rival's voice does not thereby want
              it in Embodiment. It is the same argument `scopes` makes for living
              in Tuning.

              LAST in the panel, below the free-text box, and deliberately: every
              other control changes what the partner reaches for, and this one
              changes nothing about the turn at all. It is never sent to the
              model — see `TuningVoice`. Putting it among the instructions would
              suggest it was one. */}
          <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-baseline gap-2 mb-1.5">
              <p className="text-xs font-medium text-gray-700 dark:text-gray-200">Its voice</p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500">
                when anything reads the chain aloud
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={tuning.voice.persona ?? 'custom'}
                onChange={e => onChange({
                  ...tuning,
                  voice: { ...tuning.voice, persona: e.target.value },
                })}
                disabled={disabled}
                aria-label="The partner’s voice"
                className="text-xs px-2 py-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 disabled:opacity-50"
              >
                {/* FIRST and the default, because every DJ declares the voice it
                    is read in and deferring to that is the answer that matches
                    whoever is actually answering. The seven below it are the
                    override — a player who wants the Steelworker read warmly.
                    Not from `VOICE_CHOICES`: it is not a voice, it is the rule
                    for picking one. See `FOLLOW_PARTNER`. */}
                <option value={FOLLOW_PARTNER}>
                  {onDuty ? `${onDuty.name}’s own` : 'Whoever’s on duty'}
                </option>
                {VOICE_CHOICES.map(v => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>

              {/* A preview, because a list of eight names tells you nothing about
                  what any of them sound like — and the only way to find out
                  otherwise is to start a radio run. Speaks the chosen voice
                  directly rather than through the game's own speaker, so it
                  works with hands-free off.

                  Through `speakingVoice` like the game's own speaker is, and
                  that is the point of a preview: with "whoever's on duty"
                  selected it has to play the partner's actual voice, not the
                  fallback. A preview that resolved differently from the thing
                  it previews is worse than no preview. */}
              <button
                onClick={() => {
                  cancelPreview.current?.()
                  const heard = speakingVoice(tuning.voice.persona, onDuty?.voice)
                  cancelPreview.current = personaSpeak(
                    `${getVoice(heard)?.name ?? 'This'} is how your partner will read the chain.`,
                    undefined,
                    () => { cancelPreview.current = null },
                    {
                      personaId: heard,
                      engine: tuning.voice.engine === 'ai' ? 'elevenlabs' : 'browser',
                    },
                  )
                }}
                disabled={disabled}
                className="flex items-center gap-1.5 text-[11px] font-medium px-2 py-1 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
              >
                <Volume2 size={11} /> Hear it
              </button>

              {/* The engine, as a toggle rather than a second dropdown. The
                  honest framing is the tradeoff: the good voice costs a request
                  per utterance, and the free one is the robot. */}
              <button
                onClick={() => onChange({
                  ...tuning,
                  voice: { ...tuning.voice, engine: tuning.voice.engine === 'ai' ? 'browser' : 'ai' },
                })}
                disabled={disabled}
                aria-pressed={tuning.voice.engine === 'ai'}
                title={tuning.voice.engine === 'ai'
                  ? 'Using the generated voice. Costs a request per line read.'
                  : 'Using the browser’s built-in voice. Free, and it sounds like it.'}
                className={`text-[11px] font-medium px-2 py-1 rounded-lg transition-colors disabled:opacity-50 ${
                  tuning.voice.engine === 'ai'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                }`}
              >
                {tuning.voice.engine === 'ai' ? 'generated' : 'browser voice'}
              </button>
            </div>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed mt-1.5">
              {/* Describes what will be HEARD, so it resolves the sentinel too —
                  and names the voice when it came from the partner, because
                  "whoever's on duty" on its own does not tell you what that
                  sounds like. */}
              {getVoice(speakingVoice(tuning.voice.persona, onDuty?.voice))?.is
                ?? 'No character at all.'}
              {followsPartner(tuning.voice.persona) && onDuty && (
                <> ({getVoice(speakingVoice(tuning.voice.persona, onDuty.voice))?.name}, because
                  that is how {onDuty.name} is read.)</>
              )}
              {' '}This is presentation only — your partner is never told how it is being read.
            </p>
          </div>

          {/* The escape hatch, after the controls rather than before them: it is
              for what they could not say, and a player who meets a text box first
              will type what a slider already does. Deliberately not a chat input —
              it is a standing instruction that rides every turn until changed, and
              the character count is there because its cap is real. */}
          <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-baseline gap-2">
              <p className="text-xs font-medium text-gray-700 dark:text-gray-200">In your own words</p>
              <p className={`text-[11px] ml-auto ${notes ? accentText : 'text-gray-400 dark:text-gray-500'}`}>
                {notes ? `${notes.length}/${NOTES_MAX}` : 'nothing yet'}
              </p>
            </div>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed mb-1.5">
              Anything the controls above cannot say. It is asked of your partner on every
              turn until you change it.
            </p>
            <textarea
              value={notes}
              disabled={disabled}
              maxLength={NOTES_MAX}
              rows={2}
              onChange={e => onChange({ ...tuning, notes: e.target.value })}
              placeholder="No sad songs tonight · I'm reading Moby-Dick, lean nautical · stop answering with film scores"
              className="w-full text-xs rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 py-1.5 text-gray-700 dark:text-gray-200 placeholder:text-gray-400 dark:placeholder:text-gray-500 resize-y disabled:opacity-50"
            />
            <p className="mt-1.5 text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed">
              It leans your partner; it cannot make a shared decade into a connection, and
              it does not outrank the proportions above.
            </p>
          </div>

          {/* How far it carries on by itself. Last, and separated, because it is
              not part of the weighting: the three blocks above say what your
              partner reaches for, and this one says who takes the next turn. The
              interpreter is never told about it — it answers one turn at a time
              and does not know whether another is coming. */}
          <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-baseline gap-2">
              <p className="text-xs font-medium text-gray-700 dark:text-gray-200">On its own</p>
              <p className={`text-[11px] ml-auto ${carry === CONTINUATION_OFF ? 'text-gray-400 dark:text-gray-500' : accentText}`}>
                {CONTINUATION_LABELS[carry]}
              </p>
            </div>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed mb-1.5">
              How many turns it takes after yours, answering its own offering.
            </p>
            <div className="flex gap-0.5 flex-wrap">
              {CONTINUATION_STOPS.map(stop => (
                <button
                  key={stop}
                  disabled={disabled}
                  onClick={() => onChange({ ...tuning, continuation: stop })}
                  title={CONTINUATION_HINTS[stop]}
                  aria-pressed={carry === stop}
                  className={`text-[10px] px-1.5 py-0.5 rounded-md transition-colors disabled:opacity-50 ${
                    carry === stop
                      ? 'bg-gray-800 text-white dark:bg-gray-100 dark:text-gray-900'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600'
                  }`}
                >
                  {CONTINUATION_LABELS[stop]}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed">
              {/* While radio is on these stops are stored but not in force, and a
                  control that reads "Twice" next to a partner taking twenty turns is
                  worse than no control. Said here rather than by disabling them,
                  because the stop is what it falls back to when radio goes off. */}
              {radioOf(tuning)
                ? 'Keep going is on, down by the player, so it is not stopping after a ' +
                  'set number of turns. This is where it lands when you switch that off.'
                : CONTINUATION_HINTS[carry]}
            </p>
          </div>

          {!atDefault && (
            <button
              onClick={() => onChange(startingTuning(media, coreMedia))}
              disabled={disabled}
              className="flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors disabled:opacity-50"
            >
              <RotateCcw size={11} /> Back to the default
            </button>
          )}
          {atDefault && !neutral && (
            <button
              // `tuning.voice` is carried through rather than reset. "Say
              // nothing to the interpreter" is what this button means, and the
              // voice says nothing to it either way — clearing it would reset a
              // presentation choice as a side effect of neutralising the
              // instructions, which is not what the label promises.
              //
              // `station` is carried through for the same reason and it is the
              // closer call, since `radio` right beside it is cleared. The two
              // differ in what they govern: radio decides who takes the next
              // turn, which is an instruction, while the station is music
              // playing in the room and reaches no interpreter at all. Stopping
              // the music is not what "answer in anything" promises, and the
              // station has its own switch a few rows up.
              onClick={() => onChange({
                shares: {}, axes: {}, scopes: {}, continuation: CONTINUATION_OFF,
                radio: false, station: tuning.station, notes: '', voice: tuning.voice,
              })}
              disabled={disabled}
              className="flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors disabled:opacity-50"
            >
              <RotateCcw size={11} /> Clear it — answer in anything
            </button>
          )}
        </div>
      )}
    </div>
  )
}
