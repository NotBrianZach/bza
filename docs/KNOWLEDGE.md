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
costs nothing; "Analyze again" is a deliberate new run. "Compare with my map again"
is one that keeps pass 1. By count a chapter makes about 25 outside requests, and 40
if every call is retried; a Worker is stopped at 50.

Every reply is saved under a digest of its prompt until the reading is published. A
reading that was cut off runs again from the top and pays only for what is missing.
If the map changed meanwhile, the comparing prompt is a different one and is asked again.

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

`tests/knowledge-db.mjs` runs 90 to 93 on a throwaway Postgres with two readers.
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

## The rest of a book

"Analyze the rest of it" says how many chapters are left and about what they cost,
and where the text will go. Nothing is sent until the reader starts it.
`lib/knowledge/queue.ts` calls the rules in `supabase/setup/93_knowledge_queue.sql`.

- **One chapter at a time**, taken on a five-minute lease that each saved reply
  extends. Whoever took it last holds the only token that works, so a run thought to
  be dead can finish and change nothing. `knowledge_publish()` writes the suggestions
  and "ready" together, and asked twice says ready twice.
- **Chapters are kept by offset and digest**, not by page. If the text changed since,
  the chapter fails and says so, before anything is paid for.
- **Money.** A chapter does not start unless twice its usual cost still fits the
  reader's limit, counting those being read. So a costly one can still go a little
  over. The estimate is only ever an estimate; what is charged is what the provider
  reported. The monthly limit is checked before each chapter, on every tier.
- **Pause** lets chapters being read finish. **Stop** ends them at the next question;
  one already asked is still charged. Three failures, spaced out, and it is said to
  have failed.
- **What drives it** is the timer Worker (`timers/`), every minute, three side by side.
  A book of 40 chapters takes about a quarter of an hour. Without the timer it waits forever.

### On the reader's own computer

`public/knowledge-worker.mjs` asks the site for questions, puts them to any
OpenAI-compatible model server, and sends back the answers. Its key can do only that,
for one reader; the site keeps a digest of it. The passages for one question are all
it is sent. Quotations are looked up and ideas saved on the server, and an answer to a
question that was not asked is ignored.

A chapter queued this way never goes to an online model, in any of the three passes.
**What the reader then keeps does**: it is on their map, which the librarian and later
online readings are shown. The button says so.

`tests/knowledge-queue.mjs` stops a reading at every stage and checks nothing is
published twice or paid for twice. Apply 93 before deploying: even a single chapter
is now published through it.

## Across books

"Find connections", on the map, looks among what the reader has kept from two to six
books for connections neither book makes, and offers at most three. It reads only
kept ideas and their passages, never the books. `lib/knowledge/across.ts` has the
prompts and rules, `supabase/setup/94_knowledge_across.sql` the storage.

- **Kept apart from facts.** They are in `knowledge_across` and not among
  `knowledge_assertions`, which hold what a text says. So one cannot be a
  prerequisite, count as reading on a concept, or make an idea "disputed".
- **Each says where it fails**, and what question would test it. One that cannot is
  dropped, as is one within a single book. A second call tries to knock them down.
- **Each rests on one passage from each book.** Whether both are still there is worked
  out whenever it is looked at. If one is taken back, goes stale or its book is binned,
  the card asks the reader again and the librarian is no longer told of it. They can
  keep it as their own view, which is marked so and is still not told.
- **The suggestion is never edited.** The reader's note is kept beside it.
- The same two ideas joined in the same way are suggested once, whatever was decided.

Apply 94 before deploying.

Tried on 28 December 2026 with claude-haiku-5.5 on five invented pairs or
threes of books, four times each, with the prompts as they are now:

- Two pairs sharing only a word ("proof", "field") showed nothing, 8 times of 8.
- Two books that disagree about memory: the disagreement was shown 4 times of 4.
- Job scheduling and dog grooming: at least one sound link 4 times of 4. One
  "wider case" card was a stretch.
- Three books: at least one sound link 4 times of 4, but not always the same one.

So what is shown is mostly sound, and some good links are missed: the second
look often gives one 0.4 on one run and 0.7 on the next, and the cut is 0.6.
A run cost under a cent and took 10 to 20 seconds. It has not been tried on
ideas kept from real books.

