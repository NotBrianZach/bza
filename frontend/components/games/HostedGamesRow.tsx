import Link from 'next/link'
import { HOSTED_GAMES, gameHref, playHref } from '@/lib/games/registry'

/**
 * The hosted games, as a row that can sit on somebody else's page.
 *
 * ── Why this imports the registry and NOT the ontology ────────────────────
 *
 * /play is a client component, so anything this file imports ships to the
 * browser. lib/games/registry.ts is a data literal with `import type` only;
 * lib/concepts/ontology.ts is ~60k lines. Resolving concept names here would
 * therefore put the entire mathematics atlas in the bundle for a two-card row.
 * The concept links live on the landing pages, which are server components and
 * resolve at build time for free.
 *
 * If you ever need a concept name in this row, denormalise it into the registry
 * behind a test — do not import the ontology.
 *
 * ── Why the games are framed as separate rather than blended in ───────────
 *
 * On /play this row sits below the correlation picker and says what these are.
 * A player who has just read that offerings come from catalogues and that a
 * reply is ruled will reasonably assume anything on that page works that way,
 * and these do not: no account, no session, no turn, no judge. Presenting them
 * as more correlation games would be a small lie that costs the player a
 * confusing minute. `GAME_LIST` in lib/correlate/games.ts is the other thing
 * called games here; they are not subsets of each other.
 */

export default function HostedGamesRow({
  heading = 'Also here: standalone games',
  blurb = 'Self-contained browser games about a piece of mathematics. No account and no session — they run entirely in the browser and save progress in it.',
}: {
  heading?: string
  blurb?: string
}) {
  return (
    <section className="mb-10">
      <h2 className="mb-1 text-sm font-semibold text-gray-700 dark:text-gray-200">{heading}</h2>
      <p className="mb-4 max-w-2xl text-xs text-gray-500 dark:text-gray-400">{blurb}</p>

      <div className="grid gap-4 sm:grid-cols-2">
        {HOSTED_GAMES.map((g) => (
          <div
            key={g.slug}
            className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
          >
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{g.name}</h3>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">{g.tagline}</p>
            <div className="mt-3 flex items-center gap-3 text-xs">
              {/* A plain <a>, not <Link>: the target is a static asset outside
                  the router, and next/link would try a client-side navigation
                  to a route that does not exist. */}
              <a
                href={playHref(g.slug)}
                className="rounded-lg bg-teal-700 px-3 py-1.5 font-semibold text-teal-50 hover:bg-teal-600"
              >
                Play
              </a>
              <Link
                href={gameHref(g.slug)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                What it is →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
