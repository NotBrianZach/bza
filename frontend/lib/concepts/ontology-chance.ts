/**
 * Chance and events — the seventeenth subject, and EIGHT concepts.
 *
 * `sample-spaces` was a node of `probability` and was the whole of this subject
 * until the forty-sixth promotion added `counting-probability` above it, the
 * forty-seventh added `conditional-probability` above that, the forty-eighth
 * added `bayes-theorem` above that, the forty-ninth added `random-variables`
 * off the third of them rather than off the fourth, the fiftieth added
 * `expectation` above the fifth, the fifty-first added
 * `variance-and-covariance` above the sixth, and the fifty-second added
 * `discrete-distributions` above the seventh. The sections about the first
 * run to the `EDGES` note; the second concept's argument begins at `── THE SECOND
 * CONCEPT`, the third at `── THE THIRD CONCEPT`, the fourth at `── THE FOURTH
 * CONCEPT`, the fifth at `── THE FIFTH CONCEPT`, the sixth at `── THE SIXTH
 * CONCEPT`, the seventh at `── THE SEVENTH CONCEPT`, and the EIGHTH concept's
 * argument together with this file's live measurement of the ready field begins
 * at `── THE EIGHTH CONCEPT`.
 *
 * READ THE LAST OF THOSE EIGHT FOR THE FIELD, NEVER AN EARLIER ONE. Eight
 * sections with near-identical titles now sit in this header in promotion order,
 * and a later one can CONTRADICT an earlier one — the third section recommends
 * two candidates, the fourth has spent one of them, the fifth has spent the last
 * one and reports a field of ONE, the sixth has spent that one and reports a
 * field of one again, the seventh has spent THAT, and the eighth has spent the
 * last one there was and reports a field of ZERO. Counting is the only way to
 * pick the live one; `templedb vcs log bza` names the promotion that wrote it.
 *
 * All eight were nodes of `probability`, and each had to be DELETED from that
 * array on the way in. `atlasProblems` rejects a map node whose id collides with
 * an authored concept — the composed list would hold two entries for the id and
 * the shadowing copy has no knowledge points, so a fully authored concept would
 * read as unteachable — so promoting is a MOVE out of that array rather than a
 * fill-in.
 *
 * THIS SUBJECT TOOK FOUR CONSECUTIVE NODES OFF ONE CHAIN AND THE FIFTH IS THE
 * FIRST THAT IS NOT ON IT. That was the cheapest shape the promotion run has
 * found, and the fourth section records where it stopped paying: the
 * forty-seventh is where the chain-WALK stopped, because the node it took was a
 * branch point and handed the area three roots instead of one, and the
 * forty-eighth strands nothing and unlocked nothing at all. The forty-ninth
 * comes off `conditional-probability` SIDEWAYS — it is the fourth concept's
 * sibling and not its successor — which is why it strands an edge where the two
 * before it stranded none, and why its material leans on the FIRST concept
 * rather than on the one it was gated behind.
 *
 * ── THE EIGHTH CONCEPT, AND THE FIELD IT LEAVES EMPTY ─────────────────────
 *
 * `discrete-distributions` was the single unrefused ready node on the map for the
 * FOURTH promotion running, so the choice was forced again — and this time
 * spending it empties the field. What the fifty-second had to settle was neither
 * rulability nor a boundary but whether its own HOST would let it in, because the
 * refusal standing against it was in this subject's `covers`.
 *
 * THE REFUSAL WAS DISCHARGED RATHER THAN OVERTURNED, WHICH IS THE DISTINCTION THE
 * SEVENTH'S HAND-OFF DREW IN ADVANCE. That section put the question sharply:
 * either author the parameters, in which case the refusal is discharged and this
 * subject is the host, or file the concept into a new subject and leave the
 * `covers` true. The sentence said the named distributions are "FAMILIES INDEXED
 * BY THEIR PARAMETERS, and that indexing rather than the mechanism is what is
 * missing", and that nothing above "tosses the coin four times or weights it, so
 * every number here belongs to one member of the family and the family itself has
 * no variable to be indexed by". The parameters are now authored: p moves across
 * three weights in the first idea, n and p move together in the second, and the
 * third asks the same twelve-member question twice with one sentence changed. So
 * the sentence that blocked this filing has been made false BY THE FILING, which
 * is what discharging a refusal looks like, and the `covers` is rewritten rather
 * than contradicted.
 *
 * AND THE SHAPE-vs-MOVE TEST DECIDED IT, as that section said it would. A family
 * indexed by n and p is a MOVE — vary the count, vary the bias, read the same
 * formula off a different table — and a single table is a SHAPE. The three
 * independent indicators of the seventh concept were one instance of the move
 * with both parameters frozen, and the test says an instance is not the move. What
 * makes the move real here rather than asserted is that it produces claims a
 * single table cannot state: p(1 − p) ≤ 1/4 with equality only at a half is a
 * sentence about every weight at once, and the completed square proves it.
 *
 * THREE FILES HAD ALREADY SPECIFIED THIS CONCEPT BY NAME, which is what grepping
 * the candidate's SUBJECT-MATTER WORDS rather than its id buys, for the second
 * promotion running. `counting-probability`'s boundary note says
 * C(5,1)·C(7,2)/C(12,3) "IS a hypergeometric probability" and that the name is
 * absent because "a distribution is a FUNCTION of k and the material asks for one
 * number at a time"; `random-variables` repeats it; and `variance-and-covariance`
 * says the three-toss table is "the binomial with three trials and a fair coin"
 * with the name "absent deliberately". Three recorded debts, one concept, and all
 * three paid: the hypergeometric is named in the third point, the binomial table
 * is rebuilt from the formula in the second and shown to reproduce 1/8, 3/8, 3/8,
 * 1/8 at (3, 1/2), and both are functions of k rather than single numbers.
 *
 * ── WHAT THIS PROMOTION COST AND YIELDED ──────────────────────────────────
 *
 * AFTER: 213 map nodes, 97 authored, 19 areas, 17 subjects, ELEVEN ready, 0
 * floor-blocked. Coverage 96 → 97 material, 96/96 → 97/97 practisable, 1010/1090
 * → 1029/1109 questions, 272 → 275 chains, `chainsWithNoRuling` UNCHANGED at 1.
 * Nineteen subgoals and nineteen authored interrogatives, so numerator and
 * denominator both moved by nineteen.
 *
 * IT STRANDED ONE EDGE AND `PROBABILITY.links` GOES TO SIX. The node declared TWO
 * `needs` — `variance-and-covariance`, which the run before had just authored
 * here, and `binomial-theorem`, which is a concept of `rational-expressions` and
 * not of `functions-and-inverses` as the name suggests. That is the fiftieth's
 * rule confirmed a THIRD time and from the other side: three consecutive
 * promotions up one line have cost 1, 0 and 1, from `needs` counts of two, one
 * and two, and the orderliness of the promotions has explained none of it.
 *
 * TEN TASKS AND NOT NINE, BREAKING THREE-PER-POINT A SECOND TIME AND FOR A NEW
 * REASON. The seventh took a fourth task because its point made three claims the
 * map node promised by name. Here the second point makes four — the entry is a
 * count times a price, both parameters move, the table totals 1 by the binomial
 * theorem, and the agreement two concepts down was the fair coin — and the one
 * that a tidy ratio would have dropped is the TOTAL. That is the only place
 * `binomial-theorem` does graded work, and it is this promotion's one stranded
 * prerequisite, so dropping the task would have left a `links` entry gating
 * nothing a learner is ever asked to do. The seventh's credit-edge rationale is
 * where that test comes from, and this is the first time it has decided a task
 * count. Per-point counts 3, 4, 3.
 *
 * ZERO DEPENDENTS, SO THE READY FIELD FELL FOR THE FIRST TIME IN FIVE PROMOTIONS.
 * Twelve held three times running — by a split, then forced, then a split again —
 * and three groups in tests/atlas.mjs said in turn that the figure was saying
 * nothing. This one spent the last member and made none, because nothing on the
 * map names this node: `joint-distributions` reaches it only through
 * `continuous-distributions` and `central-limit-theorem` only through
 * `law-of-large-numbers`, so neither declares the edge. Twelve becomes ELEVEN.
 * That is the upper-bound rule at its floor for the second time here, and the
 * difference from the forty-eighth is what the fall MEANS rather than its size.
 *
 * AND THE ROOT SET SHRANK TO THREE, which is the other half of the same fact. The
 * forty-eighth's rule — the set changes size by (in-area dependents) minus one —
 * gives −1. Across the forty-eighth to the fifty-second the size reads 3, 2, 3,
 * 4, 3 from dependent counts of 0, 2, 1, 2, 0: five readings, every one the rule
 * working, three of the five sizes repeating, and a `length` check wrong in both
 * directions twice over.
 *
 * NO ANCHOR SLOT EMPTIED, FOR THE FIRST TIME SINCE THE FORTY-FOURTH, AND THAT IS
 * THE SEVENTH'S DECISION COMING GOOD. It chose `law-of-large-numbers` as Rubneb's
 * refill over `discrete-distributions` — the obvious candidate, and ready —
 * precisely because taking the ready one would have emptied the slot again at the
 * next promotion. It would have: this is that promotion. So the practice four
 * armature notes argued for is now measured rather than asserted, and the slot is
 * safe for a second run by a stronger fact than before — NO node of `probability`
 * is ready at all.
 *
 * NOTHING STRANDED IN SILENCE. The node declared no `confusedWith`, no
 * `exercises` and no `encompasses`, read off the node before deletion, and the
 * seventh's own hand-off had recorded all three as absent in advance — the second
 * time a predecessor has answered this question for its successor and been right.
 * Read off the node anyway, because a note is evidence about what somebody looked
 * at and the node is the thing that decides.
 *
 * AND IT TIGHTENED NO GATE, WHICH NO PROMOTION OUT OF THAT AREA HAS MANAGED.
 * Authoring a node normally pulls `gatingPrerequisitesOf` forward on to it for
 * every dependent; with no dependents there is nothing whose gate can move. The
 * seven before each tightened one, two or three.
 *
 * ── THE MATERIAL, AND THE ONE MECHANISM REFUSED ───────────────────────────
 *
 * THE MAP NODE'S `is` PROMISED FOUR MECHANISMS AND THREE ARE WRITTEN, which is
 * the one place this promotion ships less than the map advertised and is said
 * plainly rather than smoothed over. "Bernoulli, binomial, geometric and Poisson
 * — each is a mechanism, and naming the mechanism is how you choose one." The
 * first three are the three knowledge points. The POISSON is named in the
 * `covers` and declined, with two checkable reasons rather than one preference:
 * its entries are e^(−lambda)·lambda^k/k!, and e^(−lambda) is irrational at every
 * positive lambda — the same ground on which this subject already declines the
 * standard deviation and the correlation, and the ground every task here stands
 * on, since all ten are settled by exact rational arithmetic with no worker. And
 * it reaches probability only as the LIMIT of binomials as n grows at fixed np,
 * which is `sequence-convergence`: a node of `sequences-and-series` nothing has
 * touched, and the one `law-of-large-numbers` also waits on. So the shortfall is
 * a boundary with a price on it and not a backlog.
 *
 * THE GEOMETRIC'S MEAN IS DECLINED ON THE SAME GROUND AND IT IS WORTH ONE LINE,
 * because the line that separates what is here from what is not runs THROUGH one
 * of the three mechanisms rather than between them. Its TAIL is here —
 * P(X > k) = (1 − p)^k, a complement, one product — and its MEAN of 1/p is not,
 * because that is a sum of infinitely many terms and needs a geometric SERIES
 * where nothing above totals more than four. A complement settles an endless
 * table and an expectation does not, and that difference is the whole of why one
 * appears.
 *
 * THE SHARPEST THING IN THE MATERIAL IS A CONVENTION EXPLAINED RATHER THAN A
 * FORMULA ADDED. `random-variables` set T to the toss the first head falls on and
 * had to choose a value at TTT, because a function must be defined everywhere on
 * its domain; it chose 0 and said so. T's table is 1/8, 1/2, 1/4, 1/8 — and the
 * entries at 1, 2 and 3 are this family's first three at p = 1/2 exactly, while
 * the 1/8 parked on the invented value is (1/2)^3 = P(X > 3). So T is the
 * geometric TRUNCATED at three trials, the parked mass IS the tail, and a
 * convention three concepts have carried is retired. Both sides are computed in
 * tests/concepts-logic.mjs, from the eight sequences and from the formula
 * separately, so the agreement is not one number read twice.
 *
 * AND THE THIRD POINT'S PAIR IS THE INVERSE OF THIS SUBJECT'S FAVOURITE SHAPE.
 * Eleven expressions here are now asked at two substitutions, which is a formula
 * outliving its member. The ninth and tenth tasks hold ONE substitution — five
 * new members of twelve — and change the EXPRESSION: three descending factors
 * give 1/22 and the same factor three times gives 125/1728, which over 19008 are
 * 864 and 1375. Same words, same two inputs, two families, and nothing in either
 * calculation says which is right. A one-expression pair could not have said it.
 *
 * ── THE FIELD THE NEXT RUN INHERITS, WHICH IS EMPTY ───────────────────────
 *
 * ELEVEN ready, 0 floor-blocked, ELEVEN refused — and they are the same eleven.
 * `graphs-of-functions`, `relations`, `linear-inequalities`, `complex-numbers`,
 * `supremum-and-completeness`, `constructions`, `non-euclidean-geometry`,
 * `word-problems`, `eigenvalues`, `combinatorial-identities`,
 * `sampling-and-bias`. Unrefused and available: NONE. The warning four of these
 * sections have given in turn has arrived, and the next run's job is to overturn
 * a recorded refusal rather than to author a ready node. tests/atlas.mjs asserts
 * the ready set as exactly that list by name, so it goes red the moment the field
 * moves in either direction.
 *
 * WHERE TO START, MEASURED RATHER THAN RECOMMENDED. `eigenvalues` has FOUR
 * dependents — `systems-of-odes`, `diagonalisation`, `cayley-hamilton` and
 * `markov-chains` — which is the most of anything unrefused or refused, and its
 * refusal is in its own HOST, ontology-matrices.ts, in two places rather than on
 * rulability. `relations` has five dependents and was refused on rulability by
 * the thirty-ninth: a relation is a SET OF PAIRS, so reflexive, symmetric and
 * transitive are judgements no task kind can grade. `graphs-of-functions` has
 * five and is refused in ontology-sets.ts's header.
 *
 * AND THE SHAPE-vs-MOVE TEST IS THE ONLY TOOL THAT HAS EVER OVERTURNED ONE, which
 * this promotion is the second demonstration of. The test asks whether the
 * concept names a MOVE the engine can observe the output of or a SHAPE it can
 * only be told about. `eigenvalues` names a move — solve det(A − xI) = 0, which
 * is a `polynomial-roots` problem with a determinant in front — so whoever looks
 * at it should read ontology-matrices.ts's two refusals and ask whether either is
 * about rulability at all, because this one's was not: it was about what a
 * subject had decided to hold.
 *
 * TWO THINGS ARE DIFFERENT ABOUT AN EMPTY FIELD AND BOTH ARE WORTH SAYING. A
 * refusal is recorded in PROSE and no harness can read one, so "the field is
 * empty" is not a fact any suite reports — what tests/atlas.mjs can assert, and
 * does, is that the ready set is exactly the recorded refusal list. And a run
 * that overturns a refusal owes a different argument from one that authors a
 * ready node: it has to say which refusal, why its stated reason has expired, and
 * what has changed since — which is the form the thirty-seventh through
 * thirty-ninth promotions used and the form this one used on its own host.
 *
 * ── THE SEVENTH CONCEPT, AND THE READY FIELD MEASURED RATHER THAN QUOTED ──
 *
 * `variance-and-covariance` was the single unrefused ready node on the map for
 * the third promotion running, so the choice was forced again. What the
 * fifty-first promotion had to settle was neither rulability nor
 * distinguishability from the concept below but a BOUNDARY against material
 * already authored in a different subject — and the fiftieth's own hand-off
 * named it, which is the first time that question has been asked in advance.
 *
 * THE BOUNDARY IS AGAINST `descriptive-statistics`, AND IT WAS ALREADY DRAWN
 * FROM THE OTHER SIDE. That concept teaches variance as the mean of the squared
 * deviations, dividing by n, with the n − 1 answer named as the one it is not.
 * So two subjects would hold a thing called variance. What made the promotion
 * cheap rather than delicate is that ontology-statistics.ts had not merely left
 * room — it had recorded a DEBT. Under `WHAT IS PROVED HERE, AND WHAT IS MERELY
 * COMPUTED` it says squaring being the right repair is "NOT PROVED, AND NOT
 * PRETENDED TO BE", that the mean ABSOLUTE deviation would do as a measure of
 * spread, and that what buys the squares is "the variance of a sum of
 * independent quantities adds, which is `variance-and-covariance`'s claim in
 * `probability` and is unwritten". That sentence is the third knowledge point's
 * specification. A boundary that one side has already written down is a
 * different job from one nobody has stated, and the lesson for the next
 * candidate is to grep the SUBJECT-MATTER WORDS rather than the id: `variance`
 * across lib/concepts/ontology-*.ts found this in one command, and no header or
 * refusal set carries it because it is not a refusal.
 *
 * THE TWO SUBJECTS ARE DISTINGUISHED BY A FACT RATHER THAN BY A SENTENCE, which
 * is the part worth keeping. The honest distinction available in advance was
 * that a distribution weights its squared deviations by probability where a data
 * set weights them equally — true, and on its own a restatement of the
 * sixteenth idea. What makes it content is that the weighting CHANGES THE ANSWER
 * ON THE ONE TABLE WHERE IT DID NOT CHANGE THE MEAN. The plain average of 0, 1,
 * 2, 3 agrees with E[X] at 3/2, and the sixteenth idea had to explain that away
 * as a fact about a symmetric table; the plain variance of the same four values
 * is 5/4 against the distribution's 3/4. So the agreement below is shown to be
 * about FIRST MOMENTS, by arithmetic, and the first point's three tasks are the
 * three references that say so. The mechanism is visible too: symmetry makes the
 * two end deviations cancel, which is all a mean needs, and a spread adds them
 * instead, so how heavy the ends are is exactly what it measures.
 *
 * AND ONE THIRD OF THE CONTENT WAS ALREADY COMPUTED HERE, WHICH THE HAND-OFF
 * ALSO SAID. The sixth concept's ninth task asks for `k/n - (g/n)*(h/n)` and
 * answers 1/16 — E[XY] − E[X]E[Y] exactly, a covariance deliberately not named
 * because naming it would have promised an account of what the number MEANS.
 * The account is the third point: twice 1/16 is the 1/8 by which Var(X + T)
 * exceeds Var(X) + Var(T). So the new material is smaller than it looks and the
 * right response was not to restate the arithmetic but to give it a job — and
 * the tenth task is that same `given` at a second substitution, answering 0 on a
 * pair where one member is a FUNCTION of the other. Same expression, two
 * substitutions, and the one returning ZERO is the more dependent pair, which is
 * the converse disproved in one comparison rather than asserted.
 *
 * ── WHAT THIS PROMOTION COST AND YIELDED ──────────────────────────────────
 *
 * AFTER: 210 map nodes, 96 authored, 19 areas, 17 subjects, TWELVE ready, 0
 * floor-blocked. Coverage 95 -> 96 material, 95/95 -> 96/96 practisable,
 * 988/1071 -> 1007/1090 questions, 269 -> 272 chains, `chainsWithNoRuling`
 * UNCHANGED at 1. Nineteen subgoals, nineteen authored interrogatives, so both
 * the numerator and the denominator moved by nineteen.
 *
 * THE MAP GREW WHILE THIS WAS BEING WRITTEN, AND THAT IS WORTH A LINE BECAUSE IT
 * NEARLY INVALIDATED THE MEASUREMENT. The node total went from 203 to 210 mid-run
 * — not by a promotion but by atlas-structures.ts splitting
 * `computability-and-complexity` into seven nodes. The ready field was recomputed
 * against the newer map and came out TWELVE with identical membership, because
 * all seven of the new nodes have unwritten prerequisites. So the figure below
 * survived, and the reason to record this is the general one: a ready field
 * measured at the start of a run is a claim about the tree at that moment, and
 * the tree has other authors.
 *
 * IT STRANDED NOTHING, WHICH NO PROMOTION HAS MANAGED SINCE THE FORTY-EIGHTH.
 * The node declared ONE `need` and it was the concept the fiftieth had just
 * written, so the whole gate is an `EDGES` entry here and `PROBABILITY.links`
 * is untouched at five. That is the fiftieth's rule confirmed rather than
 * re-derived: the cost is a property of the NODE's `needs`, and two consecutive
 * costly promotions each declared two.
 *
 * TEN TASKS AND NOT NINE, BREAKING THE THREE-PER-POINT SHAPE THIS SUBJECT HAS
 * HELD FOR SIX CONCEPTS. The third point makes three claims — the spreads do not
 * add, independence is what makes them, and a vanishing joint term does not buy
 * independence back — and the map node's own `is` promised the third by name.
 * Dropping it to keep a ratio tidy would have shipped a concept narrower than the
 * map advertised, so the per-point counts are 3, 3, 4 and tests/concepts-logic.mjs
 * asserts them as counts rather than as a total over a ratio.
 *
 * THE READY COUNT HELD AT TWELVE A THIRD CONSECUTIVE TIME, AND BY THE
 * FORTY-NINTH'S MECHANISM RATHER THAN THE FIFTIETH'S. This node had TWO
 * dependents and exactly one was ready — `discrete-distributions` also names
 * `binomial-theorem`, written long since, while `law-of-large-numbers` also names
 * `sequence-convergence`, which nothing has touched. So the split came out
 * one-and-one, as the forty-ninth's did, where the fiftieth's single dependent
 * made its yield forced. Three promotions, one figure, three accounts of it: the
 * number has now said nothing three times running.
 *
 * AND THE ROOT SET GREW, WHICH IS THE OTHER HALF OF THE SAME FACT. Both
 * dependents lose their only in-area prerequisite with this node, so the
 * forty-eighth's rule — the set changes size by (in-area dependents) minus one —
 * predicts +1, and `probability` goes from three roots to four. The fiftieth held
 * at three with every member changed and this one moves to four; a `length`
 * check would have been wrong in opposite directions two promotions running.
 * `law-of-large-numbers` is the second node this file has seen become a root
 * WITHOUT becoming ready.
 *
 * THE ANCHOR SLOT EMPTIED A FIFTH TIME IN FIVE AND THE PREDECESSOR HAD CALLED IT
 * A HUMAN DECISION. armature.ts said whoever emptied it had to "either widen the
 * reading or argue that the region does not need three anchors". Both exits were
 * measured rather than chosen on taste. Dropping to two would have falsified
 * `anchors.length === 3` in THREE separate promotion groups in tests/atlas.mjs
 * and left Rubneb the only two-anchor region of nineteen that all carry exactly
 * three, so the reading was widened instead, to `law-of-large-numbers`. The
 * refusal it overturns is a CATEGORY refusal — "the distributions and the limit
 * theorems stay ruled out however ready they look" — which is the same move the
 * forty-ninth proved unsound when it found that sweep had never reached two of
 * nine nodes; checked against the region's own `because` instead, "a seasonal
 * raid whose return nobody can promise" is a long-run average and not one
 * expectation. The argument is at the anchor list.
 *
 * AND THAT SLOT IS SAFE FOR THE FIRST TIME SINCE THE FORTY-SIXTH, deliberately.
 * `discrete-distributions` is the other thing this promotion made ready, so
 * filling the slot with it would have emptied the slot again next time — the
 * failure four armature notes complain about, chosen on purpose. None of the
 * three anchors is now ready.
 *
 * NOTHING STRANDED IN SILENCE, AND THE FIFTIETH'S HEADER HAD ANSWERED THAT IN
 * ADVANCE. The node declared no `confusedWith`, no `exercises` and no
 * `encompasses`; all three were read off it before deletion anyway, because a
 * note is evidence about what somebody looked at and the node is the thing that
 * decides.
 *
 * ── THE FIELD THE NEXT RUN INHERITS, WHICH IS ONE CANDIDATE AGAIN AND IS
 *    DECLINED BY THIS FILE ──────────────────────────────────────────────────
 *
 * TWELVE ready, 0 floor-blocked, ELEVEN still refused and the list unchanged:
 * `graphs-of-functions`, `relations`, `linear-inequalities`, `complex-numbers`,
 * `supremum-and-completeness`, `constructions`, `non-euclidean-geometry`,
 * `word-problems`, `eigenvalues`, `combinatorial-identities`,
 * `sampling-and-bias`. Unrefused and available: ONE, and it is this promotion's
 * own yield for the fourth promotion running.
 *
 *  - `discrete-distributions` (`probability`) — needs `variance-and-covariance`
 *    and `binomial-theorem`, which is `rational-expressions` and not
 *    `functions-and-inverses` as the name suggests, so filed HERE it would
 *    strand one and give `PROBABILITY.links` a sixth entry. ZERO dependents,
 *    which was measured and not assumed: nothing in the area names it, since
 *    `joint-distributions` goes through `continuous-distributions` and
 *    `central-limit-theorem` through `law-of-large-numbers`. That is the first
 *    zero-dependent candidate since `dual-spaces` at the forty-second, and it
 *    means the field after it would be EMPTY unless the two roots this promotion
 *    made are reached another way. Declares no `confusedWith`, no `exercises`,
 *    no `encompasses` — read off the node, not inherited from here. Plainly
 *    rulable: C(3,2)(1/2)^3 is a number.
 *
 * BUT THIS FILE DECLINES IT, AND THE REFUSAL IS IN THE `covers` RATHER THAN IN A
 * COMMENT — so it is printed to a learner and filing here would falsify it. The
 * sentence is about the named distributions being FAMILIES INDEXED BY THEIR
 * PARAMETERS. Read it before deciding anything, because THIS PROMOTION CHANGED
 * IT. It used to say that naming a family from an instance "would promise a
 * mechanism nothing above supplies", and the twenty-first idea supplies one:
 * X is A + B + C, three independent indicators, which is how a binomial count is
 * built. So half of that refusal has expired by this concept's own doing. What
 * survives, and what the sentence now says, is that the three and the half never
 * MOVE — nothing here tosses four times or weights the coin, so there is no
 * parameter for a family to be indexed by.
 *
 * WHICH MAKES THE NEXT RUN'S QUESTION A SHARP ONE RATHER THAN A JUDGEMENT CALL.
 * Either author the parameters, in which case the refusal is discharged rather
 * than overturned and this subject is the host; or file the concept into a new
 * subject of its own and leave this `covers` true. The SHAPE-vs-MOVE test is
 * what decides it: a family indexed by n and p is a MOVE — vary the count, vary
 * the bias, read the same formula off a different table — and a single table is
 * a SHAPE. The three independent indicators above are one instance of the move
 * with both parameters frozen, which is the strongest evidence yet that the move
 * is reachable and is not itself the move.
 *
 * `eigenvalues` remains the one to look at if that comes out badly — four
 * dependents, the most of anything unrefused, and refused by its own HOST in
 * ontology-matrices.ts rather than on rulability. That is a measurement rather
 * than a recommendation.
 *
 * ── WHY THIS CONCEPT, AND WHY THE FIELD CAME DOWN TO TWO ──────────────────
 *
 * The field was recomputed from the tree rather than read out of the previous
 * promotion's header, which every promotion from the fortieth on has had to
 * repeat. 210 map nodes, 89 authored, 19 areas, 16 subjects, ELEVEN ready — a
 * ready node being one whose every `needs` is `isTeachable` — and NONE
 * floor-blocked: the thinnest area with a ready node is `functions` at ten nodes
 * against a floor of five. All ten journeys read zero unwritten steps on route,
 * as they have since 2026-11-18, so route demand ranked nothing.
 *
 * NINE OF THE ELEVEN ARE UNDER A REFUSAL, and the forty-fourth promotion's header
 * enumerates all nine with its reasons, which this run verified rather than
 * quoting: `graphs-of-functions`, `relations`, `linear-inequalities`,
 * `complex-numbers`, `supremum-and-completeness`, `constructions`,
 * `non-euclidean-geometry`, `word-problems` (refused on rulability by the
 * forty-third), and `eigenvalues` (refused by its own host, ontology-matrices.ts,
 * in two places). That left `sample-spaces` and `combinatorial-identities`.
 *
 * `combinatorial-identities` IS REFUSED HERE, ON THE FIRST FACTOR, AND IT IS THE
 * MORE INTERESTING HALF OF THIS RUN'S CHOICE — because on the second factor it
 * wins. It is the cheapest filing anywhere on the map: `counting-principles` is
 * authored in `counting-and-arrangements`, so filed there its first `needs` would
 * be an ordinary internal edge, it would strand only the `mathematical-induction`
 * edge, and it would give that one-concept subject the internal edge
 * ontology-counting.ts says it lacks. That file names the opportunity and — to its
 * credit — files it as "a measurement rather than a recommendation".
 *
 * The measurement was right and the concept is still not authorable, for the
 * reason the map node itself states in its `is`: "Proving a counting identity by
 * counting the same set two ways — a style of argument WITH NO ALGEBRAIC
 * SUBSTITUTE". The content is the argument. Its second prerequisite is
 * `mathematical-induction`, which is the other way of establishing the same
 * identities and confirms what the node is for. And no kind this build ships can
 * observe a double-counting argument: `justify` exists in the union and is
 * unrulable by declaration, and an `evaluate` on either side of an identity grades
 * arithmetic. Worse, it grades arithmetic `counting-principles` already drills —
 * C(9, 3) and C(9, 6) are computed there, and the agreement of the two IS that
 * concept's second knowledge point. So the honest version of this concept would be
 * a second lap of its own prerequisite under a title promising proof, which is
 * exactly the "complete while being unreachable" shape types.ts warns about.
 *
 * ONE SHAPE WAS TESTED BEFORE REFUSING, because the refusal should not rest on
 * "an evaluate cannot see a proof" alone. An identity task can be made to FORCE
 * the identity if the direct route is out of reach — "how many subsets of a
 * 20-element set have an even number of elements" is 2¹⁹ by the row-splitting
 * identity and eleven large binomial coefficients otherwise. That works for a row
 * sum and for nothing else: symmetry and Pascal's rule are both cheaper to
 * evaluate directly at every size `exactValue` handles, so one of three knowledge
 * points could be given a task that evidences its own claim and two could not.
 * That is the shape of refusal rather than a shortfall to work around.
 *
 * SO THE CHOICE WAS FORCED, AND IT IS WORTH SAYING THAT THE THIRD FACTOR AGREED
 * for once rather than being the tiebreak it was last promotion: `sample-spaces`
 * has two dependents (`counting-probability`, `sampling-and-bias`) where
 * `combinatorial-identities` has none, and promoting it makes BOTH of them ready.
 * The second factor is the one this run paid against: both `needs` strand, so this
 * is the second promotion in a row to cost two `links` entries, where
 * ontology-counting.ts had been the first ever to do so.
 *
 * AND ONE ARGUMENT OUTSIDE THE FACTORS, which is the strongest single reason this
 * node was worth the two entries. `probability` is SIXTEEN NODES WITH NOTHING
 * WRITTEN — the largest wholly unwritten area in the atlas — and this is its root:
 * the only node in it whose `needs` point entirely outside it. Until now the
 * uncertainty half of the map had exactly one written concept
 * (`descriptive-statistics`, in `data-summaries`) and it was the one node there
 * that rested on no probability at all, which atlas-uncertainty.ts says in as many
 * words. So this is the first authored material anywhere in the direction of
 * reasoning that half of the atlas is organised around, and the subject it founds
 * has a growth path that is immediate rather than hoped for: `counting-probability`
 * sits directly above it and is ready the moment this file ships.
 *
 * ── WHY A SEVENTEENTH SUBJECT ─────────────────────────────────────────────
 *
 * Two subjects hold this node's prerequisites and neither is a defensible host.
 *
 * `sets-and-membership` holds `sets`, and it is the nearer of the two: an event IS
 * a subset, and the union, intersection and complement in the third point below
 * are that subject's operations unchanged. It declines nothing about probability —
 * unlike counting and relations, which it declines by name — so this refusal is
 * this promotion's own and rests on the merits. What that subject claims is
 * "membership and what is built out of it: the operations as conditions on
 * membership, the identities those conditions decide, and the counting the sizes
 * obey". A probability is not built out of membership. It is a FUNCTION FROM
 * SUBSETS TO NUMBERS, pinned by two conditions on the function rather than on the
 * sets, and the whole content of the second point below is where the number 1/8
 * comes from — which no fact about membership decides. The sets subject supplies
 * the domain of that function and says nothing about the function.
 *
 * `arithmetic-foundations` holds `fraction-arithmetic` and is the worse home
 * rather than the second-best one. Every probability below is an eighth and the
 * third point adds and subtracts them, so the prerequisite is real and used — but
 * it is used as a TOOL. A seventeen-concept subject about the rules of number
 * would have to make its `covers` a promise about chance in order to hold this,
 * and "the arithmetic of a probability" is not a topic: the arithmetic is the same
 * arithmetic.
 *
 * So the layer gets its own subject and joins the rest through the area's `links`,
 * which is the pattern ontology-arithmetic.ts established and the ninth through
 * sixteenth subjects repeated. One concept is not a reason to hesitate:
 * `solid-measure`, `statements-and-connectives`, `predicates-and-quantifiers`,
 * `methods-of-proof`, `sets-and-membership`, `data-summaries` and
 * `counting-and-arrangements` each ship with exactly one, and a subject is a
 * boundary rather than a volume. This one's boundary is argued below and its growth
 * path is named above.
 *
 * ── THE SUBJECT IS NAMED FOR THE LAYER, NOT THE AREA AND NOT THE NODE ─────
 *
 * `chance-and-events`, and three refusals went into that.
 *
 * Not `probability`, which is the id of the AREA this concept was promoted out of.
 * `areaOf` answers with a subject id for an authored concept and an area id for a
 * map node, so a collision would put two different things behind one string and
 * `getOntology(id)` and `conceptById(M, id)` would answer about different objects.
 * The ninth subject recorded that hazard and the tenth recorded the worse route to
 * it — naming the subject after its one concept, where nothing looks wrong because
 * the concept would merely report itself as its own area.
 *
 * Not `probability-foundations` or anything else built on that word, and this is
 * the refusal with content. `probability`'s own `covers` promises "sample spaces,
 * conditioning, random variables, the standard distributions, and the limit
 * theorems". A subject called after the word would be read as claiming that list,
 * and this one holds the first item. `chance` says what the measure is for without
 * promising the machinery, and `events` names the object it is a measure ON — the
 * two halves of this concept and no more. That is the discipline `data-summaries`
 * applied when it declined to call itself `statistics` and
 * `counting-and-arrangements` applied when it declined `combinatorics`.
 *
 * ── FIDELITY IS `checked`, AND THE SHORTFALL IS RECALL ────────────────────
 *
 * The map node's pattern is carried verbatim, as every promotion since the fourth
 * has carried its own. Widening or narrowing one in the same change that adds
 * material moves the recognition figure in tests/atlas.mjs and the written-concept
 * count at once, and there is no way afterwards to say which edit moved which. The
 * node already declared `checked` — `expandNode` sets it from the presence of a
 * `match` — so recognition is unmoved by this promotion.
 *
 * AND THE SHORTFALL IS IN THE BETTER DIRECTION, which is the opposite of the last
 * promotion's and so is worth saying plainly. The pattern spells three article
 * titles — "Sample space", "Probability axioms", "Event (probability theory)" —
 * and every one of them is this concept, so it claims nothing it does not teach.
 * What it MISSES is a list: "Outcome (probability)", "Elementary event",
 * "Complementary event", and the bare "Probability" page, all of which are at
 * least partly this material. A learner reading one of those gets no concept
 * offered rather than the wrong one, and that is the failure mode to prefer.
 * Widening is a separate change and the obvious widening is wrong:
 * `/\bprobability\b/` would claim every page in a sixteen-node area, fifteen of
 * which are unwritten.
 *
 * ONE OF THE THREE IT SPELLS IS DEAD, AND THIS PROMOTION FOUND IT BY TESTING THE
 * PATTERN RATHER THAN READING IT. `event \(probability theory\)` can never match,
 * because the alternation is wrapped in `\b(...)\b` and the alternative ends in a
 * literal `)`. A `\b` after a non-word character needs a word character next, and
 * in the title "Event (probability theory)" there is nothing next. So the pattern
 * reaches TWO titles, not three, and `match.test('Event (probability theory)')` is
 * false for the exact title the author was aiming at.
 *
 * That is the trap the `hypothesis-testing` node in atlas-uncertainty.ts carries a
 * comment about — "no trailing \b after 'test': the article is 'Hypothesis
 * testing'" — one file away and in the same half of the atlas, arrived at from the
 * other direction: there the suffix made the boundary fail, here the bracket does.
 * Any alternation ending in punctuation inside a `\b(...)\b` has the same hole.
 *
 * NOT FIXED HERE, AND THE REASON IS THE RULE ABOVE RATHER THAN TIMIDITY. The
 * pattern is carried verbatim so that nothing about recognition moves in the same
 * change that adds material; narrowing or widening one is a separate commit whose
 * effect on the recognition figure can be read on its own. The fix is small — drop
 * the group's trailing `\b`, or move the bracketed alternative outside it — and it
 * belongs with a sweep of every other `\b(...)\b` in the atlas files for the same
 * shape, which is a change about patterns and not about probability. What matters
 * for now is that the dead alternative is RECORDED: tests/concepts-logic.mjs
 * asserts two titles reachable and this one not, so the day somebody repairs it the
 * assertion goes red and names what changed.
 *
 * REPAIRED 2026-12-29, with every other pattern of this shape: `(?!\w)` for the `\b`.
 *
 * ── WHAT IS NOT HERE, WHICH IS A BOUNDARY RATHER THAN A BACKLOG ───────────
 *
 * CONDITIONING AND INDEPENDENCE. `conditional-probability` is two nodes above and
 * the boundary is sharp rather than one of depth: everything below assigns a
 * number to an event of ONE fixed space, and conditioning replaces the space. The
 * third point's addition rule is the last thing sayable without that move, which is
 * why it is the last point.
 *
 * COUNTING AS A TECHNIQUE, and this one is load-bearing because the material would
 * drift into it by itself. `counting-probability` directly above is where
 * combinatorics meets chance, and `counting-principles` is the authored subject
 * that does the counting. So the one experiment below has EIGHT outcomes and they
 * are WRITTEN OUT — every event in the three points is read off a list a learner
 * can see in full. The first task multiplies 2 × 2 × 2, and that is the only
 * multiplication in the subject: the moment an event has to be counted rather than
 * read, the question has become the node above's.
 *
 * RANDOM VARIABLES, EXPECTATION AND THE DISTRIBUTIONS. A random variable is a
 * NUMBER attached to each outcome and everything below is about the outcomes
 * themselves; the three heads-counts in the first point are the nearest thing here
 * to one, and the point they make is that recording only that number loses
 * information rather than that it is an object worth studying.
 *
 * INFINITE AND CONTINUOUS SPACES, AND THE AXIOMS IN THEIR GENERAL FORM. Everything
 * below rests on P(Ω) = 1 plus additivity over FINITELY many disjoint events, which
 * is all eight outcomes ever need. Countable additivity, a σ-algebra and a density
 * are `measure-theoretic-probability` at the far end of the same area, and the
 * reason they are not a harder version of this is that equally likely outcomes stop
 * existing: there is no uniform probability on a countably infinite set, so the one
 * formula this concept is built on has no analogue there rather than a subtler one.
 *
 * ── WHY EVERY TASK IS `evaluate`, AND WHAT THE NINE ARE MADE OF ───────────
 *
 * Nine tasks, three on each point, all nine `evaluate` and every one settled by
 * exact arithmetic with no worker. The subjects either side hold the same
 * property and it is load-bearing the same way: a subject whose prerequisites are
 * a set and a fraction sits low enough that a worker outage must not wall it off.
 *
 * THE DIFFERENCE FROM `counting-and-arrangements` IS THAT THESE ARE NOT ALL
 * INTEGERS. That file could state "every reference is a whole number, because
 * every one of them counts something, so an answer of 83.5 means the expression is
 * wrong". FIVE of the nine below are probabilities and so are rational — eighths
 * and one half — and the check that replaces it is tighter rather than looser: a
 * probability lies in [0, 1] AND is a count of outcomes over the size of the
 * space, so every one of the five is k/8 with k a whole number between 0 and 8,
 * and 1/2 is that with the fraction reduced. The four that are not probabilities
 * are the size of the space, a subset size, the partition total and the
 * multiplicity, which is exactly the set of answers that count something.
 *
 *     a*b*c             two results per toss, three tosses — the size of the space
 *     r + s             two cases of a partition, added
 *     p + q + r + s     the whole partition, which must come back to the space
 *     e/n               a count of outcomes over the size of the space
 *     e/n + f/n         two disjoint events, their probabilities added
 *     a/n + b/n - c/n   two OVERLAPPING events, with the overlap taken off once
 *     p + q - r         how many times one outcome is counted — a MULTIPLICITY
 *     1 - c/n           a complement, from P(Ω) = 1
 *
 * TWO TASKS SHARE THE REFERENCE 8 AND THE AGREEMENT IS THE CONTENT, which is the
 * device ontology-sets.ts and ontology-counting.ts each used. 2 × 2 × 2 is the size
 * of the space; 1 + 3 + 3 + 1 is the same space counted by how many heads came up.
 * A partition that did not add back to the whole would not be a partition, so the
 * second task's answer is the first task's answer or the audit has failed.
 *
 * NO `transform_to_form`. The forms this build ships are claims about an ALGEBRAIC
 * shape — expanded, factored, a completed square, a prime factorisation, a reduced
 * surd — and there is no demand of shape here. `5/8` is not asked as a form
 * because the question is how likely the event is, not how to write the number.
 * Note the one that would have been useful and does not exist: a probability is
 * conventionally given in lowest terms, and `maxDenominatorDegree` bounds a
 * DEGREE rather than a denominator, so `4/8` cannot be refused in favour of `1/2`.
 * `exactValue` compares values, so both rule correct — which is the right ruling
 * for an `evaluate` and the reason no task below asks for lowest terms.
 *
 * NO `counterexample` AND NO `justify`, and the second is the live loss again. The
 * `justify` ask is the third point's multiplicity audit — "say why the overlap is
 * subtracted exactly once" — and naming the kind in an objective would promise an
 * observation nothing in this build can make. What stands in for it is a task whose
 * ANSWER is the justification: an outcome in both events is counted once by each of
 * the first two terms and removed once by the third, and the answer 1 is the reason
 * one subtraction is the whole repair.
 *
 * NO `domainConditions` ON ANY OF THE NINE. Every denominator is the size of the
 * sample space, which is 8 in every task and never a declared variable that could
 * be zero.
 *
 * ── THE TWO STRANDED EDGES, AND THE TWO SILENT LOSSES CHECKED FOR ─────────
 *
 * The node declared two `needs` and BOTH are stranded, which is the second
 * promotion running to strand two where the four before ontology-counting.ts
 * stranded one each. An authored ontology may only name concepts it contains, so
 * neither edge can live in the `EDGES` below — `sets` is a concept of
 * `sets-and-membership` and `fraction-arithmetic` one of `arithmetic-foundations`.
 * Both are entries in `PROBABILITY.links`, filed with the area that OWNED the
 * departing node rather than with either subject holding a far end, and both ends
 * of both are authored, so unlike a `links` entry pointing at an unwritten node
 * each GATES from the moment it exists.
 *
 * THE DURABLE FORM OF THE RULE, which ontology-counting.ts had to correct and which
 * this promotion is the first confirmation of: a promotion strands exactly as many
 * edges as the node declares `needs` outside its new subject. The number is read
 * off the node. "One per step" was a fact about CHAINS and the four promotions out
 * of `discrete-mathematics` were a chain; this node is not in one, and it stranded
 * two for the same reason that one did.
 *
 * `confusedWith` ON THE DEPARTING NODE: NONE, checked before deleting it rather
 * than assumed. `expandEdges` in atlas.ts turns a node's `confusedWith` into an
 * `interferes_with` edge, so deleting the node would have deleted the edge with no
 * suite going red — interference constrains SELECTION rather than gating.
 * `exercises`: none either, which becomes an `encompasses` edge by the same route
 * and vanishes just as silently. Both absences are asserted in tests/atlas.mjs
 * rather than merely described, because an absence has to be looked for to be
 * known.
 *
 * TWO INBOUND EDGES SURVIVED AND NEITHER WAS AT RISK, and they are worth naming
 * because between them they are this promotion's whole yield. `counting-probability`
 * (a node of `probability`) and `sampling-and-bias` (a node of `statistics`) each
 * declare this node in their own `needs`. An edge is owned by the node that
 * DECLARES it, both of those nodes stayed, and `composeAtlas` resolved both
 * untouched. Each of them also has exactly one other `needs` and both of those are
 * already authored — `counting-principles` and `descriptive-statistics` — so both
 * nodes become READY the moment this file ships, and the second of them is the
 * first ready node the `statistics` area has ever had. The assertion in
 * tests/atlas.mjs is scoped to a DIRECTION rather than to this id, which is the
 * generalisation ontology-counting.ts drew after its first draft would have been
 * satisfied by deleting a credit edge another area owns.
 *
 * NO CREDIT EDGE, AND THE JUDGEMENT IS THE OTHER WAY ROUND THIS TIME. The obvious
 * claim would be `sample-spaces => sets`: every event below is a subset and the
 * third point unions, intersects and complements them, so a learner exercising this
 * has surely exercised that. It is declined because `encompasses` may only be
 * declared in an ontology containing both ends and this subject does not contain
 * `sets`, while a `links` entry carries `from`, `to` and `because` and no KIND — it
 * hard-codes `prerequisite`. So the edge is INEXPRESSIBLE rather than refused, which
 * is the fifth time a cross-subject edge kind has had nowhere to live. Recorded as
 * a loss rather than a decision: unlike ontology-counting.ts's declined credit edge,
 * which failed on the merits, this one would have held.
 *
 * ── THE SECOND CONCEPT, AND THE READY FIELD MEASURED RATHER THAN QUOTED ───
 *
 * `counting-probability`, the forty-sixth promotion, and the first node this
 * subject has taken from directly above its own material.
 *
 * The field was recomputed from the tree rather than read out of the section
 * above, which every promotion from the fortieth on has had to repeat. 209 map
 * nodes, 90 authored, 19 areas, 17 subjects, TWELVE ready — a ready node being
 * one whose every `needs` is `isTeachable` — and NONE floor-blocked: the
 * thinnest area holding a ready node is `functions` at ten against a floor of
 * five, and `probability` itself has ten of headroom. All ten journeys read zero
 * unwritten steps on route, as they have since 2026-11-18, so route demand
 * ranked nothing.
 *
 * TEN OF THE TWELVE ARE UNDER A REFUSAL, and each was checked against the tree
 * rather than counted off the section above: the standing seven
 * (`graphs-of-functions`, `relations`, `linear-inequalities`, `complex-numbers`,
 * `supremum-and-completeness`, `constructions`, `non-euclidean-geometry`),
 * `word-problems` (the forty-third, on rulability), `eigenvalues` (refused by its
 * own host, ontology-matrices.ts, in two places), and
 * `combinatorial-identities` (refused by the section above, on rulability, and
 * the refusal still binds — nothing shipped can observe a double-counting
 * argument). That left exactly the two nodes the forty-fifth promotion made
 * ready, which is the field it predicted it was leaving.
 *
 * `sampling-and-bias` IS REFUSED HERE, ON THE FIRST FACTOR, and the refusal is
 * the `word-problems` one a layer up. Its own `is` says what it is for: "where
 * the data came from, which decides what any later calculation can possibly be
 * about — and no computation repairs a bad sample". The content is a JUDGEMENT
 * about a procedure that produced some numbers, and the judgement is the whole
 * of it. `evaluate` can be made to produce a response rate or the size of a
 * sampling frame, and both are `percent` and `counting-principles` wearing a
 * statistics prompt; what cannot be asked for is "this frame excludes the people
 * the question is about", which is a claim and not a value. `justify` is in the
 * union, is unrulable by declaration, and naming it in an objective would
 * promise an observation nothing in this build can make. So the honest version
 * of that concept is prose with arithmetic attached, and the arithmetic is
 * somebody else's — the exact "complete while being unreachable" shape types.ts
 * warns about. It is also a Gal-garad ANCHOR, which would have forced a refill;
 * that is recorded after the refusal rather than as part of it, because a factor
 * which only ever adds work to one side of a choice must not decide anything.
 *
 * SO THE CHOICE WAS FORCED AGAIN. Worth saying that the other two factors
 * agreed: `counting-probability` strands ONE edge against `sampling-and-bias`'s
 * one, so the second factor tied, and the third separated them the wrong way
 * round — one dependent against two — which is the case where the weakest factor
 * is overruled by the strongest rather than consulted. Rulability rejects
 * absolutely when it rejects at all.
 *
 * ── WHY THIS SUBJECT, WHICH COST A CREDIT EDGE THAT ALREADY EXISTED ───────
 *
 * This is the first promotion in the build where the two candidate HOSTS were
 * both defensible, so the argument is worth setting out in full.
 *
 * The node declares `needs: ['sample-spaces', 'counting-principles']` and
 * `exercises: ['counting-principles']`. Filed in `counting-and-arrangements` the
 * `counting-principles` prerequisite would have become an ordinary internal edge
 * AND the `exercises` claim would have become an `encompasses` edge in that
 * ontology, so the one stranded edge would have been `sample-spaces` and nothing
 * else would have been lost. Filed HERE, `sample-spaces` becomes the internal
 * edge — the first this file has ever held — the `counting-principles`
 * prerequisite strands into `PROBABILITY.links`, and the `exercises` claim has
 * NOWHERE TO LIVE: `encompasses` may only be declared in an ontology containing
 * both ends, and a `links` entry carries `from`, `to` and `because` and no KIND.
 *
 * SO FILING IT HERE DESTROYS AN EDGE THAT WAS ALREADY IN THE COMPOSED GRAPH, and
 * that is a worse kind of cost than the five inexpressible edges this build has
 * recorded before. Those were claims nobody could ever say. This one was being
 * said, by the map node, and authoring the node is what silences it — the exact
 * mechanism atlas.ts warns about for `confusedWith`, arriving through
 * `exercises` instead, and tests/atlas.mjs had a line asserting that edge present
 * which this promotion had to rewrite.
 *
 * IT IS FILED HERE ANYWAY, AND ontology-counting.ts PRE-ARGUED THE CASE. That
 * file declined `counting-principles => binomial-theorem` on the merits and then
 * recorded, about this exact structural limit: "had the credit claim held, filing
 * this concept in `rational-expressions` would have become the only way to say
 * so, and a boundary refused above on the merits would have had to be re-argued
 * against a structural limit." That is this promotion's situation with the signs
 * flipped, and the conclusion it names is the one taken: the boundary is decided
 * on the merits and the loss is recorded.
 *
 * AND THE MERITS ARE NOT CLOSE. `counting-and-arrangements` claims "how big a set
 * is, worked out from the structure of the choices that build it"; it declined
 * the name `combinatorics` on the ground that the word would have made its
 * `covers` a promise about generating functions and the probabilistic method. A
 * concept whose content is that a RATIO of two counts is a probability — which
 * needs the equally-likely hypothesis, which is a fact about a SPACE and is this
 * subject's second knowledge point and nothing at all to do with counting —
 * would make that `covers` a promise about chance. It is also the wrong place
 * structurally: `conditional-probability` names this node, so the probability
 * chain would run up through a counting subject. Both of the sentences a learner
 * actually reads point the other way. `probability`'s own `covers` says "the
 * first node above it is `counting-probability`, where combinatorics becomes the
 * SUBJECT'S first real technique", and this subject's `covers` said
 * "`counting-probability` directly above is where it meets chance". Filing in
 * counting would have falsified the first of those, which is the half that
 * matters, and that is the test ontology-counting.ts itself applied to
 * `sets-and-membership`.
 *
 * WHAT PARTLY REPLACES THE LOST EDGE IS A DIFFERENT ONE, declared below and NOT
 * offered as a substitute for it. `counting-probability => sample-spaces` is an
 * `encompasses` this ontology may say because it contains both ends, and it holds
 * on the merits measured against the tasks rather than by analogy: the second
 * point below reads an event off a space, the third takes a complement from 1 and
 * repairs an overlap, and those are the first concept's second and third points
 * being used rather than mentioned. What it does not do is credit the COUNTING,
 * which is the edge that went, and a learner who has just computed C(12, 3) will
 * still have `counting-principles` come due as though untouched. That is the
 * behaviour change this promotion ships, it is named here rather than left to be
 * found, and the fix is a `kind` on `links` rather than anything about chance.
 *
 * ── FIDELITY IS `guided`, AND NO PATTERN WAS INVENTED FOR IT ──────────────
 *
 * The map node carried NO `match`, so there is nothing to carry across verbatim
 * and the rule every promotion since the fourth has followed does not reach this
 * case. What does reach it is ontology-algebra.ts's `nonlinear-systems`, the one
 * other promotion to author a patternless node: adding a pattern while writing
 * material moves the recognition figure in tests/atlas.mjs and the
 * written-concept count in the same edit, with no way afterwards to say which
 * change moved which. So `fidelity` is `guided`, the `caveat` is required and is
 * printed verbatim, and recognition is unmoved — 271 of 299 before and after,
 * since the denominator is the composed list and a promotion neither adds nor
 * removes an entry from it.
 *
 * THE PATTERN THAT WOULD BE REACHED FOR IS THE ONE atlas.ts NAMES AS THE FAILURE
 * MODE. `MapNode.match` says to write it "as an encyclopaedia names the thing"
 * and gives the counter-example literally: "`/\bbayes/i` and not
 * `/probability/i`, because the second matches forty articles that merely mention
 * probability". This concept's content has no title of its own that the atlas can
 * vouch for — the node's own name, "Equally likely outcomes", is a description
 * and not a heading — and the words available are the ones a pattern must not
 * take, since fourteen unwritten nodes of `probability` would answer to them.
 * Narrowing or widening recognition here is a separate change with its own
 * measurement, exactly as the section above says of the dead alternative it
 * found and did not repair.
 *
 * ── WHAT IS NOT HERE, WHICH IS A BOUNDARY RATHER THAN A BACKLOG ───────────
 *
 * COUNTING AS A SUBJECT. All three points below call `counting-principles` out
 * loud and use it — a descending product over its orderings, a product of two
 * such counts, inclusion–exclusion over two sets — and not one of them re-derives
 * it. Every count is set up, named as that concept's work, and then DIVIDED,
 * which is the only move this concept owns. The boundary is assertable and is
 * asserted: exactly three of the nine tasks below answer with a count rather than
 * a probability, they are the size of the space, one favourable count and a
 * partition total, and the subject the counting belongs to is authored — so a
 * learner who cannot do it is gated out by the `links` entry rather than taught
 * it here.
 *
 * THE HYPERGEOMETRIC DISTRIBUTION, which the second point below computes one
 * value of without naming. C(5, 1)·C(7, 2)/C(12, 3) IS a hypergeometric
 * probability, and the reason the name is absent is that a distribution is a
 * FUNCTION of k and the material asks for one number at a time:
 * `discrete-distributions` is five nodes up this area and needs
 * `random-variables` first, because the object it is about is the function and
 * not any of its values. Naming it here would promise a mechanism from an
 * instance.
 *
 * CONDITIONING, INDEPENDENCE AND MULTIPLICATION ALONG A TREE.
 * `conditional-probability` is the node directly above and the boundary is the
 * same one the section above drew, now one layer higher: everything below counts
 * subsets of ONE fixed space, and conditioning replaces the space. In particular
 * nothing below multiplies two probabilities. The draws in the worked examples
 * are all simultaneous for that reason — "three members at once, drawn by lot" —
 * because a sequence of draws invites P(first)·P(second given first) and that
 * product is the node above's.
 *
 * SAMPLING WITH REPLACEMENT. It would be one line from the product rule and it
 * belongs with conditioning rather than here: the natural question about it is
 * whether the draws influence one another, which is independence.
 *
 * ── WHY EVERY TASK IS `evaluate`, AND WHAT THE NINE ARE MADE OF ───────────
 *
 * Nine tasks, three on each point, all nine `evaluate` and every one settled by
 * exact arithmetic with no worker. That is the property both neighbouring
 * subjects hold and the reason is the same: a subject whose prerequisites are a
 * list and a count sits low enough that a worker outage must not wall it off.
 *
 * THE CHECK THAT REPLACES THE FIRST CONCEPT'S IS THE SAME ONE WITH A DIFFERENT
 * DENOMINATOR, and it is the sharper half of this material's defence. There,
 * five of nine references were k/8 with k whole. Here SIX of nine are
 * probabilities and every one of them is k/220 in lowest terms with k a whole
 * number between 0 and 220 — 1/22 is 10/220, 21/44 is 105/220, 37/44 is 185/220,
 * 5/11 is 100/220 — because every probability below is a count of favourable
 * committees over the 220 committees there are. The three that are NOT
 * probabilities are the size of the space, a favourable count, and the partition
 * total, which is exactly the set of answers that count something. A reference
 * outside [0, 1], or one whose numerator over 220 is not whole, is an authoring
 * fault in the same way 83.5 would be one in the counting subject.
 *
 *     (a*b*c)/d           an unordered count: the ordered one over its orderings
 *     e/n                 a favourable count over the size of the space
 *     (a*b*c)/(d*e*f)     the same probability with BOTH counts left ordered
 *     a*((b*c)/d)         two selection counts multiplied — one type, then the other
 *     a + b + c + d       four cases of a partition, which must return the space
 *     1 - c/n             a complement taken AFTER dividing
 *     (a + b - c)/n       an overlap repaired on the COUNTS, divided once
 *     (n - c)/n           the same union by its complement, repaired BEFORE dividing
 *
 * THREE PAIRS OF TASKS AGREE ON PURPOSE, which is three more than usual and
 * needs saying, because a reference appearing twice is normally a duplicate. Each
 * agreement is the content of the point it sits in and none of the three is
 * between two tasks of the same shape:
 *
 *  - 1/22 twice, by `e/n` at (10, 220) and by `(a*b*c)/(d*e*f)` at (5, 4, 3, 12,
 *    11, 10). The unordered route and the ordered route to ONE probability, which
 *    is the first point's whole claim: the 3! divides both counts and a common
 *    factor in a ratio cancels, so the convention is free as long as it is the
 *    same one twice.
 *  - 220 twice, by `(a*b*c)/d` at (12, 11, 10, 6) and by `a + b + c + d` at (35,
 *    105, 70, 10). The size of the space, and the same space counted by how many
 *    new members a committee holds. A partition that did not come back to the
 *    whole would not be a partition, so the second answer is the first answer or
 *    the audit has failed — the device ontology-sets.ts introduced and both
 *    neighbouring subjects reused.
 *  - 5/11 twice, by `(a + b - c)/n` at (55, 55, 10, 220) and by `(n - c)/n` at
 *    (120, 220). The inclusion–exclusion repair, and a route to the same union
 *    that never adds or subtracts an overlap at all. An error in the alternating
 *    expression could not survive into the second, which is what makes it a check
 *    rather than a rearrangement.
 *
 * `(a + b - c)/n` IS COLLECTED OVER ONE DENOMINATOR, AND THE FIRST CONCEPT
 * REFUSED EXACTLY THAT. Its `a/n + b/n - c/n` is three separate probabilities
 * because its lesson is that the two probabilities could not be ADDED in the
 * first place, and a collected numerator would have hidden it. Here the lesson is
 * the opposite one and the collected form is the right encoding: inclusion–
 * exclusion is a repair to the COUNTS, done by `counting-principles` before any
 * probability exists, and dividing once at the end is all this concept adds. The
 * two expressions are the two concepts' boundary written in a denominator.
 *
 * `1 - c/n` IS THE FIRST CONCEPT'S EXPRESSION RE-ASKED, deliberately and at a
 * different substitution, because the rule really is unchanged and the only thing
 * that moved is where the 35 came from: there `c` was read off a printed list of
 * eight outcomes, here it is C(7, 3) and had to be counted. Paired below with
 * `(n - c)/n`, which takes the complement BEFORE dividing, so the two together
 * say that the complement may be taken on either side of the division — which is
 * a fact and not a presentation choice.
 *
 * NO `transform_to_form`. The forms this build ships are claims about an
 * ALGEBRAIC shape and there is no demand of shape here; `21/44` is not asked as a
 * form because the question is how likely the committee is, not how to write the
 * number. The one that would have been useful still does not exist, and the
 * section above records it: a probability is conventionally given in lowest terms
 * and `maxDenominatorDegree` bounds a DEGREE rather than a denominator, so
 * `105/220` cannot be refused in favour of `21/44`. `exactValue` compares values
 * and rules both correct, which is the right ruling for an `evaluate`.
 *
 * NO `counterexample` AND NO `justify`, the second being the live loss again.
 * The `justify` ask here is the first point's cancellation — "say why the
 * orderings divide out of the ratio" — and naming the kind in an objective would
 * promise an observation nothing in this build can make. What stands in for it is
 * the pair of tasks whose AGREEMENT is the argument: two routes, one number, and
 * the number is the reason the convention does not matter.
 *
 * NO `domainConditions` ON ANY OF THE NINE. Every denominator is either the size
 * of the sample space, which is 220 in every task, or a count of orderings, which
 * is 2 or 6; none is a declared variable that could be zero.
 *
 * ── THE ONE STRANDED EDGE, AND THE TWO SILENT LOSSES CHECKED FOR ──────────
 *
 * The node declared two `needs` and ONE is stranded, which is one fewer than each
 * of the two promotions before it cost and is read off the node exactly as the
 * durable rule says: a promotion strands as many edges as the node
 * declares `needs` outside its new subject. `sample-spaces` is in this subject so
 * that edge is in the `EDGES` below; `counting-principles` is a concept of
 * `counting-and-arrangements`, so `ontologyProblems` would report an unknown
 * endpoint for it here and it is an entry in `PROBABILITY.links` — the third that
 * area now holds, filed with the area that owned the departing node. Both its
 * ends are authored, so it gates from the moment it exists.
 *
 * `confusedWith` ON THE DEPARTING NODE: NONE, checked before deleting it rather
 * than assumed, which is the stranding no suite catches.
 *
 * `exercises`: ONE, `counting-principles`, and it is the edge this promotion
 * destroyed. Argued above rather than here. It is the first time an `exercises`
 * claim has been lost to a promotion, where the four previous checks for one
 * found nothing to lose.
 *
 * ONE INBOUND EDGE SURVIVED AND WAS NEVER AT RISK. `conditional-probability`, a
 * node of `probability`, declares this one in its own `needs`; it stayed, so
 * `expandEdges` emits that edge and `composeAtlas` resolves it untouched. It is
 * also this promotion's whole yield, and it is expensive: that node declares this
 * concept and NOTHING else, so it is READY the moment this file ships — and it is
 * one of Rubneb's three ANCHORS, so the next run out of this area empties a slot
 * and pays a refill. armature.ts said the slot was safe "three or four deep" on
 * the strength of this concept being unwritten; that sentence had to be corrected
 * there, and the correction is this promotion's.
 *
 * ── THE THIRD CONCEPT, AND THE READY FIELD MEASURED RATHER THAN QUOTED ────
 *
 * `conditional-probability`, the forty-seventh promotion, and the THIRD node this
 * subject has taken in a row from directly above its own material.
 *
 * The field was recomputed from the tree rather than read out of the section
 * above, which every promotion from the fortieth on has had to repeat. 208 map
 * nodes before, 207 after; 91 authored concepts before, 92 after; 19 areas, 17
 * subjects, TWELVE ready before and THIRTEEN after — a ready node being one whose
 * every `needs` is `isTeachable` — and NONE floor-blocked, the thinnest area
 * holding a ready node being `functions` at ten against a floor of five. All ten
 * journeys read zero unwritten steps on route, as they have since 2026-11-18, so
 * route demand ranked nothing.
 *
 * ELEVEN OF THE TWELVE WERE UNDER A REFUSAL, each checked against the file that
 * records it rather than counted off the section above: the standing seven
 * (`graphs-of-functions`, `relations`, `linear-inequalities`, `complex-numbers`,
 * `supremum-and-completeness`, `constructions`, `non-euclidean-geometry`),
 * `word-problems` (the forty-third, on rulability), `eigenvalues` (refused by its
 * own host, ontology-matrices.ts, in two places), `combinatorial-identities` (the
 * forty-fifth, on rulability) and `sampling-and-bias` (the forty-sixth, on
 * rulability, the `word-problems` shape one layer up). So the choice was FORCED
 * for the third promotion running: exactly one unrefused node, and it was the one
 * the section above predicted it was leaving.
 *
 * THE OTHER TWO FACTORS AGREED, WHICH IS WORTH RECORDING BECAUSE THEY HAVE NOT
 * HAD THE CHANCE TO SINCE THE FORTY-SECOND. This node strands ZERO edges — it
 * declared `needs: ['counting-probability']` and nothing else, and the run before
 * had already authored that concept into this subject — and it had four
 * dependents, the most of anything unrefused. A forced choice that the ranking
 * would also have made is the one case where the ranking can be checked.
 *
 * ── THE CHAIN-WALK RAN OUT, AND THAT IS THIS PROMOTION'S REAL FINDING ─────
 *
 * atlas-uncertainty.ts has been recording a mechanism since the forty-fifth:
 * promoting an area's root hands the root position to whatever sat directly above
 * it, so a chain into an unwritten area can be walked one node per run, and each
 * run's yield is the next run's candidate. Three promotions did exactly that.
 *
 * It stops here, and the reason is that the rule was stated too widely. "Whatever
 * sat directly above it" is a chain-walk only while EXACTLY ONE node sits
 * directly above. `sample-spaces` and `counting-probability` each had one in-area
 * dependent; `conditional-probability` had THREE — `bayes-theorem`,
 * `random-variables` and `markov-chains` all name it and nothing else inside
 * `probability` — so its departure handed the root position to all three at once
 * and the root set GREW from one to three, the first growth that area has seen.
 * The cheap shape was never a property of the area. It was a property of the part
 * of the chain that happened to be a chain, and it ends at the first fork.
 *
 * WHAT DID KEEP PAYING IS THE OTHER HALF: a chain taken in order eventually costs
 * the area NOTHING, because the run before has always already moved the far end
 * of the only edge there was. Two stranded, then one, then none.
 *
 * AND FOUR DEPENDENTS BOUGHT TWO READY NODES, NOT FOUR, which is the first time
 * in this area those two numbers have differed. `bayes-theorem` names this
 * concept and nothing else. `random-variables` names it and `function-concept`,
 * written. `markov-chains` names it and `eigenvalues`, refused by its host; and
 * `causal-inference`, over in `statistics`, names it and `anova-and-design`,
 * unwritten and nine nodes deep. So the count of dependents is an UPPER BOUND on
 * the yield and every earlier promotion here got away with treating them as the
 * same number.
 *
 * ── THE FIELD THE NEXT RUN INHERITS, WHICH HAS TWO CANDIDATES AND A TRAP ──
 *
 * THIRTEEN ready, 0 floor-blocked, ELEVEN still refused — the list above is
 * unchanged, this promotion adding no refusal. Unrefused and available: TWO, and
 * both are this promotion's own yield.
 *
 *  - `bayes-theorem` (`probability`) — needs `conditional-probability` and
 *    NOTHING else, so filed here it strands ZERO edges, which is what this
 *    promotion also managed and nothing before the forty-second had. ONE
 *    dependent, `bayesian-inference`. Rulable: reversing a conditional from a
 *    base rate is a number, and the medical-test instance is the standard one.
 *  - `random-variables` (`probability`) — needs `conditional-probability` and
 *    `function-concept`, the latter authored in `functions-and-inverses`, so
 *    filed here it strands ONE edge into `PROBABILITY.links`. TWO dependents,
 *    `expectation` and `continuous-distributions`. Worth thinking about before
 *    assuming it is rulable: a random variable IS a function, and what can be
 *    asked for is a value of its distribution rather than the object itself.
 *
 * So the second factor says `bayes-theorem` and the third says
 * `random-variables`, which is the shape the forty-first promotion's header
 * described and the established order resolves — stranded edges before
 * dependents. BOTH are Rubneb ANCHORS, so either empties that slot; a factor
 * that adds the same work to both sides decides nothing and is recorded here
 * rather than argued.
 *
 * AND THE TRAP IS AN EDGE, WHICH IS WHY THIS SECTION ENDS ON IT.
 * `bayes-theorem` DECLARES `confusedWith: ['conditional-probability']`, with a
 * `because` calling it "the single most consequential confusion in the subject —
 * the prosecutor's fallacy and the medical-test error". An edge belongs to the
 * node that declares it, so this promotion could not touch that one and did not;
 * `expandEdges` still emits it, now from a node to an authored concept. But the
 * run that promotes `bayes-theorem` DELETES it, and nothing goes red, because
 * `interferes_with` constrains SELECTION rather than gating — the exact stranding
 * atlas.ts warns about and the forty-sixth promotion lost an `exercises` claim
 * to. The repair is available and cheap for once: both ends would be in THIS
 * ontology, so the edge becomes an ordinary entry in `EDGES` with a `rationale`,
 * which tests/atlas.mjs requires. That makes `bayes-theorem` the first candidate
 * on this map whose promotion would make an existing edge MORE expressible
 * instead of less, and it is a reason to prefer it beyond the second factor.
 *
 * ── FIDELITY IS `checked`, AND THE SHORTFALL RUNS BOTH WAYS FOR THE FIRST TIME ──
 *
 * The map node's pattern is carried verbatim, as every promotion since the fourth
 * has carried its own, and the node already declared `checked` — `expandNode`
 * sets fidelity from the presence of a `match` — so recognition is unmoved at 271
 * of 299. Widening or narrowing a pattern in the same change that adds material
 * moves the recognition figure and the written-concept count at once, with no way
 * afterwards to say which edit moved which.
 *
 * THE FIRST CONCEPT'S SHORTFALL IS RECALL AND THIS ONE'S IS BOTH, which is worth
 * saying plainly because that file calls underclaiming "the failure mode to
 * prefer" and this pattern does not have the luxury. `/\bconditional
 * probability\b/` reaches "Conditional probability", which is exactly this
 * concept, and ALSO "Conditional probability distribution" and "Conditional
 * probability table" — pages about a FUNCTION of a random variable and about
 * Bayesian networks. `random-variables` is a node of `probability` and unwritten,
 * so a learner on either page is offered this concept, which is its prerequisite
 * rather than its subject. That is an overclaim, it is the first in this file, and
 * it is defensible only in the weak sense that the concept offered is the one the
 * page rests on.
 *
 * WHAT IT MISSES IS A LIST, and each entry is at least partly this material:
 * "Independence (probability theory)", "Conditional independence", "Law of total
 * probability", "Chain rule (probability)". The obvious widenings are both wrong
 * and worse than the gap — `/\bindependence\b/` claims the linear-algebra and
 * set-theory senses of the word, and `/\bconditional\b/` claims conditional
 * expectation, conditional convergence and conditional statements in logic, which
 * are three authored subjects away from here.
 *
 * AND THE SECOND ALTERNATIVE IS DEAD, WHICH IS THE SECOND TIME IN THIS FILE'S
 * THREE PATTERNS. `independence \(probability\)` can never match: the alternation
 * is wrapped in `\b(...)\b` and the alternative ends in a literal `)`, and a `\b`
 * after a non-word character needs a word character next. That is identical to
 * `sample-spaces`' `event \(probability theory\)`, one concept down, found the
 * same way — by testing the pattern rather than reading it. Finding the same hole
 * in the next node up the same chain is what turns one mistake into a shape worth
 * sweeping the atlas for, and the sweep is still a separate change.
 *
 * THIS ONE IS DEAD TWICE OVER, which the first instance was not, and the
 * difference matters to whoever repairs them. There the author had a real title
 * and one `\b` defeated it, so dropping the `\b` revives it. Here the article is
 * "Independence (probability theory)", so the alternative is wrong about the
 * TITLE as well as unreachable and repairing the bracket would leave it dead.
 * tests/concepts-logic.mjs asserts both facts, so the commit that fixes patterns
 * is told which of the two cases each one is.
 *
 * REPAIRED 2026-12-29, with every other pattern of this shape: `(?!\w)` for the `\b`.
 * The title is right now too.
 *
 * ── WHAT IS NOT HERE, WHICH IS A BOUNDARY RATHER THAN A BACKLOG ───────────
 *
 * REVERSING A CONDITIONAL WITHOUT THE OVERLAP IN HAND. That is `bayes-theorem`,
 * the node directly above, and the boundary is sharper than "harder cases of the
 * same thing": the material below computes P(A|B) = 6/55 and P(B|A) = 3/5 from
 * the SAME overlap of 6, which is the asymmetry demonstrated rather than
 * asserted. What it never does is get one from the other, because that needs the
 * base rate and a partition of the space — and the reason to hold the line there
 * is that the error Bayes exists to prevent is produced by believing the two
 * conditionals are one quantity, so the fact has to be met before the formula
 * that exploits it. The interference edge the node above declares says the same
 * thing in the graph.
 *
 * THE LAW OF TOTAL PROBABILITY. One line from the multiplication rule and a
 * partition, and genuinely useful — it is also exactly what `bayes-theorem`
 * needs, so it belongs with it rather than here. The second point adds across
 * TWO paths of one tree, which is the special case where the partition is a
 * single draw's outcomes, and it is named there as what it is rather than as the
 * general law.
 *
 * CONDITIONAL EXPECTATION AND CONDITIONAL DISTRIBUTIONS. Both attach a NUMBER to
 * each outcome first, so both wait on `random-variables`, exactly as the
 * hypergeometric distribution did for the concept below. The pattern overclaims
 * one of their article titles, which is recorded above and is not repaired here.
 *
 * INFINITE AND CONTINUOUS SPACES. Equally likely outcomes stop existing there, so
 * `|A and B| / |B|` has no analogue — but `P(A and B) / P(B)` does, which is why
 * the first point derives the second form from the first instead of mentioning
 * it. That is the one place this concept reaches past the subject's own floor,
 * and it reaches with a definition rather than with an example.
 *
 * ── WHY EVERY TASK IS `evaluate`, AND WHAT THE NINE ARE MADE OF ───────────
 *
 * Nine tasks, three on each point, all nine `evaluate` and every one settled by
 * exact arithmetic with no worker — the property both concepts below hold, for
 * the reason both give: a subject whose prerequisites are a list and a count sits
 * low enough that a worker outage must not wall it off.
 *
 * THE REFERENCE CHECK IS THE CONCEPT BELOW'S WITH THE DENOMINATOR TAKEN AWAY.
 * There every one of the nine answers was a count of committees or such a count
 * over the 220 there are, so `220 x reference` was a whole number nine times out
 * of nine. Here it is whole FOUR times and not whole five, and neither number is
 * arbitrary:
 *
 *  - NOT ONE of the nine answers with a count, where that concept had exactly
 *    three. All nine lie in [0, 1]. Every count this concept uses is supplied in
 *    a prompt as the concept below's work, and the only move it owns is choosing
 *    a denominator — so a tenth task answering with a count would mean a count
 *    was being asked for its own sake.
 *  - THE FOUR with `220 x reference` whole are the questions still asked inside
 *    the committee space: 6/55 twice, 3/5, and the 1/22 the chain reproduces. The
 *    FIVE that are not are asked in a space that is not the committee draw at
 *    all — an ordered run of three (1320), a pair (66), a draw WITH replacement
 *    (144), and two products of probabilities which are not event counts over
 *    anything (16, 968). That is "conditioning replaces the space" as a property
 *    of the answers rather than of the prose.
 *
 *     k/m                        the overlap over the CONDITION, not the space
 *     (k/n)/(m/n)                the same conditional from two probabilities
 *     (a/p)*(b/q)*(c/r)          one conditional factor per draw
 *     (a/p)*(b/q) + (c/p)*(d/q)  two paths: multiply along, add across
 *     (a/n)*(b/n)                the independence test's right-hand side
 *     (a/p)*(a/p)                the same factor twice, which is independence
 *
 * THREE EXPRESSIONS ARE EACH ASKED TWICE AND IN EVERY CASE THE TWO ANSWERS
 * DIFFER, which inverts the device the concept below used three times. There
 * three pairs of the same shape AGREED and the agreement was the content; here
 * the content is that moving one number changes the answer. `k/m` goes 6/55 then
 * 3/5, which is the asymmetry of conditioning with the numerator held fixed; the
 * chain goes 1/22 then 7/66, which is the conditioning tracking WHICH type left
 * rather than merely that one did; the product test goes 1/16 then 7/968, which
 * is the test failing narrowly and then structurally.
 *
 * AND EXACTLY ONE PAIR DOES AGREE, ACROSS TWO DIFFERENT SHAPES, which is where
 * the older device still applies: `k/m` at (6, 55) and `(k/n)/(m/n)` at
 * (6, 55, 220) are both 6/55, because |A and B| / |B| and P(A and B) / P(B) are
 * ONE definition with the old space divided out. Two shapes one answer, where
 * every same-shape pair gives two answers — so both the agreement and the
 * disagreements carry a claim, and nine distinct references would have been the
 * fault rather than the target.
 *
 * NO `transform_to_form`. There is no demand of algebraic shape here; 6/55 is
 * asked because it is how likely the committee is, not because of how the number
 * should be written. The gap the concept below records is unchanged —
 * `maxDenominatorDegree` bounds a DEGREE rather than a denominator, so a
 * probability cannot be required in lowest terms — and `exactValue` ruling both
 * forms correct is the right ruling for an `evaluate`.
 *
 * NO `counterexample` AND NO `justify`, the second being the live loss again. The
 * `justify` asks here are the three the worked examples carry and no task can:
 * why the restricted outcomes are still equally likely, why the paths may be
 * added, and why disjointness is not independence. What stands in for the last of
 * those is the one task whose ANSWER is the argument — 7/968 is worth computing
 * only because it is not zero.
 *
 * NO `domainConditions` ON ANY OF THE NINE. Every denominator is a pool size, an
 * event count given in the prompt, or the size of the space; none is a declared
 * variable that could be zero. Worth one sentence rather than none, because this
 * is the first concept in the subject whose denominators are not all the same
 * number, so the check had to be made per task instead of once.
 *
 * ── THE FOURTH CONCEPT, AND THE READY FIELD MEASURED RATHER THAN QUOTED ───
 *
 * `bayes-theorem`, the forty-eighth promotion, and the fourth consecutive node
 * off this one chain. Read THIS section for the field, not the three above it.
 *
 * The field was recomputed from the tree, which every promotion from the fortieth
 * on has had to repeat because the brief's list is a 2026-11-15 snapshot and is
 * wrong. BEFORE: 207 map nodes, 92 authored, 19 areas, 17 subjects, THIRTEEN
 * ready — a ready node being one whose every `needs` is `isTeachable` — and 0
 * floor-blocked, the thinnest area holding a ready node being `algebra-
 * foundations` at five nodes with eleven departures declared. ELEVEN of the
 * thirteen were refused, which the section above enumerates and which this
 * promotion adds none to, so the field came down to TWO: this node and
 * `random-variables`.
 *
 * WHY THIS ONE OF THE TWO, AND THE THIRD FACTOR POINTED THE OTHER WAY. The
 * established order is stranded edges, then dependents. `bayes-theorem` declared
 * `conditional-probability` and nothing else and so stranded ZERO — the run
 * before had authored that concept into this very subject — where
 * `random-variables` also names `function-concept`, written in
 * `functions-and-inverses`, and would strand one into `PROBABILITY.links`. On
 * dependents it loses: one against two. Both are Rubneb anchors, so that factor
 * adds the same work to both sides and decides nothing, which is recorded rather
 * than argued.
 *
 * AND THERE WAS A FOURTH REASON, WHICH IS THE ONE THAT ACTUALLY MATTERED. This
 * node DECLARED the `confusedWith` against `conditional-probability` — the
 * prosecutor's fallacy and the medical-test error, called the most consequential
 * confusion in the subject by its own `because`. `expandEdges` turns that into an
 * `interferes_with`, so deleting the node DELETES the edge and nothing goes red,
 * because interference constrains selection rather than gating. Promoting it
 * therefore either destroys that edge or makes it MORE expressible, and here it
 * is the latter: both ends land in this ontology, so the edge is an ordinary
 * `EDGES` entry. No other candidate on the map offered that, it is the first
 * `confusedWith` in the build to survive its declaring node's promotion, and it
 * survived only because the chain was taken in ORDER, lower end first. Had
 * `conditional-probability` been authored into any other subject, the edge would
 * have been inexpressible rather than unwritten — the fate
 * `counting-probability`'s `exercises` claim met at the forty-sixth. That is a
 * scheduling fact about promotions and is the durable part.
 *
 * ── WHAT THIS PROMOTION COST AND YIELDED, WHICH ARE NOT THE SAME NUMBER ───
 *
 * AFTER: 206 map nodes, 93 authored, 19 areas, 17 subjects, TWELVE ready, 0
 * floor-blocked. It spent one and made NONE, which is the first zero yield in
 * this area and the sharpest case the "dependents are an upper bound" rule has
 * had: this node had exactly ONE dependent anywhere, `bayesian-inference`, that
 * node is in `statistics` rather than here, and it also names
 * `maximum-likelihood`, unwritten. One inbound edge, zero ready nodes.
 *
 * SO A PROMOTION CAN STRAND NOTHING AND UNLOCK NOTHING AT ONCE, and the two
 * measures are independent rather than correlated. Three promotions in this area
 * had cheapness and yield move together and it was a coincidence of a chain.
 *
 * THE ROOT SET SHRANK, three to TWO, which atlas-uncertainty.ts records as the
 * seventh root-set outcome in that file and the first shrink. Same fact from the
 * other side: nothing in `probability` named the departing node, so nothing
 * inherited its place. The durable rule is that the set changes size by the
 * number of in-area dependents minus one, and three, one and zero have now all
 * happened.
 *
 * ── THE FIELD THE NEXT RUN INHERITS, WHICH IS A SINGLE CANDIDATE ──────────
 *
 * TWELVE ready, 0 floor-blocked, ELEVEN still refused and the list above
 * unchanged. Unrefused and available: ONE.
 *
 *  - `random-variables` (`probability`) — needs `conditional-probability`, now
 *    the third concept here, and `function-concept`, authored in
 *    `functions-and-inverses`. Filed here it is an ordinary `needs` for the
 *    first and strands the second into `PROBABILITY.links`, which would be that
 *    list's fourth entry and the first it has gained since the forty-sixth. TWO
 *    dependents, `expectation` and `continuous-distributions`, and it is the
 *    other root of this area. It is NOT a Rubneb anchor hazard in the way the
 *    last two were: it is already an anchor, so taking it empties that slot a
 *    THIRD time in three promotions, and armature.ts says plainly that there is
 *    no fallback left once `markov-chains` is spent — whoever takes it has to
 *    choose on the region's `because` with nothing in the area that preserves
 *    the reading. That is the real cost and it is larger than an edge.
 *
 * RULABILITY IS THE QUESTION TO SETTLE BEFORE ASSUMING IT, and the forty-seventh
 * header raised it without answering it. A random variable IS a function from
 * outcomes to numbers, so "write down the random variable" is a `state` task and
 * this build has no verifiable kind for one. What CAN be asked is a VALUE: the
 * probability that X takes a particular value, an expectation once that concept
 * exists, a distribution evaluated at a point. The fourth idea of this subject
 * is the hypergeometric distribution's formula in all but name, which this
 * file's own boundary section defers to that node precisely because a
 * distribution is the FUNCTION rather than any of its values. So the material is
 * there and the risk is the opposite of `combinatorial-identities`' — not that
 * nothing can be asked, but that what can be asked is indistinguishable from the
 * concept below it. Somebody should decide that deliberately rather than
 * discover it after authoring nine tasks.
 *
 * AND IF IT IS REFUSED, THE FIELD IS EMPTY. Twelve ready, eleven refused, one
 * candidate: a refusal here leaves no unrefused ready node anywhere on the map
 * for the first time since the promotion run began, and the next run's job
 * becomes overturning a recorded refusal rather than authoring. `eigenvalues` is
 * the one to look at first — four dependents, refused by its own host in
 * ontology-matrices.ts rather than on rulability — and the SHAPE-vs-MOVE test is
 * how the earlier refusals were overturned. That is a measurement and not a
 * recommendation.
 *
 * ── THE FIFTH CONCEPT, AND THE READY FIELD MEASURED RATHER THAN QUOTED ────
 *
 * `random-variables`, the forty-ninth promotion, and the only candidate the
 * section above left. Read THIS section for the field, not the four above it.
 *
 * The field was recomputed from the tree rather than taken from that section.
 * BEFORE: 206 map nodes, 93 authored, 19 areas, 17 subjects, TWELVE ready — a
 * ready node being one whose every `needs` is `isTeachable` — and 0
 * floor-blocked, the thinnest area holding a ready node being
 * `algebra-foundations` at five nodes with eleven departures declared. ELEVEN of
 * the twelve were refused, which the sections above enumerate and which this
 * promotion adds none to, so the field came down to ONE and the choice was made
 * for this run before it started. The eleven are `linear-inequalities`,
 * `word-problems`, `complex-numbers`, `graphs-of-functions`, `constructions`,
 * `non-euclidean-geometry`, `supremum-and-completeness`, `eigenvalues`,
 * `relations`, `combinatorial-identities` and `sampling-and-bias`; the
 * measurement agreed with the list above it in every entry, which is the first
 * time a run has recomputed the field and found the previous header exactly
 * right.
 *
 * ── THE RULABILITY QUESTION THE SECTION ABOVE DEFERRED, ANSWERED ──────────
 *
 * The forty-eighth raised it and declined to settle it, correctly: "somebody
 * should decide that deliberately rather than discover it after authoring nine
 * tasks". The worry was not that nothing could be asked but that what could be
 * asked would be INDISTINGUISHABLE from the concepts below — a random variable
 * IS a function from outcomes to numbers, "write down the random variable" is a
 * `state` task and this build has no verifiable kind for one, and the values
 * that can be asked for are probabilities, which is what the three concepts
 * below already ask for.
 *
 * THE ANSWER WAS ALREADY WRITTEN IN THIS FILE AND NOBODY HAD NOTICED. The first
 * concept's second point computes TWO answers for "exactly two heads" — 3/8 in
 * the eight-sequence space and 1/4 in the space that records only the heads
 * count — and says the wrong one is the one whose outcomes were never equally
 * likely, without saying WHICH. That four-outcome space is the set of values of
 * the heads count, which is to say it is this concept's object seen from below,
 * and the reason it cannot be divided in is that its outcomes have preimages of
 * sizes 1, 3, 3 and 1. The first concept records the disagreement and calls it
 * information loss. It cannot settle it, because settling it needs the four
 * probabilities, and four probabilities attached to the values of a rule is a
 * DISTRIBUTION. So the fifth concept finishes an argument the first one opened
 * and left open on purpose.
 *
 * THAT MAKES THE THREE MOVES SEPARABLE FROM EVERYTHING BELOW, which is the
 * actual test and not "is a number produced":
 *
 *  - THE PREIMAGE. "X = 2" is a condition on a number and a probability can only
 *    be assigned to a SUBSET of the space, so the move is to read the rule
 *    backwards and collect the sequences it sends to 2. Nothing below does this:
 *    there the event arrives already described in words ("exactly one new
 *    member") and the work is counting it. Here the event arrives as a value of a
 *    function somebody CHOSE, and the work is recovering the set. The space is
 *    deliberately eight sequences written out, so that the counting is not the
 *    content.
 *  - THE WHOLE TABLE, AND THE OBLIGATION THAT IT ADD TO 1. Every question in the
 *    three concepts below produces ONE number. This one's object is four numbers
 *    at once, and the total is a check no lower concept has: it is forced,
 *    because X is a FUNCTION and therefore sends each sequence to exactly one
 *    value, so the preimages partition the space. That is where
 *    `function-concept` is load-bearing rather than decorative, and the second
 *    place is TTT — a second variable in the worked example needs a value there
 *    or it is not a function on this space at all.
 *  - THE COLLAPSE. A function of a random variable is a random variable, and its
 *    table is got by ADDING the probabilities of the values it merges. That
 *    arithmetic is on probabilities already in hand; no counting can produce it
 *    and no question below can ask for it, because below there is no table to
 *    merge entries of. It is the move that most sharply is not the concept
 *    underneath.
 *
 * SO THE VERDICT IS PROMOTE, and the thing that would have made it a refusal is
 * worth naming: had the material been set on the club, every task would have
 * been a count over 220 with a letter X written in front of it, which is exactly
 * the indistinguishability the section above feared. The setting is what made
 * the difference, not the subject matter.
 *
 * ── WHAT THIS PROMOTION COST AND YIELDED ──────────────────────────────────
 *
 * AFTER: 205 map nodes, 94 authored, 19 areas, 17 subjects, TWELVE ready, 0
 * floor-blocked. It spent one and made ONE — `expectation` — so the ready COUNT
 * is unchanged at twelve while its MEMBERSHIP turned over, which has not happened
 * before in this area and is exactly the shape the "assert by name, never by
 * length" rule exists for. A run that checked only the number would conclude the
 * promotion changed nothing about what is authorable.
 *
 * TWO NODES NAMED THE DEPARTING ONE AND ONLY ONE OF THEM BECAME READY, which is
 * the "dependents are an upper bound on yield" rule biting again.
 * `continuous-distributions` also names `definite-integral`, which is a node of
 * `integration` and unwritten, so it is not ready and will not be until calculus
 * is authored. Worth stating because it is the obvious thing to get wrong here:
 * a dependent whose other prerequisite is unwritten is NOT yield, and the
 * difference is invisible in a dependent count.
 *
 * IT STRANDED ONE EDGE, WHICH ENDS A RUN OF TWO ZEROES. The node declared
 * `needs: ['conditional-probability', 'function-concept']`. The first is a
 * concept of this ontology and so is an ordinary `EDGES` entry; the second is
 * `functions-and-inverses`, so that edge cannot live here at all —
 * `ontologyProblems` refuses an edge naming a concept its ontology lacks — and
 * it is `PROBABILITY.links`' FOURTH entry, the first that list has gained since
 * the forty-sixth. The two promotions before this one cost the area nothing
 * because they came up a chain whose lower end the run before had always already
 * moved; this one comes off the chain sideways and the saving stops. That is the
 * limit of "a chain taken in order eventually costs nothing": it costs nothing
 * while you stay ON the chain.
 *
 * NO `confusedWith` WAS AT RISK, checked rather than assumed. The node declared
 * none, so there was no `interferes_with` for `expandEdges` to be emitting and
 * nothing for this promotion to destroy in silence — unlike the forty-eighth,
 * which had to rescue one. It declared no `exercises` and no `encompasses`
 * either. All four fields were read off the node before it was deleted, because
 * three of them strand without anything going red.
 *
 * THE ROOT SET GREW FROM TWO TO THREE, which is an eighth root-set outcome for
 * atlas-uncertainty.ts and the second growth it records. `markov-chains` was a
 * root and still is; the departing node had TWO in-area dependents and both
 * inherited its position, so `expectation` and `continuous-distributions` join
 * it. The rule the forty-eighth promotion wrote down holds unchanged — the set
 * changes size by (in-area dependents) minus one, and +1, 0, +2 and −1 have now
 * all happened — and the point worth keeping is that the set grew while the
 * READY count held, so the two measures move independently. Being a root says
 * nothing about being authorable; `continuous-distributions` is a root and is
 * not ready.
 *
 * ── THE FIELD THE NEXT RUN INHERITS, WHICH IS A SINGLE CANDIDATE AGAIN ────
 *
 * TWELVE ready, 0 floor-blocked, ELEVEN still refused and the list above
 * unchanged. Unrefused and available: ONE, and it is this promotion's own yield.
 *
 *  - `expectation` (`probability`) — needs `random-variables`, now the fifth
 *    concept here, and `sigma-notation`, authored in `functions-and-inverses`.
 *    Filed here it strands ONE, which would be `PROBABILITY.links`' fifth entry
 *    and the second consecutive promotion to add to that list. TWO dependents
 *    (`variance-and-covariance`, `law-of-large-numbers`). It is a Rubneb ANCHOR,
 *    so taking it empties that slot for the FOURTH time in four promotions, and
 *    the refill this run used — `variance-and-covariance` — is one of its two
 *    dependents and would still be a node, so the refill is available again.
 *    Plainly rulable: a weighted average is a number, and the distribution it
 *    averages over is now written down rather than assumed. The one thing to
 *    settle first is the opposite of this run's question — not whether anything
 *    can be asked, but whether the nine tasks would be arithmetic over a table
 *    the fifth concept supplies, which would make it this concept with a sum in
 *    front of it. The answer is probably LINEARITY, which is a fact about
 *    expectation that no table of one variable can state.
 *
 * SO THE WARNING THE SECTION ABOVE GAVE STILL STANDS ONE PROMOTION LATER: if
 * `expectation` is refused there is no unrefused ready node anywhere on the map
 * and the next run's job becomes overturning a recorded refusal rather than
 * authoring. `eigenvalues` remains the one to look at — four dependents, refused
 * by its own host in ontology-matrices.ts rather than on rulability — and that
 * is a measurement rather than a recommendation.
 *
 * AND THE ARMATURE NOTE'S "NO FALLBACK LEFT" IS NOT TRUE, which is this run's
 * second correction to a predecessor. armature.ts said that the next time
 * Rubneb's slot emptied there would be nothing to name, having ruled out the
 * distributions, the limit theorems, `stochastic-processes` and
 * `measure-theoretic-probability`. That is seven of the nine non-anchor nodes
 * and the enumeration never reached the other two. `variance-and-covariance` is
 * E[(X − μ)²] — an expected value, which is what the region's own `because` says
 * the swamp is always computing — and it is the refill this promotion used. The
 * lesson is narrower than "the note was wrong": an exhaustive-sounding
 * enumeration that rules out CATEGORIES has to be checked against the node list,
 * because a category sweep silently misses whatever belongs to no category it
 * named.
 *
 * ── THE SETTING IS THE FIRST CONCEPT'S COIN, AND THAT IS THE ARGUMENT ─────
 *
 * The three concepts between this one and the first are set on twelve club
 * members and 220 committees, and the fourth dropped the club for a screening
 * test. This one goes back to three coin tosses and the eight sequences, which is
 * the FIRST return to an earlier concept's setting in the subject and is not
 * nostalgia.
 *
 * TWO REASONS, AND THE SECOND IS THE LOAD-BEARING ONE. The first is that the
 * argument this concept finishes was opened on that space: the 3/8-against-1/4
 * disagreement is about those eight sequences and the four heads-counts, so
 * settling it anywhere else would be settling a different question. The second
 * is the boundary against `counting-probability`. On the club every preimage
 * would be a binomial coefficient and every task a count over 220, and the
 * content would be the counting with a letter X in front of it — which is
 * precisely the indistinguishability the rulability question feared. Eight
 * sequences printed in full means the preimage can be COLLECTED by eye, so the
 * only thing a learner can be doing is the move this concept is about.
 *
 * SO THE CLUB'S ABSENCE HERE IS THE SAME BOUNDARY THE FOURTH CONCEPT DREW AND
 * THE OPPOSITE DIRECTION. There the club had to go because its overlaps are
 * countable and a reversal is only needed when they are not. Here it has to go
 * because its preimages are countable and nothing else, and a concept whose
 * content is "which set is this" must not be set where finding the set is the
 * hard part.
 *
 * ── FIDELITY IS `checked`, AND THE SHORTFALL IS THE PLURAL ────────────────
 *
 * The map node's pattern and its `terms` as the hint, carried across unchanged,
 * as every promotion since the fourth has done. `expandNode` sets fidelity from
 * the presence of a `match`, so recognition is unmoved at 271 of 299 — the
 * denominator is 206 nodes plus 93 concepts before and 205 plus 94 after, which
 * is why it does not move either. Widening a pattern in the same change that adds
 * material moves the recognition figure and the written-concept count at once,
 * with no way afterwards to say which edit moved which, so the pattern is left
 * exactly as the node had it.
 *
 * `/\brandom variable\b/i` REACHES THE SINGULAR AND NOTHING PLURAL, and that is
 * the whole of its recall gap. "Random variable" is the article and it is this
 * concept; "Discrete random variable" is this concept more narrowly. Every
 * naturally-plural title in the area is unreachable — "Random variables",
 * "Algebra of random variables", "Convergence of random variables", "Sum of
 * normally distributed random variables" — because the trailing `\b` sits
 * between `variable` and the `s` that follows it, where both sides are word
 * characters and no boundary exists.
 *
 * THAT IS THE THIRD SIGHTING OF THE SAME `\b` SHAPE IN THIS FILE AND THE FIRST
 * THAT IS NOT A DEAD ALTERNATIVE. `sample-spaces` carries
 * `event \(probability theory\)` and `conditional-probability` carries
 * `independence \(probability\)`, and both can never match anything because an
 * alternative ending in a literal `)` cannot be followed by a word boundary.
 * Here the boundary does not kill the pattern — the one title that matters is
 * singular — it only costs the plural family. So the file now holds both failure
 * modes of one construction, which is worth saying because the repair differs:
 * those two want the `\b` moved or dropped, and this one wants `s?` before it.
 * tests/concepts-logic.mjs asserts the plural misses by name, so the day somebody
 * sweeps the atlas for this shape the assertion goes red and names what changed.
 *
 * AND THE OVERCLAIM IS ONE TITLE AND IS THE SAME SHAPE AS THE THIRD CONCEPT'S.
 * "Continuous random variable" matches, and this concept is discrete throughout:
 * eight outcomes, a table of four entries, and no density anywhere. A learner on
 * that page is offered this concept, which is `continuous-distributions`'
 * prerequisite rather than its subject — defensible only in the weak sense the
 * third concept's note already admits about "Conditional probability
 * distribution", and recorded for the same reason, that an overclaim is invisible
 * from the inside.
 *
 * AUTHORING THIS MAKES THE THIRD CONCEPT'S OVERCLAIM REPAIRABLE AND THE REPAIR IS
 * NOT DONE HERE. That note says `/\bconditional probability\b/` wrongly reaches
 * "Conditional probability distribution" and "Conditional probability table",
 * pages about a FUNCTION of a random variable, and that the gap could not be
 * closed because `random-variables` was unwritten — so narrowing would have left
 * those pages with no concept at all. There is now a concept about distributions
 * for them to reach. The repair is two edits in one change, a negative lookahead
 * on the third concept's pattern and a widening here, and it belongs in a commit
 * that moves no material, for the reason given above.
 *
 * ── WHAT IS NOT HERE, WHICH IS A BOUNDARY RATHER THAN A BACKLOG ───────────
 *
 * EXPECTATION. The node directly above, and the boundary is sharp rather than one
 * of depth: everything below produces the TABLE and stops. A weighted average
 * collapses the table to one number and needs `sigma-notation` to write, and the
 * fact that makes it worth having — E(X + Y) = E(X) + E(Y) whether or not the two
 * are independent — is about two variables at once, where nothing below has a
 * second variable on the page at the same time as the first. The third point's Y
 * is a function OF X rather than a second variable beside it, which is the
 * distinction that keeps the line clean.
 *
 * THE NAMED DISTRIBUTIONS. The table in the second point is the binomial with
 * three trials and a fair coin, and the name is absent deliberately: a named
 * distribution is a FAMILY indexed by its parameters, and what is built below is
 * one member of one family by collecting preimages. `discrete-distributions` is
 * three nodes up and needs `variance-and-covariance` and `binomial-theorem`
 * first. Naming it here would promise a mechanism from an instance, which is the
 * trade the second concept's note made about the hypergeometric and is the same
 * trade.
 *
 * CONTINUOUS VARIABLES AND DENSITY. A random variable on an interval has
 * P(X = c) = 0 at every single value, so the table — the one object this concept
 * is about — does not exist there and a density takes its place. That is not a
 * harder version of this: it is the case where this concept's central object is
 * identically zero, which is why `continuous-distributions` waits on
 * `definite-integral` and not merely on this.
 *
 * JOINT AND CONDITIONAL DISTRIBUTIONS AS OBJECTS. The third point computes the
 * conditional distribution of X given at least one head, and that is deliberate
 * and bounded: it is there as the CONTRAST that shows why merging values needs no
 * renormalisation and discarding outcomes does. What is not here is the
 * conditional distribution as a thing with its own algebra, or any second
 * variable to be joint WITH, both of which need `joint-distributions` five nodes
 * up. One worked contrast is not a topic.
 *
 * THE INDICATOR TRICK AND ANY OTHER VARIABLE WORTH A NAME. An indicator is the
 * random variable whose table is 1 minus p and p, and it is the cheapest example
 * in the subject — which is exactly why it is not here. Its preimage is the event
 * itself, so collecting it teaches nothing, and the whole content of the first
 * point is that collecting is a move.
 *
 * ── WHY EVERY TASK IS `evaluate`, AND WHAT THE NINE ARE MADE OF ───────────
 *
 * Nine tasks, three on each point, all nine `evaluate` and every one settled by
 * exact arithmetic with no worker — the property all four concepts below hold,
 * for the reason they give: a subject sitting this low must not be walled off by
 * a worker outage.
 *
 * NO `state` TASK, WHICH IS THE REFUSAL THE RULABILITY QUESTION WAS ABOUT. "Write
 * down the random variable" is the natural first question about this concept and
 * it is a `state`, which `TaskKind` declares unverifiable — so asking it would
 * produce a chain that cannot become evidence and would raise
 * `chainsWithNoRuling`. What is asked instead is always a VALUE the table
 * decides: a preimage's probability, a total, a merged entry, a renormalised
 * entry. The object is taught in the worked examples, where telling is honest,
 * and only its values are graded.
 *
 * THE DENOMINATOR IS 8 IN EVERY TASK AND IS WRITTEN AS `u*v*w` IN THREE OF THEM.
 * That triple is the first concept's `a*b*c` at (2, 2, 2) with different letters,
 * and the repetition is the point rather than laziness: the space has not
 * changed, and the three tasks that write it out are the three where a learner
 * might otherwise divide by 4. Everywhere the space is not in question it is the
 * literal `n = 8`.
 *
 *  - EIGHT of the nine lie in [0, 1] and ONE does not. 3 is the ratio of the most
 *    likely entry to the least, and a ratio of two probabilities is not a
 *    probability — the same category the fourth concept's odds ratio 18 belongs
 *    to, and the second such reference in these subjects.
 *    tests/concepts-logic.mjs asserts the count is exactly one, as that concept's
 *    group does, so the exception cannot spread quietly.
 *  - NOT ONE of the nine is a count, which is the property the two concepts above
 *    also hold. Every count in the material — the preimage sizes 1, 3, 3, 1, the
 *    four sequences behind T = 1, the seven behind X at least 1 — is in a worked
 *    example, and each task divides rather than counts.
 *  - ONE reference is exactly 1, and it is a PROBABILITY and not a count. It is
 *    the total of the table, which is the second point's whole content, and it is
 *    the first reference in these subjects that is 1 for a reason rather than by
 *    arithmetic accident.
 *  - NO GIVEN IS REPEATED, inside this concept or against the thirty-six tasks
 *    below it. The subject has six expressions asked at more than one
 *    substitution and this promotion adds none, which is deliberate: the fourth
 *    concept's group asserts a ranking over exactly those six, and a seventh
 *    would have made that assertion this promotion's business for no teaching
 *    gain.
 *
 * TWO DIFFERENT SHAPES AGREE ON 3/4 AND THE AGREEMENT IS THE TEACHING. `(q+r)/n`
 * in the second point and `q/n + r/n` in the third give the same number because
 * they are the same event: "X is 1 or 2" and "Y is 1" are one subset of the eight
 * sequences under two descriptions, which is what it MEANS for Y to merge two
 * values of X. The fourth concept had three shapes agree because a theorem has
 * forms; this is two shapes agreeing because a set has two names.
 *
 * NO `transform_to_form`, NO `counterexample`, NO `justify`, and no
 * `domainConditions` on any of the nine, for the reasons the four concepts below
 * give. One addition: `1 - p/n` appears inside a DENOMINATOR in the ninth task,
 * which is the first time a complement has been divided by in these subjects, and
 * it cannot vanish — `p < n` at the one substitution used, and a complement of
 * probability 0 would be conditioning on an impossible event, which is undefined
 * rather than merely awkward. Checked on the task rather than declared as a
 * domain condition, because the expression is fine and only a substitution could
 * break it.
 *
 * ── THE ONE STRANDED EDGE, AND THE FOUR SILENT LOSSES CHECKED FOR ─────────
 *
 * The node declared `needs: ['conditional-probability', 'function-concept']`.
 * The first is a concept of this ontology and is an ordinary `EDGES` entry. The
 * second is `functions-and-inverses`, so it is `PROBABILITY.links`' fourth entry
 * — filed in the area that OWNED the departing node, which is the established
 * rule — and it GATES immediately, because both ends have material.
 *
 * THE FOUR FIELDS THAT STRAND WITHOUT ANYTHING GOING RED were each read off the
 * node before it was deleted, and all four were empty: no `confusedWith` (so no
 * `interferes_with` for `expandEdges` to lose), no `exercises` and no
 * `encompasses` (so no credit edge to lose), and no second cross-subject `need`.
 * Saying "all four were empty" is worth a line because the forty-sixth promotion
 * lost an `exercises` claim to this mechanism and the forty-eighth had to rescue
 * an `interferes_with`, and in neither case would a suite have noticed.
 *
 * THE CREDIT EDGE THIS CONCEPT DECLARES SKIPS ITS OWN PREREQUISITE, which is a
 * first in the subject and is argued in the `EDGES` entry rather than here. In
 * one line: it credits `sample-spaces`, two concepts down, because every division
 * in the material is in that concept's space under that concept's licence — and
 * it does NOT credit `conditional-probability`, which gates it, because exactly
 * one of nine tasks conditions anything.
 *
 * ── THE SIXTH CONCEPT, AND THE READY FIELD MEASURED RATHER THAN QUOTED ────
 *
 * `expectation` was the SINGLE unrefused ready node on the map, so the choice
 * was forced and the fiftieth promotion's work was the question the forty-ninth
 * deferred: is this concept distinguishable from the one below it, or is it that
 * concept with a sum in front of it? The predecessor guessed LINEARITY and the
 * guess was right, with one addition it did not reach.
 *
 * THE VERDICT IS PROMOTE, AND THE ARGUMENT IS THAT TWO OF THE THREE MOVES CANNOT
 * BE STATED BY A TABLE OF ONE VARIABLE AT ALL.
 *
 *  - THE WEIGHTED TOTAL is the move that IS arithmetic over the fifth concept's
 *    table, and on its own it would have been the refusal. What rescues it is
 *    that it produces a new KIND of number — 12/8 is outside [0, 1] and is
 *    measured in heads rather than in chance, which no quantity in the five
 *    concepts below is — and that the weights are provably doing work. The
 *    proof is the sharp part: X and T take the SAME four values on the same
 *    eight sequences, so any method reading only the value list must give them
 *    the same answer, and their expectations are 12/8 and 11/8. The first two
 *    tasks are therefore ONE EXPRESSION AT TWO SUBSTITUTIONS, with the values
 *    written in as literals so that nothing a learner can see distinguishes the
 *    questions. Every other shared-expression pair in these subjects is a pair
 *    because the two AGREE; this is the first where disagreeing is the content.
 *  - LINEARITY cannot be stated by that table. E[aX + b] = aE[X] + b is a claim
 *    about a FAMILY of rules, and its proof is `sigma-notation`'s third point
 *    twice over plus the fifth concept's forced total of 1 — so the shortcut is
 *    standing on the partition, and against a conditioned table totalling 7/8 it
 *    would give aE[X] + 7b/8 and be false. The boundary is where it earns its
 *    keep: on Y = |2X - 3| the shortcut returns |2(12/8) - 3| = 0 while
 *    E[Y] = 12/8, and 0 is not merely wrong but OUTSIDE the range of Y, which is
 *    1 or 3 on every one of the eight sequences. A fault catchable before any
 *    arithmetic is done.
 *  - ADDITIVITY is the one that settles the question. E[X + T] = E[X] + E[T]
 *    needs TWO variables side by side, and the fifth concept has none — its Y is
 *    a function OF X and carries no information X does not. The subject's own
 *    `covers` had already recorded that, which is why this was the deferred
 *    question rather than an open one. And what makes it the useful fact is what
 *    it does NOT need: X and T are DEPENDENT by `conditional-probability`'s
 *    product test, 1/16 against an empty overlap, and the addition held anyway.
 *    The multiplicative version does not — E[XT] = 17/8 against
 *    E[X]E[T] = 33/16, false by 1/16 — so the asymmetry is observed rather than
 *    asserted.
 *
 * ── WHAT THIS PROMOTION COST AND YIELDED ──────────────────────────────────
 *
 * AFTER: 204 map nodes, 95 authored, 19 areas, 17 subjects, TWELVE ready, 0
 * floor-blocked. Coverage 94 -> 95 material, 94/94 -> 95/95 practisable,
 * 966/1053 -> 984/1071 questions, 266 -> 269 chains, `chainsWithNoRuling`
 * UNCHANGED at 1, recognition unchanged at 271/299 since the pattern was carried
 * verbatim.
 *
 * THE READY COUNT HELD AT TWELVE A SECOND CONSECUTIVE TIME, BY A DIFFERENT
 * MECHANISM, which is the measurement finding. The forty-ninth had TWO
 * dependents and one happened to be ready, so it spent one and made one by the
 * luck of the split. This node has ONE dependent and it was ready, so it spent
 * one and made one NECESSARILY. Same figure twice, two different reasons — and a
 * run reading only "twelve again" would conclude the field had stopped moving
 * when in fact its membership has now turned over twice running.
 *
 * AND THE ROOT SET HELD AT THREE WHILE EVERY MEMBER CHANGED, which is a first
 * for atlas-uncertainty.ts and is the sharpest case yet for the "assert roots by
 * name, never by length" rule — sharper than the ready-count version, because it
 * is the same measure on the same object: `length === 3` was true before and
 * after, and not one of the three nodes it named is the same.
 * `variance-and-covariance` inherited the position `expectation` vacated, and
 * the forty-eighth's rule predicted it exactly: the set changes size by (in-area
 * dependents) minus one, and this node had one.
 *
 * IT STRANDED ONE EDGE, AND THAT FALSIFIES THE FORTY-NINTH'S ACCOUNT OF ITS OWN
 * COST. That promotion also cost an entry and blamed having stepped SIDEWAYS off
 * the chain, writing that "a chain is cheap because each step's ONE prerequisite
 * is the step below it". This one stepped straight back ON to the chain —
 * `expectation` sits directly above `random-variables` — and paid anyway,
 * because the node declared TWO `needs` and `sigma-notation` is
 * `functions-and-inverses`. So the durable rule is the sentence that note ENDED
 * on rather than the one it opened with: the cost is a property of the NODE's
 * `needs`, and the orderliness of the promotions never mattered. Four of this
 * area's six departures were free and both costly ones declared two
 * prerequisites.
 *
 * NOTHING STRANDED IN SILENCE. The node declared no `confusedWith`, no
 * `exercises` and no `encompasses`; all four fields were read off it before
 * deletion. The credit edge it DOES declare goes back to the ordinary shape —
 * `expectation => random-variables`, pointing at its own gate — so the
 * forty-ninth's skip stays a single reasoned exception rather than becoming the
 * subject's habit.
 *
 * THREE ASSERTIONS WENT RED THAT WERE NOT FIGURES, AND THEY ARE THE SAME BUG
 * TWICE. Two claims about what `random-variables` DECLARES were written
 * undirected — `[e.from, e.to].includes(...)` — so authoring anything above it
 * falsified them while nothing had been lost. One of them, "nothing credits this
 * concept", was never measuring a loss at all; it was measuring whether a
 * successor existed. The repair is DIRECTION plus KIND: scoping to `e.from`
 * alone was still wrong, because this promotion's prerequisite edge also leaves
 * that concept. An absence assertion needs both, and the credit-edge one is now
 * asserted by PROVENANCE instead — every `encompasses` touching the concept is
 * `author:`-promoted, so none came off the node, which no later promotion can
 * falsify.
 *
 * AND A FIGURE PLACED AS A GUARD WENT RED ON SOMEBODY ELSE'S PROMOTION. The
 * forty-eighth's group ranks the widest same-expression pair in the subject over
 * "exactly six" repeated expressions, and the forty-ninth's group re-asserted
 * that six DELIBERATELY — saying it was doing so in the group whose promotion
 * could have caused a seventh, "rather than left for the other group to discover
 * as a failure". Both went red here, on a pair spanning 1/8 that leaves the
 * superlative untouched. Two lessons: a guard written where the damage could
 * come from only works while that is the newest code, and the forty-eighth's
 * comment described the trigger it wanted (a WIDER pair) while its code carried
 * a broader one (any new pair). The population now lives in this promotion's
 * group and the superlative stayed where it was argued.
 *
 * ── THE FIELD THE NEXT RUN INHERITS, WHICH IS A SINGLE CANDIDATE AGAIN ────
 *
 * TWELVE ready, 0 floor-blocked, ELEVEN still refused and the list unchanged:
 * `graphs-of-functions`, `relations`, `linear-inequalities`, `complex-numbers`,
 * `supremum-and-completeness`, `constructions`, `non-euclidean-geometry`,
 * `word-problems`, `eigenvalues`, `combinatorial-identities`,
 * `sampling-and-bias`. Unrefused and available: ONE, and it is this promotion's
 * own yield for the third promotion running.
 *
 *  - `variance-and-covariance` (`probability`) — needs `expectation` and
 *    NOTHING else, so filed here it strands ZERO, which no promotion has managed
 *    since the forty-eighth. TWO dependents (`discrete-distributions`,
 *    `law-of-large-numbers`). It declares no `confusedWith`, no `exercises` and
 *    no `encompasses`. It is a Rubneb ANCHOR and has been since the forty-ninth,
 *    so taking it empties that slot a FIFTH time — and this time there is
 *    genuinely nothing left to name, because the category sweep's seven plus the
 *    two that have since filled the slot account for every node the area has.
 *    Plainly rulable: E[(X - m)^2] is a number.
 *
 * THE QUESTION TO SETTLE FIRST IS NOT RULABILITY AND NOT DISTINGUISHABILITY FROM
 * THIS CONCEPT. It is a BOUNDARY against an already-authored concept in a
 * different subject, and it is invisible to the refusal set because it is not a
 * refusal. `descriptive-statistics` in ontology-statistics.ts already teaches
 * variance as the mean of the squared deviations, dividing by n, with the n - 1
 * answer named as the one it is not. So two subjects would hold a concept called
 * variance, one over a data set and one over a distribution, and whoever writes
 * the second owes an account of why they are not the same thing — the honest one
 * being that a distribution weights its squared deviations by probability where a
 * data set weights them equally, which is the sixteenth idea above applied to
 * squares. That is a real argument and it is available; what it is not is
 * automatic.
 *
 * AND ONE THIRD OF ITS LIKELY CONTENT IS ALREADY COMPUTED HERE. The ninth task
 * of this concept asks for `k/n - (g/n)*(h/n)` and answers 1/16, which is
 * E[XY] - E[X]E[Y] exactly — a covariance, deliberately not named as one,
 * because naming it would promise an account of what the number MEANS and this
 * subject has independence only as a test. A run authoring
 * `variance-and-covariance` should read that task before writing a covariance
 * point, because the arithmetic is done and only the interpretation is missing.
 *
 * SO IF `variance-and-covariance` IS REFUSED THE FIELD IS EMPTY, which is the
 * same warning the two sections above gave and which has now been deferred three
 * times. `eigenvalues` remains the one to look at first — four dependents, the
 * most of anything unrefused, and refused by its own HOST in ontology-matrices.ts
 * rather than on rulability. That is a measurement rather than a recommendation.
 */

