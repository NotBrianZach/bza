'use client'

import { useState, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import type { Branch, Outline } from '@/lib/outline'

/** Lists in lists: a button opens what is under a line, and the line's name picks it. */
export default function OutlineTree({ tree, row, selected, onPick, label }: {
  tree: Outline
  row: (id: string) => { name: string; after?: ReactNode; dim?: boolean; plain?: boolean }
  selected?: string | null
  onPick: (id: string) => void
  label: string
}) {
  return (
    <ul aria-label={label} className="text-sm">
      {tree.roots.map((id, i) => <Line key={id} branch={{ id }} path={[]} startOpen={i === 0} {...{ tree, row, selected, onPick }} />)}
    </ul>
  )
}

function Line({ branch, path, startOpen, tree, row, selected, onPick }: {
  branch: Branch; path: string[]; startOpen?: boolean
} & Pick<Parameters<typeof OutlineTree>[0], 'tree' | 'row' | 'selected' | 'onPick'>) {
  const [open, setOpen] = useState(!!startOpen)
  const { id, word } = branch
  const { name, after, dim, plain } = row(id)
  const loops = path.includes(id)
  const under = loops ? [] : tree.children.get(id) ?? []
  return (
    <li>
      <div className={`flex items-center rounded ${selected === id ? 'bg-blue-100 dark:bg-blue-900/40' : ''} ${dim ? 'opacity-60' : ''}`}>
        {under.length ? (
          <button type="button" aria-expanded={open} aria-label={`What is under ${name}`} onClick={() => setOpen(o => !o)}
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700">
            <ChevronRight size={16} className={`transition-transform ${open ? 'rotate-90' : ''}`} />
          </button>
        ) : <span className="w-9 flex-shrink-0" />}
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 py-1.5">
          {word && <span className="text-xs text-gray-500 dark:text-gray-400">{word}</span>}
          {plain ? <span className="font-medium text-gray-700 dark:text-gray-200">{name}</span>
            : <button type="button" onClick={() => onPick(id)} aria-current={selected === id || undefined} className="text-left text-gray-900 hover:underline dark:text-gray-100">{name}</button>}
          {after}
          {!!under.length && !open && <span className="text-xs text-gray-500 dark:text-gray-400">{under.length}</span>}
          {loops && <span className="text-xs text-gray-500 dark:text-gray-400">leads back here</span>}
        </span>
      </div>
      {open && !!under.length && (
        <ul className="ml-3 border-l border-gray-200 pl-1 dark:border-gray-700 sm:ml-4">
          {under.map(b => <Line key={`${b.id} ${b.word ?? ''}`} branch={b} path={[...path, id]} {...{ tree, row, selected, onPick }} />)}
        </ul>
      )}
    </li>
  )
}
