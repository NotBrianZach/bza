'use client'

import { useEffect, useState } from 'react'
import { isMissingChunk, reloadOnce } from '@/lib/appUpdate'

/**
 * What a broken page shows. If it broke because a release replaced the file it
 * wanted, loading the page again is the whole cure, so it does that once by itself.
 */
export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const outdated = isMissingChunk(error)
  const [reloading, setReloading] = useState(outdated)
  useEffect(() => {
    if (outdated && !reloadOnce(sessionStorage, () => window.location.reload())) setReloading(false)
  }, [outdated])

  if (reloading) {
    return <div className="flex items-center justify-center min-h-screen px-6 text-sm text-gray-500 dark:text-gray-400">Loading the new version…</div>
  }
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
        {outdated ? 'This page did not load' : 'Something went wrong'}
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-md">
        {outdated ? 'Part of it could not be downloaded. Check your connection and try again.' : error.message || 'An unexpected error occurred.'}
      </p>
      <button
        onClick={outdated ? () => window.location.reload() : reset}
        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm"
      >
        Try again
      </button>
    </div>
  )
}
