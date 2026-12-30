'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Loader2, Search } from 'lucide-react'
import { FOLLOW_LATEST } from '@/lib/latestModel'

/**
 * ModelPicker — choose any OpenRouter model this deployment can call.
 *
 * A combobox rather than a `<select>`, because the list is ~370 entries and the
 * question someone arrives with is "is the new Sonnet in here", which a filter
 * answers and 370 `<option>`s do not.
 *
 * ── The unknown-id rule ───────────────────────────────────────────────────
 *
 * `value` is rendered whether or not it appears in the catalogue, and this is
 * load-bearing rather than defensive. OpenRouter lists canonical ids while the
 * API also accepts aliases: the id this app has sent for its chat default since
 * before any picker existed is `anthropic/claude-haiku-4-5`, and the catalogue
 * entry is `anthropic/claude-haiku-4.5`. Both are served — `/api/models` has
 * the long version, and `scripts/check-models.mjs` the longer one.
 *
 * A picker that could only show catalogue members would therefore open on the
 * live default with NOTHING selected, which reads as "no model chosen" on the
 * surface whose whole point is that one is. So an absent id becomes its own
 * entry at the top of the list, labelled from the id.
 *
 * ── Why it does not validate ──────────────────────────────────────────────
 *
 * It also means this component never rejects or rewrites what it is given.
 * Membership is not liveness in either direction, so "not in the list" is not
 * grounds to drop a working id, and the one reliable test is a real call.
 */

export interface ChatModelOption {
  id: string
  name: string
  provider: string
  contextLength: number
  promptPrice: number | null
  completionPrice: number | null
  free: boolean
  alias: boolean
  now?: string
  nowId?: string
}

/**
 * One fetch per page load, shared by every instance.
 *
 * The promise is cached, not the result, so two pickers mounting in the same
 * tick make one request instead of two. A failure is cached as a rejection and
 * then cleared, so a retry is possible without a reload.
 */
let cataloguePromise: Promise<ChatModelOption[]> | null = null

function loadCatalogue(): Promise<ChatModelOption[]> {
  if (!cataloguePromise) {
    cataloguePromise = fetch('/api/models')
      .then(async r => {
        const body = await r.json().catch(() => null)
        if (!r.ok || !body?.models) throw new Error(body?.error || `Error ${r.status}`)
        return body.models as ChatModelOption[]
      })
      .catch(err => {
        cataloguePromise = null
        throw err
      })
  }
  return cataloguePromise
}

/** What a "latest" name means today: its name and its own id, once the list has loaded. */
export function useModelNow(id: string): { now?: string; nowId?: string } {
  const [found, setFound] = useState<{ now?: string; nowId?: string }>({})
  useEffect(() => {
    let live = true
    loadCatalogue().then(ms => { if (live) setFound(ms.find(m => m.id === id) ?? {}) }, () => {})
    return () => { live = false }
  }, [id])
  return found
}

/** "Anthropic: Claude Haiku 4.5" from an id, for a model the catalogue omits. */
function labelFromId(id: string): string {
  if (id === FOLLOW_LATEST) return 'Follow latest'
  const [provider, ...rest] = id.replace(/^~/, '').split('/')
  const slug = rest.join('/') || provider
  const words = slug
    .replace(/[-_]/g, ' ')
    /* Put a version number back together. The hyphen between the digits of a
       dashed id is a separator like any other — `claude-haiku-4-5` would
       otherwise render "Claude Haiku 4 5", and this label exists precisely
       because the dashed ids are the ones the catalogue does not carry. */
    .replace(/\b(\d+) (?=\d)/g, '$1.')
    .replace(/\s+/g, ' ')
    .trim()
  const titled = words.replace(/\b[a-z]/g, c => c.toUpperCase())
  return rest.length ? `${provider[0].toUpperCase()}${provider.slice(1)}: ${titled}` : titled
}

/**
 * The second line of an entry.
 *
 * An unlisted model gets its id, not a price. It has no price here because the
 * catalogue does not carry the id — NOT because OpenRouter reported a variable
 * rate, which is what `-1` means and what the null is otherwise. Printing
 * "Variable pricing" against the default conflated those two, and the id is the
 * more useful thing to show anyway: it is what gets sent.
 */
