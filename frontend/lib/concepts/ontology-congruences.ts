/**
 * Congruences and residues — the nineteenth subject, founded on a decline that
 * named what the material IS rather than refusing it, and three concepts deep as
 * of the SEVENTIETH promotion.
 *
 * ── THE THIRD CONCEPT, AND THE SECOND PREDICTION TO SURVIVE ───────────────
 *
 * `chinese-remainder` was the node directly above `linear-congruences`, reading
 * "Independent congruences to coprime moduli have a simultaneous solution, which
 * splits a modulus into its prime-power parts". That `is` is the specification
 * the material below is held to, and it has TWO clauses where the previous two
 * nodes had three — so the usual "one clause per knowledge point, reordered" does
 * not fill a concept, and what the four points are is worth stating:
 *
 *  - The first clause splits into EXISTENCE and UNIQUENESS, which are the first
 *    two points and are two different arguments rather than one worked twice.
 *    Existence is the previous concept applied once; uniqueness is its
 *    cancellation rule applied once; and the second point then re-proves
 *    existence by COUNTING, which is the one argument in this file neither
 *    prerequisite could have made.
 *  - The third point is not in the `is` at all. It asks what the hypothesis is
 *    FOR, which an `is` stating a hypothesis never says: drop coprimality and the
 *    theorem acquires a condition, and the honest measure of the damage is the
 *    number of residue pairs no integer can present — 0 exactly when the moduli
 *    are coprime. That is this subject's habit since `division-algorithm`, a
 *    refutation that is itself a value, and it is the fourth concept in a row to
 *    use it.
 *  - The fourth point is the second clause, which is the theorem read backwards:
 *    a modulus taken apart rather than two congruences handed over.
 *
 * IT IS THE SECOND CHEAPEST FILING IN A ROW AND THE PREDICTION FOR IT WAS MADE A
 * PROMOTION IN ADVANCE. The node's only `needs` was `linear-congruences`, which
 * this subject holds, so the edge is an ordinary entry in `EDGES` and
 * `NUMBER_THEORY.links` is untouched at three for the second consecutive
 * departure. The `EDGES` comment below has the full accounting, including why
 * this run of cheap filings ends with the next one.
 *
 * WHAT THIS CONCEPT IS FOR, PUT IN ONE LINE: the two concepts below work with
 * one modulus at a time, and this one is what says a modulus is not atomic. The
 * pivot is a sentence `modular-arithmetic` ends on and deliberately does not
 * explain — each of the four reversible classes mod 12 is its own reverse, "a
 * peculiarity of 12 and not a rule". The fourth point below is the explanation:
 * 12 = 4 × 3 and x² ≡ 1 has two solutions on each part, so it has 2 × 2 = 4 modulo
 * 12, and 12 happens to have exactly four reversible classes. The gap between
 * those two counts is 0 at 12 and 4 at 15, so the peculiarity is a coincidence
 * between two counts and the gap is the number that states it. A loose end left
 * two concepts ago is closed by a count rather than by a second look.
 *
 * THE MATERIAL RE-USES THE PREREQUISITES' OWN ARITHMETIC THROUGHOUT, which is
 * the discipline this family states, and here it is carried further than either
 * predecessor managed: the whole of the first two points runs on ONE Bézout
 * identity, computed three concepts ago and now read for the fourth time.
 *
 *  - `euclidean-algorithm`'s first worked example ends on
 *    12 = (−3)·360 + 13·84. `linear-congruences` divided it by 12 to get
 *    1 = (−3)·30 + 13·7 and read 7⁻¹ ≡ 13 (mod 30) off it. The first point below
 *    uses that same 13 to solve 7t ≡ 6 (mod 30), and the second uses it AGAIN to
 *    turn "30 divides 7s" into "s ≡ 0 (mod 30)" — which is the uniqueness proof.
 *    So one run of the algorithm has produced a gcd, an inverse, an existence
 *    argument and a uniqueness argument, and no second run appears anywhere.
 *  - The same identity read as a pair of orthogonal idempotents gives the OTHER
 *    route to the answer: 13·7 = 91 is 0 mod 7 and 1 mod 30, (−3)·30 = −90 is
 *    1 mod 7 and 0 mod 30, so 3·(−90) + 9·91 = 549 has the right residue at each
 *    modulus by construction. That is 129 + 2·210, which is where the second
 *    point's uniqueness earns its keep: two routes giving two different numbers
 *    is a CHECK rather than a contradiction only once you know the answer is one
 *    class.
 *  - The residues are the predecessors' own. 9 is the class `linear-congruences`
 *    reduced 84x ≡ 36 (mod 360) down to, 3 is that reduced congruence's
 *    right-hand side, and 7 and 30 are the pair it divided out — so the first
 *    point's problem is assembled entirely from numbers already on the page.
 *    12 and its four reversible classes are `modular-arithmetic`'s ground set
 *    throughout.
 *
 * THE ONE PLACE A NEW MODULUS APPEARS IS THE FOURTH POINT'S CONTROL, and it has
 * to: 15 is there precisely to show that what happens at 12 does not happen
 * everywhere, so re-using 12 would have been re-using the thing under test.
 *
 * ── THE SECOND CONCEPT, AND THE FIRST EDGE THIS FILE COULD HOLD ───────────
 *
 * `linear-congruences` was the node directly above `modular-arithmetic` in the
 * `number-theory` area, reading "Solving ax ≡ b, which is solvable exactly when
 * the gcd divides b — so Bézout is the solution method". That `is` is the
 * specification the material below is held to: its three clauses are the first
 * three knowledge points, REORDERED, and the reordering is the one editorial
 * decision in the concept. The `is` leads with solving and the material leads
 * with the criterion, because the criterion is what tells you whether there is
 * anything to solve and the method's first step is to apply it. So the points go
 * clause two, clause three, clause one. The fourth point is not in the `is` at
 * all: it asks the question the other three leave open, which is not which x
 * solve it but how MANY, and the answer closes the previous concept's count.
 *
 * IT IS THE CHEAPEST FILING ANY PROMOTION HAS HAD, and the measurement saying
 * so was written into the `EDGES` comment below by the promotion that created
 * it rather than by this one. The node's only `needs` is `modular-arithmetic`,
 * which this subject holds, so the edge is an ordinary entry in `EDGES` — the
 * first this file could hold — and NOTHING is stranded: `NUMBER_THEORY.links`
 * in atlas-structures.ts is untouched at three entries, where the sixty-first
 * added two. That combination, one edge rehomed into the ontology and zero into
 * an area, has happened only at the forty-eighth and the fifty-second before.
 *
 * WHAT THIS CONCEPT IS FOR, PUT IN ONE LINE: the concept below works out what
 * arithmetic on classes IS and finds that multiplication is the operation with
 * a condition on it; this one takes that condition seriously enough to solve an
 * equation under it. The pivot is that `modular-arithmetic`'s third point ends
 * with the four multipliers mod 12 that have a reverse and the observation that
 * each happens to be its own — "a peculiarity of 12 and not a rule" — and then
 * stops, because FINDING a reverse that is not sitting in front of you needs
 * the Bézout identity. That is the sentence this file is the answer to.
 *
 * THE MATERIAL RE-USES THE PREREQUISITES' OWN ARITHMETIC THREE TIMES, which is
 * the discipline this family states, and here it pays better than usual:
 *
 *  - The second point finds 7⁻¹ modulo 2026 from the three divisions
 *    `euclidean-algorithm`'s second worked example already runs, and reading the
 *    SAME identity at the other modulus settles something the concept below
 *    asserts without deriving. That concept's last subgoal says "mod 7, 3 × 5 =
 *    15 ≡ 1, so the reverse of 3 is 5 and not 3", found by looking; the identity
 *    1 = 579·7 − 2·2026 read modulo 7 produces it, because 2026 ≡ 3 (mod 7).
 *    One computation, two inverses, and one loose end closed.
 *  - The third point solves 84x ≡ 36 (mod 360) and does not re-derive anything.
 *    `euclidean-algorithm`'s FIRST worked example ends on gcd(360, 84) = 12 with
 *    the identity 12 = (−3)·360 + 13·84, and its last subgoal says in so many
 *    words: "The map puts the version of this that uses congruence notation at
 *    `linear-congruences`". This is that version, on those numbers. Dividing
 *    that identity by 12 gives 1 = (−3)·30 + 13·7, so 7⁻¹ ≡ 13 (mod 30) with no
 *    new algorithm run — and that sentence has been corrected to say where the
 *    material went, because a promotion makes a shipped cross-reference false.
 *  - The ground set mod 12 is the concept below's throughout, so the first and
 *    fourth points work 8x ≡ 4 and 8x ≡ 0 on the twelve classes a learner has
 *    already built two tables for.
 *
 * AND THE TWO ROUTES MEET, which is the one observation here that neither
 * prerequisite could have made. Dividing a Bézout identity through by g is the
 * same move as inverting a/g modulo m/g, so "reduce then invert" and "scale the
 * identity" are one computation seen twice: the third point reaches x = 39 by
 * multiplying 13 by 3, and reaches the same 39 by scaling (−3, 13) by 3. The
 * fifth subgoal is that agreement, and it is a check a learner can run rather
 * than a remark.
 *
 * ── THE ANCHOR THIS PROMOTION SPENT, WHICH IT DID NOT RE-PICK ─────────────
 *
 * The sixty-first emptied Hasspab's `modular-arithmetic` slot and refilled it
 * with `chinese-remainder`, chosen partly for DURABILITY: that node needs
 * `linear-congruences` and nothing else, so it "cannot be a candidate until
 * another promotion lands". This is that promotion, one run later, so the
 * durability criterion is spent exactly as the fifty-ninth's was by the
 * sixtieth. The anchor is left alone and the spend is recorded — an anchor
 * becoming READY is not an anchor being gone, nothing about that choice was
 * shown wrong, and re-picking on the run that spent the criterion would discard
 * a one-promotion-old judgement in favour of this one's. tests/atlas.mjs
 * asserts both halves: the gate the refill was chosen for, and that this
 * promotion walked through it.
 *
 * ── WHY A NINETEENTH SUBJECT AND NOT A CHEAPER FILING ─────────────────────
 *
 * `modular-arithmetic` was a node of `number-theory` with
 * `needs: ['euclidean-algorithm', 'relations']`, and the cheap home is whichever
 * subject holds one of those. Both are foreclosed, and neither foreclosure is
 * this run's judgement:
 *
 *  - `arithmetic-foundations` holds `euclidean-algorithm` and declines this node
 *    in its shipped `covers`, in the sentence that ends the whole-number half of
 *    that subject: "What is left of whole-number arithmetic after that is the
 *    congruences, which are mapped in the number-theory area and still
 *    unwritten: arithmetic on remainders is a statement about classes rather
 *    than about numbers, and this subject stops at the numbers." That is the
 *    rule ontology-sets.ts stated and ontology-relations.ts inherited — a
 *    subject may not be handed a concept its own learner-facing prose has
 *    written out of itself — and it is RIGHT on the merits rather than merely
 *    written: that subject's line is that every letter in it has a stated value
 *    and is substituted, and the object below is a class of integers with no
 *    value at all.
 *  - `relations-and-orders` holds `relations`, and the fifty-ninth promotion
 *    left a note pointing this node at it: the decline above "points AT this
 *    subject without naming it, and whoever takes that node next should read the
 *    third concept's partition material before deciding where it goes". That
 *    reading was followed and it is why the first knowledge point below is
 *    continuous with that material rather than restating it. The FILING it
 *    suggests was declined anyway, and the reason is a cost that subject has
 *    already recorded twice: its name names two structures and it carries four,
 *    and the fifty-ninth and sixtieth promotions both left the question of
 *    whether graph theory belongs there open BECAUSE renaming a shipped subject
 *    changes what a learner is shown. Adding a third unrelated structure to a
 *    subject whose name is already an open question would deepen that question
 *    on this run's own initiative, in a direction nobody has argued for.
 *
 * AND THE AREA ITSELF SAYS WHERE THIS GOES, which is the positive argument
 * rather than the elimination. `number-theory`'s own `covers` in
 * atlas-structures.ts reads: "What remains mapped begins where the subject
 * matter stops being about numbers: arithmetic on the remainders themselves,
 * which is a claim about classes of integers rather than about integers, and
 * everything that rests on it." Two shipped sentences — that one and
 * `arithmetic-foundations`' — agree that the boundary between the numbers and
 * the classes is a subject boundary. This file is that boundary taken at its
 * word, and it is the sixth subject founded by promoting the ROOT of an
 * otherwise unwritten area, after `counting-and-arrangements`, `chance-and-events`
 * and `data-summaries` did the same for theirs.
 *
 * The id is `congruences-and-residues` rather than `modular-arithmetic` or
 * `number-theory`: a subject id equal to a CONCEPT id is the hazard the tenth
 * subject found — `areaOf` would answer with a subject id for the authored
 * concept and an area id for a map node, so the concept would report itself as
 * its own area — and a subject id equal to its AREA id makes the same confusion
 * one level up. tests/atlas.mjs asserts both halves over every subject.
 *
 * ── THE COST, WHICH IS THE HIGHEST ANY PROMOTION HAS PAID IN `links` ──────
 *
 * TWO entries on `NUMBER_THEORY.links`, where the sixtieth paid one and the
 * fifty-ninth paid none. Both of the node's `needs` point at concepts of other
 * subjects, and an authored ontology may only name concepts it contains, so
 * `EDGES` below is empty and both edges are filed on the area that owned the
 * departing node. That is not a new rule and it is not an overrun: it is
 * ontology-counting.ts's shape exactly — "this node has two `needs` into two
 * different subjects, neither of which would take it, so there is no chain to
 * walk" — and the per-step count of one was always a fact about chains rather
 * than about promotions. The one thing worth saying is that BOTH entries gate
 * immediately and for real, which most `links` entries do not: both far ends
 * have material, so `gatingPrerequisitesOf('modular-arithmetic')` returns both
 * names and a learner cannot be shown this concept until the Euclidean
 * algorithm and relations are strong.
 *
 * ── THE GROUND SET IS THE PREREQUISITE'S OWN LAST ANSWER, TWICE ───────────
 *
 * The first point works congruence mod 3 on the numbers 1 to 12 and does not
 * choose that example. It is the one `relations`' third knowledge point ends on,
 * classes and all: "There are 3 remainders and the twelve members spread evenly,
 * so each class has 12 ÷ 3 = 4 members: {3, 6, 9, 12}, {1, 4, 7, 10},
 * {2, 5, 8, 11}." That material partitions by congruence and counts the pairs
 * and stops; what it never does is ADD or MULTIPLY two classes, which is this
 * concept. So the first point re-derives nothing — it carries those three
 * classes forward, asks what the class COUNT depends on by running the same cut
 * at m = 12 and m = 4 on the same twelve numbers, and checks each against that
 * concept's own sum-of-squares formula.
 *
 * The second and third points work modulo 12 on 2026 and 7, which are the pair
 * `euclidean-algorithm`'s second worked example runs — gcd(2026, 7) = 1 by three
 * divisions. So both prerequisites arrive carrying numbers a learner has already
 * computed with, and the modulus 12 is not arbitrary either: it is the gcd the
 * FIRST of that concept's two examples ends on, gcd(360, 84) = 12, which is also
 * the smallest modulus that makes the cancellation failure in the third point
 * interesting rather than a special case of a prime.
 *
 * ── WHAT CARRIES THE "NOT DIVISION" CLAUSE, WHICH IS THE PART A VERDICT ────
 *
 * The node's `is` is "Arithmetic on remainders, well defined because congruence
 * respects addition and multiplication — but not division", and the last clause
 * is the one with nothing to evaluate in it. "Can you cancel?" is a judgement,
 * and this family's answer to a judgement is the one ontology-relations.ts
 * states: ask for a NUMBER that is a particular value exactly when the judgement
 * is yes. Here it is how many of the m classes multiplying by c reaches, which
 * is m ÷ gcd(c, m) and is m exactly when the cancellation is legitimate. Mod 12:
 * six classes for c = 2, four for c = 3, three for c = 4, two for c = 6, and all
 * twelve for c = 7. A learner who answers 6 has not merely failed to cancel —
 * they can say that multiplying by 2 lands on the even classes only and name the
 * six, which is the stronger answer for the same reason a shortfall of four
 * beats "not reflexive".
 *
 * So nothing below asks for a class, a verdict or a congruence. Every one of the
 * ten tasks is an `evaluate` over exact integer arithmetic, and every class any
 * of them is about has its members or its remainder written out in a worked
 * example. The cost is the same one ontology-sets.ts names and
 * ontology-relations.ts repeats: a learner can be asked how many classes a
 * multiplier reaches and not WHICH, so no task here catches somebody with the
 * right count by the wrong route.
 *
 * ── WHAT IS NOT HERE ──────────────────────────────────────────────────────
 *
 * Both concepts below are covered by this section, and the boundary between THEM
 * is the first thing it has to state, because it used to be a subject boundary
 * and is now an internal one.
 *
 * SOLVING ax ≡ b IS THE SECOND CONCEPT AND NOT THE FIRST, and the line is sharp
 * rather than a matter of degree. `modular-arithmetic`'s third point establishes
 * WHICH multipliers can be cancelled — the four coprime to 12 — and exhibits the
 * reverse multiplication for each of them by squaring, because mod 12 every one
 * of 1, 5, 7 and 11 happens to be its own. FINDING a reverse when it is not
 * sitting there, and solving an equation with it, is Bézout's job, and that is
 * `linear-congruences`. Nothing in the first concept solves an equation and
 * nothing in the second re-establishes an arithmetic.
 *
 * EXPONENTS LIVING MODULO φ(n) IS `fermat-euler`, now DIRECTLY above this
 * subject rather than three nodes up, because the sixty-second took the node
 * between and the seventieth took the one above that. `modular-arithmetic`'s
 * second point does reduce a power — 7² ≡ 1 (mod 12), so 7¹⁰⁰ = (7²)⁵⁰ ≡ 1 — and
 * that is a consequence of the PRODUCT rule being well defined and nothing else:
 * one square is computed and the exponent is split. No general statement about
 * which exponent makes a power 1 is made or hinted at, and the φ that answers it
 * is not named. `linear-congruences` does not reach for it either, and the
 * temptation there is specific: φ(m) would give a second route to an inverse,
 * since a^(φ(m)−1) is one, and the second point deliberately uses Bézout alone
 * because that is the route which also handles the case the gcd is not 1.
 *
 * SIMULTANEOUS CONGRUENCES TO COPRIME MODULI WERE `chinese-remainder` AND ARE
 * NOW THE THIRD CONCEPT OF THIS FILE, which is the seventieth promotion and the
 * line this paragraph drew being crossed deliberately rather than eroded. It
 * read: "everything below solves ONE congruence to ONE modulus. The fourth point
 * of the first concept puts the tables for m = 3 and m = 12 side by side and the
 * fourth point of the second counts the solutions of a single congruence mod 12 —
 * both are comparisons or counts within one system rather than a claim about a
 * number satisfying two congruences at once." Every word of that is still true of
 * the two concepts it was about, and the boundary has MOVED rather than been
 * wrong: the first two concepts still touch no pair of moduli, and the third is
 * where a pair arrives. WHICH CLASSES ARE SQUARES IS STILL `quadratic-reciprocity`
 * and is still untouched — the third concept asks which classes square to 1, four
 * squarings at a split modulus, and never which right-hand sides have a square
 * root at all.
 *
 * THE DIGIT-SUM TEST FOR 9 IS ALREADY WRITTEN, one layer down, and that is the
 * omission most likely to surprise — it is the first thing a reader expects a
 * congruence to explain, and 10 ≡ 1 (mod 9) is the explanation. `divisibility`,
 * in `arithmetic-foundations`, proves it from the places instead and proves it in
 * general: "The bracketed part is divisible by 9 whatever the digits are, so the
 * whole number is divisible by 9 exactly when the digit sum is." Re-authoring
 * that with congruence notation on top would add a second proof of a shipped
 * fact and no new observation, so it is cited and left where it is.
 *
 * NO `transform_to_form` AND NO `justify` IN ANY OF THE THREE CONCEPTS, for
 * ontology-relations.ts's reasons unchanged. The forms this build ships are
 * claims about an algebraic shape and there is no demand of shape here — a
 * residue is wanted because it names the class, not because the answer must be
 * written as a remainder. The `justify` asks would be "prove that congruence
 * respects multiplication", "prove that two solutions differ by a multiple of
 * m ÷ g" and "prove that two numbers congruent to each other at both of two
 * coprime moduli are congruent at their product"; all three are written out as
 * derivations a learner reads — the first concept's second point, the second
 * concept's fourth and the third concept's second — rather than as tasks nothing
 * in this build can observe. The third is the one that would have been most
 * tempting to ask for, because its proof is four lines and uses nothing new; the
 * reason it is still prose is that what a learner would submit is an argument,
 * and the thing asked instead is the COUNT the argument licenses.
 *
 * THE SECOND CONCEPT HAS ONE ASK IT CANNOT MAKE AND THE SHAPE IS NEW HERE. A
 * linear congruence's honest answer is a SET — "x ≡ 9 (mod 30)", or the twelve
 * classes that spells out mod 360 — and `evaluate` grades one expression. So the
 * tasks ask for the numbers the set is built from and the numbers that check it:
 * the remainder deciding solvability, a Bézout coefficient, the product that
 * reduces to a representative, how many solutions there are, and the right-hand
 * side a candidate reproduces. A learner who answers all of them has produced
 * the solution set without ever having been asked for it. That is the same cost
 * `relations` and `modular-arithmetic` record — the count can be right by the
 * wrong route — narrowed to its one new form: the fourth point asks HOW MANY
 * solutions and nothing asks WHICH, so the two points that exhibit them do it in
 * worked examples where every class is written out.
 *
 * THE THIRD CONCEPT INHERITS THAT ASK AND ADDS A WORSE ONE, and the repair is
 * the same device pushed one step further. Its honest answers are a class — "x ≡
 * 129 (mod 210)" — and, in the fourth point, a SET OF classes: {1, 5, 7, 11}. So
 * the twelve tasks ask for the parameter, the representative, the two residues
 * that check it, the product the class lives at, how many pairs are unreachable,
 * and two COUNTS of solution sets rather than the sets. The fourth point's two
 * are the ones worth naming, because they are the first in this subject whose
 * answer is a count of a set the learner is never asked to list: u − r·s is the
 * gap between the reversible classes and the square roots of 1, and it is 0
 * exactly when every reversible class is its own reverse. A mark of 0 therefore
 * carries the verdict `modular-arithmetic` could not state, which is the shape
 * this family has been converging on — make the task count VIOLATIONS, so being
 * right and the claim being true are the same number.
 *
 * ── THE ANCHOR THE SIXTY-FIRST EMPTIED, AND WHAT THE SIXTY-SECOND SPENT ───
 *
 * `modular-arithmetic` was one of Hasspab's three anchors, so authoring it
 * vacated a slot and armature.ts carries the refill and the argument. The short
 * version, because it is a judgement rather than a mechanism: Krull's rule is
 * "the node that was next", with the precondition the sixty-first's own
 * promotion triggered — the dependent that inherited the place was
 * `linear-congruences`, which that run made READY, so handing it the slot would
 * have handed it to the node most likely to empty the slot again. The refill is
 * one step further up the same chain, `chinese-remainder`.
 *
 * The sixty-second then authored the node that was passed over, so the refill's
 * durability is spent and `chinese-remainder` is ready one run after being
 * chosen for not being able to be. That is recorded rather than acted on; the
 * section at the top of this file says why, and it is the second time in three
 * promotions that a durability argument has been worth about one run.
 *
 * ── AND THE SEVENTIETH TOOK THAT ANCHOR, WHICH IS THE THIRD TURNOVER ──────
 *
 * The sixty-second's note said the slot would turn over again if its gate was
 * taken, and it was. `chinese-remainder` is the concept below, so Hasspab lost an
 * anchor for the third time in four promotions and armature.ts carries the
 * refill and the argument. The short version, because this file's business is the
 * material: Krull's rule returns `fermat-euler` and `diophantine-equations`,
 * BOTH of which this promotion made ready, so the precondition excludes both for
 * the second turnover running — and for the first time it excludes two nodes
 * rather than one, because the departing node had two dependents in the area
 * instead of one. The refill is `primitive-roots`, the only node left at the
 * shallowest unanchored depth.
 *
 * ITS DURABILITY IS WORTH ONE PROMOTION AT BEST AND THIS BLOCK SAYS SO, because
 * saying otherwise has been wrong twice: `primitive-roots` needs `fermat-euler`,
 * which is now one of the two cheapest fillings on this chain, so the next run out
 * of this area is the one most likely to empty the slot a fourth time. The
 * pattern is stable enough to name: on a drained chain a node chosen for not
 * being promotable is a node one promotion away from being promotable, and
 * durability is not a property an anchor on a live chain can have.
 */

