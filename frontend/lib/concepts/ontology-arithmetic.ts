/**
 * A third subject ontology: the arithmetic the other two rest on.
 *
 * ── Why this subject, and what it is actually for ─────────────────────────
 *
 * The atlas (atlas.ts, atlas-foundations.ts) named 291 concepts and wrote
 * material for 15 of them, all in algebra. Every one of those 15 therefore sat
 * at the top of a chain whose lower half was mapped-only, and
 * `gatingPrerequisitesOf` looked straight through the lower half to nothing —
 * so `polynomial-arithmetic` and `exponent-rules` were introducible on a cold
 * account. That is correct behaviour for an unwritten map and it is the wrong
 * curriculum: the first thing a learner met was expanding a product of
 * binomials, with no way to be served the long multiplication it is a
 * generalisation of.
 *
 * This file writes the lower half. Five concepts, chosen as the ones the two
 * existing subjects genuinely rest on by way of `algebra-foundations.links`:
 * `integer-arithmetic` under `exponent-rules`, and `order-of-operations` plus
 * `negative-numbers` under `variables-and-expressions` and thence under
 * `polynomial-arithmetic`.
 *
 * ── THE CONSEQUENCE, STATED PLAINLY: THIS TIGHTENS THE GATE ───────────────
 *
 * Authoring material for a mapped node makes it teachable, and a teachable
 * node GATES. So the effect of this file is not to widen the entry point — it
 * is to move it down. Before: `polynomial-arithmetic` open on a cold account,
 * three tasks available. After: `place-value` open, three tasks available, and
 * the two algebra subjects sit behind arithmetic that has to be demonstrated.
 *
 * That is the design working (see `gatingPrerequisitesOf`: gating tightens,
 * never loosens, as material is authored) and it is worth being explicit about
 * because it is easy to author a foundation expecting the session to get bigger
 * and find it got stricter instead.
 *
 * The session does get bigger, two concepts later. Clearing `place-value` and
 * then `integer-arithmetic` opens `order-of-operations`, `negative-numbers` and
 * `divisibility` TOGETHER — and with `place-value` itself still in the pool
 * that is four open concepts and twelve candidate tasks, so the set comes back
 * full at `assemble`'s default size of 8. It is the first point anywhere in the
 * build where `size` binds before the per-concept cap of 3, and it is the whole
 * reason those three are authored as siblings rather than as a chain: a chain
 * would have served 3 tasks at every step of itself.
 *
 * ── A CLAIM DOES NOT SKIP A CHAIN, ONLY A CONCEPT ─────────────────────────
 *
 * It is tempting to say that an adult who already knows this can claim
 * `place-value` and be waved through. They cannot, and the asymmetry is
 * deliberate: `introducible` does not pass `claimed` into its own recursion, so
 * a claim opens the concept it names and is never evidence about anything
 * downstream of it. Skipping arithmetic therefore means claiming each concept
 * you want problems from, one at a time. More friction than it looks, and the
 * safe direction — the worst a bluff achieves is being handed problems it
 * cannot do, which the ordinary ruling path then catches.
 *
 * ── Why these five are gradable with no worker at all ─────────────────────
 *
 * Every task here is `evaluate`, and `ruleEvaluate` settles those by exact
 * rational arithmetic in numerals.ts — bigint over bigint, no CAS. Arithmetic
 * is the one subject in the build where that is not a partial capability but
 * the whole of it, so this subject is fully rulable on a deployment with no
 * math worker configured.
 *
 * THIS PARAGRAPH USED TO END WITH A REFUSAL THAT HAD EXPIRED, and the shape of
 * the error is worth more than the correction. It said: "`exactValue` returns
 * null for a `function` node, so nothing here uses `abs` even where the
 * mathematics would suggest it; that is also why `absolute-value` is left on
 * the map rather than authored here."
 *
 * The premise was true when written and is not true now. numerals.ts grew a
 * `case 'function'` branch — for `sqrt` first, then `abs`, then `log` — and it
 * handles `abs` EXACTLY, by sign of the rational it already has: `abs(x)` at
 * x = −8 is 8, with no worker consulted and nothing approximated. So the one
 * fact the refusal rested on had been reversed, by a change made for a
 * different concept in a different subject, and nothing re-read the sentence
 * that depended on it.
 *
 * `absolute-value` is the thirteenth concept here as a result, and the lesson
 * generalises past it: a refusal that names a MECHANISM — "this function
 * returns null", "no form can demand this" — has an expiry date set by somebody
 * else's work, and unlike a refusal about the mathematics it will not announce
 * that it has passed. The two neighbouring cases in this file are
 * `prime-factorisation`'s missing form, which also expired (`prime_factored`
 * exists now), and the one in `roots-and-irrationals` about irrational roots,
 * which never will. Check which kind you are reading before you obey it.
 *
 * `given` is symbolic with an `at` table rather than a bare numeral, following
 * the convention the exponents tasks set. It is not decoration: the test suite
 * re-derives every reference from `given` at `at` (concepts-logic.mjs, "every
 * rationally-valued reference equals its given at the stated inputs"), so an
 * authoring typo fails a test instead of marking a correct learner wrong. A
 * literal numeral in `given` would make that check vacuous.
 *
 * ── What is deliberately NOT here, AND HOW THAT LIST HAS SHRUNK ───────────
 *
 * This said that `fraction-arithmetic`, `prime-factorisation` and
 * `gcd-and-lcm` all stay mapped: the obvious next three, each needing its own
 * form work to be asked for properly, since "reduce this fraction" is a claim
 * about the answer relative to the input, which `maxDenominatorDegree`
 * expresses for rational expressions and nothing yet expresses for integers.
 * Authoring them as `evaluate`-only would teach the arithmetic and never ask
 * for the reduction, which is the proxy-task failure tasks.ts warns about.
 *
 * Two of the three have since been written anyway, and the reasoning above was
 * half right rather than wrong, which is worth separating:
 *
 *  - `fraction-arithmetic` escaped it. A fraction answer HAS an exact rational
 *    value, so `exactValue` settles it with nothing consulted, and the
 *    reduction never had to be asked for separately.
 *  - `prime-factorisation` did not escape it, and its own header says so in
 *    full after re-checking `checkFactored` rather than trusting this note.
 *    There is still no form that can demand a product of primes. Its tasks ask
 *    the three checkable questions in the vicinity and each prompt names what
 *    it stands in for, which is the same compromise ontology-algebra.ts makes
 *    for collecting like terms.
 *
 * `gcd-and-lcm` was the third, it was the next one to write for the reason
 * recorded below in its own header, and it has now been written — so the list
 * of three deferrals is closed. It did not escape the missing form either: it
 * met the obstacle ontology.ts records (a gcd is a number with no expression in
 * it, and every task must declare a symbol) and worked around it the way
 * `prime-factorisation` did, by computing WITH the factorisation rather than
 * asking for it.
 *
 * Which leaves this subject with nine of its ten whole-number concepts needing
 * no form work and one, `fraction-arithmetic`, that never needed any. The next
 * whole-number concept worth authoring is not in this file's territory at all:
 * it is `euclidean-algorithm`, in the number-theory area, and it is the first
 * one where "run this procedure and report the remainder" is the whole content
 * — so it may well be the first in this subject's vicinity that an `evaluate`
 * task fits rather than works around.
 *
 * THAT PREDICTION WAS HALF RIGHT, AND THE HALF IT GOT WRONG IS THE USEFUL ONE.
 * The fortieth promotion authored `euclidean-algorithm` into this file, so the
 * "not in this file's territory at all" has expired by the ordinary route — a
 * node's territory is decided by where its prerequisites are authored, and both
 * of this one's are here. The `evaluate` prediction held: all nine of its tasks
 * are `evaluate`, five of them evaluating `n - p*k` and four `a*x + b*y`, and
 * none works around a missing form the way the three concepts above it do.
 *
 * What it did NOT foresee is that the second of those expressions is a form
 * demand in disguise. "Write 12 as a combination of 360 and 84" asks for a PAIR
 * of coefficients, which is the same wall this subject already hit on (q, r) and
 * on (a, n) — so the concept escaped the factorisation gap and walked into the
 * pair gap instead. Its own header says so in full. One `evaluate`-shaped
 * obstacle being cleared is not the obstacles being cleared.
 *
 * ── THE ELEVENTH CONCEPT IS NOT A WHOLE-NUMBER ONE, AND THAT IS THE POINT ──
 *
 * `real-number-line` was promoted into this file, and the paragraph above is
 * why it took a sentence of argument rather than none: the sentence says the
 * next thing to write here is a whole-number concept in somebody else's area,
 * and the eleventh concept is instead the one that says what this subject's
 * numbers are NOT enough of. Both can be true. `euclidean-algorithm` was still
 * the next whole-number concept and still mapped elsewhere at the time — the
 * fortieth promotion has since taken it, so that clause has expired and the
 * claim this paragraph makes is unaffected; this one was
 * available and better placed, and the reasons are structural rather than
 * editorial:
 *
 *  - It was one of six concepts anywhere on the map with every prerequisite
 *    already authored, and the only one of the six whose prerequisites are
 *    both in THIS file — so both stranded edges had somewhere to live and the
 *    area it left needed no `links` entry at all. That is the cheap shape
 *    atlas-foundations.ts describes, for the third time in this subject.
 *  - It is a step on both of the two learning journeys that still cross
 *    unwritten ground, so the promotion shortens both.
 *  - It sits directly beneath `cartesian-plane`, which IS authored, in
 *    ontology-vectors.ts. That makes it the first promotion in this subject
 *    that tightens a gate in the MIDDLE of a written chain rather than at the
 *    bottom of an unwritten one: `plane-vectors` already gated on the plane,
 *    and the plane now gates on a real concept instead of looking through an
 *    empty node to the arithmetic two steps further down.
 *
 * ontology-geometry.ts had been making the second and third of those arguments
 * for three promotions running while choosing against this node anyway,
 * because its area was at the stub floor and could release nothing. The merge
 * described in atlas-foundations.ts removed that block, and this is the first
 * promotion to take the node the record had already named.
 *
 * ── AND IT IS THE FIRST CONCEPT HERE WHOSE SUBJECT IS NOT ARITHMETIC ──────
 *
 * Worth being exact about, because the subject's `covers` draws a line this
 * concept stands on. "Nothing symbolic" still holds — there is not a letter
 * standing for an unknown anywhere in the material. What the concept adds is a
 * claim that is not about computing at all: that the rationals have gaps, that
 * a decimal expansion names a point whether or not it terminates or recurs,
 * and that the least-upper-bound property is what fills them. That is assumed
 * here and PROVED nowhere in this build — real analysis is where the map files
 * the construction — so the third knowledge point says so in those words
 * rather than implying the matter is settled. A foundations subject that
 * asserted completeness as though it had earned it would be the one dishonesty
 * this file has otherwise avoided.
 *
 * ── THE TWELFTH CONCEPT IS THE OTHER HALF OF THAT DEADLOCK ────────────────
 *
 * `ratio-and-rate` was the second of the pair ontology-geometry.ts spent three
 * promotions calling "the area-floor casualties" — both on the route of the
 * two unfinished journeys, both with every prerequisite already authored, and
 * both unpromotable because the area holding them was at the stub floor. The
 * merge described in atlas-foundations.ts lifted that, `real-number-line` was
 * taken straight afterwards, and this is the other one. The record of three
 * promotions declining them is now fully cashed in rather than half.
 *
 * It was chosen over the alternatives on structure, and the comparison is
 * worth keeping because the brief that produced it had gone stale:
 *
 *  - `linear-equations` was the better-placed candidate by dependency depth —
 *    it heads a chain of three reaching `gaussian-elimination`. It is BLOCKED,
 *    and not by effort: ontology-algebra.ts declines it in writing because
 *    "solve for x" asks for the SET of numbers satisfying a condition, and no
 *    `NamedForm` and no `evaluate` target expresses a solution set. Authoring
 *    it as substitute-and-check tasks is the proxy-task failure tasks.ts warns
 *    about. Unblocking it is a TaskKind decision, not an authoring one.
 *
 *    THAT BLOCK HAS SINCE EXPIRED AND SO HAS THE REST OF THAT CHAIN. All three
 *    of `linear-equations`, `systems-of-linear-equations` and
 *    `gaussian-elimination` are authored concepts of `expressions-and-equations`
 *    now. The last sentence is the one that was wrong and it is the one to
 *    distrust in any comment shaped like it: `evaluate` cannot take a set as an
 *    ANSWER, and it rules the NUMBER THAT DECIDES one — which is what every
 *    solve task in that subject asks for. See ontology-algebra.ts's header,
 *    which withdrew the inference four times and wrote down how to recognise it.
 *    The comparison above is left as written because it is a record of why THIS
 *    concept was chosen then, and it was chosen correctly on the information of
 *    the day.
 *  - `solid-geometry` is the one available candidate in `euclidean-geometry`
 *    and its own area file nominates it. It would have to start a NINTH
 *    subject: `plane-geometry`'s `covers` ends "The solids are the rest and
 *    are still mapped only", and the id is literally plane geometry, so solids
 *    cannot be filed there. That is a decision about what region a learner is
 *    shown their material under, which is the kind of thing the merges above
 *    were careful not to make as a side effect of writing worked examples.
 *  - `right-triangle-trig` has the same problem and no area file arguing for
 *    it.
 *
 * This one lands in an EXISTING subject whose `covers` already describes it —
 * "nothing symbolic", and a ratio of two whole numbers is as unsymbolic as
 * arithmetic gets — so it is the only one of the four that adds material
 * without also redrawing the map.
 *
 * WHAT IT COSTS THE GATE, which is the thing authoring always does and is
 * worth stating because this one tightens a gate in a FOREIGN subject.
 * `similarity`, in `plane-geometry`, rests on this concept through
 * `EUCLIDEAN_GEOMETRY.links`. That link gated nothing while this was a
 * skeleton: the walk passed through it to `fraction-arithmetic`. Now
 * `similarity` is gated by `congruence` and this concept instead — the same
 * number of gates with one of them replaced, which is why tests/atlas.mjs
 * checks that set by membership and never by length.
 *
 * AND WHAT IT UNBLOCKS. `percent` rests on this concept and on
 * `decimal-representation`, both authored now, so it becomes the next
 * mechanically-ready node in `algebra-foundations` and a root of that area's
 * own view. It is not on either unfinished journey, so it buys readiness rather
 * than distance. The journeys themselves each lose one unwritten step, which is
 * what made this concept worth taking over a node on only one of them.
 *
 * ── THE THIRTEENTH CONCEPT WAS CHOSEN BY DISBELIEVING THIS FILE ────────────
 *
 * `absolute-value`. The paragraph on local rulability above used to end by
 * declining it, and that refusal is reproduced and withdrawn where it was
 * written rather than quietly deleted. Nothing about the map changed; what
 * changed was `exactValue`, two subjects away, and the sentence depending on it
 * went on reading as a decision long after it had stopped being one.
 *
 * It is the cheap shape for the fifth time here, and the cheapest instance of
 * it the subject has had: the node declared exactly ONE `needs`,
 * `negative-numbers`, which is a concept of this file — so the single stranded
 * edge is restated in `EDGES` below and `algebra-foundations` needed no `links`
 * entry in either direction. One edge is the floor for a non-root node, so no
 * later promotion out of that area can cost less.
 *
 * WHY IT IS RULABLE, which is the factor that selected it and the one worth
 * being precise about. Every answer in the concept is an INTEGER, because
 * `abs` of a rational is a rational and the inputs are whole numbers. No task
 * here needs the worker and none goes near the ratchet in
 * tests/concepts-logic.mjs that caps how many shipped `evaluate` tasks may.
 * Compare `complex-numbers`, declined in atlas-foundations.ts on this same axis
 * and still correctly declined: `exactValue` has no complex case, so that one
 * is gated on a change to numerals.ts in the way this one used to be and no
 * longer is.
 *
 * WHERE THE SUBJECT'S OWN LINE FALLS, since this concept is the one most likely
 * to cross it. `covers` ends "Nothing symbolic — the moment a letter stands for
 * an unknown it is algebra", and the material here uses letters throughout: `x`
 * in a worked example, `a` and `b` in a task's `given`. That is substitution,
 * not an unknown — every letter has a stated value and nothing is ever solved
 * for. The symbolic half of this topic is a separate node and STAYS mapped:
 * `absolute-value-equations`, where |x − 3| = 5 asks for the two numbers
 * satisfying a condition and the case split is the content. So the line holds
 * exactly, and the node above this one is where it holds.
 *
 * WHAT IT COSTS THE GATE, MEASURED RATHER THAN PREDICTED, BECAUSE THE OBVIOUS
 * PREDICTION IS WRONG. `absolute-value-equations` is the only dependent, and
 * while this was a skeleton `gatingPrerequisitesOf` looked straight through it
 * to `negative-numbers`. The natural thing to write is that the gate grew by
 * one. It did not:
 *
 *   before   linear-equations, real-number-line, negative-numbers
 *   after    linear-equations, real-number-line, absolute-value
 *
 * Three entries either way, with one member REPLACED. `gatingPrerequisitesOf`
 * names the nearest teachable ancestors, so authoring a concept does not add
 * itself to a gate — it takes the place of whatever that node used to reach
 * through it. What really tightened is the chain beneath the gate: clearing
 * `absolute-value` requires `negative-numbers` to be strong first, so the node
 * above is a demonstration deeper from a cold account while its gate is the
 * same length. A check on the gate's SIZE would have seen nothing happen, which
 * is the fourth time in this build that a set turned over at constant size.
 *
 * ── THE FOURTEENTH ANSWERS A QUESTION THIS FILE HAD LEFT OPEN ─────────────
 *
 * `percent`, and it is the first promotion here that the receiving file had
 * already written down a job for. The note beside `ratio-and-rate`'s stranded
 * edge in `EDGES` ends "Whoever promotes `percent` should look at the pair
 * again from that end", because an `interferes_with` between the two could not
 * be declared from the ratio end while percent was a map node — an ontology may
 * only name concepts it CONTAINS. That question is answered below, beside the
 * pair, and the answer is NO. Being asked is what selected this concept; the
 * answer being no is not a smaller result than yes would have been, because the
 * alternative was an undeclarable edge going on undeclared with nobody having
 * decided anything.
 *
 * It is the cheap shape for the sixth time here. The node declared
 * `needs: ['ratio-and-rate', 'decimal-representation']`, both concepts of this
 * file, so both stranded edges are restated in `EDGES` below and
 * `algebra-foundations` needed no `links` entry in either direction. That was
 * the whole of what the node declared: no `confusedWith` and no `exercises`,
 * checked on the node before deleting it rather than inferred from the suites
 * staying green, since staying green is what they would have done either way.
 *
 * WHY IT IS RULABLE, which is the factor that chose it over the seventeen other
 * nodes with every prerequisite already authored. All three knowledge points end
 * in a NUMBER — an amount, a price before a discount, and where a price finishes
 * after two changes — so no task here stands in for anything. That is the
 * property `ratio-and-rate` was the first concept in this subject to have, and
 * this is the second. Every answer is an exact rational, so the subject's
 * "gradable with no worker" contract is untouched.
 *
 * WHAT IT COSTS THE GATE, AND IT IS THE FIRST PROMOTION IN THIS SUBJECT TO
 * SHORTEN ONE. Every measurement above this concludes that
 * `gatingPrerequisitesOf` SUBSTITUTES rather than accumulates, and that is
 * right about every case above. Substitution is not the only thing it can do:
 *
 *   before   ratio-and-rate, decimal-representation, sigma-notation
 *   after    percent, sigma-notation
 *
 * `descriptive-statistics` is the sole dependent — a node of the statistics
 * area when this was written and an authored concept of `data-summaries`
 * since, which changes nothing in the measurement below and everything about
 * where its edges live. It
 * needs `percent` and `sigma-notation`, and while percent was a skeleton the
 * walk passed through it and came out at BOTH of its prerequisites. Authoring it
 * collapses those two entries into one, because nearest-ancestor means one entry
 * per BRANCH and this promotion put a single teachable node in front of a branch
 * that had forked. Three becomes two.
 *
 * SO THE RULE IS ABOUT THE DEPARTING NODE'S ARITY, and the discriminator is
 * sharp enough to be worth stating as one. A promotion shortens a dependent's
 * gate by however many entries the authored node was reaching that nothing else
 * in the gate already supplied, less one — so it substitutes when that number
 * is one and shortens when it is more. Both measurements this file records are
 * on single-`needs` nodes and neither could have shown anything else:
 *
 *   ratio-and-rate  (1 need)   similarity                2 -> 2  substitution
 *   absolute-value  (1 need)   absolute-value-equations  3 -> 3  substitution
 *   percent         (2 needs)  descriptive-statistics    3 -> 2  SHORTER
 *
 * AND IT IS NOT THE FIRST IN THE BUILD, which a first draft of this paragraph
 * claimed. `area-and-perimeter` in ontology-geometry.ts has two `needs` as well
 * and took `circle-measure` from four gates to three on 2026-11-15, by this
 * same collapse. That is a confirmation rather than a counterexample: four
 * measured cases, the two shortenings both on two-`needs` nodes and the two
 * substitutions both on one-`needs` nodes, with no case going the other way.
 * The overclaim was caught by reading the record instead of the comments, which
 * is the thing worth copying — ontology-geometry.ts does not mention the gate it
 * shortened, so a reader working from these files alone would believe the
 * narrower rule twice over.
 *
 * All four were computed, not predicted, by emptying a concept's
 * `knowledgePoints` to reconstruct the "before" and calling
 * `gatingPrerequisitesOf` on both. That is the only reliable way to get a
 * "before" after the fact, and it is how the correction above was established.
 *
 * WHAT IT DOES NOT UNBLOCK, which is worth saying because every promotion before
 * it unblocked something. `descriptive-statistics` was mechanically ready the
 * moment this shipped, its other prerequisite being authored, but it is a
 * statistics concept and nothing in this subject's vicinity was waiting on
 * percent at all. This is the first promotion here bought purely for the
 * material rather than for a route or for what it opens.
 *
 * AND IT WAS CASHED IN BY THE FOURTEENTH PROMOTION, which is the sentence above
 * turning out to be the whole story rather than a hedge. `descriptive-statistics`
 * is authored — `data-summaries` in ontology-statistics.ts, an eleventh subject
 * rather than a concept of this one, because nothing here is a function of a
 * LIST. So this concept's one dependent is written and its edge is a `links`
 * entry on `STATISTICS` in atlas-uncertainty.ts, since an ontology may only name
 * concepts it contains and the far end is in another subject. No map node names
 * `percent` at all now, and tests/atlas.mjs asserts that rather than an
 * exemplar it no longer has.
 */

import type { Concept, ConceptEdge, ConceptOntology, Subject } from './types'

const subject: Subject = {
  id: 'arithmetic-foundations',
  name: 'Arithmetic foundations',
  covers:
    'Whole-number arithmetic and the conventions for reading it: place value, the written ' +
    'algorithms and why they work, order of operations, signed numbers, divisibility, and the ' +
    'primes a whole number comes apart into. The general statement behind the written division ' +
    'is here as well, one layer above the divisibility: that a quotient and a remainder always ' +
    'exist and are the only pair available, because the remainder is pinned into 0 ≤ r < b — so ' +
    'a negative number still leaves a non-negative remainder, and dividing by b sorts every ' +
    'integer into exactly b forms, which is what makes a case split about all of them finite. ' +
    'Fractions are here too, resting on that ' +
    'divisibility, and so are the gcd and the lcm the fractions are made of. Then the two ' +
    'things a factorisation decides about a ratio — which roots of it are rational, and which ' +
    'of its decimal expansions stop — then the real line, which is where the subject ' +
    'stops being about computing: that a non-terminating non-recurring expansion still names a ' +
    'point, that no two numbers on the line are adjacent, and that the least-upper-bound ' +
    'property is what makes both true. That last one is ASSUMED here and constructed in real ' +
    'analysis, which the concept says in those words. Finally comparison by division, which is ' +
    'the one concept here that USES the fractions rather than building them: a ratio as a claim ' +
    'about a quotient and nothing else, so that its terms count parts and 3 : 5 is three ' +
    'eighths rather than three fifths, and so that the ratio fixes the relation while a second ' +
    'number is needed to fix the size; a rate as a quotient of UNLIKE quantities, which carries ' +
    'a unit and comes in two reciprocal ways up that answer different questions and compare in ' +
    'opposite directions, because sending x to 1/x reverses order on the positives; and scaling ' +
    'as multiplication by the factor the other quantity grew by rather than addition of the ' +
    'difference, with what a relationship gives at zero as the test of whether it may be scaled ' +
    'at all. Distance on that line is here as well: the absolute value ' +
    'as how far a number is from zero rather than as an instruction to delete a minus sign, so ' +
    'that its definition has two branches and which one applies is decided by the sign of what ' +
    'is inside; that the branch returning −x returns the POSITIVE number, since what the letter ' +
    'holds is already negative wherever that branch is used; and that |a − b| is the gap ' +
    'between two numbers and therefore does not care which way round they are subtracted. ' +
    'Solving an equation with the bars in it is NOT here — that is a case split producing a set ' +
    'of two numbers, it is mapped as `absolute-value-equations`, and it is where this subject\'s ' +
    'line falls. Percent is the last concept and is the comparison by division again with its ' +
    'denominator fixed at 100, so it names no amount until a base is handed to it: a change of ' +
    'p percent is a single multiplication by a factor rather than an amount to be added on or ' +
    'taken off, which is why the reverse question — what was the price before the discount — is ' +
    'a division and not a second percentage; and successive changes multiply their factors, so ' +
    'a rise and a fall of the same percentage do not cancel but lose, because the fall is taken ' +
    'of the bigger base. The word problems above it are mapped only. Nothing symbolic — the moment a letter ' +
    'stands for an unknown it is algebra. Every letter in this subject has a stated value and ' +
    'is substituted, never solved for. That line is about SOLVING and not about generality: ' +
    'the uniqueness of a prime factorisation and the uniqueness of a quotient and remainder are ' +
    'both claims about every whole number, both are settled here by an argument, and neither has ' +
    'anything to solve for. What a quantified claim may not do in this subject is become the ' +
    'TOPIC — the four shapes an argument about an arbitrary member takes are `proof-techniques`, ' +
    'in `methods-of-proof`, and this subject uses one of them without being about any of them. ' +
    'What rests on the gcd rather than on the primes is here as well, which is where the ' +
    'whole-number part of this subject ends: that replacing the larger of two numbers by its ' +
    'remainder changes neither of their common divisors, so three divisions reach a gcd that no ' +
    'factorisation was needed for, and that reading those same divisions backwards writes the ' +
    'gcd as a whole-number multiple of one number plus a whole-number multiple of the other — ' +
    'from which every common divisor divides the gcd, and ax + by = c can be met in whole ' +
    'numbers exactly when the gcd divides c. What is left of whole-number arithmetic after that ' +
    'is the congruences, which are mapped in the number-theory area and still unwritten: ' +
    'arithmetic on remainders is a statement about classes rather than about numbers, and this ' +
    'subject stops at the numbers. The division algorithm and the Euclidean algorithm were the ' +
    'first two of the three and are here now instead, by the only two departures that area has ' +
    'had.',
  medium: 'theorem',
  facetName: 'Concept',
  facetDoes: 'Which concept the statement has to be about.',
}

