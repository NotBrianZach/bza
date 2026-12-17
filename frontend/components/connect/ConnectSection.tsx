'use client'

import Link from 'next/link'
import { MapPin, Scissors, Sparkles, Users } from 'lucide-react'

/**
 * The Connect band's strip on the home page.
 *
 * ── IT IS A DOOR, NOT A WIDGET ────────────────────────────────────────────
 *
 * Every other section here shows live state — books due, games in progress,
 * what is next to practise. This one shows none, and the reason is that it has
 * none to show: nothing in Connect is stored. A planning session lives in the
 * page until you close it, which is the right default for other people's home
 * addresses and is a decision worth keeping rather than designing around.
 *
 * So the strip explains what is behind the door instead of pretending to a
 * state it does not have. Three lines, because the single most useful thing it
 * can do is tell somebody that "the midpoint" is not one place — which is the
 * part of this that is genuinely surprising and the part that makes the tool
 * worth opening.
 *
 * ── RENDERED SIGNED OUT TOO ───────────────────────────────────────────────
 *
 * Unlike the librarian dock, which hides itself without a session because the
 * chat needs a library to be about. Working out where to meet your friends
 * needs nothing of yours at all, so requiring an account would be a gate in
 * front of a thing that does not need one. Only the model-written shortlist
 * needs a session, because that call is billed, and it says so at the point of
 * failure rather than here.
 */
export default function ConnectSection() {
  return (
    <Link
      href="/connect"
      className="block rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-400 dark:hover:border-primary-600 bg-white dark:bg-gray-800 p-4 transition-colors group"
    >
      <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
        <Users size={15} className="text-primary-500" />
        Meet halfway
        <span className="ml-auto text-xs font-normal text-gray-400 group-hover:text-primary-500 transition-colors">
          Open →
        </span>
      </h3>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
        Say where everyone is starting from. It finds the point that is fairest to the group
        and shows what is around it.
      </p>
      <ul className="mt-2.5 space-y-1 text-[11px] text-gray-500 dark:text-gray-400">
        <li className="flex items-start gap-1.5">
          <MapPin size={12} className="mt-0.5 flex-shrink-0 text-gray-400" />
          {/* The surprising part, and the reason to open it. */}
          Three answers, not one — least total travel and no-awful-journeys are different places.
        </li>
        <li className="flex items-start gap-1.5">
          <Sparkles size={12} className="mt-0.5 flex-shrink-0 text-gray-400" />
          Narrows the venues down against what your group actually needs.
        </li>
        <li className="flex items-start gap-1.5">
          <Scissors size={12} className="mt-0.5 flex-shrink-0 text-gray-400" />
          Says when the honest answer is two meetings rather than one.
        </li>
      </ul>
    </Link>
  )
}
