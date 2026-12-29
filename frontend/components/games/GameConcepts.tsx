import ConceptReadings from '@/components/knowledge/ConceptReadings'
import { ONTOLOGIES } from '@/lib/concepts/ontology'
import { conceptHref } from '@/lib/concepts/offerings'
import { isPractisable } from '@/lib/concepts/tasks'
import { resolveGameConcepts, type HostedGame } from '@/lib/games/registry'

/**
 * What a hosted game exercises, as positions in the concept atlas.
 *
 * ── This is a SERVER component, and that is load-bearing ──────────────────
 *
 * It imports the ontologies, which are roughly 60k lines across twenty files.
 * The landing pages that render it have no 'use client' and prerender to static
 * HTML, so all of that is evaluated at build time and none of it reaches the
 * browser. Rendering this from a client component would ship the entire atlas
 * to anybody who opened the page. components/games/HostedGamesRow.tsx is the
 * client-safe counterpart and deliberately shows no concepts for this reason.
 *
 * ── The honesty rule, inherited rather than reinvented ─────────────────────
 *
 * lib/concepts/offerings.ts makes the distinction this component has to respect:
 * *seeing* a concept's position is true of every node in the atlas, while
 * *doing problems* on one requires knowledge points and tasks, and most of the
 * map has neither. `conceptHref` is what encodes it — it sends a practisable
 * concept to the practice tab and everything else to the concepts tab. So this
 * component does not choose the destination; it passes `practisable` through
 * and lets that function decide. A link promising a problem and delivering an
 * empty panel teaches the learner the engine is broken rather than that the
 * curriculum is unwritten there, which is a worse outcome than no link.
 *
 * Every concept cited by the shipped registry is currently practisable, so the
 * "read about it" wording below is unreachable today. It stays because the
 * registry is data and the atlas is still being written — the branch costs one
 * ternary and its absence would be a silent broken promise the first time
 * either side moves.
 *
 * ── Why no prerequisite neighbourhood ─────────────────────────────────────
 *
 * `relatedConcepts` exists and would give one hop in each direction, which is
 * right beside a single theorem. A game exercises eight or nine concepts at
 * once, and one hop out of each is most of arithmetic — a list long enough to
 * say nothing. The graph is one click away and is the correct surface for
 * depth; this is a label, not a map.
 */

export default function GameConcepts({ game }: { game: HostedGame }) {
  const concepts = resolveGameConcepts(game, ONTOLOGIES, isPractisable)
  // An authored id that no longer resolves is dropped by the resolver, so an
  // empty list here means the registry and the atlas have diverged. Render
  // nothing rather than an empty heading; tests/games-logic.mjs is what makes
  // this loud instead of silent.
  if (concepts.length === 0) return null

  return (
    <>
      <h2>What it exercises</h2>
      <p>{game.exercises}</p>
      <p>
        These are positions in the same concept atlas the{' '}
        <a href="/learn">practice room</a> uses, so each one opens where it is
        taught rather than in a glossary.
      </p>
      <ul>
        {concepts.map((c) => (
          <li key={c.id}>
            <a href={conceptHref(c)}>{c.name}</a>
            {!c.practisable && ' — read about it; no problems written yet'}
          </li>
        ))}
      </ul>
      {/* Fetched by the browser: this page is the same static file for everyone. */}
      <ConceptReadings ids={concepts.map(c => c.id)} heading='From your own books' />
    </>
  )
}
