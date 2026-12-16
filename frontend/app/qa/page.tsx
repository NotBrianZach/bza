import Link from 'next/link'

/**
 * The QA section — things that are built and reachable but not yet claimed as
 * finished, collected where somebody can find them and exercise them.
 *
 * WHY THIS EXISTS AS A ROUTE RATHER THAN A DOC: a QA checklist in `docs/` is
 * read by whoever is already editing the repo, which is the one person who does
 * not need it. The thing being tested is a URL, so the list of things to test
 * belongs at a URL too — on the same deploy, so "is it live?" and "does it
 * work?" are the same question and the answer cannot be stale.
 *
 * THREE DELIBERATE CHOICES:
 *
 *  1. `robots: noindex, nofollow`. This page names unfinished work and links to
 *     it. It is unauthenticated because a gate on a page that holds no data and
 *     offers no actions buys nothing, but public and *indexed* are different
 *     claims and only the first is intended. Nothing else under app/ sets
 *     robots, so this is a per-page metadata export rather than a change to the
 *     layout's.
 *
 *  2. NOT LINKED FROM NAVIGATION. Reachable by typing /qa and from wherever a
 *     QA round is coordinated. A nav entry would put "things we are not sure
 *     about" next to the reader, and the audience for this page already knows
 *     the path.
 *
 *  3. STATIC AND SERVER-RENDERED — no 'use client', no data fetch. The entries
 *     are a literal below. A QA index that could itself fail to load is worse
 *     than no QA index, because a blank page reads as "nothing to test".
 *
 * ADDING AN ENTRY: append to `ENTRIES`. Phrase each `check` so the expected
 * outcome is inside the sentence — a check that only says what to click makes
 * every observation a pass. `automated` is what already runs without a human,
 * so a round can skip re-confirming it by hand; name the command, because
 * "there are tests" is not actionable.
 */

type Entry = {
  name: string
  href: string
  blurb: string
  /** What it is made of, for somebody deciding where a bug probably lives. */
  shape: string[]
  /** Commands that already check this. Each must be runnable from frontend/. */
  automated: { cmd: string; covers: string }[]
  /** Manual checks, each stating its own expected outcome. */
  checks: string[]
}

const ENTRIES: Entry[] = [
  {
    name: 'Overtones',
    href: '/overtones.html',
    blurb:
      'A blind musical relay and a Boolean lattice puzzle. Follow a melody through a print and a verse, or build a tune on a lattice. Solo or pass and play.',
    shape: [
      'One self-contained static file, public/overtones.html — no React, no bundler, no network calls. It cannot break the rest of the app and the rest of the app cannot break it.',
      'Two modes: Relay, scored out of 3 across three handoffs; Lattice, which reports whether the route taken was the shortest.',
      'Progress and the opt-in record live in localStorage. A game is shared by a code in the URL hash.',
    ],
    automated: [
      {
        cmd: 'node tests/overtones.cjs',
        covers:
          'The logic, in-process: 24 custom challenges, 512 order triples, 1000 lattice seeds, every seat count, branching and the opt-in record. It extracts the inline <script> and runs it under node:vm, so it checks the shipped source rather than a copy of it.',
      },
      {
        cmd: 'node tests/overtones-browser.cjs',
        covers: 'The page in a real browser — that it loads, renders and accepts input.',
      },
    ],
    checks: [
      'Opening /overtones.html with no hash offers both modes and starts without asking for an account.',
      'A Relay run reaches a result screen reporting a score out of 3, and the three handoffs are shown afterwards so each can be compared with what was passed on.',
      'A Lattice run that reaches the goal says whether the route was the shortest, and the reported move count matches the moves actually made.',
      'Pass the device hands over without revealing the previous player’s input — a blind next seat is the whole point of the mode.',
      'Reloading mid-game restores that game rather than starting a new one, and a share code pasted into a second browser opens the same game.',
      'At 390px wide nothing is clipped and every control is reachable. The reader is checked at this width and this page should hold to it too.',
      'Clearing site data returns the page to a first-run state rather than a broken one.',
    ],
  },
]

export const metadata = {
  title: 'QA — aireadalong',
  description: 'Built and reachable, not yet claimed as finished.',
  robots: { index: false, follow: false },
}

export default function QaPage() {
  return (
    <main className='min-h-screen bg-gray-950 text-gray-100'>
      <header className='border-b border-gray-800 bg-gray-900'>
        <div className='mx-auto flex max-w-4xl items-center gap-3 px-4 py-3'>
          <Link href='/' className='text-gray-400 hover:text-gray-200'>
            ← aireadalong
          </Link>
          <span className='text-gray-600'>/</span>
          <span className='font-semibold'>QA</span>
        </div>
      </header>

      <div className='mx-auto max-w-4xl px-4 py-8'>
        <h1 className='text-3xl font-bold'>Quality assurance</h1>
        <p className='mt-3 max-w-2xl text-gray-400'>
          Built, deployed and reachable — but not yet claimed as finished. Each entry says what it is
          made of, what already gets checked without a human, and what still needs somebody to look at
          it. Not indexed, and not linked from anywhere else.
        </p>

        {ENTRIES.map((e) => (
          <section
            key={e.href}
            className='mt-10 rounded-xl border border-gray-800 bg-gray-900/50 p-6'
          >
            <div className='flex flex-wrap items-baseline justify-between gap-3'>
              <h2 className='text-2xl font-semibold'>{e.name}</h2>
              <a
                href={e.href}
                className='rounded-lg bg-teal-700 px-4 py-2 font-semibold text-teal-50 hover:bg-teal-600'
              >
                Open {e.href} →
              </a>
            </div>
            <p className='mt-3 text-gray-300'>{e.blurb}</p>

            <h3 className='mt-6 text-sm font-semibold uppercase tracking-wide text-gray-500'>
              What it is made of
            </h3>
            <ul className='mt-2 list-disc space-y-1 pl-5 text-gray-300'>
              {e.shape.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>

            <h3 className='mt-6 text-sm font-semibold uppercase tracking-wide text-gray-500'>
              Already checked without a human
            </h3>
            <ul className='mt-2 space-y-2'>
              {e.automated.map((a) => (
                <li key={a.cmd}>
                  <code className='rounded bg-gray-800 px-2 py-0.5 text-sm text-teal-300'>
                    {a.cmd}
                  </code>
                  <span className='ml-2 text-gray-400'>{a.covers}</span>
                </li>
              ))}
            </ul>

            <h3 className='mt-6 text-sm font-semibold uppercase tracking-wide text-gray-500'>
              Still needs a human
            </h3>
            <ul className='mt-2 list-disc space-y-1 pl-5 text-gray-300'>
              {e.checks.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  )
}
