/**
 * The hosted games — standalone static games served from this origin, and what
 * each one exercises in the concept graph.
 *
 * ── What this is NOT ──────────────────────────────────────────────────────
 *
 * Not a sixth registry, and not part of the connection engine. A hosted game
 * has no offering, no medium, no relation and no turn: it is a directory of
 * files under `public/games/<slug>/play/` that would run identically from a
 * local checkout. `GAME_LIST` in lib/connection/games.ts is the connection
 * games and is a different thing with the same English name — do not merge
 * them, and do not let a reader assume one is a subset of the other.
 *
 * ── Why the concept links are AUTHORED and not matched ────────────────────
 *
 * lib/concepts/offerings.ts answers "which concepts is this about" by running
 * each concept's own `scope.match` against an offering's *title*, and its
 * header is emphatic that this works because "an encyclopaedia entry's title
 * *is* its subject". A game has no such title. Matching "Sequencebreaker"
 * against the patterns would find nothing; matching its prose would find
 * everything it mentions in passing, which is the exact false-positive mode
 * that file rejects. So these edges are hand-authored, like `ConceptEdge` is,
 * and `conceptIds` is the claim — a human asserting this game exercises this
 * concept.
 *
 * They were chosen by reading each game's SOURCE, not its README, and each one
 * below is backed by mechanics that actually ship. The counts in the comments
 * are occurrences in the game's own `.js` files as of 2026-12-23.
 *
 * ── The rule that keeps this honest ───────────────────────────────────────
 *
 * A declared id that does not exist in any ontology is silent: the lookup
 * returns null, the UI renders one fewer row, and nobody notices the claim was
 * a typo. `tests/games-logic.mjs` therefore asserts every id resolves AND is
 * `checked` fidelity. Treat a failure there as a wrong claim, not a broken
 * test — the fix is to correct the id or drop it, never to loosen the check.
 *
 * `checked` specifically, because a guided concept "steers the search and
 * filters nothing" and has no pattern; offerings.ts excludes guided concepts
 * from matching for that reason, and a link that cannot establish membership
 * should not claim it here either.
 *
 * ── Why the helpers take the ontology explicitly ──────────────────────────
 *
 * Same reason lib/concepts/registry.ts gives: a test wants to assert against a
 * small hand-built ontology, and a module-level default makes that impossible
 * to write. It also keeps this module importable from a client component —
 * importing the ontologies is what would drag ~60k lines into the browser
 * bundle, so `/play` uses the data and the landing pages (server components) do
 * the resolving.
 */

import type { Concept, ConceptOntology } from '@/lib/concepts/types'

export interface HostedGame {
  /** URL segment under /games, and the directory under public/games. */
  slug: string
  name: string
  /** One line, used wherever the game is listed. */
  tagline: string
  /**
   * What a player is actually doing with the concepts below.
   *
   * Separate from `tagline` because the tagline sells the game and this
   * justifies the concept links — if this sentence does not describe something
   * the game makes you do, the links underneath it are decoration.
   */
  exercises: string
  /** Concept ids in the atlas. Authored; see header. All must be `checked`. */
  conceptIds: string[]
}

/**
 * The landing page for a game. A real route with a description and a way back,
 * which the bundle's own `index.html` is not.
 */
export const gameHref = (slug: string) => `/games/${slug}`

/**
 * The bundle's entry point.
 *
 * ENDS IN `index.html` DELIBERATELY, and `tests/games-logic.mjs` asserts that it
 * does. The two environments disagree about the bare path in opposite
 * directions: Cloudflare Workers Assets canonicalises `/play` and
 * `/play/index.html` to `/play/` (307, then 200), while `next dev` serves
 * `public/` with no directory-index resolution at all and 404s everything
 * except the explicit file. Only this form works in both. Measured on the live
 * site and locally, 2026-12-23. The cost is one transparent redirect hop in
 * production, which is the cheaper half of that trade.
 */
