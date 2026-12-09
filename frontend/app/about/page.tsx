import Link from 'next/link'

/**
 * The about page — the triad, in public.
 *
 * Static, no data, server-rendered. The argument is not invented here: it is
 * docs/TRIAD_IA.md, written 2026-12-06, and this page is that document's public
 * face. Read the doc before editing this, because three of its claims are
 * load-bearing and easy to flatten into something catchier and wrong:
 *
 *  1. THE VERBS ARE NOT THE SURFACES. §2 maps each verb across more than one —
 *     compression is the reader *and* /learn, search is /play's branch graph
 *     *and* /learn's prerequisite DAG, matching is the claims mechanic *and*
 *     /learn's probes. §4b calls them "three doors every existing surface files
 *     under", not three products. A first draft of this page assigned one verb
 *     per surface, which reads better and is what the doc argues against.
 *  2. COMPRESSION IS UNDERSTANDING ONLY IN THE DECOMPRESSION DIRECTION (§3). A
 *     hash compresses perfectly and understands nothing. Copy that praises
 *     brevity — the same draft had "understanding is knowing what can be
 *     dropped" — states the false half and, as a design input, rewards the hash.
 *  3. SEARCH IS THE RIGHT MODEL ONLY WHERE THE SPACE IS ENUMERABLE (§3).
 *     /play's is, because an offering comes from a catalogue. "Everything anyone
 *     has ever made" inverts the condition, and /suggest is deliberately not
 *     claimed.
 *
 * Does NOT mention the compression score. docs/COMPRESSION_SCORE.md is a spec;
 * the slot in /learn's Review tab is empty, and this page describes only what
 * somebody can go and do today.
 *
 * NAMES NO COUNTS, on purpose — the game registry's header records
 * FEATURED_GAME_IDS going stale twice. Games, media, relations, personas and
 * ontologies all move, and prose cannot be re-derived.
 *
 * ONE THING THE DOC RESERVES FOR A HUMAN. §4b: ranking the three at the top
 * level "is a marketing claim as much as a navigational one", and §6 leaves
 * open who ranks them — a nav leading with Compress is a study tool, one
 * leading with Match is a game. This page uses the doc's epigraph order and
 * says the order is not a ranking.
 *
 * Kept short deliberately. The first version was twice this length and read
 * like it: every point landed on an aphorism. If you add a paragraph here,
 * check it is carrying a fact rather than a cadence.
 */

export const metadata = { title: 'What this is for — aireadalong' }

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-4">
      <div className="max-w-2xl mx-auto prose prose-gray dark:prose-invert prose-sm">
        <Link href="/" className="text-sm text-indigo-600 hover:underline no-underline">← Back to aireadalong</Link>

        <h1 className="mt-6">What this is for</h1>

        <p>
          aireadalong looks like three products sharing a header: a library, a game, and a maths
          practice room. It is three things you do with a text — compress it, search it, recognise
          it — and each one shows up on more than one of them.
        </p>

        <h2>Compression</h2>
        <p>
          You understand something when you can regenerate it from less. A book is already a
          compression; reading is the expansion. What the reading tools give back is the context the
          author could assume and you do not have.
        </p>
        <p>
          The direction matters. A hash compresses perfectly and understands nothing, so brevity is
          not the measure — what survives regeneration is. A good flashcard is not the shortest one,
          it is the one the original comes back out of. The practice room applies the same test to
          itself: a question you could answer without understanding the concept behind it is a
          failed compression, and the engine treats it as one.
        </p>

        <h2>Search</h2>
        <p>
          <Link href="/play">/play</Link> is a search tree rather than a metaphor for one. A turn is
          a node, a relation is an edge, answering a move again re-expands it, and branching from an
          earlier turn is backtracking. <Link href="/learn">/learn</Link> searches a different graph:
          concepts joined by prerequisites.
        </p>
        <p>
          This works because the space is a catalogue you can enumerate. &ldquo;What should I read
          next&rdquo; is not search in that sense, and the suggestion feed does not claim to be.
        </p>
        <p>
          The difficulty is that nobody gives you the metric. A connection has to be perceivable —
          heard, seen, read, felt or done. A shared release year is filing, not connection. A chain
          also cannot reuse the kind of connection it just used.
        </p>

        <h2>Pattern matching</h2>
        <p>
          Recognition can be checked. Claiming that one turn rhymes with another, and naming what
          runs through both, is the one move in a game you can be plainly right about, and it is
          ruled strictly. In the practice room the same move asks how two concepts stand to each
          other.
        </p>
        <p>
          The taxonomy of relations is what makes a match checkable instead of merely assertable.
          Without it, calling intuition pattern matching would just flatter a coincidence.
        </p>
        <p>
          Practice rules rather than grades. The two rulings are a syntactic check and an exact
          computation, no language model is consulted, and an answer that cannot be decided comes
          back undecided.
        </p>

        <h2>Where it stops being a comparison</h2>
        <p>
          A concept is a region of a subject, described by a search hint and a membership test —
          which is what the game engine’s scope registry already is. So the practice room does not
          have its own. A mathematical ontology is a scope ontology over the <code>theorem</code>{' '}
          medium, by construction, and the same code decides membership on both sides.
        </p>
        <p>
          What they do not share is the judge. A game owes you a reply and guarantees one. Practice
          owes you the truth, where a guaranteed reply would be a lie: a wrong answer should get{' '}
          <em>wrong, and here is the step that broke</em>. No setting turns one into the other.
        </p>

        <h2>The loop</h2>
        <p>
          A compression you can expand again is small enough to search with. Search turns up the
          same shape in unrelated places. Enough of those and you recognise it without searching,
          which gives you a better compression.
        </p>
        <p>
          Reader first, then the game, then practice. That is the build order, not a ranking — which
          of the three the front door should lead with is still argued here.
        </p>

        <hr />
        <ul>
          <li><Link href="/upload">Add something to read</Link></li>
          <li><Link href="/play">Play a game</Link> — no account needed</li>
          <li><Link href="/learn">Maths practice</Link> — needs an account</li>
        </ul>
      </div>
    </div>
  )
}