import type { Concept, ConceptEdge, ConceptOntology, Subject } from './types'

const subject: Subject = {
  id: 'chance-and-events',
  name: 'Chance and events',
  covers:
    'How likely something is, worked out from everything that could have happened — first by '
    + 'writing that list down, then by COUNTING it once it is too long to write, and then by '
    + 'REPLACING it with what you have been told, then by REVERSING what you were told '
    + 'into what you wanted to know, then by attaching a NUMBER to each outcome and '
    + 'asking after the number instead, then by COLLAPSING those numbers to one, then by '
    + 'asking how far they stray from it, and last by letting the two numbers that were never '
    + 'allowed to move DO SO. Eight '
    + 'concepts and twenty-four ideas. The first '
    + 'three are one experiment small enough to print in full, the next NINE go back to '
    + 'that same experiment, and the LAST THREE unfreeze it. First, '
    + 'THE SAMPLE SPACE IS A SET YOU CHOOSE, AND THE '
    + 'CHOICE IS PART OF THE MODEL. An OUTCOME is one complete result, the sample space is the '
    + 'set of all of them, and the only two conditions are that no two outcomes can both happen '
    + 'and that one of them must. An EVENT is a SUBSET of that set — "exactly two heads" is not a '
    + 'sentence about the outcomes, it is the three of them that have exactly two heads. The same '
    + 'experiment admits several sample spaces, all legal and not interchangeable: recording three '
    + 'coin tosses in order gives eight outcomes, recording only how many heads came up gives '
    + 'four, and the second is a legitimate space that has thrown away which toss was which. '
    + 'Second, EQUALLY LIKELY OUTCOMES ARE WHAT LICENSE DIVIDING, AND THAT IS A PROPERTY OF THE '
    + 'SPACE RATHER THAN OF THE EVENT. P assigns a number to each event under two conditions — '
    + 'P(of the whole space) = 1, and the probabilities of events with no outcome in common ADD. '
    + 'Those two are enough: if the eight sequences are equally likely then eight equal numbers '
    + 'add to 1, so each outcome has probability 1/8, and an event made of k of them has '
    + 'probability k/8. That is where P(E) = |E| / |S| comes from, and it is a derivation and not '
    + 'a definition — which matters because in the four-outcome space the same division gives 1/4 '
    + 'for an event the eight sequences put at 3/8, and the two cannot both be right. The one '
    + 'that is wrong is the one whose outcomes were never equally likely. Third, A COMPLEMENT '
    + 'SUBTRACTS FROM 1 AND AN OVERLAP IS SUBTRACTED ONCE. An event and its complement have no '
    + 'outcome in common and together are everything, so P(not E) = 1 - P(E) — which is the cheap '
    + 'route whenever an event is nearly everything. Two events that DO overlap cannot simply be '
    + 'added, because additivity was only ever licensed on disjoint events: P(A or B) = P(A) + '
    + 'P(B) - P(A and B), and the correction is forced rather than conventional — an outcome in '
    + 'both is counted once by each of the first two terms, so one subtraction takes it from twice '
    + 'to once. The next three ideas are the same three again with the list taken away. Fourth, '
    + 'ONCE THE SPACE IS TOO BIG TO WRITE DOWN, ITS SIZE AND THE EVENT\'S ARE BOTH COUNTS — AND '
    + 'ONE CONVENTION HAS TO SERVE BOTH. Twelve club members drawn three at a time give 220 '
    + 'committees, which is (12 x 11 x 10)/6 and not a list anybody prints. P(E) = |E| / |S| is '
    + 'the same formula as before and it is now a ratio of two counting arguments, so the only '
    + 'new risk is counting the two differently: with everything left in order the committees '
    + 'number 1320 and the all-new ones 60, and 60/1320 is the same 1/22 that 10/220 gives, '
    + 'because the 3! orderings divide BOTH counts and a common factor in a ratio cancels. Mixing '
    + 'the conventions is the one error worth drilling, and it does not announce itself: it '
    + 'inflates an answer by exactly 3! and can produce a probability greater than 1. Fifth, THE '
    + 'FAVOURABLE COUNT IS ITSELF A COUNTING PROBLEM, which is why combinatorics is this '
    + 'subject\'s first real technique. "Exactly one of the five new members" is one choice AND '
    + 'another — one of 5, then two of the remaining 7 — so the counts multiply, 5 x 21 = 105, '
    + 'and the product rule is licensed because the 21 does not depend on WHICH new member was '
    + 'picked. Dividing by the 220 gives 21/44. The four cases by how many new members a '
    + 'committee holds are 35, 105, 70 and 10, which add back to 220 or they were never a '
    + 'partition. Sixth, A COMPLEMENT OR AN OVERLAP IS REPAIRED ON THE COUNTS AND DIVIDED THROUGH '
    + 'ONCE. "At least one new member" fails for 35 of the 220, so it is 1 - 35/220 = 37/44, and '
    + 'the saving is in the counting rather than the dividing. Two overlapping events are '
    + 'inclusion-exclusion and then one division: the committees holding a particular member '
    + 'number 55, two such events share the 10 holding both, so 55 + 55 - 10 = 100 and the answer '
    + 'is 100/220 = 5/11 — checked against the 120 committees holding neither, since 220 - 120 is '
    + 'the same 100 by a route that never handles an overlap at all. The last three ideas stop '
    + 'treating the space as fixed. Seventh, BEING TOLD SOMETHING DOES NOT CHANGE THE FORMULA, IT '
    + 'CHANGES THE SET THE FORMULA COUNTS. The outcomes ruled out are gone and the ones left kept '
    + 'their chances relative to one another, so they are still equally likely among themselves '
    + 'and dividing is licensed for the same reason as before: P(A given B) = |A and B| / |B|, '
    + 'the OVERLAP over the CONDITION. Told that Ann is on the committee, the space is the 55 '
    + 'committees holding her and 6 of those are all-new, so the probability all three are new '
    + 'rises from 1/22 = 5/110 to 6/55 = 12/110. Dividing both counts by 220 turns the same '
    + 'statement into P(A and B) / P(B), which is not a second definition but the first with the '
    + 'old space cancelled — and is the form that still says something when nothing can be '
    + 'counted. The numerator of P(A given B) and of P(B given A) is the SAME number and only '
    + 'the denominator moves, so P(Ann on it given all three new) is 6/10 = 3/5, nothing like '
    + '6/55. Eighth, A SEQUENCE OF DRAWS MULTIPLIES ONE CONDITIONAL FACTOR PER STEP. Multiplying '
    + 'the definition through by P(B) gives P(A and B) = P(B) x P(A given B), so drawing three '
    + 'members one at a time gives (5/12) x (4/11) x (3/10) = 1/22 — each denominator counting '
    + 'what is LEFT — and that is the same 1/22 the simultaneous draw gave, which is a check and '
    + 'not a coincidence. This is the first thing in the subject that multiplies two '
    + 'probabilities. When an event can happen along several paths the paths are disjoint, so '
    + 'they ADD while each path multiplies: exactly one of the first two drawn being new is '
    + '(5/12) x (7/11) + (7/12) x (5/11) = 35/66. Reusing the first factor unchanged is not bad '
    + 'arithmetic, it is the right answer to the experiment where each member is put back. Ninth, '
    + 'INDEPENDENCE IS A TEST YOU COMPUTE, NOT A STORY ABOUT INFLUENCE. A and B are independent '
    + 'when P(A and B) = P(A) x P(B), equivalently when conditioning leaves A alone. "Ann is on '
    + 'the committee" and "Bob is on the committee" FAIL it — 1/22 against (1/4) x (1/4) = 1/16 — '
    + 'because three places are being competed for, and the conditional says which way: '
    + 'P(Ann given Bob) = 10/55 = 2/11, which is two places among eleven people. Two draws from '
    + 'the same twelve people PASS it if the first is put back, since then the second factor is '
    + '5/12 rather than 4/11 and P(both new) = 25/144. So independence is a fact about the '
    + 'mechanism and one sentence of the description decides it. And two events that cannot both '
    + 'happen are never independent: P(A and B) = 0 while P(A) x P(B) = (1/22) x (7/44) = 7/968, '
    + 'so mutually exclusive is close to the opposite of independent rather than a version of '
    + 'it. The last three ideas keep the conditional and take the OVERLAP away. Tenth, '
    + 'REVERSING A CONDITIONAL MEANS BUILDING THE OVERLAP FROM THE DIRECTION YOU WERE GIVEN, AND '
    + 'THE BASE RATE IS WHAT TURNS ONE INTO THE OTHER. P(A given B) and P(B given A) share the '
    + 'one number P(A and B), so P(A given B) = P(B given A) x P(A) / P(B) is the definition '
    + 'written twice and divided, not a new rule. Screen a population where 1 in 100 has a '
    + 'condition with a test that is positive for 9 in 10 who have it and 1 in 20 who do not: '
    + 'the overlap you want is (9/10) x (1/100) = 9/1000, the OTHER overlap is '
    + '(1/20) x (99/100) = 99/2000, and since 9/1000 is 18/2000 the false positives outnumber '
    + 'the true ones by more than five to one — because 99 times as many people sit behind the '
    + 'small rate. So a positive result gives 18/117 = 2/13, about 15%, and the 9/10 somebody '
    + 'reports instead is the answer to the question nobody asked. Eleventh, THE DENOMINATOR IS '
    + 'A SUM OVER THE CASES, WHICH IS WHERE THE BASE RATE ENTERS TWICE MORE. A positive arrives '
    + 'by exactly two routes and they are disjoint, so the sixth idea\'s addition applies: '
    + 'P(B) = P(B|A)P(A) + P(B|not A)P(not A) = 18/2000 + 99/2000 = 117/2000, checked against '
    + 'the negatives, which must come to 1883/2000 and do. The base rate is therefore in the '
    + 'numerator once and in the denominator twice, so it does not scale the answer — it decides '
    + 'the balance between the two terms, and moving it alone is enough: the SAME test on a '
    + 'group where 1 in 2 has the condition gives (9/20)/(19/40) = 18/19. Two answers nearly '
    + 'four fifths apart from one pair of test figures is why "how accurate is the test" has no '
    + 'answer on its own. Twelfth, IN ODDS FORM THE UPDATE IS ONE MULTIPLICATION, SO THE PRIOR '
    + 'IS A FACTOR RATHER THAN A CORRECTION. Write the theorem for A and for not-A and divide: '
    + 'P(B) is in both and cancels, leaving posterior odds = prior odds x P(B|A)/P(B|not A). '
    + 'The evidence contributes only that ratio — here (9/10)/(1/20) = 18 — so 1:99 becomes '
    + '18:99 and 18/(18+99) is the same 2/13, with no total probability computed anywhere. A '
    + 'large factor on a small prior is still small, and that is the arithmetic of the '
    + 'prosecutor\'s fallacy: if a trace matches whoever left it and 1 in 10,000 others by '
    + 'chance, and exactly one of 20,001 equally suspected people left it, then the likelihood '
    + 'ratio is 10,000, the prior odds are 1:20,000, the posterior odds are 1:2, and the '
    + 'probability of INNOCENCE given a match is 2/3 — not the 1/10,000 that gets quoted, which '
    + 'is P(match given innocence) wearing the answer\'s clothes. The last three ideas go back to '
    + 'the three tosses and attach a NUMBER to each of the eight sequences, which is what lets '
    + 'arithmetic be done on a random situation at all. Thirteenth, A VALUE OF THAT NUMBER NAMES A '
    + 'SET OF OUTCOMES, AND THAT SET IS WHAT THE PROBABILITY BELONGS TO. Let X be the count of '
    + 'heads. X is not a number, it is a RULE: HHH goes to 3, HHT and HTH and THH go to 2, and so '
    + 'on. So "X = 2" is a condition on a number and has to be read backwards into the three '
    + 'sequences the rule sends to 2 — the PREIMAGE — because the only thing a probability can be '
    + 'assigned to is a subset of the space. Dividing then happens where the outcomes are equally '
    + 'likely, which is the eight sequences, giving 3/8. This is also what SETTLES the second '
    + 'idea\'s open question: the four-outcome space that records only the heads count has the '
    + 'VALUES of X as its outcomes, those values have preimages of sizes 1, 3, 3 and 1, and four '
    + 'outcomes of unequal size cannot be equally likely — so its 1/4 was never licensed and 3/8 '
    + 'is right. The rule is a CHOICE made on top of the space, exactly as the space was: the '
    + 'same eight sequences also carry T, the toss the first head came up on, and T must be given '
    + 'a value at TTT or it is not a function on this space at all. Fourteenth, THE VALUES '
    + 'PARTITION THE SPACE, SO THE WHOLE TABLE ADDS TO 1 — AND THE VALUES ARE NOT EQUALLY LIKELY. '
    + 'Take the preimage of every value and divide each by 8: X is 1/8, 3/8, 3/8, 1/8 at 0, 1, 2, '
    + '3. Those four numbers together are the DISTRIBUTION, and the total is forced rather than '
    + 'lucky — X is a function, so it sends each sequence to exactly one value, the preimages '
    + 'therefore have nothing in common and leave nothing out, and the first idea puts the whole '
    + 'space at 1. A total that is not 1 means a sequence was double-counted or missed, which is '
    + 'the only error the check can catch and the reason to make it every time. Two entries also '
    + 'add with NO correction term, because two values of X can never share a sequence: '
    + 'P(X = 1 or 2) = 3/8 + 3/8 = 3/4, where the third idea had to subtract an overlap. And the '
    + 'middle entries are three times the end ones — (3/8)/(1/8) = 3, a ratio of probabilities '
    + 'and not itself a probability — which is the exact price of the information the four-outcome '
    + 'space threw away. Fifteenth, A NEW RULE OVER THE SAME OUTCOMES MERGES VALUES, AND THE '
    + 'PROBABILITIES OF WHAT IT MERGES ADD. Let Y be the margin, |heads - tails|. Tails is 3 - X, '
    + 'so Y = |2X - 3| and Y is 3, 1, 1, 3 as X runs 0 to 3: a function of a random variable is a '
    + 'random variable, on the same space. It is not one-to-one, which is the whole of what is '
    + 'new — two values of X sit behind each value of Y, so P(Y = 1) = P(X = 1) + P(X = 2) = 3/4 '
    + 'and P(Y = 3) = 1/8 + 1/8 = 1/4, arithmetic on probabilities already in hand with no count '
    + 'anywhere. The total survives merging necessarily, since a coarser partition is still a '
    + 'partition. CONDITIONING rebuilds a table the other way and the contrast is the point: '
    + 'given at least one head, 7 of the 8 sequences remain, so the entries become (3/8)/(7/8) = '
    + '3/7, 3/7 and 1/7 — and those add to 1 only BECAUSE of the division, their numerators '
    + 'adding to 7/8. Merging keeps the total for free because nothing left the space; '
    + 'conditioning discards TTT and has to renormalise. Sixteenth, THE TABLE COLLAPSES TO ONE '
    + 'NUMBER BY WEIGHTING EACH VALUE WITH ITS OWN PROBABILITY. E[X] = 0(1/8) + 1(3/8) + 2(3/8) '
    + '+ 3(1/8) = 12/8 = 3/2, written in `sigma-notation` and totalled over four terms because '
    + 'both limits are included. That number is neither of the kinds met so far: it is outside '
    + '[0, 1] and measured in heads rather than in chance, and it is not a value X takes at all, '
    + 'since X counts whole heads — so the average names no outcome of the experiment, which is '
    + 'not a defect. And the WEIGHTS are what this table hides, because the plain average of the '
    + 'values 0, 1, 2, 3 is also 3/2: the entries are symmetric, so the pull towards the middle '
    + 'cancels and the wrong route is right by accident. T, the toss the first head falls on, is '
    + 'the proof — it takes the SAME four values on the same eight sequences, with table 1/8, '
    + '1/2, 1/4, 1/8, and E[T] = 11/8. Two rules, one value list, two answers, so the '
    + 'expectation was never a function of the list. Seventeenth, A LINEAR RULE CAN BE PUSHED '
    + 'THROUGH THE EXPECTATION, AND THE TABLE TOTALLING 1 IS WHAT LICENSES IT. '
    + 'E[aX + b] = aE[X] + b, so E[2X + 1] = 2(3/2) + 1 = 4, which rebuilding the table confirms '
    + 'at 32/8. The proof is the two rearrangements `sigma-notation` allows — split a sum of two '
    + 'terms, bring a constant factor outside — leaving aE[X] plus b times the total of every '
    + 'probability, and the fourteenth idea forced that total to be exactly 1. So the rule stands '
    + 'on the partition: against a conditioned table totalling 7/8 it would give aE[X] + 7b/8 and '
    + 'be false. The licence comes from the SHAPE of the rule and nothing else, and Y = |2X - 3| '
    + 'is where it stops — |2E[X] - 3| = 0 against E[Y] = 1(3/4) + 3(1/4) = 3/2, and 0 is not '
    + 'merely wrong but outside the range of Y, which is 1 or 3 on every single sequence. '
    + 'Eighteenth, EXPECTATION ADDS ACROSS TWO RULES WHETHER OR NOT THEY ARE INDEPENDENT, which '
    + 'is the fact no table of ONE variable can state. With S = X + T, E[S] = E[X] + E[T] = '
    + '12/8 + 11/8 = 23/8, and S\'s own table — 1/8, 1/8, 3/8, 3/8 at 0, 2, 3, 4, skipping 1 '
    + 'entirely — gives the same 23/8, because totalling X + T over the eight sequences adds the '
    + 'same numbers in a different order and 23 = 12 + 11. X and T are NOT independent: the '
    + 'seventh idea\'s product test puts P(X = 0)P(T = 1) at 1/16 while P(X = 0 and T = 1) is 0, '
    + 'no sequence without heads having its first head on toss one. The addition held regardless, '
    + 'so nothing has to be checked before adding two expectations — and that is the whole of why '
    + 'it is the useful fact. Multiplying is not free: E[XT] = 17/8 = 34/16 against '
    + 'E[X]E[T] = 33/16, false by 1/16 and so by little enough to survive a careless check. The '
    + 'last three ideas ask how far the numbers stray from the one they collapsed to. '
    + 'Nineteenth, SPREAD IS THE SAME WEIGHTED TOTAL WITH THE SQUARED DISTANCES FROM THE MEAN IN '
    + 'PLACE OF THE VALUES, AND THERE IS NOTHING LEFT TO DIVIDE BY. X\'s deviations from 3/2 are '
    + '-3/2, -1/2, 1/2, 3/2, weighted by the table they total 0 — the sixteenth idea\'s linearity '
    + 'at a = 1 and b = -3/2 — so the squares are a repair rather than a flourish, and '
    + 'Var(X) = (9/4)(1/8) + (1/4)(3/8) + (1/4)(3/8) + (9/4)(1/8) = 24/32 = 3/4. '
    + '`descriptive-statistics` divides by n and has to say three times that it is not n - 1; '
    + 'here the fourteenth idea forced the weights to total exactly 1, so the weighting IS the '
    + 'averaging and the question does not arise. And the weights do more here than at the '
    + 'sixteenth idea: the plain average of 0, 1, 2, 3 agreed with E[X] at 3/2 because the table '
    + 'is symmetric, while the plain variance of the same four values is 5/4 and does NOT agree '
    + 'with 3/4 — symmetry makes the two end deviations CANCEL, which is all a mean needs, and a '
    + 'spread ADDS them, so their weight is exactly what it measures. Var(T) = 47/64, and the '
    + 'plain route returns 5/4 for both rules, so at the second moment it is wrong for both. '
    + 'Twentieth, THE SPREAD IS THE SECOND TOTAL MINUS THE SQUARE OF THE FIRST, AND THAT GAP '
    + 'MEASURES THE PUSH-THROUGH THE SEVENTEENTH IDEA FORBADE. E[X^2] = 24/8 = 3 and '
    + '(E[X])^2 = 9/4, and 3 - 9/4 = 3/4 without one deviation being computed. The proof is the '
    + 'eighteenth idea and then the seventeenth: (X - m)^2 = X^2 - 2mX + m^2 is a sum of three '
    + 'rules on one space so the expectations add with nothing checked, the constants come out '
    + 'as 2mE[X] and m^2 times the total of 1, and m IS E[X]. Measuring from any other centre c '
    + 'gives the variance plus (c - m)^2, so the mean is the centre that makes the spread least. '
    + 'A square is the next non-linear rule after |2X - 3| and this says how badly pushing it '
    + 'through fails: 9/4 against 3, short by the variance — and SHORT rather than over on every '
    + 'table there is, since a weighted total of squares can never be negative. Twenty-first, '
    + 'SPREADS DO NOT ADD WHERE EXPECTATIONS DID, AND THE TERM THAT STOPS THEM IS THE NUMBER THE '
    + 'EIGHTEENTH IDEA COMPUTED WITHOUT NAMING. Var(X + T) = 103/64 while '
    + 'Var(X) + Var(T) = 95/64, and the identity Var(X + T) = Var(X) + Var(T) + 2Cov(X, T) with '
    + 'COVARIANCE Cov(X, T) = E[XT] - E[X]E[T] accounts for the 1/8: that cross term is the same '
    + '1/16 by which multiplying failed above, which had no job until now. Independence makes it '
    + '0 and the spreads then add exactly — X IS A + B + C, one rule per toss and 1 for heads, '
    + 'each squaring to itself and so each of variance 1/2 - 1/4 = 1/4, and 3(1/4) is the 3/4 '
    + 'the nineteenth idea got from four deviations. That additivity is what '
    + '`descriptive-statistics` named as the reason for squaring at all, having declined to '
    + 'pretend the mean ABSOLUTE deviation would not do, and it is paid here. The converse is '
    + 'FALSE: Y = |2X - 3| is built from X, so knowing X settles Y and the ninth idea\'s product '
    + 'test puts 1/32 against 1/8 — yet E[XY] = 9/4 = E[X]E[Y], so Cov(X, Y) = 0. A zero '
    + 'covariance says only that two rules do not move together on average and IN A STRAIGHT '
    + 'LINE, and Y follows the distance of X from 3/2 rather than X. The last three ideas let '
    + 'the three and the half MOVE. Twenty-second, ONE TRIAL WITH ITS WEIGHT LEFT AS A LETTER IS '
    + 'THE SMALLEST MEMBER OF EVERY FAMILY, AND THE WEIGHT IS WHAT MAKES A BOUND STATABLE. Let A '
    + 'be 1 on a success and 0 on a failure with P(A = 1) = p, which is A, B and C of the idea '
    + 'above with the half replaced by a letter. The table is p and 1 - p, so '
    + 'E[A] = 1(p) + 0(1 - p) = p; A takes only 0 and 1, so A^2 is the SAME RULE as A and '
    + 'E[A^2] = p as well; and the twentieth idea gives Var(A) = p - p^2 = p(1 - p). That is a '
    + 'BERNOULLI distribution, and the answer is a product of the parameter with its complement '
    + 'rather than a number: 0 at p = 0 and at p = 1, where nothing is uncertain, 1/4 at a half, '
    + '2/9 at a third and 4/25 at a fifth. `completing-the-square` turns p(1 - p) into '
    + '1/4 - (p - 1/2)^2, so a square never being negative PROVES that no single trial can have '
    + 'spread above 1/4 and that only the fair one reaches it - a claim about every weight at '
    + 'once, which no single table can make and which is the whole difference between a '
    + 'distribution and a family of them. Twenty-third, COUNTING n OF THEM INDEXES THE FAMILY BY '
    + 'TWO PARAMETERS, AND THE TABLE TOTALS 1 BY A THEOREM RATHER THAN BY A PARTITION. The n '
    + 'indicators sum to the count of successes ITSELF, so the eighteenth idea gives E[X] = np '
    + 'and the twenty-first gives Var(X) = np(1 - p) before a single entry exists. One run with '
    + 'k successes costs p^k(1 - p)^(n-k), every run with the same k costs the same, and there '
    + 'are C(n, k) of them - `counting-principles`\' selection count, used and not re-derived - '
    + 'so P(X = k) = C(n, k)p^k(1 - p)^(n-k), a BINOMIAL distribution. Totalling that over k is '
    + 'the right-hand side `binomial-theorem` expands (p + q)^n into, and p + q = 1 by '
    + 'construction, so the table totals 1 for every n and every p SIMULTANEOUSLY where the '
    + 'fourteenth idea had to argue it one table at a time. Setting (n, p) = (3, 1/2) returns '
    + '1/8, 3/8, 3/8, 1/8 with E[X] = 3/2 and Var(X) = 3/4 - the fourteenth, sixteenth and '
    + 'nineteenth ideas recovered by one substitution. Moving the weight to 1/3 gives 8/27, '
    + '12/27, 6/27, 1/27, still totalling 1 and no longer symmetric, and the sixteenth idea\'s '
    + 'coincidence dies with the symmetry: the plain average of 0, 1, 2, 3 is still 3/2 while '
    + 'E[X] is now 1, so the agreement was the fair coin and not the method. Twenty-fourth, '
    + 'ASKING HOW LONG RATHER THAN HOW MANY IS A DIFFERENT MECHANISM, AND ONLY THE DESCRIPTION '
    + 'CHOOSES BETWEEN THEM. Let X be the trial the first success falls on: the first k - 1 fail '
    + 'and the kth succeeds, so P(X = k) = (1 - p)^(k-1)p - a GEOMETRIC distribution with no '
    + 'coefficient, because exactly ONE run gives each value, and with infinitely many values, '
    + 'which makes it the first table here that cannot be printed. It needs no new rule: the '
    + 'wait outlasting k trials is the same event as the first k all failing, so '
    + 'P(X > k) = (1 - p)^k, and the third idea\'s complement settles an endless table in one '
    + 'product. That also settles a convention the thirteenth idea had to invent. T\'s entries '
    + 'at 1, 2 and 3 are 1/2, 1/4 and 1/8, which are this family\'s first three at p = 1/2, and '
    + 'the further 1/8 parked on the value chosen at TTT is exactly (1/2)^3 = P(X > 3) - so T is '
    + 'the geometric TRUNCATED at three trials and the parked mass IS the tail. The fifth '
    + 'idea\'s committee is where the choosing happens: three of twelve drawn at once with five '
    + 'of them new gives (5/12)(4/11)(3/10) = 1/22, which is a HYPERGEOMETRIC probability, while '
    + 'returning each member before the next draw gives (5/12)^3 = 125/1728 - 864 against 1375 '
    + 'over 19008, more than half again as large. The same words, two families, and nothing in '
    + 'either calculation says which one is right. What '
    + 'is NOT here is a boundary '
    + 'rather than a backlog. THE COUNTING ITSELF is '
    + '`counting-principles`, an '
    + 'authored subject of its own — every count above is set up, named as its work, and then '
    + 'divided, and none of it is re-derived here. The STANDARD DEVIATION is named and not '
    + 'computed, and CORRELATION is not here at all, for one reason shared: both need a square '
    + 'root of a variance, and on this experiment every one of them is irrational — the root of '
    + '3/4 to start with — so a correlation, which is a covariance over the product of two of '
    + 'them, would be an exercise in surds wearing a probability\'s clothes. '
    + '`descriptive-statistics` chose a list whose standard deviation is exactly 2 precisely to '
    + 'avoid that, and a fair coin does not offer the same courtesy. THE POISSON DISTRIBUTION IS '
    + 'NAMED AND NOT WRITTEN, and the reasons are two checkable facts rather than one '
    + 'preference. Its entries are e^(-lambda) lambda^k / k!, and e^(-lambda) is irrational at '
    + 'every positive lambda — which is the reason the standard deviation and the correlation '
    + 'are absent just above, and the reason every task in this subject is settled by exact '
    + 'rational arithmetic with no worker. And it reaches this subject only as what a binomial '
    + 'BECOMES when n grows without bound at fixed np, which is `sequence-convergence`: a node '
    + 'of `sequences-and-series` nothing has touched, and the one `law-of-large-numbers` is also '
    + 'waiting on. So two of the four mechanisms the map advertised for this concept are here, a '
    + 'third is here under a different question, and the fourth is refused with its price '
    + 'stated. THE MOMENTS OF THE FAMILIES THAT ARE HERE ARE NOT ALL PROVED EITHER. E[X] = np '
    + 'and Var(X) = np(1 - p) ARE proved, from the eighteenth and twenty-first ideas, because a '
    + 'count of successes IS a sum of indicators. The geometric\'s mean of 1/p is not here and '
    + 'is not pretended to be: it is a sum of infinitely many terms and needs a geometric '
    + 'SERIES, where nothing above totals more than four. Its TAIL is reachable because a '
    + 'complement is one product, and its MEAN is not, and the gap between those two is exactly '
    + 'why one of them appears and the other is named. And INFINITE OR CONTINUOUS spaces are '
    + 'not a harder version of this: equally likely outcomes stop existing there, so the one '
    + 'formula the first three concepts rest on has no analogue rather than a subtler one, and '
    + 'the table the last three are about does not exist either, since P(X = c) = 0 at every '
    + 'single value — though P(A and B) / P(B) does survive, which is why the seventh idea is '
    + 'written in that form as well as in counts, and why the fourth concept never counts '
    + 'anything at all.',
  medium: 'theorem',
  facetName: 'Concept',
  facetDoes: 'Which concept the statement has to be about.',
}

