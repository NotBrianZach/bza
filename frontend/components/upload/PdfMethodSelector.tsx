'use client'

import { useEffect, useState } from 'react'
import { countPdfPages } from '@/lib/pdfPageCount'
import type { ProcessingMethod } from './types'

/**
 * Nougat runs on a CPU at roughly a minute a page, and the worker gives up at
 * 25 minutes. Past this many pages it is slow enough to fail, so it is not
 * offered.
 */
export const NOUGAT_MAX_PAGES = 15

/** What the reader pays per page: NOUGAT_PAGE_USD on the worker × 2 markup. */
const NOUGAT_PRICE_PER_PAGE = 0.02

export function PdfMethodSelector({ method, onChange, isPro, file }: {
  method: ProcessingMethod
  onChange: (m: ProcessingMethod) => void
  isPro: boolean
  file: Blob
}) {
  // Tagged with the file it belongs to, so a newly picked file never shows the
  // previous one's count while its own is still being read.
  const [counted, setCounted] = useState<{ file: Blob; pages: number | null } | null>(null)
  useEffect(() => {
    let stale = false
    countPdfPages(file).then(pages => { if (!stale) setCounted({ file, pages }) })
    return () => { stale = true }
  }, [file])

  const realPages = counted?.file === file ? counted.pages : null
  // Until the real count arrives, a rough one: ~85 KB per page average
  const estPages = realPages ?? Math.max(1, Math.round(file.size / 85_000))
  // Offered only on a real count, never on the guess.
  const nougatOffered = realPages !== null && realPages <= NOUGAT_MAX_PAGES

  // A choice made for a short PDF must not follow the reader to a long one.
  useEffect(() => {
    if (method === 'nougat' && !nougatOffered) onChange('jina')
  }, [method, nougatOffered, onChange])

  const mathpixCost = (estPages * 0.004 * 2).toFixed(2) // $0.004/page × 2× markup

  const methods: { id: ProcessingMethod; label: string; quality: string; speed: string; cost: string; proOnly?: boolean }[] = [
    { id: 'jina',    label: 'Jina',    quality: 'Good',        speed: '~30s',       cost: 'Free' },
    // create-document-job refuses Nougat on a free account, so say so here.
    ...(nougatOffered ? [{ id: 'nougat' as const, label: 'Nougat', quality: 'Great (math)', speed: `~${estPages + 1} min`, cost: `$${(estPages * NOUGAT_PRICE_PER_PAGE).toFixed(2)}`, proOnly: true }] : []),
    { id: 'mathpix', label: 'Mathpix', quality: 'Best (math)', speed: '~1–3 min',   cost: `~$${mathpixCost}` },
  ]

  return (
    <div>
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Processing method
        <span className="ml-1.5 text-xs font-normal text-gray-400">({realPages === null ? 'est. ' : ''}{estPages} {estPages === 1 ? 'page' : 'pages'})</span>
      </p>
      <div className="rounded-lg border border-gray-200 dark:border-gray-600 overflow-hidden text-xs">
        {/* Header row */}
        <div className="grid grid-cols-4 bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 font-medium px-3 py-1.5 border-b border-gray-200 dark:border-gray-600">
          <span>Method</span><span>Quality</span><span>Speed</span><span>Cost</span>
        </div>
        {methods.map(m => {
          const locked = m.proOnly && !isPro
          const selected = method === m.id
          return (
            <button
              key={m.id}
              type="button"
              disabled={locked}
              onClick={() => onChange(m.id)}
              className={`w-full grid grid-cols-4 px-3 py-2 text-left transition-colors border-b border-gray-100 dark:border-gray-700 last:border-0 ${
                selected
                  ? 'bg-primary-50 dark:bg-primary-900/20'
                  : locked
                  ? 'opacity-50 cursor-not-allowed bg-white dark:bg-gray-800'
                  : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/40'
              }`}
            >
              <span className={`font-semibold flex items-center gap-1.5 ${selected ? 'text-primary-700 dark:text-primary-300' : 'text-gray-800 dark:text-gray-200'}`}>
                <span className={`w-3 h-3 rounded-full border-2 flex-shrink-0 ${selected ? 'border-primary-500 bg-primary-500' : 'border-gray-300 dark:border-gray-500'}`} />
                {m.label}
                {m.proOnly && <span className="text-[10px] font-bold px-1 py-0 rounded bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300">Pro</span>}
              </span>
              <span className="text-gray-600 dark:text-gray-300">{m.quality}</span>
              <span className="text-gray-500 dark:text-gray-400">{m.speed}</span>
              <span className={m.id === 'mathpix' ? 'text-amber-600 dark:text-amber-400 font-medium' : 'text-gray-500 dark:text-gray-400'}>{m.cost}</span>
            </button>
          )
        })}
      </div>
      {method === 'nougat' && (
        <p className="mt-1.5 text-xs text-amber-600 dark:text-amber-400">Nougat takes about a minute per page. Its cost is charged to your account.</p>
      )}
      {method === 'mathpix' && (
        <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">Estimated cost charged to your account. Final amount depends on actual page count.</p>
      )}
    </div>
  )
}
