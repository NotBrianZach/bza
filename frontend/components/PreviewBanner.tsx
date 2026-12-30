'use client'

import { useEffect, useState } from 'react'
import { siteFor } from '@/lib/appHost'
import { RUNNING } from '@/lib/appUpdate'

/** Says so when this is staging. Known only in the browser, because it is the same build. */
export default function PreviewBanner() {
  const [show, setShow] = useState(false)
  useEffect(() => { setShow(siteFor(window.location.hostname) === 'preview') }, [])
  if (!show) return null
  return (
    <div className="w-full bg-amber-400 text-amber-900 text-center text-xs font-semibold py-1 px-4 z-[9999] sticky top-0">
      Staging {RUNNING.slice(0, 8)}: not released yet. Your account, books and payments here are the real ones.
    </div>
  )
}
