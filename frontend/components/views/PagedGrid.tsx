'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { pageNumbers, pageOf } from '@/lib/paging'

/** Fills whole rows at every width the library is drawn at but the one of three columns. */
const SIZE = 20

/**
 * A grid, a page at a time. `filter` is whatever chose the list: a new one
 * starts at page 1. With `keep`, the page is still there on coming back from a book.
 */
export default function PagedGrid<T>({ items, filter, keep, className, children }: {
  items: T[]; filter: string; keep?: string; className: string; children: (item: T) => ReactNode
}) {
  const [at, setAt] = useState({ filter, page: 1 })
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!keep) return
    try {
      const kept = JSON.parse(sessionStorage.getItem(keep) ?? 'null')
      if (kept && typeof kept.filter === 'string' && Number.isInteger(kept.page)) setAt(kept)
    } catch {}
  }, [keep])
  const p = pageOf(items, at.filter === filter ? at.page : 1, SIZE)
  const go = (page: number) => {
    setAt({ filter, page })
    if (keep) try { sessionStorage.setItem(keep, JSON.stringify({ filter, page })) } catch {}
    top.current?.scrollIntoView({ block: 'start' })
  }
  return (
    <div ref={top} className="scroll-mt-24">
      <div className={className}>{p.shown.map(children)}</div>
      {p.pages > 1 && (
        <nav aria-label="Pages" className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          <button type="button" className="tap-icon" disabled={p.page === 1} onClick={() => go(p.page - 1)} aria-label="Previous page"><ChevronLeft size={18} /></button>
          {pageNumbers(p.page, p.pages).map((n, i) => n === 0
            ? <span key={`gap${i}`} className="px-1 text-gray-500 dark:text-gray-400">…</span>
            : <button key={n} type="button" onClick={() => go(n)} aria-label={`Page ${n}`} aria-current={n === p.page ? 'page' : undefined}
                className={`tap-icon ${n === p.page ? '!border-indigo-500 !bg-indigo-600 !text-white' : ''}`}>{n}</button>)}
          <button type="button" className="tap-icon" disabled={p.page === p.pages} onClick={() => go(p.page + 1)} aria-label="Next page"><ChevronRight size={18} /></button>
          <p role="status" className="w-full text-center text-xs text-gray-500 dark:text-gray-400">{p.from}–{p.to} of {p.total}</p>
        </nav>
      )}
    </div>
  )
}
