'use client'

import { useEffect, useState } from 'react'

/** Which view was last used, remembered on this device. */
export function useView<T extends string>(key: string, views: readonly { id: T; name: string }[]): [T, (v: T) => void] {
  const [view, setView] = useState<T>(views[0].id)
  useEffect(() => {
    try {
      const kept = localStorage.getItem(key)
      if (views.some(v => v.id === kept)) setView(kept as T)
    } catch {}
  }, [key, views])
  return [view, v => { setView(v); try { localStorage.setItem(key, v) } catch {} }]
}

export default function ViewSwitch<T extends string>({ views, view, onChange, label = 'View' }: {
  views: readonly { id: T; name: string }[]; view: T; onChange: (v: T) => void; label?: string
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex overflow-hidden rounded-lg border border-gray-300 dark:border-gray-600">
      {views.map(v => (
        <button key={v.id} type="button" aria-pressed={v.id === view} onClick={() => onChange(v.id)}
          className={`min-h-[36px] px-3 text-sm ${v.id === view ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800'}`}>{v.name}</button>
      ))}
    </div>
  )
}
