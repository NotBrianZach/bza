import Link from 'next/link'
import GameConcepts from '@/components/games/GameConcepts'
import { gameBySlug, playHref } from '@/lib/games/registry'

/**
 * Landing page for The Manifold — a turn-based tactical RPG about geometry.
 *
 * The game itself is NOT this route. It is a self-contained static bundle under
 * `public/games/the-manifold/play/`, reached by the plain `<a>` below. This page
 * is the thing that gets indexed, linked and read; the bundle is the thing that
 * gets played. Keeping them separate is what lets the game ship as the same
 * untouched files that run from a local checkout.
 *
 * WHY `<a>` AND NOT `<Link>`: the target is a static asset, not a Next route.
 * `next/link` would attempt a client-side navigation into the router, find no
 * matching route and 404. /qa links `/overtones.html` the same way and for the
 * same reason. Do not "fix" this to a Link.
 *
 * WHY THE HREF ENDS IN `/index.html` AND MUST KEEP DOING SO: Workers Assets
 * would resolve the bare `/games/the-manifold/play` to `.../play/index.html`
 * under its default `auto-trailing-slash` html_handling — but `next dev` does
 * not. Next serves `public/` without directory-index resolution, so the bare
 * path is a hard 404 locally and the trailing-slash form 308s straight into
 * that 404 (measured 2026-12-22, both games). A link that works in production
 * and breaks on every developer's machine is worse than an ugly URL, so the
 * explicit file path is deliberate. /qa links `/overtones.html` the same way.
 *
 * The landing route is `/games/the-manifold` and the bundle lives one segment
 * deeper, so the two never contend for the same path — assets are matched
 * before the Worker runs, and nothing in the bundle sits at the landing page's
 * own URL.
 *
 * THE BUNDLE IS RELATIVE-PATH ONLY. Every reference inside it — `ui.css`,
 * `main.js`, `abbey.png`, the two fonts — is relative with no leading slash,
 * which is the property that lets it sit under a subdirectory at all. If a
 * future version introduces a root-absolute path it will break here while
 * continuing to work from a local checkout, so that is the first thing to
 * check if the game 404s its own assets.
 *
 * UPSTREAM LAYOUT NOTE: in the source repo these files were in `dist/`, renamed
 * to `game/` on 2026-12-22 because TempleDB's importer skips `dist/` as build
 * output. The rename is cosmetic — nothing inside the directory changed.
 *
 * NO SCREENSHOT. abbey.png is 2.7 MB, and the README embeds it because a README
 * is read once by somebody who already cloned the repo. Putting it here would
 * make the landing page heavier than the game's first playable frame. The art
 * is better encountered in the game.
 *
 * SAVES ARE SHARED-ORIGIN NOW. The bundle writes `manifold.options` and
 * `manifold.chapter1.*` to localStorage, which on aireadalong.com is the same
 * store the rest of the app uses. The prefixes are unique today (checked
 * against the app and against Sequencebreaker's `breaker.v1`) and should stay
 * namespaced for that reason.
 */

export const metadata = {
  title: 'The Manifold — aireadalong',
  description:
    'A turn-based tactical RPG about geometry. Four scholars descend through a ruined university where every construction rings twice.',
}

const SLUG = 'the-manifold'
const PLAY_HREF = playHref(SLUG)

/** See the sibling page: nullable at the source so a removed entry degrades. */
const GAME = gameBySlug(SLUG)

export default function TheManifoldPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-4">
      <div className="max-w-2xl mx-auto prose prose-gray dark:prose-invert prose-sm">
        <Link href="/games" className="text-sm text-indigo-600 hover:underline no-underline">
          ← All games
        </Link>

        <h1 className="mt-6">The Manifold</h1>
        <p className="lead">
          A turn-based tactical RPG about geometry. In Chapter I, <em>The Ruined Academy</em>, four
          scholars descend through a university where each construction rings twice — a triangle that
          catches two foes this round can catch its author on the next.
        </p>

        <p>
          <a
            href={PLAY_HREF}
            className="inline-block rounded-lg bg-teal-700 px-5 py-3 font-semibold text-teal-50 no-underline hover:bg-teal-600"
          >
            Play The Manifold →
          </a>
        </p>
        <p>
          Runs in the browser, no account needed. Progress is saved in this browser for this site.
        </p>

        <h2>How a round works</h2>
        <p>
          Activate each standing scholar once, in any order. Move up to two orthogonal steps and use
          one technique, in either order. Technique range is straight-line distance.
        </p>
        <ul>
          <li>
            <strong>1–4</strong> selects a scholar.
          </li>
          <li>
            <strong>Escape</strong> undoes a choice, <strong>Space</strong> toggles the forecast.
          </li>
          <li>
            <strong>Commit</strong> finishes the activation.
          </li>
        </ul>
        <p>
          Ivory rings mark allies and red diamonds mark enemies. Read the intent panel to tell a fixed
          attack from a tether that follows you. The bars beneath HP track strain; at six, you choose a
          response.
        </p>

        <h2>Where to start</h2>
        <ul>
          <li>
            <strong>Field study</strong> teaches the Triangle and Compass openings.
          </li>
          <li>
            <strong>Practice encounters</strong> opens any of the eleven encounters with all twelve
            advanced techniques — try mirror pairs against the Prior, or a zero-sum chord against the
            Cantatrix.
          </li>
          <li>
            <strong>Begin expedition</strong> starts a persistent campaign. Bring home a research folio
            and bind a chart to open the Rector’s door.
          </li>
        </ul>
        <p>The in-game Field book explains enemy patterns and constructions.</p>

        {GAME && <GameConcepts game={GAME} />}

        <h2>What it is made of</h2>
        <p>
          Native JavaScript modules with no build step and no dependencies — the files served here are
          the editable source. The geometry is the mechanic rather than the theme: techniques are
          bisectors, determinants, Voronoi regions and ricochets, and they resolve by actual
          computation on the board.
        </p>

        <hr />
        <ul>
          <li>
            <a href={PLAY_HREF}>Play The Manifold</a>
          </li>
          <li>
            <Link href="/games/sequencebreaker">Sequencebreaker</Link> — a roguelite about integer
            sequences
          </li>
          <li>
            <Link href="/play">/play</Link> — the correlation games
          </li>
        </ul>
      </div>
    </div>
  )
}
