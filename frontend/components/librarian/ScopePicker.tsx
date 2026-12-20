'use client'

import { useEffect, useId, useState } from 'react'
import {
  beyondBookDefault, currentSections, DEFAULT_SCOPE, parseScope, SECTION_LABELS, SECTIONS,
  sectionNames, SCOPE_LABELS, SCOPE_MODES, type ContextScope, type ScopeMode,
} from '@/lib/librarian/scope'

const KEY = 'bza-librarian-scope-default'
const EVENT = 'bza:librarian-scope-default'

function readDefault(): ContextScope {
  try { return parseScope(JSON.parse(localStorage.getItem(KEY) ?? 'null')) ?? DEFAULT_SCOPE }
  catch { return DEFAULT_SCOPE }
}

export function saveScopeDefault(scope: ContextScope) {
  try { localStorage.setItem(KEY, JSON.stringify(scope)) } catch {}
  window.dispatchEvent(new Event(EVENT))
}

/** The setting follows other tabs; a chat's manual override is deliberately local to it. */
export function useLibrarianScope(reader = false) {
  const [saved, setSaved] = useState<ContextScope>(DEFAULT_SCOPE)
  const [override, setOverride] = useState<ContextScope | null>(null)
  useEffect(() => {
    const sync = () => setSaved(readDefault())
    sync()
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync) }
  }, [])
  const choice = override ?? saved
  return { scope: reader ? beyondBookDefault(choice) : choice, setScope: setOverride, saved }
}

export default function ScopePicker({
  scope, onChange, pathname = '/', reader = false, disabled = false, settings = false,
}: {
  scope: ContextScope; onChange: (scope: ContextScope) => void; pathname?: string;
  reader?: boolean; disabled?: boolean; settings?: boolean;
}) {
  const id = useId()
  const current = currentSections(pathname, reader ? 'reader' : 'dock')
  const currentLabel = settings ? 'Current page (follow navigation)' : `Current page · ${sectionNames(current)}`
  const hint = scope.mode === 'current'
    ? settings ? 'Uses the supported section for the page you are on.' : SECTIONS.some(k => current[k]) ? 'Uses stored context for this section, not live selections or unsaved work.' : 'No live personal page state is available here; uses the app guide.'
    : scope.mode === 'smart' ? 'Library plus the current and question-relevant feed, practice or games.'
    : scope.mode === 'all' ? 'Loads all four sections every turn; can cost more tokens.'
    : scope.mode === 'app' ? 'No fresh personal context; app help and web search still available.'
    : scope.mode === 'custom' ? 'Only the checked sections are loaded.'
    : 'Only this section is loaded.'
  return (
    <div className="min-w-0 space-y-1 text-xs text-gray-600 dark:text-gray-300">
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="shrink-0 font-medium">{settings ? 'Default context' : 'Context scope'}</label>
        <select id={id} value={scope.mode} disabled={disabled}
          className="min-w-0 flex-1 rounded border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 px-1.5 py-1 text-xs"
          onChange={e => onChange({ ...scope, mode: e.target.value as ScopeMode })}>
          {SCOPE_MODES.filter(mode => !reader || mode !== 'current').map(mode => (
            <option key={mode} value={mode}>{mode === 'current' ? currentLabel : SCOPE_LABELS[mode]}</option>
          ))}
        </select>
      </div>
      {scope.mode === 'custom' && (
        <fieldset disabled={disabled} className="flex flex-wrap gap-x-3 gap-y-1">
          <legend className="sr-only">Custom context sections</legend>
          {SECTIONS.map(section => (
            <label key={section} className="flex items-center gap-1">
              <input type="checkbox" checked={scope.sections[section]}
                onChange={e => onChange({ ...scope, sections: { ...scope.sections, [section]: e.target.checked } })} />
              {SECTION_LABELS[section]}
            </label>
          ))}
        </fieldset>
      )}
      <p className="text-[11px] text-gray-500 dark:text-gray-400">{hint}
        {!settings && ' Previous chat messages are still included. Adding a text checks your shelf for duplicates.'}
      </p>
      {settings && <p className="text-[11px] text-gray-500 dark:text-gray-400">Saved in this browser. The book reader still starts with its page text; this default applies when switching to the librarian.</p>}
    </div>
  )
}