import type { Concept, ConceptEdge, ConceptOntology, Subject } from './types'

const subject: Subject = {
  id: 'congruences-and-residues',
  name: 'Congruences and residues',
  covers:
    'What the integers look like when nothing but their remainders is kept. Fix a MODULUS m and '
    + 'write a ≡ b (mod m) to mean that m divides a − b — one divisibility, nothing else — and '
    + 'the first thing to settle is that this is the same condition as "a and b leave the same '
    + 'remainder on division by m". Forwards: if both leave r then the difference is a multiple '
    + 'of m, since the rs cancel. Backwards: if m divides the difference then it divides the '
    + 'difference of the two remainders, and both of those sit in the window 0 ≤ r < m, so their '
    + 'difference is smaller than m in size and a multiple of m, which leaves only 0 — the '
    + 'window from `division-algorithm` is what closes it, and it is the same move that concept '
    + 'uses to make a quotient and a remainder unique. First, THE CLASSES ARE THE REMAINDERS, '
    + 'AND THERE ARE EXACTLY m OF THEM WHATEVER SET YOU LOOK AT. Congruence mod m is reflexive, '
    + 'symmetric and transitive — m divides 0, m divides a − b exactly when it divides b − a, '
    + 'and (a − b) + (b − c) = a − c — so all three shortfalls `relations` asks for are 0 and '
    + 'the set is cut into classes. On the numbers 1 to 12, mod 3 gives three classes of four, '
    + '{3, 6, 9, 12}, {1, 4, 7, 10} and {2, 5, 8, 11}, which is where that concept finished; '
    + 'mod 4 on the same twelve gives four classes of three; and mod 12 gives twelve classes of '
    + 'ONE, the finest cut available, every number alone. So the number of classes is the '
    + 'modulus and the size of each is what the set supplies, and the pair counts follow from '
    + 'the sum of squares one layer down: 3 × 4² = 48, then 4 × 3² = 36, then 12 × 1² = 12. '
    + 'Second, THE REASON THERE IS ANY ARITHMETIC AT ALL IS THAT CONGRUENCE RESPECTS + AND ×. '
    + 'If a − a\' and b − b\' are both multiples of m then so is (a + b) − (a\' + b\'), which is '
    + 'their sum; and so is ab − a\'b\', because ab − a\'b\' = b(a − a\') + a\'(b − b\'). So you '
    + 'may replace either number by ANY other in its class before adding or multiplying and the '
    + 'answer stays in one class — that is what "well defined on the classes" means, and it is '
    + 'the whole licence for working with remainders instead of numbers. Mod 12, 2026 = 12·168 + '
    + '10 reduces to 10, and 2026 × 7 is 10 × 7 = 70, which is 12·5 + 10 and so 10 again — the '
    + 'same answer as dividing 14182 by 12, reached without building 14182. The freedom includes '
    + 'NEGATIVE representatives, which is where it pays: 2026 ≡ −2 (mod 12), and −2 × 7 = −14 ≡ '
    + '10 is one multiplication on small numbers. And it collapses powers, since 7² = 49 = 12·4 '
    + '+ 1 is 1, so 7¹⁰⁰ = (7²)⁵⁰ ≡ 1 — a hundred multiplications replaced by one square and a '
    + 'split exponent. Third, DIVISION IS THE ONE OPERATION THAT FAILS, AND HOW BADLY IS A '
    + 'COUNT. Mod 12, 2 × 2 = 4 and 2 × 8 = 16 ≡ 4, so the two products are congruent while 2 '
    + 'and 8 are not — 8 − 2 = 6 is no multiple of 12 — and cancelling the 2 would have been '
    + 'false. Nothing mysterious was lost: 12 divides 2(8 − 2) says 6 divides 8 − 2, so the '
    + 'conclusion survives with the modulus divided by gcd(2, 12) = 2, and the shared factor is '
    + 'the whole of the fault. Asked as a verdict "can c be cancelled?" is a judgement; asked as '
    + '"how many of the m classes does multiplying by c land on?" it is a whole number, and it '
    + 'is m ÷ gcd(c, m) — six for c = 2, four for c = 3, three for c = 4, two for c = 6, and all '
    + 'twelve for c = 7, which is exactly the case where gcd(c, 12) = 1 and the cancellation is '
    + 'legitimate. So the gcd decides, which makes the Euclidean algorithm one layer down the '
    + 'test, and mod 12 the safe multipliers are the four coprime to it: 1, 5, 7 and 11. Each of '
    + 'those four happens to be its own reverse — 5² = 25, 7² = 49 and 11² = 121 are all one '
    + 'more than a multiple of 12 — which is a peculiarity of 12 and not a rule. Fourth, THE '
    + 'CLASSES ARE A COMPLETE ARITHMETIC ON FINITELY MANY OBJECTS, which is what "arithmetic on '
    + 'remainders" finally means: the whole of addition and multiplication mod m fits in two m '
    + 'by m tables, and no entry ever leaves the m classes. Mod 3 the addition table has a 0 in '
    + 'every row exactly once — 0 + 0, 1 + 2, 2 + 1 — so every class has a NEGATIVE and '
    + 'subtraction never fails anywhere, which is why division is the only one of the four that '
    + 'is a problem. The multiplication table is where the third part is read off: the number of '
    + 'DISTINCT entries in row c is m ÷ gcd(c, m), and row c contains a 1 exactly when c can be '
    + 'cancelled. Mod 12 that is four rows of twelve; mod 3 it is both nonzero rows, because 3 '
    + 'is prime and so shares no factor with 1 or 2 — the comparison, not a general law about '
    + 'primes, which is further up. Fifth, SOLVING ax ≡ b (mod m) IS ONE DIVISIBILITY QUESTION '
    + 'AND THEN ONE MULTIPLICATION. Because ≡ means m divides ax − b, the congruence is the '
    + 'two-unknown equation ax − my = b written shorter, and `euclidean-algorithm`\'s Bézout '
    + 'identity says exactly which right-hand sides such an equation can reach: the values of '
    + 'ax + mz are precisely the multiples of g = gcd(a, m). So there is a solution exactly when '
    + 'g divides b, and the test is one division. Mod 12 with a = 8, g = gcd(8, 12) = 4: '
    + '8x ≡ 4 has solutions because 4 divides 4, and 8x ≡ 5 has NONE because 4 does not divide '
    + '5 — multiplying by 8 only ever lands on {0, 4, 8}, the three classes the third part '
    + 'counts, and 5 is not one of them. When g does divide b, divide the whole congruence by it, '
    + 'modulus included: 84x ≡ 36 (mod 360) becomes 7x ≡ 3 (mod 30), which is the third part\'s '
    + 'rule used forwards rather than as a warning. Now the coefficient is coprime to the '
    + 'modulus, so it HAS a reverse multiplier, and Bézout produces it instead of leaving you to '
    + 'spot it: 1 = (−3)·30 + 13·7 says 7⁻¹ ≡ 13 (mod 30), so x ≡ 13 × 3 = 39 ≡ 9 (mod 30). The '
    + 'reverse belongs to the PAIR and not to the 7 — the same 7 has reverse 579 modulo 2026, '
    + 'from the identity 1 = 579·7 − 2·2026 — and an inverse is unique once the modulus is '
    + 'fixed, since u ≡ u(au\') = (ua)u\' ≡ u\'. Sixth, THE ANSWER IS NEVER ONE NUMBER AND THE '
    + 'COUNT IS g. If x solves ax ≡ b (mod m) then so does x + m ÷ g, because a(m ÷ g) = '
    + '(a ÷ g)m is a multiple of m; and any two solutions differ by a multiple of m ÷ g, because '
    + 'm divides a(x₁ − x₂) forces m ÷ g to divide (a ÷ g)(x₁ − x₂) and those two are coprime. '
    + 'So the solutions are exactly ONE class modulo m ÷ g, which is g classes modulo m: '
    + '8x ≡ 4 (mod 12) is solved by 2, 5, 8 and 11, four of them, and 8x ≡ 0 (mod 12) by 0, 3, 6 '
    + 'and 9. That closes the third part\'s count from the other side. Multiplying by 8 reaches '
    + 'm ÷ g = 3 classes, each from g = 4 starting classes, and 3 × 4 = 12 accounts for every '
    + 'class there is. Seventh, TWO CONGRUENCES TO COPRIME MODULI ARE ONE CONGRUENCE IN '
    + 'DISGUISE, AND THE ANSWER IS ONE CLASS AT THE PRODUCT. Asked for an x with x ≡ a (mod m₁) '
    + 'and x ≡ b (mod m₂), spend the first congruence completely by writing x = a + m₁t — every '
    + 'solution of it has that shape and every t gives one — and the second becomes '
    + 'm₁t ≡ b − a (mod m₂), one congruence in one unknown. So nothing new has to be proved; the '
    + 'fifth part solves it. What COPRIMALITY buys is that the criterion cannot fail: gcd(m₁, m₂) '
    + 'has to divide b − a, and 1 divides everything, so a coprime pair is solvable for every '
    + 'pair of residues and the condition is removed rather than merely passed. Read the other '
    + 'way, coprime moduli share no information, so neither congruence can contradict the other. '
    + 'With x ≡ 3 (mod 7) and x ≡ 9 (mod 30): 7t ≡ 6 (mod 30), and 7⁻¹ ≡ 13 from the identity '
    + 'the fifth part already divided out, so t ≡ 78 ≡ 18 and x = 3 + 7·18 = 129 — stated modulo '
    + '7 × 30 = 210, since t was pinned modulo 30. Uniqueness is the sixth part\'s cancellation '
    + 'used once: if x and y both solve it then x − y = 7s with 30 dividing 7s, and multiplying '
    + 'by 13 gives s ≡ 0 (mod 30), so x − y is a multiple of 210 and the solutions are exactly '
    + '129 + 210k. No lowest common multiple is invoked anywhere; the reverse multiplier does the '
    + 'whole step. AND THE COUNTS THEN PROVE EXISTENCE A SECOND TIME, which is the one argument '
    + 'here neither prerequisite could have made: the map sending a class modulo 210 to its pair '
    + 'of residues is injective by that uniqueness, and runs between 210 classes and 7 × 30 = 210 '
    + 'pairs, so it is onto — every pair of residues is presented by some class, obtained by '
    + 'counting rather than by solving. Eighth, WITHOUT COPRIMALITY WHAT FAILS IS A COUNT. Both '
    + 'congruences fix x modulo g = gcd(m₁, m₂), and if they fix it differently no integer can '
    + 'satisfy both: x ≡ 1 (mod 4) makes x odd and x ≡ 4 (mod 6) makes x even, decided with no '
    + 'arithmetic at all. As a division it is the fifth part\'s criterion unchanged — 4 − 1 = 3 '
    + 'leaves remainder 1 on division by 2, and that 1 is the refutation; move the second residue '
    + 'to 3 and the difference 2 leaves remainder 0, so x ≡ 1 (mod 4) with x ≡ 3 (mod 6) is '
    + 'solvable and comes to x ≡ 9 (mod 12), one class modulo m₁m₂ ÷ g rather than modulo m₁m₂. '
    + 'The damage measured honestly is a number and not a verdict: the residue map reaches '
    + 'm₁m₂ ÷ g of the m₁m₂ pairs, so m₁m₂ − m₁m₂ ÷ g are unreachable — 24 − 12 = 12 for the '
    + 'moduli 4 and 6, half of them, against 210 − 210 = 0 for 7 and 30. The theorem\'s '
    + 'hypothesis and the surjectivity of that map are one fact counted two ways. Ninth, A '
    + 'MODULUS SPLITS INTO COPRIME PARTS, SO ONE QUESTION BECOMES SEVERAL. Run the seventh part '
    + 'backwards: if n = n₁n₂ with the parts coprime, a class modulo n IS a pair of classes '
    + 'modulo n₁ and n₂, so a question about arithmetic modulo n becomes the same question on '
    + 'each part with the answers recombined — and when the question is "how many classes", the '
    + 'counts MULTIPLY, because each pair of partial answers is exactly one class. The parts have '
    + 'to be coprime, which is the eighth part, and that forces the split to be into prime '
    + 'powers: `prime-factorisation` gives 12 = 2²·3, so 12 splits as 4 × 3 and NOT as 2 × 6. '
    + 'This settles a loose end the third part leaves open. Modulo 4 the classes with x² ≡ 1 are '
    + '1 and 3, modulo 3 they are 1 and 2, so there are 2 × 2 = 4 modulo 12 — namely 1, 5, 7 and '
    + '11, which are exactly the four reversible classes the third part found. "Every reversible '
    + 'class is its own reverse" says those two counts are EQUAL, so the peculiarity of 12 is the '
    + 'gap 4 − 4 = 0. One modulus over it is gone: 15 = 3 × 5 gives the same four square roots of '
    + '1 (1, 4, 11, 14) against EIGHT reversible classes, a gap of 4, with 2 · 8 ≡ 1 and '
    + '7 · 13 ≡ 1 breaking the pattern. So the third part was right to refuse to call it a rule, '
    + 'and this is the number that says why. What is NOT here is a boundary rather than a '
    + 'backlog. Which exponent sends a power to 1 in general is `fermat-euler`, now directly '
    + 'above — the 7¹⁰⁰ above is one square and a split exponent, not a theorem; φ(m) is never '
    + 'used to find an inverse because Bézout also handles the case g is not 1; and the reversible '
    + 'classes above are counted by LISTING them at two small moduli, so no multiplicative '
    + 'counting function is introduced and the identity φ(n₁n₂) = φ(n₁)φ(n₂) — the one corollary '
    + 'of the ninth part that cannot be stated without naming φ — is left where φ is. Which '
    + 'classes are squares is `quadratic-reciprocity`; the ninth part asks only which classes '
    + 'square to 1, settled by enumerating three or four of them. Equations required to have '
    + 'whole-number solutions are `diophantine-equations`, also now directly above: the pair of '
    + 'congruences in the seventh part is solved over the integers, but the question asked is '
    + 'always which CLASS, never which integers satisfy a shape. And the digit-sum test for '
    + '9 is NOT here although 10 ≡ 1 (mod 9) is its reason: `divisibility`, two layers down, '
    + 'already proves it from the places and proves it for every number, so it is cited rather '
    + 'than given a second proof. No task below asks for a class, for a set or for a yes: the '
    + 'engine grades an expression, so every question asks for a residue, a coefficient or a '
    + 'count, and the worked examples are where every class is written out.',
  medium: 'theorem',
  facetName: 'Concept',
  facetDoes: 'Which concept the statement has to be about.',
}