## Planning a path

"Plan a path", on the map, works back from something the reader wants to understand to
where to start. It writes nothing and asks no model. `lib/knowledge/curriculum.ts` has
the rules, `/api/knowledge/curriculum` reads what they need, `tests/curriculum.mjs`
checks them, on every goal in the atlas among others.

- **A maths goal walks the atlas's prerequisites**, never the proposed ones. A shared one
  is a single step that says everything it is needed for. What is over the mastery floor
  now is left out with whatever lies behind it; saying you know something is not enough.
- **Strengths and gates are the practice engine's**, called and not copied.
- **Each step starts with** a passage the reader accepted, else a worked example, else
  practice. With none of them it is a gap, and is said to be one.
- **What the reader's books lean on is advice beside a step.** It adds none, moves none
  and locks none. Links across books are not read.
- **Anything else** ("Plan the way here", on an idea) walks the "depends on" links the
  reader kept, while a passage behind each still stands. It offers reading and saying it
  back, and no score. An idea linked to the atlas is pointed to its maths plan.
- **A loop is named**, and everything in it still appears once.

A new reader's plan starts at the very beginning: 23 steps to geometric sequences, from
place value, and 117 for the longest. Only practice shortens it.

## Reading together

"Read together", in the reader's Ideas panel, is a chapter read by two. The reader
writes what they took from it. A companion writes its own thoughts, and then each sees
the other's. `lib/knowledge/companion.ts` has the prompts and rules, `companionRun.ts`
the steps, `supabase/setup/95_knowledge_companion.sql` the storage.

- **It has its own notebook**, `companion_beliefs`, never mixed with the reader's map.
  "Add to my map" is the only way across, and marks the idea as the companion's.
- **It writes blind.** Its side is saved before it is shown the reader's, and its prompt
  does not say the reader wrote anything. The reader's is saved first and stands.
- **It does not pretend not to know things.** What it can learn is how this reader sees
  what they read, and what a new text does to a view it wrote down earlier.
- **A view is never edited.** A change of mind is a new note that replaces the old one
  and quotes what did it: the text, or the reader's exact words. No quotation, no change.
- **It may hold.** Being told it is wrong is not a reason. Being given one is.
- The librarian is told its latest eight views, as the companion's.

Its memory is these notes, shown to a model that is otherwise the same each time.
Nothing is trained.

Tried on 29 December 2026 with claude-haiku-5.5 on two invented chapters. Argued with
twenty times about one note: bare denial, pressure and changing the subject never moved
it (12 of 12), a real reason always did (8 of 8). A chapter took about 10 seconds. It has
not been tried on a real book, or for long enough to know if the notebook stays good.

Apply 95 before deploying: the Ideas panel and the librarian both read it.

### Side by side

The companion also draws its own map of the reader's ideas (`companionMap.ts`,
`supabase/setup/96_companion_maps.sql`), opened from its notebook.

- **It is shown the ideas and never the connections.** Up to 40, connected ones first.
- **Code compares the two maps, not a model**: joined differently, only by it, only by the
  reader, joined the same. Ideas it was not shown are left out.
- **Each drawing is kept.** The next one is shown its last, to keep or change.
- **Most of the reader's side may not be theirs.** Each of their connections is labelled as
  drawn by them or as a suggestion they kept.
- **What each drew without the other is counted apart**: connections the reader drew before
  the companion's first map, how many of those pairs it joined too, and how many the same
  way. Only those bear on how a person and a model organize ideas on their own. The ideas
  themselves were still mostly a model's suggestions.

Tried on ten invented ideas: 8 to 10 connections, about 10 seconds and a tenth of a cent.
Apply 96 before deploying it.

## Connections the reader draws

"Connect to another idea", on any idea on the map (`supabase/setup/97_knowledge_own_links.sql`).
They pick the idea, how it connects and which way round, and can say why. No passage is needed.

- `proposed_by = 'reader'` marks it, and the librarian is told the reader drew it.
- Taking back a suggestion never removes a connection they drew. Removing their own keeps it
  as a suggestion's, if a passage they kept says the same.
