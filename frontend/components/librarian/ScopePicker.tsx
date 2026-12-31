'use client'

import { useEffect, useId, useState } from 'react'
import {
  DEFAULT_SCOPE, parseScope, SCOPE_LABELS, SCOPE_MODES, SECTION_LABELS, SECTIONS, type ContextScope, type ScopeMode,
} from '@/lib/librarian/scope'

const KEY = 'bza-librarian-scope'
const CHANGED = 'bza:librarian-scope'

export function saveScope(scope: ContextScope) {
  try { localStorage.setItem(KEY, JSON.stringify(scope)) } catch {}
  window.dispatchEvent(new Event(CHANGED))
}

/** The starting choice comes from Settings. One made in a chat stays in that chat. */
export function useLibrarianScope() {
  const [saved, setSaved] = useState<ContextScope>(DEFAULT_SCOPE)
  const [chosen, setScope] = useState<ContextScope | null>(null)
  useEffect(() => {
    const read = () => {
      try { setSaved(parseScope(JSON.parse(localStorage.getItem(KEY) ?? 'null')) ?? DEFAULT_SCOPE) } catch { setSaved(DEFAULT_SCOPE) }
    }
    read()
    window.addEventListener(CHANGED, read)
    window.addEventListener('storage', read)
    return () => { window.removeEventListener(CHANGED, read); window.removeEventListener('storage', read) }
  }, [])
  return { scope: chosen ?? saved, setScope, saved }
}

export default function ScopePicker({ scope, onChange, label = 'Looks at', disabled = false }: {
  scope: ContextScope; onChange: (scope: ContextScope) => void; label?: string; disabled?: boolean
}) {
  const id = useId()
  return (
    <div className="min-w-0 space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="shrink-0">{label}</label>
        <select
          id={id} value={scope.mode} disabled={disabled}
          onChange={e => onChange({ ...scope, mode: e.target.value as ScopeMode })}
          className="min-w-0 flex-1 rounded border border-gray-200 bg-white px-1.5 py-1 text-xs dark:border-gray-600 dark:bg-gray-800"
        >
          {SCOPE_MODES.map(m => <option key={m} value={m}>{SCOPE_LABELS[m]}</option>)}
        </select>
      </div>
      {scope.mode === 'custom' && (
        <fieldset disabled={disabled} className="flex flex-wrap gap-x-3 gap-y-1">
          <legend className="sr-only">What the librarian looks at</legend>
          {SECTIONS.map(s => (
            <label key={s} className="flex items-center gap-1">
              <input
                type="checkbox" checked={scope.sections[s]}
                onChange={e => onChange({ ...scope, sections: { ...scope.sections, [s]: e.target.checked } })}
              />
              {SECTION_LABELS[s]}
            </label>
          ))}
        </fieldset>
      )}
    </div>
  )
}
