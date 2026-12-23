import Link from 'next/link'
import GameConcepts from '@/components/games/GameConcepts'
import { gameBySlug, playHref } from '@/lib/games/registry'

/**
 * Landing page for Sequencebreaker — a browser roguelite about integer sequences.
 *
 * The game itself is NOT this route. It is a self-contained static bundle under
 * `public/games/sequencebreaker/play/`, reached by the plain `<a>` below. See
 * app/games/the-manifold/page.tsx for the full reasoning on the `<a>`-not-`<Link>`
 * choice and on how Workers Assets resolves the `/play` URL; both pages are built
 * the same way and the notes are not repeated here.
 *
 * NAMES NO SEQUENCE COUNTS IN PROSE — only in the complexity table, where they
 * are the point. The catalogue grows; a sentence claiming "forty sequences" goes
 * stale silently and the about page's header records that exact failure happening
 * twice with FEATURED_GAME_IDS.
 *
 * COMPLEXITY IS NOT DIFFICULTY, and the table says so in its own caption because
 * this is the game's single most misread mechanic. Complexity decides which
 * mechanics exist and how much interface is drawn; difficulty decides HP and goal
 * deadlines. Any complexity plays on any of the four difficulty modes. A draft of
 * this page collapsed them into one "difficulty" column, which is wrong in a way
 * that makes Elementary look like easy mode — enemy health and attack scale with
 * complexity, so a narrow catalogue is a *smaller* game, not a gentler one.
 *
 * THE OEIS LINK IS LOAD-BEARING, not decoration. The game is about a real
 * catalogue and the in-game Codex links out to it; naming it here is what tells
 * somebody the sequences are not invented for the game.
 *
 * MUSIC NEEDS HTTP, which it now has. Served over HTTP the suite gets Web Audio
 * looping, crossfades and position memory; opened as a local file it falls back
 * to plain native audio. Hosting it here is therefore the better of the two
 * environments, which is worth knowing before anyone "optimises" the ten MP3s out.
 *
 * SAVES: the bundle writes `breaker.v1` to localStorage, which on aireadalong.com
 * is shared with the rest of the app. Checked as unique against the app and
 * against The Manifold's `manifold.*` keys.
 */

export const metadata = {
  title: 'Sequencebreaker — aireadalong',
  description:
    'A browser roguelite about finding patterns in integer sequences. Build a deck, climb seven floors, and use each enemy’s mathematical rule against it.',
}

const SLUG = 'sequencebreaker'
const PLAY_HREF = playHref(SLUG)

/**
 * The registry entry, for the concept section. Non-null in practice — the slug
 * is a literal above and tests/games-logic.mjs asserts the registry holds it —
 * but typed as nullable at the source, so the page degrades to "no concept
 * section" rather than throwing if the entry is ever removed.
 */
const GAME = gameBySlug(SLUG)

export default function SequencebreakerPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-4">
      <div className="max-w-2xl mx-auto prose prose-gray dark:prose-invert prose-sm">
        <Link href="/games" className="text-sm text-indigo-600 hover:underline no-underline">
          ← All games
        </Link>

        <h1 className="mt-6">Sequencebreaker</h1>
        <p className="lead">
          A browser roguelite about finding patterns in integer sequences. Choose a complexity and a
          scholar, build a deck and climb seven floors to face one of three bosses. Every enemy has a
          mathematical rule you can use against it.
        </p>

        <p>
          <a
            href={PLAY_HREF}
            className="inline-block rounded-lg bg-teal-700 px-5 py-3 font-semibold text-teal-50 no-underline hover:bg-teal-600"
          >
            Play Sequencebreaker →
          </a>
        </p>
        <p>
          Runs in the browser, no account needed. Progress is saved in this browser for this site.
        </p>

        <h2>Complexity is not difficulty</h2>
        <p>
          Complexity decides which mechanics exist and how much of the interface is drawn. Difficulty
          decides HP and how long you get for a goal. They are independent — any complexity can be
          played on any of the four difficulty modes. Enemy health and attack scale with complexity,
          so a narrow catalogue is a <em>smaller</em> game rather than an easier one.
        </p>
        <table>
          <thead>
            <tr>
              <th>Complexity</th>
              <th>Sequences</th>
              <th>Adds</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Elementary</td>
              <td>11</td>
              <td>Numbers casts, Shift and Double. Six-card hand</td>
            </tr>
            <tr>
              <td>
                <strong>High school</strong> (default)
              </td>
              <td>22</td>
              <td>Δ Transform and eight recipes. Seven-card hand</td>
            </tr>
            <tr>
              <td>College</td>
              <td>34</td>
              <td>Index mode, the Link Atlas, the last four recipes. Full interface</td>
            </tr>
            <tr>
              <td>Doctorate</td>
              <td>40</td>
              <td>Self-referential and sieve sequences. Worked goal hints withheld</td>
            </tr>
          </tbody>
        </table>

        <h2>A first climb</h2>
        <ol>
          <li>
            Pick <strong>College</strong>, then the <strong>Analyst</strong>, and select the first four
            cards of your opening Expedition hand. In <strong>Index</strong> mode their ranks become
            the squares 1, 4, 9 and 16.
          </li>
          <li>
            Open <strong>Transform</strong> and choose <strong>Differences</strong>. The gaps are 3, 5
            and 7 — play them as Primes to pierce armor, or as Odds to draw cards.
          </li>
          <li>Tap an enemy pattern to see its counter.</li>
          <li>
            Open the <strong>Atlas</strong> for connections between sequences, and the{' '}
            <strong>Codex</strong> for worked examples, practice questions and links out to the{' '}
            <a href="https://oeis.org/" target="_blank" rel="noopener noreferrer">
              On-Line Encyclopedia of Integer Sequences
            </a>
            .
          </li>
        </ol>
        <p>
          Keys: <strong>1–8</strong> select a card, <strong>Enter</strong> casts,{' '}
          <strong>T</strong> previews transformations, <strong>H</strong> shows available plays,{' '}
          <strong>A</strong>/<strong>C</strong> open the Atlas and Codex, <strong>E</strong> ends the
          turn, <strong>Esc</strong> clears a selection.
        </p>

        <h2>Seeds and a daily climb</h2>
        <p>
          A run can draw from a seeded stream instead of the system one. The seed fixes the boss, the
          route, every reward, every roadside trial and every shuffle, so a six-character code replays
          the whole climb. <strong>Daily</strong> derives one seed per UTC day, so everyone gets the
          same climb without a server. The code is in Settings and on the end-of-run summary.
        </p>

        {GAME && <GameConcepts game={GAME} />}

        <h2>The Observatory Suite</h2>
        <p>
          An original score whose pieces are built from the same sequences the game is about —
          Fibonacci scale degrees in D minor, harp plucks on prime sixteenths, Thue–Morse switching
          register and stereo position, chimes on triangular numbers. Settings → Music box auditions
          every piece and explains the pattern behind it.
        </p>

        <hr />
        <ul>
          <li>
            <a href={PLAY_HREF}>Play Sequencebreaker</a>
          </li>
          <li>
            <Link href="/games/the-manifold">The Manifold</Link> — a tactical RPG about geometry
          </li>
          <li>
            <Link href="/play">/play</Link> — the correlation games
          </li>
        </ul>
      </div>
    </div>
  )
}