const CONCEPTS: Concept[] = [
  {
    id: 'sample-spaces',
    name: 'Sample spaces and events',
    subjectId: subject.id,
    scope: {
      id: 'sample-spaces',
      label: 'Sample spaces and events',
      hint: 'sample space event outcome probability axioms',
      /*
       * The map node's pattern and its `terms` as the hint, both carried across
       * unchanged. Three titles, all three of them this concept; the shortfall
       * is recall and is listed in this file's header, along with why the
       * obvious widening would be worse than the gap.
       */
      match: /\b(sample space|probability axioms|event \(probability theory\))(?!\w)/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'write-down-a-sample-space-and-read-an-event-off-it-as-a-subset',
        statement: 'List every result of an experiment, and pick out the ones that make up an event.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'derive-a-probability-from-the-two-conditions-rather-than-from-a-formula',
        statement: 'Find a chance by counting, and know when counting is allowed.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'repair-an-overlapping-union-and-take-a-complement-from-one',
        statement: 'Use "1 minus the chance it does not happen", and add chances of events that overlap.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'an-outcome-is-a-complete-result-and-an-event-is-a-subset-of-the-listed-space',
        conceptId: 'sample-spaces',
        position: 1,
        statement: 'Start by listing every result that could happen. That list is the sample space. An event is the part of the list you are interested in.',
        workedExample: {
          problem: 'You toss two coins. (a) List every result. (b) Which results have exactly one head? (c) A friend only counts the heads, so their list is 0, 1, 2. What does their list hide?',
          picture: {
            caption: 'Follow the branches from left to right. Each path is one result, and there are 4.',
            kind: 'tree',
            branches: [
              { label: 'H', chance: '1/2', then: [{ label: 'H', chance: '1/2', result: 'HH' }, { label: 'T', chance: '1/2', result: 'HT, one head' }] },
              { label: 'T', chance: '1/2', then: [{ label: 'H', chance: '1/2', result: 'TH, one head' }, { label: 'T', chance: '1/2', result: 'TT' }] },
            ],
          },
          subgoals: [
            {
              label: 'Decide what one result says',
              detail: 'A result should say what each coin did. HT means the first was heads and the second was tails. This matters because the coins are separate things, even if they look the same. "One head" does not say which coin it was.',
              socratic: 'After both coins land, what would you write down so that nobody needs to ask you anything else?',
            },
            {
              label: 'List them in order',
              detail: 'First coin heads: HH, HT. First coin tails: TH, TT. That is 2 × 2 = 4 results. Going in order is how you make sure nothing is missed. Keep the first coin still, run through the second, and then change the first.',
              socratic: 'How can you order the list so that you would notice a missing one?',
            },
            {
              label: 'Pick out the event',
              detail: 'Exactly one head: HT and TH. So this event has 2 of the 4 results. An event is just a group of results. It has happened if the result you get is anywhere in the group.',
              socratic: 'Go along the list one at a time. Which ones have exactly one head?',
            },
            {
              label: 'Compare the shorter list',
              detail: 'The list 0, 1, 2 covers everything too. But 1 stands for two results, and 0 and 2 stand for one each, so its three entries are not equally likely. If you toss two coins many times, you get one head about half the time, not a third. The full list shows why, and the short one hides it.',
              socratic: 'On your friend’s list, how many of your four results does each entry stand for?',
            },
          ],
          answer: '(a) HH, HT, TH, TT. (b) HT and TH. (c) That one head can happen in two ways, so it is more likely than none or two.',
        },
        watchOut: 'HT and TH are different results, even with two identical coins. Imagine one coin is gold and the other silver.',
      },
      {
        id: 'equal-likelihood-is-a-property-of-the-space-and-is-what-licenses-dividing',
        conceptId: 'sample-spaces',
        position: 2,
        statement: 'If every result is equally likely, the chance of an event is the number of results in it divided by the number of results altogether.',
        workedExample: {
          problem: 'You roll a red die and a blue die. What is the chance that the total is 5? The total can be any of 11 numbers, from 2 to 12, so why is the answer not 1/11?',
          picture: {
            caption: 'All 36 rolls, with the red die down the side. The 4 green squares have a total of 5.',
            kind: 'grid',
            rows: ['1', '2', '3', '4', '5', '6'],
            cols: ['1', '2', '3', '4', '5', '6'],
            across: 'Blue die',
            on: [[0, 3], [1, 2], [2, 1], [3, 0]],
          },
          subgoals: [
            {
              label: 'Count all the results',
              detail: '6 for the red die and 6 for the blue: 6 × 6 = 36. With fair dice they are all equally likely. Any red number can go with any blue number, so multiply. Keep the dice separate by colour, or you will lose track of which results are different.',
              socratic: 'How many results are there if you write down both dice?',
            },
            {
              label: 'Count the ones you want',
              detail: 'Red and blue can be 1 and 4, 2 and 3, 3 and 2, or 4 and 1. That is 4 results. Go through the red die one number at a time and ask what blue must be. Red 5 or 6 is already too much, so there are only four.',
              socratic: 'Which pairs add to 5? Does it matter which die shows which number?',
            },
            {
              label: 'Divide',
              detail: '4/36 = 1/9. The top is what you want and the bottom is everything that could happen. Both count the same kind of thing: one roll of the two dice.',
              socratic: 'You want 4 of 36 equally likely results. What chance is that?',
            },
            {
              label: 'See why 1/11 is wrong',
              detail: 'The 11 totals are not equally likely. A total of 2 happens only one way, and a total of 7 happens six ways. Dividing by the number of results only works when they all have the same chance. The 36 rolls do. The 11 totals do not.',
              socratic: 'Is a total of 2 as likely as a total of 7? How many ways can each happen?',
            },
            {
              label: 'Add chances when both cannot happen',
              detail: 'A total of 11 can happen 2 ways. It cannot be 5 and 11 at once, so the chance of 5 or 11 is 4/36 + 2/36 = 6/36 = 1/6. When two events have no result in common, nothing is counted twice, so you can just add. If they shared a result, you would have to take it off once.',
              socratic: 'What is the chance that the total is 5 or 11? Could any result be counted in both?',
            },
          ],
          answer: 'The chance is 1/9. It is not 1/11 because the 11 totals are not equally likely.',
        },
        watchOut: 'You can only divide like this when the results are equally likely. Tomorrow it will rain or it will not, but that does not make the chance of rain 1/2.',
      },
      {
        id: 'a-complement-subtracts-from-one-and-an-overlap-is-subtracted-exactly-once',
        conceptId: 'sample-spaces',
        position: 3,
        statement: 'The chance that something does not happen is 1 minus the chance that it does. For "A or B", add the two chances, then take off the chance of both.',
        workedExample: {
          problem: 'You roll a red die and a blue die. (a) What is the chance of at least one six? (b) Check it by adding the chance of a red six and the chance of a blue six.',
          picture: {
            caption: 'The 11 green rolls have at least one six. The bottom row and the last column share one square: both dice showing six.',
            kind: 'grid',
            rows: ['1', '2', '3', '4', '5', '6'],
            cols: ['1', '2', '3', '4', '5', '6'],
            across: 'Blue die',
            on: [[0, 5], [1, 5], [2, 5], [3, 5], [4, 5], [5, 0], [5, 1], [5, 2], [5, 3], [5, 4], [5, 5]],
          },
          subgoals: [
            {
              label: 'Turn the question round',
              detail: 'The opposite of "at least one six" is "no six at all". That is easier to count. "At least one" covers a red six, a blue six and both together. Its opposite is a single simple case, with nothing to sort out.',
              socratic: 'What would have to happen for you not to get at least one six?',
            },
            {
              label: 'Count the results with no six',
              detail: 'Each die has 5 other numbers: 5 × 5 = 25 of the 36 results, so the chance is 25/36. Each die must be 1, 2, 3, 4 or 5. Any of the red ones can go with any of the blue ones, so you multiply.',
              socratic: 'How many numbers can each die show if neither is a six?',
            },
            {
              label: 'Subtract from 1',
              detail: '1 − 25/36 = 11/36. Either there is a six or there is not. The two chances must add up to 1, so taking one away from 1 leaves the other.',
              socratic: 'Either there is at least one six or there is none. So what do the two chances add to?',
            },
            {
              label: 'Now add the two sixes',
              detail: 'A red six has 6 results and so does a blue six: 6/36 + 6/36 = 12/36. That is one too many. The red die is a six in 6 rolls, one for each blue number. The same is true of the blue die. But one of those rolls is in both lists.',
              socratic: 'Which result has been counted as a red six and again as a blue six?',
            },
            {
              label: 'Take off the one counted twice',
              detail: 'Both dice showing six was counted twice. 12/36 − 1/36 = 11/36, the same as before. You want each roll to count once. Taking the shared one off once leaves it counted once. Two methods that agree are good evidence that both are right.',
              socratic: 'What do you subtract so that a double six is counted once?',
            },
          ],
          answer: '11/36, both ways.',
        },
        watchOut: 'When you see "at least one", try finding the chance of none first and subtracting it from 1.',
      },
    ],
  },
  {
    id: 'counting-probability',
    name: 'Equally likely outcomes',
    subjectId: subject.id,
    scope: {
      id: 'counting-probability',
      label: 'Equally likely outcomes',
      hint: 'equally likely favourable outcomes combinatorial probability',
      /*
       * No `match`, and the map node carried none either — so unlike every
       * promotion since the fourth there was no pattern to bring across, and
       * writing one during an authoring pass is the change
       * ontology-algebra.ts's `nonlinear-systems` declines to make: it would
       * move the recognition figure in tests/atlas.mjs and the written-concept
       * count in one edit, with no way afterwards to say which moved which.
       *
       * It is also the right answer on the merits. The only words available are
       * the ones `MapNode.match` names as the failure mode — "`/\bbayes/i` and
       * not `/probability/i`, because the second matches forty articles that
       * merely mention probability" — and fourteen unwritten nodes of this
       * area would answer to them. The node's name is a description of a
       * hypothesis, not a heading an encyclopaedia files anything under.
       */
    },
    fidelity: 'guided',
    caveat:
      'Nothing here checks that a statement is really about reading a probability off two '
      + 'counts. This concept has no pattern, because the words it would have to match on are '
      + 'the ones that cover the whole of probability rather than this one layer of it — a '
      + 'pattern on the word itself would claim pages about conditioning, distributions and the '
      + 'limit theorems, none of which is written anywhere. So this concept steers the search '
      + 'and filters nothing. The material below is written and practisable: it is the '
      + 'RECOGNITION that is unchecked, not the teaching.',
    objectives: [
      {
        id: 'count-the-space-and-the-event-under-one-convention-and-divide',
        statement: 'Find a chance when there are too many results to list.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'build-a-favourable-count-as-a-product-of-selection-counts',
        statement: 'Find the chance of a mixed group, such as one of one kind and two of another.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'reach-an-awkward-event-by-its-complement-or-by-repairing-an-overlap',
        statement: 'Find the chance of "at least one" by counting the groups with none.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'one-convention-has-to-serve-both-counts-because-the-orderings-cancel',
        conceptId: 'counting-probability',
        position: 1,
        statement: 'When the list of results is too long to write out, count it. Decide whether order matters, then count the top and the bottom of the fraction the same way.',
        workedExample: {
          problem: 'A box holds 10 phones and 3 of them are faulty. You take 2 at once without looking. What is the chance that both are faulty?',
          picture: {
            caption: 'The first phone is down the side and the second across the top. Phones 1, 2 and 3 are faulty. 6 of the 90 squares are green. Each pair is there twice, once in each order.',
            kind: 'grid',
            rows: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
            cols: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
            across: 'Second phone',
            on: [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]],
            blank: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9]],
          },
          subgoals: [
            {
              label: 'Count every pair you could take',
              detail: 'You take both at once, so order does not matter: (10 × 9) / 2 = 45 pairs, all equally likely. 10 × 9 counts each pair twice, as phone A then B and as B then A. Dividing by 2 leaves each pair once.',
              socratic: 'How many different pairs can you take from 10 phones? Is taking phone A and B different from taking B and A?',
            },
            {
              label: 'Count the pairs you want',
              detail: 'Both from the 3 faulty phones: (3 × 2) / 2 = 3 pairs. This is the same sum with 3 phones in place of 10. Whatever you did for the bottom of the fraction, do for the top.',
              socratic: 'How many pairs can you make using only the 3 faulty phones?',
            },
            {
              label: 'Divide',
              detail: '3/45 = 1/15. All 45 pairs are equally likely, because you take them without looking. That is what lets you just divide.',
              socratic: 'You want 3 of 45 equally likely pairs. What chance is that?',
            },
            {
              label: 'Try it with order',
              detail: 'Take them one after the other instead: 10 × 9 = 90 results, and 3 × 2 = 6 of them are both faulty. 6/90 = 1/15 again. Now "first A, then B" and "first B, then A" are two different results, in the top and in the bottom.',
              socratic: 'Suppose you wrote down which phone came first. How would the 45 and the 3 change?',
            },
            {
              label: 'See why it is the same',
              detail: 'Every pair can be taken in 2 orders. That doubles the top and the bottom, so the fraction does not change. So you may count with order or without it, whichever is easier. What you must not do is use order on the top and not on the bottom.',
              socratic: 'Why does counting with order leave the answer unchanged?',
            },
          ],
          answer: '1/15.',
        },
        watchOut: 'Do not mix the two ways. 6/45 counts the top with order and the bottom without, and comes out double.',
      },
      {
        id: 'the-favourable-count-is-a-product-of-one-selection-count-per-type',
        conceptId: 'counting-probability',
        position: 2,
        statement: 'To count mixed groups, count the choices of each kind separately, then multiply.',
        workedExample: {
          problem: 'A box holds 10 phones: 3 faulty and 7 good. You take 3 at once without looking. What is the chance that exactly one is faulty?',
          picture: {
            caption: 'The 120 groups of three, sorted by how many faulty phones they have.',
            kind: 'columns',
            columns: [
              { label: '0', value: 35, text: '35' },
              { label: '1', value: 63, text: '63', on: true },
              { label: '2', value: 21, text: '21' },
              { label: '3', value: 1, text: '1' },
            ],
            under: 'Faulty phones in the group',
          },
          subgoals: [
            {
              label: 'Count every group of three',
              detail: '(10 × 9 × 8) / 6 = 120 groups, all equally likely. 10 × 9 × 8 would count each group once for every order you could take it in. Three things have 3 × 2 × 1 = 6 orders, so divide by 6.',
              socratic: 'How many groups of 3 can you take from 10?',
            },
            {
              label: 'Choose the faulty one',
              detail: 'There are 3 faulty phones and you want one, so 3 ways. Split the group into its two kinds and take one kind at a time. This is the easy one.',
              socratic: 'In how many ways can the one faulty phone be chosen?',
            },
            {
              label: 'Choose the good ones',
              detail: 'You need 2 of the 7 good phones: (7 × 6) / 2 = 21 ways. If exactly one phone is faulty, then the other two are good. People often forget to choose them. Order does not matter, so divide by 2.',
              socratic: 'If exactly one is faulty, how many good phones are in the group, and how many ways can they be chosen?',
            },
            {
              label: 'Multiply, then divide by the total',
              detail: 'One faulty and two good: 3 × 21 = 63 groups. The chance is 63/120 = 21/40. Each way of choosing the faulty phone can go with each way of choosing the good ones. That is an "and", so you multiply.',
              socratic: 'Each choice of a faulty phone can go with each choice of two good ones. How many groups is that?',
            },
            {
              label: 'Check that every case adds up',
              detail: 'No faulty 35, one 63, two 3 × 7 = 21, three 1. 35 + 63 + 21 + 1 = 120, which is every group. Every group has 0, 1, 2 or 3 faulty phones, so these four counts must cover all 120. If they did not, one would be wrong.',
              socratic: 'What other numbers of faulty phones could you get? Do all the counts add to 120?',
            },
          ],
          answer: '21/40.',
        },
        watchOut: '"Exactly one faulty" also says the other two are good. Taking 1 faulty phone and then any 2 of the other 9 lets more faulty ones in.',
      },
      {
        id: 'a-complement-or-an-overlap-is-repaired-on-the-counts-then-divided-once',
        conceptId: 'counting-probability',
        position: 3,
        statement: 'For "at least one", count the groups that have none and take that chance from 1. It is usually far less work.',
        workedExample: {
          problem: 'Three people are picked at random from 5 women and 4 men. (a) What is the chance that at least one man is picked? (b) Ana and Ben are two of the nine. What is the chance that at least one of them is picked?',
          picture: {
            caption: 'Each strip is all 84 groups. Count the small grey part, and what is left is the answer.',
            kind: 'bars',
            rows: [
              { label: 'At least one man', parts: [{ size: 10, label: '10' }, { size: 74, label: '74 with a man', tone: 1 }] },
              { label: 'Ana or Ben', parts: [{ size: 35, label: '35 with neither' }, { size: 49, label: '49 with Ana or Ben', tone: 1 }] },
            ],
          },
          subgoals: [
            {
              label: 'Count every group of three',
              detail: '(9 × 8 × 7) / 6 = 84 groups. Three people out of nine, with no order: divide by the 6 ways to arrange three people.',
              socratic: 'How many groups of 3 can be picked from 9 people?',
            },
            {
              label: 'Count the groups with no men',
              detail: 'All three are from the 5 women: (5 × 4 × 3) / 6 = 10 groups. The opposite of "at least one man" is "no men", which means three women. Counting it directly would mean one man, two men and three men, all separately.',
              socratic: 'If no man is picked, who are the three chosen from?',
            },
            {
              label: 'Subtract from 1',
              detail: '1 − 10/84 = 74/84 = 37/42. The groups with no men and the groups with a man are all the groups there are. So the two chances add up to 1.',
              socratic: 'The other groups all have at least one man. What is their chance?',
            },
            {
              label: 'Do the same for Ana and Ben',
              detail: 'Neither is picked: all three are from the other 7, which is (7 × 6 × 5) / 6 = 35 groups. 1 − 35/84 = 49/84 = 7/12. The opposite of "Ana or Ben or both" is "neither". Take the two of them out, and choose all three from the 7 people left.',
              socratic: 'What does it mean for neither Ana nor Ben to be picked? How many people are left to choose from?',
            },
            {
              label: 'Check by adding',
              detail: 'Groups with Ana: 28. Groups with Ben: 28. Groups with both: 7. 28 + 28 − 7 = 49, the same. If Ana is in, the other two come from 8 people: (8 × 7) / 2 = 28. If both are in, the last one is any of 7. Groups with both were counted twice, so take them off once.',
              socratic: 'Groups with Ana and groups with Ben overlap. What do you take off when you add them?',
            },
          ],
          answer: '(a) 37/42. (b) 7/12.',
        },
        watchOut: 'The opposite of "at least one man" is "no men". It is not "at least one woman": a group can easily have both.',
      },
    ],
  },
  {
    id: 'conditional-probability',
    name: 'Conditional probability',
    subjectId: subject.id,
    scope: {
      id: 'conditional-probability',
      label: 'Conditional probability',
      hint: 'conditional probability independence multiplication rule',
      /*
       * The map node's pattern and its `terms` as the hint, both carried across
       * unchanged, which every promotion since the fourth has done. The
       * shortfall is in BOTH directions for the first time in this file and is
       * set out in the header, along with the second dead alternative this
       * file's three patterns have now produced.
       */
      match: /\b(conditional probability|independence \(probability theory\))(?!\w)/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'divide-by-the-condition-rather-than-by-the-whole-space',
        statement: 'Work out a chance when you already know something about the result.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'multiply-one-conditional-factor-per-draw-along-a-sequence',
        statement: 'Find the chance of several things in a row, when each changes the next.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'settle-independence-by-the-product-test-rather-than-by-how-it-sounds',
        statement: 'Tell whether knowing one thing changes the chance of another.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'conditioning-replaces-the-space-so-the-denominator-is-the-condition',
        conceptId: 'conditional-probability',
        position: 1,
        statement: 'When you learn something, some results are ruled out. Count only the ones that are left.',
        workedExample: {
          problem: 'Thirty people are at a film night. The table shows who wears glasses. You pick one person at random, and someone tells you that they are a student. What is the chance that they wear glasses?',
          table: [
            ['', 'Glasses', 'No glasses', 'Total'],
            ['Students', '6', '4', '10'],
            ['Not students', '6', '14', '20'],
            ['Total', '12', '18', '30'],
          ],
          picture: {
            caption: 'Green is the share with glasses. It is bigger among the students.',
            kind: 'bars',
            same: true,
            rows: [
              { label: 'All 30 people', parts: [{ size: 12, label: '12 with glasses', tone: 1 }, { size: 18, label: '18 without' }] },
              { label: 'Only the 10 students', parts: [{ size: 6, label: '6 with glasses', tone: 1 }, { size: 4, label: '4 without' }] },
            ],
          },
          subgoals: [
            {
              label: 'Start before you know anything',
              detail: '12 of the 30 wear glasses, so the chance is 12/30 = 2/5. This is your answer with no information. Keep it in mind, so that you can see what the new fact does to it.',
              socratic: 'If nobody tells you anything, what is the chance that the person wears glasses?',
            },
            {
              label: 'Rule people out',
              detail: 'You know it is a student, so it is one of 10 people. The other 20 are out. The bottom of the fraction was 30. It is now 10, because those are the only people it could still be.',
              socratic: 'Now you know it is a student. Who could it still be?',
            },
            {
              label: 'Count and divide',
              detail: '6 of those 10 wear glasses: 6/10 = 3/5. Being told raised the chance from 2/5 to 3/5. You are looking at one row of the table, and nothing outside it matters any more. Students here wear glasses more often than the others do.',
              socratic: 'Of the people it could still be, how many wear glasses?',
            },
            {
              label: 'Write it down',
              detail: 'This is written P(glasses | student). Read the bar as "given". In general P(A | B) = P(A and B) / P(B). Here that is (6/30) / (10/30) = 6/10, the same. Dividing the top and the bottom of 6/10 by 30 changes nothing. So you can use the rule when you know the chances and not the numbers of people.',
              socratic: 'You have 6 people who are students with glasses and 10 who are students. Which of them goes on the bottom, and why?',
            },
          ],
          answer: '3/5.',
        },
        watchOut: 'The order matters. P(student | glasses) starts from the 12 people with glasses. 6 of them are students, so it is 6/12 = 1/2, not 3/5.',
      },
      {
        id: 'a-sequence-of-draws-multiplies-one-conditional-factor-per-step',
        conceptId: 'conditional-probability',
        position: 2,
        statement: 'For things that happen one after another, multiply the chances, and let each one take account of what has already happened.',
        workedExample: {
          problem: 'A bag holds 5 red and 3 blue balls. You take one, keep it out, and take another. (a) What is the chance that both are red? (b) What is the chance of one of each colour?',
          picture: {
            caption: 'Multiply along a path. The second chance depends on which ball has gone. The four paths add to 1.',
            kind: 'tree',
            branches: [
              { label: 'Red', chance: '5/8', then: [{ label: 'Red', chance: '4/7', result: '20/56' }, { label: 'Blue', chance: '3/7', result: '15/56' }] },
              { label: 'Blue', chance: '3/8', then: [{ label: 'Red', chance: '5/7', result: '15/56' }, { label: 'Blue', chance: '2/7', result: '6/56' }] },
            ],
          },
          subgoals: [
            {
              label: 'Find the chance for the first ball',
              detail: '5 of the 8 balls are red: 5/8. Nothing has been taken out yet, so this is an ordinary chance: red balls over all the balls.',
              socratic: 'Before you take anything, what is the chance of red?',
            },
            {
              label: 'Find it for the second, given the first',
              detail: 'A red ball has gone, so 4 of the 7 left are red: 4/7. You want both to be red, so suppose that the first one was. One red ball is missing, so both the top and the bottom go down by 1.',
              socratic: 'You took a red ball and kept it. What is in the bag now?',
            },
            {
              label: 'Multiply',
              detail: '5/8 × 4/7 = 20/56 = 5/14. The first ball is red 5/8 of the time. Out of those times, the second is red 4/7 of the time. Taking a fraction of a fraction means multiplying.',
              socratic: 'In 5/8 of all tries the first ball is red. In what fraction of those is the second one red as well?',
            },
            {
              label: 'List the ways to get one of each',
              detail: 'Red then blue: 5/8 × 3/7 = 15/56. Blue then red: 3/8 × 5/7 = 15/56. "One of each" does not say which comes first, so look at both orders. They come out equal, because both have 5 × 3 on top.',
              socratic: 'In what orders could you end up with one red and one blue?',
            },
            {
              label: 'Add the ways',
              detail: 'Only one of those orders can happen, so add: 30/56 = 15/28. You add because these are separate ways for the same thing to happen. Check: two reds is 20/56, one of each is 30/56, two blues is 6/56. That makes 56/56.',
              socratic: 'You have a chance for each order. What do you do with them, and why?',
            },
          ],
          answer: '(a) 5/14. (b) 15/28.',
        },
        watchOut: 'Multiply along one path. Add across different paths. Missing a path is the most common slip.',
      },
      {
        id: 'independence-is-a-product-test-that-has-to-be-computed',
        conceptId: 'conditional-probability',
        position: 3,
        statement: 'Two events are independent when knowing that one happened does not change the chance of the other. Do not guess: work it out.',
        workedExample: {
          problem: 'You roll one die. Let A be "an even number" and B be "5 or more". Are A and B independent?',
          picture: {
            caption: 'The even share is one half in both strips, so knowing B tells you nothing about A.',
            kind: 'bars',
            same: true,
            rows: [
              { label: 'Any roll', parts: [{ size: 3, label: '2, 4, 6', tone: 1 }, { size: 3, label: '1, 3, 5' }] },
              { label: 'Only 5 or more', parts: [{ size: 1, label: '6', tone: 1 }, { size: 1, label: '5' }] },
            ],
          },
          subgoals: [
            {
              label: 'Find the chance of A on its own',
              detail: '2, 4 and 6 are even: P(A) = 3/6 = 1/2. Start with what you would say knowing nothing. Half of the six numbers are even.',
              socratic: 'If you know nothing about the roll, what is the chance that it is even?',
            },
            {
              label: 'Find it again, knowing B',
              detail: 'If the roll is 5 or more, it is 5 or 6. One of those is even: P(A | B) = 1/2. Knowing B leaves only two numbers, 5 and 6. Look at how many of those are even, and forget the rest.',
              socratic: 'Someone tells you the roll is 5 or more. What is the chance now that it is even?',
            },
            {
              label: 'Compare',
              detail: 'It did not change, so A and B are independent. You went from 3 out of 6 to 1 out of 2. The numbers are different and the fraction is the same, and the fraction is what counts.',
              socratic: 'Did being told about B change the chance of A?',
            },
            {
              label: 'Use the quick test',
              detail: 'Independent also means P(A and B) = P(A) × P(B). Only 6 is in both, so P(A and B) = 1/6, and 1/2 × 1/3 = 1/6. They match. This form is easier when you know the chances but cannot list the results. If the two sides were different, the events would not be independent.',
              socratic: 'What is the chance that the roll is even and also 5 or more? Is it the two chances multiplied?',
            },
          ],
          answer: 'Yes. P(A) is 1/2 whether or not you know B.',
        },
        watchOut: '"Cannot both happen" is not the same as independent. If a roll is even, the chance that it is odd falls from 1/2 to 0, so knowing one tells you everything about the other.',
      },
    ],
  },
  {
    id: 'bayes-theorem',
    name: "Bayes' theorem",
    subjectId: subject.id,
    scope: {
      id: 'bayes-theorem',
      label: "Bayes' theorem",
      hint: 'bayes theorem prior posterior base rate false positive',
      /*
       * The map node's pattern and its `terms` as the hint, carried across
       * unchanged, as every promotion since the fourth has done. This is the
       * FIRST of this file's four patterns with no dead alternative and no
       * overclaim — the header sets out what that cost in recall, and the sweep
       * that found the other two was run again rather than assumed.
       */
      match: /\bbayes('|’)?[- ]?(theorem|rule|law)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'reverse-a-conditional-by-building-the-overlap-from-the-other-direction',
        statement: 'Turn "how likely is a positive test if you are ill" into "how likely are you to be ill if the test is positive".',
        taskKinds: ['evaluate'],
      },
      {
        id: 'build-the-denominator-as-a-sum-over-the-cases-and-move-the-base-rate-alone',
        statement: 'Take account of how common something was to begin with.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'update-in-odds-form-so-that-the-prior-is-visibly-a-factor',
        statement: 'Use odds to update a chance quickly when evidence comes in.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'reversing-a-conditional-is-the-definition-written-twice-and-divided',
        conceptId: 'bayes-theorem',
        position: 1,
        statement: 'You may know how often a test is positive for people who are ill. To find how likely someone with a positive test is to be ill, imagine a crowd and count.',
        workedExample: {
          problem: 'One person in 100 has an illness. The test is positive for 9 in 10 of the people who have it, and also for 1 in 10 of the people who do not. Your test is positive. What is the chance that you have the illness?',
          table: [
            ['In 1000 people', 'Positive', 'Negative', 'Total'],
            ['Have it', '9', '1', '10'],
            ['Do not', '99', '891', '990'],
            ['Total', '108', '892', '1000'],
          ],
          picture: {
            caption: 'Green has the illness. It is a thin slice of everyone, and still a small slice of the positive tests.',
            kind: 'bars',
            same: true,
            rows: [
              { label: '1000 people: 10 have it', parts: [{ size: 10, tone: 1 }, { size: 990, label: '990 do not' }] },
              { label: '108 positive tests: 9 have it', parts: [{ size: 9, tone: 1 }, { size: 99, label: '99 do not' }] },
            ],
          },
          subgoals: [
            {
              label: 'Imagine 1000 people',
              detail: '1 in 100 has it, so 10 have it and 990 do not. Any big round number works. 1000 is large enough to keep every count whole. People are easier to think about than fractions of fractions.',
              socratic: 'Picture 1000 people. How many of them have the illness?',
            },
            {
              label: 'Test the ones who have it',
              detail: '9 in 10 of the 10 test positive: 9 people. This is the number the test makers tell you. It is about ill people only, and there are very few of them.',
              socratic: 'Of the people who have it, how many get a positive test?',
            },
            {
              label: 'Test the ones who do not',
              detail: '1 in 10 of the 990 test positive too: 99 people. The test is wrong only 1 time in 10 here. But it is used on 990 people, and a small share of a big group is a lot of people.',
              socratic: 'The test is sometimes wrong about healthy people. How many of the 990 get a positive test?',
            },
            {
              label: 'Look only at the positive tests',
              detail: '9 + 99 = 108 people test positive, and 9 of them have it: 9/108 = 1/12. You know your test was positive, so you are one of these 108 people. Most of them are well. That is why the chance is so much lower than 9 in 10.',
              socratic: 'You are one of the people with a positive test. How many are there, and how many of them are ill?',
            },
            {
              label: 'Write it as a rule',
              detail: 'P(ill | positive) = P(positive | ill) × P(ill) / P(positive). Here that is (9/10 × 1/100) / (108/1000) = 1/12. This is called Bayes’ theorem. The top is the people who are ill and positive, as a share of everyone. The bottom is everyone who is positive. It is the same sum as the 9 and the 108, with each divided by 1000.',
              socratic: 'Which three numbers did you use to get from "positive if ill" to "ill if positive"?',
            },
          ],
          answer: '1/12, or about 8%.',
        },
        watchOut: '9 in 10 is the chance of a positive test if you are ill. You were asked for the chance that you are ill if the test is positive. They are different because healthy people are far more common, so even a few mistakes among them add up.',
      },
      {
        id: 'the-denominator-is-a-sum-over-the-cases-so-the-base-rate-enters-three-times',
        conceptId: 'bayes-theorem',
        position: 2,
        statement: 'Every way the evidence could have come about goes on the bottom of the fraction. How common each one was to begin with can change the answer a great deal.',
        workedExample: {
          problem: 'The word "prize" is in 3 in 10 spam emails and in 1 in 100 real ones. An email has the word "prize" in it. What is the chance that it is spam (a) if half of your email is spam, and (b) if only 1 in 20 is spam?',
          table: [
            ['Of 2000 emails, with "prize"', 'Half are spam', '1 in 20 is spam'],
            ['Spam', '300', '30'],
            ['Real', '10', '19'],
            ['Total', '310', '49'],
          ],
          picture: {
            caption: 'Emails with the word "prize". Green is spam. The word is the same, and the shares are very different.',
            kind: 'bars',
            same: true,
            rows: [
              { label: 'Half of all email is spam: 300 spam, 10 real', parts: [{ size: 300, label: '300 spam', tone: 1 }, { size: 10 }] },
              { label: '1 in 20 is spam: 30 spam, 19 real', parts: [{ size: 30, label: '30 spam', tone: 1 }, { size: 19, label: '19 real' }] },
            ],
          },
          subgoals: [
            {
              label: 'Imagine 2000 emails, half of them spam',
              detail: '1000 are spam and 1000 are real. Choose a number that splits evenly. With 2000 emails, half and half gives 1000 of each.',
              socratic: 'Imagine 2000 emails. If half are spam, how many of each kind are there?',
            },
            {
              label: 'Count the ones with the word',
              detail: 'Spam: 3/10 of 1000 = 300. Real: 1/100 of 1000 = 10. Altogether 310. The word gets into an email in one of two ways: it is spam with the word, or it is real with the word. Both go on the bottom.',
              socratic: 'How many of the spam emails have the word in them? How many of the real ones?',
            },
            {
              label: 'Divide',
              detail: '300/310 = 30/31. It is almost certainly spam. You know that the email has the word, so it is one of the 310. Count how many of those are spam.',
              socratic: 'Of all the emails with the word, what fraction is spam?',
            },
            {
              label: 'Start again with less spam',
              detail: 'Now 100 are spam and 1900 are real. With the word: 30 spam and 19 real, 49 altogether. 1 in 20 of 2000 is 100. Nothing about the word has changed: it is still in 3 in 10 spam emails and 1 in 100 real ones.',
              socratic: 'If only 1 in 20 is spam, how many of the 2000 are spam? How many of each kind now have the word?',
            },
            {
              label: 'Divide again and compare',
              detail: '30/49, only a little over half. The word is the same evidence. What changed is how common spam was. So the word alone does not tell you the answer. You also have to ask how common spam is where the email came from.',
              socratic: 'The word is just as common in spam as before. So why has the answer changed so much?',
            },
          ],
          answer: '(a) 30/31. (b) 30/49.',
        },
        watchOut: 'Include every way it could happen. The bottom of the fraction is spam with the word plus real email with the word, not spam alone.',
      },
      {
        id: 'in-odds-form-the-update-is-one-multiplication-by-the-likelihood-ratio',
        conceptId: 'bayes-theorem',
        position: 3,
        statement: 'There is a quick way using odds. Each piece of evidence multiplies the odds by how many times more likely it is when the thing is true.',
        workedExample: {
          problem: 'One person in 100 has an illness. The test is positive for 9 in 10 of the people who have it and for 1 in 10 of the people who do not. (a) Your test is positive. What is the chance that you have it? (b) A second, separate test is positive too. What is the chance now?',
          picture: {
            caption: 'Green is the chance that you have it. Each positive test makes it grow.',
            kind: 'bars',
            same: true,
            rows: [
              { label: 'Before any test: 1 to 99', parts: [{ size: 1, tone: 1 }, { size: 99, label: '99' }] },
              { label: 'After one positive: 1 to 11', parts: [{ size: 1, label: '1', tone: 1 }, { size: 11, label: '11' }] },
              { label: 'After two: 9 to 11', parts: [{ size: 9, label: '9', tone: 1 }, { size: 11, label: '11' }] },
            ],
          },
          subgoals: [
            {
              label: 'Write the starting odds',
              detail: '1 person has it for every 99 who do not. The odds are 1 to 99. Odds compare two groups directly, the ones who have it and the ones who do not. There is no total, which keeps the numbers small.',
              socratic: 'For each person who has the illness, how many do not?',
            },
            {
              label: 'Ask how strong the evidence is',
              detail: 'A positive test is 9/10 likely if you have it and 1/10 if you do not. That is 9 times as likely. Compare the same result in the two groups. If the test were positive equally often in both, the answer would be 1, and it would tell you nothing.',
              socratic: 'How many times more likely is a positive test for someone who has it?',
            },
            {
              label: 'Multiply',
              detail: '9 × 1 to 99 is 9 to 99, which is the same as 1 to 11. Only the first number changes, because the evidence counts in favour of having it. Then simplify, as you would with a fraction.',
              socratic: 'The evidence is 9 times as likely if you are ill. What does that do to odds of 1 to 99?',
            },
            {
              label: 'Turn the odds into a chance',
              detail: '1 who has it for every 11 who do not is 1 in 12: a chance of 1/12. Add the two sides to get the total: 1 + 11 = 12 people, and 1 of them has it. This is the same 1/12 as counting a crowd gives.',
              socratic: 'With odds of 1 to 11, how many people is that altogether, and how many of them are ill?',
            },
            {
              label: 'Add the second test',
              detail: 'Multiply by 9 again: 9 to 11. That is a chance of 9/20. Start from the odds you have now, 1 to 11, not from the beginning. 9 out of 9 + 11 = 20 is 9/20. This needs the second test to be separate: its mistakes must not go along with those of the first.',
              socratic: 'A second positive test comes in. Do you have to start again, or can you carry on from 1 to 11?',
            },
          ],
          answer: '(a) 1/12. (b) 9/20.',
        },
        watchOut: 'Odds of 1 to 11 are a chance of 1/12, not 1/11. Also, multiplying twice is only right if the second test does not make the same mistakes as the first.',
      },
    ],
  },
  {
    id: 'random-variables',
    name: 'Random variables',
    subjectId: subject.id,
    scope: {
      id: 'random-variables',
      label: 'Random variables',
      hint: 'random variable discrete continuous distribution pmf pdf',
      /*
       * The map node's pattern and its `terms` as the hint, carried across
       * unchanged, as every promotion since the fourth has done. The header
       * records what it costs: the trailing `\b` sits between `variable` and any
       * `s`, so every plural title in the area is unreachable, and
       * "Continuous random variable" is reached where this concept is discrete
       * throughout. Both are asserted by name in tests/concepts-logic.mjs, and
       * neither is repaired here — widening in the same change that adds
       * material would move recognition and the written-concept count at once.
       */
      match: /\brandom variable\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'read-a-probability-off-a-preimage-rather-than-off-the-list-of-values',
        statement: 'Find the chance that a random number takes a given value.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'build-the-whole-distribution-and-check-it-against-one',
        statement: 'Write out every value with its chance, and check the table.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'rebuild-a-distribution-under-a-new-rule-and-know-which-rebuild-needs-a-division',
        statement: 'Work out the new table when you change the numbers by a rule, or learn something about the result.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'a-value-of-the-variable-names-a-set-of-outcomes-so-its-probability-is-that-set-over-the-space',
        conceptId: 'random-variables',
        position: 1,
        statement: 'A random variable is a number you get from a random result, such as the total of two dice. To find the chance of one value, find all the results that give it.',
        workedExample: {
          problem: 'You roll two fair dice. Let X be the difference between them: the bigger number minus the smaller, or 0 if they are the same. What is the chance that X is 4?',
          picture: {
            caption: 'The number in each square is the difference between the two dice. 4 of the 36 squares say 4.',
            kind: 'grid',
            rows: ['1', '2', '3', '4', '5', '6'],
            cols: ['1', '2', '3', '4', '5', '6'],
            across: 'Second die',
            on: [[0, 4], [1, 5], [4, 0], [5, 1]],
            text: [
              ['0', '1', '2', '3', '4', '5'],
              ['1', '0', '1', '2', '3', '4'],
              ['2', '1', '0', '1', '2', '3'],
              ['3', '2', '1', '0', '1', '2'],
              ['4', '3', '2', '1', '0', '1'],
              ['5', '4', '3', '2', '1', '0'],
            ],
          },
          subgoals: [
            {
              label: 'See how X works',
              detail: 'X turns each roll into one number. A roll of 2 and 5 gives 3. A roll of 6 and 6 gives 0. So X is a rule: give it a roll, and it gives back a number. The chance is in the roll, not in the rule.',
              socratic: 'If the dice show 2 and 5, what is X? What if they both show 6?',
            },
            {
              label: 'Find the results that give 4',
              detail: '1 and 5, 5 and 1, 2 and 6, 6 and 2. That is 4 results. Work backwards from the value. Two dice numbers that are 4 apart are 1 and 5, or 2 and 6, and each can come either way round.',
              socratic: 'Which rolls have a difference of 4? Have you counted both orders?',
            },
            {
              label: 'Divide by all the results',
              detail: 'There are 36 equally likely rolls: 4/36 = 1/9. X can be 0, 1, 2, 3, 4 or 5, but those six values are not equally likely. The 36 rolls are, so count rolls.',
              socratic: 'How many rolls are there altogether, and are they equally likely?',
            },
            {
              label: 'Write it down',
              detail: 'P(X = 4) = 1/9. "X = 4" is short for "a roll whose difference is 4". The capital letter is the name of the number you have not seen yet. The 4 is the value you are asking about.',
              socratic: 'What does "X = 4" mean in words?',
            },
          ],
          answer: 'P(X = 4) = 1/9.',
        },
        watchOut: 'X can be 0, 1, 2, 3, 4 or 5. That is six values, but they are not equally likely, so the chance of a 4 is not 1/6.',
      },
      {
        id: 'the-values-partition-the-space-so-the-table-adds-to-one-and-they-are-not-equally-likely',
        conceptId: 'random-variables',
        position: 2,
        statement: 'List every value with its chance. This table is called the distribution. The chances must add up to 1, because something has to happen.',
        workedExample: {
          problem: 'You toss a fair coin three times. Let X be the number of heads. Write the table for X, then find the chance of at least two heads.',
          table: [
            ['Heads', '0', '1', '2', '3'],
            ['Results', 'TTT', 'HTT, THT, TTH', 'HHT, HTH, THH', 'HHH'],
            ['Chance', '1/8', '3/8', '3/8', '1/8'],
          ],
          picture: {
            caption: 'The height is the chance. Green is at least two heads: 3/8 + 1/8.',
            kind: 'columns',
            columns: [
              { label: '0', value: 1, text: '1/8' },
              { label: '1', value: 3, text: '3/8' },
              { label: '2', value: 3, text: '3/8', on: true },
              { label: '3', value: 1, text: '1/8', on: true },
            ],
            under: 'Number of heads',
          },
          subgoals: [
            {
              label: 'Sort the results by their value',
              detail: 'There are 8 results. One has no heads, three have one, three have two, and one has three. Each coin has 2 sides, so there are 2 × 2 × 2 = 8 results. Put each one in the column for its number of heads.',
              socratic: 'There are 8 results for three tosses. How many have no heads? One? Two? Three?',
            },
            {
              label: 'Turn counts into chances',
              detail: 'Divide each count by 8: 1/8, 3/8, 3/8, 1/8. All 8 results are equally likely, so each is worth 1/8. A column with three results in it is worth three of those.',
              socratic: 'All 8 results are equally likely. What is the chance of each value?',
            },
            {
              label: 'Check the total',
              detail: '1/8 + 3/8 + 3/8 + 1/8 = 1. If it were not 1, a result would be missing or counted twice. Every result goes in exactly one column, so together the columns hold everything that can happen. This check finds most mistakes.',
              socratic: 'What should all the chances in the table add up to? Why?',
            },
            {
              label: 'Add the values you want',
              detail: 'At least two heads means 2 or 3: 3/8 + 1/8 = 1/2. X has only one value at a time, so there is nothing to take off. You add the columns for 2 and for 3 because either will do. This is why the table is useful: you can answer any question about X from it.',
              socratic: 'Which columns count as "at least two heads"? Can two of them happen at once?',
            },
          ],
          answer: '0, 1, 2 and 3 heads have chances 1/8, 3/8, 3/8 and 1/8. At least two heads has chance 1/2.',
        },
        watchOut: '"At least two" includes two. "More than two" does not.',
      },
      {
        id: 'a-new-rule-over-the-same-outcomes-merges-values-and-the-probabilities-of-what-it-merges-add',
        conceptId: 'random-variables',
        position: 3,
        statement: 'If you change the numbers by a rule, some results may now give the same number. Put those together and add their chances.',
        workedExample: {
          problem: 'A spinner shows −1, 0, 1 or 2, with chances 1/8, 1/4, 1/2 and 1/8. Your score is the square of the number. (a) Write the table for your score. (b) Someone tells you that your score is not 0. What is the chance that it is 4?',
          table: [
            ['Spinner', '−1', '0', '1', '2'],
            ['Chance', '1/8', '1/4', '1/2', '1/8'],
            ['Score', '1', '0', '1', '4'],
          ],
          picture: {
            caption: 'The chance of each score. The middle column is two results put together: −1 and 1.',
            kind: 'columns',
            columns: [
              { label: '0', value: 2, text: '1/4' },
              { label: '1', value: 5, text: '5/8', on: true },
              { label: '4', value: 1, text: '1/8' },
            ],
            under: 'Score',
          },
          subgoals: [
            {
              label: 'Apply the rule to each number',
              detail: '−1 and 1 both score 1. 0 scores 0. 2 scores 4. Work on the numbers first and leave the chances alone. Squaring −1 gives 1, because a negative times a negative is positive.',
              socratic: 'What does each number on the spinner score?',
            },
            {
              label: 'Put equal scores together',
              detail: 'A score of 1 comes from −1 or 1: 1/8 + 1/2 = 5/8. There are now two ways to score 1. Either will do, so add their chances. They do not have to be equal.',
              socratic: 'Two numbers on the spinner give the same score. What is the chance of that score?',
            },
            {
              label: 'Write the new table and check it',
              detail: 'Score 0 has 1/4, score 1 has 5/8, score 4 has 1/8. They add to 1. Four spinner numbers became three scores, but no chance was lost. That is why the total is still 1.',
              socratic: 'What is the chance of each score? Do they add up to 1?',
            },
            {
              label: 'Now use what you were told',
              detail: 'A score of 0 is ruled out. What is left has chance 1 − 1/4 = 3/4. Knowing that the score is not 0 leaves only scores 1 and 4. Their chances, 5/8 and 1/8, add to 3/4.',
              socratic: 'If the score is not 0, how much of the total chance is left?',
            },
            {
              label: 'Divide by what is left',
              detail: '(1/8) / (3/4) = 1/6. You are asking what share of that 3/4 is a score of 4. 1/8 is one of six equal parts of 6/8, so the share is 1/6.',
              socratic: 'Out of that 3/4, how much belongs to a score of 4?',
            },
          ],
          answer: '(a) Scores 0, 1 and 4 have chances 1/4, 5/8 and 1/8. (b) 1/6.',
        },
        watchOut: 'These are two different changes. Applying a rule only adds chances together. You divide only when you learn something that rules results out.',
      },
    ],
  },
  {
    id: 'expectation',
    name: 'Expectation',
    subjectId: subject.id,
    scope: {
      id: 'expectation',
      label: 'Expectation',
      hint: 'expectation expected value linearity mean',
      /*
       * The map node's pattern and its `terms` as the hint, carried across
       * unchanged, as every promotion since the fourth has done.
       *
       * IT IS ALIVE AND IT IS NARROW, which is a different shortfall from the
       * two shapes already in this file. The concept below carries a `\b` that
       * reaches a singular title and no plural, and the two below that carry
       * DEAD `\b`-after-`)` alternatives. This one has neither fault and a
       * third: the pattern names the encyclopaedia's title for this concept
       * exactly — "Expected value" is where the article is filed — and so takes
       * it and nothing else. What it cannot reach is every title that says
       * EXPECTATION instead, which is most of the family: "Conditional
       * expectation", "Law of total expectation", "Expectation value". A
       * learner reading any of those is not offered this concept.
       *
       * Not repaired here, for the reason the three below give: widening a
       * pattern in the same change that adds material moves recognition and the
       * written-concept count at once, and the two want separate measurements.
       * The misses are asserted by name in tests/concepts-logic.mjs, since a
       * recall gap is invisible by construction.
       */
      match: /\bexpected value\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'total-value-times-probability-and-know-what-kind-of-number-comes-out',
        statement: 'Find the average result you should expect in the long run.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'push-the-expectation-through-a-linear-rule-and-find-where-the-licence-stops',
        statement: 'Find the new average when every value is multiplied or has something added.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'add-expectations-across-two-rules-and-test-what-the-addition-did-not-need',
        statement: 'Add averages together, even when the things affect each other.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'the-expectation-weights-each-value-by-its-probability-so-two-rules-sharing-a-value-list-differ',
        conceptId: 'expectation',
        position: 1,
        statement: 'The expected value is the average you would get if you did something many times. Multiply each value by its chance, and add.',
        workedExample: {
          problem: 'In a free game you win £10 with chance 1/10, £2 with chance 3/10, and nothing the rest of the time. How much do you win on average?',
          table: [
            ['Win', '£10', '£2', '£0'],
            ['Chance', '1/10', '3/10', '6/10'],
            ['Win × chance', '£1', '£0.60', '£0'],
          ],
          picture: {
            caption: 'Ten typical games: £10 once and £2 three times make £16. Shared over 10 games, that is £1.60 each.',
            kind: 'bars',
            rows: [
              { label: '10 games', parts: [{ size: 1, label: '£10', tone: 1 }, { size: 1, label: '£2', tone: 2 }, { size: 1, label: '£2', tone: 2 }, { size: 1, label: '£2', tone: 2 }, { size: 1, label: '£0' }, { size: 1, label: '£0' }, { size: 1, label: '£0' }, { size: 1, label: '£0' }, { size: 1, label: '£0' }, { size: 1, label: '£0' }] },
            ],
          },
          subgoals: [
            {
              label: 'List every result, and include nothing',
              detail: 'The chances must add to 1, so winning nothing has chance 1 − 1/10 − 3/10 = 6/10. Winning nothing adds £0, so it is easy to leave out. But it is the most common result, and it is what keeps the average low.',
              socratic: 'The two prizes have chances 1/10 and 3/10. What else can happen, and how likely is it?',
            },
            {
              label: 'Multiply each win by its chance',
              detail: '10 × 1/10 = 1, 2 × 3/10 = 0.6, and 0 × 6/10 = 0. The chance says how big a share of the games have that win. So 2 × 3/10 is what the £2 wins bring in, per game.',
              socratic: 'In 10 games, about how many times do you win £10? What does that add to each game on average?',
            },
            {
              label: 'Add them',
              detail: '1 + 0.6 + 0 = 1.6, so £1.60 a game. This is written E[X], where X is what you win. You never divide by the number of values. The chances have already done the sharing out.',
              socratic: 'What do the three parts come to?',
            },
            {
              label: 'Say what it means',
              detail: 'In 100 games you would win about £160. You never win £1.60 in a single game. If a game cost £2, you would lose about 40p each time. The average is about the long run, not the next game. It is the fair price: at £1.60 a game, neither side would gain over time.',
              socratic: 'Could you ever win exactly £1.60? Then what does £1.60 tell you?',
            },
          ],
          answer: '£1.60 a game.',
        },
        watchOut: 'Do not just average the prizes. (10 + 2 + 0) / 3 = 4 treats all three as equally likely, and they are not.',
      },
      {
        id: 'a-linear-rule-can-be-pushed-through-the-expectation-and-the-total-of-one-is-what-licenses-it',
        conceptId: 'expectation',
        position: 2,
        statement: 'If you multiply every value and then add something, the average changes in the same way. This does not work for other rules, such as squaring.',
        workedExample: {
          problem: 'A taxi charges £3 plus £2 a mile. A ride is 1 mile with chance 1/2, 2 miles with chance 1/4, and 5 miles with chance 1/4. (a) What is the average fare? (b) Is the average of the distance squared the same as the square of the average distance?',
          table: [
            ['Miles', '1', '2', '5'],
            ['Chance', '1/2', '1/4', '1/4'],
            ['Fare', '£5', '£7', '£13'],
            ['Miles squared', '1', '4', '25'],
          ],
          picture: {
            caption: 'The fares lie on a straight line, so the average ride has the average fare.',
            kind: 'graph',
            x: [0, 6, 1],
            y: [0, 15, 5],
            lines: [{ m: 2, c: 3, label: 'Fare in pounds, for each number of miles' }],
            points: [{ x: 1, y: 5, label: '£5' }, { x: 2.25, y: 7.5, label: 'average: £7.50' }, { x: 5, y: 13, label: '£13' }],
          },
          subgoals: [
            {
              label: 'Find the average distance',
              detail: '1 × 1/2 + 2 × 1/4 + 5 × 1/4 = 2.25 miles. This is the value-times-chance sum, done on the miles. Half the rides are short, so the average is nearer to 2 than to 5.',
              socratic: 'What is the average length of a ride?',
            },
            {
              label: 'Apply the price to the average',
              detail: '3 + 2 × 2.25 = 7.50, so £7.50. Every ride pays the same £3 and the same £2 a mile. So you can average the miles first and work out the price once.',
              socratic: 'Every extra mile costs £2. So what does an average of 2.25 miles cost?',
            },
            {
              label: 'Check it the long way',
              detail: 'The fares are £5, £7 and £13: 5 × 1/2 + 7 × 1/4 + 13 × 1/4 = 7.50. The same. Here you work out three prices and then average. It is more work, and it agrees.',
              socratic: 'What is the fare for each ride? Does averaging those fares agree?',
            },
            {
              label: 'Try squaring',
              detail: 'The average of the squares is 1 × 1/2 + 4 × 1/4 + 25 × 1/4 = 7.75. The square of the average is 2.25 × 2.25 = 5.0625. They differ. Squaring makes the long rides count for far more: 5 miles becomes 25. So one long ride pulls the average of the squares up.',
              socratic: 'Square each distance and then average. Is that the same as squaring 2.25?',
            },
            {
              label: 'Write the rule',
              detail: 'E[aX + b] = a × E[X] + b, for any numbers a and b. For any other rule, work out the new values first and then average them. Here a is 2 and b is 3. The rule works because every value is stretched and moved in the same way, so the average is too.',
              socratic: 'Which kinds of rule can you apply straight to the average?',
            },
          ],
          answer: '(a) £7.50. (b) No: 7.75 and 5.0625.',
        },
        watchOut: 'Squaring makes big values count for much more, so the average of the squares is larger than the square of the average unless every value is the same.',
      },
      {
        id: 'expectation-adds-across-two-rules-on-one-space-whether-or-not-they-are-independent',
        conceptId: 'expectation',
        position: 3,
        statement: 'The average of a sum is the sum of the averages. This is true even when the things you add affect each other.',
        workedExample: {
          problem: '(a) What is the average total of two fair dice? (b) Four friends drop their phones in a bag and each takes one out at random. On average, how many get their own phone back?',
          picture: {
            caption: 'How many of the 36 rolls give each total. The picture balances at 7.',
            kind: 'columns',
            columns: [
              { label: '2', value: 1, text: '1', on: false },
              { label: '3', value: 2, text: '2', on: false },
              { label: '4', value: 3, text: '3', on: false },
              { label: '5', value: 4, text: '4', on: false },
              { label: '6', value: 5, text: '5', on: false },
              { label: '7', value: 6, text: '6', on: true },
              { label: '8', value: 5, text: '5', on: false },
              { label: '9', value: 4, text: '4', on: false },
              { label: '10', value: 3, text: '3', on: false },
              { label: '11', value: 2, text: '2', on: false },
              { label: '12', value: 1, text: '1', on: false },
            ],
            under: 'Total of two dice',
          },
          subgoals: [
            {
              label: 'Find the average of one die',
              detail: '(1 + 2 + 3 + 4 + 5 + 6) / 6 = 3.5. The six numbers are equally likely, so just share the total out. No die shows 3.5, and that is fine for an average.',
              socratic: 'What is the average roll of one die?',
            },
            {
              label: 'Add the two dice',
              detail: '3.5 + 3.5 = 7. No need to list 36 results. The total is one die plus the other. So its average is one average plus the other. Listing all 36 rolls would give 7 as well.',
              socratic: 'What is the average of the two dice added together?',
            },
            {
              label: 'Count 1 or 0 for each friend',
              detail: 'For each friend, count 1 if they get their own phone and 0 if not. The total is the number you want. This turns a hard question into four easy ones. If Ana and Cal get their own phones, the total is 1 + 0 + 1 + 0 = 2.',
              socratic: 'How could you write "how many get their own phone" as a sum with one part for each friend?',
            },
            {
              label: 'Find the average for one friend',
              detail: 'Any of the 4 phones is equally likely, so the chance is 1/4 and the average is 1 × 1/4 + 0 × 3/4 = 1/4. Look at one friend and forget the others. When you count only 1 or 0, the average is the same as the chance of a 1.',
              socratic: 'Look at just one friend. What is the chance that they get their own phone?',
            },
            {
              label: 'Add all four',
              detail: '1/4 + 1/4 + 1/4 + 1/4 = 1. The friends do affect each other: if three have their own, so does the fourth. Adding averages still works. Finding the chance of exactly 0, 1, 2 or 4 matches would take much longer. You did not need any of them. With 100 friends, the answer would still be 1.',
              socratic: 'What do the four averages add to? Does it matter that one friend’s phone affects the others?',
            },
          ],
          answer: '(a) 7. (b) 1.',
        },
        watchOut: 'You can always add averages. You cannot always multiply them: E[X × Y] is E[X] × E[Y] if X and Y are independent, but often not otherwise.',
      },
    ],
  },
  {
    id: 'variance-and-covariance',
    name: 'Variance and covariance',
    subjectId: subject.id,
    scope: {
      id: 'variance-and-covariance',
      label: 'Variance and covariance',
      hint: 'variance standard deviation covariance correlation independence',
      /*
       * The map node's pattern and its `terms` as the hint, carried across
       * unchanged, as every promotion since the fourth has done.
       *
       * AND FOR ONCE THE SHORTFALL RUNS THE OTHER WAY, which is the fourth
       * distinct shape this file has recorded for one of these patterns. Two of
       * the concepts below carry DEAD `\b`-after-`)` alternatives, one reaches a
       * singular title and no plural, and the concept directly below names the
       * encyclopaedia's exact title for itself and so reaches that and nothing
       * else in its family. This one misses nothing: `Variance`, `Covariance`,
       * `Standard deviation` and `Correlation` are each an article title, each
       * alternative ends in a letter so the closing `\b` bites on all four, and
       * every name the material uses is reachable.
       *
       * WHAT IT DOES INSTEAD IS OVER-REACH, and that is invisible to the
       * recognition figure in exactly the way a miss is. `\bvariance\b` takes
       * "Analysis of variance", which is `anova-and-design`, a node of
       * `statistics` with a pattern of its own — so a learner reading about
       * ANOVA is offered this concept. Wrong rather than dishonest: what is
       * written below is the spread of a distribution, and partitioning one
       * across the groups of a designed experiment is that node's subject and
       * nothing here touches it.
       *
       * NOT REPAIRED, for the reason the six below give about their own
       * patterns: narrowing one in the same change that adds material moves
       * recognition and the written-concept count at once, and the two want
       * separate measurements. Asserted by name in tests/concepts-logic.mjs,
       * because a pattern that claims a neighbour's article is the one fault
       * here that no coverage line can show — a miss lowers a number and an
       * over-reach raises it.
       */
      match: /\b(variance|covariance|standard deviation|correlation)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'total-the-squared-deviations-weighted-and-measure-what-ignoring-the-table-costs',
        statement: 'Measure how spread out the values are.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'reach-the-spread-from-two-totals-and-measure-the-push-through-it-forbids',
        statement: 'Use the quick way to find the variance from two averages.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'add-two-spreads-and-find-the-term-that-stops-them-adding-and-what-makes-it-vanish',
        statement: 'Find the spread of a total, when its parts are independent and when they are not.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'the-spread-is-a-weighted-total-of-squared-deviations-so-the-table-decides-it-and-not-the-value-list',
        conceptId: 'variance-and-covariance',
        position: 1,
        statement: 'The variance says how spread out the values are. It is the average of the squared distance from the mean.',
        workedExample: {
          problem: 'Two games both pay £5 on average. Game A pays £4 or £6, equally likely. Game B pays £25 with chance 1/5 and nothing with chance 4/5. What is the variance of each?',
          table: [
            ['Game B pays', '£0', '£25'],
            ['Chance', '4/5', '1/5'],
            ['Distance from 5', '−5', '20'],
            ['Squared', '25', '400'],
          ],
          picture: {
            caption: 'Game B. Its two results are far from the mean of 5: one is 5 below and the other 20 above.',
            kind: 'line',
            from: 0,
            to: 25,
            step: 5,
            marks: [{ at: 0, label: '£0' }, { at: 5, label: 'mean', tone: 2 }, { at: 25, label: '£25' }],
            jumps: [{ from: 5, to: 0, label: '−5' }, { from: 5, to: 25, label: '20' }],
          },
          subgoals: [
            {
              label: 'Check the averages',
              detail: 'A: 4 × 1/2 + 6 × 1/2 = 5. B: 0 × 4/5 + 25 × 1/5 = 5. The average cannot tell them apart. The two games have the same average, but they do not feel the same. One is steady and the other is mostly nothing. You need a second number to say so.',
              socratic: 'What does each game pay on average? Does that tell you which one is riskier?',
            },
            {
              label: 'Find the distances from the mean',
              detail: 'A is always 1 away. B is 5 below or 20 above. Spread is about how far the results are from the middle, so measure from the mean. A minus sign means below it.',
              socratic: 'How far from £5 is each possible payment?',
            },
            {
              label: 'Square them',
              detail: 'A: 1 and 1. B: 25 and 400. Without squaring, the distances below and above the mean would cancel out. Squaring makes every distance positive. It also makes a big distance count for much more than a small one.',
              socratic: 'If you averaged −5 and 20 using their chances, what would you get? So why square first?',
            },
            {
              label: 'Average the squares, using the chances',
              detail: 'A: 1. B: 25 × 4/5 + 400 × 1/5 = 20 + 80 = 100. This is an average like any other, so use the chances. 400 has a chance of only 1/5, and it still gives most of the 100.',
              socratic: 'B is 5 away four times in five, and 20 away once in five. What is the average squared distance?',
            },
            {
              label: 'Take the square root for a distance in pounds',
              detail: 'The root of the variance is the standard deviation: £1 for A and £10 for B. The variance is in squared pounds, which nobody can picture. Taking the root undoes the squaring and brings you back to pounds.',
              socratic: 'The variance is in "square pounds". How do you get back to pounds?',
            },
          ],
          answer: 'The variance is 1 for game A and 100 for game B.',
        },
        watchOut: 'Use the chances here too. Averaging 25 and 400 as if they were equally likely gives 212.5, which is wrong.',
      },
      {
        id: 'the-spread-is-the-second-total-minus-the-square-of-the-first-and-that-gap-measures-a-forbidden-push-through',
        conceptId: 'variance-and-covariance',
        position: 2,
        statement: 'There is a quicker way: average the squares, then take away the square of the average.',
        workedExample: {
          problem: 'X is 1, 2 or 5, with chances 1/4, 1/2 and 1/4. (a) Find the variance of X the quick way. (b) What is the variance of 2X + 3?',
          table: [
            ['X', '1', '2', '5'],
            ['Chance', '1/4', '1/2', '1/4'],
            ['X squared', '1', '4', '25'],
          ],
          picture: {
            caption: 'The three values of X and their mean, 2.5. Adding 3 would slide all of them along together. Doubling would stretch every gap.',
            kind: 'line',
            from: 0,
            to: 6,
            step: 1,
            marks: [{ at: 1 }, { at: 2 }, { at: 2.5, label: 'mean', tone: 2 }, { at: 5 }],
            jumps: [{ from: 2.5, to: 1, label: '−1.5' }, { from: 2.5, to: 5, label: '2.5' }],
          },
          subgoals: [
            {
              label: 'Find the average',
              detail: '1 × 1/4 + 2 × 1/2 + 5 × 1/4 = 2.5. You need this for both methods. It is each value times its chance, added up.',
              socratic: 'What is E[X]?',
            },
            {
              label: 'Find the average of the squares',
              detail: '1 × 1/4 + 4 × 1/2 + 25 × 1/4 = 8.5. Square the values of X and leave the chances alone. Squaring X does not change how likely it is.',
              socratic: 'Square each value first. What is the average now?',
            },
            {
              label: 'Subtract',
              detail: '8.5 − 2.5 × 2.5 = 8.5 − 6.25 = 2.25. Take the square of the mean, 6.25, away from the average of the squares, and not the other way round. A variance can never be negative.',
              socratic: 'You have the average of the squares, and the average. What do you take from what?',
            },
            {
              label: 'Check it the long way',
              detail: 'The squared distances from 2.5 are 2.25, 0.25 and 6.25. Their average is 0.5625 + 0.125 + 1.5625 = 2.25. The same. For this method you needed three distances, each with decimals. The quick way needed only the mean and the squares.',
              socratic: 'How could you check this using distances from the mean?',
            },
            {
              label: 'See what 2X + 3 does',
              detail: 'Adding 3 moves every value and the mean together, so the distances do not change. Doubling doubles each distance, so the squares are 4 times as big: 4 × 2.25 = 9. The variance only cares about distances. So the 3 disappears, and the 2 is squared: 2 × 2 = 4.',
              socratic: 'If you add 3 to every value, do they get further apart? What if you double them?',
            },
          ],
          answer: '(a) 2.25. (b) 9.',
        },
        watchOut: 'Keep the order straight: average of the squares minus square of the average. If your variance comes out negative, you have them the wrong way round.',
      },
      {
        id: 'the-spreads-add-exactly-when-the-joint-term-vanishes-and-independence-is-enough-for-that-but-is-not-needed-by-it',
        conceptId: 'variance-and-covariance',
        position: 3,
        statement: 'When two things are independent, their variances add. When they are not, you also need the covariance, which says whether they tend to go up together.',
        workedExample: {
          problem: 'You toss a coin. X is 1 for heads and 0 for tails. Find the variance of X + Y when (a) Y does the same with a second coin, (b) Y is always equal to X, and (c) Y is 1 − X.',
          picture: {
            caption: 'The value of X + Y for heads and for tails, in cases (b) and (c). In (b) it swings from 2 to 0. In (c) it never moves.',
            kind: 'grid',
            rows: ['(b) Y = X', '(c) Y = 1 − X'],
            cols: ['Heads', 'Tails'],
            on: [[0, 0], [0, 1]],
            text: [['2', '0'], ['1', '1']],
          },
          subgoals: [
            {
              label: 'Find the variance of one',
              detail: 'X is 0 or 1, so X squared is the same as X. E[X] = 1/2 and the variance is 1/2 − 1/4 = 1/4. Y has the same variance in all three cases. Squaring 0 gives 0 and squaring 1 gives 1. So the average of the squares is just the average. Then take away the square of the mean.',
              socratic: 'What is the variance of a number that is 0 or 1 with equal chances?',
            },
            {
              label: 'Learn what covariance is',
              detail: 'The covariance of X and Y is E[X × Y] − E[X] × E[Y]. It is positive if they tend to be high together, and negative if one is high when the other is low. If knowing that X is high tells you nothing about Y, the covariance is 0. So it tells you what adding the two variances would miss.',
              socratic: 'If Y tends to be high when X is high, will X × Y be larger or smaller on average than you would expect from the two averages?',
            },
            {
              label: '(a) Two separate coins',
              detail: 'X × Y is 1 only when both are heads, so E[X × Y] = 1/4. The covariance is 1/4 − 1/4 = 0. Two coins show two heads 1 time in 4. That is just what you get from 1/2 × 1/2, so the coins have nothing to do with each other.',
              socratic: 'With two separate coins, how often is X × Y equal to 1?',
            },
            {
              label: '(b) Always the same',
              detail: 'X × Y is 1 whenever X is 1, so E[X × Y] = 1/2. The covariance is 1/2 − 1/4 = 1/4. If Y copies X, they are both 1 half of the time. That is more often than separate coins manage, so the covariance is positive.',
              socratic: 'If Y always equals X, how often is X × Y equal to 1?',
            },
            {
              label: '(c) Always opposite',
              detail: 'One of them is always 0, so E[X × Y] = 0. The covariance is −1/4. They are never 1 at the same time. That is less often than separate coins manage, so the covariance is negative.',
              socratic: 'If Y is always the opposite of X, can X × Y ever be 1?',
            },
            {
              label: 'Put it together',
              detail: 'Variance of X + Y = variance of X + variance of Y + 2 × covariance. That gives (a) 1/2 + 0 = 1/2, (b) 1/2 + 1/2 = 1, and (c) 1/2 − 1/2 = 0. In (b) the sum is 0 or 2, so it is spread out. In (c) it is always 1, so there is no spread at all. X and Y have the same variance every time. Only how they go together has changed.',
              socratic: 'In (c), what is X + Y every single time? So what must its variance be?',
            },
          ],
          answer: '(a) 1/2. (b) 1. (c) 0, because X + Y is always 1.',
        },
        watchOut: 'Independent things have covariance 0. But covariance 0 does not prove they are independent: one may still depend on the other in a way that goes up on one side and down on the other.',
      },
    ],
  },
  {
    id: 'discrete-distributions',
    name: 'The discrete distributions',
    subjectId: subject.id,
    scope: {
      id: 'discrete-distributions',
      label: 'The discrete distributions',
      hint: 'bernoulli binomial geometric poisson distribution',
      /*
       * The map node's pattern and its `terms` as the hint, carried across
       * unchanged, as every promotion since the fourth has done.
       *
       * AND THIS IS THE FIRST PATTERN IN THE FILE WHOSE SHORTFALL RUNS BOTH
       * WAYS AT ONCE, which is the fifth distinct shape recorded here and is
       * worth more than either half.
       *
       * IT OVER-REACHES ON `Poisson distribution`, A MECHANISM THIS CONCEPT
       * DECLINES. The material writes the Bernoulli, the binomial and the
       * geometric and refuses the Poisson for two reasons given in the
       * subject's `covers`, so a learner reading that article is offered a
       * concept that does not teach it. Unlike the concept below's over-reach
       * this one collides with NOBODY: `stochastic-processes` claims
       * `Poisson process`, a different title, so no node of the map owns
       * `Poisson distribution` and the reach is on to a gap rather than on to
       * a neighbour. Which is the worse of the two to leave, and is left
       * anyway for the reason below.
       *
       * AND IT MISSES `Hypergeometric distribution`, WHICH THE THIRD POINT
       * NAMES FOR THE FIRST TIME IN THE BUILD. `\bgeometric distribution\b`
       * cannot reach it: `Hypergeometric` is one word, so there is no word
       * boundary in front of `geometric` and the alternative does not bite.
       * That is the same `\b` artefact two concepts below carry, arriving on a
       * title this concept has material about — so the miss is not a spare
       * alternative going to waste but a reachable article left unclaimed.
       *
       * NEITHER IS REPAIRED, for the reason the seven concepts below give about
       * their own patterns: narrowing or widening one in the same change that
       * adds material moves recognition and the written-concept count at once,
       * and the two want separate measurements. Both halves are asserted by
       * name in tests/concepts-logic.mjs, which is the only record a coverage
       * line cannot carry — a miss lowers the recognition figure and an
       * over-reach raises it, so a pattern wrong in both directions can be
       * wrong by exactly nothing.
       */
      match: /\b(binomial|poisson|geometric|bernoulli) distribution\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'produce-the-spread-of-one-weighted-trial-and-the-bound-the-parameter-makes-statable',
        statement: 'Find the average and the spread of something that either works or does not.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-a-binomial-entry-at-two-weights-and-the-total-a-theorem-forces',
        statement: 'Find the chance of a given number of successes in several tries.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-a-wait-that-outlasts-three-trials-and-two-answers-to-one-description',
        statement: 'Find the chance of having to wait, and tell which method fits a question.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'one-weighted-trial-is-the-smallest-member-and-the-parameter-is-what-makes-a-bound-statable',
        conceptId: 'discrete-distributions',
        position: 1,
        statement: 'Something works with chance p. Count 1 if it works and 0 if it does not. The average is p, and the variance is p × (1 − p).',
        workedExample: {
          problem: 'A seed grows with chance 4/5. Let X be 1 if it grows and 0 if it does not. Find the average and the variance of X. For which chance would the variance be largest?',
          picture: {
            caption: 'The variance p × (1 − p) for each chance p. It is highest in the middle, at 1/2.',
            kind: 'columns',
            columns: [
              { label: '0', value: 0, on: false },
              { label: '0.1', value: 9, on: false },
              { label: '0.2', value: 16, on: false },
              { label: '0.3', value: 21, on: false },
              { label: '0.4', value: 24, on: false },
              { label: '0.5', value: 25, on: true, text: '0.25' },
              { label: '0.6', value: 24, on: false },
              { label: '0.7', value: 21, on: false },
              { label: '0.8', value: 16, on: false, text: '0.16' },
              { label: '0.9', value: 9, on: false },
              { label: '1', value: 0, on: false },
            ],
            under: 'Chance that it works',
          },
          subgoals: [
            {
              label: 'Write the table',
              detail: 'X is 1 with chance 4/5 and 0 with chance 1/5. Calling success 1 and failure 0 lets you do sums with them. When you add up many tries, you get the number that worked.',
              socratic: 'What are the two values X can take, and how likely is each?',
            },
            {
              label: 'Find the average',
              detail: '1 × 4/5 + 0 × 1/5 = 4/5. It is the same as the chance itself. The 0 wipes out the second part, so only the chance of success is left.',
              socratic: 'Multiply each value by its chance and add. What do you notice?',
            },
            {
              label: 'Find the variance',
              detail: '1 and 0 do not change when you square them, so the average of the squares is 4/5 too. The variance is 4/5 − 16/25 = 4/25. This is the quick way to find a variance: the average of the squares, minus the square of the average. 4/5 is 20/25, and 20/25 − 16/25 = 4/25.',
              socratic: 'What happens to 1 and 0 when you square them? So what is the average of the squares?',
            },
            {
              label: 'Spot the pattern',
              detail: '4/25 is 4/5 × 1/5: the chance that it works times the chance that it does not. It works for any chance p, because p − p × p is the same as p × (1 − p). So you can skip the table next time.',
              socratic: 'How could you get 4/25 straight from 4/5 and 1/5?',
            },
            {
              label: 'Find the largest',
              detail: 'At p = 1/2 it is 1/4. At p = 4/5 it is 0.16, and at p = 1 it is 0. Nothing beats 1/4: an even chance is the hardest to predict. If something always works, or never does, there is no surprise and no spread. In the middle you can be wrong either way.',
              socratic: 'If a seed is certain to grow, how much does the result vary? When is it hardest to guess?',
            },
          ],
          answer: 'Average 4/5, variance 4/25. The variance is largest, 1/4, when the chance is 1/2.',
        },
        watchOut: 'The variance is not p itself. A seed that grows with chance 9/10 varies less than one with chance 1/2.',
      },
      {
        id: 'counting-several-trials-indexes-the-family-by-two-parameters-and-the-binomial-theorem-forces-the-total',
        conceptId: 'discrete-distributions',
        position: 2,
        statement: 'For several separate tries with the same chance, find the chance of one order, then multiply by the number of orders. This is the binomial distribution.',
        workedExample: {
          problem: 'A seed grows with chance 4/5. You plant 4. (a) What is the chance that exactly 3 grow? (b) How many grow on average?',
          table: [
            ['How many grow', '0', '1', '2', '3', '4'],
            ['Chance, out of 625', '1', '16', '96', '256', '256'],
          ],
          picture: {
            caption: 'The chance of each number of seeds growing, out of 625. Green is exactly 3.',
            kind: 'columns',
            columns: [
              { label: '0', value: 1, text: '1', on: false },
              { label: '1', value: 16, text: '16', on: false },
              { label: '2', value: 96, text: '96', on: false },
              { label: '3', value: 256, text: '256', on: true },
              { label: '4', value: 256, text: '256', on: false },
            ],
            under: 'How many of the 4 seeds grow',
          },
          subgoals: [
            {
              label: 'Find the chance of one order',
              detail: 'Say the first three grow and the last does not: 4/5 × 4/5 × 4/5 × 1/5 = 64/625. The seeds do not affect each other, so you can multiply their chances. Three grow, at 4/5 each, and one does not, at 1/5.',
              socratic: 'What is the chance that the first three seeds grow and the fourth does not?',
            },
            {
              label: 'Count the orders',
              detail: 'The one that fails can be any of the 4 seeds, so there are 4 orders, all with the same chance. Any order with three 4/5s and one 1/5 gives 64/625, because you can multiply in any order. So you only need to know how many orders there are.',
              socratic: 'Does it have to be the fourth seed that fails? In how many ways can exactly one fail?',
            },
            {
              label: 'Multiply',
              detail: '4 × 64/625 = 256/625, about 41%. You would be happy with any of the 4 orders, so add 64/625 four times. 256 out of 625 is a little over 2 in 5.',
              socratic: 'There are 4 orders, and each has chance 64/625. What is the chance that one of them happens?',
            },
            {
              label: 'Write the rule',
              detail: 'For k successes in n tries: C(n, k) × p^k × (1 − p)^(n − k). C(n, k) is the number of ways to choose which k tries work. Each part has a job. C(n, k) counts the orders, p^k is for the tries that work, and (1 − p)^(n − k) is for the ones that do not.',
              socratic: 'For 2 out of 4 seeds, which parts of the sum would change?',
            },
            {
              label: 'Find the average',
              detail: 'Each seed adds 4/5 on average, and there are 4: 4 × 4/5 = 3.2. In general it is n × p, and the variance is n × p × (1 − p). You do not need the table for this. The average of a sum is the sum of the averages, and each seed is a 1 or a 0.',
              socratic: 'Each seed counts as 4/5 on average. What do 4 seeds come to?',
            },
          ],
          answer: '(a) 256/625. (b) 3.2.',
        },
        watchOut: 'This needs a fixed number of tries, the same chance each time, and tries that do not affect each other. And do not forget the number of orders: 64/625 alone is the chance of one particular order.',
      },
      {
        id: 'waiting-rather-than-counting-is-a-different-mechanism-and-only-the-description-chooses-between-them',
        conceptId: 'discrete-distributions',
        position: 3,
        statement: 'If you keep trying until something works, the chance that it first works on try k is (1 − p)^(k − 1) × p: all the tries before it must fail.',
        workedExample: {
          problem: 'You roll a die until you get a six. (a) What is the chance that the first six comes on the third roll? (b) What is the chance that you need more than three rolls? (c) Would the same method give the number of hearts in 5 cards dealt from a pack?',
          picture: {
            caption: 'The chance that the first six comes on each roll, as a percentage. Each is 5/6 of the one before.',
            kind: 'columns',
            columns: [
              { label: '1', value: 16.67, text: '16.7', on: false },
              { label: '2', value: 13.89, text: '13.9', on: false },
              { label: '3', value: 11.57, text: '11.6', on: true },
              { label: '4', value: 9.65, text: '9.6', on: false },
              { label: '5', value: 8.04, text: '8.0', on: false },
              { label: '6', value: 6.7, text: '6.7', on: false },
              { label: '7', value: 5.58, text: '5.6', on: false },
              { label: '8', value: 4.65, text: '4.7', on: false },
            ],
            under: 'Roll with the first six',
          },
          subgoals: [
            {
              label: 'Write out what must happen',
              detail: 'Not a six, not a six, then a six. "The first six is on roll 3" says something about all three rolls. The first two must not be sixes, or you would have stopped.',
              socratic: 'If the first six comes on roll three, what happened on rolls one and two?',
            },
            {
              label: 'Multiply',
              detail: '5/6 × 5/6 × 1/6 = 25/216. There is only one order, so nothing to multiply by. The rolls do not affect each other, so multiply. The six has to come last, so the order is fixed.',
              socratic: 'What is the chance of each of those three rolls? In how many orders can it happen?',
            },
            {
              label: 'Find the chance of a long wait',
              detail: 'Needing more than three rolls just means that the first three were not sixes: 5/6 × 5/6 × 5/6 = 125/216. You could add up the chances for roll 4, roll 5 and so on for ever. It is much easier to ask what they have in common: no six so far.',
              socratic: 'If the first six comes on roll 4, or 5, or any later one, what must have happened on the first three rolls?',
            },
            {
              label: 'Look at how the cards differ',
              detail: 'You deal a fixed number of cards and count hearts. You are not waiting. And each card you take changes the chances for the next, so the binomial does not fit either. Ask two things. Is the number of tries fixed? And does the chance stay the same? For the dice, the tries are not fixed and the chance stays the same. For the cards it is the other way round.',
              socratic: 'With the cards, are you waiting for something, or counting? Does the chance stay the same from card to card?',
            },
            {
              label: 'Choose a method for the cards',
              detail: 'Count groups of cards, or multiply chances that change: five hearts is 13/52 × 12/51 × 11/50 × 10/49 × 9/48. There are 13 hearts in 52 cards. Each heart you take leaves one fewer heart and one fewer card, so the top and the bottom both go down by 1.',
              socratic: 'After one heart has been dealt, what is the chance that the next card is a heart?',
            },
          ],
          answer: '(a) 25/216. (b) 125/216. (c) No. You are counting, not waiting, and the chance changes with every card.',
        },
        watchOut: 'Choose the method from the question. Fixed number of tries, same chance: binomial. Waiting for the first success: this one. Taking without putting back: let the chances change.',
      },
    ],
  },
]

