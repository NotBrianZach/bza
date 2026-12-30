'use client'

import './globals.css'
import PageError from '@/components/PageError'

/** For a failure in the layout itself, which app/error.tsx sits inside and cannot catch. */
export default function GlobalError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="bg-white dark:bg-gray-900">
        <PageError {...props} />
      </body>
    </html>
  )
}