const CONCEPTS: Concept[] = [
  {
    id: 'modular-arithmetic',
    name: 'Modular arithmetic',
    subjectId: subject.id,
    scope: {
      id: 'modular-arithmetic',
      label: 'Modular arithmetic',
      hint: 'congruence modulo residue class modular arithmetic',
      /*
       * Carried verbatim from the map node, as every promotion since the fourth
       * has carried its own, and for the reason they state: widening a pattern
       * in the same change that adds material moves the recognition figure in
       * tests/atlas.mjs and the written-concept count at once, and afterwards
       * there is no way to say which edit moved which.
       *
       * IT FIRES ON A REAL TITLE, which is what makes `fidelity: 'checked'`
       * honest rather than merely declared. "Modular arithmetic" is the article
       * an encyclopaedia files this under, and tests/atlas.mjs has had a TITLES
       * row for it since before this concept was authored — written against the
       * map node, and it is the same pattern, so the row keeps its meaning and
       * needed no edit.
       *
       * THE SHORTFALL, named here so the next author does not have to find it.
       * "Congruence relation", "Residue class", "Modular exponentiation" and
       * "Montgomery modular multiplication" are real articles and this pattern
       * takes none of them. The third and fourth are not this concept's
       * business — the one is `fermat-euler`'s and the other is an
       * implementation technique the map does not carry — but the first two
       * plainly are, and they are a genuine miss recorded rather than fixed.
       * Widening to /\bcongruence\b/i is NOT the repair and is the reason this
       * is worth writing down: geometry's congruence is a different idea
       * sharing a word, tests/atlas.mjs already forbids "Congruence (geometry)"
       * to this concept by name, and a widening would break that row by
       * claiming the article.
       */
      match: /\bmodular arithmetic\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'produce-a-residue-and-the-number-of-classes-a-modulus-cuts',
        statement:
          'Produce the residue of a number for a given modulus, and produce how many classes '
          + 'that modulus cuts a set of integers into together with the pair count those classes '
          + 'carry. Producing the residue rather than being handed it is the point: it is one '
          + 'division, and the class it names is an infinite set of integers that the single '
          + 'number stands in for.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-a-sum-product-or-power-modulo-m-by-reducing-first',
        statement:
          'Produce a sum, a product or a power modulo m by reducing the inputs before combining '
          + 'them, and get the class the full calculation would have given. A learner who can do '
          + 'this at a negative representative and at a square has used the respecting property '
          + 'rather than been told it, because choosing the easier member of a class is only '
          + 'available if the answer provably does not depend on which member was chosen.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'decide-a-cancellation-by-the-gcd-and-count-the-classes-reached',
        statement:
          'Decide whether a common factor may be cancelled from a congruence by producing the '
          + 'numbers that settle it: the difference of the two products, the difference of the '
          + 'two factors, and how many of the m classes multiplying by that factor reaches. The '
          + 'last of the three is m ÷ gcd(c, m) and is m exactly when the cancellation is legal, '
          + 'so a verdict nothing in this build can grade is answered with a count that it can.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'congruence-is-one-divisibility-and-its-classes-are-the-remainders',
        conceptId: 'modular-arithmetic',
        statement:
          'Fix a modulus m. To say a ≡ b (mod m) is to say ONE thing: m divides a − b. That is '
          + 'the definition, and the first job is to show it is the same condition as "a and b '
          + 'leave the same remainder on division by m", because the second is what makes it '
          + 'computable and the first is what makes it provable. Forwards is a cancellation: if '
          + 'a = mq₁ + r and b = mq₂ + r then a − b = m(q₁ − q₂), and the two rs have gone. '
          + 'Backwards needs `division-algorithm`\'s window. Write a = mq₁ + r₁ and b = mq₂ + r₂ '
          + 'with both remainders in 0 ≤ r < m. Then a − b = m(q₁ − q₂) + (r₁ − r₂), so if m '
          + 'divides a − b it divides r₁ − r₂ as well — and r₁ − r₂ is a difference of two '
          + 'numbers each at least 0 and less than m, so it is smaller than m in size. The only '
          + 'multiple of m smaller than m in size is 0, so r₁ = r₂. That is the same trapping '
          + 'argument the division algorithm uses to make its own pair unique, used once more. '
          + 'Congruence mod m is then an equivalence relation, and all three of `relations`\' '
          + 'shortfalls are 0 rather than merely claimed: m divides 0, so every (a, a) is '
          + 'present; m divides a − b exactly when it divides b − a, which is the same multiple '
          + 'negated; and (a − b) + (b − c) = a − c, so two multiples of m add to a third. '
          + 'Therefore the classes exist, and the second half of the definition says what they '
          + 'ARE: the class of a is everything leaving a\'s remainder, so there is one class per '
          + 'remainder and there are exactly m of them, whatever set of integers you look at. '
          + 'The size of each class is what the set supplies; the NUMBER of classes is the '
          + 'modulus and nothing else.',
        position: 1,
        workedExample: {
          problem:
            'Work on the twelve numbers 1 to 12, which is where `relations` left off: congruence '
            + 'mod 3 cut them into {3, 6, 9, 12}, {1, 4, 7, 10} and {2, 5, 8, 11}. Check that '
            + '4 ≡ 10 (mod 3) by both readings of the definition. Then run the same cut at '
            + 'm = 12 and at m = 4 on the same twelve numbers, say how many classes and how big '
            + 'each is, and check each against that concept\'s sum of the squares of the class '
            + 'sizes.',
          subgoals: [
            {
              label: 'Check one pair by both readings, which is the definition meeting the computation',
              detail:
                'By the divisibility reading: 10 − 4 = 6 and 3 divides 6, so 4 ≡ 10 (mod 3). By '
                + 'the remainder reading: 4 = 3·1 + 1 and 10 = 3·3 + 1, and both remainders are '
                + '1. The two agree, and they had to — the forwards direction is the rs '
                + 'cancelling out of the subtraction, which here is 10 − 4 = (3·3 + 1) − '
                + '(3·1 + 1) = 3·2. Notice which reading did less work: the divisibility one '
                + 'needed one subtraction, the remainder one needed two divisions.',
              socratic:
                'You have 4 and 10 and the modulus 3. One reading of ≡ asks you to subtract and '
                + 'one asks you to divide twice. Do both — and when the two remainders come out '
                + 'equal, where in the subtraction did they go?',
            },
            {
              label: 'Close the backwards direction, where the window does the work',
              detail:
                'The forwards direction above is a cancellation and needs nothing. Backwards is '
                + 'the half that can fail if the remainders are allowed to roam. Suppose 3 '
                + 'divides a − b, and write a = 3q₁ + r₁ and b = 3q₂ + r₂ with r₁ and r₂ each 0, '
                + '1 or 2. Then a − b = 3(q₁ − q₂) + (r₁ − r₂), so 3 divides r₁ − r₂. But the '
                + 'biggest r₁ − r₂ can be is 2 − 0 = 2 and the smallest is 0 − 2 = −2, so it is '
                + 'strictly between −3 and 3 — and the only multiple of 3 in there is 0. So '
                + 'r₁ = r₂. The window 0 ≤ r < m is not decoration on the division algorithm; it '
                + 'is what makes this step available.',
              socratic:
                '3 divides r₁ − r₂, and both remainders are 0, 1 or 2. What is the largest r₁ − '
                + 'r₂ could possibly be, and which multiples of 3 are left once you know that?',
            },
            {
              label: 'Run the three shortfalls, which is the entry condition this subject inherits',
              detail:
                '`relations` asks for three counts and calls a relation an equivalence when all '
                + 'three are 0. Reflexive: a − a = 0 and every m divides 0, so no (a, a) is '
                + 'missing and the shortfall is 0. Symmetric: b − a is −(a − b), and a number '
                + 'divides a quantity exactly when it divides its negative, so no reverse is '
                + 'missing — shortfall 0. Transitive: if m divides a − b and m divides b − c then '
                + 'it divides their sum, which is (a − b) + (b − c) = a − c, so nothing is missing '
                + 'there either. Three zeros, so the classes exist and are a partition. That is '
                + 'why this concept may talk about "the class of 4" at all: without transitivity '
                + 'the collection of things congruent to 4 and the collection congruent to 10 '
                + 'could overlap without being equal.',
              socratic:
                'Run the three counts for congruence mod 3. For transitivity you are given that '
                + '3 divides a − b and b − c — what do you add together, and what does the '
                + 'middle term do?',
            },
            {
              label: 'Change the modulus and watch only the CLASS COUNT follow it',
              detail:
                'Mod 3 on 1 to 12: three classes of four, as `relations` found, and the sum of '
                + 'the squares of the class sizes is 3 × 4² = 48 pairs. Now mod 12 on the same '
                + 'twelve numbers. The remainders of 1, 2, …, 11, 12 on division by 12 are 1, 2, '
                + '…, 11, 0 — twelve different remainders — so there are twelve classes of ONE '
                + 'and the count of pairs collapses to 12 × 1² = 12, which are just the twelve '
                + '(a, a). That is the finest a cut can be. Now mod 4: the remainders are 0, 1, '
                + '2, 3 and the twelve numbers spread evenly, so four classes of three — '
                + '{4, 8, 12}, {1, 5, 9}, {2, 6, 10}, {3, 7, 11} — and 4 × 3² = 36 pairs. Three '
                + 'moduli, one set of twelve numbers, and the class COUNT was the modulus every '
                + 'time while the class SIZE was 12 ÷ m. The twelve numbers never changed; what '
                + 'changed is how coarsely they are being looked at.',
              socratic:
                'The same twelve numbers are cut by m = 3, then 12, then 4. One of "how many '
                + 'classes" and "how big is each" is fixed by the modulus alone and the other '
                + 'needs the set. Which is which, and what makes m = 12 the extreme case here?',
            },
          ],
          answer:
            '4 ≡ 10 (mod 3): 10 − 4 = 6 is a multiple of 3, and both leave remainder 1. The '
            + 'three shortfalls are 0, 0 and 0, so congruence mod m is an equivalence relation '
            + 'and its classes are the m remainders. On 1 to 12: mod 3 gives 3 classes of 4 and '
            + '3 × 4² = 48 pairs; mod 12 gives 12 classes of 1 and 12 × 1² = 12 pairs; mod 4 '
            + 'gives 4 classes of 3 and 4 × 3² = 36 pairs.',
        },
      },
      {
        id: 'congruence-respects-addition-and-multiplication-so-a-class-is-enough',
        conceptId: 'modular-arithmetic',
        statement:
          'Everything this concept is for rests on one property, and it is a property of + and × '
          + 'specifically. If a ≡ a\' and b ≡ b\' (mod m), then a + b ≡ a\' + b\' and '
          + 'ab ≡ a\'b\' (mod m). The proofs are two lines. Write a − a\' = ms and b − b\' = mt. '
          + 'For the sum, (a + b) − (a\' + b\') = ms + mt = m(s + t). For the product the trick '
          + 'is to change one factor at a time: ab − a\'b\' = ab − a\'b + a\'b − a\'b\' = '
          + 'b(a − a\') + a\'(b − b\') = m(bs + a\'t). Both differences are multiples of m, so '
          + 'both results are congruent. What that BUYS is the licence to replace any number by '
          + 'any other member of its class before you combine them: the answer may come out as a '
          + 'different integer, but never as a different class. That is what "well defined on the '
          + 'classes" means, and it is why there is an arithmetic here at all rather than a '
          + 'coincidence. Three things follow immediately. You may always reduce first, which '
          + 'keeps every number below m. You may choose a NEGATIVE representative, since the '
          + 'class of 10 mod 12 is also the class of −2, and −2 is smaller to multiply with. And '
          + 'you may split a power, since a square that reduces to 1 makes every even power 1 — '
          + 'applying the product rule repeatedly rather than invoking anything new.',
        position: 2,
        workedExample: {
          problem:
            'Work modulo 12 on 2026 and 7 — the pair `euclidean-algorithm` runs its second '
            + 'example on. Reduce each. Then compute 2026 + 7 and 2026 × 7 mod 12 twice, once '
            + 'from the full numbers and once from the residues, and check the two agree. Redo '
            + 'the product with the negative representative of 2026. Finally give 7¹⁰⁰ mod 12.',
          subgoals: [
            {
              label: 'Reduce each number once, which is the only division in the whole problem',
              detail:
                '12·168 = 2016 and 2026 − 2016 = 10, so 2026 = 12·168 + 10 and 2026 ≡ 10 '
                + '(mod 12). The 10 is admissible as a residue because 0 ≤ 10 < 12; if it had '
                + 'come out 12 or more the quotient would have been the thing that was wrong, '
                + 'which is `division-algorithm`\'s window again. And 7 = 12·0 + 7, so 7 is '
                + 'already its own residue — a number smaller than the modulus is reduced '
                + 'already. From here on 2026 can be forgotten, which is the whole economy of '
                + 'the method.',
              socratic:
                '2026 and the modulus 12. How many whole 12s fit, and what is left — and once '
                + 'you have the leftover, what entitles you to stop carrying the 2026 around?',
            },
            {
              label: 'Prove the replacement is safe, separately for the sum and for the product',
              detail:
                'Suppose a − a\' = 12s and b − b\' = 12t. Sum: (a + b) − (a\' + b\') = '
                + '12s + 12t = 12(s + t), a multiple of 12, so the two sums are congruent. '
                + 'Product: the difference ab − a\'b\' does not factor directly, so change one '
                + 'factor at a time — ab − a\'b\' = (ab − a\'b) + (a\'b − a\'b\') = '
                + 'b(a − a\') + a\'(b − b\') = 12(bs + a\'t), again a multiple of 12. This is '
                + 'the one place in the concept where the work is an argument rather than a '
                + 'calculation, and it is the load-bearing one: everything below is licensed by '
                + 'it, and without it "reduce first" would be a habit that happens to work on '
                + 'the examples somebody chose.',
              socratic:
                'You want ab − a\'b\' to be a multiple of 12, knowing only that a − a\' and '
                + 'b − b\' are. Subtracting the two products directly gives nothing to factor — '
                + 'what can you add and subtract in the middle so that each half has a known '
                + 'multiple in it?',
            },
            {
              label: 'Do both arithmetics and compare, which is where the saving becomes visible',
              detail:
                'The long way: 2026 + 7 = 2033, and 12·169 = 2028, so 2033 = 12·169 + 5 and the '
                + 'sum is 5. Then 2026 × 7 = 14182, and 12·1181 = 14172, so 14182 = 12·1181 + 10 '
                + 'and the product is 10. The short way: 10 + 7 = 17 = 12 + 5, so 5. And '
                + '10 × 7 = 70 = 12·5 + 10, so 10. Both agree, and the second route never built '
                + 'a four- or five-digit number or divided one. The agreement is not luck; it is '
                + 'the previous subgoal, with a\' = 10 and b\' = 7.',
              socratic:
                'Compute 2026 × 7 mod 12 both ways. The two routes divide different numbers by '
                + '12 — which numbers, and which subgoal is the reason they cannot disagree?',
            },
            {
              label: 'Take a NEGATIVE representative, which is where the freedom actually pays',
              detail:
                '10 − 12 = −2, so 2026 ≡ 10 ≡ −2 (mod 12): the class of 2026 contains −2 just as '
                + 'much as it contains 10 or 2026. Using it, −2 × 7 = −14, and −14 + 24 = 10, so '
                + 'the product is 10 — the same class, by a multiplication of 2 by 7. And '
                + '−2 + 7 = 5, the sum, with no reduction needed at all. The smallest '
                + 'representative in SIZE is often negative, and the previous subgoal is what '
                + 'makes reaching for it legitimate rather than a dodge: every member of the '
                + 'class gives the same answer, so take the one you would rather multiply with.',
              socratic:
                '2026 ≡ 10 (mod 12), and 10 − 12 = −2. Multiply −2 by 7 instead of 10 by 7 — you '
                + 'get a negative number, so what has to be added to land in 0 ≤ r < 12, and why '
                + 'were you allowed to swap 10 for −2 in the first place?',
            },
            {
              label: 'Split the exponent, which is the product rule used fifty times over',
              detail:
                '7² = 49 and 49 = 12·4 + 1, so 7² ≡ 1 (mod 12). Now 7¹⁰⁰ = (7²)⁵⁰, and the '
                + 'product rule applied fifty times says that a product of fifty things each '
                + 'congruent to 1 is congruent to 1⁵⁰ = 1. So 7¹⁰⁰ ≡ 1 (mod 12), from one '
                + 'squaring. Nothing new was used: the only property invoked is that replacing '
                + 'each 7² by 1 does not change the class, which is the second subgoal. The '
                + 'general question — which exponent sends a power to 1 for a given modulus — is '
                + '`fermat-euler`, four nodes up this area, and is NOT what happened here; this '
                + 'was one square that came out 1 and an exponent that happened to be even.',
              socratic:
                '7² reduces to 1 mod 12. What power of 7² is 7¹⁰⁰, and which property lets you '
                + 'replace each of those factors by 1 rather than multiplying them out?',
            },
          ],
          answer:
            '2026 ≡ 10 and 7 ≡ 7 (mod 12). The sum is 5 both ways — 2033 = 12·169 + 5 and '
            + '10 + 7 = 17 ≡ 5 — and the product is 10 both ways: 14182 = 12·1181 + 10 and '
            + '10 × 7 = 70 = 12·5 + 10. With the negative representative, −2 × 7 = −14 ≡ 10 and '
            + '−2 + 7 = 5, the same two classes. And 7² = 49 ≡ 1, so 7¹⁰⁰ = (7²)⁵⁰ ≡ 1 (mod 12).',
        },
      },
      {
        id: 'cancelling-a-factor-needs-it-coprime-to-the-modulus',
        conceptId: 'modular-arithmetic',
        statement:
          'Addition and multiplication came across; division does not, and this is the point of '
          + 'the concept most worth getting exactly right. From ca ≡ cb (mod m) you may NOT '
          + 'conclude a ≡ b (mod m). One pair settles it: mod 12, 2 × 2 = 4 and 2 × 8 = 16 ≡ 4, '
          + 'so the products are congruent, while 8 − 2 = 6 is not a multiple of 12 and so 2 and '
          + '8 are not. What went wrong is a shared factor and nothing else, and the correct '
          + 'statement says so. ca ≡ cb (mod m) means m divides c(a − b); dividing that '
          + 'divisibility through by the common part gives that m ÷ gcd(c, m) divides a − b. So '
          + 'the conclusion is a ≡ b modulo m ÷ gcd(c, m) — true in the example, since '
          + 'gcd(2, 12) = 2 and 6 does divide 8 − 2 — and the cancellation is valid at the '
          + 'ORIGINAL modulus exactly when gcd(c, m) = 1. That gives the verdict a number to be '
          + 'read off, in this subject\'s established way: multiplying all m classes by c lands '
          + 'on m ÷ gcd(c, m) of them, which is m exactly when c can be cancelled. Mod 12 that '
          + 'is 6 for c = 2, 4 for c = 3, 3 for c = 4, 2 for c = 6 — and 12 for c = 7. So the '
          + 'test is a gcd, which is `euclidean-algorithm` one layer down, and the four '
          + 'cancellable classes mod 12 are 1, 5, 7 and 11.',
        position: 3,
        workedExample: {
          problem:
            'Work modulo 12 — the gcd `euclidean-algorithm` finds for 360 and 84. Show that the '
            + '2 cannot be cancelled from 2 × 2 ≡ 2 × 8, by computing the difference of the two '
            + 'products and the difference of the two factors. Say what the cancellation IS '
            + 'entitled to conclude. Then count how many of the twelve classes multiplying by 2, '
            + 'by 4 and by 7 reaches, and list the classes that can be cancelled.',
          subgoals: [
            {
              label: 'Break the cancellation with one pair, which refutes it faster than any rule',
              detail:
                '2 × 2 = 4. 2 × 8 = 16, and 16 − 12 = 4, so 2 × 8 ≡ 4 as well: the two products '
                + 'are in the same class. Their difference is 16 − 4 = 12, a multiple of 12, '
                + 'which is the same statement. Now the factors: 8 − 2 = 6, and 6 is not a '
                + 'multiple of 12, so 2 and 8 are in DIFFERENT classes mod 12. The two products '
                + 'agree and the two factors do not, so "cancel the 2" is false as a general '
                + 'move, and a single pair of numbers is the whole refutation.',
              socratic:
                'Compute 2 × 2 and 2 × 8 mod 12, then compute 8 − 2. Two of those three numbers '
                + 'are multiples of 12 and one is not — which one, and what does that one '
                + 'forbid?',
            },
            {
              label: 'Find what the cancellation IS allowed to say, which locates the fault in the gcd',
              detail:
                'Nothing vanished; the conclusion was simply about a smaller modulus. '
                + '2a ≡ 2b (mod 12) says 12 divides 2(a − b). Take the 2 out of both sides of '
                + 'that divisibility and 6 divides a − b. And so it does in the example: '
                + '8 − 2 = 6. The number taken out is gcd(2, 12) = 2, and the surviving modulus '
                + 'is 12 ÷ 2 = 6. So the rule is: cancelling c leaves the conclusion modulo '
                + 'm ÷ gcd(c, m), and it survives at m itself exactly when gcd(c, m) = 1. The '
                + 'failure above was not division being forbidden, it was the modulus quietly '
                + 'shrinking.',
              socratic:
                '12 divides 2(a − b). Take the 2 across — what does the remaining divisibility '
                + 'say, and where in it does gcd(2, 12) appear?',
            },
            {
              label: 'Turn the verdict into a count of classes reached, which is this subject\'s habit',
              detail:
                'Multiply each of the twelve classes 0, 1, …, 11 by 2 and reduce: 0, 2, 4, 6, 8, '
                + '10, then 0, 2, 4, 6, 8, 10 again. Six distinct classes out of twelve, and '
                + '12 ÷ gcd(2, 12) = 12 ÷ 2 = 6. By 4: 0, 4, 8 and then repeats, three classes, '
                + 'and 12 ÷ 4 = 3. By 7: 0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5 — all twelve, and '
                + '12 ÷ gcd(7, 12) = 12 ÷ 1 = 12. The count is m ÷ gcd(c, m) every time, and it '
                + 'is a better answer than "no, you cannot cancel 2": it says the even classes '
                + 'are the only reachable ones and a learner can name all six.',
              socratic:
                'Multiply all twelve classes by 2 mod 12 and see how many different answers come '
                + 'out. Do it again for 4. What is the one number about c and 12 that predicts '
                + 'both counts?',
            },
            {
              label: 'List the safe multipliers, and stop where finding a reverse begins',
              detail:
                'The cancellable classes mod 12 are those with gcd(c, 12) = 1: 1, 5, 7 and 11 — '
                + 'four of the twelve, and the gcd is what decides each one, so the test is the '
                + 'Euclidean algorithm a layer down. Each of these four has a REVERSE '
                + 'multiplication, and here each is its own: 5² = 25 = 12·2 + 1, '
                + '7² = 49 = 12·4 + 1 and 11² = 121 = 12·10 + 1, all ≡ 1, and 1² = 1. That is a '
                + 'peculiarity of 12 and not a rule — mod 7, for instance, 3 × 5 = 15 ≡ 1, so '
                + 'the reverse of 3 is 5 and not 3. FINDING a reverse when it is not sitting in '
                + 'front of you is the Bézout identity\'s job, and solving ax ≡ b with it is '
                + '`linear-congruences`, the next concept of this subject — whose second point '
                + 'derives the mod 7 reverse just quoted rather than finding it by looking. This '
                + 'point stops at which multipliers have one.',
              socratic:
                'Which of 1 to 12 share no factor with 12, and what does each of those square to '
                + 'mod 12? Before you draw anything general from the pattern, what do 3 and 5 '
                + 'multiply to mod 7?',
            },
          ],
          answer:
            '2 × 8 − 2 × 2 = 12, a multiple of 12, so the products are congruent; but '
            + '8 − 2 = 6 is not, so the factors are not and the 2 cannot be cancelled. What '
            + 'survives is a ≡ b modulo 12 ÷ gcd(2, 12) = 6, and 6 does divide 8 − 2. '
            + 'Multiplying by 2 reaches 6 of the twelve classes, by 4 reaches 3, and by 7 '
            + 'reaches all 12 — m ÷ gcd(c, m) in each case. The cancellable classes mod 12 are '
            + '1, 5, 7 and 11.',
        },
      },
      {
        id: 'the-classes-are-a-closed-arithmetic-and-the-tables-show-which-cancel',
        conceptId: 'modular-arithmetic',
        statement:
          'Put the three points together and what is left is a complete arithmetic on finitely '
          + 'many objects, which is what "arithmetic on remainders" finally means. For a modulus '
          + 'm there are m classes, and addition and multiplication of classes are well defined, '
          + 'so each operation is an m by m table every entry of which is again one of the m '
          + 'classes. Nothing leaks out — that is CLOSURE, and it is the first thing the tables '
          + 'show. The second is that addition has an inverse everywhere: each row of the '
          + 'addition table contains 0 exactly once, because for any a the class of m − a adds '
          + 'to it to give m ≡ 0, so every class has a negative and subtraction never fails for '
          + 'any modulus at all. That is the sharp form of the previous point\'s result: of the '
          + 'four operations, three are total and division is the only one with a condition on '
          + 'it. The third is that the multiplication table is where that condition is read off. '
          + 'The number of DISTINCT entries in row c is m ÷ gcd(c, m), and row c contains a 1 '
          + 'exactly when c is cancellable — so the table does not merely illustrate the rule, '
          + 'it is the rule written out. Comparing two moduli is what makes the dependence '
          + 'visible: mod 12, four rows of twelve contain a 1, while mod 3 BOTH nonzero rows do, '
          + 'because 3 is prime and so shares no factor with 1 or 2.',
        position: 4,
        workedExample: {
          problem:
            'Write out addition and multiplication mod 3 on the classes 0, 1, 2. Check closure, '
            + 'find the negative of each class, and count the distinct entries in each '
            + 'multiplication row. Then do the two counts that matter for m = 12 — the negative '
            + 'of 5, and how many of the twelve rows contain a 1 — and say what the comparison '
            + 'with mod 3 turns on.',
          subgoals: [
            {
              label: 'Write the two tables and check nothing leaves the three classes',
              detail:
                'Addition mod 3, rows 0, 1, 2 across columns 0, 1, 2: row 0 is 0, 1, 2; row 1 is '
                + '1, 2, 0, because 1 + 2 = 3 ≡ 0; row 2 is 2, 0, 1. Multiplication: row 0 is 0, '
                + '0, 0; row 1 is 0, 1, 2; row 2 is 0, 2, 1, because 2 × 2 = 4 ≡ 1. Eighteen '
                + 'entries in all, and every one of them is 0, 1 or 2. Four of them came out as '
                + '3 or 4 before reducing — 1 + 2, 2 + 1, 2 + 2 and 2 × 2 — and reducing brought '
                + 'each back inside the three, which it had to: the second point proved the '
                + 'result\'s class does not depend on which representatives you combine, and '
                + 'the three classes are all there are to land in. That is what makes this a '
                + 'closed arithmetic rather than a table of coincidences.',
              socratic:
                'Fill in both 3 by 3 tables for m = 3. Some entries come out as 3 or 4 before '
                + 'reducing — which ones, and what would it mean for the system if one of them '
                + 'had reduced to something other than 0, 1 or 2?',
            },
            {
              label: 'Find the negatives, which is why subtraction is never the problem',
              detail:
                'Look for 0 in each row of the addition table. Row 0 has it at column 0, row 1 '
                + 'at column 2, row 2 at column 1 — exactly once each. So −0 ≡ 0, −1 ≡ 2 and '
                + '−2 ≡ 1 (mod 3), and subtraction is just addition of these. The reason it '
                + 'works for every modulus and every class is one line: a + (m − a) = m ≡ 0, and '
                + 'm − a is a class whatever a is. Mod 12 that gives −5 ≡ 12 − 5 = 7, and '
                + 'indeed 5 + 7 = 12 ≡ 0. So three of the four operations are total, for free, '
                + 'and the previous point\'s condition attaches to division alone.',
              socratic:
                'Each row of the addition table has exactly one 0 in it. Where are they for '
                + 'm = 3, and for a general modulus which class do you add to a to reach 0 — '
                + 'what is it about that recipe that stops it ever running out?',
            },
            {
              label: 'Count the distinct entries per multiplication row, which is the previous point on a page',
              detail:
                'Mod 3, row 1 is 0, 1, 2 — three distinct — and row 2 is 0, 2, 1, also three. '
                + 'Row 0 is 0, 0, 0, one distinct. Against 3 ÷ gcd(c, 3): c = 1 gives 3, c = 2 '
                + 'gives 3, and c = 0 gives 3 ÷ 3 = 1. All three match. Mod 12 the same formula '
                + 'gave 6 for row 2 and 12 for row 7 in the previous point, and those are the '
                + 'row lengths you would count off a twelve by twelve table. So the count is not '
                + 'a second fact about tables; it is the cancellation rule seen as "how much of '
                + 'the row is wasted on repeats".',
              socratic:
                'How many different entries has each multiplication row mod 3, row 0 included, '
                + 'and does each one match 3 ÷ gcd(c, 3)? What does row 0 having only a single '
                + 'entry say about multiplying by 0?',
            },
            {
              label: 'Compare two moduli by counting the rows with a 1, which is where the modulus matters',
              detail:
                'A row containing a 1 is a class with a reverse multiplication, which is a class '
                + 'that can be cancelled. Mod 3: row 1 has one and row 2 has one, so BOTH '
                + 'nonzero rows do — two of the three classes. Mod 12: only rows 1, 5, 7 and 11, '
                + 'so four of the twelve. The difference is not that 3 is small; it is that 3 is '
                + 'PRIME, so no c among 1 and 2 can share a factor with it and gcd(c, 3) = 1 '
                + 'automatically, while 12 = 2² × 3 shares a factor with eight of its twelve '
                + 'classes. That is a comparison of two finished tables and not a general law '
                + 'about primes: the law, and the count of cancellable classes for any modulus, '
                + 'is `fermat-euler` further up this area.',
              socratic:
                'Count the rows containing a 1 in the multiplication table mod 3, and then mod '
                + '12. Both answers are "how many classes share no factor with the modulus" — so '
                + 'what is it about 3 that makes its answer as large as it could be?',
            },
          ],
          answer:
            'Both tables mod 3 are closed, all eighteen entries being 0, 1 or 2. Each addition '
            + 'row has exactly one 0, giving −0 ≡ 0, −1 ≡ 2, −2 ≡ 1, and in general '
            + 'a + (m − a) ≡ 0, so mod 12 −5 ≡ 7. The distinct-entry counts in the '
            + 'multiplication rows are 1, 3, 3, matching 3 ÷ gcd(c, 3). Rows containing a 1: '
            + 'both nonzero rows mod 3, against four of twelve mod 12 (1, 5, 7, 11) — the '
            + 'difference being that 3 is prime and 12 is not.',
        },
      },
    ],
  },
  {
    id: 'linear-congruences',
    name: 'Linear congruences and inverses',
    subjectId: subject.id,
    scope: {
      id: 'linear-congruences',
      label: 'Linear congruences and inverses',
      hint: 'linear congruence modular inverse solvability',
      /*
       * Carried verbatim from the map node, as every promotion since the fourth
       * has carried its own, and for the reason they state: widening a pattern
       * in the same change that adds material moves the recognition figure in
       * tests/atlas.mjs and the written-concept count at once, and afterwards
       * there is no way to say which edit moved which.
       *
       * TWO BRANCHES, SO TWO ROWS IN tests/atlas.mjs, which is the sixtieth
       * promotion's rule and the thing `fidelity: 'checked'` actually needs.
       * `fidelityMismatches` asks whether a checked concept HAS a pattern, not
       * whether the pattern fires on anything, so a branch no article is titled
       * with is dead and invisible. One row per branch is what stops that.
       *
       * AND THE TWO BRANCHES ARE NOT IN THE SAME STATE, which is recorded here
       * because it is the honest half. "Modular multiplicative inverse" is an
       * article an encyclopaedia really has, so the second branch is live on a
       * title and that is what makes `checked` a claim rather than a hope. The
       * `linear congruence` branch was NOT verified against a provider by this
       * promotion: its row in tests/atlas.mjs pins the pattern's behaviour on
       * the string, which stops a later narrowing from killing the branch in
       * silence, and it is not evidence that a page is titled that way. An
       * encyclopaedia files most of this material under "Modular arithmetic" and
       * "Chinese remainder theorem", both of which belong to other concepts.
       * Measuring that branch is a separate change from writing the material,
       * exactly as the `rank-nullity` and `descriptive-statistics` shortfalls
       * were.
       *
       * THE NEAR MISS WORTH NAMING is "Linear congruential generator", a real
       * article about a random-number method and not about this. The pattern
       * misses it because `\b...congruence\b` requires the whole word and the
       * title has "congruential" — so the thing keeping it out is a word
       * boundary, and a relaxation to /\blinear congruen/i takes it. There is a
       * MUST_NOT row for it.
       */
      match: /\b(linear congruence|modular multiplicative inverse)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'decide-solvability-by-dividing-the-right-hand-side-by-the-gcd',
        statement:
          'Decide whether ax ≡ b (mod m) has any solution by producing the remainder b leaves '
          + 'on division by gcd(a, m) — 0 exactly when there is one. Producing the remainder '
          + 'rather than announcing a verdict is what makes the decision observable, and the '
          + 'nonzero case is the more useful of the two: the number IS the refutation, in the '
          + 'way a difference that is not a multiple of the modulus refutes a cancellation one '
          + 'concept down.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-and-check-a-modular-inverse-from-a-bezout-identity',
        statement:
          'Produce the reverse multiplier of a class, modulo a modulus coprime to it, by running '
          + 'the Euclidean algorithm backwards into an identity au + mv = 1, and check it by '
          + 'producing au − m·k = 1. A learner who can do this has stopped needing the inverse '
          + 'to be guessable: 7⁻¹ is 579 modulo 2026 and 13 modulo 30, and neither is findable '
          + 'by inspection, which is precisely why the previous concept had to stop where it did.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-the-solutions-of-a-linear-congruence-and-how-many-there-are',
        statement:
          'Produce a solution of ax ≡ b (mod m) by dividing the congruence through by '
          + 'g = gcd(a, m), multiplying by the inverse of a ÷ g modulo m ÷ g, and reducing — and '
          + 'produce how many solutions there are modulo m, which is g. The count is the part '
          + 'most often got wrong by being got silently: a learner who answers with one number '
          + 'has answered a question about a class with a representative, and the last point '
          + 'exists to make that difference a number.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'a-congruence-is-a-two-unknown-equation-and-the-gcd-decides-it',
        conceptId: 'linear-congruences',
        statement:
          'ax ≡ b (mod m) says m divides ax − b, which says ax − b = my for some integer y. So a '
          + 'linear congruence is the two-unknown equation ax − my = b written shorter, and the '
          + 'question "is it solvable" is a question about which values ax + mz can take as x '
          + 'and z range over the integers. `euclidean-algorithm` answers that one: the Bézout '
          + 'identity produces g = gcd(a, m) as such a combination, every combination is a '
          + 'multiple of g because g divides both a and m, and scaling the identity reaches every '
          + 'multiple. So the values of ax + mz are EXACTLY the multiples of g, and ax ≡ b '
          + '(mod m) has a solution exactly when g divides b. One division decides it. Read on '
          + 'the classes this is the previous concept\'s own count seen from the other side: '
          + 'multiplying every class by a lands on m ÷ g of the m classes, and those m ÷ g are '
          + 'the multiples of g, so b is reachable exactly when it is one of them. The criterion '
          + 'is not a new fact about congruences; it is what that count was counting.',
        position: 1,
        workedExample: {
          problem:
            'Work modulo 12, on the twelve classes the previous concept built both tables for, '
            + 'with a = 8. Turn 8x ≡ 4 (mod 12) into an equation in two unknowns. Work out which '
            + 'classes 8x can be, say which of 8x ≡ 4 and 8x ≡ 5 is solvable and which is not, '
            + 'and for the solvable one find every solution among the twelve classes.',
          subgoals: [
            {
              label: 'Unfold the ≡ into an equation, which is where the second unknown comes from',
              detail:
                '8x ≡ 4 (mod 12) means 12 divides 8x − 4, by the definition the previous '
                + 'concept\'s first point settled. To say 12 divides something is to say it is '
                + '12 times an integer, so 8x − 4 = 12y for some y, or 8x − 12y = 4. The y is '
                + 'not an extra assumption — it is the quotient that was hidden inside the word '
                + '"divides", and naming it is what turns a statement about one unknown in a '
                + 'quotient ring into an ordinary equation in two unknowns over the integers. '
                + 'That is why the solvability question is answerable at all: there is a shipped '
                + 'theorem about which numbers 8x − 12y can equal.',
              socratic:
                '8x ≡ 4 (mod 12) says 12 divides 8x − 4. Write out what "12 divides something" '
                + 'means as an equation — what new letter appears, and where was it hiding '
                + 'before you wrote it down?',
            },
            {
              label: 'List what 8x can be, which the previous concept already counted',
              detail:
                'Multiply each of the twelve classes by 8 and reduce: 8·0 = 0, 8·1 = 8, '
                + '8·2 = 16 ≡ 4, 8·3 = 24 ≡ 0, 8·4 = 32 ≡ 8, 8·5 = 40 ≡ 4, and from there it '
                + 'repeats — 0, 8, 4, 0, 8, 4, 0, 8, 4, 0, 8, 4. So 8x is only ever 0, 4 or 8: '
                + 'THREE classes out of twelve, and 12 ÷ gcd(8, 12) = 12 ÷ 4 = 3, which is the '
                + 'previous concept\'s formula at a multiplier it did not run. Notice what those '
                + 'three are: 0, 4 and 8 are the multiples of 4, and 4 is the gcd. That is not a '
                + 'feature of 8 and 12 — Bézout makes the reachable values the multiples of the '
                + 'gcd for every pair.',
              socratic:
                'Multiply all twelve classes by 8 mod 12 and write down the different answers '
                + 'you get. There are fewer than twelve — how many, and what do the ones you got '
                + 'all have in common with gcd(8, 12)?',
            },
            {
              label: 'Decide both congruences by one division each, and keep the number that refutes',
              detail:
                'g = gcd(8, 12) = 4. For 8x ≡ 4: divide the right-hand side by 4 and the '
                + 'remainder is 0, since 4 = 4·1 + 0, so 4 is a multiple of the gcd and there IS '
                + 'a solution — and indeed 4 is in the list above. For 8x ≡ 5: 5 = 4·1 + 1, '
                + 'remainder 1, so 5 is not a multiple of 4 and there is NO solution. The 1 is '
                + 'worth keeping rather than discarding, for the same reason the previous '
                + 'concept keeps the 6 in 8 − 2 = 6: it is a number that settles a question in '
                + 'the negative, so an engine that grades expressions can carry the refutation. '
                + 'And the list above confirms it directly — 5 is not 0, 4 or 8, so no x '
                + 'whatever makes 8x land on it.',
              socratic:
                'gcd(8, 12) = 4. Divide 4 by it, then divide 5 by it. One remainder is 0 and one '
                + 'is not — which congruence does each belong to, and which of the two '
                + 'remainders is the one that tells you something cannot be done?',
            },
            {
              label: 'Find every solution of the solvable one, and notice how many there are',
              detail:
                'From the list, 8x ≡ 4 exactly when x is 2, 5, 8 or 11 — the four places a 4 '
                + 'appeared. Check one: 8·11 = 88 and 12·7 = 84, so 88 ≡ 4. FOUR solutions among '
                + 'twelve classes, not one, and 4 = gcd(8, 12) again. They are also evenly '
                + 'spaced, three apart, and 3 = 12 ÷ 4. So the solution set has a shape rather '
                + 'than being a list, and both numbers in that shape are made out of the gcd. '
                + 'This point stops at the observation; the fourth point proves it, because the '
                + 'proof needs the inverse the second point builds.',
              socratic:
                'Your list says 8x is 4 when x is 2, 5, 8 or 11. Count them, then look at the '
                + 'gaps between them. Both numbers you get can be built out of 12 and '
                + 'gcd(8, 12) = 4 — how?',
            },
          ],
          answer:
            '8x ≡ 4 (mod 12) is the equation 8x − 12y = 4. Multiplying the twelve classes by 8 '
            + 'reaches only 0, 4 and 8 — three classes, which is 12 ÷ gcd(8, 12) = 3, and they '
            + 'are the multiples of the gcd. So 8x ≡ 4 is solvable because 4 leaves remainder 0 '
            + 'on division by 4, and 8x ≡ 5 is not because 5 leaves remainder 1. The solutions '
            + 'of 8x ≡ 4 are x ≡ 2, 5, 8, 11 (mod 12): four of them, spaced 12 ÷ 4 = 3 apart.',
        },
      },
      {
        id: 'bezout-produces-the-reverse-multiplier-when-the-gcd-is-one',
        conceptId: 'linear-congruences',
        statement:
          'When gcd(a, m) = 1 the Bézout identity reads au + mv = 1 for some integers u and v. '
          + 'Read that modulo m and the mv disappears, leaving au ≡ 1 (mod m): the u is a reverse '
          + 'multiplier for a, and the identity did not merely prove one exists, it produced it. '
          + 'That is the whole advance over the previous concept, which could say which classes '
          + 'mod 12 have a reverse and could only find them by squaring and looking. The reverse '
          + 'is unique as a class, by one line: if au ≡ 1 and au\' ≡ 1 then '
          + 'u ≡ u(au\') = (ua)u\' ≡ u\', so any two candidates are congruent. Two things are '
          + 'worth getting straight at once. The inverse belongs to the PAIR (a, m) and not to '
          + 'a: the same 7 has reverse 579 modulo 2026 and reverse 13 modulo 30. And the identity '
          + 'is symmetric in a and m, so ONE run of the algorithm produces two inverses — u is '
          + 'a\'s reverse mod m, and v is m\'s reverse mod a.',
        position: 2,
        workedExample: {
          problem:
            'Take 2026 and 7, the pair `euclidean-algorithm`\'s second worked example runs, where '
            + 'gcd(2026, 7) = 1 in three divisions. Run those divisions, turn them into a Bézout '
            + 'identity, and read off the reverse multiplier of 7 modulo 2026. Then read the SAME '
            + 'identity modulo 7 and say what it gives — the previous concept ends by asserting '
            + 'that 3 × 5 ≡ 1 (mod 7), found by looking.',
          subgoals: [
            {
              label: 'Run the divisions forward, which is the prerequisite\'s own three lines',
              detail:
                '2026 = 7·289 + 3, since 7·289 = 2023. Then 7 = 3·2 + 1. Then 3 = 1·3 + 0, and '
                + 'the last nonzero remainder is 1, so gcd(2026, 7) = 1 and 7 is invertible '
                + 'modulo 2026. Nothing here is new — it is the prerequisite\'s second example '
                + 'verbatim — and the reason to run it again is that this concept needs the '
                + 'MIDDLE lines, not the answer. A learner who recorded only "the gcd is 1" has '
                + 'thrown away the two equations the inverse is built from, which is the one '
                + 'practical difference between that concept and this one.',
              socratic:
                'Divide 2026 by 7, then divide 7 by the remainder, then again. You stop when a '
                + 'remainder is 0 — but this time you need to keep the lines, so which two '
                + 'equations have you written down before the last one?',
            },
            {
              label: 'Walk the divisions backwards into an identity, one substitution per line',
              detail:
                'Start at the line that produced the 1 and make 1 the subject: from 7 = 3·2 + 1, '
                + '1 = 7 − 3·2. The 3 in that is a remainder, so replace it using the line '
                + 'above: 3 = 2026 − 7·289. Substituting, 1 = 7 − 2(2026 − 7·289) = '
                + '7 − 2·2026 + 578·7 = 579·7 − 2·2026. Check it: 579·7 = 4053 and 2·2026 = 4052, '
                + 'and 4053 − 4052 = 1. Each step replaces one remainder by the two numbers that '
                + 'produced it, so the identity ends up written in 2026 and 7 alone — which is '
                + 'the point, since those are the two numbers a modulus and a class are made of.',
              socratic:
                'You have 1 = 7 − 3·2, and the 3 came from dividing 2026 by 7. Substitute what '
                + 'the 3 is equal to — after collecting the 7s, which two numbers is 1 now '
                + 'written in terms of, and what are their coefficients?',
            },
            {
              label: 'Read the identity modulo 2026, where one whole term vanishes',
              detail:
                '579·7 − 2·2026 = 1, and modulo 2026 the term 2·2026 is a multiple of the '
                + 'modulus and so is ≡ 0. What is left is 579·7 ≡ 1 (mod 2026), which says 579 '
                + 'is the reverse multiplier of 7. That is the entire step: an identity about '
                + 'integers becomes a statement about classes by dropping the term the modulus '
                + 'divides. And 579 is not a number anybody spots — the previous concept could '
                + 'only reach reverses by squaring candidates mod 12, where all four happened to '
                + 'be their own, and that method reaches nothing here.',
              socratic:
                '579·7 − 2·2026 = 1. One of those two terms is invisible modulo 2026 — which, '
                + 'and what does the equation say once you have dropped it?',
            },
            {
              label: 'Read the SAME identity modulo 7, which settles the previous concept\'s loose end',
              detail:
                'Now drop the other term instead. Modulo 7, 579·7 ≡ 0, so the identity leaves '
                + '−2·2026 ≡ 1 (mod 7): the reverse of 2026 mod 7 is −2, which is 5 in the window '
                + '0 ≤ r < 7. And 2026 reduces mod 7 — 7·289 = 2023, so 2026 ≡ 3 — so what has '
                + 'been produced is 3⁻¹ ≡ 5 (mod 7). Check: 3 × 5 = 15 = 7·2 + 1. That is the '
                + 'exact fact the previous concept ends on and offers as something to be seen '
                + 'rather than computed, and it falls out of the one identity already written. '
                + 'One run of the algorithm, two inverses, at two different moduli.',
              socratic:
                'Take 579·7 − 2·2026 = 1 modulo 7 instead. Which term disappears this time, what '
                + 'is the reverse of 2026 mod 7 — and once you reduce 2026 mod 7, whose reverse '
                + 'have you just found?',
            },
            {
              label: 'Settle that there is only one reverse, so "the" inverse is legitimate',
              detail:
                'Suppose au ≡ 1 and au\' ≡ 1 (mod m). Then u ≡ u·1 ≡ u(au\') = (ua)u\' ≡ 1·u\' = '
                + 'u\', using nothing but the previous concept\'s respecting property and the '
                + 'associativity of ordinary multiplication. So the reverse is unique AS A CLASS '
                + '— which is the only sense in which it could be unique, since 579 and '
                + '579 + 2026 are the same reverse. Without this, "the inverse" would be an abuse '
                + 'of language and the next point\'s method would produce an answer depending on '
                + 'which identity the algorithm happened to give.',
              socratic:
                'Suppose au and au\' are both ≡ 1 (mod m). Multiply u by the second of those — '
                + 'which is 1 — and regroup the three factors. What does that force about u and '
                + 'u\', and in what sense exactly are they "the same"?',
            },
          ],
          answer:
            '2026 = 7·289 + 3, 7 = 3·2 + 1, 3 = 1·3 + 0, so gcd(2026, 7) = 1. Back-substituting: '
            + '1 = 7 − 3·2 = 7 − 2(2026 − 7·289) = 579·7 − 2·2026, checked as 4053 − 4052 = 1. '
            + 'Modulo 2026 that gives 579·7 ≡ 1, so 7⁻¹ ≡ 579 (mod 2026). Modulo 7 the same '
            + 'identity gives −2·2026 ≡ 1, so 2026⁻¹ ≡ −2 ≡ 5 (mod 7) — and since 2026 ≡ 3 '
            + '(mod 7), that is 3⁻¹ ≡ 5, confirming 3 × 5 = 15 ≡ 1. The reverse is unique as a '
            + 'class, since u ≡ u(au\') = (ua)u\' ≡ u\'.',
        },
      },
      {
        id: 'solving-it-is-divide-through-by-the-gcd-then-multiply-by-the-inverse',
        conceptId: 'linear-congruences',
        statement:
          'The method is three moves and the first point and the second point supply two of them. '
          + 'Given ax ≡ b (mod m): take g = gcd(a, m) and check g divides b, or stop. Then divide '
          + 'the WHOLE congruence by g, modulus included — a ÷ g, b ÷ g and m ÷ g — which is '
          + 'legitimate because the previous concept proved that cancelling c from a congruence '
          + 'leaves the conclusion modulo m ÷ gcd(c, m), and here c IS g so that is modulo m ÷ g. '
          + 'That rule was stated there as a warning about what a cancellation costs; used '
          + 'forwards it is the step that makes the problem solvable, because a ÷ g and m ÷ g are '
          + 'coprime by construction, so the reduced coefficient HAS a reverse. Multiply by it '
          + 'and reduce, and the answer is a class modulo m ÷ g. The economy worth noticing is '
          + 'that the inverse needs no second algorithm run: dividing a Bézout identity for '
          + '(a, m) through by g gives one for (a ÷ g, m ÷ g), so the coefficient already '
          + 'computed IS the inverse wanted.',
        position: 3,
        workedExample: {
          problem:
            'Solve 84x ≡ 36 (mod 360). `euclidean-algorithm`\'s first worked example ends on '
            + 'gcd(360, 84) = 12 with the identity 12 = (−3)·360 + 13·84, and its last subgoal '
            + 'says the map puts the congruence-notation version of that work here. So use it '
            + 'rather than starting again. Give the solution as a class, then check it in the '
            + 'original congruence, and finally reach the same answer by scaling the identity '
            + 'instead of inverting anything.',
          subgoals: [
            {
              label: 'Check the criterion with the gcd the prerequisite already produced',
              detail:
                'g = gcd(360, 84) = 12, from that example\'s three divisions — 360 = 84·4 + 24, '
                + '84 = 24·3 + 12, 24 = 12·2 + 0. Does 12 divide 36? 36 = 12·3 with remainder 0, '
                + 'so yes, and there is a solution. By the first point there will be g = 12 of '
                + 'them modulo 360, which is worth knowing before starting so that a single '
                + 'answer is not mistaken for the answer.',
              socratic:
                'The gcd of 360 and 84 is 12 and the right-hand side is 36. One division decides '
                + 'whether this congruence has a solution at all — do it, and then how many '
                + 'solutions does the first point tell you to expect?',
            },
            {
              label: 'Divide the congruence through by the gcd, modulus and all',
              detail:
                '84 ÷ 12 = 7, 36 ÷ 12 = 3 and 360 ÷ 12 = 30, so 84x ≡ 36 (mod 360) becomes '
                + '7x ≡ 3 (mod 30). The modulus had to come down too, and that is the step a '
                + 'learner skips: the previous concept proved that cancelling c leaves the '
                + 'conclusion modulo m ÷ gcd(c, m), so cancelling 12 from everything leaves it '
                + 'modulo 360 ÷ 12 = 30. Dividing only the two sides and keeping 360 would be '
                + 'claiming more than the cancellation gives. What the move buys is that '
                + 'gcd(7, 30) = 1, so the new coefficient has a reverse where 84 modulo 360 had '
                + 'none.',
              socratic:
                'You are dividing 84x ≡ 36 (mod 360) through by 12. Three numbers change, not '
                + 'two — which is the third, and what did the previous concept prove about the '
                + 'modulus a cancellation leaves you with?',
            },
            {
              label: 'Get the reverse of 7 mod 30 by dividing the identity, not by rerunning anything',
              detail:
                'The prerequisite\'s identity is 12 = (−3)·360 + 13·84. Divide every term by 12: '
                + '1 = (−3)·30 + 13·7. That is a Bézout identity for the reduced pair, and by the '
                + 'second point it says 13·7 ≡ 1 (mod 30), so 7⁻¹ ≡ 13 (mod 30). Check: 13·7 = 91 '
                + 'and 30·3 = 90, so 91 ≡ 1. The algorithm was not run a second time — dividing '
                + 'an identity for (a, m) by g always gives one for (a ÷ g, m ÷ g), because every '
                + 'term of it is divisible by g. And compare the second point: the same 7 has '
                + 'reverse 579 modulo 2026 and 13 modulo 30, which is what "the inverse belongs '
                + 'to the pair" means in two numbers.',
              socratic:
                'You have 12 = (−3)·360 + 13·84 and you want an identity in 30 and 7. Divide it '
                + 'by 12 — every term survives as a whole number, so what is 7\'s coefficient, '
                + 'and what does that make it modulo 30?',
            },
            {
              label: 'Multiply by the reverse and reduce, which produces the class',
              detail:
                'From 7x ≡ 3 (mod 30), multiply both sides by 13: 13·7x ≡ 13·3, and 13·7 ≡ 1, so '
                + 'x ≡ 39 (mod 30). Reduce: 39 = 30 + 9, so x ≡ 9 (mod 30). Check in the reduced '
                + 'congruence: 7·9 = 63 = 30·2 + 3, which is the 3 wanted. The answer is a CLASS '
                + 'modulo 30 and not a number — and the modulus of the answer is 30, not the 360 '
                + 'the question was asked at, which is the single most important thing to carry '
                + 'out of this point.',
              socratic:
                '7x ≡ 3 (mod 30) and you know 13·7 ≡ 1. Multiply through by 13 — what is x '
                + 'congruent to before reducing, what after, and which modulus is your answer '
                + 'stated at?',
            },
            {
              label: 'Check in the original, then reach the same number the other way round',
              detail:
                'In the original: 84·9 = 756 and 360·2 = 720, so 756 ≡ 36 (mod 360). Correct. Now '
                + 'the other route, which uses no inverse at all. Scale the prerequisite\'s '
                + 'identity by 3, since 36 = 12·3: 36 = (−9)·360 + 39·84, checked as '
                + '−3240 + 3276 = 36. Read it modulo 360 and the 360 term goes, leaving '
                + '84·39 ≡ 36 — so x = 39 solves it. That is the SAME 39 the multiplication by 13 '
                + 'produced before reducing, and the agreement is not luck: scaling the identity '
                + 'by b ÷ g and dividing it by g then multiplying by b ÷ g are the same two '
                + 'multiplications in the opposite order. Either route gives 39, and 39 ≡ 9 '
                + '(mod 30).',
              socratic:
                'Scale 12 = (−3)·360 + 13·84 up by 3 so the left side is 36, and read the result '
                + 'modulo 360. The x you get is not reduced — compare it with the 13 × 3 of the '
                + 'previous subgoal, and why could the two routes not have disagreed?',
            },
          ],
          answer:
            'gcd(360, 84) = 12 and 12 divides 36, so there are solutions — twelve of them modulo '
            + '360. Dividing through by 12 gives 7x ≡ 3 (mod 30); dividing the identity '
            + '12 = (−3)·360 + 13·84 by 12 gives 1 = (−3)·30 + 13·7, so 7⁻¹ ≡ 13 (mod 30); and '
            + '13 × 3 = 39 ≡ 9, so x ≡ 9 (mod 30). Check: 84·9 = 756 = 360·2 + 36. Scaling the '
            + 'identity by 3 instead gives 36 = (−9)·360 + 39·84, so x = 39 — the same 39, and '
            + '39 ≡ 9 (mod 30).',
        },
      },
      {
        id: 'the-solutions-are-one-class-modulo-m-over-g-so-there-are-g-of-them',
        conceptId: 'linear-congruences',
        statement:
          'The previous point answered modulo m ÷ g a question asked modulo m, and this point is '
          + 'what that costs and what it means. When ax ≡ b (mod m) is solvable its solutions are '
          + 'EXACTLY one class modulo m ÷ g, which is g classes modulo m. Both halves are short. '
          + 'If x solves it then so does x + m ÷ g, because a(m ÷ g) = (a ÷ g)m is a multiple of m '
          + 'and adding a multiple of m changes nothing: so the solutions come in steps of '
          + 'm ÷ g. And if x₁ and x₂ both solve it then m divides a(x₁ − x₂), so m ÷ g divides '
          + '(a ÷ g)(x₁ − x₂), and since a ÷ g and m ÷ g are coprime — the Bézout identity the '
          + 'second point uses is what licenses dropping a coprime factor from a divisibility — '
          + 'm ÷ g divides x₁ − x₂: no solutions other than those steps. Hence the count is '
          + 'm ÷ (m ÷ g) = g, which is the first point\'s observation proved. And it closes the '
          + 'previous concept\'s count: multiplying by a reaches m ÷ g classes, each from g '
          + 'starting classes, and (m ÷ g) × g = m accounts for every class exactly once.',
        position: 4,
        workedExample: {
          problem:
            'Back to modulo 12 with a = 8, where the first point found that 8x ≡ 4 has the four '
            + 'solutions 2, 5, 8, 11. Solve 8x ≡ 0 (mod 12) and count its solutions. Then build '
            + 'the whole map of multiply-by-8: which classes it reaches, how many classes land on '
            + 'each, and check the two counts multiply to twelve.',
          subgoals: [
            {
              label: 'Take the step between solutions and show it keeps you solving',
              detail:
                'g = gcd(8, 12) = 4 and m ÷ g = 12 ÷ 4 = 3. Add 3 to a solution and nothing '
                + 'breaks: 8·3 = 24, which is 12·2, so adding 3 to x adds a multiple of 12 to 8x '
                + 'and leaves its class alone. In general a(m ÷ g) = (a ÷ g)m, here 8·3 = 2·12, '
                + 'and a multiple of m is 0. So from x = 2 the numbers 5, 8 and 11 are forced to '
                + 'be solutions too, which is why the first point found them evenly spaced rather '
                + 'than scattered — the spacing was the gcd all along.',
              socratic:
                'You know x = 2 solves 8x ≡ 4 (mod 12). Add 3 to it: how much does that add to '
                + '8x, and what is special about that amount modulo 12?',
            },
            {
              label: 'Show there is nothing else, which is where coprimality earns its place',
              detail:
                'Suppose x₁ and x₂ both solve 8x ≡ 4 (mod 12). Subtracting, 12 divides '
                + '8(x₁ − x₂). Divide that divisibility by g = 4 and 3 divides 2(x₁ − x₂). Now '
                + 'gcd(2, 3) = 1, and a number dividing a product while sharing no factor with '
                + 'one factor must divide the other — which is Bézout again, since 1 = 2u + 3v '
                + 'lets you write x₁ − x₂ = 2u(x₁ − x₂) + 3v(x₁ − x₂) with 3 dividing both '
                + 'terms. So 3 divides x₁ − x₂. Any two solutions differ by a multiple of 3, so '
                + 'the four found are all there are. Note where the coprimality came from: not '
                + 'from luck, but from having divided by the gcd, which is exactly what leaves '
                + 'two numbers sharing nothing.',
              socratic:
                '12 divides 8(x₁ − x₂). Divide that through by gcd(8, 12) = 4 and you get 3 '
                + 'divides 2(x₁ − x₂). Since 3 shares no factor with 2, what must 3 divide — and '
                + 'so how far apart can two solutions be?',
            },
            {
              label: 'Run the homogeneous case, where the count is visible with no right-hand side',
              detail:
                '8x ≡ 0 (mod 12) is the same question with b = 0, and 4 divides 0, so it is '
                + 'solvable. Divide through by 4: 2x ≡ 0 (mod 3), and since 2 is invertible mod 3 '
                + '— 2·2 = 4 ≡ 1 — this is x ≡ 0 (mod 3). So the solutions are 0, 3, 6, 9: FOUR '
                + 'of them, which is g, and they are exactly the multiples of m ÷ g = 3. Check '
                + 'the far end: 8·9 = 72 = 12·6, so 72 ≡ 0. And 8·1 = 8, 8·2 = 16 ≡ 4, so the '
                + 'classes in between are genuinely not solutions. This is the cleanest case '
                + 'because the solution set and the step size are the same object: the multiples '
                + 'of m ÷ g.',
              socratic:
                'Solve 8x ≡ 0 (mod 12) by dividing through by 4 first. How many solutions are '
                + 'there among the twelve classes, what are they, and which single number are '
                + 'they all multiples of?',
            },
            {
              label: 'Account for all twelve classes at once, which closes the earlier count',
              detail:
                'Collect the whole map of multiply-by-8 mod 12. It sends 0, 3, 6, 9 to 0; it '
                + 'sends 1, 4, 7, 10 to 8, since 8·1 = 8, 8·4 = 32 ≡ 8, 8·7 = 56 ≡ 8 and '
                + '8·10 = 80 ≡ 8; and it sends 2, 5, 8, 11 to 4. Three target classes, four '
                + 'sources each, 3 × 4 = 12, and every class appears exactly once as a source. '
                + 'The previous concept counted the TARGETS and got m ÷ gcd(c, m) = 3; this '
                + 'counts the SOURCES behind each and gets g = 4; and the product has to be m '
                + 'because the twelve classes are being partitioned by where they land. So "how '
                + 'many classes does multiplying by 8 reach" and "how many solutions does '
                + '8x ≡ 4 have" are two readings of one fact, and neither concept alone could '
                + 'say so — that count is this subject\'s own, not either prerequisite\'s.',
              socratic:
                'Write down where each of the twelve classes goes under multiply-by-8 mod 12. '
                + 'How many different destinations, how many classes arrive at each, and what '
                + 'must those two numbers multiply to — and why?',
            },
          ],
          answer:
            'With g = gcd(8, 12) = 4 the step is m ÷ g = 3: adding 3 to x adds 8·3 = 24 ≡ 0 to '
            + '8x, and any two solutions differ by a multiple of 3 because 3 divides 2(x₁ − x₂) '
            + 'with gcd(2, 3) = 1. So 8x ≡ 4 (mod 12) has exactly the four solutions 2, 5, 8, 11, '
            + 'and 8x ≡ 0 (mod 12) has exactly 0, 3, 6, 9 — four each, which is g. The full map '
            + 'sends {0, 3, 6, 9} to 0, {1, 4, 7, 10} to 8 and {2, 5, 8, 11} to 4: three targets, '
            + 'four sources each, 3 × 4 = 12.',
        },
      },
    ],
  },
  {
    id: 'chinese-remainder',
    name: 'The Chinese remainder theorem',
    subjectId: subject.id,
    scope: {
      id: 'chinese-remainder',
      label: 'The Chinese remainder theorem',
      hint: 'chinese remainder theorem coprime moduli simultaneous congruence',
      /*
       * Carried verbatim from the map node, as every promotion since the fourth
       * has carried its own, and for the reason they state: widening a pattern
       * in the same change that adds material moves the recognition figure in
       * tests/atlas.mjs and the written-concept count at once, and afterwards
       * there is no way to say which edit moved which.
       *
       * THE TITLE ROW IT NEEDS ALREADY EXISTED AND IS NOT THIS PROMOTION'S,
       * which is the second time a promotion has inherited one — the sixty-first
       * was the first. tests/atlas.mjs has had the row
       * ['Chinese remainder theorem', 'chinese-remainder'] since before any of
       * this material was written, pinned against the map node's pattern, and it
       * is the same pattern. So `fidelity: 'checked'` is a claim about a real
       * article rather than a declaration: an encyclopaedia files this theorem
       * under exactly that title, and one branch means one row and no dead
       * branch to go stale.
       *
       * THE SHORTFALL, named here so the next author does not have to find it.
       * "Residue number system" is the engineering reading of this concept's
       * fourth point — a modulus split into coprime parts so that arithmetic
       * runs independently on each — and this pattern takes none of it, because
       * the title does not say whose theorem makes it work. That is a genuine
       * miss recorded rather than fixed. Widening to /\bremainder\b/i is NOT the
       * repair and is the reason it is worth writing down: "Remainder" is the
       * article `division-algorithm` is about, two subjects down and already
       * authored, so the widening would hand this concept a page belonging to
       * one of its own prerequisites.
       *
       * THE OVER-REACH WORTH NAMING is the other direction, which no previous
       * promotion in this subject has had to record. This pattern claims
       * anything titled with the theorem's name, including the cryptographic
       * applications — secret sharing built on it, for one — and those are
       * better filed under `cryptographic-number-theory`, which is still a node
       * of this area three steps up. So the branch is live and slightly wide,
       * and it is left wide rather than narrowed to /\bchinese remainder
       * theorem$/i: an over-reach onto an unwritten node costs a learner an
       * offering that is about the right theorem, and a narrowing that killed
       * the branch on a real title would cost `fidelity: 'checked'` its
       * meaning.
       */
      match: /\bchinese remainder\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'produce-the-number-two-coprime-congruences-agree-on',
        statement:
          'Produce the number satisfying two congruences at once, to coprime moduli, by '
          + 'parametrising the first congruence, reducing the pair to a SINGLE linear congruence '
          + 'in the parameter, and multiplying by the reverse multiplier the concept below '
          + 'produces. And state the answer at the product of the two moduli rather than at '
          + 'either one: naming that modulus is half the answer, since a learner who reports 129 '
          + 'without the 210 has reported one member of a class and called it the solution.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-the-number-that-decides-a-pair-with-a-shared-factor',
        statement:
          'Produce the remainder the difference of the two residues leaves on division by '
          + 'gcd(m₁, m₂), which is 0 exactly when the pair has a simultaneous solution, and '
          + 'produce how many of the m₁ × m₂ residue pairs no integer can present. Both are '
          + 'numbers that settle a question in the negative, which is the device this subject '
          + 'has used since `division-algorithm` and the reason no `counterexample` kind is '
          + 'needed: a verdict this build cannot grade is answered by a value it can.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'split-a-modulus-into-coprime-parts-and-recombine-the-counts',
        statement:
          'Split a modulus into coprime parts, answer a counting question separately on each '
          + 'part, and produce the count the recombination gives — the product of the per-part '
          + 'counts, because each pair of partial answers is exactly one class. A learner who '
          + 'can then produce the GAP between that count and the number of reversible classes '
          + 'has measured the thing the concept below could only call a peculiarity of 12, and '
          + 'the measurement is 0 there and not 0 one modulus over.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'two-coprime-congruences-reduce-to-one-congruence-in-a-parameter',
        conceptId: 'chinese-remainder',
        statement:
          'A pair x ≡ a (mod m₁) and x ≡ b (mod m₂) looks like a new kind of problem and is not '
          + 'one. Every solution of the FIRST congruence is a + m₁t for some integer t, and that '
          + 'is the whole content of the first congruence — so substituting it into the second '
          + 'leaves a + m₁t ≡ b (mod m₂), which is m₁t ≡ b − a (mod m₂): one linear congruence in '
          + 'one unknown, which is exactly what `linear-congruences` solves. So existence is not '
          + 'a theorem to be proved from scratch; it is the concept below applied once, and the '
          + 'only question is whether the congruence it hands you is solvable. That is where '
          + 'COPRIMALITY does its work, and it does more than get this one instance through: the '
          + 'solvability criterion says m₁t ≡ b − a (mod m₂) has a solution exactly when '
          + 'gcd(m₁, m₂) divides b − a, and when that gcd is 1 it divides EVERY integer. So a '
          + 'coprime pair of moduli is solvable for every a and every b, with no condition left '
          + 'to check — which is what makes the theorem a theorem rather than a case analysis. '
          + 'Reading it the other way is also worth having: coprimality means the two congruences '
          + 'carry no shared information, so neither can contradict the other.',
        position: 1,
        workedExample: {
          problem:
            'Find every integer with x ≡ 3 (mod 7) and x ≡ 9 (mod 30). Note that 9 is the class '
            + 'the previous concept solved 84x ≡ 36 (mod 360) down to, and that 7 and 30 are the '
            + 'pair whose Bézout identity it already divided out, so no new algorithm is needed '
            + 'anywhere in this problem.',
          subgoals: [
            {
              label: 'Parametrise the first congruence, which is what gives the second one something to bite on',
              detail:
                'x ≡ 3 (mod 7) says 7 divides x − 3, so x − 3 = 7t and x = 3 + 7t for some '
                + 'integer t. Nothing has been assumed and nothing lost: every solution of the '
                + 'first congruence has this shape and every t gives one, so the first congruence '
                + 'has been spent completely and replaced by a formula. The second congruence can '
                + 'now be read as a condition on t rather than on x, which is the move the whole '
                + 'point rests on — two conditions on one unknown have become one condition on a '
                + 'different unknown.',
              socratic:
                'x ≡ 3 (mod 7) is a condition on x. What formula produces every such x from one '
                + 'free integer, and once you have written it, which unknown is the second '
                + 'congruence now a condition on?',
            },
            {
              label: 'Substitute, and read off the single linear congruence you now have',
              detail:
                'Put x = 3 + 7t into x ≡ 9 (mod 30): 3 + 7t ≡ 9 (mod 30), so 7t ≡ 6 (mod 30). '
                + 'That is a linear congruence in t with coefficient 7, right-hand side 6 and '
                + 'modulus 30 — the previous concept\'s object exactly, and the previous '
                + 'concept\'s numbers exactly, since 7x ≡ 3 (mod 30) is the congruence it reduced '
                + '84x ≡ 36 (mod 360) to. The coefficient and the modulus are the two moduli of '
                + 'the original problem, which is not a coincidence of these numbers: '
                + 'substituting a + m₁t always leaves m₁t ≡ b − a (mod m₂).',
              socratic:
                'Substitute x = 3 + 7t into x ≡ 9 (mod 30) and tidy it. Which of the three '
                + 'numbers in the congruence you get came from the first modulus, and which from '
                + 'the second?',
            },
            {
              label: 'Check solvability, and notice that coprimality makes the check unnecessary',
              detail:
                'gcd(7, 30) = 1, which the previous concept already has from dividing '
                + 'gcd(360, 84) = 12 out of the pair. The criterion asks whether that gcd divides '
                + 'the right-hand side 6, and 1 divides 6, so yes. But 1 divides everything, so '
                + 'the check could not have failed whatever the right-hand side had been — and '
                + 'the right-hand side is b − a, which is where a and b entered. THAT is the '
                + 'theorem: for coprime moduli the pair is solvable for every pair of residues, '
                + 'and the hypothesis has not merely got this example through, it has removed the '
                + 'condition.',
              socratic:
                'The criterion for 7t ≡ 6 (mod 30) asks whether gcd(7, 30) divides 6. What is '
                + 'that gcd, which right-hand sides would it FAIL to divide, and what does your '
                + 'answer to that tell you about every pair of congruences to coprime moduli?',
            },
            {
              label: 'Multiply by the reverse multiplier, which the prerequisite already produced',
              detail:
                '`linear-congruences` divided 12 = (−3)·360 + 13·84 through by 12 to get '
                + '1 = (−3)·30 + 13·7, and read that modulo 30 as 7⁻¹ ≡ 13. The same identity is '
                + 'what is wanted here, unchanged. Multiply 7t ≡ 6 (mod 30) by 13: '
                + 't ≡ 13 × 6 = 78, and 78 − 60 = 18, so t ≡ 18 (mod 30). The Euclidean algorithm '
                + 'has now been run once, three concepts ago, and reused three times — for a gcd, '
                + 'for an inverse, and here.',
              socratic:
                '7⁻¹ ≡ 13 (mod 30), from the identity the previous concept divided out. Multiply '
                + '7t ≡ 6 (mod 30) by 13 and bring the answer into the window 0 to 29 — what is '
                + 't?',
            },
            {
              label: 'Put the parameter back, and state the answer at the modulus it actually lives at',
              detail:
                'x = 3 + 7t with t ≡ 18 (mod 30) gives x = 3 + 7·18 = 129. The modulus is NOT 7 '
                + 'and NOT 30: t was determined modulo 30, so x = 3 + 7t is determined modulo '
                + '7 × 30 = 210. Check both halves of the original problem, which is the step a '
                + 'learner skips because the answer came out of the second congruence: '
                + '129 = 7·18 + 3, so 129 ≡ 3 (mod 7); and 129 = 30·4 + 9, so 129 ≡ 9 (mod 30). '
                + 'Both hold, so x ≡ 129 (mod 210) is the answer — and the next point is what '
                + 'says there is no other class.',
              socratic:
                't ≡ 18 (mod 30) and x = 3 + 7t, so one value of x is 129. What modulus is the '
                + 'ANSWER stated at, given that it is neither 7 nor 30 — and does 129 really '
                + 'satisfy both of the congruences you were given?',
            },
          ],
          answer:
            'x = 3 + 7t turns x ≡ 9 (mod 30) into 7t ≡ 6 (mod 30). gcd(7, 30) = 1 divides 6 — and '
            + 'divides every integer, which is the theorem — and 7⁻¹ ≡ 13 (mod 30) from the '
            + 'identity 1 = (−3)·30 + 13·7, so t ≡ 13 × 6 = 78 ≡ 18 (mod 30). Then '
            + 'x = 3 + 7·18 = 129, modulo 7 × 30 = 210. Check: 129 = 7·18 + 3 and 129 = 30·4 + 9.',
        },
      },
      {
        id: 'the-solution-is-one-class-modulo-the-product-and-the-two-counts-match',
        conceptId: 'chinese-remainder',
        statement:
          'The pair has at least one solution; this point is why it has exactly one CLASS of '
          + 'them, modulo m₁m₂. Suppose x and y both solve the pair. Then m₁ divides x − y and so '
          + 'does m₂, and for coprime moduli that forces m₁m₂ to divide x − y: write x − y = m₁s, '
          + 'then m₂ divides m₁s, and multiplying by m₁⁻¹ modulo m₂ — which exists precisely '
          + 'because the moduli are coprime — gives s ≡ 0 (mod m₂), so s = m₂s\' and '
          + 'x − y = m₁m₂s\'. No appeal to a lowest common multiple is needed; the previous '
          + 'concept\'s reverse multiplier does the whole step. Now count. There are m₁m₂ classes '
          + 'modulo m₁m₂, and there are m₁ × m₂ pairs of residues, and the map sending a class to '
          + 'its pair of residues is INJECTIVE by the uniqueness just proved. An injection '
          + 'between two finite sets of the same size is a bijection, so the map is also ONTO — '
          + 'which is the first point\'s existence result, proved a second time and without '
          + 'constructing anything. Two independent proofs of one theorem is worth more than one: '
          + 'the construction tells a learner what to compute, and the count tells them why '
          + 'nothing could have gone wrong.',
        position: 2,
        workedExample: {
          problem:
            'Take the pair x ≡ 3 (mod 7), x ≡ 9 (mod 30) and its solution 129 from the previous '
            + 'point. Show no other class modulo 210 solves it, write down the neighbouring '
            + 'representatives, and check the two counts the residue map runs between. Then '
            + 'reach 129 by the other route — combining the Bézout identity directly — and '
            + 'confirm it lands in the same class.',
          subgoals: [
            {
              label: 'Subtract two supposed solutions, which turns uniqueness into a divisibility',
              detail:
                'Suppose x and y both satisfy the pair. Then x ≡ y (mod 7) and x ≡ y (mod 30), so '
                + '7 divides x − y and 30 divides x − y. The question "how many solutions" has '
                + 'become "what must a number divisible by both 7 and 30 look like", which is a '
                + 'question about two moduli and no residues at all — so the answer will not '
                + 'depend on the 3 and the 9.',
              socratic:
                'Suppose x and y both solve the pair. What does subtracting one congruence from '
                + 'the other tell you about x − y, and notice what has dropped out of the problem '
                + 'when you write it down?',
            },
            {
              label: 'Combine the two divisibilities with the reverse multiplier rather than with a word',
              detail:
                '7 divides x − y, so x − y = 7s. Then 30 divides 7s. Multiply by 7⁻¹ ≡ 13 '
                + '(mod 30): 13·7s ≡ s (mod 30), and 13·7s ≡ 13·0 = 0, so s ≡ 0 (mod 30) and '
                + 's = 30s\'. Hence x − y = 7·30·s\' = 210s\'. The step that did the work is the '
                + 'existence of 7⁻¹ modulo 30, which is coprimality again — the SAME hypothesis '
                + 'that made the first point\'s congruence solvable now makes this one\'s '
                + 'cancellation legal. Saying "so 210 is the lowest common multiple" names the '
                + 'answer without producing it; this produces it from the previous concept.',
              socratic:
                'You have x − y = 7s and 30 divides 7s. Multiply that second statement by 13, the '
                + 'reverse of 7 modulo 30 — what does it say about s, and so what does x − y have '
                + 'to be a multiple of?',
            },
            {
              label: 'Name the neighbouring representatives, so a class is not mistaken for a number',
              detail:
                'So the solutions are exactly 129 + 210k: ..., −81, 129, 339, 549, ... Check one '
                + 'at each end. 339 = 7·48 + 3 and 339 = 30·11 + 9, both right. −81 = 7·(−12) + 3, '
                + 'since 7·(−12) = −84 and −84 + 3 = −81, and −81 = 30·(−3) + 9, since −90 + 9 = '
                + '−81 — so the negative representatives work too, which is the previous '
                + 'concept\'s freedom to choose any member of a class. The answer "129" alone is '
                + 'a member; the answer "129 (mod 210)" is the solution.',
              socratic:
                'The solutions are 129 plus multiples of 210. Write down the next one up and the '
                + 'next one DOWN, and check each against both original congruences — does the '
                + 'negative one really work?',
            },
            {
              label: 'Count both ends of the residue map, which proves existence a second time',
              detail:
                'Send each of the 210 classes modulo 210 to its pair (class mod 7, class mod 30). '
                + 'There are 7 × 30 = 210 such pairs. The map is injective — two classes with the '
                + 'same pair differ by a multiple of 210, which is to say they are the same class, '
                + 'which is what the first two subgoals proved. An injection between two finite '
                + 'sets of 210 elements leaves nothing in the target unhit, so EVERY pair of '
                + 'residues is presented by some class. That is existence, and it was obtained by '
                + 'counting rather than by solving: not one congruence was divided through to get '
                + 'it.',
              socratic:
                'The residue map takes 210 classes to pairs of residues. How many pairs are '
                + 'there, is the map injective, and what does an injection between two finite '
                + 'sets of the same size have to be — so what have you just proved for free?',
            },
            {
              label: 'Reach the same class by the other route, which is what a unique answer licenses',
              detail:
                'The identity 1 = (−3)·30 + 13·7 has 13·7 = 91 ≡ 0 (mod 7) and ≡ 1 (mod 30), '
                + 'while (−3)·30 = −90 ≡ 1 (mod 7) and ≡ 0 (mod 30) — check the first: '
                + '−90 = 7·(−13) + 1 since 7·(−13) = −91. So 3·(−90) + 9·91 has the right residue '
                + 'at each modulus by construction, and it is −270 + 819 = 549. That is not 129, '
                + 'and by this point\'s own result it does not need to be: 549 − 2·210 = 129, so '
                + 'the two routes produce two representatives of ONE class. Without uniqueness '
                + 'the disagreement would be a reason to recheck both; with it, the agreement '
                + 'modulo 210 is a check on both.',
              socratic:
                'Combining the identity directly gives 3·(−90) + 9·91 = 549, where the previous '
                + 'point produced a smaller number. What is left of 549 once you take off '
                + 'multiples of 210, and which result of this point is the reason two routes '
                + 'reaching two different numbers is not a contradiction?',
            },
          ],
          answer:
            'Two solutions differ by a multiple of 7 and of 30; writing x − y = 7s and multiplying '
            + '30 | 7s by 7⁻¹ ≡ 13 gives 30 | s, so x − y is a multiple of 210. The solutions are '
            + 'therefore exactly 129 + 210k — ..., −81, 129, 339, 549, ... — one class and no '
            + 'more. The residue map runs between 210 classes and 7 × 30 = 210 pairs and is '
            + 'injective, so it is onto, which re-proves existence by counting. The direct '
            + 'combination 3·(−90) + 9·91 = 549 = 129 + 2·210 is the same class.',
        },
      },
      {
        id: 'coprimality-is-the-hypothesis-and-what-fails-without-it-is-a-count',
        conceptId: 'chinese-remainder',
        statement:
          'Drop coprimality and the theorem does not merely weaken, it acquires a condition — and '
          + 'the condition is the previous concept\'s own criterion read at g = gcd(m₁, m₂). The '
          + 'first point\'s substitution still works: the pair becomes m₁t ≡ b − a (mod m₂), '
          + 'solvable exactly when g divides b − a. When g = 1 that is no condition at all; when '
          + 'g > 1 it fails for most pairs of residues, and the reason is visible before any '
          + 'arithmetic — both congruences say something about x modulo g, and if they say '
          + 'different things no integer can satisfy both. When the condition DOES hold the '
          + 'solutions are again one class, but modulo m₁m₂ ÷ g rather than modulo m₁m₂. The '
          + 'honest way to measure the damage is as a COUNT rather than as a verdict, which is '
          + 'this subject\'s habit: the residue map still sends classes to pairs, it is still '
          + 'injective modulo m₁m₂ ÷ g, so it reaches m₁m₂ ÷ g of the m₁m₂ pairs and leaves '
          + 'm₁m₂ − m₁m₂ ÷ g of them unreachable. That number is 0 exactly when g = 1, so the '
          + 'hypothesis of the theorem and the surjectivity of the map are one fact counted two '
          + 'ways.',
        position: 3,
        workedExample: {
          problem:
            'Work with the moduli 4 and 6, where gcd(4, 6) = 2. Decide x ≡ 1 (mod 4) together '
            + 'with x ≡ 4 (mod 6), then change the second residue to 3 and decide again. Solve '
            + 'whichever of the two is solvable and find the modulus its answer lives at. Then '
            + 'count how many of the 4 × 6 residue pairs no integer can present, and compare '
            + 'that count for the coprime pair 7 and 30.',
          subgoals: [
            {
              label: 'Read both congruences modulo the shared factor, which settles one pair with no algorithm',
              detail:
                'The shared factor is g = gcd(4, 6) = 2. A congruence modulo 4 implies one '
                + 'modulo 2, since 4 divides x − 1 forces 2 to divide it: x ≡ 1 (mod 4) gives '
                + 'x ≡ 1 (mod 2), so x is odd. Likewise x ≡ 4 (mod 6) gives x ≡ 0 (mod 2), so x '
                + 'is even. Nothing is both, so the pair has no solution — and that was decided '
                + 'by looking at what the two congruences say about the SAME smaller modulus, '
                + 'which is the whole mechanism of the failure. Coprime moduli have no such '
                + 'common modulus to disagree at, which is the reading of the hypothesis the '
                + 'first point gave.',
              socratic:
                'Both 4 and 6 are even. What does x ≡ 1 (mod 4) say about x modulo 2, and what '
                + 'does x ≡ 4 (mod 6) say about x modulo 2 — and can any integer do both?',
            },
            {
              label: 'State the criterion as a division, the way the previous concept states its own',
              detail:
                'The substitution x = 1 + 4t turns x ≡ 4 (mod 6) into 4t ≡ 3 (mod 6), and '
                + '`linear-congruences` says that is solvable exactly when gcd(4, 6) = 2 divides '
                + '3. One division: 3 = 2·1 + 1, remainder 1, so no. Keep the 1 — it is the value '
                + 'that refutes the pair, in the same way a nonzero remainder refutes a single '
                + 'congruence and a difference that is no multiple of the modulus refutes a '
                + 'cancellation. Now change the second residue to 3: the right-hand side becomes '
                + '3 − 1 = 2, and 2 = 2·1 + 0, remainder 0, so x ≡ 1 (mod 4) with x ≡ 3 (mod 6) '
                + 'IS solvable. One residue moved by one and the answer flipped.',
              socratic:
                'The criterion asks whether gcd(4, 6) divides the difference of the two residues. '
                + 'Run that division for the pair (1, 4) and then for the pair (1, 3) — which '
                + 'remainder is the one that tells you something is impossible?',
            },
            {
              label: 'Solve the solvable pair, and find the modulus the answer is stated at',
              detail:
                'x = 1 + 4t and x ≡ 3 (mod 6) give 4t ≡ 2 (mod 6). Divide through by '
                + 'g = 2, modulus included — the previous concept\'s rule — to get 2t ≡ 1 (mod 3). '
                + 'Now gcd(2, 3) = 1 and 2·2 = 4 ≡ 1, so 2⁻¹ ≡ 2 and t ≡ 2·1 = 2 (mod 3). Then '
                + 'x = 1 + 4·2 = 9, and since t is determined modulo 3 the x is determined modulo '
                + '4 × 3 = 12 — which is 4 × 6 ÷ 2, not 4 × 6. Check: 9 = 4·2 + 1 and 9 = 6·1 + 3, '
                + 'both right; and 21 = 4·5 + 1 and 21 = 6·3 + 3, so the step really is 12 and not '
                + '24.',
              socratic:
                'Solve 4t ≡ 2 (mod 6) by dividing through by 2 first, then put t back into '
                + 'x = 1 + 4t. If t is only determined modulo 3, what modulus is x determined '
                + 'to?',
            },
            {
              label: 'Count the pairs the residue map misses, which turns the failure into a number',
              detail:
                'There are 4 × 6 = 24 residue pairs. The map is injective modulo 12, so it '
                + 'reaches exactly 12 of them — and the 12 it reaches are those whose two '
                + 'residues agree modulo 2, which the first subgoal is the reason for: 2 choices '
                + 'of even residue mod 4 times 3 even residues mod 6, plus 2 times 3 for the odd '
                + 'ones, is 6 + 6 = 12. So 24 − 12 = 12 pairs are unreachable, which is half of '
                + 'them. Do the same sum for 7 and 30: 210 pairs, 210 ÷ 1 = 210 reached, '
                + '210 − 210 = 0 unreachable. The theorem\'s hypothesis is exactly the condition '
                + 'that makes this count 0, which is a sharper statement than "the theorem needs '
                + 'coprime moduli" and is a number rather than a verdict.',
              socratic:
                'There are 24 residue pairs for the moduli 4 and 6, and the solvable ones are '
                + 'one class modulo 12. How many pairs does that let you reach, how many are left '
                + 'over, and what is the same subtraction for the moduli 7 and 30?',
            },
          ],
          answer:
            'x ≡ 1 (mod 4) with x ≡ 4 (mod 6) has NO solution: both congruences fix x modulo '
            + 'gcd(4, 6) = 2 and they disagree, one making x odd and the other even. The '
            + 'criterion says the same thing as a division — the difference 4 − 1 = 3 leaves '
            + 'remainder 1 on division by 2, and that 1 is the refutation. Changing the second '
            + 'residue to 3 makes the difference 2, remainder 0, and the pair is solvable: '
            + '4t ≡ 2 (mod 6) reduces to 2t ≡ 1 (mod 3), so t ≡ 2 (mod 3) and x = 9, modulo '
            + '4 × 6 ÷ 2 = 12. Of the 24 residue pairs only 12 are reachable, so 12 are not — '
            + 'against 210 − 210 = 0 for the coprime moduli 7 and 30.',
        },
      },
      {
        id: 'a-modulus-splits-into-coprime-parts-so-one-question-becomes-several',
        conceptId: 'chinese-remainder',
        statement:
          'Run the theorem backwards. The first two points were handed two congruences; this one '
          + 'takes a single modulus apart. If n = n₁n₂ with gcd(n₁, n₂) = 1, then the residue map '
          + 'is a bijection between the n classes modulo n and the pairs of classes modulo n₁ and '
          + 'n₂ — so a class modulo n IS a pair, and a question about arithmetic modulo n becomes '
          + 'the same question modulo n₁ and modulo n₂, with the answers recombined. The parts '
          + 'must be coprime, which the previous point is the reason for, and that forces the '
          + 'split to be into PRIME POWERS: `prime-factorisation` gives 12 = 2²·3, so the coprime '
          + 'split of 12 is 4 and 3, and 2 and 6 is not available. When the question is "how many '
          + 'classes satisfy this", the recombination multiplies: each pair of partial answers is '
          + 'exactly one class, so the count modulo n is the product of the counts modulo the '
          + 'parts. That is what settles a loose end `modular-arithmetic` left open. It noticed '
          + 'that each of the four reversible classes modulo 12 is its own reverse and called it '
          + '"a peculiarity of 12 and not a rule"; splitting says what the peculiarity IS, and '
          + 'one modulus over it is gone.',
        position: 4,
        workedExample: {
          problem:
            'Find every class modulo 12 with x² ≡ 1, by splitting 12 rather than by trying all '
            + 'twelve. Compare the answer with `modular-arithmetic`\'s four reversible classes '
            + 'modulo 12, and then run the same split on 15 to see whether what you find is a '
            + 'rule or a coincidence.',
          subgoals: [
            {
              label: 'Choose the split, and let the previous point make the choice for you',
              detail:
                '12 factors as 4 × 3 and as 2 × 6. gcd(4, 3) = 1 and gcd(2, 6) = 2, so only the '
                + 'first is a legitimate split: the previous point showed that moduli sharing a '
                + 'factor reach only half the residue pairs, so 2 and 6 would lose half the '
                + 'classes modulo 12 and the recombination would be a guess. `prime-factorisation` '
                + 'says 12 = 2²·3, and grouping a factorisation into coprime parts can only mean '
                + 'keeping each prime\'s whole power together — so the coprime split of any '
                + 'modulus is its prime powers, and for 12 that is 4 and 3.',
              socratic:
                '12 can be written 4 × 3 or 2 × 6. What is the gcd of each pair, which of the two '
                + 'splits does the previous point allow, and what does that rule force the parts '
                + 'of any modulus to be?',
            },
            {
              label: 'Answer the question separately on each part, where it is small enough to enumerate',
              detail:
                'Modulo 4 there are four classes and 0² = 0, 1² = 1, 2² = 4 ≡ 0, 3² = 9 ≡ 1, so '
                + 'x² ≡ 1 holds for x ≡ 1 and x ≡ 3: TWO classes. Modulo 3 there are three '
                + 'classes and 0² = 0, 1² = 1, 2² = 4 ≡ 1, so it holds for x ≡ 1 and x ≡ 2: TWO '
                + 'classes. Each enumeration is four or three squarings, against twelve for the '
                + 'direct attack — and the saving grows, since splitting a modulus into two parts '
                + 'turns a search of size n₁n₂ into two searches of size n₁ and n₂.',
              socratic:
                'Square every class modulo 4, then every class modulo 3, and collect the ones '
                + 'that give 1. How many at each part, and how many squarings did that cost '
                + 'against doing it modulo 12 directly?',
            },
            {
              label: 'Multiply the counts, because each pair of partial answers is exactly one class',
              detail:
                'Two choices modulo 4 and two modulo 3 make 2 × 2 = 4 pairs, and the residue map '
                + 'is a bijection, so each pair is exactly one class modulo 12 — no pair is lost '
                + 'and no two pairs collide. Recombining by the first point\'s method: (1, 1) '
                + 'gives 1; (1, 2) gives 5, since 5 = 4·1 + 1 and 5 = 3·1 + 2; (3, 1) gives 7, '
                + 'since 7 = 4·1 + 3 and 7 = 3·2 + 1; and (3, 2) gives 11. So x² ≡ 1 (mod 12) has '
                + 'exactly the four solutions 1, 5, 7, 11, and the COUNT was available from the '
                + 'product before any of them was computed.',
              socratic:
                'You have two classes modulo 4 and two modulo 3. How many classes modulo 12 does '
                + 'that give, why can you multiply, and which four numbers do the four pairs '
                + 'recombine to?',
            },
            {
              label: 'Compare the answer with the reversible classes, which closes the predecessor\'s loose end',
              detail:
                '`modular-arithmetic` found that exactly four classes modulo 12 have a reverse — '
                + '1, 5, 7 and 11, the ones coprime to 12 — and noticed that each of those four '
                + 'is its OWN reverse, calling it a peculiarity of 12. Compare the lists: the '
                + 'four square roots of 1 just found are the same four. A class is its own reverse '
                + 'exactly when x·x ≡ 1, so "every reversible class is its own reverse" says the '
                + 'number of square roots of 1 EQUALS the number of reversible classes. Here both '
                + 'are 4 and the gap is 4 − 4 = 0. So the peculiarity is a coincidence between two '
                + 'counts, and the gap is the number that states it.',
              socratic:
                'The four reversible classes modulo 12 are 1, 5, 7, 11, and you have just found '
                + 'the four square roots of 1. How do the two lists compare, and what would the '
                + 'DIFFERENCE of those two counts have to be for "every reversible class is its '
                + 'own reverse" to hold?',
            },
            {
              label: 'Change the modulus to find out whether it was a rule, which is the only honest test',
              detail:
                'Split 15 = 3 × 5, coprime. Modulo 3 the square roots of 1 are 1 and 2 as before; '
                + 'modulo 5, 0² = 0, 1² = 1, 2² = 4, 3² = 9 ≡ 4, 4² = 16 ≡ 1, so they are 1 and '
                + '4 — two each, so 2 × 2 = 4 square roots modulo 15, namely 1, 4, 11 and 14. '
                + 'Check: 4² = 16 = 15 + 1 and 11² = 121 = 8·15 + 1. But the reversible classes '
                + 'modulo 15 are the eight coprime to it — 1, 2, 4, 7, 8, 11, 13, 14 — so the gap '
                + 'is 8 − 4 = 4, not 0, and four of them are NOT their own reverse: 2·8 = 16 ≡ 1 '
                + 'and 7·13 = 91 = 6·15 + 1. The count of square roots stayed at 4 while the count '
                + 'of reversible classes grew, so 12 was special only in that the two happened to '
                + 'agree. The predecessor was right to refuse to call it a rule.',
              socratic:
                'Split 15 into coprime parts and count the square roots of 1 the same way. Then '
                + 'list the reversible classes modulo 15 and take the difference — is the '
                + 'peculiarity of 12 a rule, and which classes break it?',
            },
          ],
          answer:
            '12 splits as 4 × 3 and not as 2 × 6, since the parts must be coprime and that forces '
            + 'the prime powers of 12 = 2²·3. Modulo 4 the square roots of 1 are 1 and 3; modulo '
            + '3 they are 1 and 2; so there are 2 × 2 = 4 modulo 12, and recombining gives 1, 5, '
            + '7, 11 — exactly the four reversible classes, so the gap is 4 − 4 = 0 and that zero '
            + 'IS the peculiarity `modular-arithmetic` named. Modulo 15 = 3 × 5 the same split '
            + 'gives four square roots (1, 4, 11, 14) against eight reversible classes, a gap of '
            + '4, with 2·8 ≡ 1 and 7·13 ≡ 1 breaking the pattern. So it was a coincidence of 12 '
            + 'and not a rule.',
        },
      },
    ],
  },
]

