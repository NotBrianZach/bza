# The triad as information architecture

> compression is understanding · problem solving is search · intuition is
> pattern matching

Written 2026-12-06, from a question about how to simplify the game UI. The
answer turned out to depend on a prior question — *which of the controls on
the board is the primary one* — and that question is what this framing
answers.

This document is a **naming** exercise, not a redesign. It argues that the
three clauses above are already the three things aireadalong.com does, that
they were built separately and never given a common vocabulary, and that
supplying one is what makes the game UI tractable. It also records the one
place the metaphor is false, because a design built on the false half would
be wrong in a specific and predictable way.

## 1. Why a vocabulary is the bottleneck

`/play`'s board was 3,904 lines and 41 hooks in one function before the
2026-12-06 split. The composer asks for a medium, an offering, a framing and
sometimes a relation; around it sit six further affordances that each advance
the game (`Open it for me`, `Answer it again`, `Let it answer itself`, *or
have it answer in <medium>*, radio, voice) plus `GameSwitch`; the sidebar
carried six panels.

Every one of those was argued for in a comment, and the arguments are good.
That is the diagnosis rather than a mitigation: **the board is a faithful
rendering of the engine's ontology.** Eleven games, twelve media, seven
relations, forty-one personas, tuning shares, world keys, a branch graph and
claims — each registry acquired its own visible surface, because when the
only question asked of a new control is "is this true and reachable?", the
answer is yes and the surface grows.

What was never available was a reason to call one control *primary* and
another *secondary*. Progressive disclosure needs a ranking, and a ranking
needs a claim about what the player is here to do. Three verbs supply one.

## 2. The map

### 2a. Compression → the reader and `/learn`

The claim: **you understand something when you can regenerate it from less.**

Already built, under other names:

- `/books/[id]` — the reader, `BookReader.tsx` and `reader/textPipeline.ts`.
- `/learn`'s four tabs: Practice, Concepts, Tutor, Review. RPG mode was a fifth
  until it moved to `/games/rpg`.
- A subject's `covers` clauses, and the atlas ontologies in
  `lib/concepts/ontology-*.ts`.
- `/api/learn/socratic` — and the strongest existing instance of the claim: a
  socratic question that can be answered *without* the concept is a failed
  compression, and the engine treats it as one.

The measure exists too. Socratic coverage reached 1440/1440 across twenty
ontologies, which is a statement about whether every step has been compressed
into a question somebody can answer.

### 2b. Search → `/play`'s graph, and `/learn`'s prerequisites

The claim: **problem solving is search over a space of partial answers.**

`/play` is not *like* a search tree, it is one:

| search | `/play` |
|---|---|
| node | a turn (an offering plus its reading) |
| edge | a relation |
| expansion | taking a turn |
| the frontier | `continuations` — what already follows from the turn in focus |
| re-expanding a node | `Answer it again`, which keeps both answers |
| sibling states | `otherAnswers` — rival answers to the same move |
| backtracking | focusing an earlier turn; the composer then says *branching from turn N* |
| the search graph | `BranchMap`, built by `lib/connection/graph.ts` |

`/learn` searches a different graph: a prerequisite DAG with `needs` edges, a
readiness frontier, and `claimableChainFor` as a way of asserting a shortcut
through it.

### 2c. Pattern matching → claims, and the relation registry

The claim: **intuition is recognition, and recognition can be checked.**

The claims mechanic is an explicit pattern-match assertion: *turn 7 rhymes
with turn 3, and here is what runs through both.* The board's own copy calls
it "the one thing here you can be straightforwardly right about — and it is
ruled on squarely rather than generously". The seven relations in
`RELATION_LIST` are a taxonomy of match kinds — the registry holds eight and
`turns` is deliberately not offered — and `spentRelations` is a rule against
reusing one, which is a rule about *variety* of recognition rather than about
any single match.

`/learn`'s probes are the same move in the other subject: `/api/learn/probe`
asks about the relationship between two concepts, anchored at one end, which
is a rhyme claim with a prerequisite edge instead of a chain.

## 3. Where the metaphor is false

**Compression is understanding only in the decompression direction.** A hash
compresses perfectly and understands nothing; so does a zip file. What
distinguishes understanding is that the *expansion* is semantic — that what
comes back out is the thing, not the bits.

This is not a quibble, because it decides the design of anything built on the
first clause. A compression mechanic that scores *brevity* rewards the hash.
The only honest score is **what survives regeneration**: expand the learner's
compression back out and measure which of the original's claims are still
recoverable from it.

Two further caveats, recorded so a later pass does not take the triad as more
than it is:

- **Search is the right model only where the space is enumerable.** `/play`'s
  is, because an offering is drawn from a catalogue. "What should I read next"
  is not search in the same sense, and `/suggest` should not be bent into the
  vocabulary to make the triad come out even.