/**
 * Six edges. The forty-seventh promotion added the simplest one in the file and
 * the forty-eighth added three at once, which is the most any promotion here has
 * declared and is the whole of why `bayes-theorem` was the candidate to take: an
 * ordinary prerequisite, a credit edge argued on the merits, and an
 * `interferes_with` that this file is the only place in the build that could
 * hold. The fourth section of the file header argues the selection; the comments
 * on the last three entries argue each edge.
 *
 * THIS ARRAY WAS EMPTY AND THE NOTE EXPLAINING WHY NAMED ITS OWN REPAIR. One
 * concept meant no internal pair, and both of `sample-spaces`' prerequisites are
 * authored in other subjects, so neither of ITS edges may be declared here —
 * `ontologyProblems` reports an unknown endpoint for an edge naming a concept its
 * ontology does not contain. Both still live in `PROBABILITY.links` in
 * atlas-uncertainty.ts, the area that owned the departing node, and both still
 * gate for real because both far ends have material. That has not changed and the
 * group in tests/atlas.mjs that asserts it is unedited.
 *
 * What the note went on to say was that `counting-probability` authored HERE
 * would make `sample-spaces -> counting-probability` the first edge this file
 * could hold, and it filed that as "a measurement rather than a recommendation".
 * The forty-sixth promotion recomputed and took it. So the first edge below is
 * that prediction, and the file-header section argues the host choice it stated
 * only the cheap half of.
 *
 * THE SECOND EDGE IS A CREDIT CLAIM AND IS NOT A SUBSTITUTE FOR THE ONE THIS
 * PROMOTION LOST. `counting-probability => counting-principles` was an
 * `encompasses` in the composed graph, carried by the map node's `exercises`, and
 * authoring the node deleted it with nothing going red; the header argues why the
 * boundary was still worth it. `counting-probability => sample-spaces` is a
 * DIFFERENT claim and holds on its own terms, measured against the tasks rather
 * than by analogy: the second point reads an event off a space and the third
 * takes a complement from 1 and subtracts an overlap once, which is the first
 * concept's second and third points being used rather than mentioned. It credits
 * the probability and not the counting, which is exactly the half that went.
 *
 * THE THIRD EDGE IS THE FORTY-SEVENTH PROMOTION'S AND IT IS THE WHOLE OF WHAT
 * THAT PROMOTION COST. `conditional-probability` declared ONE `need`,
 * `counting-probability`, and that concept is already here — so the edge is an
 * ordinary internal one, NOTHING stranded into `PROBABILITY.links`, and no area
 * had to record anything. No promotion since the forty-second has managed that.
 *
 * AND THAT PROMOTION DECLARED NO CREDIT EDGE, WHICH IS A DECISION AND NOT AN
 * OMISSION. One was available and would have been sayable — both ends are in this
 * ontology — and it is declined on the merits, argued in the file header: the
 * third concept supplies every count it uses and never chooses a counting
 * convention, so `counting-probability`'s first knowledge point is untouched by
 * doing it. The `encompasses` below is a credit for the DIVISION and the third
 * concept earns no such credit for the COUNTING, which is the same distinction
 * that edge was written to make.
 *
 * THE FORTY-EIGHTH ADDED THREE, THE FORTY-NINTH TWO AND THE FIFTIETH TWO, SO
 * THE ARRAY HOLDS TEN, and the counts in the paragraphs above are each about the
 * promotion that wrote them rather than about the array — the fourth concept's
 * three are argued at its own entries below, the fifth's two at theirs and the
 * sixth's two at theirs. The fifth
 * promotion's pair is the one to read if you are wondering why a credit edge
 * here skips the concept that gates it: `random-variables` is a SIBLING of
 * `bayes-theorem` off the third concept, not a step above it, so for the first
 * time in this subject the gate and the material point at different concepts.
 *
 * Both ends of all eight edges are in `CONCEPTS` above, which is the containment
 * rule `ontologyProblems` enforces and the whole reason the array could not hold
 * either of the first concept's own edges.
 */
