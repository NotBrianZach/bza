'use client'

import { useRef, type MouseEvent } from 'react'
import { between } from '@/lib/picks'

/**
 * The clicks a long list of checkboxes should know. Shift-click does the same
 * to everything since the last one clicked; a triple click picks that one alone.
 * Spread what this returns on the element around the checkbox and its words.
 */
export function usePicks({ shown, isOn, set, only }: {
  shown: string[]; isOn: (id: string) => boolean; set: (ids: string[], on: boolean) => void; only: (id: string) => void
}) {
  const last = useRef<string | null>(null)
  return (id: string) => ({
    // Or the words would be highlighted.
    onMouseDown: (e: MouseEvent) => { if (e.shiftKey || e.detail > 1) e.preventDefault() },
    onClick: (e: MouseEvent) => {
      const from = last.current
      last.current = id
      const many = e.shiftKey && from !== null && from !== id
      if (!many && e.detail !== 3) return
      e.preventDefault()
      // After the browser has put the box back as it was, or it would undo what is drawn here.
      const on = !isOn(id)
      setTimeout(() => { if (many) set(between(shown, from, id), on); else only(id) })
    },
  })
}