export const playHref = (slug: string) => `/games/${slug}/play/index.html`

/**
 * Where a Play link goes: the page that brings the player's saves in from their
 * account and then opens the bundle in a frame. A link straight to `playHref`
 * still plays, but only with the saves this browser has.
 */
export const openHref = (slug: string) => `/games/${slug}/open`

export const HOSTED_GAMES: HostedGame[] = [
  {
    slug: 'sequencebreaker',
    name: 'Sequencebreaker',
    tagline:
      'Sequence-based card game that teaches patterns of integer sequences from the On-Line Encyclopedia of Integer Sequences. Think Slay the Spire meets Poker with a mathematical flavor.',
    exercises:
      'Every cast asks you to recognise which sequence a set of numbers belongs to, and every enemy has a rule stated in those terms. The Transform bar turns a hand into its differences or partial sums, so a cast is often a two-step claim: take the gaps, then name what the gaps are.',
    conceptIds: [
      // 87 occurrences of fibonacci/lucas/pell/padovan/catalan/bell — the
      // catalogue is mostly recurrences, and naming one from its terms is the
      // core verb of the game.
      'sequences',
      // The Differences and Partial sums transforms, 22 occurrences. An
      // arithmetic sequence is exactly the one whose differences are constant,
      // which is the first thing the transform teaches.
      'arithmetic-sequences',
      // Partial sums again, from the other side.
      'sigma-notation',
      // 81 occurrences of prime/sieve/composite/mersenne. Primes are a playable
      // suit and the Doctorate tier adds sieve sequences.
      'prime-factorisation',
      // 51 occurrences of factor/divisor/divisib/gcd. The Odds and Evens casts
      // and the perfect numbers are divisibility facts.
      'divisibility',
      // 118 occurrences of parity/modulo/odd/even/residue — the most frequent
      // topic in the game. Recamán jumps choose chimes modulo seven; parity
      // gates several enemy counters.
      'modular-arithmetic',
      // 53 occurrences of partition/binomial/choose/permut. Catalan, Bell and
      // the partition numbers are all in the catalogue.
      'counting-principles',
      // 24 occurrences of digit/base/thue. Thue–Morse is the parity of the
      // binary digit sum, which is a place-value fact before it is anything
      // else.
      'place-value',
      // 34 occurrences of power/exponent/mersenne/cube/smooth and 51 of
      // double/halve/root/ratio. The powers of two and three, the Mersenne
      // numbers, the cubes and the 5-smooth numbers are all catalogue entries,
      // and four of the twelve transform recipes — Squares, Cubes, Roots and
      // Neighbour ratios — are exponent facts rather than additive ones.
      //
      // Added after mapping the in-game Link Atlas onto this list, which is a
      // check worth repeating when the catalogue grows: of the 45 authored
      // sequence-to-sequence edges, 8 land here, more than on any other concept.
      // The list had eight ids and this was not one of them, so the single
      // best-evidenced topic in the game was the one it did not claim. Nothing
      // in tests/games-logic.mjs could have caught that — it asserts every id
      // resolves, never that a concept the game leans on is listed.
      'exponent-rules',
    ],
  },
  {
    slug: 'the-manifold',
    name: 'The Manifold',
    tagline:
      'N-dimensional chess meets Darkest Dungeon meets Euclid’s The Elements. Learn geometrical constructions.',
    exercises:
      'Techniques are constructions, and they resolve by computing on the board rather than by rolling. Choosing where to stand is choosing which side of a bisector you are on, which cells fall inside an annulus, and whether three points turn left or right.',
    conceptIds: [
      // 28 occurrences of bisector/perpendicular/plumb/equidistant. The
      // Bisector technique hits points equally distant from two allies, and the
      // Voronoi region (19 more) is bounded by exactly those bisectors — which
      // is why there is no separate Voronoi concept to cite.
      'points-lines-angles',
      // 39 occurrences of circle/compass/radius/annulus. Bellmouth deals damage
      // inside radius 2 and then in the annulus 2 < r ≤ 4.
      'circles',
      // 20 occurrences. Triangle and Triangulate are openings.
      'triangle-basics',
      // 10 occurrences, and it is a named technique. The determinant's sign is
      // how the game distinguishes a lateral displacement from a charge.
      'determinant',
      // The vectors that determinant is taken of.
      'plane-vectors',
      // 42 occurrences of mirror/reflect/ricochet — the most frequent topic.
      // Mirror pairs are the recommended line against the Prior.
      'isometries-and-symmetry',
      // Rotation, which the same test pairs with the determinant.
      'plane-transformations',
      // Squared distances compared against 4 and 16 rather than square roots —
      // the game is explicit about this and it is Pythagoras either way.
      'pythagoras',
      // The board is a coordinate lattice and techniques are stated in
      // orthogonal steps.
      'cartesian-plane',
    ],
  },
  {
    slug: 'organum',
    name: 'Organum',
    tagline: 'Play thirteen mathematical instruments and write music by shaping waves, matrices and symmetries.',
    exercises:
      'Move two basis vectors to collapse the grid or reverse its orientation. Shear the grid while keeping its area fixed. Build a rosette from rotations and reflections, then score its sound in the piano roll.',
    conceptIds: ['determinant', 'plane-vectors', 'plane-transformations', 'isometries-and-symmetry'],
  },
]

