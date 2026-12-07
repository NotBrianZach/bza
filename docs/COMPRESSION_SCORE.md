# The compression score

Spec, 2026-12-06. The one mechanic [TRIAD_IA.md](TRIAD_IA.md) supplies that
the site does not already have under another name.

Everything else in that document is a rename of something built. This is not,
and the reason it is worth building is narrower than "a new way to study": it
is the ruling method that makes an already-declared, already-requested, and
currently-unshippable task kind shippable.

## 1. The slot it fills already exists and is empty

`lib/concepts/registry.ts` declares five task kinds. Measured 2026-12-06 across
`lib/concepts/`:

| kind | `verifiable` | tasks shipped | objectives naming it |
|---|---|---|---|
| `evaluate` | true | 631 | many |
| `transform_to_form` | true | 53 | many |
| `counterexample` | true | 3 | few |
| **`state`** | **false** | **0** | **7** |
| `justify` | false | 0 | 88 |

`state` asks *"Say what this is, in your own words."* Seven objectives name it
in their `taskKinds`, so authors have been asking for it for months, and not
one task of that kind exists. The reason is in the registry and is honest:
`verifiable: false`. `isVerifiableKind('state')` returns false, so nothing can
rule it, so nothing ships, so the seven objectives name an observation that
cannot be made — which is exactly the failure `types.ts` warns about one level
down, a curriculum that "look[s] complete while being unreachable".

**The compression score is a ruling method for `state`.** Not by checking the
learner's words against a reference statement — that is the mechanism that
makes `verifiable: false` the right call today — but by *reconstruction*, which
is a different kind of checkable.

`justify` is deliberately **out of scope**, despite being the bigger hole at 88
objectives. A justification is an argument, and whether an argument follows is
not a compression question; grading it by reconstruction would reward a
statement of the conclusion. It needs its own method and should not be
smuggled in behind this one.

## 2. The measure, and the one thing it must never be

From TRIAD_IA.md §3: **compression is understanding only in the decompression
direction.** A hash compresses perfectly and understands nothing.

So the score is **claim survival under regeneration**:

```
  claims(original)           — authored, fixed, the objective's own content
  statement                  — what the learner wrote, within a budget
  claims(regenerated)        — what a reader of ONLY the statement can recover
  score = |recovered ∩ claims(original)| / |claims(original)|
```

Three things the score is explicitly **not**, each because it rewards the hash:

- **Not brevity.** Shorter is not better; the budget is a ceiling, not a target.
  Two statements inside budget are compared only on what survives.
- **Not similarity to a reference statement.** That measures paraphrase skill
  and is the reason `state` is `verifiable: false` in the first place. A correct
  statement in unfamiliar words must score full marks.
- **Not recall of the source's wording.** Quoting the original verbatim inside
  budget is a legitimate compression *if* the claims survive, and a bad one if
  it spends the whole budget on one clause. The measure handles both without a
  special case.

## 3. Shape

### 3a. The task

A `state` task needs one thing the other kinds do not: an authored claim set.

```ts
interface CompressionTask {
  kind: 'state'
  knowledgePointId: string
  /** What to compress. The concept, a knowledge point, or a chain of them. */
  subject: { kind: 'concept' | 'point' | 'chain'; id: string }
  /**
   * The claims a correct statement must make recoverable. AUTHORED, not
   * derived — this is the same decision `socratic` made, and for the same
   * reason: a claim set a model extracted is a claim set nobody is answerable
   * for, and the score would then measure agreement between two models.
   */
  claims: { id: string; text: string; load: 'core' | 'supporting' }[]
  /** Word ceiling. See §4 on why this is per-task and not global. */
  budget: number
}
```

`load` exists so a partial score can say something. Missing a `supporting`
claim is a thin statement; missing a `core` one is a wrong one, and the two
must not average into the same number.

### 3b. The ruling

Three stages, and the middle one is the whole mechanic:

1. **Budget check.** Over budget is not a wrong answer — it is an unsubmitted
   one. Refuse client-side, say the count, and never record an observation. A
   budget overrun recorded as `incorrect` would train the learner that saying
   more is a mistake, which is the opposite of the lesson.
2. **Regenerate.** Give a model the learner's statement and **nothing else** —
   not the original, not the claim list, not the concept name. Ask it to write
   down what it can now assert about the subject. The isolation is the
   experiment: a model that can see the original will recover the original's
   claims from the original.
