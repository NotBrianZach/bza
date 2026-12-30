'use client'

import Link from 'next/link'
import { Dumbbell } from 'lucide-react'
import { dayOf, duration, run, weeks } from '@/lib/exercise/log'
import { useLog } from './useLog'

/** The home page's way into the tracker, with where this week stands. */
export default function ExerciseSection() {
  const { log } = useLog()
  const today = dayOf(new Date())
  const now = log && weeks(log.entries, today, 1)[0].minutes
  const row = log ? run(log, today) : 0
  return (
    <Link
      href="/connect/exercise"
      className="group mt-4 block rounded-xl border-2 border-gray-300 dark:border-gray-600 shadow-sm hover:border-primary-400 dark:hover:border-primary-600 bg-white dark:bg-gray-800 p-4 transition-colors"
    >
      <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-800 dark:text-gray-100">
        <Dumbbell size={22} className="text-primary-500" />
        Exercise
        <span className="tap ml-auto group-hover:border-primary-500">Open →</span>
      </h3>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        {log?.entries.length
          ? `${duration(now ?? 0)} this week, goal ${duration(log.goal)}.${row > 1 ? ` ${row} weeks in a row at your goal.` : ''}`
          : 'Write down what you did, and see how each week compares with your goal.'}
      </p>
    </Link>
  )
}