/**
 * RPG mode, which is listed with the hosted games and is not one of them.
 *
 * It has no bundle under public/, so `playHref` would be a dead link, and it
 * needs a session because the journey is stored on the server. Kept out of
 * `HOSTED_GAMES` for both reasons. It claims no concepts either: it walks the
 * whole authored atlas, so a list would only repeat it.
 */
export const RPG_MODE = {
  name: 'RPG mode',
  tagline: 'Interactive text RPG with a narrator that hands you math problems along the way.',
  href: '/games/rpg',
  /** Its own page, because `href` is the game rather than a landing page. */
  aboutHref: '/games/rpg/about',
} as const

export function gameBySlug(slug: string): HostedGame | null {
  return HOSTED_GAMES.find(g => g.slug === slug) ?? null
}

/**
 * Which hosted games exercise a concept.
 *
 * The reverse direction, for a surface that starts from the atlas rather than
 * from the games. Exact id match only — no prerequisite walk. A game that
 * exercises `modular-arithmetic` does lean on `divisibility` underneath, but
 * saying so here would let one authored edge spray the game across half of
 * arithmetic, and the claim this registry makes is "the game makes you do
 * this", which does not survive a transitive step.
 */
export function gamesForConcept(conceptId: string): HostedGame[] {
  return HOSTED_GAMES.filter(g => g.conceptIds.includes(conceptId))
}

/** A concept a game exercises, resolved against the atlas. */
export interface GameConcept {
  id: string
  name: string
  /** Whether a problem can actually be served — gates the practice link. */
  practisable: boolean
}

/**
 * Resolve a game's authored concept ids against the ontologies.
 *
 * Takes the ontology list and the two predicates rather than importing them, so
 * this module stays free of a runtime dependency on lib/concepts and a test can
 * hand it a three-concept graph. Unresolvable ids are DROPPED rather than
 * rendered as a dead row — and the test is what stops that silence from hiding
 * a typo.
 */
export function resolveGameConcepts(
  game: HostedGame,
  ontologies: ConceptOntology[],
  isPractisable: (o: ConceptOntology, id: string) => boolean,
): GameConcept[] {
  const out: GameConcept[] = []
  for (const id of game.conceptIds) {
    for (const o of ontologies) {
      const c: Concept | undefined = o.concepts.find(x => x.id === id)
      if (!c) continue
      out.push({ id, name: c.name, practisable: isPractisable(o, id) })
      break
    }
  }
  return out
}