3. **Match.** Give a second call the claim list and the regeneration, and ask
   per claim: *is this recoverable from this text?* One call per claim set, not
   per claim, and the answer is a per-claim verdict with the sentence it rests
   on. A claim matched with no supporting sentence is not matched.

Stage 3 is the one that can be wrong in a way that matters, so it reports its
evidence per claim and a disagreement goes to review rather than to a score.

### 3c. What gets written down

Nothing new. `recordObservation` and the existing `Observation`:

```ts
{ knowledgePointId, taskId, kind: 'state', verdict, assistance,
  answer: statement, elapsedMs?, at }
```

and the `Verdict` fields map cleanly:

- `ruling` — `correct` when every `core` claim survives; `incorrect` when a
  `core` claim does not; **`inconclusive`** when stage 3 cannot settle a core
  claim. That third case is first-class and is *never* scored against the
  learner, which `types.ts` states as the one rule "most likely to be quietly
  violated by a later convenience". A compression score is exactly the sort of
  convenience it means: a fuzzy measure under pressure to produce a number.
- `brokeAt` — the first core claim that did not survive, with the reason. This
  is the return leg that makes the mechanic teach rather than grade: *this part
  did not come back out, and here is what the reader got instead.*
- `conditions` — carried through unchanged. A statement correct only on a
  domain is correct only on that domain.
- `evidence` — both model calls' run ids, so a score can be re-examined against
  the ledger rather than believed.

### 3d. Where it lives

`/api/learn/state`, a sibling of `/api/learn/socratic` and `/api/learn/probe`,
and small for the same reason those are: the structure — which claims exist,
what the regenerator may see — belongs in a pure, tested
`lib/concepts/compression.ts`, and the route is the model-calling leg.

Ruled the way `/api/learn/verify` rules a submission, and for the reason that
route states about itself: it refuses the reply-guarantee that
`api/correlate/turn` offers, because "when the learner is wrong, the correct
response is *wrong, and here is the step that broke*". A compression score has
the same shape and must be able to come back low.

**Not `/api/learn/evaluate`**, which despite the name is exact computation
through the math worker and grades nothing.

Surfaced on `/learn`'s Review tab beside the queue, where an `inconclusive`
compression already belongs by the existing routing.

## 4. Decisions this spec makes, and why

**The claim set is authored, not extracted.** Covered in 3a. The cost is real —
it is a new authoring obligation per concept, on top of socratic questions —
and it is the same cost socratic coverage already pays. The alternative scores
model-vs-model agreement and calls it understanding.

**The budget is per task, not global.** "Compress to 50 words" is a different
exercise for a definition and for a five-step theorem. Per-task also means the
budget can be authored *tight* where tightness is the lesson and loose where it
is not.

**No partial credit in the ruling, partial detail in the report.** `ruling` is
one of four values because the scheduler reads it and strength policy is built
on it; the per-claim detail lives in `evidence` and `brokeAt`. Introducing a
0–1 score into `ruling` would make every existing consumer of a verdict
suddenly ambiguous.

**One statement, one observation.** No retries inside a submission. A second
attempt is a second observation, which is what the scheduler already expects.

## 5. The cheapest possible first version

Before any of the above, the mechanic is testable on **one concept**, by hand:

1. Author `claims` for a single existing knowledge point that already names
   `state` in its objectives — one of the seven.
2. Run stages 2 and 3 as a script against three statements written on purpose:
   one good, one that quotes the source and spends the budget badly, one that
   is fluent and empty.
3. If the score does not separate those three, nothing downstream matters.

That is a script and an afternoon, and it answers the only question that can
sink this: whether stage 3 can tell a recoverable claim from a plausible
sentence. §25c of CORRELATION_GAMES.md is the precedent for doing it this way —
a real call found in one line what no amount of reasoning over field names
would have.

## 6. Open

- **Does `state` stay `verifiable: false`?** The flag means *machine-rulable by
  equivalence*, which this is not, so flipping it would make
  `isVerifiableKind` lie to everything that reads it. Probably a second
  predicate — `isRulableKind` — rather than a changed flag, but that touches
  the scheduler and wants its own decision.
- **Who authors claim sets?** The same open question as backlog item 2, and the
  same answer is likely to apply.
- **Does the chain subject make sense for `/play`?** A correlation chain
  compresses too — "what was that game about" is exactly a compression, and
  `session.closing_reading` is already the engine's own answer to it. Scoring
  the player's against the engine's is tempting and is probably the wrong
  mechanic: in a game the engine's reading is one view, not the claim set.