const CONCEPTS: Concept[] = [
  {
    id: 'place-value',
    name: 'Place value',
    subjectId: subject.id,
    scope: {
      id: 'place-value',
      label: 'Place value',
      hint: 'place value positional notation base ten',
      match: /\b(place value|positional notation|base ten|decimal system|digit\w* position)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'read-a-numeral-as-a-sum',
        statement:
          'Write any numeral as a sum of digits times powers of ten, and read that sum back as ' +
          'the numeral.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'digit-position-is-a-multiplier',
        conceptId: 'place-value',
        statement:
          'A digit does not have a value on its own — its position supplies a multiplier, which ' +
          'is a power of ten. That is the whole of why ten symbols are enough to write every ' +
          'number there is.',
        position: 1,
        automaticityTarget: 20_000,
        workedExample: {
          problem: 'Write 4073 as a sum of digits times powers of ten.',
          subgoals: [
            {
              label: 'Which position is each digit in?',
              detail:
                'Counting from the right and starting at zero: 3 is in position 0, 7 in position ' +
                '1, 0 in position 2, 4 in position 3. The counting starts at zero because the ' +
                'rightmost multiplier is 10⁰ = 1.',
              socratic:
                'Write another digit onto the left of 4073 and these four digits keep the values '
                + 'they had; write one onto the right and not one of them does. Which end does '
                + 'that make the end to count positions from, and why is the digit sitting there '
                + 'numbered 0 rather than 1?',
            },
            {
              label: 'Turn each position into its multiplier',
              detail:
                'Position n contributes 10ⁿ. So the digits are worth 4·10³, 0·10², 7·10¹ and ' +
                '3·10⁰ respectively.',
              socratic:
                'The only multiplier you have so far is the 1 sitting at position 0. What does '
                + 'moving one step left do to a multiplier, and what does that make position n '
                + 'worth?',
            },
            {
              label: 'Why the zero still has to be written',
              detail:
                '0·10² contributes nothing to the sum, so it looks droppable — but dropping the ' +
                'symbol moves 4 into position 2 and changes it to 400. The zero is not a value, ' +
                'it is a position-holder, and that is exactly what a positional system needs.',
              socratic:
                '0·10² adds nothing at all to the sum, so that term looks droppable. But leave '
                + 'the symbol out of the numeral itself and you are writing a three-digit number '
                + '— what is the 4 worth then, and what does that make the zero\'s job here?',
            },
          ],
          answer: '4·10³ + 0·10² + 7·10¹ + 3·10⁰',
        },
      },
      {
        id: 'carrying-is-regrouping',
        conceptId: 'place-value',
        statement:
          'Carrying is not a rule about writing a small number above a column. It is an exchange: ' +
          'ten of one place is one of the next place up, so a column that overflows hands the ' +
          'excess to its neighbour.',
        position: 2,
        workedExample: {
          problem: 'Add 78 and 45 by working in the places rather than by the written algorithm.',
          subgoals: [
            {
              label: 'Split both numbers into their places',
              detail: '78 is 7·10 + 8, and 45 is 4·10 + 5.',
              socratic:
                'The column method is off the table here, so all you have is what place value '
                + 'already gave you — every digit arrives with a multiplier. Written out that way, '
                + 'what do the 7 of 78 and the 4 of 45 turn out to be counts of, and what does '
                + 'that let you do with them that a bare 7 and a bare 4 did not?',
            },
            {
              label: 'Add the places separately',
              detail:
                'Tens with tens and units with units: (7 + 4)·10 + (8 + 5) = 11·10 + 13. This is ' +
                'already the right number — it is just not written in a legal numeral yet, ' +
                'because a place may only hold one digit.',
              socratic:
                'Collecting tens with tens and units with units gives 11·10 + 13, and no numeral '
                + 'is ever written like that. What does 11·10 + 13 actually come to, and what does '
                + 'that settle about whether anything has gone wrong yet?',
            },
            {
              label: 'Exchange until every place holds a single digit',
              detail:
                '13 units is 1·10 + 3, so the units place keeps 3 and hands 1 up: ' +
                '(11 + 1)·10 + 3 = 12·10 + 3. Now the tens place holds 12, so it keeps 2 and ' +
                'hands 1 up to the hundreds: 1·10² + 2·10 + 3.',
              socratic:
                'Ten units and one ten are the very same quantity, so trading one for the other '
                + 'costs nothing — and the units place is holding 13 when it may hold a single '
                + 'digit. After that trade, what is the units place left holding, and what has the '
                + 'trade done to the tens place that stops you calling the job finished?',
            },
            {
              label: 'What the written algorithm was doing',
              detail:
                'The digit you write above the column is the 1 being handed up. The algorithm is ' +
                'this exchange done right-to-left so that each place is final before you leave it.',
              socratic:
                'Done this way you handed a 1 up to the next place twice, and the column method '
                + 'you were taught writes a small 1 above the next column twice. What is that '
                + 'small 1 a quantity of, in the language of this example — and why does working '
                + 'the columns right-to-left mean you never have to return to one you have '
                + 'already settled?',
            },
          ],
          answer: '1·10² + 2·10 + 3 = 123',
        },
      },
      {
        id: 'places-continue-rightwards',
        conceptId: 'place-value',
        statement:
          'The pattern does not stop at the units. Each step right divides the multiplier by ten, ' +
          'so the places past the point are 10⁻¹, 10⁻² and so on — a decimal is the same idea, ' +
          'not a second one.',
        position: 3,
        workedExample: {
          problem: 'Write 2.37 as a sum of digits times powers of ten, and give its exact value as a fraction.',
          subgoals: [
            {
              label: 'Continue the multipliers past 10⁰',
              detail:
                'Going left multiplies by ten each step, so going right divides by ten each step: ' +
                '10⁰, then 10⁻¹ = 1/10, then 10⁻² = 1/100.',
              socratic:
                'One step left multiplies a multiplier by ten — that is the rule that made the 4 '
                + 'of 4073 worth 4·10³, and nothing in it says where to stop. 2.37 has two digits '
                + 'sitting to the right of the units. Run the same rule backwards: what does one '
                + 'step right have to do to a multiplier, and what does that make the first place '
                + 'past 10⁰ worth?',
            },
            {
              label: 'Attach the digits',
              detail: '2·10⁰ + 3·10⁻¹ + 7·10⁻².',
              socratic:
                'The rule you used on 4073 was that the rightmost digit sits at position 0, and '
                + 'the rightmost digit here is the 7. Take that reading seriously for a moment and '
                + 'work out what it would make 2.37 worth. What is the dot doing that the old rule '
                + 'had no way to account for, and once you have settled where position 0 is, which '
                + 'digit does each of your three multipliers belong to?',
            },
            {
              label: 'Add it up exactly',
              detail:
                '2 + 3/10 + 7/100. Over a hundredth: 200/100 + 30/100 + 7/100 = 237/100. Which is ' +
                'the observation that a terminating decimal is a fraction whose denominator is a ' +
                'power of ten — read off the numeral directly.',
              socratic:
                'Carrying worked by trading ten of one place for one of the place above. Run that '
                + 'trade downward instead and one tenth becomes ten hundredths, one unit a hundred '
                + 'of them — so the whole of 2.37 can be counted in hundredths and nothing is '
                + 'rounded away. Counted that way, what are the digits 2, 3 and 7 doing in the '
                + 'numerator, and which place of the numeral is the one that decided the '
                + 'denominator?',
            },
          ],
          answer: '2·10⁰ + 3·10⁻¹ + 7·10⁻² = 237/100',
        },
      },
    ],
  },

  {
    id: 'integer-arithmetic',
    name: 'Adding and multiplying whole numbers',
    subjectId: subject.id,
    scope: {
      id: 'integer-arithmetic',
      label: 'Whole-number arithmetic',
      hint: 'addition multiplication long division distributive law',
      match: /\b(long multiplication|long division|distributive law|associativ\w+|commutativ\w+|quotient and remainder)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'multiply-and-divide-with-reasons',
        statement:
          'Multiply and divide whole numbers, and say which law of arithmetic each step of the ' +
          'written method is using.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'multiplication-distributes-over-the-places',
        conceptId: 'integer-arithmetic',
        statement:
          'Long multiplication is the distributive law applied to place value. You split each ' +
          'number into its places, multiply every part by every part, and add — the grid of ' +
          'partial products is the method, not a trick for remembering it.',
        position: 1,
        automaticityTarget: 25_000,
        workedExample: {
          problem: 'Multiply 23 by 47 using the places, and say where the written method\'s rows come from.',
          subgoals: [
            {
              label: 'Split both numbers',
              detail: '23 = 20 + 3 and 47 = 40 + 7.',
              socratic:
                'Place value already says 23 is 2·10 + 3, so writing it as 20 + 3 tells you '
                + 'nothing you did not have — and the same goes for 47. But you were handed two '
                + 'numerals to multiply, and written that way they are no longer two single '
                + 'things. What is each of them now a sum of, and what does that make the thing '
                + 'you have actually been asked to multiply?',
            },
            {
              label: 'Multiply every part by every part',
              detail:
                '(20 + 3)(40 + 7) = 20·40 + 20·7 + 3·40 + 3·7 = 800 + 140 + 120 + 21. Four ' +
                'products because each of two parts meets each of two parts.',
              socratic:
                'The split has turned this into (20 + 3) lots of (40 + 7). Take the first bracket '
                + 'on its own first: 23 lots of anything is 20 lots of it plus 3 more lots of it, '
                + 'so the job falls into two pieces before you have touched the second bracket at '
                + 'all. Now break each of those two pieces the same way down the second bracket — '
                + 'how many products are you left holding, and which of them would be missing if '
                + 'you had carried over the tens-with-tens, units-with-units habit from adding 78 '
                + 'and 45?',
            },
            {
              label: 'Add them',
              detail: '800 + 140 + 120 + 21 = 1081.',
              socratic:
                'Collect the four products the way you collected 78 and 45 — hundreds with '
                + 'hundreds, tens with tens — and notice first that not one of 800, 140, 120 and '
                + '21 reaches a thousand on its own. What do the hundreds come to once they are '
                + 'collected, and what does the rule that a place may hold only a single digit '
                + 'then force you to do with that total?',
            },
            {
              label: 'Where the two rows of the written method went',
              detail:
                'The written method groups the four products into two rows: 7·23 = 161 and ' +
                '40·23 = 920. Same four products, added in a different order, which is legal ' +
                'because addition is associative and commutative. This is the same identity that ' +
                'later expands (x + 3)(x + 7) — the letters change nothing.',
              socratic:
                'Set beside the column method for 23 · 47 you have four products, 800, 140, 120 '
                + 'and 21, while the column method writes down only two numbers: a row of 161 and '
                + 'a row of 920. Neither row can have come from outside your four, so each one is '
                + 'some of them already added together. Which products went into the 161 and '
                + 'which into the 920, and what has to be true about addition for gathering them '
                + 'into two rows to leave the total untouched?',
            },
          ],
          answer: '1081',
        },
      },
      {
        id: 'division-leaves-a-remainder',
        conceptId: 'integer-arithmetic',
        statement:
          'Dividing one whole number by another gives a quotient and a remainder, and they are ' +
          'defined by an identity rather than by the algorithm: a = qb + r, with r smaller than b. ' +
          'That constraint on r is what makes the pair unique.',
        position: 2,
        workedExample: {
          problem: 'Divide 137 by 19, and check the answer without dividing again.',
          subgoals: [
            {
              label: 'Find how many whole copies fit',
              detail:
                '19·7 = 133 and 19·8 = 152, which is already past 137. So the quotient is 7.',
              socratic:
                'Multiplying 19 by a whole number is something you can already do — it is the '
                + 'method you just built on 23 · 47 — while dividing by 19 is not. So run the only '
                + 'machinery you have and climb the multiples of 19 up towards 137. You will reach '
                + 'one that is still under 137: what else do you have to work out before you can '
                + 'call it the last one that fits, and which multiple of 19 is it that tells you '
                + 'so?',
            },
            {
              label: 'What is left over',
              detail: '137 − 133 = 4. So the remainder is 4.',
              socratic:
                'Seven whole copies of 19 use up 133 of the 137, and a copy cannot be broken in '
                + 'half to help with the rest — that is what made you stop climbing. So the 137 has '
                + 'fallen into a part the copies covered and a part they did not. What is the part '
                + 'they did not cover, and why do you get at it by a subtraction rather than by '
                + 'another go at dividing?',
            },
            {
              label: 'Check r is small enough',
              detail:
                '4 < 19. If it were not, another whole copy of 19 would still fit and the ' +
                'quotient would have been too small — this is the check that makes the answer ' +
                'unique rather than merely true.',
              socratic:
                'Here is a rival answer to the same division: six copies of 19 with 23 left over. '
                + 'Multiply it back out and it is true, since 114 and 23 really do make 137, so '
                + 'the identity a = qb + r on its own does not choose between that answer and '
                + 'yours. Set its leftover of 23 beside the 19 you are dividing by: what can still '
                + 'be done to that leftover that cannot be done to your 4, and what must a '
                + 'remainder therefore be kept under if only one pair of answers is to survive?',
            },
            {
              label: 'Verify by the identity, not by repeating the division',
              detail:
                '19·7 + 4 = 133 + 4 = 137. Checking a division by multiplying back is a genuinely ' +
                'independent check; redoing the division repeats whatever mistake you made.',
              socratic:
                'You were asked to check this without dividing again, and the reason is not '
                + 'laziness: climb the multiples of 19 a second time and you are leaning on the one '
                + 'step that could have miscounted, where a miscount made twice looks like '
                + 'agreement. What you hold instead is a quotient, a remainder, and the '
                + 'multiplication you built on 23 · 47. What should those two numbers be put back '
                + 'together into, what must the result come to, and why would a quotient one short '
                + 'have nowhere to hide once you do that?',
            },
          ],
          answer: '137 = 19·7 + 4, so the quotient is 7 and the remainder 4',
        },
      },
      {
        id: 'regrouping-makes-arithmetic-easier',
        conceptId: 'integer-arithmetic',
        statement:
          'Commutativity and associativity are not facts to recite — they are permission to ' +
          'reorder a calculation into an easier one. Spotting the pair that makes a round number ' +
          'is most of mental arithmetic.',
        position: 3,
        automaticityTarget: 20_000,
        workedExample: {
          problem: 'Work out 8 · 7 · 125 without writing down a long multiplication.',
          subgoals: [
            {
              label: 'Look for a pair that is round',
              detail:
                '8 · 125 = 1000. Taken in the written order you would compute 8 · 7 = 56 first and ' +
                'then face 56 · 125, which is a long multiplication.',
              socratic:
                'Taken as it is written, the first thing you would work out is 8 · 7 = 56, and then '
                + 'you are left facing 56 · 125 — the full grid of partial products you built for '
                + '23 · 47, which is the one thing this problem forbids. So left to right is the '
                + 'expensive way through. Suppose for a moment you were allowed to pick which two of '
                + 'the three to multiply first, without asking yet whether that is permitted: which '
                + 'two would you pick so that the first answer is one you could write down with no '
                + 'method at all, and what is it about that answer that would leave the '
                + 'multiplication still to come costing nothing?',
            },
            {
              label: 'Reorder, and name the permission',
              detail:
                'Commutativity lets you swap 7 and 125; associativity lets you bracket the 8 with ' +
                'the 125. Both are needed and they are different claims — one about order, one ' +
                'about grouping.',
              socratic:
                'Gathering the four partial products of 23 · 47 into two rows was allowed because '
                + 'addition is commutative and associative — but there is not a single addition in '
                + '8 · 7 · 125, so that permission does not reach what you have just done. And what '
                + 'you did was two separate moves, not one: you changed which number sits beside '
                + 'which, and you changed which pair gets done first. Try each move on numbers small '
                + 'enough to check by hand — 3 · 5 against 5 · 3, then (2 · 3) · 5 against '
                + '2 · (3 · 5). Which of your two moves does each of those two checks settle, and '
                + 'what would still be unjustified if you only had the first of them?',
            },
            {
              label: 'Finish',
              detail: '(8 · 125) · 7 = 1000 · 7 = 7000.',
              socratic:
                'What the reordering has left you with is a thousand taken seven times, and no grid '
                + 'of partial products anywhere. Multiplying by 1000 is the one multiplication you '
                + 'never have to work out, because place value has already settled what moving a '
                + 'digit into a higher column does to its worth. So what does the 7 become, how many '
                + 'columns did it have to travel to get there, and what is it about 1000 — rather '
                + 'than about the 7 — that is doing the work?',
            },
          ],
          answer: '7000',
        },
      },
    ],
  },

  {
    id: 'order-of-operations',
    name: 'Order of operations',
    subjectId: subject.id,
    scope: {
      id: 'order-of-operations',
      label: 'Order of operations',
      hint: 'order of operations precedence brackets',
      match: /\b(order of operations|precedence|bracket\w*|parenthes\w+|bodmas|pemdas|left[- ]to[- ]right)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'read-an-unbracketed-expression',
        statement:
          'Evaluate an expression written without enough brackets to be unambiguous, and say ' +
          'which convention decided each step.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'precedence-is-a-convention',
        conceptId: 'order-of-operations',
        statement:
          'Nothing in arithmetic forces 2 + 3·4 to be 14 rather than 20. It is an agreement about ' +
          'how to read a string of symbols, not a theorem — which is why it has to be learned and ' +
          'cannot be derived.',
        position: 1,
        automaticityTarget: 12_000,
        workedExample: {
          problem: 'Evaluate 2 + 3 · 4, and say what the other reading would have given.',
          subgoals: [
            {
              label: 'Notice there are two readings',
              detail:
                'Multiply first: 2 + 12. Add first: 5 · 4. These are 14 and 20 — genuinely ' +
                'different numbers, so the notation on its own is ambiguous.',
              socratic:
                'The last thing you settled was that a calculation can be regrouped freely: '
                + '(2 · 3) · 5 and 2 · (3 · 5) came to the same number, so which pair you did '
                + 'first was yours to choose. Two choices are open again here — work out the 3 · 4 '
                + 'first, or work out the 2 + 3 first — so do both. What happened this time that '
                + 'did not happen with the product, and what does it leave you unable to say about '
                + '2 + 3 · 4 as it sits on the page?',
            },
            {
              label: 'Apply the convention',
              detail:
                'Multiplication is agreed to bind tighter than addition, so 3 · 4 is one quantity ' +
                'that the 2 is then added to. The answer is 14.',
              socratic:
                'This one you cannot work out, so take it as told to you: everybody has agreed that '
                + 'multiplication binds more tightly than addition, which makes 3 · 4 a single '
                + 'quantity before any adding is allowed to happen. On that agreement one of your '
                + 'two readings survives — which, and what is the answer? Then the harder half: the '
                + 'reading you have just dropped got every step of its arithmetic right. In what '
                + 'sense is it wrong at all, and how is that different from the way 3 · 4 = 11 '
                + 'would be wrong?',
            },
            {
              label: 'Why this convention and not the other',
              detail:
                'It makes polynomials writable without brackets: 2 + 3x means 2 + (3x), which is ' +
                'the form you want constantly. The convention was chosen to suit the expressions ' +
                'people actually write, which is the only kind of reason a convention can have.',
              socratic:
                'Both agreements were there to be had and the arithmetic prefers neither, so '
                + 'whatever recommended this one came from outside the arithmetic — from what '
                + 'people find themselves writing. A number added to a multiple of something, as '
                + 'in 2 + 3x, is one of the commonest things anybody writes down. Read 2 + 3x under '
                + 'the agreement you have just used, then read it again under the rejected one: '
                + 'which of the two readings is the one a writer nearly always means, and what '
                + 'would every writer have had to put into every such expression, forever, had the '
                + 'other agreement won?',
            },
          ],
          answer: '14',
        },
      },
      {
        id: 'brackets-override-precedence',
        conceptId: 'order-of-operations',
        statement:
          'Brackets are how you say the thing the convention would otherwise not let you say. ' +
          'They are not emphasis and they are not optional decoration — removing a bracket ' +
          'changes which expression you wrote.',
        position: 2,
        automaticityTarget: 12_000,
        workedExample: {
          problem: 'Evaluate (2 + 3) · 4, and compare it with 2 + 3 · 4.',
          subgoals: [
            {
              label: 'Do what the brackets demand',
              detail: '2 + 3 = 5 must happen first, because that is what the bracket means.',
              socratic:
                'Last time, the agreement about multiplication was the only thing deciding what '
                + 'went first, and it took the 3 with the 4. Nothing has been withdrawn from that '
                + 'agreement. But look at where the 3 sits now: shut inside a bracket with the 2, '
                + 'while the 4 is left outside. The agreement still wants 3 · 4, the bracket wants '
                + '2 + 3, and only one of them can go first. Which one gives way — and if a bracket '
                + 'can overrule an agreement you were told was how everybody reads arithmetic, what '
                + 'is it that a pair of brackets does?',
            },
            {
              label: 'Then the outer operation',
              detail: '5 · 4 = 20.',
              socratic:
                'The bracket is settled: the 2 and the 3 are gone, and in their place is the single '
                + '5 they came to, with the 4 still waiting outside. Work out what is left. Then '
                + 'the odd thing — in 2 + 3 · 4 this very multiplication had to be done before '
                + 'anything else was allowed to happen, and here the same multiplication is the '
                + 'last thing you touch, under an agreement about multiplication that is word for '
                + 'word the one you used last time. If the rule never moved, what did?',
            },
            {
              label: 'The comparison is the point',
              detail:
                '2 + 3 · 4 = 14 and (2 + 3) · 4 = 20. Two expressions, differing by one pair of ' +
                'brackets, with different values. This is why "simplify" never means "drop the ' +
                'brackets".',
              socratic:
                'Put the two side by side: 2 + 3 · 4 came to 14, and (2 + 3) · 4 came to 20. The '
                + 'same three digits in the same order, the same plus and the same times — the '
                + 'entire difference between the two is one pair of brackets, and the answers come '
                + 'out six apart. So when brackets get called decoration, or when "simplify" gets '
                + 'read as "tidy the brackets away", what do these two numbers say about that? And '
                + 'if you rub the brackets out of (2 + 3) · 4, what have you actually changed — the '
                + 'way it looks, or which expression it is?',
            },
          ],
          answer: '20',
        },
      },
      {
        id: 'equal-rank-goes-left-to-right',
        conceptId: 'order-of-operations',
        statement:
          'Precedence orders operations of different kinds. It says nothing about two of the same ' +
          'rank, and for subtraction and division that gap matters: they are read left to right, ' +
          'because they are not associative.',
        position: 3,
        automaticityTarget: 15_000,
        workedExample: {
          problem: 'Evaluate 20 − 8 − 5, and show that the grouping is not free.',
          subgoals: [
            {
              label: 'Group to the left, as the convention says',
              detail: '(20 − 8) − 5 = 12 − 5 = 7.',
              socratic:
                'Neither of the two things you have learned to read with says anything here. The '
                + 'agreement ranks multiplication above addition, and there is no multiplication in '
                + '20 − 8 − 5 — just two minus signs of exactly the same kind, with nothing to '
                + 'separate them by rank; and there is no bracket anywhere, so nothing is '
                + 'overruling anything. That leaves a second thing you cannot work out and have to '
                + 'be handed: where two operations of the same rank stand side by side, the left '
                + 'one goes first. Which subtraction does that make you do first, and what does the '
                + 'whole thing come to? And what was it about this expression in particular that '
                + 'left you needing to be told anything at all, when 2 + 3 · 4 needed nothing '
                + 'beyond the one agreement you already had?',
            },
            {
              label: 'Group to the right, to see what is at stake',
              detail:
                '20 − (8 − 5) = 20 − 3 = 17. Not the same, so subtraction really is ' +
                'non-associative and the convention is doing load-bearing work rather than ' +
                'breaking a tie that does not matter.',
              socratic:
                'You have 7, and you reached it by being told which end to start from rather than '
                + 'by working anything out — which leaves the obvious thing untried. Put the bracket '
                + 'round the other pair instead and work out 20 − (8 − 5). Now weigh the two numbers '
                + 'against each other, because a convention can be doing either of two quite '
                + 'different jobs: breaking a tie between routes that were always going to arrive '
                + 'at the same place, or deciding which place you arrive at. Which job is this one '
                + 'doing? And what does that mean has to be supplied, over and above the three '
                + 'numbers and the two minus signs, before 20 − 8 − 5 is worth any definite number '
                + 'at all?',
            },
            {
              label: 'The same for division',
              detail:
                '36 / 6 / 3 is (36 / 6) / 3 = 2, not 36 / (6 / 3) = 18. Addition and ' +
                'multiplication are associative, which is exactly why nobody ever needs this rule ' +
                'for them.',
              socratic:
                'Now change the operation and keep the shape: read 36 / 6 / 3 both ways round, as '
                + 'you have just read the subtraction twice, and a 2 and an 18 come out of it — so '
                + 'whatever is going on here was never about minus signs. The part worth more than '
                + 'either answer is what happens when you try those same two readings on 4 + 5 + 6, '
                + 'and on 2 · 3 · 5, where you already settled that which pair you take first is '
                + 'yours to choose. Why has nobody ever had to teach you a left-to-right rule for '
                + 'those two, and what does that tell you this rule is really a rule about?',
            },
          ],
          answer: '7',
        },
      },
    ],
  },

  {
    id: 'negative-numbers',
    name: 'Negative numbers',
    subjectId: subject.id,
    scope: {
      id: 'negative-numbers',
      label: 'Negative numbers',
      hint: 'negative number signed arithmetic integers sign rules',
      match: /\b(negative number\w*|signed (number\w*|arithmetic)|integers?|sign rule\w*|minus sign)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'compute-with-signs',
        statement:
          'Add, subtract and multiply signed numbers, and justify the sign of the result rather ' +
          'than recalling a rule for it.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'subtraction-becomes-total',
        conceptId: 'negative-numbers',
        statement:
          'Among whole numbers, 4 − 9 has no answer. Extending below zero is what makes ' +
          'subtraction always possible — the negatives are not an extra topic, they are the ' +
          'repair to a gap in an operation you already had.',
        position: 1,
        automaticityTarget: 10_000,
        workedExample: {
          problem: 'Evaluate 4 − 9, and say what is being extended.',
          subgoals: [
            {
              label: 'Ask what the answer has to satisfy',
              detail:
                'It is the number you add to 9 to get 4. Among the whole numbers there is none, ' +
                'because adding to 9 only ever gets bigger.',
              socratic:
                'Checking 137 − 133 = 4 is something you can already do without subtracting '
                + 'again: add the 4 back onto the 133 and watch 137 appear. That check is a '
                + 'definition in disguise — it says what the answer to a subtraction is by saying '
                + 'what it must do when you add it back. So before working anything out, say what '
                + 'the answer to 4 − 9 has to do when it is added back to the 9. Then go looking '
                + 'for it among the numbers you have, climbing through 9 + 0, 9 + 1, 9 + 2 and on. '
                + 'How far do you have to climb before you can say the search will never succeed, '
                + 'and what is it about adding that lets you say so without trying every number '
                + 'there is?',
            },
            {
              label: 'Extend the line so there is one',
              detail:
                'Going five steps below zero gives −5, and 9 + (−5) = 4 as required. The ' +
                'extension is made so that the answer exists, which is the usual reason a number ' +
                'system grows.',
              socratic:
                'Nothing in that search showed the answer does not exist. It showed only that the '
                + 'answer is not among the numbers you were counting with — so let the line run on '
                + 'past zero, and name each new place by how many steps below zero it sits. That '
                + 'much is handed to you; which of the new places answers 4 − 9 is not. Use the '
                + 'requirement you just stated to pick it out. Then make that requirement do the '
                + 'second job a constraint did for the remainder of 137 ÷ 19, where it was what '
                + 'left one pair of answers standing instead of many: if somebody offered a '
                + 'different one of the new numbers instead of yours, what single sum would you '
                + 'work out to refuse it, and why does that leave 4 − 9 worth exactly one number '
                + 'rather than any of several?',
            },
            {
              label: 'What is kept',
              detail:
                'Every law of arithmetic — commutativity, associativity, distributivity — is ' +
                'required to keep holding on the larger line. That requirement is what fixes the ' +
                'sign rules, as the next point shows; they are consequences, not conventions.',
              socratic:
                'You have more numbers than you started with, and an unasked question about the '
                + 'old ones. Reordering 8 · 7 · 125 into (8 · 125) · 7 was allowed because '
                + 'multiplication is commutative and associative, and every check ever run on '
                + 'those two permissions was run on counting numbers — while the line has just '
                + 'grown underneath them. So take seriously the other possibility: that the new '
                + 'numbers arrive with rules of their own and the old permissions stop at zero. '
                + 'What becomes of that reordering the moment one of the three numbers sits below '
                + 'zero, and what would it cost you across the written methods you have already '
                + 'built, if every one of them held only until a minus sign turned up? Now suppose '
                + 'you refuse that cost and insist instead that every law of arithmetic goes on '
                + 'holding across the whole longer line. Insisting has bought you no new freedom — '
                + 'so when the next person asks what the new numbers are allowed to do, what is it '
                + 'that answers them?',
            },
          ],
          answer: '−5',
        },
      },
      {
        id: 'two-negatives-make-a-positive',
        conceptId: 'negative-numbers',
        statement:
          'That a negative times a negative is positive is forced, not agreed. If you want the ' +
          'distributive law to survive on the extended line, there is no other value it could ' +
          'take.',
        position: 2,
        automaticityTarget: 12_000,
        workedExample: {
          problem: 'Evaluate (−3) · (−7), and show that no other answer is consistent.',
          subgoals: [
            {
              label: 'Start from something certainly zero',
              detail: '(−3) · 0 = 0, and 0 can be written as 7 + (−7).',
              socratic:
                'Multiplying (−3) by 7 is something you can still act out — a loss of three, '
                + 'taken seven times over. Multiplying it by −7 is not: nothing ever gets done '
                + 'minus-seven times, so for the first time there is no counting left to do, and '
                + 'all you carried out of the last point was the insistence that the old laws go '
                + 'on holding. A law has to be applied to something true, though, and a true '
                + 'statement about (−3)·(−7) is precisely what you have not got. So look for one '
                + 'you have got. Of all the products you could write down with a −3 in them, '
                + 'which single one is settled beyond any argument about what negatives are '
                + 'allowed to do, and what is it equal to? Notice then that the statement you '
                + 'just wrote has no −7 anywhere in it, and the −7 is the whole object of the '
                + 'exercise. Whatever that product came to can itself be written in more than one '
                + 'way: which way of writing it smuggles a −7 inside a product whose value you '
                + 'have just called certain, and what has to sit beside that −7 for the two of '
                + 'them together to still be worth nothing?',
            },
            {
              label: 'Distribute',
              detail:
                '(−3)·(7 + (−7)) = (−3)·7 + (−3)·(−7). The left side is 0, and (−3)·7 = −21 ' +
                '(a negative amount taken seven times). So −21 + (−3)·(−7) = 0.',
              socratic:
                'What you are holding now is a −3 multiplying a sum of two things, and the last '
                + 'time one of those came past you — 23 lots of (40 + 7) — you broke it into a '
                + 'piece for each part of the sum, and you were careful at the time to name the '
                + 'permission that let you. Nobody has rechecked that permission below zero; what '
                + 'you did instead, at the end of the last point, was insist that it still holds. '
                + 'So spend it, and break this product up the same way. Two pieces fall out. One '
                + 'of them is a loss of three taken seven times, which you can act out and put a '
                + 'number to; the other is the very thing you set out to find, so it has to be '
                + 'left standing exactly as it is. What is the whole product worth, by the '
                + 'certainty you started from — and once the piece you can compute is written in, '
                + 'what does that leave you holding about the piece you cannot?',
            },
            {
              label: 'Solve for the unknown product',
              detail:
                '(−3)·(−7) must be whatever adds to −21 to give 0, which is 21. Nothing was ' +
                'chosen here — the distributive law left exactly one option.',
              socratic:
                'The line in front of you has exactly one unknown in it, and you have met its '
                + 'shape already: 4 − 9 was settled by asking what the answer had to do when it '
                + 'was added back onto the 9. Ask that of this unknown and you have its value. '
                + 'Then set it against the sign rule most people half-remember, the one holding '
                + 'that two minus signs give a minus, which here would make the product −21: add '
                + 'that rival on to the −21 you already have and see whether the line survives '
                + 'it. Now look back across the steps that brought you here — at which of them '
                + 'was there a choice of yours to be made, and what would somebody have to give '
                + 'up in order to hold that a negative times a negative comes to anything other '
                + 'than what you got?',
            },
            {
              label: 'Why this is worth knowing as a derivation',
              detail:
                'A remembered sign rule is forgettable and gets misapplied to addition, where it ' +
                'is false: (−3) + (−7) is −10, not 10. A derivation does not transfer to the ' +
                'wrong operation, because the step it rests on is about multiplying.',
              socratic:
                'Somebody leaves with the four words "two negatives make a positive" and meets '
                + '(−3) + (−7). The words fit that line perfectly — there are two negatives in it '
                + '— so they write 10. Walk the extended line from the first point of this '
                + 'concept instead, three places below zero and then seven further, and you will '
                + 'see what the sum is really worth, so the four words have gone wrong somewhere '
                + 'while staying perfectly grammatical. Now try running what you actually did on '
                + 'their sum rather than on the product: your opening move was to multiply a −3 by '
                + 'nothing at all, and your second was to break the result across a sum. Which of '
                + 'those two has nothing to answer to it when the −3 and the −7 are merely being '
                + 'added, and what is it that a derivation therefore carries with it that four '
                + 'remembered words do not?',
            },
          ],
          answer: '21',
        },
      },
      {
        id: 'a-minus-before-a-bracket-distributes',
        conceptId: 'negative-numbers',
        statement:
          'Subtracting a bracket subtracts everything in it. The commonest error in all of ' +
          'arithmetic is applying the minus to the first term only, and it survives into algebra ' +
          'unchanged.',
        position: 3,
        automaticityTarget: 15_000,
        workedExample: {
          problem: 'Evaluate 5 − (3 − 8).',
          subgoals: [
            {
              label: 'Settle the bracket first',
              detail: '3 − 8 = −5, by the extension in the first point.',
              socratic:
                'Everything that is to be taken away from the 5 sits inside the bracket, and read '
                + 'on its own it is 3 − 8 — the same shape as the 4 − 9 this concept opened with, '
                + 'a subtraction the counting numbers had no answer to at all. So on the old line '
                + 'this whole expression could not have been read: the amount to be taken away was '
                + 'not a number. It is one now, so find it the way 4 − 9 was found, by asking what '
                + 'has to be added onto the 8 to land on the 3. Then look at the single number the '
                + 'bracket has turned into, and at what the line asks you to do with it next. In '
                + 'every subtraction you have carried out before this one, what was true of the '
                + 'amount being taken away that is not true of this one?',
            },
            {
              label: 'Subtract that',
              detail: '5 − (−5) = 5 + 5 = 10, because subtracting a negative adds its size.',
              socratic:
                'Only one thing in this concept has ever settled a subtraction for you, and it has '
                + 'not been withdrawn: the answer to 5 − (−5) is whatever number, added onto that '
                + '−5, brings you to 5. Put the two of them on the extended line — one five places '
                + 'below zero, the other five above — and count what it takes to get from the first '
                + 'to the second. Then run the same test on the answer somebody reaches by treating '
                + 'the bracket as simply a five to be taken away, so that their line reads 5 − 5 '
                + 'and their answer is 0: add that 0 onto the −5 and see where it lands. Which of '
                + 'the two answers does the requirement allow? And then the thing worth carrying '
                + 'away: 5 − 5 really does come to 0, and the only difference between that line and '
                + 'yours is the sign of the five being taken away — so what has taking away a '
                + 'number from below zero done with the size of that five, to leave the two answers '
                + 'ten apart?',
            },
            {
              label: 'The other route, and the trap in it',
              detail:
                'Distributing instead: 5 − 3 + 8 = 10. Same answer — note the sign of the 8 ' +
                'flipped. Writing 5 − 3 − 8 = −6 is the error, and it comes from applying the ' +
                'minus to the 3 and forgetting the 8.',
              socratic:
                'There is a second route, in which the bracket is never worked out at all and the 3 '
                + 'and the 8 are each dealt with where they stand. Somebody taking it writes '
                + '5 − 3 − 8 and gets −6, and you can be certain they are wrong, because you '
                + 'already have 10 from a route you tested. Their line is not wrong everywhere, '
                + 'though — one of the two numbers that were inside the bracket has been handled '
                + 'exactly as it had to be. Which one is that, and what would the line have to do '
                + 'with the other one instead for it to come out at 10? Once you have that second '
                + 'piece, set it beside what you did to the −5 a step ago and say why the two are '
                + 'the same move. Then the part worth keeping: every sum that person actually '
                + 'carried out is correct — 5 − 3 is 2, and 2 − 8 is −6 — so if none of their '
                + 'arithmetic is wrong, where does their mistake live?',
            },
          ],
          answer: '10',
        },
      },
    ],
  },

  {
    id: 'absolute-value',
    name: 'Absolute value',
    subjectId: subject.id,
    scope: {
      id: 'absolute-value',
      label: 'Absolute value',
      hint: 'absolute value modulus distance from zero',
      /*
       * Carried verbatim from the map node, so the concept trail recognises
       * exactly what it recognised before and the four-concept ceiling in
       * tests/atlas.mjs is unaffected by the promotion.
       *
       * Note what it does NOT match, since the `hint` names them and a reader
       * will wonder: "modulus" and "distance from zero" are search words for
       * the provider, not claims about a title. Widening the pattern to the
       * bare word "modulus" would claim every title about modular arithmetic
       * and about the modulus of a complex number, neither of which is this
       * concept. Left as it was rather than improved in the same change that
       * promoted it — a pattern widening is its own decision with its own
       * TITLES rows.
       */
      match: /\babsolute value\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'choose-the-branch-the-sign-selects',
        statement:
          'Evaluate an absolute value by working out what is inside it first and applying the '
          + 'branch the sign of that number selects, rather than by looking for a minus sign to '
          + 'delete.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'show-that-the-bars-change-the-number',
        statement:
          'Produce the number that separates |x| from x when x is negative — the quotient that '
          + 'is −1 rather than 1, and the difference that is twice the size rather than zero — so '
          + 'that "|x| = x" is held as a statement about the non-negative numbers and not as an '
          + 'identity.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'read-a-pair-of-bars-as-a-gap',
        statement:
          'Compute the distance between two numbers as |a − b|, including when they lie on '
          + 'opposite sides of zero, and get the same answer subtracting either way round.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'distance-from-zero-has-two-branches',
        conceptId: 'absolute-value',
        statement:
          '|x| is how far x is from 0, so it is never negative. The definition has two branches '
          + '— |x| = x when x is zero or positive, and |x| = −x when x is negative — and which '
          + 'one applies is decided by the sign of what is inside the bars. "Delete the minus '
          + 'sign" is a rule about how a number happens to be WRITTEN, which is why it stops '
          + 'working the moment the inside is an expression: there may be no minus sign there to '
          + 'delete, or one that is not the sign of the whole.',
        position: 1,
        automaticityTarget: 10_000,
        workedExample: {
          problem:
            'Evaluate |x − 9| at x = 4 and at x = 14, and say which branch of the definition each '
            + 'one uses.',
          subgoals: [
            {
              label: 'Work out the inside before choosing a branch',
              detail:
                'At x = 4 the inside is 4 − 9 = −5. At x = 14 it is 14 − 9 = 5. Nothing about '
                + 'the bars can be decided until those two numbers exist, because the branch is '
                + 'selected by the sign of the inside and by nothing else.',
              socratic:
                'The definition has two branches and only one of them applies. What do you have '
                + 'to work out before you can tell which?',
            },
            {
              label: 'Apply the branch the sign selects',
              detail:
                '−5 is negative, so the second branch applies: |−5| = −(−5) = 5. 5 is positive, '
                + 'so the first branch applies and |5| = 5. The same expression used different '
                + 'branches at the two inputs.',
              socratic:
                'The inside came out as −5 at one input and 5 at the other, and both gave the '
                + 'same answer. Which branch of the definition did each one use?',
            },
            {
              label: 'Notice what the written form never told you',
              detail:
                'x − 9 is written with a minus sign in it at both inputs, and at neither was that '
                + 'the thing to remove. The minus in −(−5) is not in the expression at all; it is '
                + 'the one the definition puts there. A rule about deleting a visible sign cannot '
                + 'even be attempted on a letter, because a letter carries its sign invisibly.',
              socratic:
                'x − 9 is written with a minus sign in it at both inputs, and the answer is '
                + 'positive at both. So what is wrong with "cross out the minus" as the rule '
                + 'here?',
            },
            {
              label: 'Read what the bars measured, which is the point of writing them this way',
              detail:
                '4 is five below 9 and 14 is five above it, so both gave 5. |x − 9| is the '
                + 'distance from x to 9, and it agrees on the two sides because a distance does '
                + 'not record a direction. That is the same claim as "distance from zero", with '
                + 'the zero moved: |x| is |x − 0|.',
              socratic:
                '4 and 14 both gave 5. Where do 4 and 14 sit in relation to 9, and what does that '
                + 'make |x − 9| a measurement of?',
            },
          ],
          answer:
            '5 at both inputs. At x = 4 the inside is −5, which is negative, so the second branch '
            + 'gives −(−5) = 5; at x = 14 the inside is 5, which is positive, so the first branch '
            + 'gives 5. Both say that x is 5 away from 9.',
        },
      },
      {
        id: 'the-negative-branch-returns-the-positive-number',
        conceptId: 'absolute-value',
        statement:
          'The branch |x| = −x looks as though the absolute value could come out negative. It '
          + 'cannot: that branch is only ever used when x is negative, and negating a negative '
          + 'number gives a positive one of the same size. Two numbers settle how far |x| is from '
          + 'x — the quotient |x|/x, which is −1 for every negative x and 1 for every positive '
          + 'one, and the difference |x| − x, which is twice the size rather than zero. So '
          + '"|x| = x" is a statement that holds for the non-negative numbers and fails for every '
          + 'other one, rather than an identity.',
        position: 2,
        workedExample: {
          problem:
            'At x = −5, evaluate −x, then |x|, then |x|/x and |x| − x. Decide whether |x| = x.',
          subgoals: [
            {
              label: 'Evaluate the suspicious branch before judging it',
              detail:
                '−x at x = −5 is −(−5) = 5. The minus in front of the letter is an instruction to '
                + 'negate whatever the letter holds, and what it holds here is already negative, '
                + 'so negating it produces a positive number. Nothing in "−x" says "a negative '
                + 'number"; it says "the other sign from x".',
              socratic:
                'Here x stands for −5. What number is −x, and is it negative?',
            },
            {
              label: 'Check it against what the definition requires',
              detail:
                '|x| has to be the distance from −5 to 0, which is 5. The branch produced 5. So '
                + 'the branch that reads as though it returns something negative returns exactly '
                + 'the right positive number, for precisely the inputs it is used on.',
              socratic:
                'The definition says |x| is how far x is from 0. How far is −5 from 0, and does '
                + 'the branch −x agree with that?',
            },
            {
              label: 'Divide, to turn the difference between |x| and x into a number',
              detail:
                '|x|/x = 5/(−5) = −1. A quotient of −1 says the two are the same size and '
                + 'opposite in sign. At any positive x the same quotient is 1, and at x = 0 there '
                + 'is no quotient at all. So the quotient is a two-valued record of which branch '
                + 'was used.',
              socratic:
                'You now have |x| = 5 and x = −5. What does dividing one by the other tell you '
                + 'that stating them side by side does not?',
            },
            {
              label: 'Subtract, to measure the gap rather than only its direction',
              detail:
                '|x| − x = 5 − (−5) = 10, which is twice the size of x. At any non-negative x the '
                + 'same difference is 0. The quotient said which way |x| and x differ; the '
                + 'difference says by how much, and the two answers together are why "|x| = x" '
                + 'cannot be repaired into an identity by being more careful.',
              socratic:
                'The quotient told you the signs disagree. What does |x| − x come to here, and '
                + 'what would it come to at x = 5?',
            },
          ],
          answer:
            '−x = 5, |x| = 5, |x|/x = −1 and |x| − x = 10. So |x| ≠ x at x = −5: the two are the '
            + 'same size and opposite in sign, and they differ by 10, which is twice the size of '
            + 'x. |x| = x holds exactly when x is zero or positive.',
        },
      },
      {
        id: 'the-bars-measure-a-gap-either-way-round',
        conceptId: 'absolute-value',
        statement:
          '|a − b| is the distance between a and b on the line, which is why it does not matter '
          + 'which way round you subtract: a − b and b − a are the same size with opposite signs, '
          + 'and the bars discard the sign. It also means the two numbers\' own signs need no '
          + 'separate treatment — one expression covers both numbers on the same side of zero, '
          + 'where the gap is a difference, and on opposite sides, where it is a sum.',
        position: 3,
        automaticityTarget: 12_000,
        workedExample: {
          problem:
            'Evaluate |a − b| and |b − a| at a = −4 and b = 7, and say why the two had to agree.',
          subgoals: [
            {
              label: 'Subtract one way and take the size',
              detail:
                'a − b = −4 − 7 = −11, so |a − b| = 11. Subtracting a positive number from a '
                + 'negative one is where a sign error is most likely, and the bars do not rescue '
                + 'it: a wrong inside gives a wrong size, because the bars only discard a sign '
                + 'they are given.',
              socratic:
                'a stands for −4 and b for 7. What is a − b, and what does that make |a − b|?',
            },
            {
              label: 'Subtract the other way and watch which part changes',
              detail:
                'b − a = 7 − (−4) = 11, so |b − a| = 11. The inside moved from −11 to 11: the '
                + 'size is untouched and only the sign has changed, and the sign is the one thing '
                + 'the bars throw away.',
              socratic:
                'Now subtract the other way round. What has changed about the inside, and what '
                + 'has not?',
            },
            {
              label: 'Name why it had to happen, rather than noting that it did',
              detail:
                'b − a = −(a − b) for any two numbers at all, and |−t| = |t| by the two branches '
                + 'of the definition: at most one of t and −t is negative, the branch used on it '
                + 'returns the other one, and if neither is negative they are both 0. So the '
                + 'agreement is forced by the definition and is not a coincidence of these two '
                + 'numbers.',
              socratic:
                'You got 11 both ways. What is the relationship between a − b and b − a that '
                + 'makes this happen for every pair of numbers rather than just this one?',
            },
            {
              label: 'Read the number as a position on the line',
              detail:
                '−4 and 7 are 4 and 7 from zero on opposite sides, so the gap between them is '
                + '4 + 7 = 11. Had they been on the same side it would have been a difference '
                + 'instead: between 4 and 7 the gap is 3. One expression, |a − b|, delivers both '
                + 'cases without the author having to ask which side anything is on, and that is '
                + 'what makes it worth writing rather than a pair of rules.',
              socratic:
                '11 is 4 + 7. Why do the two distances from zero add here, and what would the '
                + 'gap be instead if a were 4 rather than −4?',
            },
          ],
          answer:
            '11 both ways. a − b = −11 and b − a = 11, and the bars keep the size and discard the '
            + 'sign, so |a − b| = |b − a| for every pair. Here the number is the gap between −4 '
            + 'and 7, which is 4 + 7 = 11 because they lie on opposite sides of zero.',
        },
      },
    ],
  },

  {
    id: 'divisibility',
    name: 'Divisibility and factors',
    subjectId: subject.id,
    scope: {
      id: 'divisibility',
      label: 'Divisibility and factors',
      hint: 'divisibility factor multiple divisor digit sum test',
      match: /\b(divisib\w+|factor\w*|multiple\w*|divisor\w*|divides exactly|digit sum)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'decide-and-use-divisibility',
        statement:
          'Decide whether one whole number divides another, and take a common factor out of a ' +
          'pair.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'divides-exactly-means-no-remainder',
        conceptId: 'divisibility',
        statement:
          'b divides a when the remainder is zero — that is, when a = qb exactly, with nothing ' +
          'left over. It is a statement about a pair of numbers, not about whether the division ' +
          'is easy.',
        position: 1,
        workedExample: {
          problem: 'Does 7 divide 1274? Give the quotient if it does.',
          subgoals: [
            {
              label: 'Divide and watch the remainder',
              detail:
                '7 · 100 = 700, leaving 574. 7 · 80 = 560, leaving 14. 7 · 2 = 14, leaving 0.',
              socratic:
                'Climbing the multiples of 19 one at a time was how you divided 137, but 1274 is a '
                + 'long way up and counting sevens that far is an afternoon\'s work. Some multiples '
                + 'of 7 cost nothing to write down, though — place value hands you 7 · 10 and '
                + '7 · 1000 with no multiplying at all — so you can take a big chunk off 1274 in '
                + 'one go and then start again on whatever is left of it. Find the biggest such '
                + 'chunk that will fit, take it off, and keep going until no more will fit: of all '
                + 'the numbers that process leaves behind, which one is the answer to the question '
                + 'you were actually asked, and what would have had to be true of it for the '
                + 'answer to come out the other way?',
            },
            {
              label: 'Collect the quotient',
              detail: '100 + 80 + 2 = 182, and the remainder is 0.',
              socratic:
                'Every bite left two numbers behind it: the piece of 1274 it took away — 700, then '
                + '560, then 14 — and the count of sevens that piece was worth. A quotient is a '
                + 'count of sevens and not a piece of 1274, so only one of those two columns can '
                + 'supply it, and nowhere along the way did you work out 7 · 182. So which column '
                + 'is the quotient assembled out of, what does it come to once all three bites are '
                + 'put together, and why would adding up the other column instead have told you '
                + 'nothing you did not already know?',
            },
            {
              label: 'State it as the definition requires',
              detail:
                '1274 = 7 · 182 with nothing left over, so 7 divides 1274 and 182 is the other ' +
                'factor. Note that finding one factor hands you a second one for free — factors ' +
                'come in pairs.',
              socratic:
                'What you hold is 1274 = 7 · 182 with nothing left over, and that line plays no '
                + 'favourites — it is as much a statement about the 182 as about the 7. Now suppose '
                + 'somebody had simply spotted 7 · 182 = 1274 at a glance and never written down a '
                + 'single subtraction: their line and yours would be the same line. So what second '
                + 'divisibility fact does yours hand you for no further work, and what does their '
                + 'shortcut settle about what the claim that 7 divides 1274 is a claim about?',
            },
          ],
          answer: '1274 = 7 · 182, so yes, with quotient 182',
        },
      },
      {
        id: 'the-digit-sum-test-for-nine',
        conceptId: 'divisibility',
        statement:
          'A number is divisible by 9 exactly when its digit sum is. The test is not a ' +
          'coincidence: every power of ten is one more than a multiple of 9, so each digit ' +
          'contributes its own face value plus a multiple of 9.',
        position: 2,
        workedExample: {
          problem: 'Is 4581 divisible by 9?',
          subgoals: [
            {
              label: 'Add the digits',
              detail: '4 + 5 + 8 + 1 = 18, and 18 is 9 · 2.',
              socratic:
                'Settling this the way you settled 1274 means chipping chunks of 9 off 4581 until '
                + 'nothing is left, which is an afternoon\'s work. The test offered here declines '
                + 'to treat 4581 as a quantity at all: it looks only at the four symbols the '
                + 'number is written with, and adds them. Do that much, and then be careful with '
                + 'what you are holding, because a learner who half-remembers the test as "the '
                + 'digits have to come to 9" will see that your total is not 9 and answer no. Put '
                + 'the total beside what you settled on 1274, where 7 divided that number because '
                + 'the number was 7 times something: what does your total have to be before the '
                + 'test counts as met, does it meet that, and which of 4581 and the total were '
                + 'you ever going to be able to decide without dividing at all?',
            },
            {
              label: 'Why that settles it',
              detail:
                'Write 4581 in its places: 4·1000 + 5·100 + 8·10 + 1. Now 1000 = 999 + 1, ' +
                '100 = 99 + 1 and 10 = 9 + 1, and 999, 99 and 9 are all multiples of 9. So ' +
                '4581 = (4·999 + 5·99 + 8·9) + (4 + 5 + 8 + 1) — a multiple of 9 plus the digit ' +
                'sum.',
              socratic:
                'That total settles the question only if something ties it to 4581, and so far '
                + 'nothing does — a digit sum is a remark about four symbols, while 4581 is a '
                + 'quantity. So start where the two of them meet, and let place value hand you '
                + '4581 as four terms, each a digit times a power of ten. Then stop looking at the '
                + 'digits and look at the multipliers, asking of each power of ten how far it '
                + 'stands from a multiple of 9. One that is no use to you here will show you the '
                + 'pattern without doing your work for you: 10000 is 9999 and one more, and 9 goes '
                + 'into 9999 exactly 1111 times. Do that to each power of ten 4581 really uses, '
                + 'then send each digit across both of the pieces it produces, the way 23 lots of '
                + '(40 + 7) fell into 20 lots plus 3 more lots. Once you gather up what comes out, '
                + 'what two piles has the whole of 4581 collapsed into, and what has become of '
                + 'every digit\'s multiplier in the second of them?',
            },
            {
              label: 'Read off the conclusion',
              detail:
                'The bracketed part is divisible by 9 whatever the digits are, so the whole number ' +
                'is divisible by 9 exactly when the digit sum is. 18 is, so 4581 is. The same ' +
                'argument gives the test for 3, because 999, 99 and 9 are multiples of 3 too.',
              socratic:
                'Look at the first of the two piles on its own. Every term in it is some digit '
                + 'times a number that 9 goes into exactly, so each term is itself a whole number '
                + 'of nines, and whole numbers of nines added together leave you a whole number of '
                + 'nines — and notice that getting that far never once needed the digits to be 4, '
                + '5, 8 and 1. A part of 4581 that is a multiple of 9 whatever the digits turn out '
                + 'to be cannot be the part that tips the answer either way. So what does the '
                + 'question of whether 9 divides 4581 come down to entirely, why does that leave '
                + 'you a claim running in both directions rather than only the one you travelled, '
                + 'and which step of the whole argument would you have to redo if somebody asked '
                + 'the same thing about 3 instead of 9?',
            },
          ],
          answer: 'Yes — the digit sum is 18, which 9 divides',
        },
      },
      {
        id: 'a-common-factor-comes-out',
        conceptId: 'divisibility',
        statement:
          'When one number divides two others it can be taken outside: 84 and 36 are both 12 ' +
          'times something, so they are 12·(7 + 3) together. This is the distributive law read ' +
          'backwards, and it is the whole of what cancelling a fraction later does.',
        position: 3,
        workedExample: {
          problem: 'Take the largest common factor out of 84 + 36.',
          subgoals: [
            {
              label: 'Find a factor they share',
              detail:
                '12 divides 84 (84 = 12·7) and 12 divides 36 (36 = 12·3). Nothing larger divides ' +
                'both: the next candidates, 24 and 36, fail on 84.',
              socratic:
                'A factor they share is cheap to come by. 36 is six sixes and 84 is six '
                + 'fourteens, so 6 divides both of them, and the label on this step has been '
                + 'satisfied. The problem has not: it asked for the LARGEST factor the two of '
                + 'them share, and nothing about 6 suggests it is that one. Nor would trying '
                + 'numbers upwards and stopping when you tire of it ever tell you, because what '
                + 'you need to be sure of concerns the numbers you did not try. So come at it '
                + 'from the other end, using on each candidate the test you used on 1274 and 7 — '
                + 'does it divide with nothing left over. How large could a factor shared by 84 '
                + 'and 36 possibly be, which of the two numbers does that answer make you draw '
                + 'your candidates from, and once you have walked that list downwards as far as '
                + 'the first one that divides 84 exactly, what has the direction you walked in '
                + 'already settled about every candidate you passed on the way?',
            },
            {
              label: 'Pull it out',
              detail:
                '84 + 36 = 12·7 + 12·3 = 12·(7 + 3). The step is the distributive law used ' +
                'right-to-left, which is the only direction it ever gets used in when factoring.',
              socratic:
                'Knowing the factor has changed nothing on the page: 84 + 36 is still a sum of '
                + 'two numbers, and you were asked to take something out of it. What the testing '
                + 'handed you, though, was a second way of writing each term — each one is your '
                + 'factor times a count — so put both terms into that form and read the line you '
                + 'then have. Now set it beside the one place you have used this law before. '
                + 'Multiplying 23 by 47, you turned (20 + 3)(40 + 7) into 20·40 + 20·7 + 3·40 + '
                + '3·7: a product of sums went in and a sum of products came out, and nobody had '
                + 'to be told it was allowed. What you are holding now is a sum of products, and '
                + 'what the problem wants is a product. So which direction are you running that '
                + 'same law in, what single line does 84 + 36 become, and why does the bracket '
                + 'end up holding counts rather than either of the two numbers you started with?',
            },
            {
              label: 'Check',
              detail: '12·(7 + 3) = 12·10 = 120, and 84 + 36 = 120.',
              socratic:
                'The two sides come to the same number, and the question worth asking is how much '
                + 'that buys you, because it is less than it appears. Suppose you had settled for '
                + 'the 6 from earlier and written 6·(14 + 6) instead. Multiply that out and it '
                + 'agrees with 84 + 36 exactly as faithfully as your own line does, so whatever '
                + 'this check is testing, it is not testing that the factor you took out was the '
                + 'largest available — it would have nodded at the smaller one just the same. A '
                + 'different slip it would have caught at once: had either count inside your '
                + 'bracket come out one too many, the two sides would have parted company. So of '
                + 'the two things the problem asked of you, which one does multiplying out '
                + 'confirm, which one does it leave completely unexamined, and what earlier piece '
                + 'of work is the only thing standing behind that second one?',
            },
            {
              label: 'Where this reappears',
              detail:
                'Identical to taking x out of x² + 3x to get x(x + 3). The authored ' +
                'rational-expressions syllabus opens with that move; this is the numerical case ' +
                'of it, which is why this concept sits beneath it on the map.',
              socratic:
                'The same move is waiting for you in a place the numbers have left. Somebody '
                + 'writes x² + 3x and takes the x outside to leave x(x + 3); x² is x times x and '
                + '3x is 3 lots of x, so both of those terms are x times something, just as both '
                + 'of yours were your factor times something. Do not try to compute anything '
                + 'there — the letters belong to a subject you have not been taught, and they are '
                + 'here only to be looked at. What is worth looking at is which half of your work '
                + 'crossed over and which half did not. On 84 + 36 you had two jobs: the shared '
                + 'factor had to be hunted down, and only then could it be brought outside. '
                + 'Looking at x² + 3x, how much hunting is left once you have read what the two '
                + 'terms are written as, and which of your two jobs has therefore survived into '
                + 'the letters while the other has gone missing?',
            },
          ],
          answer: '12 · (7 + 3)',
        },
      },
    ],
  },

  /**
   * The division algorithm: the theorem the concept above was already using.
   *
   * ── WHY THIS CONCEPT, OUT OF FOURTEEN THAT WERE READY ─────────────────────
   *
   * All ten shipped journeys have read zero unwritten steps on route since the
   * fourteenth promotion, so route demand ranked nothing and the selection ran
   * the way ontology-functions.ts's header describes: rulability first, then
   * whether the stranded edges fit in one ontology, then dependents. FOURTEEN map
   * nodes were ready — every `needs` already teachable — where the thirty-eighth
   * promotion found twelve, and the three it added are all its own doing:
   * `relations`, `counting-principles` and `sample-spaces` each name `sets` and
   * nothing else unwritten.
   *
   * SIX OF THE FOURTEEN ARE FLOOR-BLOCKED and the figures have not moved for five
   * promotions: `algebra-foundations` holds six nodes against a stub floor of five
   * with four of them ready, `linear-algebra` six with two. FOUR MORE ARE UNDER
   * REFUSALS THAT STILL BIND, all four named in ontology-quantifiers.ts and
   * restated in ontology-proof.ts and ontology-sets.ts. That leaves four, and
   * three of them are the three `sets` opened.
   *
   * THE FIRST FACTOR DECIDED IT, WHICH IT HAS NOT DONE BEFORE. Every previous
   * promotion since the thirty-fourth recorded rulability as rejecting nobody and
   * then separated its candidates on one of the other two. Here it rejects three:
   *
   *   `relations` carried the strongest case on the factors that did NOT decide —
   *   five dependents against this node's one, and one stranded edge against this
   *   node's one — and a relation is a SET OF PAIRS. Its three defining properties
   *   are reflexivity, symmetry and transitivity, and each is a judgement about
   *   such a set. The engine grades an expression: `sets` has just recorded in
   *   full what that costs a concept whose content IS a number (its own tasks are
   *   sizes, and no task of it can catch a right count reached by the wrong
   *   route), and a relation's content is not a number at all. The counts that
   *   could stand in — how many pairs are missing for symmetry, how many
   *   equivalence classes a partition has — measure finding the gap rather than
   *   deciding the property. That is the `graphs-of-functions` refusal in a second
   *   costume: a judgement about a drawing and a judgement about a listed set of
   *   pairs fail for one reason, and the reason is not the drawing.
   *
   *   `counting-principles` and `sample-spaces` are both cleanly rulable — a
   *   number of arrangements and a probability are each a value `exactValue`
   *   settles — and they lost on the SECOND factor rather than the first, which is
   *   worth stating so the next run does not read them as refused. Each names two
   *   concepts authored in two different subjects, and the subject holding the
   *   nearer one has declined it: `counting-principles` names `sets` and
   *   `binomial-theorem`, `sample-spaces` names `sets` and `fraction-arithmetic`,
   *   and `sets-and-membership` has written "it does not claim COUNTING as a
   *   subject" into its own file. So either costs a new subject plus TWO `links`
   *   entries where this node costs one entry and no new subject. They are the
   *   two strongest candidates for the fortieth promotion.
   *
   * EVERY OBJECT IN THIS CONCEPT IS A WHOLE NUMBER. The quotient is one, the
   * remainder is one, the count of residue classes is one, and the gap an
   * incomplete case split leaves is one. Nine tasks ask for nine of them and not
   * one of them stands in for something else.
   *
   * ── WHY THIS SUBJECT, WHICH IS THE FIRST EXISTING ONE SINCE THE THIRTY-THIRD ──
   *
   * The five promotions before this founded five subjects, each because the cheap
   * filing was unavailable: the subject holding the prerequisite had written the
   * concept out of itself by name, and ontology-logic.ts's rule is that a subject
   * may not be handed a concept its own file has declined. That rule does not
   * reach this node. Neither subject holding a prerequisite has declined it, and
   * one of them has very nearly asked for it.
   *
   * `arithmetic-foundations` — this one — ends its `covers` with "what is left of
   * whole-number arithmetic is what rests on the gcd rather than on the primes:
   * the Euclidean algorithm and the congruences, which are mapped in the
   * number-theory area and still unwritten". That sentence claims the territory
   * this node sits in as the subject's own unwritten remainder rather than as
   * somebody else's. And the concept directly below, `divisibility`, opens with
   * "b divides a when the remainder is zero — that is, when a = qb exactly, with
   * nothing left over", and its first worked example divides 1274 by 7 watching
   * the remainder. The general theorem has been sitting one layer above a concept
   * this subject already owns, and the layer below has been quoting it.
   *
   * THE ONE SENTENCE THAT LOOKS LIKE A REFUSAL AND IS NOT. This subject's `covers`
   * says "Nothing symbolic — the moment a letter stands for an unknown it is
   * algebra. Every letter in this subject has a stated value and is substituted,
   * never solved for." ontology-proof.ts cited that line as the boundary
   * `proof-techniques` falls outside, and it was right to: a proof technique is an
   * argument about an ARBITRARY member and there is nothing to substitute. This
   * concept is on the other side of the same line. Nothing here is solved for —
   * the quotient and the remainder are COMPUTED, every letter in all nine tasks
   * has a stated value, and the subject already holds `prime-factorisation`, whose
   * content is the uniqueness of a decomposition established by an argument.
   * a = bq + r is that concept's exact sibling: existence and uniqueness of a
   * decomposition, one layer more elementary. Filing it anywhere else would
   * separate twins.
   *
   * SO NO SIXTEENTH SUBJECT, and the asymmetry ontology-proof.ts relied on is not
   * being spent. That argument was that merging subjects later is easy and
   * un-merging one whose `covers` has been rewritten to claim a neighbour is not,
   * so when in doubt, found. There is no doubt to resolve here: the receiving
   * subject's own boundary sentence points at this node's neighbourhood, so
   * claiming it widens nothing that was not already claimed in writing.
   *
   * ── THE DIVISION OF LABOUR, AND ONE DEBT THIS PAYS ────────────────────────
   *
   * `divisibility`, below and in this subject, is the case r = 0 and is about a
   * PAIR of numbers: does 7 divide 1274. This concept is about EVERY pair, and its
   * content is that the leftover always exists, is unique, and is pinned into
   * 0 ≤ r < b. The subject's first worked example on dividing already performs the
   * move; what it does not say is that the answer it got was the only one
   * available, which is the whole of the third subgoal below.
   *
   * `proof-techniques`, in `methods-of-proof`, is this node's other prerequisite
   * and the reason it was unreachable until the thirty-seventh promotion. That
   * file's header says, of its own third knowledge point: "Dividing by 3 leaves
   * exactly one of three remainders. The general statement is `division-algorithm`,
   * which is a node ABOVE this concept and names it as a prerequisite, so the
   * general form may not be leaned on. What the third point uses is the single
   * instance for 3." THIS CONCEPT IS THAT GENERAL STATEMENT ARRIVING, and the
   * third knowledge point below is where the debt is paid: the count of cases is
   * b, for every b, and 3 was never special. tests/atlas.mjs asserted the
   * dependency ran the way that material claimed while this node was unwritten;
   * that assertion is restated rather than deleted, because what it was protecting
   * — that the concept below leans only on the instance — is still true and is now
   * true of an authored concept instead of a skeleton.
   *
   * It also means the two tasks `proof-techniques` ships on `n - p*k` are the
   * INSTANCES of the expression the nine tasks here are built from, and
   * `DIVIDEND_DIVISOR_QUOTIENT` in tasks.ts is shared across all three concepts
   * rather than copied. The third point below therefore may NOT re-ask
   * (2027, 3, 675): that exact substitution is already a `proof-techniques` task,
   * and two tasks with one expression, one substitution and one answer are one
   * task written twice. It divides 2026 by 9 instead, which is also the point —
   * a different divisor is what shows the count is b.
   *
   * ── WHERE IT SITS IN THE FILE, AND WHAT LEFT THE MAP ──────────────────────
   *
   * Immediately after `divisibility` rather than appended at the end, because this
   * file is read as a syllabus top to bottom and this is divisibility's direct
   * dependent and the generalisation of its first knowledge point. Nothing reads
   * `CONCEPTS` by index; `teachingOrder` is computed from the edges.
   *
   * The node left `number-theory`, which is the FIRST departure that area has
   * ever had — twelve nodes down to eleven, six clear of the stub floor — and
   * atlas-structures.ts carries the arithmetic. Its own `needs` were
   * `['divisibility', 'proof-techniques']` and they went two different ways: the
   * first is an ordinary `prerequisite` edge in this file, because both ends are
   * authored here; the second had nowhere to live, because an authored ontology's
   * edges may only name concepts it contains, so it is the first `links` entry
   * `number-theory` has ever held. The node declared no `confusedWith`, so nothing
   * was stranded there — checked rather than assumed, since `expandEdges` deletes
   * such an edge silently with the node.
   *
   * ── THE PATTERN IS CARRIED VERBATIM, WITH ONE TITLE WORTH NAMING ──────────
   *
   * `/\b(euclidean division|division algorithm|divisor)\b/i`, off the map node
   * unchanged, for the reason every promotion since the fourth has kept: widening
   * a pattern in the same edit that adds material moves the recognition figure in
   * tests/atlas.mjs and the written-concept count together, and afterwards there
   * is no way to say which half did it.
   *
   * THE ARTICLE WITH THIS CONCEPT'S OWN NAME IS ABOUT SOMETHING SLIGHTLY ELSE, and
   * that is the honest thing to record rather than to fix by widening. "Euclidean
   * division" is this theorem exactly. "Division algorithm" is titled for the
   * PROCEDURES that compute a quotient — long division, Newton–Raphson division —
   * which is the method rather than the existence claim. "Divisor" is shared with
   * `divisibility`'s own pattern, which already matches `divisor\w*`, so that
   * alternative decides between two concepts of this subject and not between this
   * subject and the world. `fidelity` is still 'checked': the field means the
   * pattern DECIDES membership against the provider's title, which it does, and
   * not that it decides it with no overlap — `divisibility` ships 'checked' with
   * `factor\w*`, which is looser than anything here.
   *
   * ── `evaluate` ONLY, AND THE THREE KINDS THAT ARE REFUSED ─────────────────
   *
   * Following `absolute-value`, `percent` and `scientific-notation`: zero
   * `justify` tasks exist anywhere in this build, so an objective naming the kind
   * promises an observation nothing can make, and `divisibility` above names it in
   * an objective under the older convention this file has since dropped.
   *
   * No `transform_to_form`. The demand a reader expects is "write 2026 in the form
   * 7q + r", and there is no `NamedForm` in forms.ts that can see it: the shipped
   * forms are claims about an ALGEBRAIC shape, and `factored` is the near miss
   * that would accept 7 · 289 while rejecting nothing about the 3. The pair (q, r)
   * is also a PAIR, and no task kind carries one — the wall `scientific-notation`
   * hit on (a, n) and `ontology-matrices.ts` hit on every matrix. So the choosing
   * of q is performed in the worked examples and each task rules one of the two
   * numbers it produces.
   *
   * No `counterexample`. The natural ask is "produce a pair (q, r) with
   * a = bq + r that the theorem does not name", which needs a checker that can
   * test a produced object against a claim; this build declares that kind
   * verifiable and ships no such checker, which `sets` recorded one promotion ago.
   * What replaces it is the second task of each of the first two points: the
   * learner computes the leftover of a WRONG quotient and the answer — 10, which
   * is too big, and −3, which is negative — is itself the refutation. A refutation
   * that arrives as a number is gradable, and that is the whole trick this concept
   * gets for free from the window being an inequality on a number.
   */
  {
    id: 'division-algorithm',
    name: 'The division algorithm',
    subjectId: subject.id,
    scope: {
      id: 'division-algorithm',
      label: 'The division algorithm',
      hint: 'division algorithm quotient remainder well ordering',
      match: /\b(euclidean division|division algorithm|divisor)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'divide-and-name-the-pair-the-window-allows',
        statement:
          'Divide one whole number by another, name the quotient and the remainder, and show '
          + 'that a quotient one step out gives a leftover the condition 0 ≤ r < b rejects.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'divide-a-negative-number-and-keep-the-remainder-non-negative',
        statement:
          'Divide a negative number and produce the non-negative remainder, rather than the '
          + 'negated remainder of its positive twin, and compute the remainder of −a from the '
          + 'remainder of a.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'count-the-residue-classes-and-what-a-split-leaves-out',
        statement:
          'Say how many forms division by b sorts the integers into, decide which form a given '
          + 'number has, and count how many forms an incomplete case split has said nothing '
          + 'about.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'the-window-on-the-remainder-is-what-makes-the-pair-unique',
        conceptId: 'division-algorithm',
        statement:
          'For whole numbers a and b with b > 0 there is exactly one pair q, r with a = bq + r '
          + 'AND 0 ≤ r < b. The equation on its own names nothing: 2026 = 7·289 + 3 and '
          + '2026 = 7·288 + 10 and 2026 = 7·290 − 4 are all true, and there are infinitely many '
          + 'more. What does the work is the second condition. The quotient is how many whole '
          + 'b\'s fit inside a, and the remainder is what is left — which has to be smaller than '
          + 'b, or another whole b would still fit, and cannot be negative, or one too many were '
          + 'taken.',
        position: 1,
        /*
         * No `automaticityTarget` on any of the three points, which is a
         * departure from most of this file and has one reason that covers all
         * three: the error each point exists to stop is a SKIPPED WINDOW CHECK.
         * Timing an answer rewards reading off the division and stopping, which
         * is precisely the move that produces 288 remainder 10 here, −289
         * remainder −3 in the next point, and a two-case split in the third.
         * `scientific-notation` omitted its targets on the same argument, and
         * the arithmetic underneath — one multiplication and one subtraction —
         * is already timed further up this file where it is the skill rather
         * than the trap.
         */
        workedExample: {
          problem:
            'Divide 2026 by 7: name the quotient and the remainder, show what goes wrong with a '
            + 'quotient of 288, and show that no second pair can satisfy both conditions.',
          subgoals: [
            {
              label: 'Build the quotient by fitting whole b\'s, which is what q counts',
              detail:
                '7·200 = 1400, leaving 626. 7·80 = 560, leaving 66. 7·9 = 63, leaving 3. So '
                + '200 + 80 + 9 = 289 whole 7s fit and 3 is left: 2026 = 7·289 + 3, and the '
                + 'check is 2023 + 3 = 2026. The quotient was assembled rather than guessed, '
                + 'and each stage took as many 7s as the place allowed.',
              socratic:
                '2026 is not a multiple of 7. What is the largest multiple of 7 that is not '
                + 'bigger than it, and how do you build it up a place at a time instead of '
                + 'testing multiples one by one?',
            },
            {
              label: 'Check the leftover against the window, which is the step that can fail',
              detail:
                '0 ≤ 3 < 7, so the pair is admissible. This is not a formality: a leftover of 7 '
                + 'or more means another whole 7 still fits and q was too small, and a negative '
                + 'leftover means one 7 too many was taken. The window is exactly the statement '
                + '"nothing further can be taken out, and nothing has to be put back".',
              socratic:
                'Your leftover is 3 and you divided by 7. What would a leftover of 9 have told '
                + 'you about the 289 — and what would a leftover of −2 have told you?',
            },
            {
              label: 'Run the wrong quotient and read the failure off as a number',
              detail:
                'Take q = 288 instead. 7·288 = 2016 and 2026 − 2016 = 10, so 2026 = 7·288 + 10 '
                + 'is a TRUE equation. It is not the division, because 10 is not less than 7: '
                + 'there is still a whole 7 inside the 10. Taking it out moves one 7 from the '
                + 'leftover to the quotient and lands back on 289 and 3 — which is why 10 and 3 '
                + 'differ by exactly 7 rather than by anything else.',
              socratic:
                '2026 = 7·288 + 10 is arithmetically correct. Which of the two conditions does '
                + 'it fail, and what does the amount by which it fails tell you to do to the '
                + '288?',
            },
            {
              label: 'Close uniqueness by trapping the difference of two remainders',
              detail:
                'Suppose 2026 = 7q₁ + r₁ = 7q₂ + r₂ with both remainders in the window. '
                + 'Subtracting, r₁ − r₂ = 7(q₂ − q₁), so the difference of the two remainders is '
                + 'a multiple of 7. But both lie in 0 ≤ r < 7, so their difference lies strictly '
                + 'between −7 and 7, and the only multiple of 7 in that stretch is 0. So '
                + 'r₁ = r₂, and then 7q₁ = 7q₂ gives q₁ = q₂. The window did it: without it the '
                + 'difference could have been any multiple of 7 at all, which is the infinitely '
                + 'many pairs the statement began with.',
              socratic:
                'Two admissible pairs would make r₁ − r₂ a multiple of 7. If both remainders are '
                + 'between 0 and 6, what range is their difference trapped in, and which '
                + 'multiples of 7 survive that?',
            },
          ],
          answer:
            '2026 = 7·289 + 3, so q = 289 and r = 3, and 0 ≤ 3 < 7. q = 288 gives the true '
            + 'equation 2026 = 7·288 + 10, which is not the division because 10 ≥ 7 — a whole 7 '
            + 'is still inside the leftover, and moving it across returns 289 and 3. No second '
            + 'admissible pair exists: two of them would make r₁ − r₂ a multiple of 7 lying '
            + 'strictly between −7 and 7, so r₁ − r₂ = 0 and then q₁ = q₂.',
        },
      },
      {
        id: 'a-negative-dividend-still-leaves-a-non-negative-remainder',
        conceptId: 'division-algorithm',
        statement:
          'The window 0 ≤ r < b is not something that merely happens to hold when a is positive. '
          + 'Dividing −2026 by 7 does NOT give −289 remainder −3, even though 7·(−289) − 3 is '
          + '−2026: a remainder is never negative, so the quotient has to step one further DOWN '
          + '— away from zero, not towards it — until what is left over is non-negative again. '
          + 'The two remainders are then tied together: if a positive a leaves r and r is not 0, '
          + 'then −a leaves b − r.',
        position: 2,
        workedExample: {
          problem:
            'Divide −2026 by 7. Then say what the remainder of −a must be whenever a leaves '
            + 'remainder 3 on division by 7, and what happens when a leaves 0.',
          subgoals: [
            {
              label: 'Negate the previous answer and watch it fail the window',
              detail:
                'The point above gave 2026 = 7·289 + 3. Negating throws '
                + '−2026 = 7·(−289) − 3, and the arithmetic is right: −2023 − 3 = −2026. But −3 '
                + 'is not in 0 ≤ r < 7, so this is not the division the theorem names. The '
                + 'previous point\'s lesson — a true equation is not an answer — arrives here '
                + 'where it actually costs something, because this is the answer almost everyone '
                + 'gives.',
              socratic:
                '−2026 = 7·(−289) − 3 is arithmetically correct. Which of the theorem\'s two '
                + 'conditions does it fail, and is that condition optional?',
            },
            {
              label: 'Step the quotient one further down, which means more negative',
              detail:
                'The quotient is the largest integer q with 7q ≤ a. Here 7·(−289) = −2023, and '
                + '−2023 is GREATER than −2026, so −289 is already too big. −290 works: '
                + '7·(−290) = −2030, which is below −2026, and no integer between them does. '
                + 'This is where the sign misleads — "round towards zero" is the instinct and it '
                + 'is wrong, because the window is one-sided.',
              socratic:
                'You need the biggest multiple of 7 that is not above −2026. Is −2023 above or '
                + 'below −2026, and which way does that answer send the quotient?',
            },
            {
              label: 'Read the remainder off the new multiple and check the window',
              detail:
                '−2026 − (−2030) = 4, and 0 ≤ 4 < 7, so −2026 = 7·(−290) + 4. Confirm it '
                + 'forwards: −2030 + 4 = −2026. Both conditions hold, so by the uniqueness in '
                + 'the point above this is the only admissible pair and the −289, −3 reading is '
                + 'not a rival answer but a non-answer.',
              socratic:
                'Your multiple is −2030 and the number is −2026. What is left over, and does it '
                + 'sit in the window?',
            },
            {
              label: 'Tie the two remainders together, which makes this a rule and not a knack',
              detail:
                '3 and 4 add to 7, and that is forced. If a = bq + r with 0 < r < b then '
                + '−a = −bq − r = b(−q − 1) + (b − r), and 0 < b − r < b, so b − r is a genuine '
                + 'remainder and −q − 1 is the quotient. One extra b comes out and one extra b '
                + 'goes back, which is the whole of the move. The case r = 0 is the exception and '
                + 'needs no shift at all: 2023 = 7·289 + 0 and −2023 = 7·(−289) + 0, because '
                + 'there is no leftover to repair.',
              socratic:
                '2026 left 3 and −2026 left 4. What do those two add to — and before computing '
                + 'anything, what would −2023 leave, given that 2023 leaves 0?',
            },
          ],
          answer:
            '−2026 = 7·(−290) + 4, so q = −290 and r = 4. NOT q = −289, r = −3: that equation is '
            + 'true and its leftover is outside 0 ≤ r < 7, so it is not the division. In general '
            + 'a positive a leaving r with 0 < r < b forces −a to leave b − r, since '
            + '−a = b(−q − 1) + (b − r) — which is why 3 and 4 add to 7 — and r = 0 is the one '
            + 'case where the quotient simply negates.',
        },
      },
      {
        id: 'the-window-gives-exactly-b-forms-and-a-case-split-must-use-all-of-them',
        conceptId: 'division-algorithm',
        statement:
          'Because the remainder is a whole number with 0 ≤ r < b, it has exactly b available '
          + 'values: 0, 1, …, b − 1. So division by b sorts every integer into exactly b forms — '
          + 'bk, bk + 1, …, bk + (b − 1) — with no integer left out, because a remainder always '
          + 'exists, and none in two of them, because it is unique. This is what makes a proof '
          + 'by cases about every integer a FINITE argument: there are b cases and they run out. '
          + 'The count is b and nothing else; 3 is not special.',
        position: 3,
        workedExample: {
          problem:
            'How many forms does division by 9 give? Which one is 2026, and does the digit-sum '
            + 'test agree? Then: a claim about every integer is split by remainder on division '
            + 'by 12 and only the six even remainders are checked — how many forms has that said '
            + 'nothing about?',
          subgoals: [
            {
              label: 'Count the available remainders, which the window does for you',
              detail:
                '0 ≤ r < 9 with r a whole number leaves 0, 1, 2, 3, 4, 5, 6, 7, 8 — nine values. '
                + 'The count is not something to be worked out; it is b itself, because the '
                + 'window is "a whole number from 0 up to but not including b". For b = 12 it is '
                + 'twelve, and for b = 2 it is the two cases "even" and "odd" that everybody '
                + 'already uses without calling them residues.',
              socratic:
                'The remainder on division by 9 must satisfy 0 ≤ r < 9. How many whole numbers '
                + 'is that, and how many would it be for a divisor of 12?',
            },
            {
              label: 'Turn each remainder into a form, and name which half of the theorem does what',
              detail:
                'r = 0 gives 9k, r = 1 gives 9k + 1, and so on to 9k + 8: nine forms, one per '
                + 'remainder. EXISTENCE is what says every integer is in one of them — there is '
                + 'always a remainder to be had — and UNIQUENESS is what says no integer is in '
                + 'two, since a number with two forms would have two remainders. Neither half is '
                + 'free, and a case split uses both without usually saying so.',
              socratic:
                'Each remainder gives one form. Which half of the first point\'s theorem '
                + 'guarantees every integer is in some form, and which half guarantees no '
                + 'integer is in two?',
            },
            {
              label: 'Place a number, which is one division and nothing more',
              detail:
                '9·225 = 2025 and 2026 − 2025 = 1, so 2026 = 9·225 + 1 and its form is 9k + 1 '
                + 'with k = 225. Deciding which case a number belongs to is never a judgement; '
                + 'it is the division performed in the first point.',
              socratic:
                'To say which of the nine forms 2026 has, what single calculation do you need?',
            },
            {
              label: 'Cross-check against the digit-sum test, which is the same fact arriving twice',
              detail:
                '`divisibility`, below this concept, proves that a number and its digit sum '
                + 'leave the same remainder on division by 9, because every power of ten is one '
                + 'more than a multiple of 9. The digit sum of 2026 is 2 + 0 + 2 + 6 = 10, and '
                + '10 = 9·1 + 1 leaves 1 — the same 1. The agreement is not a coincidence to be '
                + 'noticed but a consequence to be expected, and the test is what makes the '
                + 'remainder on 9 readable at a glance for any b = 9 case split.',
              socratic:
                'The digit sum of 2026 is 10, and 10 leaves 1 on division by 9. Why was it '
                + 'guaranteed in advance that 2026 would leave 1 as well?',
            },
            {
              label: 'Count what an incomplete split leaves out, which is why the count matters',
              detail:
                'Division by 12 gives twelve forms. Checking the six even remainders — 0, 2, 4, '
                + '6, 8, 10 — covers six of them, so 12 − 6 = 6 forms are untouched: half of the '
                + 'integers, and the claim has said nothing whatever about any of them. The '
                + 'failure is hard to see because such an argument can still reach a TRUE '
                + 'conclusion, which is the trap `proof-techniques` sets out with a two-case '
                + 'split on division by 3. That split was short by one case out of three. This '
                + 'one is short by six out of twelve, and neither is an argument.',
              socratic:
                'A split on division by 12 checks the six even remainders. How many of the '
                + 'twelve forms is that, and can you name a number it says nothing about?',
            },
          ],
          answer:
            'Nine forms — 9k, 9k + 1, …, 9k + 8 — one for each whole number the window 0 ≤ r < 9 '
            + 'allows, so the count is b. 2026 = 9·225 + 1, so it is a 9k + 1; its digit sum 10 '
            + 'also leaves 1, which `divisibility` guarantees rather than merely permits. The '
            + 'split on division by 12 that checks only the six even remainders has said nothing '
            + 'about 12 − 6 = 6 of the twelve forms — for instance about 13, which is 12·1 + 1.',
        },
      },
    ],
  },

  /**
   * Fractions, which were the hole under the whole algebra syllabus.
   *
   * ── Why this one, out of 257 mapped concepts ──────────────────────────────
   *
   * `combining-rational` — adding x/(x+1) + 1/x — was reachable without ever
   * having added 1/2 + 1/3. Every move in it IS fraction arithmetic with
   * letters where the numbers were: find a common denominator, rewrite both
   * parts over it, add the numerators, cancel. A learner who has not done that
   * with numbers is being asked to learn the procedure and the abstraction at
   * the same time, and the one that fails is usually the arithmetic.
   *
   * So this gates `combining-rational`, deliberately — see the link in
   * atlas-foundations.ts and the test group in tests/atlas.mjs. That tightens
   * the gate on a concept people can already practise, which authoring
   * arithmetic beneath the algebra did once before and is the same call made
   * for the same reason.
   *
   * ── Why it is exactly rulable, which decided the knowledge points ────────
   *
   * Exact rational arithmetic is precisely what `exactValue` settles, so a
   * fraction answer can be ruled without the CAS at all. The tasks therefore
   * carry a variable rather than being pure numerals — `x/2 + x/3` instead of
   * `1/2 + 1/3` — for two reasons: `tasks.ts` requires every task to declare
   * its symbols, and the variable is the bridge this concept exists to build.
   * The numbers version lives in the worked examples, where it belongs.
   */
  {
    id: 'fraction-arithmetic',
    name: 'Fraction arithmetic',
    subjectId: subject.id,
    scope: {
      id: 'fraction-arithmetic',
      label: 'Fraction arithmetic',
      hint: 'fraction numerator denominator common denominator reciprocal',
      /*
       * Title-shaped, not text-shaped. A pattern loose enough to catch the word
       * "fraction" anywhere in a body of prose would claim every passage that
       * mentions a half — see the scope note in lib/connection/scope.ts and the
       * four-concept ceiling asserted in tests/atlas.mjs.
       */
      match: /^fractions?\b|\b(common fraction|common denominator|numerator|denominator|reciprocal)s?\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'combine-fractions-exactly',
        statement:
          'Add, multiply and divide fractions, and say which operation needs a common '
          + 'denominator and which does not.',
        taskKinds: ['transform_to_form', 'evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'only-same-sized-parts-add',
        conceptId: 'fraction-arithmetic',
        statement:
          'Only parts of the same size can be added. A common denominator is not a ritual step — '
          + 'it is the act of cutting both fractions into the same-sized pieces so that counting '
          + 'them means something.',
        position: 1,
        workedExample: {
          problem: 'Add 2/3 + 1/4.',
          subgoals: [
            {
              label: 'Find a size both can be cut into',
              detail:
                'Thirds and quarters are different sizes, so neither count can be added to the '
                + 'other. Twelfths work, because 12 is a multiple of both 3 and 4.',
              socratic:
                'A first attempt at this comes back as 3/7 often enough to be worth looking at '
                + 'before deciding what to do instead, because of how badly it fails. Three of '
                + 'seven pieces is fewer than half of them and two of three is more than half, '
                + 'so 3/7 is smaller than the 2/3 you began with — and putting a quarter of '
                + 'something alongside an amount cannot leave you holding less than you started '
                + 'with. The 2 and the 1 were added as though they counted the same thing, and '
                + 'they do not: one counts thirds and the other counts quarters. So what has to '
                + 'be true of the pieces before two counts of them can be added at all, and into '
                + 'how many equal pieces can a whole be cut so that a third of it and a quarter '
                + 'of it both come out as a whole number of them?',
            },
            {
              label: 'Rewrite each part over that size',
              detail:
                '2/3 = 8/12, because each third is four twelfths. 1/4 = 3/12, because each '
                + 'quarter is three twelfths. Nothing has changed value — only the unit.',
              socratic:
                'Twelfths are settled, and the quickest-looking way to put 2/3 over 12 is to '
                + 'write 2/12 — leave the count alone and change only the number underneath. But '
                + 'a twelfth is a smaller piece than a third, so 2/12 names a smaller amount '
                + 'than 2/3; that line has not re-expressed the fraction, it has replaced it '
                + 'with a different one. What you do know is how the pieces themselves relate: it '
                + 'takes four twelfths to make one third, since three fours make the twelve. So '
                + 'when the piece being counted is made four times smaller, what has to happen '
                + 'to the count if the amount is to survive; what do 2/3 and 1/4 each become '
                + 'over twelve; and what is the one thing true of both rewrites that lets you '
                + 'say neither of them has changed value?',
            },
            {
              label: 'Now the counts are comparable, so add them',
              detail: '8 twelfths and 3 twelfths is 11 twelfths. The denominator does not add.',
              socratic:
                'Both parts are now counts of one and the same piece: eight twelfths and three '
                + 'twelfths. Notice that the only sum left for anybody to actually perform is '
                + '8 + 3, whole-number arithmetic you had long before you met a fraction. The '
                + '3/7 from the start got there by adding too — 2 + 1 along the top and 3 + 4 '
                + 'underneath. Set the two lines beside each other: what is it that the first '
                + 'two steps here bought you, and what is wrong with each of those two additions '
                + 'in 3/7, given that the two faults are not the same fault?',
            },
          ],
          answer: '11/12',
        },
      },
      {
        id: 'multiplying-needs-no-common-denominator',
        conceptId: 'fraction-arithmetic',
        statement:
          'Multiplication needs no common denominator, because it is not combining counts of the '
          + 'same thing — it is taking a part OF a part. Cancel common factors before multiplying '
          + 'and the numbers stay small.',
        position: 2,
        workedExample: {
          problem: 'Multiply 4/9 · 3/8.',
          subgoals: [
            {
              label: 'Notice why no common denominator is wanted',
              detail:
                '4/9 of 3/8 asks for a part of a part. Nothing is being counted together, so '
                + 'there is nothing to make the same size.',
              socratic:
                'Nothing stops you beginning the way you began the last one: 9 and 8 both divide '
                + '72, so 4/9 and 3/8 could each be rewritten over 72 before anything else '
                + 'happens. Before doing a stroke of that arithmetic, say what it would be '
                + 'fixing. In 2/3 + 1/4 there were two amounts on the table and the job was to '
                + 'put them into one pile, and a count of thirds could not join a count of '
                + 'quarters while the pieces were different sizes — that is the fault the '
                + 'twelfths repaired, and it was a real one. Now count the amounts in 4/9 · 3/8. '
                + 'There is one amount in play, and the other fraction is telling you how much '
                + 'of it to take. So how many piles are being combined here, which part of the '
                + 'addition was the recutting there to make possible, and is that part of the '
                + 'work anywhere in this problem?',
            },
            {
              label: 'Cancel across the product first',
              detail:
                '4 and 8 share a factor of 4, leaving 1 and 2. 3 and 9 share a factor of 3, '
                + 'leaving 1 and 3. This is legal because a product may be reordered.',
              socratic:
                'The move this step makes ought to look alarming, because you have watched the '
                + 'same move wreck an answer. In 2/3 + 1/4 the 2 on top of the first fraction '
                + 'and the 4 underneath the second share a factor of 2, and anyone who strikes '
                + 'them out to get 1/3 + 1/2 ends up with 5/6 where the answer was 11/12 — near '
                + 'enough to be believed, and wrong. Here the same diagonal is used on 4/9 · 3/8 '
                + 'and it is sound. What you have permission to do is divide the top and the '
                + 'bottom of one fraction by a number that goes into both, which is how 25/60 '
                + 'came down to 5/12. So the question is what has to be true of 4/9 · 3/8 before '
                + 'that permission can reach across to a 4 in one fraction and an 8 in another: '
                + 'what single fraction is this whole line another way of writing, what stands '
                + 'on top of it and what underneath, and what is it about a sum that stops '
                + '2/3 + 1/4 ever amounting to one in the same way?',
            },
            {
              label: 'Multiply what is left, straight across',
              detail: '(1 · 1)/(3 · 2) = 1/6. Cancelling after would have meant 12/72.',
              socratic:
                'What is left to multiply is a 1 and a 1 on top and a 3 and a 2 underneath, so '
                + 'the arithmetic is over almost before it starts. The part worth arguing about '
                + 'is what the cancelling actually bought, and it is less than the tidiness '
                + 'suggests. Multiply 4/9 · 3/8 out with nothing cancelled and you are holding '
                + '12/72, which is not a wrong answer and not far from a finished one: you '
                + 'already know that dividing top and bottom by the greatest number going into '
                + 'both settles a reduction in a single division, and here that number is 12. So '
                + 'the saving is not a shorter route. Look instead at what became of the 4 and '
                + 'the 8, and of the 3 and the 9, once those two multiplications had been '
                + 'carried out: what did you have to find out about 12 and 72 in order to reduce '
                + 'them, where was that same fact already written on the page a moment earlier, '
                + 'and what has multiplying first cost you that counting the steps will never '
                + 'show?',
            },
          ],
          answer: '1/6',
        },
      },
      {
        id: 'dividing-is-multiplying-by-the-reciprocal',
        conceptId: 'fraction-arithmetic',
        statement:
          'Dividing by a fraction multiplies by its reciprocal. "How many 1/4s fit into 3?" is '
          + 'the question, and the answer is larger than 3 — which is why dividing by something '
          + 'below 1 makes a number bigger.',
        position: 3,
        workedExample: {
          problem: 'Work out (2/3) ÷ (4/5).',
          subgoals: [
            {
              label: 'Say what the question asks',
              detail: 'How many four-fifths fit into two-thirds? Less than one, since 4/5 > 2/3.',
              socratic:
                'Before any machinery, there is something about the answer you can settle just by '
                + 'reading the question properly, and it is worth having in your pocket because it '
                + 'will catch a mistake later. A division asks how many of one amount fit inside '
                + 'another: 20 ÷ 5 asks how many fives fit into twenty. Ask that here, with 4/5 '
                + 'as the amount being fitted and 2/3 as the thing it is being fitted into, and '
                + 'begin by settling which of those two is the larger — over fifteenths they are '
                + '12 and 10. Then hold the answer up against the thing people say about '
                + 'division, that it makes a number smaller: that would have this answer come out '
                + 'below the 2/3 you started with. So how many whole four-fifths will fit into '
                + 'two-thirds, what does that alone tell you the answer must be less than, and is '
                + 'it the same claim as the answer being less than 2/3 or a different one you '
                + 'cannot yet decide?',
            },
            {
              label: 'Turn it into a multiplication',
              detail:
                'Dividing by 4/5 undoes multiplying by 4/5, and what undoes that is multiplying '
                + 'by 5/4. So (2/3) ÷ (4/5) = (2/3) · (5/4).',
              socratic:
                'Half-remembered, this step comes out as "flip it and multiply", and the trouble '
                + 'is how much that leaves unsaid. Somebody flips the fraction on the left '
                + 'instead and writes (3/2) · (4/5), which multiplies out to 12/10, or 6/5 — and '
                + 'you do not need to know the real answer to throw that away, because the last '
                + 'step told you nothing like a whole four-fifths fits into two-thirds and 6/5 is '
                + 'more than one of them. So the flip has to be argued for rather than recalled. '
                + 'What you are hunting for is a number you can MULTIPLY by that leaves you where '
                + 'dividing by 4/5 would have, and multiplying by 4/5 and then by your candidate '
                + 'must therefore get you back exactly where you began. You can now test a '
                + 'candidate in one line, by cancelling across the product the way you just did. '
                + 'So which number has to come out of multiplying 4/5 by the right candidate, '
                + 'which fraction passes that test, and which of the two fractions in the problem '
                + 'was it the whole time?',
            },
            {
              label: 'Cancel, then multiply',
              detail: '2 and 4 share a factor of 2: (1/3) · (5/2) = 5/6.',
              socratic:
                'The product (2/3) · (5/4) is the same kind of thing you were multiplying a '
                + 'moment ago, and the 2 and the 4 are sitting on the diagonal waiting for you, '
                + 'so the arithmetic will cost you one line and comes to 5/6. What is worth your '
                + 'attention is the promise left hanging at the first step. Fewer than one '
                + 'four-fifths fits into two-thirds, and 5/6 is indeed below 1, so that much '
                + 'holds. But set 5/6 against the 2/3 you started with — over sixths they are 5 '
                + 'and 4 — and dividing has made the number BIGGER, which is exactly what you '
                + 'were told division does not do. Both things are true at once and nothing has '
                + 'gone wrong, and the way out is to ask what each number is counting: the 2/3 '
                + 'counts wholes, while the 5/6 counts something else. So what is the 5/6 a count '
                + 'of, why does that make "division makes things smaller" a claim about the '
                + 'divisor rather than about division, and what single multiplication would you '
                + 'do to check that 5/6 of a four-fifths really is two-thirds?',
            },
          ],
          answer: '5/6',
        },
      },
    ],
  },

  /**
   * Primes, which is where every other question about a whole number ends up.
   *
   * ── Why this one, and what writing it finishes ────────────────────────────
   *
   * It was the unwritten concept standing lowest on FOUR journeys at once.
   * "Add things that are not the same size" and "Break a hard fraction into
   * easy ones" each had two unwritten steps left and they were the SAME two —
   * this and `gcd-and-lcm` — while "Solve any quadratic" and "Undo a power"
   * each had three, including both of those. So neither of the pair finishes a
   * journey on its own, and the tie broke on which one can lean on material
   * rather than on map: this needs only `divisibility`, two concepts up this
   * file, and `gcd-and-lcm` needs THIS. Writing them the other way round would
   * have stood a syllabus on a skeleton.
   *
   * ── THE MISSING FORM, RE-CHECKED RATHER THAN TAKEN ON TRUST ───────────────
   *
   * This file's header deferred `fraction-arithmetic`, `prime-factorisation`
   * and `gcd-and-lcm` together for each wanting "its own form work". For
   * fractions that turned out to be escapable; here it is not, and the reason
   * is worth writing down because the next person will reach for the same form.
   *
   * "Write 7350 as a product of primes" is the natural `transform_to_form` ask,
   * and `factored` cannot express it. `checkFactored` measures
   * `degreeIn(n, symbol)`; a numeral has degree 0; and degree 0 returns
   * `held: true` with "already irreducible" — correctly, because `x + 3` must
   * not be marked wrong for being a sum. So the form would be satisfied by
   * handing 7350 straight back, which is exactly the free mark
   * tests/concepts-logic.mjs catches by name on `cancel-common-factors-1`.
   * A form that could ask this would have to be about the factors of an
   * integer, and nothing in forms.ts is.
   *
   * So the tasks are `evaluate`, like every other task in this subject, and
   * each prompt names the step it stands in for instead of implying it asked
   * for the factorisation. The factoring lives in the worked examples, which is
   * where `fraction-arithmetic` above put its numbers for the same reason.
   * What the tasks do ask is not a proxy for it: multiplying a factorisation
   * back is the only check there is on one, the divisor count is a fact about
   * the exponents and about nothing else, and dividing out the odd-exponent
   * primes is the move that gets a square out from under a root.
   *
   * ── No automaticity targets, and that is a judgement not an omission ──────
   *
   * The four concepts at the top of this file all carry one; `divisibility` and
   * `fraction-arithmetic` carry none. This belongs with the second pair. Trial
   * division on a four-prime number is a procedure with a stopping rule rather
   * than a recall, and the other two points are arguments — a clock on "which
   * of these exponents are odd" would measure reading speed.
   */
  {
    id: 'prime-factorisation',
    name: 'Prime factorisation',
    subjectId: subject.id,
    scope: {
      id: 'prime-factorisation',
      label: 'Prime factorisation',
      hint: 'prime factorisation fundamental theorem of arithmetic',
      /*
       * Carried verbatim from the map node this was promoted out of, so the
       * concept trail recognises exactly what it recognised before. Title-shaped
       * on purpose: a pattern loose enough to catch "prime" alone would claim
       * every passage that mentions a prime in passing, and the four-concept
       * ceiling in tests/atlas.mjs is what holds that line.
       */
      match: /\b(prime factor|fundamental theorem of arithmetic)/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'factor-into-primes',
        statement:
          'Factor a whole number into primes, and check the result by multiplying it back.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'compute-from-the-exponents',
        statement:
          'Answer a question about a number from the exponents of its factorisation rather '
          + 'than by searching: how many divisors it has, and which square divides it.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'one-factorisation-each',
        conceptId: 'prime-factorisation',
        statement:
          'Every whole number above one is a product of primes, and in exactly one way apart '
          + 'from the order. "Exactly one" is the half that does the work later: it is what '
          + 'makes a question about a number answerable by looking at its primes, because there '
          + 'is no second set of primes it might have had instead.',
        position: 1,
        workedExample: {
          problem: 'Factor 7350 into primes.',
          subgoals: [
            {
              label: 'Divide out the smallest prime that goes in',
              detail:
                '7350 is even, so 2 divides it: 7350 = 2 · 3675. What is left is odd, so 2 is '
                + 'finished with — and it cannot come back, because dividing by other primes '
                + 'will not make an odd number even again.',
              socratic:
                'What is the smallest prime that divides 7350 — and once you have taken it out, '
                + 'what tells you whether to take it out a second time?',
            },
            {
              label: 'Repeat on what is left, working up the primes',
              detail:
                'The digit sum of 3675 is 21, which 3 divides, so 3675 = 3 · 1225. The digit sum '
                + 'of 1225 is 10, so 3 is finished. 1225 ends in 5, so 1225 = 5 · 245 and '
                + '245 = 5 · 49 — the 5 goes in twice.',
              socratic:
                'You have 3675 left and 2 is done with. There is a test for 3 that needs no '
                + 'division at all — what is it, and what does it say about this number?',
            },
            {
              label: 'Know when the list of candidates runs out',
              detail:
                '49 is left, and the next prime to try is 7. It is also the last one worth '
                + 'trying: if a number has no prime factor at or below its own square root then '
                + 'it has none at all, since the two factors of any split cannot both exceed the '
                + 'root. Here 7 · 7 = 49 exactly, so 7 goes in twice and 1 remains.',
              socratic:
                'You are down to 49. Which primes do you still have to test — and what makes '
                + 'that a short list rather than every prime below 49?',
            },
            {
              label: 'Collect the repeats as exponents, then check',
              detail:
                'The primes taken out were 2, 3, 5, 5, 7, 7, so 7350 = 2 · 3 · 5² · 7². '
                + 'Multiplying back is the check and it is not optional: 5² · 7² = 25 · 49 = 1225, '
                + 'and 1225 · 6 = 7350. A dropped prime shows up here as a product that is too '
                + 'small, which is the only symptom it has.',
              socratic:
                'Your list of primes is 2, 3, 5, 5, 7, 7. What single piece of arithmetic would '
                + 'catch it if you had dropped one of them along the way?',
            },
          ],
          answer: '7350 = 2 · 3 · 5² · 7²',
        },
      },
      {
        id: 'the-exponents-count-the-divisors',
        conceptId: 'prime-factorisation',
        statement:
          'A divisor is built by choosing how many of each prime to take — none, some, or all '
          + 'of them — and the choices do not interact. So a number with exponents a, b, c has '
          + 'exactly (a+1)(b+1)(c+1) divisors. The count is a fact about the exponents and not '
          + 'about the size of the number: 7350 has 36 divisors and 4096 has 13.',
        position: 2,
        workedExample: {
          problem: 'How many divisors does 7350 = 2 · 3 · 5² · 7² have?',
          subgoals: [
            {
              label: 'Say what a divisor is allowed to be built out of',
              detail:
                'Because 7350 has only one factorisation, any divisor of it is made of 2s, 3s, '
                + '5s and 7s and nothing else — an 11 in a divisor would put an 11 into 7350 '
                + 'too. And it can take no more of each prime than 7350 has. So a divisor IS a '
                + 'choice of exponent for each of the four.',
              socratic:
                'A divisor of 7350 — what is it allowed to be built out of, and what rules 11 '
                + 'out of that list?',
            },
            {
              label: 'Count the choices one prime at a time',
              detail:
                'The 2 can appear 0 times or 1 time: two choices. The 3, the same. The 5 can '
                + 'appear 0, 1 or 2 times: three choices. The 7, the same. Each count is the '
                + 'exponent plus one, and the extra one is the option of leaving that prime out '
                + 'altogether.',
              socratic:
                'The 5 appears twice in 7350. How many different numbers of 5s can one of its '
                + 'divisors contain?',
            },
            {
              label: 'Multiply, because the choices are independent',
              detail:
                'Fixing how many 2s a divisor has constrains nothing about how many 5s it has, '
                + 'so the counts multiply: 2 · 2 · 3 · 3 = 36. Adding them would answer a '
                + 'different question — how many ways there are to pick a single one of the '
                + 'four primes.',
              socratic:
                'You have counts of 2, 2, 3 and 3. What is it about these four decisions that '
                + 'decides whether those numbers get added or multiplied?',
            },
            {
              label: 'Check the two ends of the count',
              detail:
                'Taking every exponent 0 gives 1, and taking every exponent as large as it goes '
                + 'gives 7350 itself. Both really are divisors, so both belong in the 36 — a '
                + 'formula answering 34 here would have quietly left them out.',
              socratic:
                'Which two divisors come from the most extreme choices available, and should '
                + 'they be inside the count or outside it?',
            },
          ],
          answer: '36',
        },
      },
      {
        id: 'a-square-has-even-exponents',
        conceptId: 'prime-factorisation',
        statement:
          'A number is a perfect square exactly when every exponent in its factorisation is '
          + 'even, because squaring doubles every exponent and — there being only one '
          + 'factorisation — nothing else can produce an even one. This is the test that says '
          + 'which part of a number can come out of a square root, and it is what the proof '
          + 'that √2 is irrational actually turns on.',
        position: 3,
        workedExample: {
          problem: 'Is 7350 a square? If not, what is the largest square that divides it?',
          subgoals: [
            {
              label: 'Square something and watch the exponents',
              detail:
                '(2 · 3²)² = 2² · 3⁴ — each exponent doubled, and 18² = 324 = 4 · 81 confirms '
                + 'it. Doubling always lands on an even number, so every exponent of a square '
                + 'is even. Uniqueness is what turns that into a test rather than a hint: a '
                + 'number with an odd exponent cannot also have an all-even factorisation, '
                + 'because it has only the one.',
              socratic:
                'Square 2 · 3² and look at what happened to each exponent. What does that let '
                + 'you rule out about any number with an odd exponent in its factorisation?',
            },
            {
              label: 'Read the exponents against the test',
              detail:
                '7350 = 2 · 3 · 5² · 7² has exponents 1, 1, 2, 2. The 2 and the 3 appear an odd '
                + 'number of times, so 7350 is not a square. Nothing was square-rooted to '
                + 'establish that, and the size of 7350 never came into it.',
              socratic:
                'Read the exponents of 7350 = 2 · 3 · 5² · 7² against that test. Which of them '
                + 'fail it — and did you have to work out a square root to find out?',
            },
            {
              label: 'Split the number at its odd exponents',
              detail:
                'Take out one copy of each odd-exponent prime and what is left has all-even '
                + 'exponents: 7350 / (2 · 3) = 1225 = 5² · 7² = (5 · 7)² = 35². Nothing smaller '
                + 'than 6 would do, because any square divisor has to leave both the 2 and the 3 '
                + 'behind in even quantity and there is only one of each to begin with. So 6 is '
                + 'square-free and 1225 is the largest square dividing 7350.',
              socratic:
                'You know the 2 and the 3 are what spoils it. What is the smallest number you '
                + 'can divide 7350 by to leave a square behind?',
            },
            {
              label: 'Read off what the split is worth elsewhere',
              detail:
                '√7350 = √(35² · 6) = 35√6, and simplifying any root is this same split. It is '
                + 'also the whole of why √2 is not a ratio: a/b = √2 would give a² = 2b², where '
                + 'the exponent of 2 is even on the left and odd on the right, and one number '
                + 'cannot have two factorisations.',
              socratic:
                'You have written 7350 as 35² · 6. What does that let you write √7350 as?',
            },
          ],
          answer:
            '7350 is not a square — the 2 and the 3 have odd exponents. The largest square '
            + 'dividing it is 1225 = 35², leaving the square-free part 6.',
        },
      },
    ],
  },

  /**
   * Gcd and lcm — the last unwritten node of the arithmetic group.
   *
   * ── Why this one, and what writing it finishes ────────────────────────────
   *
   * It was the ONLY unwritten step on two journeys at once: "Add things that
   * are not the same size", which ends at `fraction-arithmetic`, and "Break a
   * hard fraction into easy ones", which ends at `partial-fractions-linear`.
   * Both had one unwritten step left and it was this, so this concept finishes
   * a learner-visible route twice rather than denting a long one. "Solve any
   * quadratic" and "Undo a power" each drop from two unwritten steps to one,
   * `roots-and-irrationals` being the other.
   *
   * It also leans entirely on material: its single prerequisite is
   * `prime-factorisation`, three concepts up this file, and every move here is
   * a question asked of a factorisation. That was the tie-break when those two
   * were written — see that concept's header — and it is now spent.
   *
   * ── THE OBSTACLE ontology.ts RECORDED, AND HOW IT IS ANSWERED ─────────────
   *
   * ontology.ts says, beside `quadratic-formula`, that this node was skipped
   * because "a gcd is a number with no expression to manipulate, and every task
   * must declare a symbol, so 'what is gcd(48, 180)' has no honest shape in
   * this schema at all". That is still true and it is still the constraint.
   *
   * The way round it is the one `prime-factorisation` found: compute WITH the
   * factorisation rather than asking for it. A gcd is not an expression, but
   * `p^a · q^b` at stated primes and exponents is — and that expression IS the
   * gcd once the exponents are the minima, which is the content of the first
   * knowledge point. Likewise `(a · b)/g` is the lcm once `g` is the gcd. So
   * each task hands over the factorisations and the minima, and asks the
   * arithmetic that turns them into the answer. The prompts say so. Finding the
   * factorisation is `prime-factorisation`'s job and finding the minima is what
   * the worked examples teach.
   *
   * What no task here asks is "which exponent is smaller". That needs a form
   * that can demand a relation between two integers, and forms.ts has none —
   * the same gap that stops a `transform_to_form` task asking for a product of
   * primes. Stated rather than hidden, like the compromise one concept up.
   *
   * ── No automaticity targets ───────────────────────────────────────────────
   *
   * Same judgement as `divisibility` and `prime-factorisation`: taking minima
   * over a list of primes is a procedure with a stopping rule, and the other
   * two points are arguments. A clock on "which of these exponents is smaller"
   * would measure reading speed.
   */
  {
    id: 'gcd-and-lcm',
    name: 'Greatest common divisor and least common multiple',
    subjectId: subject.id,
    scope: {
      id: 'gcd-and-lcm',
      label: 'Greatest common divisor and least common multiple',
      hint: 'gcd greatest common divisor lcm least common multiple',
      /*
       * Carried verbatim from the map node this was promoted out of, so the
       * concept trail recognises exactly what it recognised before and the
       * four-concept ceiling in tests/atlas.mjs is unaffected. Title-shaped:
       * the abbreviations are bounded on both sides because "lcm" appears
       * inside no ordinary word but does appear in identifiers.
       */
      match: /\b(greatest common (divisor|factor)|least common multiple|\bgcd\b|\blcm\b)/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'compute-both-from-the-factorisations',
        statement:
          'Compute the gcd and the lcm of two whole numbers by taking the smaller and the '
          + 'larger exponent of each prime, instead of listing factors or multiples until '
          + 'something matches.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'trade-one-for-the-other',
        statement:
          'Use gcd · lcm = the product of the pair to get either one from the other in a '
          + 'single division, and say why the argument holds for two numbers and fails for '
          + 'three.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'use-them-on-fractions',
        statement:
          'Add fractions over the lcm of their denominators and reduce the result by its gcd, '
          + 'so neither the size of the intermediate numbers nor the final cancellation is '
          + 'left to searching.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'the-exponents-decide-both',
        conceptId: 'gcd-and-lcm',
        statement:
          'Factor both numbers and there is nothing left to search for: the gcd takes the '
          + 'SMALLER exponent of each prime and the lcm takes the LARGER. A prime missing from '
          + 'one of the two counts as exponent zero, which is exactly why it is absent from the '
          + 'gcd and present in the lcm.',
        position: 1,
        workedExample: {
          problem: 'Find the gcd and the lcm of 360 and 84.',
          subgoals: [
            {
              label: 'Factor both over the same list of primes',
              detail:
                '360 = 2³ · 3² · 5 and 84 = 2² · 3 · 7. Between them the primes are 2, 3, 5 and '
                + '7, and writing the missing ones in makes the two comparable: 360 is '
                + '2³ · 3² · 5¹ · 7⁰ and 84 is 2² · 3¹ · 5⁰ · 7¹. Both numbers are now a choice '
                + 'of exponent over the same four primes, which is what lets the rest be read '
                + 'off a column at a time.',
              socratic:
                '360 has no 7 in it and 84 has no 5. What exponent do you write for a prime a '
                + 'number does not contain, so that both numbers are lists over the same four '
                + 'primes?',
            },
            {
              label: 'Take the smaller exponent of each prime for the gcd',
              detail:
                'min(3, 2) = 2 for the 2, min(2, 1) = 1 for the 3, min(1, 0) = 0 for the 5 and '
                + 'min(0, 1) = 0 for the 7. So the gcd is 2² · 3 = 12. The smaller exponent is '
                + 'forced rather than chosen: a number dividing both cannot ask for more 2s than '
                + 'the one with fewer of them has, and it may take every one of those.',
              socratic:
                '360 has three 2s and 84 has two. How many 2s can a number that divides BOTH of '
                + 'them contain, and which of the two numbers is what caps it?',
            },
            {
              label: 'Take the larger exponent of each prime for the lcm',
              detail:
                'max(3, 2) = 3, max(2, 1) = 2, max(1, 0) = 1 and max(0, 1) = 1, so the lcm is '
                + '2³ · 3² · 5 · 7 = 8 · 9 · 35 = 2520. Forced the other way: a multiple of 360 '
                + 'contains everything 360 contains, a multiple of 84 contains everything 84 '
                + 'contains, and the least number doing both takes no prime beyond what one of '
                + 'them demanded.',
              socratic:
                'A multiple of 360 has to contain its three 2s, and a multiple of 84 its two. '
                + 'How many 2s does the smallest number that is a multiple of both contain?',
            },
            {
              label: 'Check the pair against the pair, not against your own arithmetic',
              detail:
                '12 · 2520 = 30240, and 360 · 84 = 30240. The two agree, which is the identity '
                + 'in the next point used here as a check — and it is the check worth doing, '
                + 'because the error this method actually produces is a min read as a max, and '
                + 'that moves both answers at once in opposite directions.',
              socratic:
                'You have a gcd of 12 and an lcm of 2520 from the same two numbers. What single '
                + 'multiplication would disagree with you if you had read one of the minima as a '
                + 'maximum?',
            },
          ],
          answer: 'gcd(360, 84) = 12 and lcm(360, 84) = 2520',
        },
      },
      {
        id: 'the-product-is-the-pair',
        conceptId: 'gcd-and-lcm',
        statement:
          'gcd(a, b) · lcm(a, b) = a · b, and the reason is one line about exponents: of any two '
          + 'exponents, the smaller and the larger ARE the two, so their sum is the sum you '
          + 'started with. So either of the pair hands you the other for the price of one '
          + 'division, and the lcm never has to be built from scratch.',
        position: 2,
        workedExample: {
          problem: 'Find the lcm of 24 and 36, and say why finding the gcd was enough.',
          subgoals: [
            {
              label: 'Read the gcd off the factorisations',
              detail:
                '24 = 2³ · 3 and 36 = 2² · 3². The smaller exponents are 2 for the 2 and 1 for '
                + 'the 3, so the gcd is 2² · 3 = 12.',
              socratic:
                '24 = 2³ · 3 and 36 = 2² · 3². For a number that has to divide both, which of '
                + 'each pair of exponents are you forced to take?',
            },
            {
              label: 'Show that the smaller plus the larger is the sum of the two',
              detail:
                'For the 2: min(3, 2) + max(3, 2) = 2 + 3, and 3 + 2 is the same sum. For the 3: '
                + 'min(1, 2) + max(1, 2) = 1 + 2, and 1 + 2 is the same sum. Nothing is special '
                + 'about these numbers — naming two exponents as "the smaller" and "the larger" '
                + 'renames them without replacing them. Multiply over every prime and the '
                + 'exponents of gcd · lcm are the exponents of a · b, so the two numbers are '
                + 'equal.',
              socratic:
                'Take any two exponents and write down the smaller one and then the larger one. '
                + 'What do you notice about the pair you have written down compared with the '
                + 'pair you started with?',
            },
            {
              label: 'Divide rather than factor a second time',
              detail:
                '24 · 36 = 864, and 864 / 12 = 72, so the lcm is 72 — reached without taking a '
                + 'single maximum. Reading it off the exponents gives 2³ · 3² = 72 as well, '
                + 'which is the confirmation and not the method.',
              socratic:
                'You know 24 · 36 = 864 and that gcd(24, 36) = 12. What one piece of arithmetic '
                + 'gets you the lcm from those two facts?',
            },
            {
              label: 'Find where the identity stops — it is a fact about two numbers',
              detail:
                'It fails for three. gcd(2, 2, 2) = 2 and lcm(2, 2, 2) = 2, so the product is 4 '
                + 'while 2 · 2 · 2 = 8. The min-plus-max argument is what breaks: with three '
                + 'exponents the smallest and the largest leave the middle one unaccounted for, '
                + 'so nothing says the sums agree. A three-number lcm has to be built from the '
                + 'exponents.',
              socratic:
                'Try the identity on the three numbers 2, 2 and 2. Which exponent does the '
                + 'min-plus-max argument fail to account for?',
            },
          ],
          answer: 'lcm(24, 36) = 72, from 24 · 36 = 864 divided by the gcd 12',
        },
      },
      {
        id: 'a-common-denominator-is-an-lcm',
        conceptId: 'gcd-and-lcm',
        statement:
          'The two halves of fraction arithmetic are these two numbers wearing different hats. A '
          + 'common denominator is a common multiple, and taking the LEAST one is what keeps the '
          + 'numbers small; reducing the answer divides top and bottom by their gcd, and taking '
          + 'the GREATEST one is what finishes the job in a single division instead of a search.',
        position: 3,
        workedExample: {
          problem: 'Add 1/20 + 11/30, and leave the answer in lowest terms.',
          subgoals: [
            {
              label: 'Use the lcm of the denominators, not their product',
              detail:
                '20 = 2² · 5 and 30 = 2 · 3 · 5, so the lcm is 2² · 3 · 5 = 60. The product '
                + '20 · 30 = 600 is also a common denominator and would give the right answer, '
                + 'but it is ten times larger than it needs to be — and the factor it is too '
                + 'large by is exactly the gcd, which is 10. That is the identity from the '
                + 'previous point showing up as the reason the product is ever the wrong choice.',
              socratic:
                '20 · 30 = 600 is certainly a denominator both twentieths and thirtieths fit '
                + 'into. What is the smallest one, and what number is 600 too large by?',
            },
            {
              label: 'Rewrite each fraction over 60',
              detail:
                '60 / 20 = 3, so each twentieth is three sixtieths and 1/20 = 3/60. '
                + '60 / 30 = 2, so each thirtieth is two sixtieths and 11/30 = 22/60. Each '
                + 'numerator was multiplied by the same factor as its own denominator, so '
                + 'neither fraction changed value — only the unit it is counted in.',
              socratic:
                'You are cutting twentieths up into sixtieths. How many sixtieths is one '
                + 'twentieth, and which division tells you?',
            },
            {
              label: 'Add the counts, now that the parts are the same size',
              detail:
                '3 sixtieths and 22 sixtieths is 25 sixtieths, so the sum is 25/60. The '
                + 'denominator does not add; only the counts do, which is the whole of what a '
                + 'common denominator was for.',
              socratic:
                'You have 3 sixtieths and 22 sixtieths. What happens to the 60 when you put the '
                + 'two together, and why?',
            },
            {
              label: 'Reduce by the gcd, which does it in one division',
              detail:
                '25 = 5² and 60 = 2² · 3 · 5, so the only prime they share is 5 — and 60 has '
                + 'just the one of it, which is the smaller exponent and therefore the one the '
                + 'gcd takes: gcd(25, 60) = 5, and 25/60 = 5/12. Dividing by the greatest '
                + 'common divisor is what makes "lowest terms" a single step — divide by any '
                + 'smaller common factor and there is still something left to cancel, which is '
                + 'how a reduction turns into a hunt.',
              socratic:
                '25/60 is correct but not finished. What is the largest number dividing both 25 '
                + 'and 60, and what are you left holding if you divide by something smaller?',
            },
          ],
          answer: '1/20 + 11/30 = 5/12',
        },
      },
    ],
  },

  /**
   * The Euclidean algorithm and Bézout — the gcd without the factorisation.
   *
   * ── WHY THIS CONCEPT, OUT OF FIFTEEN THAT WERE READY ──────────────────────
   *
   * All ten shipped journeys have read zero unwritten steps on route since the
   * fourteenth promotion, so route demand ranked nothing and the selection ran
   * the way ontology-functions.ts's header describes: rulability first, then
   * whether the stranded edges fit in one ontology, then dependents. FIFTEEN map
   * nodes were ready — every `needs` already teachable — where the thirty-ninth
   * promotion found fourteen, and the change is not an arrival. One node
   * (`division-algorithm`) left the ready set by being written, two became ready
   * from that edit (`euclidean-algorithm`, this one, and nothing else), and the
   * five `linear-algebra` additions plus the floor change moved six nodes out of
   * floor-blocked and into plain ready.
   *
   * NONE OF THE FIFTEEN IS FLOOR-BLOCKED, which is the first time that has been
   * true since the twenty-third promotion. The floor now counts an area's
   * DEPARTURES as covered territory (`MapArea.departed`, atlas.ts), so
   * `algebra-foundations` is clear on ten departures against six nodes and
   * `linear-algebra` on nine against eleven. The threshold is still five and the
   * change was the escape hatch that line's own comment pre-authorised. So
   * headroom is no longer a reason any promotion is blocked, and the tally this
   * header has carried for five runs — "six of the N are floor-blocked" — is
   * retired rather than updated.
   *
   * SEVEN OF THE FIFTEEN ARE UNDER REFUSALS THAT STILL BIND. Four are named in
   * ontology-quantifiers.ts and restated in ontology-proof.ts and
   * ontology-sets.ts: `graphs-of-functions` is a judgement about a drawing,
   * `constructions` is a procedure with a straightedge, `non-euclidean-geometry`
   * is a choice of axioms, and `supremum-and-completeness` is a claim about a set
   * whose bound is not attained. Two more come from the thirtieth promotion and
   * are easy to miss because the sets header folded them into its floor-blocked
   * tally instead of its refusal tally: `linear-inequalities` names a MOVE rather
   * than a shape, and `complex-numbers` has no case in `exactValue`. The seventh
   * is the thirty-ninth promotion's own: `relations` is a SET OF PAIRS, so
   * reflexive, symmetric and transitive are judgements the engine cannot grade.
   *
   * THE SECOND FACTOR DECIDED IT, AND BY THE WIDEST MARGIN IN THE FILE'S
   * HISTORY. Of the eight unrefused candidates, four strand their edges across
   * two or three subjects and four across one. This node is the only one whose
   * needs are BOTH authored in the receiving subject, so it costs zero `links`
   * entries and no new subject — the cheapest shape atlas-foundations.ts
   * describes, and the first time it has been available since the eleventh
   * promotion.
   *
   *   `counting-principles` and `sample-spaces` were the thirty-ninth
   *   promotion's named runners-up and have not improved: each names `sets`
   *   alongside a concept in a second subject, and `sets-and-membership` has
   *   written "it does not claim COUNTING as a subject" into its own file, so
   *   neither can take the cheap filing. Either costs a new subject plus two
   *   `links` entries against this node's zero and zero.
   *
   *   `least-squares` is the one candidate that beats this on the third factor —
   *   two dependents to one — and ties on the second, both its needs being
   *   `vectors-and-independence` concepts. It loses on the second anyway at a
   *   finer grain: a `links` entry is not the only cost of a split, and
   *   `least-squares` has none, so the two are separated by the third factor
   *   pointing the other way and by the fact that this node's two prerequisites
   *   are the two concepts directly below it in one file. Nothing is reached
   *   across a file boundary at all, which is what makes the material able to
   *   quote both prerequisites' worked examples by their own numbers — see the
   *   division of labour below. `dual-spaces` ties on the second factor and has
   *   zero dependents.
   *
   * RULABILITY REJECTED NOBODY AMONG THE EIGHT, which is the usual outcome and
   * is worth stating so the next run does not read the eight as a shortlist of
   * one. What it does confirm is this node: every object in the concept is a
   * whole number. Each remainder is one, the gcd is one, each Bézout coefficient
   * is one, and the test for whether ax + by = c can be met is a remainder.
   *
   * THE RECORD HAD ALREADY NAMED THIS NODE, TWICE, AND THAT IS NOT WHY IT WAS
   * TAKEN. This subject's `covers` ends "what is left of whole-number arithmetic
   * is what rests on the gcd rather than on the primes: the Euclidean algorithm
   * and the congruences", `atlas-structures.ts`'s number-theory area says "what
   * remains mapped begins one step up, at computing a gcd by repeated
   * remainder", and the paragraph above `real-number-line` in this file calls it
   * "the next whole-number concept worth authoring" and then, a promotion later,
   * "still the next whole-number concept". Three files agreeing is pleasant and
   * is not an argument — a prediction made by the same authoring pass that would
   * fulfil it proves nothing. It is recorded because the agreement is evidence
   * the three-factor rule is stable across runs, which a single run cannot show.
   *
   * ── WHY THIS SUBJECT, AND THE ONE RULE THAT HAD TO BE CHECKED ─────────────
   *
   * `arithmetic-foundations`, for the reason the thirty-ninth promotion's header
   * sets out at length: a subject may not be handed a concept its own file has
   * declined, and no subject has declined this one. The sentence quoted above
   * does the opposite — it claims the territory as this subject's own unwritten
   * remainder — and both prerequisites are concepts of this file.
   *
   * No sixteenth subject, and this is the second filing in a row into an
   * existing one after five consecutive foundings. The pattern the five shared
   * was that the cheap filing was unavailable; it is available twice running
   * now, so that run of foundings was a property of where the map had been
   * written out to rather than a drift in the rule.
   *
   * THE COVERS SENTENCE ABOUT NOTHING SYMBOLIC NEEDED NO NEW ARGUMENT, having
   * been settled one promotion ago. "Every letter in this subject has a stated
   * value and is substituted, never solved for" — and the x and y of a Bézout
   * identity are COMPUTED by back-substitution, not solved for. The one place
   * that could look otherwise is the third knowledge point, where ax + by = c is
   * written down and asked about; what is decided there is whether an integer
   * solution EXISTS, by a divisibility test, and the solution when it does is
   * produced by scaling a combination already in hand. No equation is ever
   * rearranged to isolate an unknown.
   *
   * ── THE DIVISION OF LABOUR, AND TWO DEBTS THIS PAYS ──────────────────────
   *
   * `gcd-and-lcm`, directly above in this file, finds the gcd by factoring both
   * numbers and taking the smaller exponent of each prime. Its worked example is
   * gcd(360, 84) = 12. THIS CONCEPT'S FIRST WORKED EXAMPLE IS THE SAME PAIR AND
   * THE SAME ANSWER BY A ROUTE THAT NEVER FACTORS ANYTHING, which is the whole
   * content of the first point: three divisions against two factorisations, and
   * the two routes agree because they are computing the same number. That
   * agreement is the cross-check, and it is the honest way to introduce an
   * algorithm whose advantage only shows up at sizes a worked example cannot
   * reach — so the advantage is named at a pair where the factorisation is
   * easy, rather than demonstrated on a pair chosen to make factoring look hard.
   *
   * `division-algorithm`, five concepts up, supplies the step and the reason the
   * algorithm terminates. Its first worked example divides 2026 by 7 and gets
   * q = 289, r = 3. THE THIRD POINT HERE STARTS FROM EXACTLY THAT LINE and
   * continues: 7 = 3·2 + 1, then 3 = 1·3 + 0, so gcd(2026, 7) = 1. The division
   * the prerequisite performed is the first step of the algorithm, and a learner
   * arriving here has already done it. Two debts in one: the window 0 ≤ r < b is
   * what makes the remainders strictly decreasing and non-negative, which is why
   * the process stops at all, and that is stated in the first point's third
   * subgoal rather than assumed.
   *
   * ── `evaluate` ONLY, AND WHAT THAT COSTS HERE ────────────────────────────
   *
   * Nine tasks, three per point, all `evaluate`, all settled by exact integer
   * arithmetic with no worker. No `justify` anywhere, zero of that kind existing
   * in the build, so an objective naming it would promise an observation nothing
   * can make.
   *
   * No `transform_to_form`. The demand a reader expects is "write 12 as a
   * combination of 360 and 84", and no `NamedForm` in forms.ts can see it: the
   * shipped forms are claims about an algebraic shape, and a Bézout identity is a
   * claim about a PAIR of integer coefficients. That is the same wall
   * `division-algorithm` hit on (q, r), `scientific-notation` on (a, n) and
   * ontology-matrices.ts on every matrix. What replaces it is the honest
   * decomposition: the coefficients are found in the worked example, and each
   * task evaluates the combination they produce. A learner who gets 12 from
   * `a*x + b*y` has confirmed a pair without having been able to be asked for one.
   *
   * No `counterexample`, this build shipping no checker that tests a produced
   * object against a claim. The gap costs less here than it did one concept up,
   * because the refutation this concept most wants is itself a number: the
   * second task of the second point evaluates a combination with ONE SIGN WRONG
   * and the answer is 2172, which is not 12 and is not close to it.
   *
   * No `automaticityTarget` on any of the three points. The error each point
   * exists to stop is a stopping error — reading the last remainder instead of
   * the last NON-ZERO one, dropping a sign while back-substituting, concluding
   * "no solution" without doing the division that decides it — and a clock
   * rewards the fast version of exactly those. `division-algorithm` and
   * `gcd-and-lcm` omit theirs on the same argument.
   */
  {
    id: 'euclidean-algorithm',
    name: 'The Euclidean algorithm and Bézout',
    subjectId: subject.id,
    scope: {
      id: 'euclidean-algorithm',
      label: 'The Euclidean algorithm and Bézout',
      hint: 'euclidean algorithm bezout identity extended gcd coprime',
      /*
       * Carried verbatim off the map node, as every promotion since the fourth
       * has, so the recognition figure in tests/atlas.mjs and the
       * written-concept count cannot move in one edit and leave no way to say
       * which half did it.
       *
       * TWO BRANCHES, SO TWO ROWS IN THE TITLES TABLE, which is the lesson
       * `basis-and-dimension` left there and `arithmetic-sequences` applied: a
       * single row testing a two-branch alternation exercises one branch and
       * says nothing about the other. "Euclidean algorithm" had a row already;
       * "Bézout's identity" is added with this material.
       *
       * ONE OVER-REACH, RECORDED RATHER THAN NARROWED. "Bezout domain" is a
       * real title about a ring in which every finitely generated ideal is
       * principal, and `b(é|e)zout` claims it. That is an abstract-algebra
       * object and this is an arithmetic concept, so the claim is wrong — but
       * narrowing the pattern in the same edit that adds the material is the
       * thing the verbatim rule exists to prevent, and the article is one an
       * arithmetic learner will never be served because nothing in this
       * subject's `hint` reaches it. Narrow it in its own change, with its own
       * row in the over-broad table.
       */
      match: /\b(euclidean algorithm|b(é|e)zout)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'run-the-algorithm-down-to-the-last-nonzero-remainder',
        statement:
          'Compute a gcd by repeated division — replacing the pair with the divisor and the '
          + 'remainder at each step and reading the answer off the last non-zero remainder — '
          + 'without factorising either number.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'unwind-the-divisions-into-an-integer-combination',
        statement:
          'Write the gcd as ax + by by rearranging each division to isolate its remainder and '
          + 'substituting upward, and confirm the two coefficients by multiplying the '
          + 'combination out.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'decide-solvability-by-the-gcd-and-scale-the-combination',
        statement:
          'Decide whether ax + by = c can be met in whole numbers by testing whether the gcd '
          + 'divides c, and when it does, produce a solution by scaling the combination already '
          + 'found.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'swapping-in-the-remainder-keeps-every-common-divisor',
        conceptId: 'euclidean-algorithm',
        statement:
          'Divide a by b and keep the remainder: a = bq + r. Then the pair (a, b) and the pair '
          + '(b, r) have exactly the SAME common divisors — not merely the same largest one — '
          + 'because anything dividing b and r divides bq + r = a, and anything dividing a and b '
          + 'divides a − bq = r. So replacing the bigger number by the remainder loses nothing, '
          + 'and it can be done again. The remainders are non-negative and each is smaller than '
          + 'the one before, so they run out; the last non-zero one is the gcd, because the step '
          + 'that ends the process divides exactly and a number\'s gcd with 0 is itself.',
        position: 1,
        workedExample: {
          problem:
            'Find gcd(360, 84) by repeated remainder, and check the answer against the one '
            + '`gcd-and-lcm` got from the factorisations.',
          subgoals: [
            {
              label: 'Do one division and write down the pair it hands you',
              detail:
                '84·4 = 336 and 360 − 336 = 24, so 360 = 84·4 + 24. The algorithm now forgets '
                + 'the 360 entirely and asks the same question of 84 and 24. Nothing has been '
                + 'approximated and nothing has been searched for: one division turned a '
                + 'question about a pair into the same question about a smaller pair.',
              socratic:
                'You have divided 360 by 84 and the remainder is 24. Which two numbers do you '
                + 'now ask the question of, and which of the three numbers in front of you drops '
                + 'out?',
            },
            {
              label: 'Check that the swap kept every common divisor, in both directions',
              detail:
                'Take any d dividing both 84 and 24. Then d divides 84·4 + 24 = 360, so d '
                + 'divides 360 too. Now take any d dividing both 360 and 84. Then d divides '
                + '360 − 84·4 = 24. So the two pairs have the SAME set of common divisors, and '
                + 'the greatest of one set is therefore the greatest of the other. Checking the '
                + 'sets rather than the maxima is what makes this a step that can be repeated: '
                + 'an argument about "the largest" alone would have to be re-made each time.',
              socratic:
                'Suppose some number divides both 84 and 24. Using 360 = 84·4 + 24, what else '
                + 'does it have to divide — and does the argument still work if you start from '
                + 'the 360 and the 84 instead?',
            },
            {
              label: 'Repeat until a division comes out exact, which it has to',
              detail:
                '84 = 24·3 + 12, so the pair becomes (24, 12). Then 24 = 12·2 + 0. The '
                + 'remainders were 24, then 12, then 0: each one is a remainder on division by '
                + 'the one before it, so `division-algorithm`\'s window 0 ≤ r < b makes it '
                + 'non-negative and strictly smaller. A strictly decreasing run of whole numbers '
                + 'that can never go below 0 cannot continue, so a zero remainder is not luck — '
                + 'it is the only way this can end.',
              socratic:
                'Each remainder is smaller than the one before and none of them is negative. '
                + 'What does that tell you about how many steps there can be, before you do any '
                + 'of them?',
            },
            {
              label: 'Read off the last NON-ZERO remainder, which is the step most often got wrong',
              detail:
                'The last non-zero remainder is 12, so gcd(360, 84) = 12. Not 0, which is the '
                + 'remainder the process actually finished on. The reason 12 is the answer is the '
                + 'swap applied one last time: 24 = 12·2 + 0 means the pair (24, 12) has the same '
                + 'common divisors as the pair (12, 0), and every number divides 0, so the common '
                + 'divisors of (12, 0) are just the divisors of 12 and the greatest is 12 itself.',
              socratic:
                'Your last two remainders were 12 and 0. Which of them is the gcd, and what goes '
                + 'wrong with the other one if you try to call it the answer?',
            },
            {
              label: 'Check it against the other route, which computes the same number differently',
              detail:
                '`gcd-and-lcm`, directly above this concept, factors both: 360 = 2³ · 3² · 5 and '
                + '84 = 2² · 3 · 7, takes the smaller exponent of each prime, and gets '
                + '2² · 3 = 12. Same answer, and no step is shared — three divisions here, two '
                + 'factorisations there. The agreement is the check. What it does not show is the '
                + 'advantage, because these two numbers are easy to factor: the algorithm\'s point '
                + 'is that three divisions is all it ever takes to get this far, whatever the '
                + 'numbers are, while factoring gets harder as they grow.',
              socratic:
                'The factorisation route and this one both answer 12. Which steps do the two '
                + 'methods have in common — and if the two numbers had forty digits each, which '
                + 'of the two could you still finish?',
            },
          ],
          answer:
            '360 = 84·4 + 24, then 84 = 24·3 + 12, then 24 = 12·2 + 0. The last non-zero '
            + 'remainder is 12, so gcd(360, 84) = 12 — the same answer `gcd-and-lcm` reaches by '
            + 'taking the smaller exponent of each prime in 2³ · 3² · 5 and 2² · 3 · 7, reached '
            + 'here without factorising either number.',
        },
      },
      {
        id: 'the-same-divisions-read-backwards-give-the-gcd-as-a-combination',
        conceptId: 'euclidean-algorithm',
        statement:
          'Nothing more has to be computed to write the gcd as ax + by. Each division already '
          + 'says what its remainder IS — r = a − bq — so starting at the line that produced the '
          + 'gcd and substituting the line above it, then the one above that, eliminates the '
          + 'intermediate remainders one at a time and leaves the gcd as a whole-number multiple '
          + 'of a plus a whole-number multiple of b. The coefficients are not unique, and '
          + 'whenever the gcd is smaller than both numbers one of them must be negative.',
        position: 2,
        workedExample: {
          problem:
            'Using the three divisions from the point above, write gcd(360, 84) = 12 in the form '
            + '360x + 84y with x and y whole numbers, and check it.',
          subgoals: [
            {
              label: 'Rearrange each division so its remainder is alone on the left',
              detail:
                'From 360 = 84·4 + 24 comes 24 = 360 − 84·4. From 84 = 24·3 + 12 comes '
                + '12 = 84 − 24·3. The third line, 24 = 12·2 + 0, carries no remainder to '
                + 'rearrange and is not used — its only job was to say the process had finished. '
                + 'Two lines for three divisions, and it is always one fewer than the number of '
                + 'divisions.',
              socratic:
                'You did three divisions. Rearranged to put each remainder on the left, how many '
                + 'usable lines is that — and which division gives you nothing to work with?',
            },
            {
              label: 'Start at the line that produced the gcd, and see what is wrong with it',
              detail:
                '12 = 84 − 24·3 is already the gcd written as a combination — but of 84 and 24, '
                + 'and 24 is not one of the two numbers the question is about. It is an '
                + 'intermediate remainder, so it has to go. That is the whole of the method: one '
                + 'unwanted number is present, and the line above says what it is.',
              socratic:
                '12 = 84 − 24·3 expresses the gcd using 84 and 24. The question asked for 360 '
                + 'and 84 — so which number has to be got rid of, and where have you already '
                + 'written down what it equals?',
            },
            {
              label: 'Substitute the line above to eliminate the intermediate remainder',
              detail:
                'Put 24 = 360 − 84·4 into 12 = 84 − 24·3: '
                + '12 = 84 − (360 − 84·4)·3 = 84 − 3·360 + 12·84. Now collect the 360s and the '
                + '84s and stop: 12 = (−3)·360 + 13·84. The 84s collected as 1 + 12 = 13. '
                + 'Resisting the urge to multiply 3·360 out is the discipline here — the answer '
                + 'wanted is the pair of coefficients, so the two original numbers have to stay '
                + 'standing.',
              socratic:
                'Replace the 24 in 12 = 84 − 24·3 by what the line above says it is. After '
                + 'expanding, how many 84s are there altogether, and how many 360s?',
            },
            {
              label: 'Check by multiplying out, and notice that the signs are forced',
              detail:
                '13·84 = 1092 and 3·360 = 1080, and 1092 − 1080 = 12. The check is worth doing '
                + 'because the commonest error is a dropped minus sign, and that error does not '
                + 'produce a near miss: 3·360 + 13·84 = 2172. The signs are not an accident '
                + 'either. 12 is smaller than both 360 and 84, so two non-negative coefficients '
                + 'could not reach it — any whole multiple of 360 or of 84 that is not zero is '
                + 'already at least 84. One coefficient has to be negative whenever the gcd is '
                + 'smaller than both numbers, which is every case except one of them dividing '
                + 'the other.',
              socratic:
                'What does (−3)·360 + 13·84 come to? And then: if both coefficients had to be '
                + 'zero or more, what is the smallest total they could produce other than zero, '
                + 'given that the smaller of the two numbers is 84?',
            },
            {
              label: 'Find a second pair, which shows the coefficients were never "the" answer',
              detail:
                'Add 84/12 = 7 to x and subtract 360/12 = 30 from y: x = −3 + 7 = 4 and '
                + 'y = 13 − 30 = −17. Then 4·360 − 17·84 = 1440 − 1428 = 12, the same gcd. What '
                + 'was added and subtracted is the same quantity — 7·360 = 2520 and 30·84 = 2520 '
                + '— so the total did not move. There are infinitely many pairs, got by repeating '
                + 'the swap, which is why a task here asks for the VALUE of a combination rather '
                + 'than for the coefficients.',
              socratic:
                'How much does adding 7 to the x add to the total, and how much does taking 30 '
                + 'away from the y take off it?',
            },
          ],
          answer:
            '12 = (−3)·360 + 13·84, from 12 = 84 − 24·3 with 24 = 360 − 84·4 substituted in; the '
            + 'check is 1092 − 1080 = 12. The pair is not unique — 12 = 4·360 + (−17)·84 as '
            + 'well, since 7·360 and 30·84 are both 2520 — and one coefficient has to be '
            + 'negative, because 12 is smaller than both numbers.',
        },
      },
      {
        id: 'the-combination-decides-which-equations-have-whole-number-solutions',
        conceptId: 'euclidean-algorithm',
        statement:
          'The combination turns "greatest" from a comparison into a divisibility fact. Since '
          + 'g = ax + by, anything dividing both a and b divides g — so the gcd is not merely '
          + 'the biggest common divisor, it is the one every common divisor goes into. Read the '
          + 'other way: g divides a and b, so every value ax + by can take is a multiple of g, '
          + 'and g itself is reachable, so scaling the combination reaches every multiple of g '
          + 'and nothing else. Therefore ax + by = c has a whole-number solution exactly when g '
          + 'divides c. Coprime numbers, where g = 1, are the case in which every integer is '
          + 'reachable.',
        position: 3,
        workedExample: {
          problem:
            'Continue the division `division-algorithm` already performed to show that 2026 and '
            + '7 are coprime, and write 1 as a combination of them. Then decide which of '
            + '360x + 84y = 30 and 360x + 84y = 60 can be solved in whole numbers, and solve the '
            + 'one that can.',
          subgoals: [
            {
              label: 'Pick up the algorithm from a division already done',
              detail:
                '`division-algorithm`\'s first worked example divides 2026 by 7 and gets '
                + '2026 = 7·289 + 3. That is step one of this algorithm, so the pair is already '
                + '(7, 3). Continue: 7 = 3·2 + 1, so the pair is (3, 1); then 3 = 1·3 + 0 and it '
                + 'stops. The last non-zero remainder is 1, so gcd(2026, 7) = 1 and the two are '
                + 'coprime. Two further divisions, and nothing was factorised — which matters '
                + 'here, since 2026 = 2 · 1013 and 1013 is prime, so the factorisation route '
                + 'needs you to know that about a four-digit number first.',
              socratic:
                'You already know 2026 = 7·289 + 3 from the concept below. What is the next pair '
                + 'the algorithm asks about, and how many more divisions does it take to finish?',
            },
            {
              label: 'Unwind the two new lines into a combination',
              detail:
                'Rearranged: 1 = 7 − 3·2, and 3 = 2026 − 7·289. Substituting, '
                + '1 = 7 − (2026 − 7·289)·2 = 7 − 2·2026 + 578·7 = 579·7 − 2·2026. The check is '
                + '579·7 = 4053 and 2·2026 = 4052, and 4053 − 4052 = 1. So '
                + '1 = (−2)·2026 + 579·7 — one coefficient negative again, for the same reason as '
                + 'in the point above.',
              socratic:
                'Rearrange 7 = 3·2 + 1 to put the 1 on the left, then replace the 3 by what '
                + '2026 = 7·289 + 3 says it is. How many 7s do you end up with?',
            },
            {
              label: 'Turn the combination into a statement about every common divisor',
              detail:
                'Suppose d divides both 2026 and 7. Then d divides (−2)·2026 + 579·7, which is 1 '
                + '— so d is 1 or −1, and those are the only common divisors. The argument used '
                + 'nothing about these two numbers: any d dividing a and b divides ax + by = g, '
                + 'so EVERY common divisor divides the gcd. That is a stronger statement than '
                + '"the gcd is the largest common divisor", and it is the statement the rest of '
                + 'number theory uses.',
              socratic:
                'Some number d divides both 2026 and 7. What does that force d to divide in '
                + '(−2)·2026 + 579·7 — and what does that leave d able to be?',
            },
            {
              label: 'Settle the unsolvable equation with one division',
              detail:
                'Back to 360 and 84, where the gcd is 12 and 12 = (−3)·360 + 13·84. Every value '
                + '360x + 84y can take is a multiple of 12, because 12 divides both 360 and 84 '
                + 'and therefore divides any whole-number combination of them. So ask whether 30 '
                + 'is a multiple of 12: 30 = 12·2 + 6, and the remainder is 6, not 0. It is not. '
                + 'So 360x + 84y = 30 has no whole-number solution, and the reason is one '
                + 'division rather than a search that fails to find anything.',
              socratic:
                'Every value of 360x + 84y is a multiple of 12. What single division decides '
                + 'whether 30 is one, and what is the answer?',
            },
            {
              label: 'Solve the solvable one by scaling, not by starting again',
              detail:
                '60 = 12·5, so 60 IS a multiple of 12 and a solution exists. Multiply the whole '
                + 'combination by 5: 60 = (−15)·360 + 65·84. The check is −5400 + 5460 = 60. '
                + 'Nothing was re-derived — the coefficients from the previous point were '
                + 'multiplied by 5 — which is the practical payoff of having the combination at '
                + 'all. The version of this that uses congruence notation is '
                + '`linear-congruences`, now authored as the second concept of '
                + '`congruences-and-residues`, and that is the same test in a different '
                + 'language: its third point solves 84x ≡ 36 (mod 360) by scaling this very '
                + 'identity by 3 instead of by 5.',
              socratic:
                '60 is 5 twelves. You already have 12 = (−3)·360 + 13·84. What do you do to that '
                + 'identity to get 60 on the left, and what are the two coefficients then?',
            },
          ],
          answer:
            'gcd(2026, 7) = 1 from 2026 = 7·289 + 3, 7 = 3·2 + 1, 3 = 1·3 + 0, and '
            + '1 = (−2)·2026 + 579·7 with 4053 − 4052 = 1 as the check — so the only common '
            + 'divisors of 2026 and 7 are ±1. For 360 and 84 the gcd is 12, so 360x + 84y = 30 '
            + 'has NO whole-number solution, 30 leaving remainder 6 on division by 12, while '
            + '360x + 84y = 60 does: scaling 12 = (−3)·360 + 13·84 by 5 gives '
            + '60 = (−15)·360 + 65·84, and −5400 + 5460 = 60.',
        },
      },
    ],
  },

  /**
   * Roots and irrational numbers — the step off the rationals.
   *
   * ── Why this one, and what writing it finishes ────────────────────────────
   *
   * `gcd-and-lcm`'s header, two concepts up, named this as the only unwritten
   * step left on "Solve any quadratic" and on "Undo a power" once it was
   * written. That is what this closes: both journeys had exactly one gap, it
   * was this node in both, and promoting it finishes two learner-visible
   * routes rather than denting a long one. It is the same tie-break that
   * chose the last two and it is now spent — every remaining journey with a
   * gap has at least nineteen.
   *
   * It also leans entirely on material. Its two prerequisites are
   * `prime-factorisation` and `fraction-arithmetic`, both authored in this
   * file, and that is not a coincidence of ordering: every move here is a
   * question asked of a factorisation, and the one case where a root comes
   * out rational without being a whole number is a question asked of a
   * fraction. Both edges are restated below rather than left on the map.
   *
   * ── WHAT prime-factorisation ALREADY SAID, AND WHY THIS IS NOT A REPEAT ───
   *
   * The fourth subgoal of `a-square-has-even-exponents` ends by observing that
   * the odd-exponent split "is also the whole of why √2 is not a ratio", and gives
   * the a² = 2b² parity argument in two lines. That was a preview offered as
   * the pay-off of a technique; it is the content here, and the division is
   * deliberate rather than duplication:
   *
   *  - There, the question was "what is the largest square dividing 7350" and
   *    the irrationality remark was what the answer turned out to be good for.
   *  - Here, the question is "which roots are rational at all", and the parity
   *    argument is the thing being established. The third knowledge point
   *    therefore states it as a proof and then uses it as a TEST — the part
   *    the preview does not reach — because the useful form of the argument is
   *    not "√2 is irrational" but "√N is rational exactly when every exponent
   *    of N is even", which decides any case put in front of it.
   *
   * The worked examples share no numbers with that concept's, so neither reads
   * as a recall of the other.
   *
   * ── THE FORM THAT DID NOT EXIST, AND NOW DOES ─────────────────────────────
   *
   * This section used to record a wall. The natural task for the middle
   * knowledge point is "simplify √1008", and it could not be asked:
   * `radical_free` demands the radical GO and 12√7 still has one, and nothing
   * in forms.ts made a claim about a SUBTERM's factorisation rather than about
   * the top-level shape of an answer. This was the third time the subject met
   * that wall — a product of primes (`prime-factorisation`), a relation between
   * two integers (`gcd-and-lcm`), a condition under a radical here — and each
   * concept worked around it by computing WITH a split it was handed.
   *
   * `surd_reduced` is that form, and the middle point now asks the question
   * directly. Two things had to land, and the second was not the one this
   * header predicted:
   *
   *  1. the form itself, which refuses √1008 and accepts 12√7;
   *  2. a way to compare the two WITHOUT the CAS. `transform_to_form` was
   *     routed unconditionally to the worker, which would have broken this
   *     subject's no-worker contract to ask a question about integers. `asSurd`
   *     in numerals.ts puts a single-term surd in normal form, and for distinct
   *     square-free r the numbers √r are linearly independent over the
   *     rationals — so agreement of normal forms is a DECISION, not a sample.
   *
   * The two older tasks stay. They are not proxies for the new one: one takes
   * the square-free part of an integer root, the other the one root of a
   * non-integer that is still exactly rational, and neither is what "simplify
   * this surd" asks. `gcd-and-lcm`'s wall is the one still standing — a
   * relation between two integers is not a property of one expression, so no
   * form can carry it and it needs a task kind instead.
   *
   * ── Still gradable with no worker, which was worth checking rather than ───
   *    assuming
   *
   * This subject's header claims every task in it is settled by exact rational
   * arithmetic with no math worker configured, and a concept about irrational
   * numbers is the obvious place for that to quietly stop being true.
   * `exactValue` handles a `sqrt` node and a rational exponent, returning the
   * value when it is rational and null when it is not — so `sqrt(49/16)` is
   * 7/4 locally and `sqrt(2)` is worker-only, honestly. The three `evaluate`
   * tasks are therefore built on roots that come out exactly: a perfect fourth
   * power, a perfect square over a perfect square, and two plain divisions.
   *
   * The `surd_reduced` task is the one case where BOTH sides are irrational and
   * it is still settled here, which is worth stating because it is the
   * surprising part: `exactValue` returns null for √1008 and for 12√7 alike, so
   * nothing about their VALUES is computed. `asSurd` compares normal forms
   * instead, and that is exact. Nothing here needs `WORKER_ONLY` in the test
   * suite, and the claim in the subject header stands unamended.
   *
   * ── No automaticity targets, and no `encompasses` edge ────────────────────
   *
   * Same judgement as the three concepts above: dividing exponents by an index
   * is a procedure with a stopping rule, and the third point is an argument. A
   * clock on "is this exponent even" measures reading speed.
   *
   * The `encompasses` question is the one `gcd-and-lcm` records at length, and
   * it comes out the same way for the same reason. Reading a root off a
   * factorisation genuinely shares its shape with `prime-factorisation`, but
   * measured against the four tasks actually shipped, three of them are handed
   * the factorisation or do not involve one at all. Crediting primes on that
   * evidence would stop the concept coming due for a learner who never
   * produced a factorisation, and the cost lands on them. Add the edge with a
   * task that asks for the split itself — see the form note above.
   */
  {
    id: 'roots-and-irrationals',
    name: 'Roots and irrational numbers',
    subjectId: subject.id,
    scope: {
      id: 'roots-and-irrationals',
      label: 'Roots and irrational numbers',
      hint: 'square root irrational surd radical',
      /*
       * Carried verbatim from the map node this was promoted out of, so the
       * concept trail recognises exactly what it recognised before and the
       * four-concept ceiling in tests/atlas.mjs is unaffected. Title-shaped:
       * "square root" and "nth root" are left unbounded on the right so that
       * "Square root of 2" and "nth root algorithm" both land, while
       * "irrational number" is bounded because "irrational" alone is a word
       * about behaviour as often as about number.
       */
      match: /\b(irrational number|square root|nth root|surd)/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'read-a-root-off-a-factorisation',
        statement:
          'Decide whether a whole number is a perfect nth power and produce its nth root by '
          + 'dividing each exponent of its factorisation by n, instead of searching for a '
          + 'number that works.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'write-a-root-exactly-rather-than-rounded',
        statement:
          'Split a root into its largest square factor and its square-free part, so a root '
          + 'that is not a whole number is written exactly as a multiple of a smaller root '
          + 'instead of rounded to a decimal.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'say-which-roots-are-rational-and-why',
        statement:
          'State the exponent argument showing no fraction squares to 2, and use it as a test '
          + 'to decide whether a given root is rational or irrational.',
        taskKinds: ['state', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'a-root-undoes-a-power',
        conceptId: 'roots-and-irrationals',
        statement:
          'An nth root asks the question an nth power answers: which number, used as a factor n '
          + 'times, gives this one. On a factorisation that question is pure bookkeeping — '
          + 'raising to the nth power MULTIPLIES every exponent by n, so taking the nth root '
          + 'DIVIDES every exponent by n, and the root is a whole number exactly when every '
          + 'division comes out even.',
        position: 1,
        workedExample: {
          problem: 'Is 1728 a perfect cube, and if so what is its cube root?',
          subgoals: [
            {
              label: 'Factor first, so the question becomes arithmetic on exponents',
              detail:
                '1728 = 2⁶ · 3³. Worth doing before anything else: a cube root is a question '
                + 'about the exponents, and until they are written down there is nothing to ask '
                + 'it of. Guessing instead means multiplying candidates out — and the candidates '
                + 'near the answer are 11³ = 1331 and 13³ = 2197, neither close enough to '
                + 'suggest the next guess.',
              socratic:
                'Before deciding whether 1728 is a cube, what do you need written down about '
                + 'it — and what would you otherwise be reduced to doing?',
            },
            {
              label: 'Test each exponent for divisibility by the index, not the number for size',
              detail:
                'The index is 3, and the exponents are 6 and 3. Both are divisible by 3, so 1728 '
                + 'IS a perfect cube. This is the square test from `prime-factorisation` with 3 '
                + 'in place of 2: there, an even exponent everywhere meant a square. The rule is '
                + 'the same because the reason is — a cube has three equal factors, so every '
                + 'prime in it appears a multiple of three times.',
              socratic:
                '1728 = 2⁶ · 3³ and you are asking about cubes rather than squares. What do you '
                + 'now need to be true of the 6 and the 3?',
            },
            {
              label: 'Divide each exponent by the index to build the root',
              detail:
                '6 / 3 = 2 and 3 / 3 = 1, so the cube root is 2² · 3¹ = 4 · 3 = 12. The root is '
                + 'assembled rather than found: nothing was tried and rejected, and the size of '
                + '1728 played no part in the work.',
              socratic:
                'You have 2⁶ · 3³ and an index of 3. What do you do to the 6 and the 3 to get '
                + 'the exponents of the root itself?',
            },
            {
              label: 'Check forwards, because the error this makes is an arithmetic slip',
              detail:
                '12³ = 12 · 144 = 1728. Worth the one multiplication: the method cannot produce '
                + 'the wrong KIND of answer once the divisibility test has passed, so the only '
                + 'failure left is mis-dividing an exponent or mis-multiplying the root back '
                + 'together, and going forwards catches both.',
              socratic:
                'You have 12 as the cube root. What single calculation would disagree with you '
                + 'if you had divided one of the exponents wrongly?',
            },
          ],
          answer: '1728 = 2⁶ · 3³ is a perfect cube, and its cube root is 2² · 3 = 12',
        },
      },
      {
        id: 'pull-the-square-out',
        conceptId: 'roots-and-irrationals',
        statement:
          'When the exponents do NOT all divide, the root still splits: √(a · b) = √a · √b lets '
          + 'the perfect-square part come out from under the radical and leaves the rest behind. '
          + 'Taking out the LARGEST square factor leaves a square-free number under the sign, '
          + 'which is what makes the written answer exact and unique rather than merely correct.',
        position: 2,
        workedExample: {
          problem: 'Write √720 exactly, with nothing left under the radical that need not be there.',
          subgoals: [
            {
              label: 'Factor, and sort the exponents into even and odd',
              detail:
                '720 = 2⁴ · 3² · 5¹. The 2 and the 3 have even exponents and the 5 has an odd '
                + 'one. That sorting is the whole decision: an even exponent is a square already '
                + 'and can leave, an odd one has one copy too many to pair up and must stay.',
              socratic:
                '720 = 2⁴ · 3² · 5. A square needs its factors in pairs. Which of these three '
                + 'primes cannot be fully paired up?',
            },
            {
              label: 'Take out one copy of each odd-exponent prime, and halve the rest',
              detail:
                'The single 5 stays under the sign. Everything else is 2⁴ · 3² = 16 · 9 = 144, '
                + 'and halving its exponents gives √144 = 2² · 3 = 12. So 144 is the largest '
                + 'square dividing 720 and 5 is the square-free part. Nothing larger would work: '
                + 'any square divisor must leave the 5 behind, because there is only one of it.',
              socratic:
                'The 5 has to stay. What is the largest square that divides 720, and what does '
                + 'the single 5 force about it?',
            },
            {
              label: 'Read the two parts off as a product',
              detail:
                '√720 = √(144 · 5) = √144 · √5 = 12√5. The split is only legal because the root '
                + 'of a product is the product of the roots, which is what lets a factor cross '
                + 'the radical sign at all — and it is why the part that crosses has to be a '
                + 'perfect square.',
              socratic:
                'You have 720 = 144 · 5 with 144 a perfect square. What does that let you write '
                + '√720 as, and which rule about roots are you using?',
            },
            {
              label: 'Check the size, because this is where a decimal would have hidden an error',
              detail:
                '26² = 676 and 27² = 729, and 720 sits between them, so √720 is between 26 and '
                + '27. And 12√5 ≈ 12 · 2.236 = 26.8, which agrees. The check is worth having '
                + 'because 12√5 is EXACT and 26.8 is not: the decimal is where the next step '
                + 'would start losing precision, so it belongs in the check and not in the '
                + 'answer.',
              socratic:
                'You have 12√5 and no decimal anywhere in it. What two consecutive whole numbers '
                + 'could you square to trap 720 between them, and does your answer land inside?',
            },
          ],
          answer: '√720 = 12√5, from 720 = 144 · 5 with 144 = 12² the largest square factor',
        },
      },
      {
        id: 'root-of-a-non-square-is-irrational',
        conceptId: 'roots-and-irrationals',
        statement:
          'When the square-free part is not 1, the root is not a fraction AT ALL — not a '
          + 'fraction nobody has found, but one that cannot exist. The reason is the exponent '
          + 'bookkeeping again: squaring a fraction doubles every exponent, and a doubled '
          + 'exponent is even, so no squared fraction can equal a number with an odd one. This '
          + 'is the first number a reader meets that the fractions cannot reach.',
        position: 3,
        workedExample: {
          problem: 'Show that √2 is not a ratio of whole numbers, then use the argument to decide √45.',
          subgoals: [
            {
              label: 'Suppose it is a ratio, and square to clear the root',
              detail:
                'Suppose √2 = a/b for whole numbers a and b. Squaring both sides gives '
                + 'a²/b² = 2, so a² = 2b². The root is now gone and what is left is a statement '
                + 'about whole numbers — which is the move that makes the question answerable, '
                + 'because unique factorisation is a fact about whole numbers and says nothing '
                + 'about radicals.',
              socratic:
                'You have assumed √2 = a/b. What can you do to both sides to leave a statement '
                + 'with no root in it, and why is that worth having?',
            },
            {
              label: 'Count the 2s on each side',
              detail:
                'Let a contain the prime 2 exactly m times and b exactly k times. Then a² '
                + 'contains it 2m times, and 2b² contains it 2k + 1 times — the doubling from '
                + 'the square, plus the one 2 standing in front. So the left side has an even '
                + 'number of 2s and the right side an odd number. Note that no size estimate, '
                + 'and no "lowest terms" assumption, has been used.',
              socratic:
                'In a² = 2b², count how many times the prime 2 divides each side. What is '
                + 'different about the two counts?',
            },
            {
              label: 'Close it with uniqueness, which is what forbids two answers',
              detail:
                'a² and 2b² are the same number, and a number has exactly one factorisation, so '
                + 'it has one count of 2s — it cannot be both even and odd. The supposition is '
                + 'therefore impossible, and no whole numbers a and b exist. The conclusion is '
                + 'not that the fraction is hard to find; it is that 2 is not the square of any '
                + 'ratio.',
              socratic:
                'The same number has been shown to contain an even and an odd number of 2s. '
                + 'Which fact about factorisations makes that impossible rather than merely '
                + 'surprising?',
            },
            {
              label: 'Turn the proof into a test and run it',
              detail:
                'The argument used nothing about 2 except that its exponent was odd, so it works '
                + 'on any prime: √N is rational exactly when every exponent of N is even — the '
                + 'perfect-square test from the first point, now with a converse. 45 = 3² · 5, '
                + 'and the 5 has exponent 1, so √45 is irrational. The second point still says '
                + 'how to write it: √45 = 3√5.',
              socratic:
                '45 = 3² · 5. The argument above only ever used that an exponent was odd — so '
                + 'what does it tell you about √45, and which exponent decides it?',
            },
          ],
          answer:
            'No whole a, b satisfy a² = 2b², because the prime 2 would divide one number an even '
            + 'and an odd number of times — so √2 is irrational. By the same count √45 is too, '
            + 'and √45 = 3√5.',
        },
      },
    ],
  },

  /**
   * The tenth concept, and the one that finishes what base ten can say about a
   * ratio.
   *
   * ── Why this one next ─────────────────────────────────────────────────────
   *
   * It was the only node left in `NUMBER_AND_ARITHMETIC` whose every
   * prerequisite was already authored, and both of them are load-bearing
   * rather than nominal, which is the argument for writing it rather than
   * something further up:
   *
   *  - `prime-factorisation` DECIDES the question. A fraction terminates
   *    exactly when its reduced denominator has no prime but 2 and 5, and that
   *    is not a rule of thumb about the denominator's size or shape — it is a
   *    statement about its factorisation, because 10ⁿ = 2ⁿ · 5ⁿ and a
   *    denominator can only divide a power of ten by being built from the same
   *    two primes.
   *  - `fraction-arithmetic` is what makes the test APPLICABLE. The
   *    factorisation that decides it is the factorisation of the REDUCED
   *    denominator, so a learner who cannot cancel will read 7/56 as having a
   *    7 in the bottom and conclude it recurs. It is 1/8, and it stops after
   *    three places. The reduction is the first move of the first worked
   *    example for exactly that reason.
   *
   * So this concept is where the two halves of the subject above fractions
   * meet, and the meeting is the content rather than a convenience.
   *
   * ── THE FORM THAT DOES NOT EXIST, AND WHAT THAT COSTS ─────────────────────
   *
   * Three concepts in this subject have now met the same wall and this is the
   * fourth: the thing the concept teaches is a claim about the FORM of an
   * answer, and `evaluate` can only check its VALUE. Here it bites harder than
   * it did for `prime-factorisation`, because 0.125 and 1/8 are *the same
   * rational number*. No equivalence check can prefer one, so no task in this
   * build can ask "write this as a decimal" and refuse the fraction — and
   * `no evaluate task declares a form` is asserted over the whole set, so the
   * demand cannot be smuggled in either.
   *
   * What would fix it is a `NamedForm` making a claim about the WRITTEN shape
   * of a numeral — "decimal_expansion", satisfied by 0.125 and refused for
   * 1/8. forms.ts could decide it with no CAS, since `expr.ts` already parses
   * a decimal as its own node kind (`{ kind: 'decimal' }`) and keeps the digits
   * as written. That is a smaller change than `surd_reduced` was. It is not
   * made here because adding a form is a change to a shared union that every
   * subject reads, and it should be made with the task that needs it in front
   * of a reviewer rather than folded into a content pass.
   *
   * Until it lands, the three tasks follow the compromise this file already
   * records for `prime-factorisation`: each asks the arithmetic the method
   * actually turns on, and each prompt names the step it stands in for. The
   * tasks.ts comment says which move each one is. Writing the decimal is what
   * the worked examples are for.
   *
   * ── Still gradable with no worker ─────────────────────────────────────────
   *
   * The subject's no-worker contract holds and this concept is the easiest case
   * for it in the file: every task is integer arithmetic over integers. A
   * decimal numeral is an exact rational to `exactValue` — it reads the digits
   * as an integer over a power of ten via bigint, so nothing goes through a
   * float and 0.125 is 1/8 exactly rather than nearly. The repeating-block task
   * is one exact division of 999999, and the recurring-to-fraction task is one
   * subtraction over another. Nothing here needs `WORKER_ONLY`.
   *
   * ── No automaticity targets, and no `encompasses` edge ────────────────────
   *
   * Same judgement as every concept above, and the second half is the one worth
   * stating. Converting a fraction to a decimal is a division, so an
   * `encompasses` edge to `fraction-arithmetic` is tempting and the prose would
   * carry it. Measured against the three tasks actually shipped it fails the
   * standard this file holds `encompasses` to — a claim about what PRACTISING
   * exercises, not about what the exposition argues from. Task one is handed its
   * reduction in the prompt, task two is a division by 7 with no fraction in it,
   * and task three is a subtraction. Not one of them makes the learner cancel a
   * fraction, so crediting fraction arithmetic here would stop it coming due on
   * evidence containing none of it, and the cost lands on the learner.
   *
   * The edge becomes correct alongside a task that asks for the reduction
   * itself — which is the same missing form again, since "reduce this" is a
   * claim about the answer relative to the input.
   */
  {
    id: 'decimal-representation',
    name: 'Decimals and recurrence',
    subjectId: subject.id,
    scope: {
      id: 'decimal-representation',
      label: 'Decimals and recurrence',
      hint: 'decimal expansion recurring repeating decimal',
      /*
       * Carried verbatim from the map node this was promoted out of, so the
       * concept trail recognises exactly what it recognised before and the
       * four-concept ceiling in tests/atlas.mjs is unaffected.
       *
       * Title-shaped, and narrow on purpose: "decimal" alone is a word about
       * notation everywhere in school mathematics, so it is only matched when
       * followed by the word that makes it this concept's subject —
       * "representation" or "expansion" — while "repeating decimal" is its own
       * alternative because that is the title the recurring case is filed
       * under.
       */
      match: /\b(decimal (representation|expansion)|repeating decimal)/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'decide-termination-from-the-reduced-denominator',
        statement:
          'Decide whether a fraction terminates in base ten by reducing it and factorising the '
          + 'denominator, and say why only 2s and 5s are allowed, rather than by dividing and '
          + 'waiting to see what happens.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'produce-a-repeating-block-and-bound-it',
        statement:
          'Produce the repeating block of a fraction that does not terminate, and argue from the '
          + 'remainders that the digits must eventually repeat and that the block is no longer '
          + 'than one less than the denominator.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'recover-the-exact-fraction-from-a-recurring-decimal',
        statement:
          'Recover the exact fraction a recurring decimal names, by multiplying through by the '
          + 'two powers of ten that align the tails and subtracting — and state why those two '
          + 'powers are the ones to choose.',
        taskKinds: ['evaluate', 'state'],
      },
    ],
    knowledgePoints: [
      {
        id: 'terminates-when-the-denominator-is-only-2s-and-5s',
        conceptId: 'decimal-representation',
        statement:
          'A decimal with n places IS a fraction over 10ⁿ — 0.125 is 125/1000 and nothing else. '
          + 'So a fraction has a terminating decimal exactly when it can be rewritten over a '
          + 'power of ten, and since 10ⁿ = 2ⁿ · 5ⁿ that happens exactly when the REDUCED '
          + 'denominator is built from no primes but 2 and 5. Any other prime can never be '
          + 'cancelled into a power of ten, because a power of ten does not contain it.',
        position: 1,
        workedExample: {
          problem: 'Does 7/56 terminate in base ten, and if so write it out exactly?',
          subgoals: [
            {
              label: 'Reduce first, because the test is about the reduced denominator',
              detail:
                'gcd(7, 56) = 7, so 7/56 = 1/8. This move is not tidying and skipping it gives '
                + 'the wrong answer: 56 = 2³ · 7 contains a 7, so the unreduced denominator fails '
                + 'the test, while the number itself passes it. The 7 was never really in the '
                + 'denominator — it was a factor of both ends waiting to cancel.',
              socratic:
                'You are about to factorise the denominator of 7/56 to decide this. Is 56 the '
                + 'number the test should be applied to?',
            },
            {
              label: 'Factorise the denominator and look for a prime that is not 2 or 5',
              detail:
                '8 = 2³. There is no prime here but 2, so 1/8 terminates. The rule is not '
                + 'arbitrary: to become a decimal the fraction must be rewritten over some 10ⁿ = '
                + '2ⁿ · 5ⁿ, which means 8 has to DIVIDE a power of ten, and a number containing '
                + 'any other prime cannot — unique factorisation says the power of ten has no '
                + 'such prime to match it against.',
              socratic:
                '8 = 2³, and to be a decimal this has to be rewritten over a power of ten. What '
                + 'is a power of ten made of, and does 2³ fit inside one?',
            },
            {
              label: 'Complete the denominator to a power of ten, which also says how many places',
              detail:
                'The denominator needs to become 2ⁿ · 5ⁿ, and 8 = 2³ already has three 2s and no '
                + '5s — so multiplying top and bottom by 5³ = 125 gives 125/1000. The deficit '
                + 'decides the length: n is the LARGER of the two exponents, here max(3, 0) = 3, '
                + 'so the decimal has exactly three places.',
              socratic:
                'You have 1/8 = 1/2³ and you want a denominator of the form 2ⁿ · 5ⁿ. What is the '
                + 'smallest n that works, and what does that force you to multiply by?',
            },
            {
              label: 'Read the digits off the numerator, since the denominator is now a power of ten',
              detail:
                '125/1000 = 0.125. No division was performed at this step and that is the point '
                + 'of having completed the denominator: over a power of ten the decimal is the '
                + 'numerator with the point moved, so the three places come from the three zeros '
                + 'rather than from a long division that happened to stop.',
              socratic:
                'You have 125/1000. Why does this one need no division at all to be written as a '
                + 'decimal, when 1/8 did?',
            },
          ],
          answer:
            '7/56 = 1/8, and 8 = 2³ has no prime but 2, so it terminates: 1/8 = 125/1000 = 0.125, '
            + 'with max(3, 0) = 3 places.',
        },
      },
      {
        id: 'a-remainder-must-repeat',
        conceptId: 'decimal-representation',
        statement:
          'When the reduced denominator d does contain another prime, the division never ends — '
          + 'but it cannot wander forever either. Every step leaves a remainder in 1 … d − 1, so '
          + 'within d − 1 steps some remainder must come back, and a repeated remainder means a '
          + 'repeated state: from there the digits do exactly what they did before. The decimal '
          + 'recurs because there are only finitely many places for it to be.',
        position: 2,
        workedExample: {
          problem: 'Divide out 3/7, and say what fixes the length of its repeating block.',
          subgoals: [
            {
              label: 'Divide, and record the REMAINDER at each step rather than only the digit',
              detail:
                '30 ÷ 7 = 4 r 2; 20 ÷ 7 = 2 r 6; 60 ÷ 7 = 8 r 4; 40 ÷ 7 = 5 r 5; 50 ÷ 7 = 7 r 1; '
                + '10 ÷ 7 = 1 r 3. Digits so far: 0.428571. The remainders are the thing to watch '
                + 'because they, not the digits, are what the next step depends on — the digit is '
                + 'an output and the remainder is the state.',
              socratic:
                'At each step of this division you write down a digit and carry a remainder. '
                + 'Which of the two determines what the next step does?',
            },
            {
              label: 'Stop when a remainder recurs, not when a digit looks familiar',
              detail:
                'The last remainder is 3, which is the one the division started with. So step '
                + 'seven must be step one again, and the six digits 428571 repeat forever: 3/7 = '
                + '0.428571428571… The repetition is forced at the moment the remainder returns, '
                + 'and a digit coming round again proves nothing on its own — the 4 and the 2 '
                + 'could recur with different remainders behind them and the sequel would differ.',
              socratic:
                'The remainder has just come back to 3, the value you began with. What does that '
                + 'tell you about the next six digits, and why would a repeated DIGIT not have '
                + 'told you the same thing?',
            },
            {
              label: 'Bound the block by counting the states available',
              detail:
                'A nonzero remainder on division by 7 is one of 1, 2, 3, 4, 5, 6 — six values. '
                + 'The six that appeared were 3, 2, 6, 4, 5, 1, all of them, so this block is as '
                + 'long as division by 7 permits. That is the general bound: the period is at most '
                + 'd − 1, because a seventh step would have to reuse a remainder it had already '
                + 'had, and termination is the case where the remainder reaches 0 instead.',
              socratic:
                'Dividing by 7, how many different nonzero remainders can there be — and what '
                + 'does that let you say about the period before you divide at all?',
            },
            {
              label: 'Check against a power of ten, which is the same fact without the division',
              detail:
                'A block of length 6 means 10⁶ − 1 is divisible by 7, and 999999 = 7 · 142857. '
                + 'That is the check and also the shortcut: 1/7 = 142857/999999, and dividing by a '
                + 'string of nines is what a purely repeating decimal IS. Multiplying by 3 gives '
                + '3/7 = 428571/999999, whose numerator is the block just computed.',
              socratic:
                'If the block has length 6, then 3/7 can be written with a denominator of 999999. '
                + 'What must be true of 7 and 10⁶ − 1 for that to work?',
            },
          ],
          answer:
            '3/7 = 0.428571428571… with a block of 6, because the remainders 3, 2, 6, 4, 5, 1 use '
            + 'every nonzero remainder available before returning to 3 — the longest a denominator '
            + 'of 7 allows. Equivalently 3/7 = 428571/999999.',
        },
      },
      {
        id: 'subtract-to-clear-the-recurring-tail',
        conceptId: 'decimal-representation',
        statement:
          'A recurring decimal is not an approximation of a fraction, it is a way of writing one '
          + 'exactly — and the fraction can be recovered. Two copies of the number scaled so their '
          + 'infinite tails line up have a DIFFERENCE with no tail at all, which turns the '
          + 'recurring part from the obstacle into the thing that cancels.',
        position: 3,
        workedExample: {
          problem: 'Write 0.41666… — where only the 6 repeats — as an exact fraction.',
          subgoals: [
            {
              label: 'Count the two lengths, because they choose the two multipliers',
              detail:
                'Let x = 0.41666… There are two digits before the repetition starts (41) and one '
                + 'digit in the repeating block (6). Those two counts are the whole of the setup: '
                + 'everything that follows is forced by them, and a method that says "multiply by '
                + '10 or 100 or 1000" without counting is guessing at which.',
              socratic:
                'In 0.41666… two things need counting before you multiply by anything. What are '
                + 'they?',
            },
            {
              label: 'Scale twice, to put the two tails in the same position',
              detail:
                '1000x = 416.666… and 100x = 41.666… — the 100 moves the point past the two fixed '
                + 'digits, and the extra factor of 10 moves it on past one full block. Both now '
                + 'have the identical tail .666…, which is the only property being engineered '
                + 'here; their whole-number parts are allowed to be anything.',
              socratic:
                'You want two multiples of x whose decimal tails are identical. Given two fixed '
                + 'digits and a block of one, which two powers of ten do that, and what is each '
                + 'one for?',
            },
            {
              label: 'Subtract, and the infinite part disappears',
              detail:
                '1000x − 100x = 416.666… − 41.666… = 375, so 900x = 375. The tails were equal and '
                + 'cancelled exactly — not approximately — which is why this is a derivation and '
                + 'not an estimate. What is left is an equation between whole numbers.',
              socratic:
                'You have 1000x = 416.666… and 100x = 41.666…. What happens to the part that goes '
                + 'on forever when you subtract, and how exact is that?',
            },
            {
              label: 'Solve, reduce, and check against the terminating test',
              detail:
                'x = 375/900 = 5/12. Worth checking against the first point rather than trusting '
                + 'it: 12 = 2² · 3, and the 3 is a prime other than 2 and 5, so this number had to '
                + 'recur — and the 2² predicts exactly max(2, 0) = 2 non-repeating places, which '
                + 'is the 41 that was counted at the start. The two points agree.',
              socratic:
                'You have x = 5/12 and 12 = 2² · 3. Does the first point agree that this number '
                + 'recurs, and does it also account for the two digits before the repetition?',
            },
          ],
          answer:
            'x = 0.41666… gives 1000x − 100x = 375, so x = 375/900 = 5/12. The denominator 12 = '
            + '2² · 3 confirms it: the 3 forces recurrence, and the 2² the two fixed places.',
        },
      },
    ],
  },

  /**
   * The eleventh concept, and the one that stops the subject being about
   * computing.
   *
   * ── What it adds that its two prerequisites do not ────────────────────────
   *
   * Both of them end one step short of this, and in opposite directions, which
   * is why the concept has content rather than being their summary:
   *
   *  - `roots-and-irrationals` proves that √2 is not a ratio. That is a
   *    NEGATIVE result: it says what the number is not, and nothing in it says
   *    where the number is. A learner who has only that proof has been shown a
   *    hole, not a point.
   *  - `decimal-representation` says what a decimal does when the number IS a
   *    ratio — it stops, or it recurs, decided by the reduced denominator's
   *    factorisation. It therefore classifies every expansion a rational can
   *    have, and says nothing at all about the ones left over.
   *
   * Put together they say that a non-terminating non-recurring expansion is
   * not a fraction and that such expansions exist. What neither says is that
   * one NAMES something. That is this concept, and the three points are the
   * three parts of it: the digits can be computed (and are never revised), the
   * things so named are packed with no gaps and no successors, and the
   * assumption that makes both true is completeness.
   *
   * ── Why it is figure-free, which was the thing to check ───────────────────
   *
   * "The real line" sounds like a picture, and if the material were the
   * picture it would belong on the map with the circle theorems — this build
   * has no figures and `visualRef` has nothing to name. It is not the picture.
   * Every move in all three worked examples is a comparison between two exact
   * rationals, and the number line is only ever the ORDER those comparisons
   * establish. The one place a drawing would normally be doing the work is the
   * claim that there are no gaps, and that is exactly the claim this concept
   * refuses to make from a drawing: the third point states it as an axiom and
   * names where it is proved.
   *
   * ── THE THIRD POINT IS ABOUT SOMETHING THIS BUILD CANNOT RULE, AND SAYS SO ─
   *
   * Completeness is not a computation and no `evaluate` task can ask for it.
   * That is a harder version of the missing-form wall the four concepts above
   * record, because here the thing missing is not a `NamedForm` but a claim
   * about an infinite set, and no form would help. So the task for that point
   * asks the one inequality the argument turns on — that 17/12 is above √2 and
   * therefore bounds the whole increasing list — and the prompt says plainly
   * that the least-upper-bound half cannot be asked for. The compromise is the
   * one tasks.ts describes for proxy tasks, held to its own rule: ask a
   * checkable question in the vicinity and name what it stands in for.
   *
   * It is the first point in this subject where the proxy covers only PART of
   * the content rather than standing in for the whole of it, and that is worth
   * separating. For `prime-factorisation` the task was the method's last step
   * instead of its first; here the task is one hypothesis of a two-hypothesis
   * argument, and the conclusion is unreachable by any task. A reader deciding
   * whether to write another concept of this shape should know that the
   * worked example is carrying more of the teaching than usual, which is an
   * argument for the Socratic phrasing being complete rather than for the
   * concept being skipped.
   *
   * ── Still gradable with no worker ─────────────────────────────────────────
   *
   * The subject's no-worker contract holds, and this was the concept most
   * likely to break it — the material is about numbers `exactValue` returns
   * null for. It holds because none of the three tasks asks for an irrational
   * VALUE. The first clears the decimal point and compares two integers
   * (264² against 7 · 100²), which is the same comparison the digit rests on
   * and is why a digit of √7 can be settled exactly at all. The second is a
   * mean of two fractions. The third squares a fraction and subtracts. Nothing
   * here goes near `WORKER_ONLY`.
   *
   * The first task's shape is the mathematically interesting part of that and
   * not a dodge: 2.64² < 7 and 264² < 7 · 100² are the same statement, and
   * writing it the second way is what shows that every digit of an irrational
   * is decided by whole-number arithmetic. The irrationality is in the
   * non-termination, never in any one step.
   *
   * ── No automaticity targets, and no `encompasses` edge ────────────────────
   *
   * No targets, same judgement as the ten concepts above: squaring candidates
   * until the sign changes is a procedure with a stopping rule, and the other
   * two points are arguments.
   *
   * The `encompasses` question is closer here than anywhere else in the file
   * and still comes out no, which is why it is written down. Two of the three
   * tasks are fraction arithmetic in the plainest sense — a mean over a common
   * denominator, and a square of a fraction — so a `=> fraction-arithmetic`
   * edge has more support than the one-task-in-three cases this file has
   * already declined. It fails anyway, on the rule those declines establish:
   * the standard is what PRACTISING exercises, and the first task contains no
   * fraction at all. A learner who practised only that one would stop having
   * fraction arithmetic come due on evidence containing none of it, and the
   * cost lands on them. Two of three is not "you cannot do the first without
   * doing the second", which is the bar.
   *
   * No interference either, and this one is an absence rather than a decline:
   * the map node carried no `confusedWith`, so the promotion stranded none.
   * Recorded because `expandEdges` turns a `confusedWith` into an
   * `interferes_with` and deleting the node would have deleted the edge with
   * every suite still green — an absence nobody checked reads exactly like a
   * loss.
   */
  {
    id: 'real-number-line',
    name: 'The real line',
    subjectId: subject.id,
    scope: {
      id: 'real-number-line',
      label: 'The real line',
      hint: 'real numbers number line completeness',
      /*
       * Carried verbatim from the map node this was promoted out of, so the
       * concept trail recognises exactly what it recognised before and the
       * four-concept ceiling in tests/atlas.mjs is unaffected.
       *
       * Title-shaped, and all three alternatives are bounded on both sides.
       * "Real" is an adjective about everything in mathematics — a real matrix,
       * a real root, the real part — so it is only matched where the next word
       * makes the phrase the name of this object.
       */
      match: /\b(real number|real line|number line)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'compute-the-digits-of-a-number-that-is-not-a-fraction',
        statement:
          'Settle any decimal place of an irrational square root by squaring candidate decimals '
          + 'and reading the sign of the comparison, and say why each digit so found is never '
          + 'afterwards revised — rather than copying a calculator\'s display and trusting it.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'show-that-no-two-reals-are-adjacent',
        statement:
          'Produce a number strictly between any two given different numbers by taking their '
          + 'mean, and use the fact that this never runs out to explain why no number on the '
          + 'line has a next one — including why 0.4999… is not the number just below 0.5.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'state-what-completeness-assumes-and-what-it-buys',
        statement:
          'State the least-upper-bound property as an assumption rather than a result, exhibit a '
          + 'rational upper bound for the decimal approximations of √2 and show that no rational '
          + 'bound is least, and name real analysis as where a system with the property is '
          + 'constructed.',
        taskKinds: ['evaluate', 'state'],
      },
    ],
    knowledgePoints: [
      {
        id: 'every-digit-is-settled-by-whole-numbers',
        conceptId: 'real-number-line',
        statement:
          'An irrational number has a decimal expansion, and every digit of it is decided by '
          + 'whole-number arithmetic. To find a place of √N you square candidate decimals and '
          + 'compare the square with N: squaring preserves order on positive numbers, so the '
          + 'comparison transfers, and you never need the root to find a digit of the root. Each '
          + 'digit is fixed by an exact inequality and no later digit can move an earlier one — '
          + 'what makes the number irrational is that the process does not stop, never that any '
          + 'one step is approximate.',
        position: 1,
        workedExample: {
          problem: 'Find the first two decimal places of √7, using nothing but multiplication.',
          subgoals: [
            {
              label: 'Bracket between whole numbers first, so the later digits have somewhere to sit',
              detail:
                '2² = 4 and 3² = 9, and 4 < 7 < 9. Squaring is increasing on the positives, so '
                + 'the number whose square is 7 lies between 2 and 3. The whole-number part is '
                + 'now settled and nothing computed later can change it, which is what makes the '
                + 'next step a search over one digit rather than over a number.',
              socratic:
                'You want the digits of √7 and the only operation you are allowed is '
                + 'multiplication. Which two whole numbers can you square to trap 7 between them?',
            },
            {
              label: 'Walk the tenths and stop where the comparison changes side',
              detail:
                '2.6² = 6.76 and 2.7² = 7.29, so 6.76 < 7 < 7.29 and the first decimal place is '
                + '6. Notice what was compared: the two SQUARES against 7, never the candidates '
                + 'against √7. That is the move the whole method rests on — comparing against '
                + 'the root would need the root, which is the thing being computed.',
              socratic:
                'You are testing 2.6 and 2.7 as candidates for the first digit. You cannot '
                + 'compare either of them with √7, because that is what you are looking for — so '
                + 'what can you compare, and against what?',
            },
            {
              label: 'Repeat at the hundredths, and watch the bracket shrink by a factor of ten',
              detail:
                '2.64² = 6.9696 and 2.65² = 7.0225, so 6.9696 < 7 < 7.0225 and the second place '
                + 'is 4. The bracket has gone from width 1 to 0.1 to 0.01. That is the whole '
                + 'cost structure of the method: one more digit costs a handful of '
                + 'multiplications and buys one more place, and there is no step at which it '
                + 'becomes harder.',
              socratic:
                'The tenths trapped √7 between 2.6 and 2.7. How wide is that interval, and how '
                + 'wide will it be once you have settled the next digit?',
            },
            {
              label: 'Read off what the process delivers, and what it does not',
              detail:
                'It delivers 2.64…, and each digit for good: every one was fixed by an '
                + 'inequality between exact rationals, so no later work can revise it. It does '
                + 'not deliver an end. 7 has the odd exponent 1, so √7 is irrational by the test '
                + 'in `roots-and-irrationals`; and `decimal-representation` showed that every '
                + 'fraction either terminates or recurs, so this expansion can do neither. It '
                + 'therefore names something that is not a fraction — which is the claim the '
                + 'rest of this concept is about, and the first point at which the rationals are '
                + 'not enough.',
              socratic:
                'Every digit here was fixed for good by an exact comparison, and the process '
                + 'never ends. Given that a fraction\'s expansion must either stop or recur, '
                + 'what does that tell you about what these digits name?',
            },
          ],
          answer:
            '√7 = 2.64…: 2² = 4 < 7 < 9 = 3², then 2.6² = 6.76 < 7 < 7.29 = 2.7², then '
            + '2.64² = 6.9696 < 7 < 7.0225 = 2.65². Every digit is settled by a comparison '
            + 'between exact rationals and never revised, and the process does not terminate — 7 '
            + 'has an odd exponent, so √7 is irrational, and an expansion that neither '
            + 'terminates nor recurs is not a fraction.',
        },
      },
      {
        id: 'no-two-reals-are-adjacent',
        conceptId: 'real-number-line',
        statement:
          'Every integer has a next one. No number on the line does. Given two different numbers, '
          + 'their mean lies strictly between them and is a number of the same kind — so there is '
          + 'always a third, and then infinitely many, and no "next" number for any of them to '
          + 'be. Adjacency is never a property of two numbers; it is a property of the '
          + 'denominator or the decimal place you happened to write them over.',
        position: 2,
        workedExample: {
          problem:
            'Find a number strictly between 2/9 and 3/13, then decide what lies strictly between '
            + '0.4999… and 0.5.',
          subgoals: [
            {
              label: 'Put the two over a common denominator, which is where the trap is set',
              detail:
                '9 and 13 are coprime, so the common denominator is 117: 2/9 = 26/117 and '
                + '3/13 = 27/117. The numerators are CONSECUTIVE, and that is exactly the shape '
                + 'that makes a learner say there is nothing in between. What has actually been '
                + 'established is narrower: there is no number between them WITH DENOMINATOR '
                + '117. The question was about the line.',
              socratic:
                '2/9 = 26/117 and 3/13 = 27/117. What makes it tempting to say nothing lies '
                + 'between these two, and what has the common denominator actually established?',
            },
            {
              label: 'Take the mean, which moves the denominator instead of the numerators',
              detail:
                '(26/117 + 27/117) / 2 = (53/117) / 2 = 53/234. Over 234 the two original '
                + 'numbers are 52/234 and 54/234, so 53/234 sits strictly between them. The '
                + 'numerators had no room and the denominator did: doubling it is what created '
                + 'the space, which is the sense in which adjacency was an artefact of the '
                + 'denominator chosen.',
              socratic:
                'You want a number between 26/117 and 27/117 and the numerators leave no room. '
                + 'What else about the way they are written can you change?',
            },
            {
              label: 'Notice the move has no last step, which is the actual conclusion',
              detail:
                'The same argument now applies to 26/117 and 53/234, and to whatever that '
                + 'produces, with no stopping point. So 53/234 is not the next number after 2/9 '
                + 'and nothing else is either — 2/9 has no next number. And nothing in the '
                + 'argument used that the two numbers were fractions: the mean of any two '
                + 'different numbers lies strictly between them, so this is a fact about the '
                + 'line and not about the rationals.',
              socratic:
                'You have found one number between these two. What stops you from calling 53/234 '
                + 'the next number after 2/9?',
            },
            {
              label: 'Apply it to the case that feels like a counterexample',
              detail:
                '0.4999… is read as the number just below 0.5, which is a belief in a next '
                + 'number — and the argument above has just ruled one out, since a largest '
                + 'number below 0.5 would have a mean with 0.5 that was larger and still below. '
                + 'So recover it with the previous concept\'s method: x = 0.4999… and '
                + '10x = 4.999… have identical tails, so 10x − x = 4.5, giving 9x = 4.5 and '
                + 'x = 0.5. It is not just below 0.5; it is 0.5, written differently. Two '
                + 'expansions, one point.',
              socratic:
                'Recover the number 0.4999… names, by aligning the tails and subtracting. What '
                + 'does your answer say about "the number just below 0.5"?',
            },
          ],
          answer:
            '2/9 = 26/117 and 3/13 = 27/117, and their mean 53/234 lies strictly between them, '
            + 'since 26/117 = 52/234 and 27/117 = 54/234. The move works on any two different '
            + 'numbers and has no last step, so nothing on the line has a next one — and '
            + '0.4999… is therefore not just below 0.5. Aligning and subtracting gives '
            + '9x = 4.5, so it IS 0.5.',
        },
      },
      {
        id: 'completeness-is-assumed-not-proved-here',
        conceptId: 'real-number-line',
        statement:
          'Both points above used that a decimal expansion names a number, and nothing so far has '
          + 'said why it does. The decimals 1, 1.4, 1.41, 1.414, … increase, never pass 17/12, and '
          + 'close in on nothing that is a fraction — so within the rationals this list has upper '
          + 'bounds and no LEAST one. The real line is the system in which every bounded set has '
          + 'a least upper bound, and that is assumed here rather than established: real analysis '
          + 'constructs such a system out of the rationals. Naming the assumption is the content; '
          + '"the line has no gaps" is a picture, and the axiom is what replaces it.',
        position: 3,
        workedExample: {
          problem:
            'Show that 1, 1.4, 1.41, 1.414, … has rational upper bounds but no least one, and say '
            + 'which assumption fills the gap.',
          subgoals: [
            {
              label: 'Check the two hypotheses, because they are all the argument uses',
              detail:
                'Increasing: each term keeps the previous digits and appends another, and the '
                + 'square of each stays below 2 — 1.414² = 1.999396. Bounded: '
                + '(17/12)² = 289/144 = 2 + 1/144, which is above 2, so by the order argument of '
                + 'the first point 17/12 is above every term whose square is below 2. The bound '
                + 'is itself rational, and close: 17/12 = 1.41666…',
              socratic:
                'You want to show 17/12 is above every term of this list. You cannot compare '
                + '17/12 with √2, since that is the number in question — so what do you compare, '
                + 'and which fact about squaring makes the comparison transfer?',
            },
            {
              label: 'Show the bound is not the least one, by producing a smaller bound',
              detail:
                '1.4143² = 2.00024449, which is above 2, so 1.4143 is also an upper bound — and '
                + '1.4143 < 17/12. So is 1.41422, since 1.41422² = 2.0000182084. Both are '
                + 'smaller than the bound before them, and the recipe is general: take enough '
                + 'digits of the expansion and round the last one up.',
              socratic:
                '17/12 bounds the list. Using the digits the first point computes, how would you '
                + 'produce a SMALLER rational number that also bounds it?',
            },
            {
              label: 'Close the gap off: no rational bound can be least',
              detail:
                'Let r be any rational upper bound. Then r² ≥ 2 — if r² were below 2, the '
                + 'bracketing of the first point would eventually produce a term of the list '
                + 'above r, and r would not have been a bound. And r² = 2 is impossible by '
                + '`roots-and-irrationals`, so r² > 2 strictly. Now take enough digits and round '
                + 'the last one up: that gives a rational bound within 10^(−k) of the number the '
                + 'list approaches, so for large enough k it is below r. Every rational bound has '
                + 'a smaller one, which means this bounded increasing list has no least upper '
                + 'bound in the rationals. That is not a gap in the argument; it is a gap in the '
                + 'rationals.',
              socratic:
                'Suppose r is a rational upper bound for the list. What do the irrationality '
                + 'proof and the shrinking brackets of the first point together let you build '
                + 'from r?',
            },
            {
              label: 'Name the assumption, and name where it is discharged',
              detail:
                'The least-upper-bound property — every non-empty set with an upper bound has a '
                + 'least one — is what the real line asserts and what the rationals have just '
                + 'been shown to lack. It is ASSUMED here. A system satisfying it is constructed '
                + 'from the rationals in real analysis, by Dedekind cuts or by Cauchy sequences, '
                + 'and the map files that construction there rather than here. Everything above '
                + 'rests on it: the digits of √7 in the first point name a number only because '
                + 'the assumption says there is one for them to name.',
              socratic:
                'Those three facts — increasing, bounded, no least rational bound — are all '
                + 'facts about the rationals, and together they say this list closes in on '
                + 'nothing inside them. What does the real line have to assert for it to close '
                + 'in on something, and has anything here proved that assertion?',
            },
          ],
          answer:
            'Every term of 1, 1.4, 1.41, 1.414, … squares to below 2, and (17/12)² = 2 + 1/144 is '
            + 'above it, so 17/12 bounds the list. It is not least: 1.4143² = 2.00024449 and '
            + '1.41422² = 2.0000182084 are both above 2 and both smaller, and one more digit '
            + 'rounded up always gives a smaller one again — so no rational upper bound is least. '
            + 'The least-upper-bound property is what the real line assumes and the rationals '
            + 'lack, and real analysis is where a system having it is built.',
        },
      },
    ],
  },
  {
    id: 'ratio-and-rate',
    name: 'Ratio and rate',
    subjectId: subject.id,
    scope: {
      id: 'ratio-and-rate',
      label: 'Ratio and rate',
      hint: 'ratio rate proportion unit rate',
      /*
       * Carried verbatim from the map node, as the two promotions before this
       * one were, and for their reason: widening a pattern at the same time as
       * writing the material would move the recognition figure in
       * tests/atlas.mjs on a change that also adds a concept, and there would
       * be no way to say which edit moved it.
       *
       * It was already title-shaped and tightly so, which is worth reading
       * rather than assuming. `^ratio` is ANCHORED instead of matching the word
       * anywhere, because "ratio" sits inside the ratio test, the golden ratio
       * and the likelihood ratio, and none of those is this concept. "Rate" is
       * not matched alone at all, for the reason `real-number-line` gives about
       * "real": an interest rate, a heart rate and a rate of convergence are
       * all rates, so the word is reached only through "rate of change", where
       * the phrase is the name of the thing.
       */
      match: /^ratio\b|\b(proportionality|rate of change)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'share-a-total-in-a-given-ratio',
        statement:
          'Divide a given total in a given ratio by counting the PARTS rather than the terms, '
          + 'and say what a ratio on its own does and does not settle about the two quantities.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'put-a-rate-the-right-way-up',
        statement:
          'Compute either of the two unit rates a pair of unlike quantities admits, say which '
          + 'question each one answers, and explain why the better buy is the smaller of one and '
          + 'the larger of the other.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'tell-a-proportional-relationship-from-an-additive-one',
        statement:
          'Scale a quantity by multiplying by the factor the other one grew by rather than '
          + 'adding the difference, and decide whether a stated relationship is proportional at '
          + 'all by testing what it gives at zero.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'a-ratio-fixes-the-quotient-not-the-quantities',
        conceptId: 'ratio-and-rate',
        statement:
          'A ratio compares two quantities by dividing them, so 3 : 5 is satisfied by 3 and 5, by '
          + '30 and 50, and by 90 and 150 — what every such pair shares is the quotient and '
          + 'nothing else. So a ratio never says how much of anything there is; it says how the '
          + 'amounts are related, and one further number, usually the total, is what settles the '
          + 'size. The terms also count PARTS rather than wholes: 3 : 5 is three parts out of '
          + 'eight, never three out of five.',
        position: 1,
        /*
         * No `automaticityTarget`, and not by copying the five untimed points
         * above it. The error this point exists to stop is reading 3 : 5 as
         * three fifths, which is a misreading — so rewarding speed here would
         * train precisely the mistake, which is the case ontology-geometry.ts
         * calls the read-it-slowly one. The arithmetic underneath is one
         * division and one multiplication, and `place-value` already times
         * those.
         */
        workedExample: {
          problem: 'Share 240 in the ratio 3 : 5, and say what the ratio alone left undecided.',
          subgoals: [
            {
              label: 'Count the parts, which is where the 8 comes from and the 5 does not',
              detail:
                'The terms are 3 and 5, so the total is cut into 3 + 5 = 8 equal parts. The '
                + 'commonest error is reading 3 : 5 as "three fifths" and taking 3/5 of 240, '
                + 'which gives 144 — a first share larger than the second, from a ratio that '
                + 'says it is smaller. The terms are counts of parts, so the denominator has to '
                + 'be their sum.',
              socratic:
                'The ratio has a 3 and a 5 in it, and the working has an 8. Where does the 8 '
                + 'come from, and what goes wrong if you use the 5 as the denominator instead?',
            },
            {
              label: 'Find one part, which makes both shares a multiplication',
              detail:
                '240 / 8 = 30, so one part is 30, and the shares are 3 · 30 = 90 and '
                + '5 · 30 = 150. Finding the single part first is what makes the second share '
                + 'free rather than a fresh division, and it generalises: any number of terms '
                + 'is one division followed by that many multiplications.',
              socratic:
                'You have 240 split into 8 equal parts. What is the one number that turns both '
                + 'shares into a single multiplication each?',
            },
            {
              label: 'Check against BOTH conditions, since a wrong answer usually passes one',
              detail:
                'The shares must total the original: 90 + 150 = 240. And their quotient must be '
                + 'the ratio: 90/150 = 3/5, both dividing by 30. Checking only the total is what '
                + 'lets the misreading through — 144 and 96 also total 240, and their quotient '
                + 'is 3/2, so the total alone cannot tell the right answer from the wrong one.',
              socratic:
                'Your two shares have to satisfy two separate conditions. What are they, and '
                + 'which of the two would 144 and 96 pass?',
            },
            {
              label: 'Read off what the ratio never said, which is the point of the question',
              detail:
                '3 : 5 is equally true of 3 and 5, of 30 and 50 and of 90 and 150, so it fixed '
                + 'the quotient and left the size open. The total 240 is the second fact and it '
                + 'was needed — one constraint cannot settle two numbers. Run it the other way '
                + 'and the total alone does no better: 240 also splits as 120 and 120. Each of '
                + 'the two facts supplies exactly half of the answer.',
              socratic:
                '90 and 150 are in the ratio 3 : 5, and so are 30 and 50. Given that, how much '
                + 'of your answer did the ratio actually supply, and where did the rest of it '
                + 'come from?',
            },
          ],
          answer:
            '90 and 150. The ratio makes 3 + 5 = 8 parts, one part is 240 / 8 = 30, and the '
            + 'shares are 3 · 30 = 90 and 5 · 30 = 150 — which total 240 and divide to 3/5. The '
            + 'ratio alone fixes only the quotient, so it would have been equally satisfied by '
            + '30 and 50; the total is the second fact, and it is what settles the size.',
        },
      },
      {
        id: 'a-rate-has-two-ways-up-and-they-compare-oppositely',
        conceptId: 'ratio-and-rate',
        statement:
          'A rate divides two quantities that are not the same kind of thing, so it carries a '
          + 'unit — pence per kilogram — and there are always two of them, each the reciprocal of '
          + 'the other. Both are correct and they answer different questions. What does not '
          + 'survive the swap is the DIRECTION of a comparison: the better buy is the smaller '
          + 'number of pence per kilogram and the larger number of kilograms per pound, because '
          + 'taking reciprocals reverses order on the positives.',
        position: 2,
        /*
         * Untimed for the same read-it-slowly reason as the point above, in its
         * sharpest form here: the error is dividing the wrong way round, and a
         * speed reward would train grabbing whichever division is to hand.
         */
        workedExample: {
          problem:
            'A 3 kg bag costs £7.50 and a 5 kg bag costs £12.00. Decide which is better value, '
            + 'both ways up.',
          subgoals: [
            {
              label: 'Divide price by weight, and keep the unit attached to the answer',
              detail:
                'Working in pence: 750 / 3 = 250 and 1200 / 5 = 240. The unit is pence per '
                + 'kilogram and it is part of the answer rather than decoration — 250 and 240 '
                + 'are comparable only because each is the price of one kilogram. So the 5 kg '
                + 'bag is cheaper per kilogram, by 10p.',
              socratic:
                'The two bags are different sizes, so their prices cannot be compared as they '
                + 'stand. What do you divide by what to make them comparable, and what does the '
                + 'resulting number mean?',
            },
            {
              label: 'Divide the other way, and watch which answer is now the bigger',
              detail:
                '3 / 7.50 = 2/5 and 5 / 12, in kilograms per pound. Over 60 those are 24/60 and '
                + '25/60, so the 5 kg bag is again the better buy — but this time it is the '
                + 'LARGER number. Nothing about the bags changed. The question changed, from '
                + '"what does one kilogram cost" to "what does one pound buy".',
              socratic:
                'You have just found the 5 kg bag better at 240 against 250 — the smaller '
                + 'number. Divide the other way round and it is 5/12 against 2/5, the larger '
                + 'one. Why has the better buy moved from the smaller number to the larger?',
            },
            {
              label: 'Name the reason the direction flipped, which is not about shopping',
              detail:
                'The two rates are reciprocals: 250 pence per kilogram is £2.50 per kilogram, '
                + 'and 1 / 2.50 = 0.4 = 2/5 kilograms per pound. On the positives x ↦ 1/x is '
                + 'decreasing, so it reverses every comparison applied to it — 240 < 250 becomes '
                + '1/240 > 1/250. "Bigger is better" is therefore not a property of a rate at '
                + 'all; it is a property of which way up the rate was written.',
              socratic:
                '250 and 240 turned into 2/5 and 5/12, and the order reversed. What operation '
                + 'took you from the one pair to the other, and what does that operation always '
                + 'do to an inequality between positive numbers?',
            },
            {
              label: 'Check the two answers are one claim rather than two',
              detail:
                'Within a single bag the two rates must multiply to 1, since each is the other '
                + 'reciprocated: 2.50 · 2/5 = 1 and 2.40 · 5/12 = 1. So there is one fact about '
                + 'each bag written two ways, not two facts that happened to agree — which is '
                + 'why only the direction of the comparison needed care, and never the '
                + 'conclusion.',
              socratic:
                'You reached the same conclusion by two different routes. What should one bag\'s '
                + 'price per kilogram and its kilograms per pound multiply to, and do yours?',
            },
          ],
          answer:
            'The 5 kg bag, both ways up. Per kilogram it costs 1200 / 5 = 240p against '
            + '750 / 3 = 250p, so it is the smaller number; per pound it buys 5/12 kg against '
            + '3 / 7.50 = 2/5 kg, which over 60 is 25/60 against 24/60, so it is the larger. The '
            + 'two rates are reciprocals and x ↦ 1/x reverses order on the positives, so the '
            + 'direction of the comparison flips while the conclusion does not.',
        },
      },
      {
        id: 'proportional-is-not-additive-and-zero-is-the-test',
        conceptId: 'ratio-and-rate',
        statement:
          'Scaling a proportional quantity means multiplying by the factor the other one grew '
          + 'by, not adding the difference: tripling the rooms triples the paint. The two '
          + 'readings disagree whenever that factor is not 1, and the disagreement is a number '
          + 'you can compute rather than a matter of taste. Not every relationship is '
          + 'proportional, and the test is what it gives at zero — a proportional one passes '
          + 'through 0, so doubling the input doubles the output, while one with a fixed charge '
          + 'in it does neither.',
        position: 3,
        /*
         * Untimed because it is a decision with an argument behind it, which is
         * the second of the two reasons this subject uses — the same shape as
         * the triangle inequality in `plane-geometry`. The arithmetic carrying
         * the decision is one multiplication and one division, already timed
         * lower down this file.
         */
        workedExample: {
          problem:
            '5 rooms take 8 litres of paint. Find the paint for 15 rooms, then decide whether a '
            + 'taxi fare of £3 plus £2 a mile can be scaled the same way.',
          subgoals: [
            {
              label: 'Find the factor the known quantity grew by',
              detail:
                '15 / 5 = 3, so the rooms tripled. That factor is the whole content of a '
                + 'proportional step: it comes from dividing like by like, so it has no unit '
                + 'attached, and being unit-free is exactly what lets it carry across to a '
                + 'quantity measured in litres.',
              socratic:
                'You know 5 rooms and you want 15. What single number takes you from the one to '
                + 'the other, and why does it have no unit on it?',
            },
            {
              label: 'Multiply by the factor instead of adding the difference',
              detail:
                '8 · 3 = 24 litres. The additive reading notices 10 more rooms and adds 10 to '
                + 'the 8 litres, giving 18 — and the two differ by 6, which is not a rounding '
                + 'disagreement but a different claim about how paint depends on rooms. The same '
                + 'answer comes through the unit rate: 8/5 = 1.6 litres a room, and '
                + '15 · 1.6 = 24.',
              socratic:
                'There really are 10 more rooms than before, and 8 litres did the first 5. So '
                + 'what makes 18 litres the wrong answer?',
            },
            {
              label: 'Test the taxi at zero before scaling it at all',
              detail:
                '5 miles costs 3 + 2 · 5 = £13, and 10 miles costs 3 + 2 · 10 = £23. Doubling '
                + 'the distance did not double the fare: twice 13 is 26, and the shortfall is '
                + 'exactly the £3 that got charged once rather than twice. At zero miles the '
                + 'fare is £3 and not £0, which is the fixed charge showing up in the one place '
                + 'a proportional relationship cannot have anything.',
              socratic:
                'Double the 5-mile fare and compare it with the 10-mile fare. They differ by '
                + '£3 — what is that £3, and what does the fare at zero miles tell you about '
                + 'scaling this one?',
            },
            {
              label: 'State the test as a condition you could check on something else',
              detail:
                'A relationship is proportional when one quantity is a fixed multiple of the '
                + 'other, and its two consequences are equivalent: it gives 0 at 0, and '
                + 'multiplying the input by k multiplies the output by k. Paint passes — 0 rooms '
                + 'take 0 litres — so the factor of 3 was legitimate. The fare fails both, so it '
                + 'has no single rate to be scaled by, and only its per-mile PART does.',
              socratic:
                'Paint could be scaled by a factor and the fare could not. What property does '
                + 'paint have that the fare lacks — and can you put it in a form you could check '
                + 'on a relationship you have not seen yet?',
            },
          ],
          answer:
            '24 litres: the rooms grew by 15 / 5 = 3, so the paint does too, and 8 · 3 = 24 — '
            + 'where the additive reading gives 18, a difference of 6 and a different claim. The '
            + 'fare cannot be scaled: 5 miles is £13 and 10 miles is £23 rather than £26, short '
            + 'by the £3 charged once instead of twice, and £3 at zero miles is what a '
            + 'proportional relationship cannot have.',
        },
      },
    ],
  },
  {
    id: 'percent',
    name: 'Percent',
    subjectId: subject.id,
    scope: {
      id: 'percent',
      label: 'Percent',
      hint: 'percent percentage increase discount',
      /*
       * Carried verbatim from the map node, as the three promotions before this
       * one were, and for their reason: widening a pattern in the same change
       * that adds a concept would move the recognition figure in
       * tests/atlas.mjs on an edit that also moves the concept count, and there
       * would be no way afterwards to say which half did it.
       *
       * It is already title-shaped and the anchor is doing real work. `^percent`
       * rather than the word anywhere, because "percent" appears inside
       * "percentage point of a distribution" and in the names of indices, and
       * neither of those is this concept. The `\b` after the optional "age" is
       * what keeps "Percentile" out: there is no word boundary between the `t`
       * and the `i`, so a quantile article does not read as this concept. That
       * is the one near-miss worth having tested rather than argued, and
       * tests/atlas.mjs tests it.
       */
      match: /^percent(age)?\b/i,
    },
    fidelity: 'checked',
    /*
     * `evaluate` ONLY, and the absence of `justify` is the decision rather than
     * an oversight. The three concepts above this one name `['evaluate',
     * 'justify']`, following a convention that runs to 28 objectives across the
     * build — and zero `justify` tasks exist anywhere in it. An objective naming
     * a kind nothing serves can never be satisfied, which is the "complete but
     * unreachable" failure types.ts warns about arriving one step removed, so
     * `absolute-value` stopped doing it and this follows that instead.
     *
     * The consequence is that each statement below is trimmed to what an
     * `evaluate` task actually evidences. The arguing half of this concept — why
     * the percent settles no amount, why the two reverse readings differ, why
     * equal percentages lose — has not been dropped; it is in the knowledge
     * points and in every subgoal's `socratic`, which is where an unrulable ask
     * belongs when no task kind can carry it.
     */
    objectives: [
      {
        id: 'take-a-percent-of-a-stated-base',
        statement:
          'Convert a percent to the fraction it abbreviates and compute that fraction of a '
          + 'stated base.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'reverse-a-percentage-change',
        statement:
          'Recover the quantity a percentage change was applied TO, given the result, by '
          + 'dividing by the factor — and compute how far that differs from applying the '
          + 'percentage back the other way.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'compose-two-percentage-changes',
        statement:
          'Combine two successive percentage changes by multiplying their factors and compute '
          + 'the net change, including the case where equal rises and falls fail to cancel.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'a-percent-abbreviates-a-fraction-and-needs-a-base',
        conceptId: 'percent',
        statement:
          'Percent is "per hundred", so the symbol supplies a denominator that never appears in '
          + 'the question: 60% is 60/100, which is 3/5, which is 0.6. That makes it a ratio with '
          + 'one term already fixed, and it inherits what a ratio does and does not settle — it '
          + 'fixes a quotient and no amount. 60% of 30 is 18 and 60% of 45 is 27, and a percent '
          + 'with no base attached is not a quantity at all.',
        position: 1,
        /*
         * No `automaticityTarget`. The error this point exists to stop is
         * reading the percent as the amount, which is a misreading, so speed
         * here would reward grabbing the number that is already written down.
         * Same reasoning as the three points above, and the arithmetic
         * underneath is one multiplication and one division that `place-value`
         * already times.
         */
        workedExample: {
          problem:
            '60% of class A passed and 60% of class B passed. A has 30 pupils and B has 45. How '
            + 'many passed in each, and what did the 60% settle on its own?',
          subgoals: [
            {
              label: 'Read the hundred out of the symbol, which is where the fraction comes from',
              detail:
                '60% means 60 per hundred, so it is the fraction 60/100 = 3/5 = 0.6. The '
                + 'denominator is supplied by the sign rather than by the question, which is the '
                + 'whole of what "percent" contributes — once it is written as 3/5 there is '
                + 'nothing left in it that is specific to percentages.',
              socratic:
                'The symbol % stands in for a number that appears nowhere in the question. What '
                + 'number is it, and what does it do to the 60?',
            },
            {
              label: 'Apply the fraction to each base separately, which is two multiplications',
              detail:
                '30 · 3/5 = 18 and 45 · 3/5 = 27. The percent is an operator waiting for '
                + 'something to act on: handed a base it produces an amount, and handed nothing '
                + 'it produces nothing. So the question needed both class sizes and could not '
                + 'have been answered from the 60% for either class.',
              socratic:
                'Why can "60% passed" not be turned into a number of pupils until you are told '
                + 'the class size — and what exactly do you do to the class size once you have '
                + 'it?',
            },
            {
              label: 'Check each against the definition, not the two answers against each other',
              detail:
                '18/30 = 3/5 and 27/45 = 3/5, both dividing through by 6 and by 9. So both '
                + 'answers satisfy the stated 60% while being different numbers, which is the '
                + 'thing a check against the other answer would have flagged as an error. The '
                + 'definition is the only available check, because it is the only thing the '
                + 'question asserted.',
              socratic:
                'Your two answers are 18 and 27, which are not equal. What check shows that both '
                + 'of them are nevertheless 60%?',
            },
            {
              label: 'Read off what the percent never said, which is the point of the question',
              detail:
                '60% is equally true of 18 out of 30, of 27 out of 45 and of 3 out of 5, so it '
                + 'fixed the quotient and left the size open — exactly as 3 : 5 does, because '
                + 'this IS 3 : 5 with the second term written as 100. The base is the second '
                + 'fact and it was needed. Run it the other way and the base alone does no '
                + 'better: 45 pupils is consistent with any number of them passing.',
              socratic:
                '18 out of 30 and 27 out of 45 are both 60%, and so is 3 out of 5. Given that, '
                + 'how much of your answer did the 60% supply, and where did the rest of it come '
                + 'from?',
            },
          ],
          answer:
            '18 and 27. 60% is 60/100 = 3/5, so A gives 30 · 3/5 = 18 and B gives 45 · 3/5 = 27 '
            + '— and both check against the definition, since 18/30 and 27/45 are each 3/5. The '
            + '60% settled only the quotient: it is equally true of 3 out of 5. Each class size '
            + 'is the second fact, and it is what settles the amount.',
        },
      },
      {
        id: 'a-change-is-a-factor-so-reversing-it-is-a-division',
        conceptId: 'percent',
        statement:
          'A change of p percent is a single multiplication: up by 20% is × 6/5, down by 20% is '
          + '× 4/5. Written that way the reverse question answers itself — if the old price was '
          + 'multiplied by 4/5 to give the new one, the old price is the new one DIVIDED by 4/5. '
          + 'Applying the percentage back the other way is a different calculation and gives a '
          + 'different answer, because it takes its 20% of the new price rather than of the old.',
        position: 2,
        /*
         * Untimed for the read-it-slowly reason, in its sharpest form in this
         * concept: the error is multiplying where you should divide, and a speed
         * reward would train reaching for whichever of the two is to hand.
         */
        workedExample: {
          problem: 'A coat costs £84 in a 20%-off sale. What was its price before the discount?',
          subgoals: [
            {
              label: 'Turn the discount into the factor the old price was multiplied BY',
              detail:
                'Taking 20% off leaves 80% behind, so the sale price is the old price × 80/100 = '
                + '× 4/5. This is the move the whole point rests on: a percentage change is one '
                + 'multiplication, not a subtraction performed separately, and until it is '
                + 'written as a factor there is nothing to undo.',
              socratic:
                'The sale took 20% off. What single number was the old price multiplied by to '
                + 'give £84?',
            },
            {
              label: 'Undo a multiplication by dividing, which is what makes the question answerable',
              detail:
                'The old price × 4/5 = 84, so the old price is 84 ÷ 4/5 = 84 · 5/4 = 105. The '
                + 'unknown is the INPUT of a known multiplication, so the inverse operation is '
                + 'division — and dividing by 4/5 is multiplying by 5/4, which is why this is one '
                + 'step rather than a new problem.',
              socratic:
                'You know the old price was multiplied by 4/5 and that the result was £84. Which '
                + 'operation takes you back to the old price?',
            },
            {
              label: 'Price the wrong move, and watch it fail its own test',
              detail:
                'Adding 20% to £84 gives 84 · 6/5 = £100.80. Take 20% off that and you get '
                + '£80.64, not £84 — so the answer does not satisfy the condition the question '
                + 'stated. The reason is the base: the discount was 20% of 105, which is £21, '
                + 'while adding 20% back takes 20% of 84, which is £16.80. Same percentage, '
                + 'different base, and £4.20 of difference.',
              socratic:
                'Adding 20% back to £84 gives £100.80. Take 20% off £100.80 and you do not get '
                + '£84 — so what is different about the two numbers each 20% was taken of?',
            },
            {
              label: 'Check forwards, because forwards is the direction the question defined',
              detail:
                '20% of 105 is 21, and 105 − 21 = 84. That is the only check that uses the fact '
                + 'the question gave, which is why it is the one to run: it re-derives the given '
                + 'from the answer. A check that applied some other percentage to 84 would be '
                + 'testing a claim nobody made.',
              socratic:
                'You have an answer of £105. What single calculation starting from £105 would '
                + 'have to produce £84, and does yours?',
            },
          ],
          answer:
            '£105. A 20% discount multiplies by 4/5, so the old price is 84 ÷ 4/5 = 84 · 5/4 = '
            + '105 — and 20% of 105 is 21, with 105 − 21 = 84, which is the given re-derived. '
            + 'Adding 20% to 84 instead gives £100.80, and 20% off £100.80 is £80.64 rather than '
            + '£84: that move takes its 20% of the sale price (£16.80) where the discount took '
            + 'its 20% of the original (£21).',
        },
      },
      {
        id: 'successive-changes-multiply-so-equal-ones-do-not-cancel',
        conceptId: 'percent',
        statement:
          'Two changes applied in turn multiply their factors, so a 20% rise followed by a 20% '
          + 'fall is × 6/5 then × 4/5, which is × 24/25 — a 4% LOSS, not a return to the start. '
          + 'The order makes no difference, since multiplication commutes. What is asymmetric is '
          + 'the base: the rise was 20% of the smaller number and the fall was 20% of the larger '
          + 'one. The fall that does undo a rise of p percent is the q with those two factors '
          + 'multiplying to 1, and it is always less than p.',
        position: 3,
        /*
         * Untimed because the content is a decision with an argument behind it —
         * the second of the two reasons this subject uses, and the same shape as
         * the point above it. The arithmetic carrying the decision is two
         * multiplications, already timed lower down this file.
         */
        workedExample: {
          problem:
            'A share costs £50, rises 20% in one year and falls 20% the next. Where does it '
            + 'finish, and what single percentage change is that?',
          subgoals: [
            {
              label: 'Turn each change into a factor, which is what lets them go on one line',
              detail:
                'Up 20% is × 6/5 and down 20% is × 4/5. Each change has to be a factor before '
                + 'the two can be combined at all — as amounts they are £10 and £12 and there is '
                + 'no operation that puts those together, because they are measured against '
                + 'different starting prices.',
              socratic:
                'You have two separate percentage changes. What do you turn each one into so '
                + 'that the pair can be combined without going back to the money?',
            },
            {
              label: 'Multiply the factors and read the net change off the product',
              detail:
                '6/5 · 4/5 = 24/25, so the price finishes at 24/25 = 96% of where it started: '
                + 'down 4%. On £50 that is 50 · 6/5 = 60 then 60 · 4/5 = 48, and 48 is indeed '
                + '96% of 50. The order is immaterial — 4/5 · 6/5 is the same 24/25, and £50 '
                + 'falling first gives 40 then rising gives 48 as well.',
              socratic:
                'Your two factors are 6/5 and 4/5. What is their product, and what does a '
                + 'product of 24/25 say about where the price finished?',
            },
            {
              label: 'Find where the loss came from, which is the bases and not the percentages',
              detail:
                'The rise was 20% of £50 = £10, and the fall was 20% of £60 = £12. The same '
                + 'percentage moved the price by £2 more on the way down, and £2 is 4% of £50 — '
                + 'which is the whole of the loss, accounted for exactly. So the 4% is not a '
                + 'residue of the arithmetic; it is the second percentage having a larger base '
                + 'to be taken of.',
              socratic:
                'Both changes were 20%, but one moved the price by £10 and the other by £12. '
                + 'What was each of those 20%s taken of?',
            },
            {
              label: 'State the condition for an undoing, which equal percentages fail',
              detail:
                'To return to the start the two factors must multiply to 1. So a rise of p '
                + 'percent is undone by a fall of q where (1 + p/100)(1 − q/100) = 1, giving '
                + 'q = 100p/(100 + p) — for p = 20 that is 50/3, about 16.7%, and a check '
                + 'confirms it: 6/5 · (1 − (50/3)/100) = 1 exactly. Since 100 + p is always more '
                + 'than 100, q is always less than p, for the reason the subgoal above gives: '
                + 'the fall acts on the larger base. Equal percentages therefore always lose, '
                + 'whatever p is and in whichever order.',
              socratic:
                'A 20% fall did not undo a 20% rise. What would the two factors have had to '
                + 'multiply to — and can you say, before computing it, whether the fall that '
                + 'does undo a rise is more or less than the rise?',
            },
          ],
          answer:
            '£48, which is a 4% fall. Up 20% is × 6/5 and down 20% is × 4/5, so the pair is '
            + '× 24/25 = 96%: 50 → 60 → 48, and 4/5 · 6/5 is the same 24/25, so the order does '
            + 'not matter. The £2 lost is the gap between 20% of £50 = £10 and 20% of £60 = £12, '
            + 'and £2 is 4% of £50. Undoing a 20% rise needs a fall of 100 · 20/120 = 50/3 ≈ '
            + '16.7%, not 20%, and the undoing fall is always the smaller percentage because it '
            + 'is taken of the larger base.',
        },
      },
    ],
  },
  {
    id: 'scientific-notation',
    name: 'Scientific notation and estimation',
    subjectId: subject.id,
    scope: {
      id: 'scientific-notation',
      label: 'Scientific notation and estimation',
      hint: 'scientific notation order of magnitude significant figures estimation',
      /*
       * Carried verbatim from the map node, as the four promotions before this
       * one were, and for their reason: widening a pattern in the same change
       * that adds a concept would move the recognition figure in
       * tests/atlas.mjs on an edit that also moves the concept count, and there
       * would be no way afterwards to say which half did it.
       *
       * It is already title-shaped and all three alternatives are phrases
       * rather than words — "scientific notation", "order of magnitude",
       * "significant figure" — so the `\b` anchor is enough and no `^` is
       * wanted. Unlike `^percent`, none of the three has a near-miss to keep
       * out: there is no longer phrase beginning with "scientific notation"
       * that is about something else, which is why this pattern needed no
       * argument where that one needed a paragraph.
       */
      match: /\b(scientific notation|order of magnitude|significant figure)/i,
    },
    fidelity: 'checked',
    /*
     * `evaluate` ONLY, following `absolute-value` and `percent` rather than the
     * older convention above them that names `justify` alongside it. Zero
     * `justify` tasks exist anywhere in this build, so an objective naming the
     * kind can never be satisfied — the "complete but unreachable" failure
     * types.ts warns about, arriving one step removed.
     *
     * This concept pays less for that restriction than any other in the
     * subject, which is the reason it was selected. Every one of its three
     * points ends in a NUMBER — a quantity written out, a product, a total — so
     * nothing below stands in for anything and the subject's "gradable with no
     * worker" contract holds over all three tasks without a proxy apology.
     *
     * What is NOT rulable here is the one thing the form itself asks for: "put
     * this in scientific notation" wants the PAIR (a, n), and no task kind
     * carries a pair. `transform_to_form` would be the kind and there is no
     * `NamedForm` in forms.ts that can see a power of ten, which is the same
     * mechanism that keeps `sigma-notation` from naming it. So the choosing of
     * a and n is performed in the worked examples, each `evaluate` task rules
     * the number that choice produces, and the questions about WHY the exponent
     * is what it is live in the subgoals' `socratic`.
     *
     * One consequence is worth recording because it is better than the
     * workaround it replaces: `ruleEvaluate` compares exact rationals, so a
     * learner who answers `4 * 10^5` is marked correct against a reference of
     * `400000`. The answers may therefore be given IN the notation being
     * taught, verified rather than assumed — see the task block in tasks.ts.
     */
    objectives: [
      {
        id: 'write-a-quantity-on-a-power-of-ten',
        statement:
          'Convert between a quantity written out in full and the form a × 10ⁿ with '
          + '1 ≤ a < 10, and compute what a mis-counted exponent costs.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'multiply-quantities-in-the-notation',
        statement:
          'Multiply two quantities in scientific notation by multiplying the digit parts and '
          + 'adding the exponents, and compute the result when the product leaves the '
          + 'admissible range and has to be renormalised.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'add-quantities-in-the-notation',
        statement:
          'Add two quantities in scientific notation by first rewriting them on a common power '
          + 'of ten, and compute the total.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'the-exponent-counts-the-shift-not-the-zeros',
        conceptId: 'scientific-notation',
        statement:
          'Scientific notation writes a quantity as a × 10ⁿ with 1 ≤ a < 10, and that single '
          + 'condition on a is what makes the writing unique: 0.0005 is 5 × 10⁻⁴ and nothing '
          + 'else. The exponent counts the PLACES the digits shift to put a\'s units digit where '
          + 'the units belong, which is not the number of zeros on the page — 0.0005 shows three '
          + 'zeros after the point and its exponent is −4. Once two quantities are both in this '
          + 'form the exponents alone order them by size, which is what makes orders of '
          + 'magnitude comparable at a glance.',
        position: 1,
        /*
         * No `automaticityTarget`. The error this point exists to stop is a
         * mis-count of the exponent, so timing it would reward grabbing the
         * zeros that are already visible — the faster reading is the wrong one
         * here, which is the one case where speed actively measures the defect.
         */
        workedExample: {
          problem:
            'Write 0.0005 and 52 000 in scientific notation, say which is larger and by roughly '
            + 'what factor, and work out what counting the zeros after the point rather than the '
            + 'places would have cost on the first one.',
          subgoals: [
            {
              label: 'Fix the digit part first, since the range decides it before n is touched',
              detail:
                'The form demands 1 ≤ a < 10, so a is settled by the digits alone and without '
                + 'reference to the size: 0.0005 has the single significant digit 5, and 52 000 '
                + 'gives 5.2. Neither 0.5 nor 52 is admissible. That is the whole of what the '
                + 'condition buys — one writing per quantity, so two quantities can afterwards '
                + 'be compared on their exponents without being compared on anything else.',
              socratic:
                'The digits of 52 000 could be written as 52, 5.2 or 0.52 times some power of '
                + 'ten, and all three are the same number. What rules two of them out?',
            },
            {
              label: 'Count the shift to the units place, which is where the exponent comes from',
              detail:
                'Getting from 0.0005 to 5 shifts the digits four places, so 0.0005 is 5 divided '
                + 'by 10⁴, that is 5 × 10⁻⁴. Getting from 52 000 to 5.2 shifts four places the '
                + 'other way, so 52 000 = 5.2 × 10⁴. The size of n records how far the digits '
                + 'moved and its sign records which way, and nothing else is encoded in it.',
              socratic:
                'You have written the digit part of 0.0005 as 5. What has to be done to that 5 '
                + 'to get back to the quantity you started with — and how is that recorded as a '
                + 'power of ten?',
            },
            {
              label: 'Settle the zero-count against the place-count, since the two disagree',
              detail:
                '0.0005 shows three zeros between the point and the 5 and its exponent is −4, so '
                + 'the two counts differ — and they differ by one whenever the digit part is a '
                + 'single digit, because the digit itself occupies a place the zeros do not '
                + 'show. Zeros are a fact about how the number is printed; the exponent is a '
                + 'count of places. Settling it by arithmetic rather than by preference: '
                + '5 × 10⁻³ is 0.005, and 5/10³ − 5/10⁴ = 0.0045, which is nine times the '
                + '0.0005 being written.',
              socratic:
                'Counting the zeros after the point gives three and counting places gives four. '
                + 'Rather than deciding which feels right — what number is 5 × 10⁻³, and how far '
                + 'is it from 0.0005?',
            },
            {
              label: 'Read the comparison off the exponents, which is what the form was for',
              detail:
                '5 × 10⁻⁴ against 5.2 × 10⁴: the exponents are −4 and 4, so the second is about '
                + '10⁸ times the first, and the digit parts 5 and 5.2 barely disturb that — '
                + 'exactly 1.04 × 10⁸, since 5.2/5 = 1.04. Written out as 0.0005 and 52 000 the '
                + 'same comparison needs the zeros counted on both sides; in this form it needs '
                + 'one subtraction. That is the sense in which the notation makes orders of '
                + 'magnitude comparable at a glance, and it is why the range condition on a '
                + 'matters: without it the exponents would not be comparable.',
              socratic:
                'Without multiplying anything out, roughly how many times bigger is 5.2 × 10⁴ '
                + 'than 5 × 10⁻⁴ — and which part of each writing did you use to say so?',
            },
          ],
          answer:
            '0.0005 = 5 × 10⁻⁴ and 52 000 = 5.2 × 10⁴. The second is larger by a factor of '
            + '1.04 × 10⁸, read off as 10⁴⁻⁽⁻⁴⁾ = 10⁸ with 5.2/5 = 1.04 correcting it. Counting '
            + 'the three visible zeros instead of the four places would have given 5 × 10⁻³ = '
            + '0.005, ten times too big, and the gap 5/10³ − 5/10⁴ is 0.0045 — nine times the '
            + 'quantity being written, so the mis-count is not a rounding matter.',
        },
      },
      {
        id: 'multiplying-adds-the-exponents-and-may-need-renormalising',
        conceptId: 'scientific-notation',
        statement:
          'A product in this notation splits into two independent pieces, because '
          + '(a × 10ᵐ)(b × 10ⁿ) is only a reordering of a product: the digit parts multiply and '
          + 'the exponents ADD. Adding rather than multiplying them is the step to get right — '
          + '10⁴ · 10³ is 10⁷, not 10¹². The result can then leave the form, since ab may reach '
          + '10 or more: 5 × 10⁴ times 4 × 10³ is 20 × 10⁷, which is the right number written '
          + 'the wrong way, and renormalising moves one factor of ten out of the digit part and '
          + 'into the exponent to give 2 × 10⁸.',
        position: 2,
        workedExample: {
          problem:
            'A machine stamps 5 × 10⁴ parts a day, and each part carries 4 × 10³ grains of alloy '
            + 'powder. How many grains does a day\'s run use? Give the answer in scientific '
            + 'notation.',
          subgoals: [
            {
              label: 'Separate digits from powers, which turns one hard product into two easy ones',
              detail:
                '(5 × 10⁴)(4 × 10³) can be reordered as (5 · 4) × (10⁴ · 10³), because '
                + 'multiplication does not care about order. So the digit parts and the powers '
                + 'never interact: one multiplication of two small numbers and one question '
                + 'about exponents, in place of multiplying 50 000 by 4 000.',
              socratic:
                'You have four things multiplied together: 5, 10⁴, 4 and 10³. Which two belong '
                + 'together, and what does grouping them that way let you avoid doing?',
            },
            {
              label: 'Add the exponents, because a power of ten counts factors of ten',
              detail:
                '10⁴ · 10³ is four factors of ten multiplied by three more, which is seven '
                + 'factors of ten: 10⁷. The '
                + 'exponents add because they are counts of the same factor. Multiplying them '
                + 'would give 10¹², and the check that it cannot be right is available without '
                + 'any arithmetic: 10⁴ · 10³ is smaller than 10⁴ · 10⁴ = 10⁸, so no answer with '
                + 'an exponent above 8 is possible.',
              socratic:
                'Write 10⁴ · 10³ out as a string of tens multiplied together and count them. '
                + 'Does adding 4 and 3 give that count, or does multiplying them?',
            },
            {
              label: 'Notice the digit part has left the admissible range',
              detail:
                '5 · 4 = 20, and 20 is not in 1 ≤ a < 10, so 20 × 10⁷ is the right quantity in '
                + 'the wrong form. Nothing has gone wrong arithmetically at this stage and the '
                + 'number needs no correction — the only thing outstanding is which of several '
                + 'equal writings is the standard one. Distinguishing those two situations is '
                + 'the point of this step.',
              socratic:
                'Your answer so far is 20 × 10⁷. Is that the wrong number, or the right number '
                + 'written the wrong way — and what would tell you which?',
            },
            {
              label: 'Move one factor of ten from the digit part into the exponent',
              detail:
                '20 × 10⁷ = 2 × 10 × 10⁷ = 2 × 10⁸. The digit part is divided by ten and the '
                + 'exponent rises by one, so the quantity is unchanged — which is the check: '
                + '20 × 10⁷ and 2 × 10⁸ are both 200 000 000. Dropping the spare ten instead of '
                + 'passing it across gives 2 × 10⁷, ten times too small, and that is the error '
                + 'this step exists to prevent rather than a hypothetical one.',
              socratic:
                'You need to turn the 20 into a 2, which divides it by ten. What must happen to '
                + 'the power of ten so that the quantity you are writing does not change?',
            },
          ],
          answer:
            '2 × 10⁸ grains, that is 200 000 000. The digit parts give 5 · 4 = 20 and the powers '
            + 'give 10⁴ · 10³ = 10⁷, so the product is 20 × 10⁷; the digit part is outside '
            + '1 ≤ a < 10, and moving one factor of ten across gives 2 × 10⁸. Multiplying the '
            + 'exponents instead of adding them would have given 20 × 10¹², and dropping the '
            + 'carried ten rather than passing it to the exponent would have given 2 × 10⁷.',
        },
      },
      {
        id: 'adding-needs-a-common-power-of-ten',
        conceptId: 'scientific-notation',
        statement:
          'Addition has no rule like the product\'s, and the reason is that the digit parts of '
          + '7 × 10⁵ and 4 × 10⁴ are counts of different units — hundred-thousands in one case '
          + 'and ten-thousands in the other. Putting both on the SAME power of ten is what makes '
          + 'them addable, and then the digit parts add while the shared exponent factors out '
          + 'unchanged: 7 × 10⁵ + 4 × 10⁴ = 7 × 10⁵ + 0.4 × 10⁵ = 7.4 × 10⁵. This is the '
          + 'column-alignment rule of written addition restated in the other notation, and what '
          + 'it guards against is adding 7 and 4 to get 11 × 10⁵.',
        position: 3,
        workedExample: {
          problem:
            'One reservoir holds 7 × 10⁵ cubic metres and a second holds 4 × 10⁴. What do the '
            + 'two hold together, in scientific notation?',
          subgoals: [
            {
              label: 'Ask what each digit part counts, which is why they cannot simply be added',
              detail:
                'The 7 counts units of 10⁵ and the 4 counts units of 10⁴, so they are counts of '
                + 'different-sized units: seven hundred-thousands and four ten-thousands. Adding '
                + '7 and 4 would add a count of one thing to a count of another, which is the '
                + 'same objection that stops you adding the 7 of 0.7 to the 4 of 40 and getting '
                + '11 of anything.',
              socratic:
                'The two digit parts here are 7 and 4. Before adding them — what is each one a '
                + 'count OF, and are those the same unit?',
            },
            {
              label: 'Rewrite one of them on the other\'s power of ten',
              detail:
                '4 × 10⁴ = 0.4 × 10⁵: the digit part is divided by ten and the exponent raised '
                + 'by one, which is the quantity-preserving move from the previous point run in '
                + 'the other direction. Both terms are now counts of 10⁵, which is what the '
                + 'addition needs. Rewriting the larger one downward works equally well — '
                + '7 × 10⁵ = 70 × 10⁴, giving 74 × 10⁴ — and the two routes agree, because the '
                + 'choice of shared exponent is a choice of unit and not of answer.',
              socratic:
                'You want both quantities written as some number of 10⁵. What is 4 × 10⁴ as a '
                + 'number of 10⁵, and what did you do to the 4 to keep the quantity the same?',
            },
            {
              label: 'Add the digit parts and factor the shared power out',
              detail:
                '7 × 10⁵ + 0.4 × 10⁵ = (7 + 0.4) × 10⁵ = 7.4 × 10⁵. The exponent is common to '
                + 'both terms so it comes out as a factor, and it is not added to anything — '
                + 'adding exponents is what a PRODUCT does, and importing that habit here is the '
                + 'second way this calculation goes wrong. 7.4 is already in 1 ≤ a < 10, so no '
                + 'renormalising is needed this time.',
              socratic:
                'Both terms are now a number of 10⁵. What does taking the 10⁵ out as a common '
                + 'factor leave you with — and does the exponent itself change?',
            },
            {
              label: 'Check against the written-out numbers, the one independent check available',
              detail:
                '700 000 + 40 000 = 740 000, and 7.4 × 10⁵ is 740 000. The check earns its place '
                + 'because the plausible error produces a plausible-looking answer: adding the '
                + 'digit parts unaligned gives 11 × 10⁵ = 1 100 000, which is too big by '
                + '360 000, nearly half again the true total. It also has a tell — a digit part '
                + 'of 11 is outside the admissible range, so the form itself reports the error '
                + 'before any arithmetic does.',
              socratic:
                'Write both quantities out in full and add them. Does your 7.4 × 10⁵ agree — and '
                + 'what is there about the answer 11 × 10⁵ that the form alone rules out?',
            },
          ],
          answer:
            '7.4 × 10⁵ cubic metres, that is 740 000. The exponents differ, so one term is '
            + 'rewritten first: 4 × 10⁴ = 0.4 × 10⁵, and then 7 × 10⁵ + 0.4 × 10⁵ = 7.4 × 10⁵. '
            + 'Going via 10⁴ instead gives 70 × 10⁴ + 4 × 10⁴ = 74 × 10⁴, the same quantity. '
            + 'Adding the digit parts without aligning them would have given 11 × 10⁵ = '
            + '1 100 000, too big by 360 000, and its digit part of 11 is outside the range the '
            + 'form allows.',
        },
      },
    ],
  },
]

