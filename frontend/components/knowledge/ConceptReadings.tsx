'use client'

import { useCallback, useEffect, useState } from 'react'
import { knowledgeQueries } from '@/lib/queries/knowledge'
import type { Connections } from '@/lib/knowledge/connections'

/**
 * "Read Chapter 3": the passages this reader kept on some concepts.
 *
 * Draws nothing while loading, signed out, or when there is nothing kept, so the
 * page or road it sits under is never held up. A list that could not be read
 * says so, because that is not the same as an empty one.
 */
export default function ConceptReadings({ ids, heading, newTab, className = '' }: {
  ids: string[]
  heading?: string
  /** Where leaving would lose the reader's place, as on a map being played. */
  newTab?: boolean
  className?: string
}) {
  const key = ids.join(',')
  const [found, setFound] = useState<{ key: string; list: Connections[] | null } | null>(null)
  const load = useCallback((all = false) => {
    let live = true
    setFound(f => (f?.key === key ? f : null))
    if (key) {
      knowledgeQueries.connections(key.split(','), all)
        .then(list => { if (live) setFound({ key, list }) })
        .catch(() => { if (live) setFound({ key, list: null }) })
    }
    return () => { live = false }
  }, [key])
  useEffect(() => load(), [load])

  if (found?.key !== key) return null
  if (!found.list || found.list.some(c => c.libraryState === 'unavailable')) {
    return (
      <p className={className}>
        Your books could not be checked. <button type='button' onClick={() => load()} className='underline'>Try again</button>
      </p>
    )
  }
  const useful = found.list.filter(c => c.readings.length > 0)
  if (!useful.length) return null
  const more = useful.reduce((n, c) => n + c.more, 0)
  return (
    <div className={className}>
      {heading && <p className='font-medium'>{heading}</p>}
      <ul className='mt-1 space-y-1.5'>
        {useful.flatMap(c => c.readings.map(b => {
          const p = b.passages[0]
          return (
            <li key={`${c.conceptId}-${b.bookId}`}>
              <a href={p.href} target={newTab ? '_blank' : undefined} rel={newTab ? 'noopener' : undefined} className='underline'>
                Read {p.section}{newTab && <span className='sr-only'> (opens in a new tab)</span>}
              </a>{' '}
              in {b.title}{p.page ? `, p. ${p.page}` : ''}, on {c.name}
              <span className='block opacity-75'>“{p.excerpt}”</span>
            </li>
          )
        }))}
      </ul>
      {more > 0 && <button type='button' onClick={() => load(true)} className='mt-1 underline'>Show {more} more</button>}
    </div>
  )
}