/*
 * TWO ENTRIES, AND THE SECOND IS THE ONE THE COMMENT BELOW PREDICTED — SO THE
 * PREDICTION HAS NOW SURVIVED TWICE IN A ROW, ON THE SAME CHAIN.
 *
 * The sixty-second's half of this comment ends by naming `chinese-remainder` as
 * what would give this subject a second edge, with the instruction to recompute
 * before believing it. The field was recomputed from the tree and the sentence
 * held exactly: that node's only `needs` was `linear-congruences`, a concept this
 * subject holds, so the edge passes the containment test and is an ordinary
 * entry here. `NUMBER_THEORY.links` is UNTOUCHED at three for the second
 * consecutive promotion.
 *
 * WHAT MAKES THAT WORTH MORE THAN A REPEAT is that the two predictions were made
 * by different promotions about different nodes and both came true unaltered,
 * which is the first run of two anywhere in this build. The discipline is the one
 * both comments state and it has not changed: name the cheapest filing as a
 * MEASUREMENT with its own recomputation instruction attached, never as a queue.
 * A queue would have been wrong here anyway — the sixty-second's note called this
 * node "Hasspab's anchor as of the sixty-first, so taking it empties that slot
 * for the second time in three promotions", and that cost was real and is paid in
 * armature.ts rather than argued away.
 *
 * WHAT WOULD GIVE THIS SUBJECT A THIRD EDGE IS NOTHING, and this is the first
 * time that answer has been available rather than a node name. The departure
 * leaves `number-theory` with two ready nodes, `fermat-euler` and
 * `diophantine-equations`, and BOTH were made ready by this promotion — so both
 * would be cheap filings here, and both have a second `needs` pointing OUT of
 * this subject: `exponent-rules` in `exponents-and-logarithms` and `pythagoras`
 * in `plane-geometry`. So the next promotion out of this chain strands one edge
 * into `NUMBER_THEORY.links` whichever of the two it takes, and the three-entry
 * run ends. Recompute before believing this too; it is the same kind of sentence
 * as the two above and it is owed the same distrust.
 *
 * ── THE SIXTY-SECOND'S NOTE, WHICH IS WHAT THE ABOVE IS ANSWERING ─────────
 *
 * ONE ENTRY, AND IT IS THE ONE THE SIXTY-FIRST PREDICTED IN THIS COMMENT.
 *
 * That promotion left this array empty and wrote down why, twice over: there was
 * one concept, so no internal pair to join, and BOTH of that concept's
 * prerequisites were authored concepts of OTHER subjects — `euclidean-algorithm`
 * in `arithmetic-foundations` and `relations` in `relations-and-orders`. Being
 * authored elsewhere fails the containment test exactly as being an unwritten map
 * node does, so both of those edges live in `NUMBER_THEORY.links` in
 * atlas-structures.ts, the area that owned the departing node. They are still
 * there and this promotion did not touch them. The shape was ontology-counting.ts's
 * — two `needs` into two subjects, neither of which would take the concept — with
 * the one difference that both far ends have material, so both entries gate a real
 * learner immediately rather than waiting for somebody to author the far end.
 *
 * Then it named what would end the emptiness, as a measurement rather than a
 * recommendation, and asked the next run to recompute the field rather than
 * believe it — because a sentence of exactly this form in ontology-counting.ts had
 * to be corrected by the promotion that followed it. The field was recomputed and
 * the sentence held: `linear-congruences` needs this concept and nothing else, so
 * the edge is an ordinary entry here and NOTHING is stranded. `NUMBER_THEORY.links`
 * stays at three.
 *
 * SO THIS IS THE FIRST TIME THE PREDICTION SURVIVED, which is the fact worth
 * carrying forward rather than the edge. Two earlier headers made a claim of this
 * shape and the next promotion had to correct one of them; the discipline that
 * made the difference is the one in both comments — name the cheapest filing as a
 * measurement with its own recomputation instruction attached, never as a queue.
 *
 * WHAT WOULD GIVE THIS SUBJECT A SECOND EDGE is `chinese-remainder`, which needs
 * `linear-congruences` and nothing else and so would strand zero in the same way.
 * It is also Hasspab's anchor as of the sixty-first, so taking it empties that
 * slot for the second time in three promotions. Recompute before believing this:
 * it is the same kind of sentence as the one above and it is owed the same
 * distrust.
 */
