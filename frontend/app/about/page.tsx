import Link from 'next/link'

/**
 * The about page — the triad, in public.
 *
 * Static, no data, server-rendered. The argument is not invented here: it is
 * docs/TRIAD_IA.md, written 2026-12-06, and this page is that document's public
 * face. Read the doc before editing this, because three of its claims are
 * load-bearing and easy to flatten into something catchier and wrong:
 *
 *  1. THE VERBS ARE NOT THE SURFACES. §2 maps each verb across more than one
 *     surface — compression is the reader *and* /learn, search is /play's branch
 *     graph *and* /learn's prerequisite DAG, matching is the claims mechanic
 *     *and* /learn's probes. §4b calls them "three doors every existing surface
 *     files under", not three products. An earlier draft of this page assigned
 *     one verb per surface, which reads better and is the thing the doc argues
 *     against.
 *  2. COMPRESSION IS UNDERSTANDING ONLY IN THE DECOMPRESSION DIRECTION (§3). A
 *     hash compresses perfectly and understands nothing. Any copy here that
 *     praises brevity — the same draft had "understanding is knowing what can be
 *     dropped" — rewards the hash and states the false half of the metaphor.
 *  3. SEARCH IS THE RIGHT MODEL ONLY WHERE THE SPACE IS ENUMERABLE (§3). /play's
 *     is, because an offering comes from a catalogue. "Everything anyone has ever
 *     made" is the wrong flourish, and /suggest is deliberately not claimed.
 *
 * Does NOT mention the compression score. docs/COMPRESSION_SCORE.md is a spec;
 * the slot in /learn's Review tab is still empty, and this page only describes
 * what somebody can go and do today.
 *
 * NAMES NO COUNTS, on purpose — the game registry's header records
 * FEATURED_GAME_IDS going stale twice. Games, media, relations, personas and
 * ontologies all move; prose cannot be re-derived, so this says "a game" and "a
 * subject" and stays true as they do.
 *
 * ONE THING THE DOC RESERVES FOR A HUMAN. §4b: ranking the three at the top
 * level "is a marketing claim as much as a navigational one", and §6 leaves open
 * who ranks them — a nav that leads with Compress is a study tool, one that
 * leads with Match is a game. This page presents them in the doc's own epigraph
 * order and deliberately does not claim that order is a ranking.
 */

export const metadata = { title: 'What this is for — aireadalong' }

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-4">
      <div className="max-w-2xl mx-auto prose prose-gray dark:prose-invert prose-sm">
        <Link href="/" className="text-sm text-indigo-600 hover:underline no-underline">← Back to aireadalong</Link>

        <h1 className="mt-6">What this is for</h1>

        <p>
          aireadalong looks like three products sharing a header: a library you read in, a game
          you play against an interpreter, and a room where you practise maths. They were built
          separately and they are not three products. They are three things a person does when they
          are getting hold of something — compressing it, searching it, and recognising it — and
          each of them turns up on more than one of the surfaces.
        </p>
        <p>
          What follows is that vocabulary, and the place it breaks. Mostly it is about what{' '}
          <em>you</em> are doing rather than how any of it is built. One section is the exception,
          and it is the reason the surfaces ship together.
        </p>

        <h2>Compression</h2>
        <p>
          You understand something when you can regenerate it from less. A book is already a
          compression — somebody’s model of part of the world, flattened until it is small enough
          to travel — and reading is the expansion. The hard part was never the words. It is the
          context the author could assume and you do not have, which is what the reading tools are
          for: chat, problem sets, character maps, narration, translation each restore a different
          piece of what had to be squeezed out.
        </p>
        <p>
          The direction matters, and it is where this idea usually goes wrong. A hash compresses
          perfectly and understands nothing. Brevity is not the measure — <em>what survives
          regeneration</em> is. A good flashcard is not the shortest one, it is the one the original
          comes back out of. By the same test, a tutor’s question that you could answer without
          having understood the thing it is about is a failed compression, and the practice engine
          treats it as one rather than as a question it happens to be easy to pass.
        </p>

        <h2>Search</h2>
        <p>
          Problem solving is search over a space of partial answers, and the game at{' '}
          <Link href="/play">/play</Link> is not <em>like</em> a search tree — it is one. A turn is a
          node: an offering plus the reading it got. A relation is an edge. Taking a turn expands
          the frontier; answering a move again re-expands a node and keeps both answers; going back
          to an earlier turn and branching from it is backtracking, and the branch map is the search
          graph drawn out. The practice room searches a different graph — concepts with prerequisite
          edges, and a frontier of what you are ready for.
        </p>
        <p>
          This only works because the space is a real catalogue you can enumerate. That is also the
          limit of the idea: &ldquo;what should I read next&rdquo; is not search in the same sense,
          and the suggestion feed is not pretending to be.
        </p>
        <p>
          What makes it hard is that nobody hands you the metric. The games are strict that a
          connection has to be perceivable — something heard, seen, read, felt or done. A shared
          release year is not a connection; it is a coincidence of filing. Querying an index
          somebody else built is free; finding a neighbour under a measure you can feel and cannot
          write down is the work. And a chain may not reuse the kind of connection it just used,
          because a search that keeps taking the same step is not searching, it is commuting.
        </p>

        <h2>Pattern matching</h2>
        <p>
          Intuition is recognition, and the useful part of the claim is that recognition can be
          checked. In a game, saying <em>this turn rhymes with that one, and here is what runs
          through both</em> is the one move you can be straightforwardly right about, and it is
          ruled on squarely rather than generously. In the practice room the same move asks how two
          concepts stand to each other.
        </p>
        <p>
          Calling intuition pattern matching is a description, not a compliment. A match can be a
          coincidence, which is exactly what the perceivability rule above refuses. The taxonomy of
          relations is what carries the weight: it is what makes a match something to check rather
          than something to assert.
        </p>
        <p>
          Practice, meanwhile, trains recognition by ruling rather than grading. The rulings behind
          a practice answer are a syntactic check and an exact computation — no language model is
          consulted, because none is an authority on either — and a ruling that cannot be decided
          comes back undecided instead of guessed. That is what lets the tutor ask instead of tell.
        </p>

        <h2>Where this stops being a comparison</h2>
        <p>
          One part of it is not a figure of speech. A concept is a region of a subject, described by
          a search hint and a membership test — which is exactly what the game engine’s scope
          registry already is. So the practice room does not have one of its own: a mathematical
          ontology is a scope ontology over the <code>theorem</code> medium, by construction rather
          than by analogy, and the same code decides membership on both sides.
        </p>
        <p>
          What the two do not share is who judges. A game owes you a reply, and its turn loop goes
          to some length to guarantee a legal move never lands without one, because being left
          holding a move is a bad evening. Practice owes you the truth, where that same generosity
          would be a lie: when an answer is wrong, the useful response is <em>wrong, and here is the
          step that broke</em>. There is no setting that turns one into the other. That is why they
          are siblings rather than two tabs of one thing.
        </p>

        <h2>The loop</h2>
        <p>
          Three verbs, one pile of material, and they feed each other. A compression you can expand
          again is small enough to carry around and search with. Search turns up the same shape in
          places that share nothing else. Enough of those and it is a pattern you recognise without
          searching — which gives you a better compression, so you can carry more.
        </p>
        <p>
          Roughly the order they were built in, reader first. Not a ranking: which of the three the
          front door should lead with is a live argument here, and leading with one would make this
          a study tool while leading with another would make it a game.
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
