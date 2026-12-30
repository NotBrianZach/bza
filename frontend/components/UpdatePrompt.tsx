'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { isMissingChunk, isReady, RUNNING, sight, type Sighting } from '@/lib/appUpdate'

const EVERY = 10 * 60_000
const AGAIN = 20_000
const LATER = 60 * 60_000

/**
 * "A new version is ready", for a tab that was open when one was released.
 *
 * It never reloads by itself: that would throw away whatever is half typed. It
 * watches which fields were typed in, so it can say so before the reader agrees.
 */
export default function UpdatePrompt() {
  const [ready, setReady] = useState(false)
  const [warned, setWarned] = useState(false)
  const typed = useRef(new Set<HTMLElement>())
  const quietUntil = useRef(0)

  useEffect(() => {
    // The page has started: lib/missingFiles.ts leaves it alone from here.
    ;(window as { __bzaUp?: boolean }).__bzaUp = true
    if (RUNNING === 'unknown') return // local development
    let seen: Sighting | null = null
    let asked = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    let over = false

    const show = () => { if (Date.now() >= quietUntil.current) setReady(true) }
    const ask = async () => {
      clearTimeout(timer)
      asked = Date.now()
      try {
        const res = await fetch('/api/version', { cache: 'no-store' })
        if (res.ok) seen = sight(seen, (await res.json()).sha)
      } catch { /* offline: ask again later */ }
      if (over) return
      if (isReady(seen)) show()
      else if (!seen) setReady(false)
      if (document.visibilityState === 'visible') timer = setTimeout(ask, seen && !isReady(seen) ? AGAIN : EVERY)
    }
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      if (Date.now() - asked > AGAIN) ask()
    }
    const onInput = (e: Event) => { if (e.target instanceof HTMLElement) typed.current.add(e.target) }
    const onRejection = (e: PromiseRejectionEvent) => { if (isMissingChunk(e.reason)) show() }

    timer = setTimeout(ask, AGAIN)
    document.addEventListener('visibilitychange', onVisible)
    document.addEventListener('input', onInput, true)
    window.addEventListener('unhandledrejection', onRejection)
    return () => {
      over = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
      document.removeEventListener('input', onInput, true)
      window.removeEventListener('unhandledrejection', onRejection)
    }
  }, [])

  const update = useCallback(() => {
    const unsent = Array.from(typed.current).some(el => el.isConnected
      && (el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && /^(text|search|email|url)$/.test(el.type))
        ? el.value.trim()
        : el.isContentEditable && el.textContent?.trim()))
    if (unsent && !warned) { setWarned(true); return }
    window.location.reload()
  }, [warned])

  if (!ready) return null
  return (
    // z-30 keeps it under the librarian's sheet, whose text box it would cover on
    // a phone. The left margin there clears the librarian's button.
    <div
      role="status"
      className="fixed bottom-4 right-4 left-20 sm:left-auto sm:w-80 z-30 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg p-3 text-sm"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <p className="text-gray-900 dark:text-gray-100">
        {warned
          ? 'You have text on this page that is not sent. Updating will clear it.'
          : 'A new version of AI Read Along is ready.'}
      </p>
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={update}
          className="min-h-[40px] px-3 rounded-lg bg-purple-600 text-white hover:bg-purple-700"
        >
          {warned ? 'Update anyway' : 'Update now'}
        </button>
        <button
          type="button"
          onClick={() => { quietUntil.current = Date.now() + LATER; setReady(false); setWarned(false) }}
          className="min-h-[40px] px-3 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          Later
        </button>
      </div>
    </div>
  )
}
