# A map built from what you read

"Analyze this chapter" in the reader finds a chapter's ideas, places them among
what the reader has already kept, and proposes them. The reader decides. What
they keep is their map, and the librarian reads it.

## Three layers

| layer | where | who writes it |
|---|---|---|
| canonical | the maths atlas, `lib/concepts` | people, in review. Nothing here writes to it. |
| candidate | `knowledge_proposals` | a model |
| personal | `knowledge_entities`, `knowledge_assertions` | `knowledge_accept()`, called as the reader |

The schema and its rules are in `supabase/setup/90_knowledge.sql`. Personal
knowledge lives in Supabase and never in TempleDB.

Four things stay apart: how sure the model was (`proposals.confidence`), whether
the reader kept it (`proposals.status`), whether they believe it
(`entities.stance`), and whether they can do it (`concept_point_strength`, which
nothing here touches). Keeping "the book claims X" says nothing about X.

## A reading

`lib/knowledge/ingest.ts`, three separate calls:

1. **Extract**, told nothing about the reader's map, so it cannot be led by it.
2. **Reconcile** with the map, the atlas, and what was turned down before.
3. **Criticise**: does the passage say this, or does the model know it already?

Every idea must quote the text. The quotation is looked up in the book, and what
is stored is the book's own words there. No match, no idea.

One reading is keyed on the text, the model and `PROMPT_VERSION`. Asking twice
costs nothing; "Analyze again" is a deliberate new run. Pass 1 is saved, so a
reading that is cut off resumes. A chapter took 24 outside requests when measured;
a Worker is stopped at 50.

## Measured, 2026-12-27

Per 18,000 characters, on Theaetetus, Bayes' theorem and The War of the Worlds:

| model | time | cost | |
|---|---|---|---|
| claude-haiku-5.5 | 33–40s | $0.007 | used |
| claude-haiku-4.5 | 23–35s | $0.04 | called a claim about perception "the same as" Relativism |
| claude-sonnet-5.6 | 37–41s | $0.11 | somewhat better, sixteen times the price |
| deepseek flash (the usual pin) | 75–99s | $0.009 | ran out of room in 1 call in 4 or 5 |

`KNOWLEDGE_MODEL` overrides it. Two prompt lessons: the critic has to be shown
what a kept idea means or it marks down every tie to one, and has to be told
that recognising a kept idea is not repetition.

## From a page to a game and back

A kept passage that teaches an atlas concept is offered under the games that use
it, on the concept, on a blocked RPG road, and to the librarian. The chapter
offers the games. `lib/knowledge/connections.ts` joins the game registry to the
`knowledge_readings` view (`supabase/setup/91_knowledge_readings.sql`).

- An idea pointing at a concept is not enough. The reader must have accepted a
  proposal naming that concept, or been shown it on an idea they already held
  (`knowledge_anchor_reviews`). Otherwise one new link would speak for every
  older book that mentions the idea.
- `explains`, `introduces`, `demonstrates` and `proves` teach. `applies`,
  `exercises` and `assesses` are further work. Nothing else counts.
- The passage is found again by its hash when it is opened. If it moved and there
  is one place it could be, it is followed. Otherwise it is marked stale and no
  longer offered. A changed text is only noticed when someone opens it.
- Reading, keeping and playing never change strength.

`tests/knowledge-db.mjs` runs 90 to 92 on a throwaway Postgres with two readers.
Apply 91 before deploying code that uses it.

## The map itself

`/knowledge` lists every kept idea, with search and filters, and shows one idea with
its neighbours and the passages behind each connection. Suggestions still waiting
are listed apart. `supabase/setup/92_knowledge_map.sql` holds what it needs.

- **One title, two ideas.** When a new idea's title is taken, the card shows both
  and the reader says whether they are one. Ideas linked to different atlas
  concepts are always kept apart. The second gets the title key `title #<id>`.
- **An older passage.** When a link is made after a passage was kept, the idea's
  page asks whether that passage counts.
- **Remembering a no.** A rejected suggestion is kept out by its `fingerprint`:
  the passage, the operation, the relation and the names. The same idea found in
  other words may be suggested again. Restoring lifts it.
- **Old ideas.** `knowledge_candidates()` ranks the whole map before cutting it to
  120, for a reading, and to 40 for the librarian.

Apply 92 before deploying: reading a chapter calls `knowledge_candidates()`. It
replaces `knowledge_accept` from 90, so run it again after ever re-running 90.

## Not built

- Embeddings for finding related ideas. Up to 120 are shown to the model whole;
  past that they are chosen by shared words.
- `SPLIT` and `MERGE` as model proposals. The reader can merge.
- Comparing two readings, and reading a whole book.
- Merging or splitting ideas already on the map. "Merge" on a card adds a name.
- Reader settings for what the librarian and the models may be sent.
- Curriculum, RPG regions, synthesis across subjects, mechanics, and projecting
  any of this into TempleDB.