/**
 * The edges.
 *
 * `place-value` is the only root, and that is a real claim rather than an
 * artefact of where the authoring stopped: the written algorithms for addition
 * and multiplication *are* statements about the places, so there is nothing to
 * explain about them to somebody for whom 4073 is four unrelated symbols.
 *
 * The three concepts above `integer-arithmetic` are deliberately siblings
 * rather than a chain. None of them needs either of the others — reading
 * 2 + 3·4 does not require signed numbers, and divisibility does not require
 * brackets — and chaining them to make the curriculum tidier would gate a
 * learner behind something their next problem does not use. It also matters for
 * the session: three open concepts is the first point at which `assemble` fills
 * a set of 8 rather than stopping at one concept's cap of 3.
 */
const EDGES: ConceptEdge[] = [
  {
    id: 'place-value->integer-arithmetic',
    from: 'place-value',
    to: 'integer-arithmetic',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
  },
  {
    id: 'integer-arithmetic->order-of-operations',
    from: 'integer-arithmetic',
    to: 'order-of-operations',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
  },
  {
    id: 'integer-arithmetic->negative-numbers',
    from: 'integer-arithmetic',
    to: 'negative-numbers',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
  },
  {
    id: 'integer-arithmetic->divisibility',
    from: 'integer-arithmetic',
    to: 'divisibility',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
  },
  /*
   * Fractions rest on both, and on different parts of each: divisibility is
   * what makes a common denominator findable and a cancellation visible, and
   * signed numbers are what make a negative fraction behave.
   *
   * The edge into `combining-rational` is NOT here — that endpoint is in
   * another authored subject, so it lives in the area's `links`. See
   * atlas-foundations.ts.
   */
  /**
   * THE ONE EDGE THAT CAME DOWN OFF THE MAP WITH `absolute-value`, AND THE
   * SMALLEST A PROMOTION OUT OF THAT AREA CAN BE.
   *
   * The node declared `needs: ['negative-numbers']` and nothing else, so this
   * is the whole of what the promotion stranded. `negative-numbers` is a
   * concept of THIS subject, so the edge has an owner here and
   * `algebra-foundations` needed no `links` entry — the cheap shape for the
   * fifth time in this file, and at one edge rather than two it is the floor
   * for it. A node with no `needs` at all would be a root of the whole map,
   * which is a much stronger claim than this concept makes.
   *
   * It is a real gate and the sharpest one in the subject, because the
   * prerequisite is not merely used — it is the thing the concept is most
   * confusable with. The second knowledge point is entirely about −x at a
   * negative x, so a learner who is not already fluent that −(−5) = 5 cannot
   * read the branch |x| = −x as anything but a contradiction. The signed
   * arithmetic has to be settled first or the definition looks broken.
   *
   * THE EDGE POINTING THE OTHER WAY WAS LEFT ALONE, as the rule says, and it is
   * the only one there is: `absolute-value-equations` names this concept in its
   * own `needs`, that node STAYED in `algebra-foundations`, so it still
   * DECLARES the edge and owns it, and `composeAtlas` resolves it across the
   * file boundary. Checked on the node rather than assumed, along with its
   * `confusedWith` and `exercises` — both empty, so nothing was stranded
   * silently. The `confusedWith` check is the one worth naming: `expandEdges`
   * turns one into an `interferes_with`, deleting the declaring node deletes
   * the edge, and no suite goes red because interference constrains selection
   * rather than gating.
   */
  {
    id: 'negative-numbers->absolute-value',
    from: 'negative-numbers',
    to: 'absolute-value',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'The branch |x| = −x is only ever used where x is negative, so the whole of the second '
      + 'knowledge point is the claim that −(−5) is 5. A learner who is not already sure of that '
      + 'reads the definition of absolute value as a contradiction rather than as a rule.',
  },
  {
    id: 'divisibility->fraction-arithmetic',
    from: 'divisibility',
    to: 'fraction-arithmetic',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
  },
  {
    id: 'negative-numbers->fraction-arithmetic',
    from: 'negative-numbers',
    to: 'fraction-arithmetic',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
  },

  /**
   * THE EDGE THAT CAME DOWN OFF THE MAP WITH `prime-factorisation`.
   *
   * The map node declared `needs: ['divisibility']` and that `needs` left the
   * area when the node did — the trap atlas-foundations.ts records twice
   * already. Both endpoints are authored in THIS subject, so unlike the
   * `gcd-and-lcm → fraction-arithmetic` case it has somewhere to live here
   * rather than in the area's `links`.
   *
   * It is also a real gate and not bookkeeping: every step of a trial division
   * is the question "does this prime go in", which is the whole of
   * `divisibility`. Factoring without the tests is guessing.
   */
  {
    id: 'divisibility->prime-factorisation',
    from: 'divisibility',
    to: 'prime-factorisation',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
  },

  /**
   * `divisibility → division-algorithm`, THE HALF OF THE PROMOTED NODE'S OWN
   * `needs` THAT HAD SOMEWHERE TO GO.
   *
   * The thirty-ninth promotion took `division-algorithm` off `number-theory`,
   * where it declared `needs: ['divisibility', 'proof-techniques']`. Those two
   * went different ways and the split is the ordinary case rather than a
   * complication: `divisibility` is authored HERE, so the edge is a plain
   * `prerequisite` in this file; `proof-techniques` is authored in
   * `methods-of-proof`, so that edge could not come here at all — an authored
   * ontology's edges may only name concepts it contains — and it is now the first
   * `links` entry `number-theory` has ever held.
   *
   * It is a real gate rather than bookkeeping, and the direction is the one worth
   * checking. `divisibility` is the case r = 0 asked of one pair of numbers;
   * `division-algorithm` is the claim that the leftover always exists, is unique,
   * and lies in 0 ≤ r < b. A learner who cannot divide 1274 by 7 and read the
   * remainder has nothing for the window to be a condition ON, so the general
   * statement would be a sentence about a move they have not made.
   *
   * ── AND `division-algorithm => divisibility` IS DECLINED, WHICH MAKES FOUR ──
   *
   * This file has now refused four `encompasses` proposals and accepted one, on
   * the rule `absolute-value => negative-numbers` was admitted under: a credit
   * edge is a claim about what PRACTISING exercises, measured against the tasks
   * actually shipped, not against what the concept is about. The claim here would
   * be that answering this concept's problems exercises divisibility, and it is
   * true of six of the nine and false of three:
   *
   *  - Six tasks evaluate `n - p*k`, which is a multiplication and a subtraction
   *    performed to read a remainder — `divisibility`'s own first worked example,
   *    "Divide and watch the remainder", almost verbatim.
   *  - `division-reassembles-the-dividend-1` evaluates `p*k + r`. That is the
   *    division run BACKWARDS, and a learner who answers it has multiplied and
   *    added without asking any divisibility question at all.
   *  - `the-negated-remainder-is-the-complement-1` evaluates `p - r` at 7 and 3.
   *    There is no division in it.
   *  - `an-incomplete-split-leaves-b-minus-c-forms-1` evaluates `p - c` at 12 and
   *    6. Likewise none.
   *
   * Three out of nine is a wider miss than the three the file has already refused
   * at one out of three, so the edge is not added. The practical cost is named
   * rather than waved at: a learner who has just worked through this concept WILL
   * have exercised divisibility on two thirds of what they did, and the scheduler
   * will nonetheless bring it due as though untouched. Reshaping the three tasks
   * to make the edge pass is the move this file does not make — the tasks are
   * chosen for what they teach, and a credit edge bought by weakening them would
   * be the measurement arranging its own result.
   */
  {
    id: 'divisibility->division-algorithm',
    from: 'divisibility',
    to: 'division-algorithm',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
  },

  /**
   * THE TWO EDGES THAT CAME DOWN OFF THE MAP WITH `gcd-and-lcm`, FROM OPPOSITE
   * DIRECTIONS.
   *
   * The first is the node's own `needs: ['prime-factorisation']`, stranded by
   * the promotion the way `prime-factorisation`'s own `needs` was one block up.
   * It is a real gate: every move in this concept is a question asked of a
   * factorisation, and there is nothing to take a minimum of until both
   * numbers have one.
   *
   * The second did NOT come off the node. It was
   * `NUMBER_AND_ARITHMETIC.links`, declared there when `fraction-arithmetic`
   * was authored because at that point it crossed from a map node to an
   * authored concept and had nowhere else to live. Promoting this node gives it
   * somewhere: both endpoints are authored in THIS subject now, so the area no
   * longer owns either end of it. Moving it matters for more than tidiness —
   * `links` only reaches the composed `MATHEMATICS`, so while the edge lived
   * there the standalone arithmetic subject, which is `ONTOLOGIES[0]` and what
   * `assemble` is handed by default, did not know that fractions rest on this.
   * Now it does, and the gate bites in the session a cold account is served.
   *
   * Its `because` is carried verbatim as `rationale` rather than reworded,
   * since it is the same claim about the same pair.
   */
  {
    id: 'prime-factorisation->gcd-and-lcm',
    from: 'prime-factorisation',
    to: 'gcd-and-lcm',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
  },
  {
    id: 'gcd-and-lcm->fraction-arithmetic',
    from: 'gcd-and-lcm',
    to: 'fraction-arithmetic',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'A common denominator is a common multiple and a cancellation is a common factor, so '
      + 'both halves of fraction arithmetic are gcd and lcm wearing different hats.',
  },

  /**
   * BOTH EDGES THAT CAME DOWN OFF THE MAP WITH `euclidean-algorithm`, AND THE
   * FIRST PROMOTION IN THIS FILE THAT STRANDED NOTHING AT ALL.
   *
   * The node declared `needs: ['division-algorithm', 'gcd-and-lcm']` and both of
   * those are authored concepts of THIS subject, so both edges have an owner
   * here and `number-theory` needed no new `links` entry in either direction.
   * Every previous promotion into this file sent at least one edge somewhere
   * else — `division-algorithm` one promotion ago sent `proof-techniques` to the
   * area's `links`, which is the entry that area still holds. This one sent
   * nothing anywhere.
   *
   * THAT IS WHAT MAKES THEM THE EDGES A CARELESS EDIT DELETES WITHOUT TRACE,
   * which is the hazard `real-number-line`'s block two screens down names for
   * the same shape: there is no `links` entry anywhere carrying either of these,
   * so nothing outside this list mentions them except a comment. Both are
   * asserted by name in tests/atlas.mjs rather than by a count of this list.
   *
   * AND THE EDGE THAT WAS DECLARED AT THE FAR END NEEDED NOTHING DOING TO IT.
   * `modular-arithmetic` is still a node of `number-theory` and declares
   * `needs: ['euclidean-algorithm', 'relations']` itself, so `composeAtlas`
   * resolves it untouched — an edge is owned by the node that DECLARES it, and
   * promoting the far end strands only the departing node's own `needs`. What
   * DID change without anybody editing it is the gate: `gatingPrerequisitesOf`
   * used to walk through this empty node down to `division-algorithm` and
   * `gcd-and-lcm`, and now stops here. Three names became two, which is a
   * genuine tightening and is asserted as a measured before-and-after rather
   * than described.
   */
  {
    id: 'division-algorithm->euclidean-algorithm',
    from: 'division-algorithm',
    to: 'euclidean-algorithm',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'Every step of the algorithm is one division with remainder, and the reason the steps run '
      + 'out is that the window 0 ≤ r < b makes each remainder non-negative and strictly smaller '
      + 'than the last. So the theorem below supplies both the move and the guarantee that the '
      + 'move terminates.',
  },
  {
    id: 'gcd-and-lcm->euclidean-algorithm',
    from: 'gcd-and-lcm',
    to: 'euclidean-algorithm',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'The algorithm computes a gcd, so the concept that says what a gcd IS has to come first — '
      + 'and the first worked example checks its answer of 12 against the 12 the factorisation '
      + 'route reaches for the same pair, which is unreadable to a learner who has not seen that '
      + 'route.',
  },

  /*
   * AND NO `euclidean-algorithm => gcd-and-lcm` EDGE, WHICH IS A DELETION, AND
   * `exercises` IS A THIRD SILENT STRANDING THE CHECKLIST DOES NOT NAME.
   *
   * The map node declared `exercises: ['gcd-and-lcm']`, and `expandEdges` in
   * atlas.ts turns that into exactly this `encompasses` edge. It left with the
   * node and is not restated. Two things are worth separating here.
   *
   * THE MECHANISM FIRST. `confusedWith` is the well-documented stranding no
   * suite catches, and this file and atlas-structures.ts both check it on every
   * promotion. `exercises` is the same hazard and had not been written down:
   * `expandEdges` handles all three of a node's edge-bearing fields, so
   * promoting a node silently deletes its `encompasses` edges too, and nothing
   * goes red because `encompasses` governs credit propagation rather than
   * gating. Deleting one for a GOOD reason and losing one by accident look
   * identical in every suite. There is precedent for the decision but not for
   * the warning: `gcd-and-lcm` itself arrived carrying
   * `exercises: ['prime-factorisation']` and that edge was declined on the same
   * argument, which is in this list a few screens up.
   *
   * NOW THE DECISION. `MapNode.exercises` is "a claim about the mathematics
   * rather than about the material", and as mathematics it is unarguable — the
   * algorithm's output IS a gcd. An authored `encompasses` edge is the other
   * thing: a claim about what PRACTISING exercises, measured against the tasks
   * actually shipped. Measured that way it fails, and it fails for the reason
   * this concept EXISTS:
   *
   *   `gcd-and-lcm`'s three points are the minimum and maximum exponent of each
   *   prime, the identity gcd · lcm = a · b, and putting fractions over an lcm.
   *   Not one of the nine tasks here takes a minimum of two exponents, uses the
   *   product identity, or touches an lcm at all — and an lcm is a third of that
   *   concept and the whole of its third point. The two routes to a gcd share
   *   their ANSWER and share none of their work, which is what the first point's
   *   last subgoal is about. So the edge is not a shortfall in the asks; it is
   *   the concept's own thesis stated as an edge decision.
   *
   * An edge here would hand out credit for the factorisation route on evidence
   * containing none of it, and the cost lands on the learner as a concept that
   * stops coming due while still being weak.
   *
   * AND NO `euclidean-algorithm => division-algorithm` EITHER, which is the
   * tempting one and was measured rather than assumed. Five of the nine tasks
   * evaluate `n - p*k`, which is that concept's own formula, so the claim is
   * much stronger than the one above. It still misses: the four tasks on the
   * second point evaluate `a*x + b*y` and contain no division whatever. The
   * standard this file set with `absolute-value => negative-numbers` is that
   * there must be no way to answer ANY task without doing the other concept's
   * work — four of nine is not that, and the four are named here rather than
   * reshaped, which is the discipline `division-algorithm` recorded when it
   * declined its own `encompasses` edge at three of nine.
   *
   * NO `interferes_with` EITHER, AND IT WAS CHECKED BEFORE THE NODE WAS
   * DELETED. The node declared no `confusedWith`, so nothing was stranded. The
   * plausible pair is `euclidean-algorithm ~ gcd-and-lcm` — a learner can
   * certainly confuse the gcd with the route to it — and it is declined on the
   * rule this file states beside `absolute-value ~ negative-numbers`: these two
   * are in a PREREQUISITE relation, so the sensible session is often exactly the
   * one an interference would forbid, and inventing a new editorial claim during
   * a promotion is the thing a promotion should not do silently. The
   * misconception is addressed where it belongs, in the first point's last
   * subgoal, which puts the two routes side by side and says which steps they
   * share. If somebody wants the edge it belongs in its own change with its own
   * argument.
   */

  /**
   * BOTH EDGES THAT CAME DOWN OFF THE MAP WITH `roots-and-irrationals`, AND
   * BOTH BELONG HERE.
   *
   * The map node declared `needs: ['prime-factorisation', 'fraction-arithmetic']`
   * and that `needs` left the area with it. This is the first promotion out of
   * that area where BOTH stranded edges land in this subject with nothing left
   * over for `links` — `prime-factorisation` needed one edge restated here,
   * `gcd-and-lcm` needed one here and one moved in, and this one needs two
   * here and no change to the area at all beyond the node's own removal.
   *
   * Both are real gates rather than bookkeeping, and they gate different
   * halves of the concept:
   *
   *  - `prime-factorisation` is the whole method. Every move here reads
   *    exponents off a factorisation — testing an nth power, dividing the
   *    exponents to build the root, pulling out the largest square — and the
   *    irrationality proof is unique factorisation applied twice. There is
   *    nothing to do here at all without it.
   *  - `fraction-arithmetic` is less obvious and still necessary. The concept
   *    is ABOUT the boundary of the rationals, and a learner who cannot
   *    compute with a ratio cannot be shown that something is not one: the
   *    proof squares a/b and compares, the one exactly-rational root of a
   *    non-integer is √(49/16) = 7/4, and the square-free part is reached by a
   *    division. "Not a fraction" is not a statement somebody can receive
   *    before fractions.
   *
   * Edges pointing the other way were left alone and resolve in `composeAtlas`:
   * `real-number-line` and `pythagoras` both named this concept in their own
   * `needs` and both were map nodes at the time, and the two `links` in
   * `ALGEBRA_FOUNDATIONS` that run from here to `quadratic-formula` and
   * `rational-exponents` stay where they are, because those endpoints are
   * authored in OTHER subjects and an ontology's edges may only name concepts
   * it contains.
   *
   * Both of those into-edges have since moved, in opposite directions, which
   * is the clearest pair in the file for the rule that where a stranded edge
   * goes is decided by which FILE the other endpoint ended up in.
   * `pythagoras` was authored into `plane-geometry`, so its edge became the
   * second entry in `EUCLIDEAN_GEOMETRY.links`. `real-number-line` was
   * authored into THIS subject, so its edge is two blocks below as an ordinary
   * prerequisite. Same promotion shape, different home, because one landed in
   * this file and the other did not.
   */
  {
    id: 'prime-factorisation->roots-and-irrationals',
    from: 'prime-factorisation',
    to: 'roots-and-irrationals',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
  },
  {
    id: 'fraction-arithmetic->roots-and-irrationals',
    from: 'fraction-arithmetic',
    to: 'roots-and-irrationals',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'The concept exists to show that a number need not be a ratio, which is not a claim a '
      + 'learner can receive before they can compute with one — the proof squares a/b, and the '
      + 'one root here that is exactly rational is a root of a fraction.',
  },

  /**
   * BOTH EDGES THAT CAME DOWN OFF THE MAP WITH `decimal-representation`, AND
   * BOTH BELONG HERE — THE SAME SHAPE AS `roots-and-irrationals` ABOVE.
   *
   * The map node declared `needs: ['fraction-arithmetic', 'prime-factorisation']`
   * and that `needs` left the area with the node, so both are restated here and
   * the area needed no change beyond the removal itself. Second promotion out of
   * `NUMBER_AND_ARITHMETIC` for which that is true.
   *
   * Both are real gates, and the second one is the whole reason this concept
   * could be written next:
   *
   *  - `prime-factorisation` DECIDES the concept's central question. A fraction
   *    terminates exactly when its denominator has no prime but 2 and 5, which
   *    is a statement about a factorisation and about nothing else — 10ⁿ is
   *    2ⁿ · 5ⁿ, so a denominator divides a power of ten only by being built out
   *    of the same two primes. Without the factorisation there is no test, only
   *    dividing and waiting.
   *  - `fraction-arithmetic` is what makes that test APPLICABLE rather than
   *    merely true. The denominator it must be applied to is the REDUCED one,
   *    and a learner who cannot cancel sees the 7 in 7/56 and concludes it
   *    recurs. It is 1/8 and it stops after three places. The gate is on the
   *    first move of the first worked example, not on background knowledge.
   *
   * Edges pointing the other way were left alone and resolve in `composeAtlas`:
   * `percent`, `real-number-line` and `scientific-notation` each named this
   * concept in their own `needs` and all three were map nodes — in
   * `NUMBER_AND_ARITHMETIC` when this was written, and in `algebra-foundations`
   * since those two areas merged. Because all three STAYED, nothing had to move
   * into that area's `links` — see the note there.
   *
   * Two of the three still are. `real-number-line` was authored into this
   * subject, so the edge it declared is no longer resolved across a file
   * boundary at all — it is one block below, as a plain prerequisite. A list of
   * surviving into-edges is a list of FUTURE stranded edges, which is the
   * correction this file and atlas-foundations.ts have now each had to make
   * twice.
   */
  {
    id: 'prime-factorisation->decimal-representation',
    from: 'prime-factorisation',
    to: 'decimal-representation',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'Termination is a question about the denominator\'s factorisation and not about its size: '
      + 'a denominator divides some 10ⁿ = 2ⁿ · 5ⁿ exactly when it is built from 2s and 5s alone.',
  },
  {
    id: 'fraction-arithmetic->decimal-representation',
    from: 'fraction-arithmetic',
    to: 'decimal-representation',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'The test applies to the reduced denominator, so cancelling comes first — 7/56 looks like '
      + 'it recurs and is 1/8, which stops after three places.',
  },

  /**
   * BOTH EDGES THAT CAME DOWN OFF THE MAP WITH `real-number-line`, AND BOTH
   * BELONG HERE — THE THIRD CONSECUTIVE PROMOTION OF THAT SHAPE.
   *
   * The map node declared `needs: ['roots-and-irrationals', 'decimal-representation']`
   * and that `needs` left the area with the node. Both endpoints are concepts
   * of THIS subject, so both are restated here and `algebra-foundations` needed
   * no change beyond the removal itself — the same as `roots-and-irrationals`
   * and `decimal-representation` before it.
   *
   * It is worth saying why the cheap shape holds: a node's prerequisites were
   * all authored into ONE file, which happened three times running because this
   * subject was being written out of a single area from the bottom up.
   *
   * THIS PARAGRAPH THEN PREDICTED THE RUN WOULD END AT THREE, AND IT WAS
   * WRONG — the twelfth promotion is a fourth cheap one. The claim was that
   * `ratio-and-rate` "rests on `fraction-arithmetic` alone and would be a
   * fourth, but `percent` and `word-problems` each rest on it from inside the
   * area, so promoting it strands an incoming edge into `links`". The second
   * half does not follow from the first, and the error is worth keeping on the
   * record because it is the edge rule applied backwards.
   *
   * An edge is owned by the node that DECLARES it. `percent` and
   * `word-problems` are the declaring ends and they STAYED in
   * `algebra-foundations`, so each still owns its edge and `composeAtlas`
   * resolves it against the authored concept. A dependent staying put is
   * exactly what keeps an edge local — it is a dependent LEAVING, or an
   * endpoint that was never in the area, that costs a `links` entry. All eight
   * entries in `algebra-foundations.links` have both ends outside the area,
   * which is the shape of the rule rather than a coincidence.
   *
   * So the cheapness was neither the branch's nor the subject's: it is a
   * property of where a departing node's OWN prerequisites live, which is what
   * `EUCLIDEAN_GEOMETRY`'s comment reaches by the same route and states
   * correctly.
   *
   * Both are real gates, and they gate the two halves of the concept that this
   * file's header describes as the two things its prerequisites each stop one
   * step short of:
   *
   *  - `roots-and-irrationals` supplies the only numbers the concept is about.
   *    Without it there is no reason to believe any expansion fails to
   *    terminate or recur, so the whole concept would be about an empty case —
   *    and its exponent test is what the first point invokes to say that √7's
   *    expansion does not stop, and what the third point invokes to rule out
   *    r² = 2.
   *  - `decimal-representation` supplies the classification the concept works
   *    in the gap of. It establishes that a fraction's expansion terminates or
   *    recurs, which is what turns "neither" into "not a fraction" rather than
   *    into "not yet finished". Its align-and-subtract method is also used
   *    directly, in the second point, to show that 0.4999… is 0.5.
   *
   * Edges pointing the other way were left alone and resolve in `composeAtlas`:
   * `linear-inequalities` names this concept in its own `needs` and is still a
   * map node of `algebra-foundations`, and the `links` entry in
   * `EUCLIDEAN_GEOMETRY` running from here to `cartesian-plane` stays where it
   * is — that endpoint is authored in `vectors-and-independence`, and an
   * ontology's edges may only name concepts it contains. What changed for that
   * entry is its REASON and not its home: it used to cross from a map node to
   * an authored concept, and now it crosses between two authored concepts in
   * different subjects. The note beside it in atlas-foundations.ts says so.
   */
  {
    id: 'roots-and-irrationals->real-number-line',
    from: 'roots-and-irrationals',
    to: 'real-number-line',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'The concept exists to say where the numbers that are not fractions sit, which is not a '
      + 'question somebody has before they have been shown that any such number exists — and the '
      + 'exponent test is what both the first and third points invoke by name.',
  },
  {
    id: 'decimal-representation->real-number-line',
    from: 'decimal-representation',
    to: 'real-number-line',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'That every fraction either terminates or recurs is what makes "neither" mean "not a '
      + 'fraction" instead of "not finished yet", so the classification has to be in hand before '
      + 'an expansion can be read as evidence about the number it names.',
  },

  /**
   * THE TWELFTH PROMOTION'S ONE STRANDED EDGE, AND IT IS THE CHEAP SHAPE — SO
   * THE PARAGRAPH ABOVE PREDICTING OTHERWISE WAS WRONG, AND IS CORRECTED THERE.
   *
   * `ratio-and-rate` declared exactly one `needs`, `fraction-arithmetic`, and
   * that concept is in THIS file, so the stranded edge has an owner here and
   * crosses no subject boundary. `algebra-foundations` needed no `links` entry
   * for the departure, which makes this the fourth cheap case in this subject
   * rather than the first expensive one.
   *
   * It is a real gate rather than a formality. Both of the first two knowledge
   * points turn on comparing two quotients — 90/150 against 3/5 in the first,
   * and 2/5 against 5/12 over a common denominator of 60 in the second — so a
   * learner who cannot yet put two fractions over one denominator cannot check
   * either answer. The prerequisite is used, not merely cited.
   *
   * Edges pointing the OTHER way were left alone and resolve in `composeAtlas`,
   * which is the half the paragraph above got backwards. `percent` and
   * `word-problems` both name this concept in their own `needs` and are both
   * still map nodes of `algebra-foundations`, so the DECLARING end of each edge
   * is still a node of that area and still owns it. `links` is for an edge
   * NEITHER of whose owners is a node of the area, which is why all eight
   * entries there have both ends outside it.
   *
   * The `links` entry in `EUCLIDEAN_GEOMETRY` running from here to `similarity`
   * stays where it is, for the reason it has always had: `similarity` is
   * authored in `plane-geometry`, and an ontology's edges may only name
   * concepts it CONTAINS. What changed for that entry is its CONSEQUENCE and
   * not its home, and it is the one effect of this promotion a reader would not
   * predict. It used to gate nothing, because the gating walk passed straight
   * through a node with no material — `similarity` was gated by `congruence`
   * and `fraction-arithmetic`. It gates now, and the gating set is the same
   * SIZE with one member replaced, since this concept stands in front of the
   * fractions it used to reach. tests/atlas.mjs asserts that by membership,
   * which is the only reason the turnover is visible rather than silent.
   */
  {
    id: 'fraction-arithmetic->ratio-and-rate',
    from: 'fraction-arithmetic',
    to: 'ratio-and-rate',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'A ratio IS a quotient, and both of the first two points turn on comparing two of them — '
      + '90/150 against 3/5, and 2/5 against 5/12 over a common denominator. Putting two '
      + 'fractions over one denominator is the move every check in this concept is made of, so '
      + 'it has to be in hand first.',
  },

  /*
   * AND NO `ratio-and-rate => fraction-arithmetic` EDGE, which is a judgement
   * against the obvious reading, made by the rule below rather than by taste.
   *
   * The prose would support it: a ratio is a quotient, so practising ratios
   * looks like practising fractions. But an `encompasses` edge is a claim about
   * what PRACTISING exercises, measured against the tasks actually shipped, and
   * that is already what keeps `divisibility => place-value` and
   * `gcd-and-lcm => prime-factorisation` out of this list.
   *
   * Measured that way the claim fails, by the same margin those two did. Of the
   * three tasks here, `one-part-settles-both-shares-1` is an integer division
   * followed by a multiplication, and
   * `the-additive-reading-is-a-different-claim-1` is integer arithmetic
   * throughout. Only `which-bag-is-dearer-per-kilogram-1` is a difference of
   * two quotients, and even there both divide exactly. One task of three is not
   * enough: the effect of an encompasses edge is to stop a concept coming due,
   * so a learner who practised the other two would be credited for fraction
   * arithmetic on evidence containing none of it, and the cost lands on them as
   * a weak concept that has quietly stopped being asked about.
   *
   * What would make it correct is a task here whose answer is a fraction in
   * lowest terms rather than an integer — sharing a total that does not divide
   * by the number of parts would do it. Add the edge with that task, not before
   * it.
   */

  /*
   * NO `interferes_with` EITHER, AND IT GETS A LINE BECAUSE IT IS THE STRANDING
   * NO TEST CATCHES.
   *
   * `expandEdges` turns a node's `confusedWith` into an `interferes_with`, so
   * promoting a node DELETES any interference it declared — and nothing goes
   * red, because `interferes_with` constrains selection rather than gating. The
   * `ratio-and-rate` node declared none, so there was nothing to restate here
   * and nothing was lost. Checked on the node before it was deleted, rather
   * than inferred from the suites staying green, since staying green is exactly
   * what they would have done either way.
   *
   * `percent` is what this concept would interfere with if anything did — it is
   * a ratio with its denominator fixed at 100, and compounding a percent of the
   * wrong base is its own node's stated error. It cannot be declared from here:
   * `percent` is still a map node, and an ontology may only name concepts it
   * contains. Whoever promotes `percent` should look at the pair again from
   * that end.
   *
   * THAT HAS NOW HAPPENED and the answer is no, argued with the fourteenth
   * promotion's edges immediately below. The prompt was right to be left: the
   * pair needed deciding and only one end could decide it.
   */

  /**
   * THE FOURTEENTH PROMOTION'S TWO STRANDED EDGES, BOTH THE CHEAP SHAPE.
   *
   * `percent` declared `needs: ['ratio-and-rate', 'decimal-representation']`
   * and both of those are concepts of THIS subject, so both edges have an owner
   * here and neither crosses a subject boundary. `algebra-foundations` needed
   * no `links` change in either direction — the sixth cheap case in this
   * subject, and the last one it can produce out of that area, since `percent`
   * was the only node left there naming two authored arithmetic concepts.
   *
   * Both are real gates rather than formalities, and they gate different halves
   * of the concept:
   *
   *  - `ratio-and-rate` supplies what the concept IS. A percent is that
   *    comparison with its second term fixed at 100, and the first knowledge
   *    point does not merely cite it — the point's conclusion is the ratio
   *    point's conclusion specialised, that the quotient is fixed and the
   *    amount is not, and the worked example says "this IS 3 : 5" in those
   *    words. A learner who has not met that has no reason to expect 60% to
   *    leave anything open.
   *  - `decimal-representation` supplies the other way the fraction gets
   *    written. Every factor in the second and third points is introduced as a
   *    fraction and used as one — 4/5, 6/5, 24/25 — and the concept is
   *    unreadable without knowing that 24/25 and 0.96 are one number rather
   *    than two. That equivalence is exactly what the decimals concept
   *    establishes, and it is what lets "× 24/25" and "96% of the start" be the
   *    same sentence in the third point's second subgoal.
   */
  {
    id: 'ratio-and-rate->percent',
    from: 'ratio-and-rate',
    to: 'percent',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'A percent IS a ratio with its denominator fixed at 100, and the first knowledge point\'s '
      + 'conclusion — that it settles the quotient and leaves the amount open — is the ratio '
      + 'concept\'s own conclusion specialised rather than a new claim. There is no reason to '
      + 'expect 60% to leave anything undecided until a ratio has been seen to.',
  },
  {
    id: 'decimal-representation->percent',
    from: 'decimal-representation',
    to: 'percent',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'Every percentage change here is handled as a fraction — × 4/5, × 6/5, × 24/25 — and read '
      + 'back as a percentage of the start, so the concept needs 24/25 and 0.96 to be one number '
      + 'rather than two. Establishing that a fraction\'s expansion is the same number written '
      + 'differently is what the decimals concept does.',
  },

  /**
   * THE ONE EDGE THAT CAME DOWN WITH `scientific-notation`, AND IT IS THE
   * CHEAPEST SHAPE THIS SUBJECT HAS SEEN.
   *
   * The node declared `needs: ['decimal-representation']` and nothing else, and
   * that concept is authored HERE, so the single stranded edge has an owner in
   * this list and nothing crossed a subject boundary. `algebra-foundations`
   * needed no `links` change in either direction — not because the promotion
   * was done carefully, but because a one-prerequisite node cannot cost one:
   * one edge reaches one subject, and either it is this one or it is not.
   *
   * atlas-foundations.ts predicted exactly this and called it "cheap
   * trivially", distinguishing it from the six multi-edge cheap cases above.
   * The distinction is worth keeping: those six were cheap because the node's
   * several prerequisites happened to land in one subject, which is a fact
   * about the map that could have gone the other way. This one was cheap by
   * arity, which could not have.
   *
   * The edge is a real gate and not a formality, and what it gates is narrower
   * than the pairing suggests. This concept does not need the terminating or
   * recurring half of the decimals at all — no expansion is computed anywhere
   * below. What it needs is the one claim underneath both halves: that a
   * decimal with n places IS a fraction over 10ⁿ. Every digit part here is a
   * decimal read as a count of a power of ten — 5.2 as 52/10, 0.4 × 10⁵ as
   * 4 × 10⁴ — and the renormalising move in the second and third points is that
   * reading applied twice. A learner for whom 0.4 is a separate kind of object
   * from 4/10 cannot follow the step that carries a factor of ten across.
   *
   * `place-value` is NOT declared, and the omission is deliberate rather than an
   * oversight about where the idea comes from. Its third point already says the
   * places past the point are 10⁻¹, 10⁻² and so on, which is this notation's
   * whole premise — so the dependency is real but it is DISCHARGED by the
   * decimals, which rest on place value themselves. Declaring it as well would
   * add an edge that `gatingPrerequisitesOf` would never name, since it reports
   * nearest teachable ancestors and `decimal-representation` stands between.
   * An edge that can never appear in a gate is not a prerequisite, it is a
   * citation.
   */
  {
    id: 'decimal-representation->scientific-notation',
    from: 'decimal-representation',
    to: 'scientific-notation',
    kind: 'prerequisite',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'Every digit part in this concept is a decimal read as a count of a power of ten — 5.2 as '
      + '52/10, and 4 × 10⁴ rewritten as 0.4 × 10⁵ — so the concept rests on a decimal with n '
      + 'places being a fraction over 10ⁿ rather than a second kind of number. That is the claim '
      + 'the decimals concept establishes, and without it the step that moves a factor of ten '
      + 'between the digit part and the exponent cannot be followed.',
  },

  /*
   * NO `percent ~ ratio-and-rate` INTERFERENCE, WHICH IS THE QUESTION THE BLOCK
   * ABOVE ASKED AND THE ANSWER TO IT.
   *
   * The case for one is real and it is the one `ratio-and-rate` set out: a
   * percent is a ratio with its denominator fixed, the map node's own `is` line
   * named "compounding a percent of the wrong base" as the recurring error, and
   * a learner meeting both at once has two ways to read every comparison.
   *
   * It is declined for the reason `absolute-value ~ negative-numbers` is
   * declined below — the same rule, applied to the same shape, so this is the
   * second instance rather than a fresh judgement. `interferes_with` is a HARD
   * selection constraint: never introduce these two in one set. These two are
   * in a PREREQUISITE relation, which this promotion has just made explicit, so
   * the sessions the constraint would forbid are exactly the sensible ones — a
   * learner meeting percent while the ratio is still fresh is the intended
   * order, not a hazard. Compare the one interference this file does declare,
   * `negative-numbers ~ order-of-operations`: siblings with no edge between
   * them, where nothing about the curriculum order separates them already and
   * each supplies the other's most plausible wrong answer.
   *
   * The misconception is not dropped, it is placed. Taking a percentage of the
   * wrong base is the whole subject of the second knowledge point's third
   * subgoal, which prices the wrong move and shows it failing its own test, and
   * of the third point's third subgoal, which accounts for the entire 4% loss
   * as the gap between 20% of 50 and 20% of 60. An interference edge would have
   * addressed it by keeping the two concepts apart; a subgoal addresses it by
   * putting the error in front of the learner with its arithmetic attached.
   *
   * So the answer to the open question is NO, and recording that is the point.
   * An undeclarable edge that nobody has decided about reads the same as one
   * that was considered and rejected, which is why the prompt was left on the
   * ratio end in the first place.
   */

  /*
   * AND NO `percent => ratio-and-rate` EDGE, measured against the tasks
   * actually shipped rather than against the prose, which is this list's
   * standard and would have given the opposite answer.
   *
   * The prose would support it about as strongly as prose can: the first
   * knowledge point's conclusion IS the ratio point's conclusion, and the
   * concept is introduced as that concept with a term fixed. But an
   * `encompasses` edge is a claim about what PRACTISING exercises, and the
   * shipped tasks are where that gets settled — which is already what keeps
   * `ratio-and-rate => fraction-arithmetic` and `gcd-and-lcm =>
   * prime-factorisation` out of this list.
   *
   * Measured that way it fails, and by a narrower margin than either of those
   * two. Two of the three tasks are genuinely proportional reasoning —
   * `reverse-a-discount-1` divides by a scale factor and `equal-rises-and-falls-1`
   * composes two of them — so a learner who did either did something
   * `ratio-and-rate` is about. The third, `percent-of-a-stated-base-1`, is one
   * multiplication and one division of whole numbers, and nothing in it asks a
   * ratio question: it does not count parts, choose which way up a quotient
   * goes, or test anything at zero. Two of three is not enough, and the
   * asymmetry is why: the effect of an encompasses edge is to stop a concept
   * coming due, so a learner who practised only the third would be credited for
   * the ratios on evidence containing none of them, and the cost lands on them
   * as a weak concept that has quietly stopped being asked about.
   *
   * What would make it correct is a task here that asks for the BASE from a
   * part and a percent, with numbers that do not divide — "7% of what is 3",
   * whose answer is 300/7 — since recovering a whole from one part is the
   * share-a-total move with the denominator fixed, and a non-integer answer is
   * what stops it collapsing into a whole-number division. Add the edge with
   * that task, not before it.
   */

  /**
   * Credit propagation.
   *
   * Each of these is a genuine "you cannot do the first without doing the
   * second", which is the standard `encompasses` has to meet — it is what stops
   * a learner re-drilling exactly what they just demonstrated.
   *
   * `integer-arithmetic => place-value` is the strongest: long multiplication is
   * place value in use, so a correct 23·47 is evidence about the places and
   * should not leave `place-value` coming due as though untouched.
   *
   * There is deliberately no `divisibility => place-value` edge, even though the
   * digit-sum point argues from the places. The argument is in the worked
   * example; the TASK for that point is a digit sum, which exercises addition
   * and not place value, and an encompasses edge is a claim about what
   * practising actually exercises rather than about what the exposition
   * mentions.
   */
  {
    id: 'integer-arithmetic=>place-value',
    from: 'integer-arithmetic',
    to: 'place-value',
    kind: 'encompasses',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'The written algorithms are statements about the places, so multiplying 23 by 47 ' +
      'correctly is evidence that the places are understood.',
  },
  {
    id: 'order-of-operations=>integer-arithmetic',
    from: 'order-of-operations',
    to: 'integer-arithmetic',
    kind: 'encompasses',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'Deciding the order is only half of it — the operations still have to be carried out, so ' +
      'every order-of-operations task is also an arithmetic task.',
  },
  {
    id: 'negative-numbers=>integer-arithmetic',
    from: 'negative-numbers',
    to: 'integer-arithmetic',
    kind: 'encompasses',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'Signed arithmetic is unsigned arithmetic plus a sign decision; the magnitudes are still ' +
      'computed the same way.',
  },
  {
    id: 'divisibility=>integer-arithmetic',
    from: 'divisibility',
    to: 'integer-arithmetic',
    kind: 'encompasses',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'Deciding divisibility is performing a division and looking at the remainder, so it ' +
      'exercises the division it is a question about.',
  },

  /**
   * `absolute-value => negative-numbers`, AND IT IS THE FIRST CREDIT EDGE IN
   * THIS FILE THAT PASSES THE MEASUREMENT RATHER THAN FAILING IT.
   *
   * Three proposals have been declined below and above on the same rule — an
   * `encompasses` edge is a claim about what PRACTISING exercises, measured
   * against the tasks actually shipped — and each failed at one task out of
   * three. This one is four out of four, so it is recorded as the positive case
   * rather than added quietly:
   *
   *  - `abs-two-branches-1` computes 2 − 9 and then negates the result.
   *  - `abs-negative-branch-1` divides a positive by a negative.
   *  - `abs-gap-size-1` is 7 − (−7), which is `negative-numbers`'s own third
   *    knowledge point almost verbatim.
   *  - `abs-distance-between-1` computes −9 − 6.
   *
   * There is no way to answer any of the four without doing signed arithmetic,
   * which is the standard the three rejections were measured against and
   * missed. So a learner who has just worked through this concept should not
   * find the signed numbers coming due as though untouched — which is the
   * inefficiency `encompasses` exists to prevent, and the one this subject has
   * so far had no instance of it strong enough to prevent.
   */
  {
    id: 'absolute-value=>negative-numbers',
    from: 'absolute-value',
    to: 'negative-numbers',
    kind: 'encompasses',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'Every task in the concept computes the inside of the bars first, and at every one of them '
      + 'the inside is a signed subtraction or a negation of a negative number — so an absolute '
      + 'value answered correctly is evidence about the signs as well as about the bars.',
  },

  /*
   * NO `absolute-value ~ negative-numbers` INTERFERENCE, which is a decision
   * and not a gap, so it is written down beside the pair it concerns.
   *
   * The case for one is real: "delete the minus sign" is a habit formed on
   * signed numbers, and it is the exact wrong rule for absolute value, which is
   * why the map node's own `is` line was about it. That is a plausible
   * interference and it was checked for before the node was deleted —
   * `confusedWith` was EMPTY, so nothing was stranded and nothing is being
   * restated here.
   *
   * It is not added either, and the reason is what `interferes_with` does
   * rather than what it describes. It is a hard selection constraint: never
   * introduce these two in one set. These two are in a PREREQUISITE relation,
   * so the sensible session is often exactly the one the constraint would
   * forbid — a learner meeting the bars while the signs are still fresh is the
   * ordinary case, not a hazard, and the misconception is addressed where it
   * belongs, in the first knowledge point's third subgoal. Compare the one
   * interference this file does declare, `negative-numbers ~ order-of-operations`:
   * those are siblings with no edge between them, each supplying the other's
   * most plausible wrong answer, and nothing about the curriculum order
   * separates them already.
   *
   * Adding an interference on a prerequisite pair would also be a new editorial
   * claim invented during a promotion, which is the thing a promotion should
   * not do silently. If somebody wants it, it belongs in its own change with
   * its own argument.
   */

  /*
   * NO `prime-factorisation => divisibility` EDGE, AND THE REASON IS THE RULE
   * STATED ABOVE RATHER THAN AN OVERSIGHT.
   *
   * It is tempting, and the prose would support it: every step of a trial
   * division asks "does this prime go in", which is `divisibility` exactly —
   * which is why the PREREQUISITE edge is there. But an encompasses edge is a
   * claim about what PRACTISING exercises, not about what the exposition
   * argues from, and that distinction is already what keeps
   * `divisibility => place-value` out of this list.
   *
   * Measured against the three tasks actually shipped for this concept, the
   * claim fails: they are a multiplication (checking a factorisation back), a
   * product of exponents-plus-one, and one division by a stated number. Not one
   * of them makes the learner decide a divisibility question. Adding the edge
   * would hand out credit for divisibility on evidence that contains none of
   * it, and the cost lands on the learner as a concept that stops coming due
   * while still being weak.
   *
   * If a later task for `one-factorisation-each` genuinely asks for the trial
   * division itself — which needs a form this build does not have, see the
   * concept's own header — then this edge becomes correct and should be added
   * with that task, not before it.
   */

  /*
   * AND NO `gcd-and-lcm => prime-factorisation` EDGE, WHICH IS A DELETION AND
   * NOT AN OVERSIGHT, SO IT IS WRITTEN DOWN.
   *
   * The map node declared `exercises: ['prime-factorisation']`, and
   * `expandEdges` turned that into exactly this encompasses edge. It left with
   * the node and has not been restated, because promoting a node moves it from
   * one standard to a stricter one and this claim does not survive the move.
   *
   * `MapNode.exercises` says in its own doc comment that it is "a claim about
   * the mathematics rather than about the material, so it is just as true
   * before the problems exist" — and as mathematics it is unarguable: a gcd is
   * read off two factorisations. An authored `encompasses` edge is the other
   * thing: a claim about what PRACTISING exercises, which is the rule stated
   * above and already what keeps `divisibility => place-value` out of this
   * list. Inert on the map, it becomes load-bearing the moment there is
   * strength to propagate.
   *
   * Measured against the three tasks actually shipped: `(a · b)/g` is one
   * division and the fraction sum is fraction arithmetic, so neither touches a
   * factorisation. The first, `p^a · q^b`, genuinely does share its shape with
   * `prime-factorisation-check-1` — multiplying a factorisation back out. One
   * task of three is not enough, and the asymmetry is why: the effect of an
   * encompasses edge is to stop a concept coming due, so a learner who
   * practised only the other two would be credited for primes on evidence
   * containing none, and the cost lands on them as a weak concept that has
   * stopped being asked about. Re-drilling a prime factorisation costs them a
   * task.
   *
   * What would make it correct is a task here that asks for the minima
   * themselves rather than being handed them — see this concept's header on the
   * form that would take. Add the edge with that task, not before it.
   */

  /**
   * One interference, and it is the real one.
   *
   * `−3²` and `(−3)²` are −9 and 9, and the reason is that the minus is not part
   * of the base unless a bracket makes it so — which is a precedence fact
   * sitting inside a sign question. A learner drilling signs reads the minus as
   * belonging to the 3; a learner drilling precedence reads the exponent first
   * and is right. Introduced in one set, each concept supplies the plausible
   * wrong reading of the other.
   *
   * It is stated once, from `negative-numbers`, and read both ways.
   */
  {
    id: 'negative-numbers~order-of-operations',
    from: 'negative-numbers',
    to: 'order-of-operations',
    kind: 'interferes_with',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'The sign rules and the precedence rules collide on −3² versus (−3)², where the question ' +
      '"does the minus belong to the base" is a precedence question wearing a sign question\'s ' +
      'clothes. Each concept supplies the other\'s most plausible wrong answer, so they must not ' +
      'be introduced in the same set.',
  },

  /**
   * `division-algorithm ~ fraction-arithmetic`, AND IT IS AN INTERFERENCE THE MAP
   * NEVER RECORDED.
   *
   * The thirty-ninth promotion checked `division-algorithm`'s `confusedWith`
   * before deleting the node, which is the stranding no suite catches —
   * `expandEdges` turns that field into an `interferes_with` edge, so deleting a
   * node deletes it and nothing goes red, because interference constrains
   * SELECTION rather than gating. The node declared none, so nothing was lost.
   * What authoring it turned up is the opposite case and is worth naming as its
   * own shape: a promotion can REVEAL an interference rather than lose one,
   * because writing the material is what makes the collision concrete.
   *
   * The collision is over what the symbol ÷ returns. `fraction-arithmetic` says
   * a ÷ b is ONE number, a/b, and that is the whole of why fractions exist — 2026
   * ÷ 7 is 2026/7 and nothing is left over because nothing is required to be a
   * whole number. This concept says a ÷ b is a PAIR, 289 and 3, pinned by
   * 0 ≤ r < 7. Both are right and they are answers to different questions, and
   * "what is 2026 divided by 7" does not say which question it is asking. A
   * learner meeting both in one set has two incompatible readings of one notation
   * and no way to tell which is wanted, so each supplies the other's most
   * plausible wrong answer — the standard `negative-numbers ~ order-of-operations`
   * is admitted under.
   *
   * They are genuinely introducible together, which is what makes the edge do
   * work rather than restate a gate. Both are dependents of `divisibility` and
   * neither gates the other, so once `divisibility`, `negative-numbers` and
   * `gcd-and-lcm` are strong, `assemble` may open both in the same session. The
   * gate ordering would not have prevented it and only this edge does.
   *
   * Stated once, from `division-algorithm`, and read both ways.
   */
  {
    id: 'division-algorithm~fraction-arithmetic',
    from: 'division-algorithm',
    to: 'fraction-arithmetic',
    kind: 'interferes_with',
    promotedBy: 'author:arithmetic-foundations',
    rationale:
      'Both concepts answer "what is a divided by b" and they return different kinds of thing: '
      + 'a single number a/b with nothing left over, or the pair (q, r) with the remainder pinned '
      + 'into 0 ≤ r < b. Neither reading is wrong and the notation does not distinguish them, so '
      + 'a learner introduced to both at once has two answers to one question and no way to tell '
      + 'which was asked. They must not be introduced in the same set.',
  },
]

export const ARITHMETIC_FOUNDATIONS: ConceptOntology = {
  subject,
  concepts: CONCEPTS,
  edges: EDGES,
}
