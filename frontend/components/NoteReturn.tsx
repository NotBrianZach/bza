'use client'
import { useState, useEffect } from 'react'
import { notebook, noteId, snapshot, storeFor } from '@/lib/notebook'
import type { CorrelationTurn } from '@/lib/correlate/types'
import Link from 'next/link'
export default function NoteReturn({
  turn,
  owner,
  game,
}: {
  turn?: CorrelationTurn | null
  owner?: string
  game?: string
}) {
  const [id, set] = useState<string | null>(null)
  useEffect(() => set(noteId()), [game])
  if (!id) return null
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm px-4 py-3">
      <Link className="underline" href={notebook(id)}>
        ← Reading note
      </Link>
      {turn && owner && (
        <button
          className="underline"
          onClick={() => {
            const store = storeFor(owner),
              n = store.get(id)
            if (!n || n.game !== game) return
            try {
              store.draft({ ...n, exchange: snapshot(turn) })
              location.assign(notebook(id))
            } catch {
              alert('Could not keep this exchange. Check browser storage.')
            }
          }}
        >
          Add this exchange to note
        </button>
      )}
    </div>
  )
}
