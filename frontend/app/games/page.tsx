import Link from 'next/link'
import { HOSTED_GAMES, RPG_MODE, gameHref, openHref } from '@/lib/games/registry'

/**
 * The games index — standalone games hosted here, each with its own landing page.
 *
 * WHAT BELONGS HERE AND WHAT DOES NOT: this lists *self-contained static games*
 * that happen to be served from this origin. It is deliberately not a list of
 * everything playable on aireadalong.com — /play is the connection-games engine
 * and is part of the product, with its own nav entry, its own API routes and an
 * account-shaped session. A game under /games has none of that: no backend, no
 * auth, no database, and it would run identically from a local checkout. That
 * distinction is the entry criterion, not a judgement about which is better.
 *
 * RPG MODE IS THE ONE EXCEPTION. It is a maths game and this is where somebody
 * looks for those, but it stores a journey and needs a session. So it is its own
 * entry (`RPG_MODE`), and the copy below says which games need an account.
 *
 * Each entry gets a real landing page rather than a link straight into the
 * bundle, because the bundle's own entry point is an unindexable HTML file with
 * no description, no title beyond the game's name, and no way back to the site.
 * The landing page is what can be linked and found; the bundle is what gets
 * played.
 *
 * THIS PAGE IS INDEXED — unlike /qa, which sets `robots: noindex` because it
 * names unfinished work. These two games are finished enough to be found, so
 * the default (indexable) is correct and no robots export belongs here.
 *
 * STATIC AND SERVER-RENDERED — no 'use client', no data fetch, entries are a
 * literal below. Same reasoning as /qa: an index that can itself fail to load is
 * worse than no index, because a blank page reads as "there is nothing here".
 *
 * ADDING A GAME: drop the bundle at `public/games/<slug>/play/`, add a landing
 * page at `app/games/<slug>/page.tsx`, and append to GAMES. Check the bundle uses
 * only relative asset paths and that its localStorage keys are namespaced — both
 * games share this origin with the rest of the app, so a bare key like `state`
 * would be a real collision.
 *
 * LINK THE BUNDLE AS `/play/index.html`, NOT `/play`. `next dev` serves `public/`
 * without directory-index resolution, so the bare path 404s locally even though
 * Workers Assets resolves it fine in production. The explicit file path works in
 * both. See app/games/the-manifold/page.tsx for the measurement.
 */

/**
 * The entries come from lib/games/registry.ts rather than a literal here.
 *
 * They were a literal in this file first, and that was already one copy too
 * many: /play lists the same two games, each landing page names its own, and
 * the registry has to hold them anyway to carry the concept edges. Four copies
 * of a tagline drift, and the drift is invisible because no page renders two of
 * them at once. The registry is the one that has a test.
 *
 * `tagline` is all this page prints. `exercises`, the sentence that justifies the
 * concept links, belongs beside those links on each landing page.
 */

export const metadata = {
  title: 'Math games — aireadalong',
  description:
    'Math games on aireadalong: RPG mode, a journey across a world map of mathematics; Sequencebreaker, a roguelite about integer sequences; The Manifold, a tactical RPG about geometry; and Organum, a mathematical music studio.',
}

export default function GamesPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-4">
      <div className="max-w-2xl mx-auto prose prose-gray dark:prose-invert prose-sm">
        <Link href="/" className="text-sm text-indigo-600 hover:underline no-underline">
          ← Back to aireadalong
        </Link>

        <h1 className="mt-6">Math games</h1>
        <p>
          Games about mathematics rather than decorated with it. RPG mode keeps your journey in your
          account, so it needs you signed in. The others need no account or install, and save in this browser. When you are signed in,
          Sequencebreaker and The Manifold save in your account too. Organum’s compositions can be
          downloaded as files to move them. Separate from <Link href="/play">/play</Link>, which is the connection-games
          engine and part of the product proper.
        </p>

        <section className="mt-10">
          <h2 className="mb-1">
            <Link href={RPG_MODE.aboutHref} className="no-underline hover:underline">
              {RPG_MODE.name}
            </Link>
          </h2>
          <p className="mt-0 font-medium text-gray-700 dark:text-gray-300">{RPG_MODE.tagline}</p>
          <p>
            <Link href={RPG_MODE.aboutHref}>About {RPG_MODE.name}</Link>
            {' · '}
            <Link href={RPG_MODE.href}>Play now →</Link>
          </p>
        </section>

        {HOSTED_GAMES.map((g) => (
          <section key={g.slug} className="mt-10">
            <h2 className="mb-1">
              <Link href={gameHref(g.slug)} className="no-underline hover:underline">
                {g.name}
              </Link>
            </h2>
            <p className="mt-0 font-medium text-gray-700 dark:text-gray-300">{g.tagline}</p>
            <p>
              <Link href={gameHref(g.slug)}>About {g.name}</Link>
              {' · '}
              <a href={openHref(g.slug)}>Play now →</a>
            </p>
          </section>
        ))}
      </div>
    </div>
  )
}