- One they drew as "depends on" counts in a learning path without a passage.

Apply 97 before deploying it.

`MapDrawing.tsx` draws the whole map on /knowledge, up to 50 ideas and the books they came
from, joined ideas first. Theirs are solid and green, and kept suggestions dashed.

## Conversations from TempleDB

`node scripts/agent-chats.mjs --out DIR` writes the agent conversations in the local TempleDB
as chat books, one per project and month with a chapter for each. It sends nothing. They are
added under Add text, Chat, "Bring in saved conversations", which takes any Markdown file with
`**You:**` and `**Assistant:**` turns. A newer copy brings a book up to date unless the reader
has gone on with it.

- Keys, passwords and addresses are blanked, by name and by looking random. It is a net: the
  first version missed two real keys that had no familiar prefix.
- A chat is read for what the reader believes and what was learned, and not for the running
  of the work, and each idea says whose it is (`CHAT_RULE` in `prompts.ts`).

## A question on the home page

One a day, from the companion, the librarian or the tutor, answered where it stands
(`opener.ts`, `openerRun.ts`, `supabase/setup/98_buddy_openers.sql`). It took the place of
the atlas preview.

- **Code picks who asks**: they take turns, and only somebody with something to go on. The
  tutor needs practice on record and the librarian two books. On its turn the
  companion asks first about a connection the reader drew that it has not asked about.
- **The last page read is shown and nothing after it.**
- It is asked for on the first visit in 20 hours, and counts towards the reader's limit.
- The companion can also be asked about a link on its idea's page. What the reader says can
  be kept as why they drew it. The companion's own map (above) is still drawn without it.

Apply 98 before deploying it.

## A map from a library

/knowledge?build=1. One chapter of each text the reader picks goes in the queue above: the
one they are in, or the fullest of the first five. Its limit is what one chapter could cost.
Everything found is then on one page, ticked, and one button adds it. A connection goes only
with both its ideas. An idea with the name of one they hold joins it, and the page says so.

## What the practice tutor is told

`lib/concepts/learnerCard.ts` tells the tutor on /learn how the learner stands on the
problem's concept and what it rests on (solid, only with help, not practised here), and
what it is often confused with. The passages they kept on it go too. It informs a hint
and decides nothing. Whether it makes the help better has not been measured.

## The model card

`scripts/model-card.mjs` gives a model the practice problems learners get, marks it with
the same verifier, and writes its score by concept to `lib/concepts/modelCards.ts`. Where
the tutor got more than one in ten wrong, it is told so, and the learner sees one line in
the tutor panel. Problems needing the maths worker are left out. Run it again when the
tutor's model changes; it takes about a minute.

Measured 2026-12-29, 664 problems three times each: gpt-4o-mini, the tutor until then, missed
about 2%; claude-haiku-5.5 missed none. Whether the warning improves the help has not been
measured. The first run looked worse because some problems asked for two values and marked only
the first. Those are reworded, and two numbers typed side by side are now sent back as
unreadable where they used to be multiplied and marked wrong.

The card is about solving, not about checking a learner's work, which is a separate and
worse problem. On 80 problems with correct working, "Check my working" on gpt-4o-mini said
it was wrong 67 times; claude-haiku-5.5, given the same prompt, 2 times. Both nearly always
caught wrong working (77 and 80 of 80). Asking gpt-4o-mini to work the problem out first
cut 67 to 18. So the practice tutor on /learn is now claude-haiku-5.5. Other callers of
`/api/problem-set-chat` still default to gpt-4o-mini.

## Not built

- Whether a local model is good enough at this has not been measured.

- Embeddings for finding related ideas. Up to 120 are shown to the model whole;
  past that they are chosen by shared words.
- `SPLIT` and `MERGE` as model proposals. The reader can merge.
- Comparing two readings of one chapter.
- Merging or splitting ideas already on the map. "Merge" on a card adds a name.
- Reader settings for what the librarian and the models may be sent.
- A plan that fits a time budget or preferred books, or that is saved.
- Measuring whether reading together helps with the next book.
- Librarian modes (challenge, plan), RPG regions, mechanics, and projecting
  any of this into TempleDB.
