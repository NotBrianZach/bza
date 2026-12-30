import type { Metadata } from 'next'
import ConnectHeader from '@/components/connect/ConnectHeader'
import ExerciseTracker from '@/components/exercise/ExerciseTracker'

export const metadata: Metadata = { title: 'Exercise' }

/** Usable signed out, as the meeting planner is: the log is in the browser until there is an account to keep it in. */
export default function ExercisePage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <ConnectHeader here="/connect/exercise">Write down what you did, and see how each week compares with your goal.</ConnectHeader>
      <div className="container mx-auto max-w-3xl px-4 py-6"><ExerciseTracker /></div>
    </div>
  )
}
