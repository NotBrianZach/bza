'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Loader2, Sigma } from 'lucide-react'
import { openSave } from '@/lib/games/rpgSave'
import { authedFetch } from '@/lib/authedFetch'

/**
 * Maths practice, on the front page.
 *
 * ── WHY THIS EXISTS AT ALL ────────────────────────────────────────────────
 *
 * /learn worked and nothing linked to it. Not "was hard to find" — there was no
 * href="/learn" and no router.push('/learn') anywhere in app/ or components/, so
 * the only way to reach a working verifier, review queue and five-tab practice
 * page was to type the URL. /play has three entry points; this had none.
 *
 * Same lesson ConnectionGamesSection's own header records about being a pill in
 * the nav: a feature nobody can navigate to is a feature nobody has.
 *
 * ── SIGNED OUT, IT RENDERS NOTHING ────────────────────────────────────────
 *
 * Deliberately unlike the games strip, which shows to anonymous visitors because
 * /play makes an anonymous session on load. /learn does not: every route under
 * /api/learn answers 401 without a user, and the page turns that into an error
 * banner. Advertising it to someone who would land on an error is worse than not
 * advertising it, so this returns null until there is a session. If /learn ever
 * grows an anonymous mode, drop the guard.
 *
 * ── WHAT IT SHOWS ─────────────────────────────────────────────────────────
 *
 * The subject, how many points are ready now, and the review badge. Not a task
 * preview: the first question would be answerable from the strip, and answering
 * it anywhere other than the practice panel bypasses the assistance record and
 * the timing that every ruling is stored with.
 */
interface SessionPeek {
  subject?: { name: string; covers: string }
  verifier?: { configured: boolean }
  awaitingReview?: number
  tasks?: unknown[]
  blocked?: unknown[]
  error?: string
}

export default function MathPracticeSection({
  isAuthenticated,
}: {
  isAuthenticated: boolean | null
}) {
  const [peek, setPeek] = useState<SessionPeek | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false
    setLoading(true)
    // size=1 rather than the page's 8. This strip reports counts, and assembling
    // eight tasks costs the scheduler work whose result is then thrown away.
    authedFetch(`/api/learn/session?size=1&save=${openSave()}`)
      .then(r => r.json())
      .then((d: SessionPeek) => { if (!cancelled) setPeek(d) })
      .catch(() => { if (!cancelled) setPeek({ error: 'unavailable' }) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [isAuthenticated])

  if (!isAuthenticated) return null

  const ready = peek?.tasks?.length ?? 0
  const blocked = peek?.blocked?.length ?? 0
  const review = peek?.awaitingReview ?? 0
  const broken = peek?.error || (peek?.verifier && !peek.verifier.configured)

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-3">
        {/* Icon and words are one Link, so the hover is a single target and the
            heading is the thing people aim at — the same fix the connection
            games heading needed. */}
        <Link href="/learn" className="group flex items-center gap-2">
          <Sigma size={20} className="text-sky-500" />
          <h2 className="text-lg group-hover:underline font-semibold text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
            Maths practice
          </h2>
        </Link>
        {review > 0 && (
          <Link
            href="/learn"
            className="tap-sm rounded-full border-amber-400 bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200"
            title="Rulings the engine could not settle, waiting for you to adjudicate"
          >
            {review} to review
          </Link>
        )}
        <Link href="/learn" className="btn btn-primary ml-auto inline-flex min-h-[44px] items-center gap-2 font-semibold">
          Practice <ArrowRight size={18} />
        </Link>
      </div>

      {/* What this band is, and NOT `subject.covers`.

          `covers` was here and it is the wrong field for a one-line slot. It is
          the maintainer's note on what a subject contains, written for whoever
          edits the ontology, and it has no length contract at all: across the
          ten shipped subjects it runs from 217 characters to 9,057. Arithmetic
          foundations — the DEFAULT subject, so the one most people got — is
          3,229, and it ends on which neighbouring nodes are mapped-only and
          which congruences are still unwritten. True, useful to an author,
          and three hundred words of it landed on the home page under a
          heading reading "Maths practice".

          First-sentence extraction was the obvious fix and does not work here.
          It is the right trick for `because` in narrate.ts because that field
          has a known two-part shape; `covers` has none, and its first
          sentence alone is 1,000 characters for triangle trigonometry and 695
          for plane geometry. There is no blurb inside this field to find.

          So the slot gets the sentence that was already its fallback, which is
          the better copy anyway: a band on a dashboard should say what the
          feature does, not what one subject happens to contain. Which subject
          is being practised is named below, next to the figures.

          THAT FALLBACK SENTENCE HAS SINCE BEEN REWRITTEN, and the reason is
          the same rule one line up. It read "Work problems and have the
          answer checked symbolically rather than compared to a string",
          which is still a sentence about what this is NOT — and the comparison
          only lands for a reader who already suspected string matching, which
          is nobody who needed telling.

          The capability stays, SHOWN rather than claimed. "3/2 and 1.5 both
          count" is the same fact in a form you can check against your own
          experience, and it is the exact case the verifier is tested on
          (concepts-logic.mjs, 'a decimal that IS exact is accepted'). Do not
          swap it for a looser example: a wrong one here is a promise about
          grading that the engine would then break. */}
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 max-w-2xl leading-relaxed">
        Work problems to navigate through the topics. Answers are checked for value, so 3/2 and 1.5 both count.
      </p>

      {loading && (
        <p className="flex items-center gap-2 text-xs text-gray-400">
          <Loader2 size={12} className="animate-spin" /> checking what is due…
        </p>
      )}

      {/* An engine that cannot settle anything should say so here rather than let
          someone discover it mid-problem. The practice page makes the same
          distinction between "no worker" and "wrong answer". */}
      {!loading && broken && (
        <p className="text-xs text-amber-600 dark:text-amber-400">
          Practice is unavailable right now — answers cannot be checked, so nothing
          would be recorded.
        </p>
      )}

      {!loading && !broken && peek && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600 dark:text-gray-300">
          <span>
            <span className="font-medium">{ready}</span> ready now
          </span>
          {blocked > 0 && (
            <span
              className="text-gray-400 dark:text-gray-500"
              title="Resting on something not yet strong enough — mastery-learning gate, not a lock you can skip"
            >
              {blocked} waiting on prerequisites
            </span>
          )}
          {peek.subject && (
            <span className="text-gray-400 dark:text-gray-500">{peek.subject.name}</span>
          )}
        </div>
      )}
    </div>
  )
}
