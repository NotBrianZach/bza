import { useCallback, useRef } from 'react'
import { keepSaid, type Said } from '@/lib/queries/talks'

/**
 * Keeps a conversation as it goes along, one write after another. One that
 * could not be saved is still on screen, so a failure is logged and not shown.
 */
export function useKept() {
  const id = useRef<number | null>(null)
  const queue = useRef<Promise<void>>(Promise.resolve())
  /** What is kept next begins a new conversation, or carries on `from`. */
  const begin = useCallback((from: number | null = null) => {
    queue.current = queue.current.then(() => { id.current = from })
  }, [])
  const keep = useCallback((about: Parameters<typeof keepSaid>[1], said: Said[]) => {
    queue.current = queue.current.then(async () => {
      try { id.current = await keepSaid(id.current, about, said) ?? id.current } catch (e) { console.error('[talks] not saved:', (e as Error).message) }
    })
  }, [])
  return { begin, keep }
}