const EDGES: ConceptEdge[] = [
  {
    id: 'sample-spaces->counting-probability',
    from: 'sample-spaces',
    to: 'counting-probability',
    kind: 'prerequisite',
    /*
     * THIS SUBJECT'S FIRST INTERNAL EDGE, and the cheap half of the promotion
     * the note above predicted. The node declared
     * `needs: ['sample-spaces', 'counting-principles']`; the first end is a
     * concept of this subject so the edge is this entry, and the second is a
     * concept of `counting-and-arrangements`, so it had to become the third
     * entry in `PROBABILITY.links`.
     *
     * The claim is load-bearing in all three of the second concept's points,
     * which is worth stating because an edge that only the first point needed
     * would be a weaker gate than this one. Every probability below divides a
     * count of outcomes by the size of a space; the first concept is where that
     * division comes from and what licenses it — an event is a SUBSET, equal
     * likelihood is a property of the SPACE, and P(E) = |E| / |S| is additivity
     * applied k times rather than a definition. A learner who met the counting
     * version first would have the formula with its hypothesis stripped off,
     * which is the one failure the first concept was written to prevent.
     *
     * `author:` rather than `atlas:probability`: `expandEdges` stamped the area
     * on this edge while it was the node's own `needs`, and the provenance moves
     * with the edge when the edge moves into an ontology.
     */
    promotedBy: 'author:chance-and-events',
  },
  {
    id: 'counting-probability=>sample-spaces',
    from: 'counting-probability',
    to: 'sample-spaces',
    kind: 'encompasses',
    /*
     * THE SUBJECT'S FIRST CREDIT EDGE, AND IT EXISTS BECAUSE A DIFFERENT ONE
     * DOES NOT. `counting-probability => counting-principles` was in the composed
     * graph, carried by the map node's `exercises`, and authoring the node
     * deleted it with no suite going red — the stranding atlas.ts warns about for
     * `confusedWith`, arriving through `exercises` instead. The file header
     * argues why the subject boundary was worth that, and the point of this
     * comment is that the edge below is NOT the lost one repaired. It credits the
     * probability; the counting is uncredited and stays that way until `links`
     * carries a kind.
     */
    promotedBy: 'author:chance-and-events',
    rationale: 'Every exercise counts equally likely results and divides, and the last point takes a chance from 1 and removes an overlap. Those are the second and third points of sample spaces, in use.',
  },
  {
    id: 'counting-probability->conditional-probability',
    from: 'counting-probability',
    to: 'conditional-probability',
    kind: 'prerequisite',
    /*
     * THE SUBJECT'S SECOND INTERNAL PREREQUISITE, AND THE FORTY-SEVENTH
     * PROMOTION'S ONLY STRUCTURAL COST. The node declared
     * `needs: ['counting-probability']` and nothing else, and that concept was
     * already here — so this entry is the whole of the bookkeeping and the
     * area's `links` list did not grow. Read off the node, which is the durable
     * rule: a promotion strands as many edges as the node declares `needs`
     * outside its new subject, and that number was ZERO.
     *
     * The claim is load-bearing in all three of the new concept's points and
     * not just the first, which is the test the edge above this one had to pass
     * as well. Every count the third concept divides — 220, 55, 10, 35, 6, 66 —
     * is produced by the second concept's method, and its first point's
     * comparison of 6/55 against 1/22 is only legible to somebody who knows
     * where the 1/22 came from. Its second point's check, that three
     * conditional factors multiply to the same 1/22 the simultaneous draw gave,
     * is literally the second concept's answer used as an audit. A learner who
     * met conditioning first would be dividing by a restricted space without
     * knowing why dividing by the whole one was licensed, which is the error
     * `sample-spaces` was written to prevent, arriving one layer up.
     *
     * `author:` rather than `atlas:probability`, as above: `expandEdges` stamped
     * the area on this edge while it was the node's own `needs`, and the
     * provenance moves with the edge when the edge moves into an ontology.
     */
    promotedBy: 'author:chance-and-events',
  },
  {
    id: 'conditional-probability->bayes-theorem',
    from: 'conditional-probability',
    to: 'bayes-theorem',
    kind: 'prerequisite',
    /*
     * THE SUBJECT'S THIRD INTERNAL PREREQUISITE, AND THE SECOND ZERO-STRANDED
     * PROMOTION RUNNING. `bayes-theorem` declared
     * `needs: ['conditional-probability']` and nothing else, and that concept
     * was already here — so this entry is the whole of the prerequisite
     * bookkeeping and `PROBABILITY.links` did not grow for a second consecutive
     * promotion. Read off the node, which is the durable rule.
     *
     * The claim is load-bearing in all three of the new concept's points. The
     * first builds an overlap with the multiplication rule and then divides by
     * the probability of the condition, which is the third concept's first point
     * in its second form; the second adds two such products over a partition;
     * the third divides two statements of the definition by each other. A
     * learner who met the reversal first would be rearranging a formula whose
     * terms are all conditional probabilities, with no account of what any of
     * them means.
     *
     * `author:` rather than `atlas:probability`, as with the two prerequisites
     * above: `expandEdges` stamped the area on this edge while it was the node's
     * own `needs`, and the provenance moves with the edge.
     */
    promotedBy: 'author:chance-and-events',
  },
  {
    id: 'bayes-theorem=>conditional-probability',
    from: 'bayes-theorem',
    to: 'conditional-probability',
    kind: 'encompasses',
    /*
     * THE SUBJECT'S SECOND CREDIT EDGE, AND THE FORTY-SEVENTH PROMOTION'S
     * REFUSAL IS WHY IT NEEDS AN ARGUMENT RATHER THAN A NOD. That promotion
     * could have declared `conditional-probability => counting-probability` and
     * declined it: the third concept supplies every count it uses and never
     * chooses a counting convention, so the concept below's first point was
     * untouched by doing it. The test that refusal implies is whether the
     * higher concept USES the lower one's points or merely rests on them, and
     * this one passes it on two of three.
     *
     * Two of three is also the standard the `counting-probability =>
     * sample-spaces` edge above was held to, and the third point is named here
     * for the same reason it was named there: INDEPENDENCE is not exercised at
     * all. Every situation in this concept is one where conditioning moves the
     * answer — that is what makes a reversal worth doing — so nothing here ever
     * computes P(A) x P(B) and compares it with an overlap. A learner who has
     * done all nine of these tasks has demonstrated the multiplication rule and
     * the definition, and has demonstrated nothing whatever about the product
     * test.
     */
    promotedBy: 'author:chance-and-events',
    rationale: 'Every exercise multiplies a chance by a conditional chance, or divides by the chance of what is known. Those are the first two points of conditional probability, in use. It does not practise testing for independence.',
  },
  {
    id: 'bayes-theorem~conditional-probability',
    from: 'bayes-theorem',
    to: 'conditional-probability',
    kind: 'interferes_with',
    /*
     * THE EDGE THIS PROMOTION WOULD HAVE DESTROYED IN SILENCE, RE-DECLARED.
     *
     * `expandEdges` turns a node's `confusedWith` into an `interferes_with`
     * edge, so deleting the `bayes-theorem` node from atlas-uncertainty.ts
     * deleted this one — and nothing goes red, because interference constrains
     * SELECTION rather than gating, so every suite stays green while the
     * scheduler is freed to introduce the two most confusable concepts in the
     * subject together. atlas.ts warns about exactly this, the forty-sixth
     * promotion lost an `exercises` claim to the same mechanism through
     * `exercises`, and the forty-seventh promotion's own group in tests/atlas.mjs
     * wrote the warning down with this edge named in it.
     *
     * THE REPAIR WAS CHEAP ONLY BECAUSE OF WHERE THE FAR END SITS. Both ends are
     * now concepts of this ontology, so the edge is an ordinary entry here;
     * `ontologyProblems` would have reported an unknown endpoint if
     * `conditional-probability` had been authored anywhere else, and `links`
     * hard-codes `prerequisite` and so could not have carried it either. That
     * is the sense in which promoting this node made an existing edge MORE
     * expressible rather than less, which no other candidate on the map offered.
     *
     * `rationale` is the node's own `because`, carried verbatim, because
     * tests/atlas.mjs requires one on every `interferes_with` and the sentence
     * the node shipped is the argument. Direction is `from` the higher concept,
     * matching what `expandEdges` emitted, though the kind is symmetric and
     * stored once.
     *
     * AND THE EDGE DOES NOT CONTRADICT THE PREREQUISITE ABOVE IT. A prerequisite
     * says the lower concept must be strong before the higher is introduced; the
     * interference says the two must not be introduced TOGETHER. Both held while
     * one end was a node and both hold now, and the pair is exactly the right
     * description: meet conditioning, master it, and only then meet the thing
     * most easily mistaken for it.
     */
    promotedBy: 'author:chance-and-events',
    rationale:
      'P(A|B) and P(B|A) are read as the same quantity, which is the single most consequential '
      + 'confusion in the subject: it is the prosecutor\'s fallacy and the medical-test error, '
      + 'and it is produced by the notation looking symmetric.',
  },
  {
    id: 'conditional-probability->random-variables',
    from: 'conditional-probability',
    to: 'random-variables',
    kind: 'prerequisite',
    /*
     * THE SUBJECT'S FOURTH INTERNAL PREREQUISITE, AND THE FIRST THAT IS NOT THE
     * NEXT LINK IN A CHAIN. `random-variables` and `bayes-theorem` both declared
     * `conditional-probability` and nothing else of this subject, so they are
     * SIBLINGS off the third concept rather than a fourth and fifth step up one
     * line. Read off the node, which is the durable rule, and it is the half of
     * that node's `needs` that could live here at all — `function-concept` is
     * `functions-and-inverses` and became `PROBABILITY.links`' fourth entry.
     *
     * THE CLAIM IS LOAD-BEARING IN EXACTLY ONE PLACE AND THAT IS WORTH STATING
     * PLAINLY RATHER THAN DRESSING UP. The third knowledge point's last two
     * subgoals condition on "at least one head" and divide three surviving
     * entries by 7/8, and the whole teaching of that half is the CONTRAST
     * between a rebuild that keeps every outcome and one that discards some —
     * which cannot be taught to somebody who has not met the replacement of the
     * space. The first two points use no conditioning at all.
     *
     * SO THE HONEST READING IS THAT THE REAL PREREQUISITE IS `sample-spaces` AND
     * THIS EDGE IS THE MAP'S, NOT THIS FILE'S. Every division in the material is
     * by 8 under the first concept's licence, and the argument the fifth concept
     * finishes is the first concept's. The map node declared
     * `conditional-probability` and this promotion honoured it as declared rather
     * than quietly relaxing the gate, because tightening or loosening a gate is a
     * curriculum decision and not a bookkeeping one. The `encompasses` below is
     * where the difference shows: it credits `sample-spaces` and NOT this edge's
     * far end.
     *
     * `author:` rather than `atlas:probability`, as with the three prerequisites
     * above: `expandEdges` stamped the area on this edge while it was the node's
     * own `needs`, and the provenance moves with the edge.
     */
    promotedBy: 'author:chance-and-events',
  },
  {
    id: 'random-variables=>sample-spaces',
    from: 'random-variables',
    to: 'sample-spaces',
    kind: 'encompasses',
    /*
     * THE SUBJECT'S THIRD CREDIT EDGE, AND THE FIRST IN THE BUILD TO SKIP THE
     * CONCEPT THAT GATES IT.
     *
     * The two above run one step down the chain — `counting-probability =>
     * sample-spaces` and `bayes-theorem => conditional-probability` — and each
     * credits its own prerequisite. This one reaches TWO concepts down and
     * declines the one directly behind it, which is a decision rather than an
     * oversight and is why it needs an argument.
     *
     * WHY `sample-spaces` IS CREDITED: the test is whether the higher concept
     * USES the lower one's points or merely rests on them, and here it uses all
     * three. The first point — an event is a SUBSET of the listed space — is the
     * preimage, which is this concept's opening move and is nothing else. The
     * second — equal likelihood is a property of the SPACE and is what licenses
     * dividing — is used at every division (by 8, never by 4) and is the subject
     * of an entire subgoal that settles which of two spaces may be divided in.
     * The third is used in HALF: the complement rule produces P(X at least 1) =
     * 1 - 1/8 = 7/8 inside the ninth task's denominator, but inclusion-exclusion
     * is deliberately NOT exercised, because two values of one rule can never
     * overlap and the correction term is absent rather than zero. The rationale
     * says so, since "all three" would be an overclaim by a half point.
     *
     * WHY `conditional-probability` IS NOT CREDITED, which is the forty-seventh
     * promotion's refusal applied to a new shape. ONE of nine tasks conditions
     * anything and two of eighteen subgoals do. That concept's three points are
     * the definition with the space replaced, the multiplication rule along a
     * sequence of draws, and independence as a product test — and nothing here
     * multiplies two probabilities along a sequence or computes a product test at
     * all. A learner who has done all nine of these tasks has divided by a
     * complement once and has demonstrated nothing whatever about multiplication
     * along a tree. Crediting it would stop the concept coming due as though
     * untouched when it very nearly was untouched, which is the exact failure the
     * `encompasses` edge exists to prevent in the other direction.
     *
     * AND THE PAIR OF DECISIONS IS THE DURABLE PART: credit follows the material,
     * not the gate. Those two normally coincide because a chain taken in order
     * makes them coincide, and this is the first promotion in the subject where
     * they came apart — which they did because this node is a SIBLING off the
     * third concept rather than a step above the fourth.
     */
    promotedBy: 'author:chance-and-events',
    rationale: 'The chance of a value is found by listing the results that give it and dividing by all of them, which is what sample spaces teaches.',
  },
  {
    id: 'random-variables->expectation',
    from: 'random-variables',
    to: 'expectation',
    kind: 'prerequisite',
    /*
     * THE SUBJECT'S FIFTH INTERNAL PREREQUISITE, AND THE CHAIN RESUMES. The
     * fourth was the first off the line — `random-variables` and `bayes-theorem`
     * are siblings off the third concept — and this one steps straight up from
     * the fifth, so the array is back in prerequisite order for its last two
     * entries while remaining a writing order overall.
     *
     * IT IS THE HALF OF THE NODE'S `needs` THAT CAN LIVE HERE. The node declared
     * `['random-variables', 'sigma-notation']`; the second is
     * `functions-and-inverses` and became `PROBABILITY.links`' fifth entry, for
     * the same containment reason as the promotion before — an authored ontology
     * may only name concepts it contains.
     *
     * AND THIS GATE IS LOAD-BEARING EVERYWHERE RATHER THAN IN ONE PLACE, which
     * is worth stating because the edge above had to admit the opposite. Every
     * one of the three knowledge points starts from a table this concept's
     * prerequisite builds: the first totals X's and then builds T's by
     * collecting preimages, the second rebuilds one under a relabelling and
     * leans on the forced total of 1 for the whole proof, and the third builds
     * two and then a third. There is no half of this concept that could be
     * taught to somebody who has not met a distribution.
     *
     * `author:` rather than `atlas:probability`, as with the four prerequisites
     * above: `expandEdges` stamped the area on this edge while it was the node's
     * own `needs`, and the provenance moves with the edge.
     */
    promotedBy: 'author:chance-and-events',
  },
  {
    id: 'expectation=>random-variables',
    from: 'expectation',
    to: 'random-variables',
    kind: 'encompasses',
    /*
     * THE SUBJECT'S FOURTH CREDIT EDGE, AND IT GOES BACK TO CREDITING THE
     * CONCEPT DIRECTLY BELOW — which is the ordinary shape here and is worth a
     * sentence only because the edge above it is the exception.
     *
     * The forty-ninth's `random-variables => sample-spaces` reached TWO concepts
     * down and declined the one that gated it, because that node was a sibling
     * and its material used the first concept rather than the fourth. Nothing
     * like that applies here. This concept is a step UP the line from the fifth,
     * and the fifth's three points are what every task does before it does
     * anything of its own.
     *
     * ALL THREE OF ITS POINTS ARE USED, AND THE SECOND IS USED AS A THEOREM
     * RATHER THAN AS A HABIT, which is the part worth the claim. The preimage
     * collection — that concept's first point — is how T's table is built in the
     * first point here. The forced total of 1 — its second — is not merely
     * checked but DERIVED FROM, since the proof of linearity turns on the
     * probabilities totalling exactly 1 and the point here says in so many words
     * that on a table totalling 7/8 the rule would be false. And the
     * relabelling case of its third point is W = 2X + 1, where a one-to-one rule
     * moves four entries and merges none.
     *
     * WHY `sample-spaces` IS NOT ALSO CREDITED, which is the question the edge
     * above makes unavoidable. Every division here is by 8, so the second point
     * of that concept is in use — but it arrives through the table rather than
     * from the space, and that is the distinction. Nothing in these nine tasks
     * collects an event off a listed space, takes a complement, or repairs an
     * overlap; the eight sequences are visited twice and both times to total a
     * variable over them, never to count a subset. A learner who has done all
     * nine has not demonstrated that an event is a subset. The forty-ninth
     * promotion credited that concept for exactly those moves, so crediting it
     * again from one step higher would be claiming them twice.
     */
    promotedBy: 'author:chance-and-events',
    rationale: 'Every average starts from a table of values and chances, and the second point builds a new table from a rule, which is what random variables teaches.',
  },
  {
    id: 'expectation->variance-and-covariance',
    from: 'expectation',
    to: 'variance-and-covariance',
    kind: 'prerequisite',
    /*
     * THE SUBJECT'S SIXTH INTERNAL PREREQUISITE, AND THE FIRST PROMOTION SINCE
     * THE FORTY-EIGHTH TO STRAND NOTHING. The node declared exactly one `need`
     * and it is the concept directly below, so the whole of its gate is this
     * entry: `PROBABILITY.links` is untouched at five, and no area had to record
     * anything. Two consecutive promotions had each cost an entry, and the
     * fiftieth's own note says why this one did not — the cost is a property of
     * the NODE's `needs`, and this node declared one.
     *
     * AND THE GATE IS LOAD-BEARING THREE TIMES OVER IN THE PROOFS AND NOT ONLY
     * IN THE ARITHMETIC, which is the distinction the credit edge below turns
     * on. Every variance here is a weighted total and so is that concept's first
     * point with squares in it; the second point's identity is derived from that
     * concept's linearity AND its additivity together, neither being enough
     * alone; and the third point's cross term is a quantity that concept's ninth
     * task already computes. There is no half of this concept teachable to
     * somebody who has not met an expectation.
     *
     * `author:` rather than `atlas:probability`, as with the five prerequisites
     * above: `expandEdges` stamped the area on this edge while it was the node's
     * own `needs`, and the provenance moves with the edge when the edge moves.
     */
    promotedBy: 'author:chance-and-events',
  },
  {
    id: 'variance-and-covariance=>expectation',
    from: 'variance-and-covariance',
    to: 'expectation',
    kind: 'encompasses',
    /*
     * THE SUBJECT'S FIFTH CREDIT EDGE, AND THE FIRST TO CREDIT ALL THREE POINTS
     * OF ITS GATE WITH TWO OF THEM USED AS THEOREMS AT ONCE.
     *
     * The ordinary shape, pointing down at the concept that gates it, as the
     * fiftieth's does and unlike the forty-ninth's. What is new is the strength
     * of it: the fiftieth could claim its gate's second point was "derived from
     * rather than checked", and here the second point's whole identity is the
     * gate's linearity and the gate's additivity applied to one expansion, so a
     * learner who has done these ten tasks has used both theorems and not merely
     * stood on them.
     *
     * WHY `random-variables` IS NOT ALSO CREDITED, which is the question every
     * credit edge in this file now has to answer. Tables are built here - X^2's,
     * S^2's, and three indicators' - and each is a function of a variable
     * relabelling or merging entries, which is that concept's third point. But
     * they arrive through `expectation` rather than from the space: nothing
     * below collects a preimage off the eight sequences to FIND a probability,
     * and every table used is either quoted from the concept below or obtained
     * by moving entries of one that was. The fiftieth declined `sample-spaces`
     * on exactly that reasoning one step lower, and crediting two concepts down
     * from here would claim the same moves a second time.
     */
    promotedBy: 'author:chance-and-events',
    rationale: 'Every variance is an average of squares, weighted by chances, and the third point adds averages across two things, which is what expectation teaches.',
  },
  {
    id: 'variance-and-covariance->discrete-distributions',
    from: 'variance-and-covariance',
    to: 'discrete-distributions',
    kind: 'prerequisite',
    /*
     * THE SUBJECT'S SEVENTH INTERNAL PREREQUISITE, AND IT IS HALF THE NODE'S
     * GATE RATHER THAN THE WHOLE OF IT. The node declared TWO `needs` —
     * `variance-and-covariance`, which the fifty-first authored into this file,
     * and `binomial-theorem`, which is a concept of `rational-expressions` and
     * so cannot be named here at all. `ontologyProblems` reports an unknown
     * endpoint for an edge naming a concept its ontology does not contain, so
     * the other half is `PROBABILITY.links`' sixth entry.
     *
     * WHICH CONFIRMS THE FIFTIETH'S RULE FOR THE SECOND TIME AND IN THE OTHER
     * DIRECTION. That rule is that the cost is a property of the NODE's
     * `needs`: the fifty-first declared one and stranded nothing, and this one
     * declares two and strands one. Three consecutive promotions up one chain
     * have now cost 1, 0 and 1, and in every case the count of `needs` pointing
     * outside this subject predicted it exactly.
     *
     * AND THE GATE IS LOAD-BEARING IN TWO OF THE THREE POINTS AS A THEOREM.
     * The first point reaches Var(A) = p − p² by that concept's two-total
     * identity at a PARAMETER where it was applied to a number, and the second
     * reaches Var(X) = np(1 − p) by its additivity under independence — the
     * decomposition X = A + B + C read backwards, with n copies instead of
     * three. The third point uses none of it, which is stated rather than
     * glossed: a wait is a probability and no spread appears in it.
     *
     * `author:` rather than `atlas:probability`, as with the six prerequisites
     * above: `expandEdges` stamped the area on this edge while it was the
     * node's own `needs`, and the provenance moves with the edge when the edge
     * moves.
     */
    promotedBy: 'author:chance-and-events',
  },
  {
    id: 'discrete-distributions=>variance-and-covariance',
    from: 'discrete-distributions',
    to: 'variance-and-covariance',
    kind: 'encompasses',
    /*
     * THE SUBJECT'S SIXTH CREDIT EDGE, AND THE FIRST WHOSE GATE IS CREDITED ON
     * TWO POINTS WITH THE THIRD NAMED AS RESTED ON RATHER THAN USED.
     *
     * The ordinary shape — pointing down at the concept that gates it, as the
     * fiftieth's and fifty-first's do and unlike the forty-ninth's. What is new
     * is the ACCOUNTING. The fifty-first could claim all three of its gate's
     * points were used and two of them as theorems in one derivation. Here the
     * gate's second point (the two-total identity) and its third (additivity
     * under independence) are each used as a theorem, and its FIRST — the
     * weighted total of squared deviations — is not performed anywhere: no task
     * below totals a deviation, and every variance here arrives through the
     * identity. So this is the fiftieth's shape rather than the fifty-first's,
     * and saying which point is rested on is what keeps the credit honest.
     *
     * WHY `expectation` IS NOT ALSO CREDITED, which every credit edge in this
     * file now has to answer. E[X] = np is that concept's additivity and E[A]
     * is a one-term weighted total, so its first and third points are both in
     * play — but they arrive THROUGH the gate rather than from the table. The
     * fifty-first declined `random-variables` on exactly this reasoning one
     * step lower and the fiftieth declined `sample-spaces` one step lower
     * again; crediting two concepts down from here would claim the same moves a
     * second time.
     *
     * AND `counting-principles` IS NOT CREDITED EITHER, WHICH IS A DIFFERENT
     * REFUSAL AND IS NOT EXPRESSIBLE HERE ANYWAY. The second point's
     * coefficient IS that subject's selection count, and the forty-sixth
     * promotion lost exactly this claim when `counting-probability` left the
     * map — `links` hard-codes `prerequisite` and carries no kind. The claim
     * would be false as well as inexpressible: the four coefficients 1, 3, 3, 1
     * are handed over in every prompt below, so no task asks a learner to
     * produce C(n, k) even once.
     */
    promotedBy: 'author:chance-and-events',
    rationale: 'The first point finds a variance as the average of the squares minus the square of the average, and the second adds variances over separate tries. It does not practise covariance.',
  },
]

export const CHANCE_AND_EVENTS: ConceptOntology = {
  subject,
  concepts: CONCEPTS,
  edges: EDGES,
}