- **Pattern matching as a name for intuition is a description, not an
  endorsement.** A match can be a coincidence of filing, which is exactly what
  Tag's constraint already refuses: "A shared release year or accession decade
  is not a connection; it is a coincidence of filing." The relation registry
  is load-bearing here — it is what makes a match checkable rather than merely
  assertable.

## 4. What this decides

### 4a. For the board, a primary verb

`/play`'s verb is **Match**. That ranks the controls:

- Up: the relation chips, the claims mechanic, the reading.
- Down: the tuning panel, the world, what is established, who interprets.
  These are how the engine is *configured* and what it has *recorded* —
  genuinely useful, and not what the player came to do.

**Taken, in `92A1FB5BA2D4D4E6`.** The sidebar is now the tuning and the branch
map plus one disclosure holding the other four, with the counts on the outside
so the collapsed state still reports what changed. §26f of
`docs/CONNECTION_GAMES.md` has the mechanics.

It was deliberately *not* taken in the split commit that made it possible, and
the sequencing is the point: the extraction is a fact about the code and this
ranking is an argument, and bundling them would have made the argument look
like a consequence of the refactor rather than a claim anyone can disagree
with. That the collapse then took one disclosure and no new props is the
evidence the ranking was the only thing missing.

### 4b. For the top level, three doors instead of four products

Today the nav is product names: the library on `/`, `/learn`, `/play`,
`/suggest`, with the reader itself at `/books/[id]` and reachable only
through one of them. Each
is a correct label and none of them says what you would be doing. The triad
gives three doors every existing surface files under — compress, search, match
— and the routes stay exactly where they are; a URL is not a label, which
`/learn`'s own `world` param already records as a rule.

This is the part that needs a human decision, because it is a marketing claim
as much as a navigational one.

### 4c. For the composer, a reason the framing field could go

The 2026-12-06 change that made `framing` optional where a provider supplies
a default was argued from the server contract. The triad gives the same answer
from the other end: *which part is in play* is a **compression** question, and
asking it before the player has seen a single reading asks them to compress
something they have not yet decompressed. It belongs after the reading, as a
correction, which is where the placeholder now points.

## 5. The one new thing it supplies

Everything above is a renaming. The triad supplies exactly one mechanic the
site does not have: **a compression score.**

Shape, per §3:

1. The learner compresses a chapter, a concept, or a chain to N words.
2. The model is given *only* that compression and asked to reconstruct the
   claims of the original.
3. The score is the fraction of the original's claims recoverable — not the
   length, not a similarity metric against a reference summary.

Where it would live: `/learn`'s Review tab, beside the queue, and ruled the
way `/api/learn/verify` rules a practice submission. That route is the right
model for two reasons it states itself — it writes an observation rather than
a grade, and it explicitly refuses the reply-guarantee that
`api/connection/turn` offers, because "when the learner is wrong, the correct
response is *wrong, and here is the step that broke*". A compression score has
the same shape: it must be able to come back low.

What it must **not** reuse: `/api/learn/evaluate`, which despite the name is
exact computation through the math worker and grades nothing.

**The slot is already there and empty, which is a stronger argument than
anything above.** Speccing this out turned up a measurement that changes what
the mechanic *is*: `registry.ts` declares a `state` kind — *"Say what this is,
in your own words"* — with `verifiable: false`, **seven objectives across five
ontology files name it, and zero tasks of that kind ship.** It cannot ship
because nothing can rule it. So the compression score is not a new feature
bolted onto `/learn`; it is the ruling method that makes an already-declared,
already-requested kind shippable, and it closes seven objectives that currently
name an observation nobody can make.

(`justify` is the same shape and much bigger — 88 objectives, 0 tasks — and is
deliberately out of scope. A justification is an argument, and grading an
argument by reconstruction would reward restating the conclusion.)

The full spec, including the three-stage ruling, the anti-gaming rules and the
afternoon-sized first version that can sink it, is in
[COMPRESSION_SCORE.md](COMPRESSION_SCORE.md).

## 6. Open

- **Does the triad survive `/suggest`?** §3 says it should not be forced.
  Either `/suggest` is a fourth thing, or "what to read next" is search over a
  space nobody can enumerate and the honest answer is that the triad covers
  three of four surfaces.
- **Is `Match` really `/play`'s primary verb, or is it `Search`?** The board
  has both: the claims mechanic is matching, the branch graph is searching.
  The argument above picks Match because a claim is the only move you can be
  *right* about, which is what the game is for. A game where the branch graph
  were primary would be a different game, and a good one.
- **Who ranks the three at the top level?** A nav that leads with Compress is
  a study tool; one that leads with Match is a game. The build currently
  implies the first and the front page implies the second.
