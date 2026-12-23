import Link from 'next/link'

/**
 * The games index — standalone games hosted here, each with its own landing page.
 *
 * WHAT BELONGS HERE AND WHAT DOES NOT: this lists *self-contained static games*
 * that happen to be served from this origin. It is deliberately not a list of
 * everything playable on aireadalong.com — /play is the correlation-games engine
 * and is part of the product, with its own nav entry, its own API routes and an
 * account-shaped session. A game under /games has none of that: no backend, no
 * auth, no database, and it would run identically from a local checkout. That
 * distinction is the entry criterion, not a judgement about which is better.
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

type Game = {
  slug: string
  name: string
  tagline: string
  /** One line on what the game is actually about, mechanically. */
  about: string
}

const GAMES: Game[] = [
  {
    slug: 'sequencebreaker',
    name: 'Sequencebreaker',
    tagline: 'A roguelite about finding patterns in integer sequences.',
    about:
      'Build a deck, climb seven floors, face one of three bosses. Every enemy has a mathematical rule you can use against it, and the sequences come from a real catalogue — the game links out to the OEIS.',
  },
  {
    slug: 'the-manifold',
    name: 'The Manifold',
    tagline: 'A turn-based tactical RPG about geometry.',
    about:
      'Four scholars descend through a ruined university where each construction rings twice. Bisectors, determinants and Voronoi regions resolve by actual computation on the board, so a triangle that catches two foes this round can catch its author on the next.',
  },
]

export const metadata = {
  title: 'Games — aireadalong',
  description:
    'Standalone browser games hosted on aireadalong: Sequencebreaker, a roguelite about integer sequences, and The Manifold, a tactical RPG about geometry.',
}

export default function GamesPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-4">
      <div className="max-w-2xl mx-auto prose prose-gray dark:prose-invert prose-sm">
        <Link href="/" className="text-sm text-indigo-600 hover:underline no-underline">
          ← Back to aireadalong
        </Link>

        <h1 className="mt-6">Games</h1>
        <p>
          Self-contained browser games, each about a piece of mathematics rather than decorated with
          one. No account, no install, no build step — they run entirely in the browser and save
          progress in it. Separate from <Link href="/play">/play</Link>, which is the correlation-games
          engine and part of the product proper.
        </p>

        {GAMES.map((g) => (
          <section key={g.slug} className="mt-10">
            <h2 className="mb-1">
              <Link href={`/games/${g.slug}`} className="no-underline hover:underline">
                {g.name}
              </Link>
            </h2>
            <p className="mt-0 font-medium text-gray-700 dark:text-gray-300">{g.tagline}</p>
            <p>{g.about}</p>
            <p>
              <Link href={`/games/${g.slug}`}>About {g.name}</Link>
              {' · '}
              <a href={`/games/${g.slug}/play/index.html`}>Play now →</a>
            </p>
          </section>
        ))}
      </div>
    </div>
  )
}