function detailLabel(m: ChatModelOption, unlisted: boolean): string {
  if (unlisted) return m.id === FOLLOW_LATEST ? 'The newest Claude Haiku' : m.id
  if (m.now) return `Now ${m.now} · ${detailLabel({ ...m, now: undefined }, false)}`
  if (m.free) return 'Free'
  if (m.promptPrice === null || m.completionPrice === null) return 'Variable pricing'
  const fmt = (n: number) => (n >= 1 ? `$${n.toFixed(2)}` : `$${n.toFixed(3)}`)
  const price = `${fmt(m.promptPrice)} in / ${fmt(m.completionPrice)} out per 1M`
  const ctx = contextLabel(m)
  return ctx ? `${price} · ${ctx}` : price
}

function contextLabel(m: ChatModelOption): string {
  if (!m.contextLength) return ''
  const k = m.contextLength / 1000
  return k >= 1000 ? `${(k / 1000).toFixed(k % 1000 === 0 ? 0 : 1)}M ctx` : `${Math.round(k)}K ctx`
}

export default function ModelPicker({
  value,
  onChange,
  label = 'Model',
  disabled = false,
  compact = false,
}: {
  value: string
  onChange: (modelId: string) => void
  label?: string
  disabled?: boolean
  /**
   * Shrink the trigger to a name in a toolbar, and hang the panel off its
   * right edge.
   *
   * For the reader's chat sidebar, where the control shares one 24px row with
   * a context selector and a speech toggle and there is no room for a labelled
   * full-width button. The PANEL is deliberately unchanged — it is the same
   * list, the same search and the same width, because the compact form is
   * about where the control sits, not about offering less of the catalogue in
   * a narrow place.
   */
  compact?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [models, setModels] = useState<ChatModelOption[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let live = true
    loadCatalogue()
      .then(ms => {
        /* "Follow latest" leads the list under its own name; it is the default. */
        const lead = ms.find(m => m.id === FOLLOW_LATEST)
        if (live) setModels(lead ? [{ ...lead, name: 'Follow latest' }, ...ms.filter(m => m !== lead)] : ms)
      })
      .catch(err => { if (live) setLoadError(err.message || 'Could not load models') })
    return () => { live = false }
  }, [])

  /* Close on an outside click or Escape. `mousedown` and not `click`: a click
     that starts inside the panel and ends outside it is a text selection in the
     search box, and closing on that loses what was typed. */
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => { if (open) searchRef.current?.focus() }, [open])

  /* The selected model, which may not be in the catalogue. See the header.
     Null until the fetch lands, so nothing is called "unlisted" merely because
     the list has not arrived yet. */
  const unlisted = !!models && !models.some(m => m.id === value)

  const selected = useMemo<ChatModelOption>(() => {
    const found = models?.find(m => m.id === value)
    if (found) return found
    return {
      id: value,
      name: labelFromId(value),
      provider: value.split('/')[0] || 'other',
      contextLength: 0,
      promptPrice: null,
      completionPrice: null,
      free: false,
      alias: value.startsWith('~'),
    }
  }, [models, value])

  /** "Claude Haiku 4.5" out of "Anthropic: Claude Haiku 4.5" — for `compact`. */
  const shortName = useMemo(() => {
    if (selected.id === FOLLOW_LATEST) return selected.now ? `Latest: ${selected.now}` : 'Follow latest'
    const i = selected.name.indexOf(': ')
    return i > 0 ? selected.name.slice(i + 2) : selected.name
  }, [selected])

  const listed = useMemo(() => {
    const all = models ?? []
    /* The selection first, and only synthesised when genuinely absent — so the
       list never shows the same model twice. */
    const known = all.some(m => m.id === value) ? all : [selected, ...all]
    /* Always offered, even when the catalogue did not list it. */
    const withSelection = models && !known.some(m => m.id === FOLLOW_LATEST)
      ? [{ ...selected, id: FOLLOW_LATEST, name: 'Follow latest', promptPrice: null, completionPrice: null, free: false, alias: true, now: undefined }, ...known]
      : known
    const q = query.trim().toLowerCase()
    if (!q) return withSelection
    /* Match on id as well as name: people paste ids, and the id is the thing
       that is actually sent. Space-separated terms all have to hit, so
       "sonnet 5" narrows rather than widening to everything named either. */
    const terms = q.split(/\s+/)
    return withSelection.filter(m => {
      const hay = `${m.id} ${m.name} ${m.now ?? ''}`.toLowerCase()
      return terms.every(t => hay.includes(t))
    })
  }, [models, query, selected, value])

  return (
    <div ref={rootRef} className={compact ? 'relative' : 'relative'}>
      {compact ? (
        /* The name only. `shortName` and not `selected.name` because every
           entry is prefixed with its vendor — "Anthropic: Claude Haiku 4.5" —
           and in a row this size the prefix is the part that gets truncated
           away, leaving the vendor and nothing that identifies the model. */
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          disabled={disabled}
          title={`Model: ${selected.name}`}
          className="flex items-center gap-0.5 max-w-[11rem] text-[10px] text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-100 disabled:opacity-50"
        >
          <span className="text-[10px]">⚡</span>
          <span className="truncate">{shortName}</span>
          <ChevronDown size={11} className="shrink-0 text-gray-400" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          disabled={disabled}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-left text-xs hover:border-gray-300 dark:hover:border-gray-600 disabled:opacity-50"
        >
          <span className="text-gray-400 shrink-0">{label}</span>
          <span className="flex-1 min-w-0 truncate font-medium text-gray-900 dark:text-gray-100">
            {selected.name}{selected.now && ` (now ${selected.now})`}
          </span>
          {selected.free && (
            <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
              free
            </span>
          )}
          <ChevronDown size={14} className="shrink-0 text-gray-400" />
        </button>
      )}

      {open && (
        <div className={`absolute z-50 mt-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg ${
          /* Right-anchored and fixed-width when compact: the trigger is a few
             characters wide, so `w-full` would be a panel too narrow to read
             and `left-0` would push it off the sidebar's right edge. */
          compact ? 'right-0 w-72' : 'w-full'
        }`}>
          <div className="flex items-center gap-2 px-2.5 py-2 border-b border-gray-100 dark:border-gray-700">
            <Search size={13} className="text-gray-400 shrink-0" />
            <input
              ref={searchRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search models…"
              className="flex-1 bg-transparent text-xs outline-none text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
            />
            {models && <span className="text-[10px] text-gray-400 shrink-0">{listed.length}</span>}
          </div>

          <div className="max-h-64 overflow-y-auto py-1">
            {!models && !loadError && (
              <p className="flex items-center gap-2 px-3 py-3 text-xs text-gray-400">
                <Loader2 size={13} className="animate-spin" /> Loading models…
              </p>
            )}
            {loadError && (
              /* The current selection still works — this only cost the
                 alternatives, so say that rather than implying a broken chat. */
              <p className="px-3 py-3 text-xs text-gray-500 dark:text-gray-400">
                Could not load the model list ({loadError}). {selected.name} is still in use.
              </p>
            )}
            {models && listed.length === 0 && (
              <p className="px-3 py-3 text-xs text-gray-400">No model matches “{query}”.</p>
            )}
            {listed.map(m => (
              <button
                key={m.id}
                type="button"
                onClick={() => { onChange(m.id); setOpen(false); setQuery('') }}
                className={`w-full flex items-start gap-2 px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 ${
                  m.id === value ? 'bg-indigo-50 dark:bg-indigo-900/20' : ''
                }`}
              >
                <Check
                  size={13}
                  className={`mt-0.5 shrink-0 ${m.id === value ? 'text-indigo-600 dark:text-indigo-400' : 'text-transparent'}`}
                />
                <span className="flex-1 min-w-0">
                  <span className="block text-xs font-medium text-gray-900 dark:text-gray-100 truncate">
                    {m.name}
                    {/* The alias warning, stated where the choice is made.
                        An alias redirects to whatever is newest in its family,
                        so the model can change under a saved preference with no
                        deploy — and on the one family anyone measured it billed
                        about twice the dated id. lib/models.ts has the numbers.
                        Worth one word rather than a hidden footgun. */}
                    {m.alias && m.id !== FOLLOW_LATEST && (
                      <span
                        title="Moves to the newest model in this family by itself. The price can change with it."
                        className="ml-1.5 text-[10px] font-normal text-amber-600 dark:text-amber-400"
                      >
                        follows latest
                      </span>
                    )}
                  </span>
                  <span className="block text-[10px] text-gray-400 truncate">
                    {detailLabel(m, (unlisted && m.id === value) || (m.id === FOLLOW_LATEST && !m.now))}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