const EDGES: ConceptEdge[] = [
  {
    id: 'modular-arithmetic->linear-congruences',
    from: 'modular-arithmetic',
    to: 'linear-congruences',
    kind: 'prerequisite',
    promotedBy: 'author:congruences-and-residues',
    rationale:
      'Solving ax ≡ b (mod m) is not available to somebody who has not got an arithmetic on the '
      + 'classes first, and the dependence is sharper than "it comes earlier": every step of the '
      + 'method is a theorem of the concept below. Multiplying both sides of a congruence by a '
      + 'reverse multiplier is licensed by the respecting property and nothing else — without it '
      + 'the move is a manipulation of notation. Dividing the whole congruence through by the gcd '
      + 'is that concept\'s cancellation rule read forwards: it proves the conclusion survives '
      + 'modulo m ÷ gcd(c, m), which is the only reason the reduced modulus is 30 rather than '
      + '360. The solvability criterion is its class count read as an image, since the classes '
      + 'multiplying by a reaches are the multiples of the gcd. And the question this concept '
      + 'exists to answer is the sentence that one ends on — which multipliers have a reverse, '
      + 'found mod 12 by squaring and looking, with FINDING one left explicitly to Bézout. Taken '
      + 'the other way round a learner meets an equation over objects whose addition and '
      + 'multiplication have not been shown to be well defined, so "multiply both sides" is a '
      + 'rule they have been given rather than one they can see the warrant for.',
  },
  {
    id: 'linear-congruences->chinese-remainder',
    from: 'linear-congruences',
    to: 'chinese-remainder',
    kind: 'prerequisite',
    promotedBy: 'author:congruences-and-residues',
    rationale:
      'The theorem above is the concept below applied ONCE, which is a sharper dependence than '
      + '"it comes earlier" and is the whole reason its first point is short. Parametrising '
      + 'x ≡ a (mod m₁) as a + m₁t and substituting turns a pair of congruences into the single '
      + 'congruence m₁t ≡ b − a (mod m₂) — the object this concept is about, in the unknown t — '
      + 'so a learner who cannot solve one congruence cannot carry out the proof of the theorem, '
      + 'only recite it. Three further steps are this concept\'s and not restated above: the '
      + 'SOLVABILITY CRITERION is what the coprimality hypothesis is for, since gcd(m₁, m₂) = 1 '
      + 'divides every right-hand side and so removes the condition rather than merely passing '
      + 'it; the REVERSE MULTIPLIER is what produces t, and the identity used is literally this '
      + 'concept\'s own 1 = (−3)·30 + 13·7 reused unchanged; and the CANCELLATION of a coprime '
      + 'factor from a divisibility is the uniqueness argument, since 30 | 7s becomes s ≡ 0 '
      + '(mod 30) by multiplying through by 13 and by nothing else. The failure case needs it '
      + 'too: with a shared factor the criterion is the only thing that says which pairs of '
      + 'residues are simultaneously presentable. Taken the other way round a learner is handed '
      + 'an existence theorem whose proof is a method they have not met, and the honest form of '
      + 'that is a formula to be trusted — which is exactly what the concept below exists to '
      + 'stop being necessary for an inverse.',
  },
]

export const CONGRUENCES_AND_RESIDUES: ConceptOntology = {
  subject,
  concepts: CONCEPTS,
  edges: EDGES,
}
