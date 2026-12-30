'use client'

import ConnectHeader from '@/components/connect/ConnectHeader'
import MeetingPlanner from '@/components/connect/MeetingPlanner'

/**
 * Connect — the fourth thing this app does.
 *
 * Read, Play and Learn are all one person with a text. This band is the first
 * that is about a GROUP, and the first where the hard part is a decision
 * several people have to live with rather than a thing to understand.
 *
 * It opens on the meeting-point planner because that is the question with a
 * real answer: given where everybody is, where should you meet, and what is
 * there. The arithmetic underneath is ordinary facility-location — the
 * geometric median and the 1-centre, which disagree, which is the whole point
 * — and the model is used only for the part arithmetic cannot do.
 *
 * Deliberately not signed-in-only. Nothing here is stored and nothing here is
 * about your library, so there is no reason to make somebody have an account
 * to work out where to meet their friends. The one thing that needs a session
 * is the shortlist, because that call is billed, and it says so when it fails.
 */
export default function ConnectPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <ConnectHeader here="/connect">
        Work out where a group should meet, and what is worth doing when you get there.
        Say where everybody is starting from, or drag them onto the map; the planner finds the
        point that is fairest, by whichever notion of fair you pick, and looks at what is around it.
      </ConnectHeader>

      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <MeetingPlanner />
      </div>
    </div>
  )
}
