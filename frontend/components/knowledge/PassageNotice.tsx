'use client'

import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { knowledgeQueries } from '@/lib/queries/knowledge'
import { browserSha, findPassage, type Found } from '@/lib/knowledge/locate'
import { unmarked } from '@/lib/knowledge/connections'
import type { Section } from '@/lib/knowledge/sections'
import { markExcerpt } from './markExcerpt'

export interface LoadedText { text: string; sections: Section[]; breaks: number[] }

/** Opens a kept passage at the place it is now, and says so if it is not there. */
export default function PassageNotice({ bookId, evidenceId, loaded, onNavigate, onClose }: {
  bookId: number
  evidenceId: string
  loaded: LoadedText | null
  onNavigate: (page: number) => void
  onClose: () => void
}) {
  const [state, setState] = useState<{ excerpt: string; found: Found } | 'missing' | null>(null)
  const go = useRef(onNavigate)
  go.current = onNavigate

  useEffect(() => {
    if (!loaded) return
    let live = true
    let unmark = () => {}
    void (async () => {
      try {
        const kept = await knowledgeQueries.passage(evidenceId, bookId)
        if (!live) return
        if (!kept) { setState('missing'); return }
        const found = await findPassage(loaded.text, loaded.sections, loaded.breaks, kept, browserSha)
        if (!live) return
        setState({ excerpt: unmarked(kept.excerpt), found })
        // So that a passage which is gone stops being recommended, and one that is back can be.
        if (!found !== kept.stale) void knowledgeQueries.markPassage(evidenceId, !found).catch(() => {})
        if (found) {
          go.current(found.page)
          unmark = markExcerpt(kept.excerpt)
        }
      } catch {
        if (live) setState('missing')
      }
    })()
    return () => { live = false; unmark() }
  }, [bookId, evidenceId, loaded])

  if (!state) return null
  return (
    <aside role='status' className='flex items-start gap-3 border-b border-amber-300 bg-amber-50 px-4 py-2 text-sm text-gray-800 dark:border-amber-800 dark:bg-gray-800 dark:text-gray-100'>
      <p className='min-w-0 flex-1'>
        {state === 'missing' ? 'That passage could not be opened. It may have been taken off your map.'
          : state.found ? <>{state.found.moved && 'This has moved since you kept it. '}<span className='line-clamp-2'>“{state.excerpt}”</span></>
            : <>The text has changed, and the passage you kept is no longer in it. Analyze the chapter again to replace it. <span className='line-clamp-2'>“{state.excerpt}”</span></>}
      </p>
      <button type='button' onClick={onClose} aria-label='Close' className='flex-shrink-0 p-1'><X size={16} /></button>
    </aside>
  )
}
