'use client'

import { Share2 } from 'lucide-react'

/**
 * The share link for a chain, shown rather than only copied.
 *
 * Shown because the clipboard write needs a permission some browsers decline,
 * and a button whose whole output went to a clipboard that refused it would be a
 * silent failure.
 *
 * The caller decides whether to draw this at all — see the gate at the call
 * site, which is `share_token && turns.length > 0`. Both halves matter and for
 * different reasons, so neither is re-tested here: a game with no token has
 * nothing to show, and a game one move old is genuinely shareable with a working
 * link, but a bar advertising a link to an empty chain is furniture.
 */
export default function ShareBar({
  url,
  onRevoke,
  revoking,
}: {
  url: string
  /**
   * Turn sharing off. Separate from the copy, which is local and needs nothing
   * from the server, so a failed revoke cannot look like a failed copy.
   */
  onRevoke: () => void
  revoking: boolean
}) {
  return (
    <div className="mb-6 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 flex items-center gap-2">
      <Share2 size={12} className="text-gray-400 dark:text-gray-500 flex-shrink-0" />
      <code className="text-[11px] text-gray-600 dark:text-gray-300 truncate flex-1">
        {url}
      </code>
      <button
        onClick={() => { void navigator.clipboard?.writeText(url) }}
        className="text-[11px] font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors flex-shrink-0"
      >
        Copy
      </button>
      {/* The revoke, labelled with what it does and kept away from the header
          button it used to be. The one destructive thing in this panel must not
          be the thing you hit reaching for Copy.

          This used to read "every game has a link now", which was the argument
          for the separation back when `createSession` minted a token for
          everyone. That is no longer true — new games are private and this bar
          only renders once an owner has asked to share one — but the
          separation survives its own premise. A revoke is irreversible in the
          way that matters: pressing Share again mints a DIFFERENT token, so
          every link already sent stays dead. A game reaching this bar is one
          somebody chose to share, which makes the mis-tap worth more, not
          less. */}
      <button
        onClick={onRevoke}
        disabled={revoking}
        title="Turn sharing off. Every link that is out there stops working."
        className="text-[11px] text-gray-400 dark:text-gray-500 hover:text-red-500 transition-colors flex-shrink-0 disabled:opacity-50"
      >
        Stop sharing
      </button>
    </div>
  )
}
