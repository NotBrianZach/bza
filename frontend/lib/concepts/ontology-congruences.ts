/**
 * Congruences and residues — the nineteenth subject, founded on a decline that
 * named what the material IS rather than refusing it, and FIVE concepts deep as
 * of the SEVENTY-SECOND promotion.
 *
 * That count was wrong before this edit: it said "three concepts deep as of the
 * SEVENTIETH", and the seventy-first authored a fourth without touching it or
 * adding a section of its own here. The fix is the count; the lesson is that a
 * depth stated in a header is a live figure and belongs wherever the file's
 * other live figures are asserted, which for this file is the `EDGES` comment
 * and tests/concepts-logic.mjs. A header is the right place for an ARGUMENT and
 * the wrong place for a number nobody checks.
 *
 * ── THE FIFTH CONCEPT, AND THE FIRST FORK IN THIS SUBJECT ─────────────────
 *
 * `diophantine-equations` was a node of `number-theory` one step SIDEWAYS from
 * `fermat-euler` rather than above it, reading "Equations required to have
 * integer solutions, where existence is the hard question and descent is the
 * classical tool". That `is` is the specification the material is held to, and
 * it has two clauses where the four points below have four, so the mapping is
 * argued rather than applied — the same situation `chinese-remainder` was in and
 * resolved the same way:
 *
 *  - The first clause, "equations required to have integer solutions", splits
 *    into the case that HAS a criterion and the case that has none. The first
 *    point is linear: `gcd(a, b)` divides `c` or there are no solutions, and
 *    then there is a whole family of them. The second point is everything else,
 *    where the only cheap thing to establish is ABSENCE, by reducing at a
 *    modulus.
 *  - "Existence is the hard question" is not a knowledge point; it is why the
 *    second point exists and why it is the one with no procedure in it. Which
 *    modulus refutes an equation is a choice and the point says so instead of
 *    pretending to a method.
 *  - The second clause, descent, is the fourth point. The third point is the
 *    one the `is` does not mention at all and the prerequisite demands:
 *    `pythagoras` hands this concept the one equation of the subject that is
 *    certain to have solutions, and a concept about existence that never writes
 *    down an equation with infinitely many of them would be teaching only the
 *    negative half.
 *
 * THE FORK IS THE STRUCTURAL NEWS AND IT ANSWERS A QUESTION THE SEVENTY-FIRST
 * LEFT OPEN IN THOSE WORDS. That promotion established that this subject was a
 * CHAIN of four, that every pair in a chain is ordered by gating, and therefore
 * that "no internal `interferes_with` is expressible in it at all until it
 * forks". It forks here: `chinese-remainder` now gates `fermat-euler` and this
 * concept, and neither gates the other, so `assemble` may open both in one
 * session. And the pair that becomes expressible is the one the build had
 * already written a guard about — two theorems of Fermat, one an identity that
 * always holds and one an equation that almost never does. The edge is declared
 * in `EDGES` below with the argument; what matters here is that the condition
 * the predecessor named is the condition that fired.
 *
 * WHAT THIS CONCEPT IS FOR, PUT IN ONE LINE: the four concepts below ask which
 * CLASS satisfies something, and this one asks which INTEGERS do. The pivot is a
 * sentence `linear-congruences` writes and does not follow up — "because ≡ means
 * m divides ax − b, the congruence is the two-unknown equation ax − my = b
 * written shorter". That equation has been sitting in this subject since its
 * second concept with only one of its two readings used.
 *
 * THE MATERIAL RE-USES THE PREREQUISITES' OWN ARITHMETIC, which is the
 * discipline this family states, and the first point is the strongest case of it
 * in the file: it runs entirely on the Bézout identity `euclidean-algorithm`
 * computed and `linear-congruences` divided down, with the same 84, 360, 36, 12,
 * 7, 30, 3 and 9. Reading 1 = 13·7 − 3·30 over the integers rather than as an
 * inverse produces (39, −9) and then (9, −2), and that 9 is the class the
 * predecessor stopped at. One identity, four concepts, and no second run of the
 * algorithm anywhere.
 *
 * THE TWO NEW MODULI ARE 4 AND 3 AND EACH IS THE SMALLEST THAT WORKS. The
 * subject has run on 12, 7, 30, 210 and their parts throughout, and the second
 * point needs a modulus at which the squares do NOT fill the classes — 4 is the
 * first — while the fourth needs the modulus the equation already contains,
 * which is 3. Re-using 12 would have been re-using a modulus chosen for other
 * reasons, and the point of both is that the modulus is the judgement.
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
 * where a pair arrives. The third concept asks which classes square to 1, four
 * squarings at a split modulus, and never which right-hand sides have a square
 * root at all. That question is `quadratic-reciprocity`, the eighth concept since
 * 2026-12-30.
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
    + 'and this is the number that says why. Tenth, WHICH EXPONENT SENDS A POWER TO 1 IS A '
    + 'COUNT OF CLASSES, WHICH IS WHAT MAKES A POWER CHEAP. The argument is the second part '
    + 'read backwards. Multiplying by a class coprime to m shuffles the reversible classes '
    + 'among themselves, so the product of all of them is unchanged — and that product is '
    + 'coprime to m and therefore cancels, which is the third part\'s condition doing the only '
    + 'step that needs permission. Write φ(m) for how many reversible classes there are; then '
    + 'a^φ(m) ≡ 1 for every a coprime to m. At a prime every nonzero class is reversible, so '
    + 'φ(p) = p − 1 and the statement is Fermat\'s little theorem: 3⁶ = 729 = 7·104 + 1. Modulo '
    + '12, φ(12) = 4 because 1, 5, 7 and 11 are the four the third part found, and 7⁴ = 2401 = '
    + '12·200 + 1. Two things this does NOT say, both of which the material is careful about. '
    + 'φ(m) is AN exponent that works and not the least — 7² ≡ 1 (mod 12) already, so the least '
    + 'is 2, and what is true in general is only that the least DIVIDES φ(m). And the '
    + 'coprimality is necessary rather than convenient: if a^e ≡ 1 at all then a^(e−1) is a '
    + 'reverse for a, so the 12 − 4 = 8 classes without one have no exponent whatever, not '
    + 'merely a larger one. The cash value is the other slot. The second part reduces a BASE '
    + 'modulo m; this reduces an EXPONENT modulo φ(m), by writing e = qφ(m) + r and splitting '
    + 'a^e = (a^φ(m))^q · a^r ≡ a^r. So 11¹⁰⁰ modulo 210 is 11⁴, since 100 = 48·2 + 4, and '
    + '11⁴ = 14641 = 210·69 + 151 — four multiplications instead of a hundred, and the error to '
    + 'avoid is reducing the exponent modulo 210 instead, which leaves 100 untouched and so '
    + 'announces itself nowhere. Eleventh, φ IS COMPUTABLE BECAUSE IT MULTIPLIES OVER COPRIME '
    + 'PARTS, AND THAT IS THE NINTH PART\'S BIJECTION RESTRICTED. A class is coprime to m₁m₂ '
    + 'exactly when it is coprime to each part, so the bijection between classes modulo m₁m₂ '
    + 'and pairs of residues carries reversible classes to pairs of reversible ones: '
    + 'φ(m₁m₂) = φ(m₁)φ(m₂) for coprime parts. φ(210) = φ(7)·φ(30) = 6 × 8 = 48 on the same '
    + 'coprime pair the seventh part solved a congruence at, and the full factorisation agrees: '
    + '210 = 2·3·5·7 gives 1 × 2 × 4 × 6 = 48. A prime power is direct — φ(p^k) = p^k − p^(k−1), '
    + 'the multiples of p being the only classes sharing a factor — so the two together compute '
    + 'φ of anything factored. THE COPRIMALITY IS NOT DECORATION AND THE FAILURE IS A COUNT '
    + 'AGAIN: 12 = 2 × 6 would give φ(2)φ(6) = 1 × 2 = 2 against a true 4, and a non-coprime '
    + 'split can only ever UNDER-count, since φ(m) ≥ φ(d)φ(m/d) with equality exactly when '
    + 'gcd(d, m/d) = 1. So the shortfall 4 − 2 = 2 is a verdict on the SPLIT, and it closes the '
    + 'loop: the ninth part measured unreachable residue pairs at moduli sharing a factor, and '
    + 'these are the classes those missing pairs were counting. Twelfth, THE SAME EQUATION ASKED '
    + 'OVER THE INTEGERS INSTEAD OF OVER THE CLASSES, WHICH IS A DIFFERENT QUESTION WITH THE SAME '
    + 'CRITERION. The fifth part says a congruence IS the two-unknown equation ax − my = b '
    + 'written shorter and then answers with a class; asked for the INTEGERS, ax + by = c is '
    + 'solvable exactly when g = gcd(a, b) divides c, because the values ax + by takes are '
    + 'precisely the multiples of g — and then there is a whole family, (x₀ + (b ÷ g)t, '
    + 'y₀ − (a ÷ g)t), since a(b ÷ g) − b(a ÷ g) = 0 makes the two changes cancel. 84x + 360y = '
    + '36 divides by 12 into 7x + 30y = 3, which is the fifth part\'s own reduction, and '
    + '1 = 13·7 − 3·30 scaled by 3 gives (39, −9); one step of the family lands on (9, −2), where '
    + 'the 9 is the class that part stopped at. 84x + 360y = 30 has NO solutions and the proof is '
    + 'one division: 30 = 12·2 + 6, and every value of the left-hand side is a multiple of 12. '
    + 'BEYOND LINEAR THERE IS NO SUCH CRITERION AND THE CHEAP WORK IS REFUTATION. Because the '
    + 'second part makes congruence respect + and ×, an integer solution is a solution at EVERY '
    + 'modulus, so one modulus at which the reduced equation fails is a proof the original has no '
    + 'solutions at all: squares are 0 or 1 mod 4, so x² + y² is 0, 1 or 2 and never 3, and '
    + 'x² + y² = 2027 dies on 2027 = 4·506 + 3 after four squarings and one division. The test is '
    + 'incomplete and specifically so — 21 = 4·5 + 1 survives it and is still no sum of two '
    + 'squares, while squares mod 9 are {0, 1, 4, 7}, their pairwise sums reach seven of the nine '
    + 'classes and miss 3 and 6, and 21 = 9·2 + 3. The ninth part makes those two tests ONE test: '
    + 'a class mod 36 IS a pair of classes mod 4 and mod 9 and the parts may be chosen '
    + 'independently, so the reachable counts multiply to 3 × 7 = 21 of the 36, leaving 15 '
    + 'refutations. What no modulus ever does is prove a solution EXISTS. Thirteenth, WHETHER A '
    + 'SHAPE HAS INFINITELY MANY SOLUTIONS OR ONLY THE ZERO ONE IS DECIDED BY THE SAME KIND OF '
    + 'COUNT. `pythagoras`\' equation a² + b² = c² has infinitely many and they are generated '
    + 'rather than searched for: m² − n², 2mn, m² + n² is a triple for every m > n > 0, since '
    + 'the squares expand to (m² + n²)², and it is PRIMITIVE exactly when gcd(m, n) = 1 with the '
    + 'parameters of opposite parity — m = 5, n = 2 gives 21, 20, 29 with 441 + 400 = 841, and '
    + 'm = 5, n = 3 gives the genuine but doubled 16, 30, 34, which is 2·(8, 15, 17). That the '
    + 'formula catches EVERY primitive triple is not established here; that exactly one leg is '
    + 'even is, and by the twelfth part\'s own list, since two odd squares sum to 2 mod 4 and no '
    + 'square is 2 there. Change one coefficient and the answer inverts: x² + y² = 3z² has only '
    + '(0, 0, 0), because squares are 0 or 1 mod 3 and 0 + 0 is the only way to reach 0, so 3 '
    + 'divides x and y; then z² = 3(u² + v²) puts 3 into z as well, and dividing the whole triple '
    + 'by 3 returns the same equation in smaller unknowns — a DESCENT, which the positive '
    + 'integers have no room for. And x² − 2y² = 1 is the third behaviour, infinitely many '
    + 'generated from one: (3, 2) since 9 − 8 = 1, composed with itself into (17, 12) since '
    + '(3 + 2√2)² = 17 + 12√2 and 289 − 288 = 1. Fourteenth, SOMETIMES ONE CLASS GENERATES ALL '
    + 'THE REVERSIBLE ONES. The least exponent sending a to 1 is its ORDER d, and a^e ≡ 1 exactly '
    + 'when d divides e: write e = dq + r, and a^r ≡ 1 with r < d forces r = 0. So the order '
    + 'divides φ(n), which the tenth part stated without proof, and no group theory is needed for '
    + 'it. The powers of a are d different classes, so a class of order φ(n) reaches every '
    + 'reversible one and is a PRIMITIVE ROOT. The test is one power for each prime q dividing '
    + 'φ(n): modulo 13, 2⁶ ≡ 12 and 2⁴ ≡ 3 are both not 1, so 2 has order 12. The order of g^k is '
    + 'φ(n) ÷ gcd(k, φ(n)), so where there is one primitive root there are φ(φ(n)) of them — four '
    + 'modulo 13, namely 2, 6, 7 and 11. And there may be none: if n = rs with r and s coprime and '
    + 'both above 2, then φ(r) and φ(s) are both even and half of φ(n) already sends every '
    + 'reversible class to 1, which is why 15 has none. Fifteenth, THE EXPONENT CAN BE ASKED FOR '
    + 'BACKWARDS, AND THAT IS THE HARD DIRECTION. With g fixed, the x for which g^x ≡ h is the '
    + 'DISCRETE LOGARITHM of h, a class modulo φ(n); logarithms of a product add, reduced modulo '
    + 'φ(n) and not modulo n. Going forwards costs about two multiplications per binary digit of '
    + 'x. Going back has no such shortcut known, because the powers of 2 modulo 13 run 2, 4, 8, 3, '
    + '6, 12, 11 and a near miss says nothing about the exponent. Sixteenth, THAT GAP LETS TWO '
    + 'PEOPLE AGREE A SECRET IN PUBLIC. One announces g^a and the other g^b, and each raises what '
    + 'it heard to its own exponent: both reach g^(ab), while a listener is left with a discrete '
    + 'logarithm. Modulo 23 with g = 5 and exponents 6 and 15 the announcements are 8 and 19 and '
    + 'the secret is 2. Seventeenth, A POWER CAN BE UNDONE BY WHOEVER KNOWS φ(n). With n = pq and '
    + 'ed ≡ 1 (mod φ(n)), m^(ed) ≡ m for every m, the ones sharing a factor with n included, by '
    + 'looking at each prime and recombining; with n = p² that fails and messages are lost. '
    + 'Knowing φ(n) is as good as knowing the primes, since p + q = n + 1 − φ(n). Whether reading '
    + 'a message needs either is not known, and nothing here proves that any of it is hard. '
    + 'Eighteenth, THE ARITHMETIC DOES NOT SAY WHO IS SPEAKING. Somebody between the two sides can '
    + 'share a secret with each while every calculation is correct, and signing, which is the '
    + 'private exponent used first, is what stops it. Nineteenth, HALF THE NONZERO CLASSES MODULO '
    + 'AN ODD PRIME ARE SQUARES, AND ONE POWER SAYS WHICH. The ninth part asked which classes '
    + 'square to 1; this asks which are squares at all. x and −x share a square and nothing else '
    + 'does, so there are (p − 1)/2 of them, the even powers of a primitive root, and a^((p−1)/2) '
    + 'is 1 for those and −1 for the rest. Modulo 13 they are 1, 3, 4, 9, 10 and 12. −1 is one '
    + 'exactly when p leaves 1 on division by 4, and 2 exactly when p leaves 1 or 7 on division by '
    + '8. Twentieth, TWO ODD PRIMES ANSWER EACH OTHER ALIKE UNLESS BOTH LEAVE 3 ON DIVISION BY 4. '
    + 'That is quadratic reciprocity. 5 is a square modulo 101 because 101 ≡ 1 is one modulo 5, '
    + 'and 45² ≡ 5 confirms it; 7 is a square modulo 3 while 3 is not one modulo 7. Factoring, '
    + 'flipping and reducing settles any case at a prime modulus. At a composite one, being a '
    + 'square has to hold at each prime separately. What is NOT here is a boundary '
    + 'rather than a backlog. QUADRATIC RECIPROCITY IS STATED AND USED IN THE TWENTIETH PART AND '
    + 'NOT PROVED, and finding a square root, as against knowing that there is one, is given a '
    + 'method only for primes that leave 3 on division by 4. '
    + 'That every PRIME has a primitive root is used in the fourteenth part and not proved, and '
    + 'neither is the full list of moduli that have one: 2, 4, the powers of an odd prime, and '
    + 'twice those. The fifteenth part says that no fast way back is known and does not say that '
    + 'none exists, which is an open question. Equations required to have '
    + 'whole-number solutions were deferred from here to `diophantine-equations`, and that '
    + 'deferral is DISCHARGED: the twelfth and thirteenth parts are it. The boundary the deferral '
    + 'drew — "the question asked is always which CLASS, never which integers satisfy a shape" — '
    + 'is now the hinge between the fifth part and the twelfth rather than the edge of the '
    + 'subject. What is still outside it is the COMPLETENESS of those two accounts: that '
    + 'm² − n², 2mn, m² + n² catches every primitive triple, and that a number is a sum of two '
    + 'squares exactly when each of its prime factors congruent to 3 mod 4 occurs to an even '
    + 'power, are both theorems about factorisation over the integers, and the twelfth part gives '
    + 'an obstruction while saying in terms that the absence of one proves nothing. Fermat\'s '
    + 'Last Theorem is named for the same reason and is further out again: descent settles the '
    + 'exponent 4 and the general statement needs machinery nothing in this build touches, so the '
    + 'material claims the title and not the theorem. And the digit-sum test for '
    + '9 is NOT here although 10 ≡ 1 (mod 9) is its reason: `divisibility`, two layers down, '
    + 'already proves it from the places and proves it for every number, so it is cited rather '
    + 'than given a second proof. No task below asks for a class, for a set or for a yes: the '
    + 'engine grades an expression, so every question asks for a residue, a coefficient, a count, '
    + 'a side or a shortfall against one, and the worked examples are where every class is '
    + 'written out.',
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
  {
    id: 'fermat-euler',
    name: 'Fermat and Euler theorems',
    subjectId: subject.id,
    scope: {
      id: 'fermat-euler',
      label: 'Fermat and Euler theorems',
      hint: 'fermat little theorem euler totient theorem phi function',
      /*
       * Carried verbatim from the map node, as every promotion since the fourth
       * has carried its own, and for the reason they state: widening a pattern
       * in the same change that adds material moves the recognition figure in
       * tests/atlas.mjs and the written-concept count at once, and afterwards
       * there is no way to say which edit moved which.
       *
       * THREE TITLE ROWS, ALL THREE THIS PROMOTION'S, which is where this
       * differs from the two departures before it. The sixty-first and the
       * seventieth each INHERITED a row written against the map node; nothing
       * in tests/atlas.mjs mentioned this id before today, so the rows for
       * "Fermat's little theorem", "Euler's theorem" and "Euler's totient
       * function" are new assertions rather than rows that kept their meaning.
       * All three are real articles and the pattern was measured against them
       * before the rows were written, which is what `fidelity: 'checked'` has
       * to mean here.
       *
       * THE OVER-REACH IS "Euler's theorem" AND IT IS TAKEN DELIBERATELY. There
       * are a dozen theorems of Euler and the bare possessive claims the
       * disambiguation page as well as the one about φ. It is left wide for the
       * reason the previous concept left its own branch wide: the article under
       * that exact title IS the totient theorem, and narrowing to
       * /euler's theorem \(number theory\)/i would kill a live branch to avoid
       * an offering that is at worst adjacent.
       *
       * THE SHORTFALL IS SHARPER THAN USUAL BECAUSE THE HOST NAMED IT.
       * `modular-arithmetic`'s own scope comment hands "Modular exponentiation"
       * to this concept by name — and this pattern does not take it, because the
       * title says what is computed rather than whose theorem makes it cheap.
       * The fourth point below is exactly that article's subject. It is a
       * genuine miss recorded rather than fixed, and the repair is a row and a
       * widening in some later authoring pass, not here. "Carmichael number" is
       * the other one: the converse of the first point fails there, and no node
       * of this area carries it.
       *
       * WIDENING TO /\bfermat\b/i IS NOT THE REPAIR and is the reason this is
       * worth writing down rather than noting. "Fermat's Last Theorem" is a
       * statement about whole-number solutions of a shape, which is
       * `diophantine-equations` — still a node of this area, one step sideways —
       * so the widening would hand this concept a page belonging to its own
       * sibling. tests/atlas.mjs forbids it by name, and forbids "Euler's
       * formula" the same way: that one is the planarity relation
       * `graph-colouring-planarity` proves and the complex identity, neither of
       * which is about φ.
       */
      match: /\b(fermat('|’)?s little theorem|euler('|’)?s (theorem|totient))\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'produce-the-power-of-a-class-that-returns-to-1-at-a-prime-modulus',
        statement:
          'Produce the value of a^(p − 1) reduced modulo a prime p, and produce the product of '
          + 'the p − 1 nonzero classes that the argument cancels. The first is 1 whenever p does '
          + 'not divide a, which is the theorem; the second is the factor the cancellation acts '
          + 'on, and a learner who has produced it has produced the step that needs '
          + '`modular-arithmetic`\'s coprimality condition rather than the one that needs '
          + 'nothing.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-phi-of-a-modulus-and-the-count-of-classes-it-leaves-out',
        statement:
          'Produce φ(n) — the number of classes modulo n with a reverse — from a coprime '
          + 'splitting and from the prime-power formula, and check the two against each other. '
          + 'And produce n − φ(n), the count of classes for which NO exponent whatever sends the '
          + 'power to 1: the theorem\'s hypothesis as a number, which is this subject\'s way of '
          + 'answering a question about every integer with a value the engine can grade.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'reduce-an-exponent-modulo-phi-and-produce-the-power-it-leaves',
        statement:
          'Produce the remainder an exponent leaves on division by φ(n), and then produce the '
          + 'power itself reduced modulo n. Both halves are needed and they are reduced at '
          + 'DIFFERENT moduli — the exponent at φ(n) and the base at n — so a learner who can '
          + 'produce the two numbers separately has the one distinction this concept exists to '
          + 'make, and an answer that reduced the exponent modulo n would have left it '
          + 'untouched.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'multiplying-by-a-coprime-class-permutes-the-others-so-the-product-cancels',
        conceptId: 'fermat-euler',
        statement:
          'Fermat\'s little theorem says that for a prime p and any a the prime does not divide, '
          + 'a^(p − 1) ≡ 1 (mod p). The proof needs no new machinery at all, which is worth '
          + 'saying before it starts: it is `modular-arithmetic`\'s class count used once and its '
          + 'cancellation rule used once. MULTIPLYING BY a IS A PERMUTATION OF THE NONZERO '
          + 'CLASSES. That concept counts the classes multiplying by c reaches as p ÷ gcd(c, p), '
          + 'and gcd(a, p) = 1 because p is prime and does not divide a — so multiplication by a '
          + 'reaches all p classes, which for a map from a finite set to itself means it hits '
          + 'each exactly once. It sends 0 to 0, so the other p − 1 are shuffled among '
          + 'themselves. NOW MULTIPLY THEM ALL TOGETHER, TWICE. The product of a·1, a·2, …, '
          + 'a·(p − 1) is a^(p − 1) · (p − 1)!, because the a comes out of each of the p − 1 '
          + 'factors; and those same p − 1 products ARE the classes 1 to p − 1 in some order, so '
          + 'their product is (p − 1)! again. Hence a^(p − 1) · (p − 1)! ≡ (p − 1)! (mod p). '
          + 'CANCELLING IS THE ONE STEP THAT NEEDS PERMISSION, and the permission is the '
          + 'prerequisite\'s: (p − 1)! is a product of numbers all smaller than the prime p, so p '
          + 'divides none of them and gcd((p − 1)!, p) = 1, which is exactly the condition under '
          + 'which a factor may be cancelled from a congruence. Cancel it and a^(p − 1) ≡ 1 '
          + 'remains. What the theorem does NOT say is that p − 1 is the first exponent to work; '
          + 'that is the next point\'s business.',
        position: 1,
        workedExample: {
          problem:
            'Show that 3⁶ ≡ 1 (mod 7) by the argument rather than by computing 3⁶, then compute '
            + '3⁶ and check the two agree. Keep track of which step uses a hypothesis: one of '
            + 'the five below is the only place "7 is prime" and "7 does not divide 3" are '
            + 'needed, and the point of the exercise is to be able to name it.',
          subgoals: [
            {
              label: 'Multiply each nonzero class by 3 and list what comes back',
              detail:
                '3·1 = 3, 3·2 = 6, 3·3 = 9 ≡ 2, 3·4 = 12 ≡ 5, 3·5 = 15 ≡ 1 and 3·6 = 18 ≡ 4. '
                + 'The six answers are 3, 6, 2, 5, 1, 4 — which is 1, 2, 3, 4, 5, 6 in a '
                + 'different order, every class once and none twice. Nothing has been proved yet: '
                + 'this is one pair of numbers and the next subgoal is what makes it inevitable. '
                + 'But it establishes the shape the whole argument turns on, which is that the '
                + 'multiplication SHUFFLES the nonzero classes instead of collapsing any of them '
                + 'together.',
              socratic:
                'Work out 3·1 through 3·6 modulo 7 and lay the six answers beside the classes 1 '
                + 'to 6. Is any class missing from your list, and is any there twice?',
            },
            {
              label: 'Name the rule that makes the shuffle inevitable rather than a coincidence of 3 and 7',
              detail:
                '`modular-arithmetic` counts the classes multiplying by c lands on: there are '
                + 'm ÷ gcd(c, m) of them. Here gcd(3, 7) = 1, so multiplying by 3 lands on all '
                + '7 ÷ 1 = 7 classes. A map from the seven classes to the seven classes that '
                + 'reaches all seven can repeat nothing, so it is a permutation — and since '
                + '3·0 = 0 stays put, the remaining six are permuted among themselves. THIS is '
                + 'where primality enters: p prime and p not dividing a is what forces '
                + 'gcd(a, p) = 1. The alternative is not a near miss but a total collapse: at a '
                + 'prime the only other possible gcd is p itself, so if 7 HAD divided a the '
                + 'count would be 7 ÷ 7 = 1 and multiplication by a would send all seven classes '
                + 'to 0.',
              socratic:
                'The prerequisite says multiplying by c reaches m ÷ gcd(c, m) of the m classes. '
                + 'What does that evaluate to for c = 3 and m = 7, and why does reaching every '
                + 'class rule out two different classes being sent to the same place?',
            },
            {
              label: 'Multiply all six products together, and then the same six classes in their own order',
              detail:
                'Take the product of 3·1, 3·2, 3·3, 3·4, 3·5 and 3·6. Pulling one 3 out of each '
                + 'of the six factors gives 3⁶ · (1·2·3·4·5·6) = 3⁶ · 720. But the previous '
                + 'subgoal says those six products are the classes 1 to 6 rearranged, and a '
                + 'product does not care about order, so the same quantity is congruent to '
                + '1·2·3·4·5·6 = 720. Two readings of one product, so 3⁶ · 720 ≡ 720 (mod 7). '
                + 'This is the whole of the argument; everything after it is bookkeeping.',
              socratic:
                'Write the product of the six numbers 3·1 up to 3·6 in two ways — once by '
                + 'taking every 3 out in front, and once by using the fact that those six '
                + 'products are the classes 1 to 6 in some order. What congruence do the two '
                + 'readings give you?',
            },
            {
              label: 'Cancel the factorial, and check you are allowed to',
              detail:
                '720 is 6! and reduces to 6 modulo 7, since 720 = 7·102 + 6. Cancelling it from '
                + '3⁶ · 720 ≡ 720 is NOT free — `modular-arithmetic`\'s third point exhibits '
                + '2·2 ≡ 2·8 (mod 12) with 2 and 8 in different classes, so a factor may be '
                + 'cancelled only when it is coprime to the modulus. Here it is: 6! = 1·2·3·4·5·6 '
                + 'is a product of numbers every one of which is smaller than the prime 7, so 7 '
                + 'divides none of them and divides no product of them. So gcd(720, 7) = 1, the '
                + 'cancellation is licensed, and 3⁶ ≡ 1 (mod 7).',
              socratic:
                '720 ≡ 6 (mod 7), and you want to cancel it from 3⁶ · 720 ≡ 720. The '
                + 'prerequisite says a factor cancels only when it is coprime to the modulus — '
                + 'so what is gcd(720, 7), and what is it about 7 being PRIME that settles that '
                + 'without your dividing anything out?',
            },
            {
              label: 'Compute the power directly, which is the check the argument never needed',
              detail:
                '3⁶ = 729, and 729 = 7·104 + 1, so 3⁶ ≡ 1 (mod 7) — the same answer the argument '
                + 'gave. The direct computation is a check and not a proof: it settles this one '
                + 'pair and says nothing about 5¹⁰ modulo 11, whereas the argument above used '
                + 'nothing about 3 or 7 beyond gcd(3, 7) = 1 and 7 being prime. That is the '
                + 'trade the point exists to make visible, and it is also why the next point can '
                + 'replace "p prime" by something weaker without starting again.',
              socratic:
                '3⁶ = 729 and 7·104 = 728. What is 729 − 728, and which of the two routes you '
                + 'have now taken to that answer would still work if the question had been 5¹⁰ '
                + 'modulo 11?',
            },
          ],
          answer:
            'Multiplying by 3 sends the classes 1…6 to 3, 6, 2, 5, 1, 4 — a permutation, because '
            + 'gcd(3, 7) = 1 makes the count of classes reached 7 ÷ 1 = 7. So '
            + '3⁶ · 6! ≡ 6! (mod 7), and 6! = 720 is coprime to 7 because every one of its '
            + 'factors is smaller than the prime, so it cancels and 3⁶ ≡ 1 (mod 7). Directly: '
            + '3⁶ = 729 = 7·104 + 1.',
        },
      },
      {
        id: 'the-exponent-that-works-at-any-modulus-is-the-count-of-reversible-classes',
        conceptId: 'fermat-euler',
        statement:
          'Drop the primality and the argument survives, but p − 1 does not — and the step that '
          + 'breaks is NOT the one a reader expects. The permutation is fine: gcd(7, 12) = 1, so '
          + '`modular-arithmetic`\'s count says multiplying by 7 reaches 12 ÷ 1 = 12 classes and '
          + 'therefore shuffles all twelve, exactly as at a prime. WHAT FAILS IS THE '
          + 'CANCELLATION. The prime argument finishes by cancelling the product of the classes '
          + 'it permuted, and modulo 12 that product is 1·2·3·…·11 = 39916800, which contains 2, '
          + '3, 4, 6, 8, 9 and 10 among its factors and is divisible by 12 — it is the class 0, '
          + 'the one class with no reverse at all, so there is nothing to cancel and the '
          + 'congruence 7¹¹ · 0 ≡ 0 says nothing whatever. THE REPAIR IS TO PERMUTE A SMALLER '
          + 'SET whose product can be cancelled: the REVERSIBLE classes, the ones coprime to n. '
          + 'Multiplying by a coprime a maps those into themselves, because a product of two '
          + 'numbers coprime to n is coprime to n, and it repeats nothing because a has a '
          + 'reverse to undo it with — so it permutes them. Their product is a product of classes '
          + 'each coprime to n and so is itself coprime to n, which is precisely the condition '
          + 'the cancellation needs. Write φ(n) for how many there are. Then the same '
          + 'two-readings-of-one-product argument gives EULER\'S '
          + 'THEOREM: if gcd(a, n) = 1 then a^φ(n) ≡ 1 (mod n). Fermat is the case n = p, where '
          + 'every one of 1, …, p − 1 is coprime to p and so φ(p) = p − 1. TWO HONEST LIMITS '
          + 'COME WITH IT. First, φ(n) is AN exponent that works and need not be the smallest: '
          + 'mod 12 the four reversible classes give φ(12) = 4, and yet 7² = 49 ≡ 1 already, so '
          + 'the least exponent for 7 is 2. Second, the coprimality is NECESSARY and not merely '
          + 'convenient — if a^e ≡ 1 (mod n) for any e at all then a·a^(e − 1) ≡ 1, so a^(e − 1) '
          + 'IS a reverse for a and gcd(a, n) = 1 follows. So the other n − φ(n) classes are not '
          + 'waiting for a bigger exponent; no exponent exists for them.',
        position: 2,
        workedExample: {
          problem:
            'Modulo 12, work out φ(12) from the classes themselves, verify 7^φ(12) ≡ 1 by the '
            + 'permutation argument, and then find the least exponent that sends 7 to 1. Finish '
            + 'by settling what happens to 2, which is a class the theorem says nothing about — '
            + 'and say which of the two is the stronger claim about it.',
          subgoals: [
            {
              label: 'Count the reversible classes, which is what φ is defined to be',
              detail:
                'A class is reversible modulo 12 exactly when it is coprime to 12, which '
                + '`modular-arithmetic`\'s third point already settled by squaring: 1, 5, 7 and '
                + '11 are the four with a reverse, and it found each to be its own. So φ(12) = 4, '
                + 'and the four are not a new object — they are the classes that concept '
                + 'identified and the same four `chinese-remainder`\'s fourth point counted as '
                + '2 × 2 after splitting 12 into 4 × 3. Note what φ is counting: not the classes '
                + 'that are prime, and not the odd ones, but the ones sharing no factor with the '
                + 'modulus.',
              socratic:
                'Which classes modulo 12 share no factor with 12, and how many are there? The '
                + 'prerequisite found the same set by asking which multipliers can be cancelled '
                + '— should the two sets agree, and do they?',
            },
            {
              label: 'Multiply the four by 7 and watch the four come back, which is the permutation the proof needs',
              detail:
                '7·1 = 7, 7·5 = 35 ≡ 11, 7·7 = 49 ≡ 1 and 7·11 = 77 ≡ 5. The four answers are '
                + '7, 11, 1, 5 — the same set {1, 5, 7, 11} in a different order. The count '
                + 'm ÷ gcd(c, m) is not what is needed here, because it already says more than '
                + 'this: it says multiplying by 7 permutes all TWELVE classes. The extra fact is '
                + 'a closure one — a product of two classes coprime to 12 is coprime to 12, so '
                + 'the four are mapped among themselves rather than out into the other eight — '
                + 'and that is what makes the product of the four, rather than the product of all '
                + 'eleven nonzero ones, the thing being permuted.',
              socratic:
                'Multiply each of 1, 5, 7 and 11 by 7 modulo 12 and you get the same four back. '
                + 'Multiplying by 7 shuffles all twelve classes, so what is the extra thing you '
                + 'need to know to be sure these four never leave the set of four?',
            },
            {
              label: 'Take the product both ways and cancel, exactly as at a prime',
              detail:
                'The product of 7·1, 7·5, 7·7 and 7·11 is 7⁴ · (1·5·7·11) by pulling a 7 out of '
                + 'each of the four factors; and it is 1·5·7·11 again because those four products '
                + 'are the same four classes rearranged. So 7⁴ · 385 ≡ 385 (mod 12). The factor '
                + '385 is a product of classes each coprime to 12, so it is coprime to 12 and '
                + 'cancels — 385 = 12·32 + 1, so it is the class 1 and the cancellation is easy '
                + 'to see here. Hence 7⁴ ≡ 1 (mod 12), and directly 7⁴ = 2401 = 12·200 + 1.',
              socratic:
                'The four products 7·1, 7·5, 7·7, 7·11 are the four classes 1, 5, 7, 11 '
                + 'rearranged. Pull a 7 out of each factor and write the resulting congruence — '
                + 'what is left once you cancel the product of the four?',
            },
            {
              label: 'Find the LEAST exponent, and notice φ(12) is not it',
              detail:
                '7¹ = 7, which is not 1. 7² = 49 = 12·4 + 1, which IS. So the least exponent '
                + 'sending 7 to 1 modulo 12 is 2, while φ(12) = 4 — and 2 divides 4, which is no '
                + 'accident but is not proved here. This is why the theorem is stated as "a^φ(n) '
                + 'is 1" and never as "φ(n) is the first time it is 1": `modular-arithmetic` '
                + 'already used 7² ≡ 1 to collapse 7¹⁰⁰ without knowing any of this, and it was '
                + 'right to. What φ adds is an exponent that works for EVERY coprime class at '
                + 'once, which no single observation about 7 supplies.',
              socratic:
                'Work out 7¹ and 7² modulo 12. You have just shown an exponent smaller than '
                + 'φ(12) = 4 that already sends 7 to 1 — so is the theorem wrong, or is it '
                + 'claiming something weaker than you read it as claiming?',
            },
            {
              label: 'Settle the class the theorem excludes, and say which claim about it is the stronger one',
              detail:
                'gcd(2, 12) = 2, so 2 is outside the theorem. Its powers modulo 12 are 2, 4, 8, '
                + '4, 8, 4, …, which never reaches 1 — but a list is only ever a list. The strong '
                + 'claim is a proof and it is one line: if 2^e ≡ 1 (mod 12) for any e, then '
                + '2·2^(e − 1) ≡ 1, so 2^(e − 1) is a reverse for 2, and `modular-arithmetic` '
                + 'showed 2 has none. So no exponent exists, and the same argument runs for every '
                + 'class sharing a factor with 12. That is 12 − 4 = 8 of the twelve classes shut '
                + 'out permanently, which is the figure worth carrying away: coprimality is the '
                + 'hypothesis AND the conclusion of its own converse.',
              socratic:
                'The powers of 2 modulo 12 run 2, 4, 8, 4, 8, … and never hit 1. Suppose instead '
                + 'that 2^e ≡ 1 did hold for some e — what would that make 2^(e − 1), and why is '
                + 'that a stronger refutation than the list you just wrote?',
            },
          ],
          answer:
            'The reversible classes modulo 12 are 1, 5, 7, 11, so φ(12) = 4. Multiplying them by '
            + '7 gives 7, 11, 1, 5 — the same four — so 7⁴ · (1·5·7·11) ≡ 1·5·7·11 and the '
            + 'coprime factor cancels: 7⁴ ≡ 1 (mod 12), confirmed by 7⁴ = 2401 = 12·200 + 1. The '
            + 'least exponent is 2, not 4, since 7² = 49 ≡ 1. And 2 has no exponent at all: '
            + '2^e ≡ 1 would make 2^(e − 1) a reverse for 2, which gcd(2, 12) = 2 forbids — one '
            + 'of 12 − 4 = 8 classes shut out.',
        },
      },
      {
        id: 'phi-multiplies-over-coprime-parts-because-the-residue-map-is-a-bijection',
        conceptId: 'fermat-euler',
        statement:
          'φ(n) is now the exponent everything depends on, so it has to be computable without '
          + 'listing n classes. Two facts do it, and the first is the previous concept read once '
          + 'more rather than anything new. φ IS MULTIPLICATIVE OVER COPRIME PARTS: '
          + 'φ(n₁n₂) = φ(n₁)φ(n₂) whenever gcd(n₁, n₂) = 1. `chinese-remainder`\'s second point '
          + 'established that the map sending a class modulo n₁n₂ to its pair of residues is a '
          + 'bijection onto the n₁ × n₂ pairs. All that is needed is that it carries reversible '
          + 'classes to pairs of reversible classes and nothing else: x is coprime to n₁n₂ '
          + 'exactly when it is coprime to n₁ and to n₂, because a common factor with the product '
          + 'of coprime parts has to sit inside one of them. So the bijection restricts to a '
          + 'bijection between the φ(n₁n₂) reversible classes and the φ(n₁) × φ(n₂) pairs of '
          + 'them, and counting both sides is the identity. THE COPRIMALITY IS NOT DECORATION: '
          + 'φ(12) = 4, and the split 12 = 2 × 6 would give φ(2)φ(6) = 1 × 2 = 2, which is wrong '
          + 'because 2 and 6 share a factor and the residue map for them is not a bijection — the '
          + 'same failure that concept\'s third point counts. AND A PRIME POWER IS DIRECT: '
          + 'φ(p^k) = p^k − p^(k−1), since the classes modulo p^k sharing a factor with it are '
          + 'exactly the multiples of p, and there are p^(k−1) of those below p^k. Together with '
          + 'multiplicativity and a prime factorisation, that computes φ of anything — and '
          + '`prime-factorisation` is the concept that supplies the coprime parts to split on.',
        position: 3,
        workedExample: {
          problem:
            'Compute φ(210) by splitting on 7 × 30, which is the coprime pair the previous '
            + 'concept already used, and φ(12) two different ways. Then check what the '
            + 'multiplicative rule gives for the split 12 = 2 × 6 and say why that answer is the '
            + 'rule being misused rather than the rule being wrong.',
          subgoals: [
            {
              label: 'Split on a pair you already know to be coprime',
              detail:
                '210 = 7 × 30, and gcd(7, 30) = 1 — which is not a new computation: '
                + '`linear-congruences` produced it by dividing gcd(360, 84) = 12 out of a pair, '
                + 'and `chinese-remainder` used the resulting Bézout identity 1 = (−3)·30 + 13·7 '
                + 'to solve a pair of congruences at exactly these two moduli. So the hypothesis '
                + 'of the multiplicative rule is already on the page, and the 210 the answer will '
                + 'be stated at is the same 210 that was the modulus of that solution class.',
              socratic:
                '210 factors as 7 × 30. Before you may multiply two φ values together you owe '
                + 'one check on that split — what is it, and where in the previous two concepts '
                + 'was it already carried out?',
            },
            {
              label: 'Count each part separately, by the prime rule and by listing',
              detail:
                'φ(7) = 6, because 7 is prime and every one of 1, …, 6 is coprime to it — the '
                + 'first point\'s p − 1. φ(30) has to be worked out: the classes coprime to '
                + '30 = 2·3·5 are 1, 7, 11, 13, 17, 19, 23 and 29, so φ(30) = 8. Listing is '
                + 'honest at this size and is worth doing once, because it is what the rule '
                + 'replaces. The rule applied to 30 agrees: 30 = 2 × 3 × 5 is a product of '
                + 'pairwise coprime parts, so φ(30) = 1 × 2 × 4 = 8.',
              socratic:
                'Write out every class from 1 to 30 that shares no factor with 30, and count '
                + 'them. Now compute φ(2)φ(3)φ(5) using the prime rule — do the two numbers '
                + 'agree?',
            },
            {
              label: 'Multiply, and name the theorem that licenses the multiplication',
              detail:
                'φ(210) = φ(7)·φ(30) = 6 × 8 = 48. The licence is the previous concept\'s '
                + 'bijection and nothing else: each of the 48 reversible classes modulo 210 '
                + 'corresponds to one pair (a reversible class mod 7, a reversible class mod 30), '
                + 'and there are 6 × 8 = 48 such pairs. Checking against the four prime factors '
                + 'the other way gives the same number: 210 = 2·3·5·7 and '
                + '1 × 2 × 4 × 6 = 48. Two groupings of one factorisation, one answer, which is '
                + 'what "multiplicative" buys.',
              socratic:
                'φ(7) = 6 and φ(30) = 8, so φ(210) is their product. Which theorem from the '
                + 'previous concept is doing the work — and what exactly is it putting in '
                + 'one-to-one correspondence with what?',
            },
            {
              label: 'Do a modulus you can also list, so the rule is checked rather than trusted',
              detail:
                'φ(12) by the rule: 12 = 4 × 3 with gcd(4, 3) = 1, φ(4) = 4 − 2 = 2 by the '
                + 'prime-power formula, φ(3) = 2 by the prime rule, so φ(12) = 2 × 2 = 4. φ(12) '
                + 'by listing: 1, 5, 7, 11 — four of them, which is what the previous point '
                + 'counted. The two agree, and the split 4 × 3 is the same one '
                + '`chinese-remainder`\'s fourth point used to count the square roots of 1 as '
                + '2 × 2. That it is the same split is the point: one decomposition of 12 is '
                + 'answering two different counting questions.',
              socratic:
                'Compute φ(12) as φ(4)·φ(3), with φ(4) from the prime-power formula. Then list '
                + 'the classes coprime to 12 and count them — and if the two had disagreed, '
                + 'which of them would you have trusted?',
            },
            {
              label: 'Misuse the rule on purpose, and locate the hypothesis that failed',
              detail:
                'Split 12 as 2 × 6 instead. φ(2) = 1 and φ(6) = 2 (the classes 1 and 5), so the '
                + 'rule would give 1 × 2 = 2 — and the true answer is 4, so it is wrong by a '
                + 'factor of two. The hypothesis that failed is named exactly: gcd(2, 6) = 2, not '
                + '1, so there is no bijection between classes modulo 12 and pairs of residues '
                + 'at 2 and 6. `chinese-remainder`\'s third point measured that failure at the '
                + 'moduli 4 and 6, where 12 of the 24 residue pairs are unreachable; here the '
                + 'unreachable pairs are what the missing classes were counted by. So the error '
                + 'is not in φ and not in the rule — it is in the splitting, and the check is one '
                + 'gcd.',
              socratic:
                'Apply the multiplicative rule to the split 12 = 2 × 6 and compare the answer '
                + 'with the four classes you listed. The rule has given the wrong number — so '
                + 'which of its hypotheses does this split fail?',
            },
          ],
          answer:
            'gcd(7, 30) = 1, so φ(210) = φ(7)·φ(30) = 6 × 8 = 48, which the full factorisation '
            + '210 = 2·3·5·7 confirms as 1 × 2 × 4 × 6 = 48. φ(12) = φ(4)·φ(3) = '
            + '(4 − 2) × 2 = 4, matching the list 1, 5, 7, 11. The split 12 = 2 × 6 gives '
            + 'φ(2)φ(6) = 1 × 2 = 2, which is wrong because gcd(2, 6) = 2 — the rule needs '
            + 'coprime parts, and the residue map is not a bijection without them.',
        },
      },
      {
        id: 'an-exponent-reduces-modulo-phi-while-the-base-reduces-modulo-n',
        conceptId: 'fermat-euler',
        statement:
          'This is what the two theorems are FOR. `modular-arithmetic` established that a base '
          + 'may be reduced modulo n before multiplying — 2026 ≡ −2 (mod 12) and the answer is '
          + 'unaffected. Euler\'s theorem adds the other slot: for gcd(a, n) = 1 an EXPONENT may '
          + 'be reduced modulo φ(n). Write e = qφ(n) + r by the division algorithm; then '
          + '`exponent-rules`\' law a^(m+k) = a^m · a^k, applied q times, gives '
          + 'a^e = (a^φ(n))^q · a^r ≡ 1^q · a^r = a^r (mod n). So a^e ≡ a^(e mod φ(n)), and a '
          + 'hundred multiplications become at most φ(n) of them. THE TWO MODULI ARE DIFFERENT '
          + 'AND THAT IS THE WHOLE CONTENT OF THE POINT. The base lives modulo n and the exponent '
          + 'lives modulo φ(n), and the error this point exists to prevent is reducing the '
          + 'exponent modulo n — which for 11¹⁰⁰ modulo 210 leaves the exponent at 100 untouched, '
          + 'so the mistake is silent rather than loud. The hypothesis is the previous point\'s '
          + 'and must be checked first: without gcd(a, n) = 1 there is no exponent sending a to '
          + '1, so there is nothing to reduce by and the whole move is unavailable.',
        position: 4,
        workedExample: {
          problem:
            'Compute 11¹⁰⁰ modulo 210 without ever forming 11¹⁰⁰. Then check the answer by '
            + 'splitting 210 the way the previous concept splits a modulus, which is an '
            + 'independent route to the same number rather than a repetition of this one.',
          subgoals: [
            {
              label: 'Check the hypothesis before reaching for the theorem',
              detail:
                '210 = 2·3·5·7, and 11 is a prime that is none of those four, so gcd(11, 210) = 1 '
                + 'and 11 is a reversible class. This is the step a learner skips, and the '
                + 'previous point says what skipping it costs: for a class sharing a factor with '
                + '210 there is no exponent at all sending it to 1, so the reduction below would '
                + 'not be a shortcut but a false statement. One gcd, before anything else.',
              socratic:
                '210 factors as 2·3·5·7. What is gcd(11, 210), and what would go wrong with '
                + 'everything that follows if the base had been 14 instead?',
            },
            {
              label: 'Get φ(210) from the previous point, not by listing 210 classes',
              detail:
                'φ(210) = 48, computed in the previous point as φ(7)·φ(30) = 6 × 8 on the coprime '
                + 'split 7 × 30, and equally as 1 × 2 × 4 × 6 over the four prime factors. This '
                + 'is the number the exponent will be reduced by, and it is worth being clear '
                + 'that it is not 210 and has no particular relation to 210 — it is a count of '
                + 'classes, which happens to be 48 of the 210.',
              socratic:
                'You need φ(210) before you can touch the exponent. What is it, and is it the '
                + 'modulus 210 or a count of something smaller?',
            },
            {
              label: 'Divide the exponent by φ(n) — and notice which division would have been the wrong one',
              detail:
                '100 = 48·2 + 4, so the remainder is 4 and 11¹⁰⁰ ≡ 11⁴ (mod 210). Written out: '
                + '11¹⁰⁰ = (11⁴⁸)² · 11⁴, and 11⁴⁸ ≡ 1 by Euler\'s theorem, so the first factor '
                + 'contributes 1. Now the error worth naming: dividing the exponent by the '
                + 'MODULUS gives 100 = 210·0 + 100 and leaves the exponent exactly as it was. '
                + 'Nothing about that announces itself as a mistake — no step fails, no number '
                + 'looks wrong — which is why the two moduli have to be held apart deliberately '
                + 'rather than remembered.',
              socratic:
                'Divide 100 by φ(210) = 48 and keep the remainder. Now divide 100 by 210 instead '
                + '— what remainder does that leave, and would anything in your working have '
                + 'told you that you had used the wrong divisor?',
            },
            {
              label: 'Evaluate the small power and reduce the base, which is the other modulus doing its job',
              detail:
                '11² = 121 and 11⁴ = 121² = 14641. Now reduce modulo 210: 210·69 = 14490, and '
                + '14641 − 14490 = 151. So 11¹⁰⁰ ≡ 151 (mod 210). Both reductions have now been '
                + 'used and at their own moduli — the exponent came down from 100 to 4 modulo 48, '
                + 'and the value came down from 14641 to 151 modulo 210. Four multiplications '
                + 'have replaced a hundred, and the largest number written down is 14641 rather '
                + 'than a 105-digit one.',
              socratic:
                '11⁴ = 14641 and 210·69 = 14490. What does that leave, and which of the two '
                + 'moduli in this problem did you just reduce by?',
            },
            {
              label: 'Check the answer through a coprime split, which is a route this point did not use',
              detail:
                'Split 210 = 7 × 30 and ask what 11⁴ is at each part. Modulo 7: 11 ≡ 4, and '
                + '4⁴ = 256 = 7·36 + 4, so 11⁴ ≡ 4 (mod 7). Modulo 30: 11² = 121 = 30·4 + 1, so '
                + '11² ≡ 1 and 11⁴ ≡ 1 (mod 30). Now check 151 against both: 151 = 7·21 + 4 gives '
                + '151 ≡ 4 (mod 7), and 151 = 30·5 + 1 gives 151 ≡ 1 (mod 30). Both agree, and '
                + 'the previous concept\'s uniqueness says the pair (4 mod 7, 1 mod 30) belongs '
                + 'to exactly one class modulo 210 — so 151 is not merely consistent, it is '
                + 'forced. The check is independent because it never used φ or the exponent '
                + 'reduction.',
              socratic:
                'Work out 11⁴ modulo 7 and modulo 30 separately, then reduce 151 at those two '
                + 'moduli. Do both pairs match — and what does the previous concept\'s '
                + 'uniqueness claim let you conclude from the fact that they do?',
            },
          ],
          answer:
            'gcd(11, 210) = 1, and φ(210) = 48 from the previous point. 100 = 48·2 + 4, so '
            + '11¹⁰⁰ = (11⁴⁸)² · 11⁴ ≡ 11⁴ (mod 210). Then 11⁴ = 14641 = 210·69 + 151, so '
            + '11¹⁰⁰ ≡ 151 (mod 210). Check through 210 = 7 × 30: 11⁴ ≡ 4⁴ = 256 ≡ 4 (mod 7) and '
            + '11⁴ ≡ 1 (mod 30) since 11² ≡ 1; and 151 = 7·21 + 4 = 30·5 + 1 presents exactly '
            + 'that pair, which by uniqueness pins the class.',
        },
      },
    ],
  },
  {
    id: 'diophantine-equations',
    name: 'Diophantine equations',
    subjectId: subject.id,
    scope: {
      id: 'diophantine-equations',
      label: 'Diophantine equations',
      hint: 'diophantine equation integer solutions pythagorean triple infinite descent pell',
      /*
       * Carried verbatim from the map node, as every promotion since the fourth
       * has carried its own, and for the reason they state: widening a pattern
       * in the same change that adds material moves the recognition figure in
       * tests/atlas.mjs and the written-concept count at once, and afterwards
       * there is no way to say which edit moved which.
       *
       * THIS IS THE FIRST PATTERN IN THE SUBJECT WHOSE TITLE ROWS WERE ALREADY
       * WRITTEN AGAINST IT — AS A PROHIBITION. tests/atlas.mjs has carried
       * ['Fermat\'s Last Theorem', ['fermat-euler']] in its MUST_NOT table since
       * the seventy-first promotion, and that row's comment says why in exactly
       * the right words: the title "is a claim about whole-number solutions of a
       * shape, which is `diophantine-equations` — a SIBLING node of the same
       * area, one step sideways from the concept just authored". So a row
       * forbidding the title to the neighbour has been pinned against this
       * pattern for one promotion, and authoring the concept is what gives the
       * title somewhere to land. The positive rows are added in the same change
       * and the prohibition is left exactly as it was, which is the pair that
       * pins the width from both sides.
       *
       * THREE TITLE ROWS, AND THE MATERIAL EARNS TWO OF THEM OUTRIGHT.
       * "Diophantine equation" is the first and second points. "Pell's equation"
       * is the fourth point, which solves it at its least nontrivial pair and
       * composes that pair with itself — two of the concept's twelve tasks are
       * on it.
       *
       * THE OVER-REACH IS "Fermat's Last Theorem" AND IT IS TAKEN DELIBERATELY.
       * The fourth point NAMES it, says descent settles the exponent 4, and says
       * the general statement is out of reach of everything in this build — so
       * the concept claims the title without claiming the theorem. The
       * alternative is narrowing the pattern, and that is worse in a way worth
       * being specific about: the article under that exact title IS about whole
       * number solutions of a shape, which is this concept's whole subject, so
       * narrowing would leave a real and relevant page belonging to NOBODY while
       * the seventy-first's prohibition kept it away from the only other
       * candidate. A title with no owner is a dead branch; a title whose owner
       * discusses it honestly and stops is a short one.
       *
       * THE SHORTFALL, named here so the next author does not have to find it.
       * "Pythagorean triple" is the third point's entire subject and this pattern
       * does not take it — `pythagoras` in `plane-geometry` owns the geometry of
       * a² + b² = c² and the recognition rows reflect that, so the parametrising
       * of its INTEGER solutions has no branch of its own. It is a genuine miss
       * recorded rather than fixed, because the repair is a judgement about which
       * of two concepts an article about triples belongs to and that is a wider
       * question than this promotion. "Infinite descent" is the other: the node's
       * `terms` names it, the fourth point is it, and the pattern does not reach
       * the article.
       */
      match: /\b(diophantine|fermat('|’)?s last theorem|pell('|’)?s equation)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'produce-the-gcd-remainder-that-decides-a-linear-equation-and-a-member-of-its-family',
        statement:
          'Produce the remainder the right-hand side leaves on division by gcd(a, b), which is '
          + 'the whole of the solvability test for ax + by = c, and then produce a member of the '
          + 'solution family together with the value the left-hand side takes there. "Has an '
          + 'integer solution" is a verdict and the engine grades an expression, so what is '
          + 'asked for is the remainder — 0 exactly on a solvable equation — and a learner who '
          + 'produces anything else has produced the refutation rather than a report of one.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-the-residue-that-refutes-an-equation-and-count-the-classes-it-cannot-reach',
        statement:
          'Produce the class the right-hand side sits in at a chosen modulus, and produce the '
          + 'count of classes the left-hand side can reach there. The pair is what turns "this '
          + 'equation has no solutions whatever" into a number: a right-hand side outside the '
          + 'reachable set refutes every pair of integers at once, and the count of unreachable '
          + 'classes says how much of the modulus the test can actually see — which is the '
          + 'honest measure of a method whose failure to fire proves nothing.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-a-triple-from-its-parameters-and-the-shortfall-a-failed-candidate-leaves',
        statement:
          'Produce m² − n², 2mn and m² + n² from a pair of parameters, check the sum of squares '
          + 'against the hypotenuse, and produce the factor an equal-parity pair introduces. '
          + 'Then produce the shortfall a candidate leaves in an equation descent rules out, and '
          + 'the coordinates Pell\'s equation generates from its own smallest solution — one '
          + 'shape with infinitely many solutions, one with none, and one with infinitely many '
          + 'reached by composition, each settled by arithmetic a learner can carry out '
          + 'unaided.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'the-criterion-is-bezouts-and-the-solutions-are-a-whole-family',
        conceptId: 'diophantine-equations',
        statement:
          '`linear-congruences` already wrote this concept\'s object down and asked the other '
          + 'question about it: "because ≡ means m divides ax − b, the congruence is the '
          + 'two-unknown equation ax − my = b written shorter". That concept asks which CLASS of '
          + 'x works; a Diophantine equation asks which INTEGERS do. Same equation, same '
          + 'criterion, different answer. THE CRITERION IS BÉZOUT\'S AND IT IS ONE DIVISION. The '
          + 'values ax + by takes as x and y run over the integers are exactly the multiples of '
          + 'g = gcd(a, b): `euclidean-algorithm` produces one combination equal to g, scaling it '
          + 'reaches every multiple of g, and nothing outside them is reachable because g divides '
          + 'both terms of every combination. So ax + by = c has a solution exactly when g '
          + 'divides c, and the test is to divide and look at the remainder. THEN DIVIDE THE '
          + 'WHOLE EQUATION BY g, which is `modular-arithmetic`\'s cancellation read forwards: '
          + '84x + 360y = 36 becomes 7x + 30y = 3, the coefficients are now coprime, and the '
          + 'criterion cannot refuse a second time because 1 divides everything. Bézout then '
          + 'hands over a particular solution instead of leaving one to be spotted. AND THE '
          + 'ANSWER IS NEVER ONE PAIR. If (x₀, y₀) works then so does '
          + '(x₀ + (b ÷ g)t, y₀ − (a ÷ g)t) for every integer t, because a(b ÷ g) − b(a ÷ g) = 0 '
          + 'makes the two changes cancel; and any two solutions differ by such a step, since '
          + 'a(x₁ − x₂) = −b(y₁ − y₂) divided by g gives (a ÷ g)(x₁ − x₂) = −(b ÷ g)(y₁ − y₂) '
          + 'with the two coefficients now coprime, so b ÷ g divides x₁ − x₂. The solutions are '
          + 'one family indexed by t, which makes "the" solution the wrong thing to ask for and '
          + 'the smallest positive member the right one.',
        position: 1,
        workedExample: {
          problem:
            'Solve 84x + 360y = 36 over the integers: decide whether it can be solved, reduce '
            + 'it, produce one solution from the Bézout identity this subject computed three '
            + 'concepts ago, and step along the family to the solution with the smallest '
            + 'positive x. Then decide 84x + 360y = 30, which differs in one number and gets a '
            + 'different KIND of answer.',
          subgoals: [
            {
              label: 'Take the gcd of the two coefficients, because it is the only thing the criterion reads',
              detail:
                'Euclid on the pair: 360 = 84·4 + 24, then 84 = 24·3 + 12, then 24 = 12·2 + 0, '
                + 'so gcd(84, 360) = 12. Notice that the right-hand side has not been used yet, '
                + 'and that is the shape of the test — the two coefficients fix which right-hand '
                + 'sides are reachable at all, and c only decides whether it is one of them. '
                + 'These are `euclidean-algorithm`\'s own numbers: its first worked example runs '
                + 'this division chain and ends on 12 = (−3)·360 + 13·84.',
              socratic:
                'Run the Euclidean algorithm on 84 and 360. What gcd do the three divisions '
                + 'leave, and have you had to look at the 36 yet?',
            },
            {
              label: 'Divide the right-hand side by the gcd and read the verdict off the remainder',
              detail:
                '36 = 12·3 + 0. The remainder is 0, so 12 divides 36 and there are solutions. '
                + 'The companion equation is where that number earns its keep: 30 = 12·2 + 6, '
                + 'and the 6 is not a near miss but a proof. Every value 84x + 360y can take is '
                + 'a multiple of 12, because 12 divides both coefficients, so no pair of '
                + 'integers whatever produces 30 — one division has settled a question about '
                + 'infinitely many pairs.',
              socratic:
                'Divide 36 by 12, and then divide 30 by 12. One remainder is 0 and the other is '
                + '6, so which of the two equations has just been ruled out, and for how many '
                + 'pairs (x, y) at once?',
            },
            {
              label: 'Divide the whole equation through by the gcd, which makes the coefficients coprime',
              detail:
                'Dividing 84x + 360y = 36 by 12 gives 7x + 30y = 3, and nothing has been lost: a '
                + 'pair solves one exactly when it solves the other, 12 being a nonzero factor '
                + 'of every term. This is `linear-congruences`\' own reduction — that concept '
                + 'turns 84x ≡ 36 (mod 360) into 7x ≡ 3 (mod 30) by this same division and the '
                + 'same pair 7 and 30 comes out. Now gcd(7, 30) = 1, so the criterion cannot '
                + 'refuse again: 1 divides every right-hand side there is.',
              socratic:
                'Divide every term of 84x + 360y = 36 by 12. What equation is left, what is the '
                + 'gcd of its two coefficients now, and can the criterion ever refuse an equation '
                + 'whose coefficients are coprime?',
            },
            {
              label: 'Scale the Bézout identity the subject already has, instead of searching for a solution',
              detail:
                'The identity is 1 = 13·7 − 3·30, which `linear-congruences` obtained by '
                + 'dividing `euclidean-algorithm`\'s 12 = (−3)·360 + 13·84 through by 12. '
                + 'Multiply it by the right-hand side 3: 3 = 39·7 − 9·30, so x₀ = 39 and '
                + 'y₀ = −9. Check it — 7·39 = 273, 30·(−9) = −270, and 273 − 270 = 3. The '
                + 'negative coordinate is not a defect: a Diophantine equation asks for integers '
                + 'and not for positive ones, and the family below contains both signs. What the '
                + 'predecessor did with this identity was read 13 as 7⁻¹ modulo 30; the same '
                + 'identity read over the integers is a solution pair.',
              socratic:
                'The identity 1 = 13·7 − 3·30 is already on the page. What do you get by '
                + 'multiplying every term of it by 3, and which pair (x, y) does that read as?',
            },
            {
              label: 'Step along the family to the smallest positive x, and check it in the ORIGINAL equation',
              detail:
                'The step is (x, y) → (x + 30, y − 7), because b ÷ g = 360 ÷ 12 = 30 and '
                + 'a ÷ g = 84 ÷ 12 = 7, and 7·30 − 30·7 = 0 is why it leaves the value alone. '
                + 'From (39, −9) one step backwards gives (9, −2): 7·9 + 30·(−2) = 63 − 60 = 3, '
                + 'and in the original equation 84·9 + 360·(−2) = 756 − 720 = 36. So 9 is the '
                + 'smallest positive x, and it is the same 9 `linear-congruences` produced as the '
                + 'solution class of 7x ≡ 3 (mod 30) — the class there and the integer here are '
                + 'one fact asked two ways, which is the whole difference this concept is about.',
              socratic:
                'The family steps x by 30 and y by −7 at a time. Starting from (39, −9), which '
                + 'single step brings x into the range 0 to 29, and does the pair you land on '
                + 'still satisfy the original 84x + 360y = 36?',
            },
          ],
          answer:
            'gcd(84, 360) = 12 and 36 = 12·3 + 0, so there are solutions; 30 = 12·2 + 6, so '
            + '84x + 360y = 30 has none at all. Dividing through gives 7x + 30y = 3, and '
            + '1 = 13·7 − 3·30 scaled by 3 gives (x₀, y₀) = (39, −9). The family is '
            + '(39 + 30t, −9 − 7t); at t = −1 it is (9, −2), which checks as '
            + '84·9 + 360·(−2) = 36 and is the smallest positive x.',
        },
      },
      {
        id: 'one-modulus-can-refute-an-equation-and-choosing-it-is-the-whole-art',
        conceptId: 'diophantine-equations',
        statement:
          'The previous point\'s criterion is a COMPLETE answer for a linear equation and there '
          + 'is no such answer in general, so the first real question is how to show an equation '
          + 'has no solutions without searching for them. The move is to stop asking about '
          + 'integers and ask about classes. `modular-arithmetic` established that congruence '
          + 'respects + and ×, so any integer solution of an equation is also a solution of the '
          + 'same equation read modulo m, for every m at once. CONTRAPOSITIVE: if the reduced '
          + 'equation has no solution among the m classes — a FINITE check — the original has '
          + 'none among the integers. A SQUARE IS 0 OR 1 MODULO 4, found by squaring the four '
          + 'classes, so a sum of two squares is 0, 1 or 2 and never 3. Hence x² + y² = 2027 is '
          + 'impossible, since 2027 = 4·506 + 3: four squarings and one division have refuted '
          + 'infinitely many pairs, and 2027 is prime so no factorisation argument was available. '
          + 'THE TEST IS NOT COMPLETE, AND THE INCOMPLETENESS IS SPECIFIC RATHER THAN A '
          + 'DISCLAIMER. 21 = 4·5 + 1 lies in the reachable set, so the modulus 4 passes it; and '
          + '21 is still not a sum of two squares, because 21 − 0, 21 − 1, 21 − 4, 21 − 9 and '
          + '21 − 16 are 21, 20, 17, 12 and 5 and none is a square. A different modulus does '
          + 'refute it: squares modulo 9 are 0, 1, 4 and 7, their pairwise sums reach seven of '
          + 'the nine classes, the two they miss are 3 and 6, and 21 = 9·2 + 3. So the method '
          + 'never changes and the MODULUS is the judgement, which is why this is the point in '
          + 'the concept with no procedure in it. AND THE TWO TESTS ARE ONE TEST AT A SPLIT '
          + 'MODULUS, which is `chinese-remainder`\'s ninth-part reading applied to an equation '
          + 'rather than to a count: a class modulo 36 IS a pair of classes modulo 4 and modulo '
          + '9, and the parts may be prescribed independently, so x² + y² reaches a class modulo '
          + '36 exactly when it reaches both parts. The counts multiply — 3 × 7 = 21 of the 36 '
          + 'classes are reachable and 15 are not. WHAT NO MODULUS DOES IS PROVE A SOLUTION '
          + 'EXISTS. A right-hand side that survives every test has not been shown to be a sum '
          + 'of two squares; the complete criterion for that is a statement about its prime '
          + 'factorisation and is not proved here. An obstruction is a proof of absence, and the '
          + 'failure of one to appear is not a proof of presence.',
        position: 2,
        workedExample: {
          problem:
            'Prove that x² + y² = 2027 has no integer solutions, using one modulus and four '
            + 'squarings. Then take 21, which survives that modulus, and find a modulus that '
            + 'refutes it instead. Finish by counting how much of a split modulus the two tests '
            + 'see between them, and by saying what the surviving classes do NOT establish.',
          subgoals: [
            {
              label: 'Square the classes of the modulus, which is the only input the test needs',
              detail:
                'Modulo 4 there are four classes and squaring them gives 0² = 0, 1² = 1, '
                + '2² = 4 ≡ 0 and 3² = 9 ≡ 1. So a square is 0 or 1 modulo 4 and no third value '
                + 'is available — and that is a claim about every integer rather than about four '
                + 'of them, because `modular-arithmetic` licenses replacing any number by its '
                + 'class before multiplying. 4 is worth trying first for a reason: it is the '
                + 'smallest modulus at which the squares do not fill all the classes.',
              socratic:
                'Square each of the four classes 0, 1, 2 and 3 modulo 4. How many distinct '
                + 'answers are there, and why does checking four numbers settle the question for '
                + 'every integer?',
            },
            {
              label: 'Add the list to itself to get the classes the left-hand side can reach',
              detail:
                'The available sums are 0 + 0 = 0, 0 + 1 = 1 and 1 + 1 = 2, so x² + y² lies in '
                + '{0, 1, 2} modulo 4 for every pair of integers. Three of the four classes are '
                + 'reachable and the one that is not is 3. That single missing class is the '
                + 'whole content of the test: a hole the left-hand side can never occupy, '
                + 'whatever is put into it.',
              socratic:
                'A square is 0 or 1 modulo 4, so what values can a sum of two of them take? '
                + 'Which one of the four classes is left over?',
            },
            {
              label: 'Reduce the right-hand side and compare it against the reachable set',
              detail:
                '2027 = 4·506 + 3, so 2027 sits in the class 3 — the one class a sum of two '
                + 'squares cannot reach. Therefore x² + y² = 2027 has no solutions in integers. '
                + 'Notice what has not been done: no pair was tried, and nothing has been said '
                + 'about which pairs come close. 2027 is prime, so there is no factorisation to '
                + 'exploit either; one division and four squarings did all of it.',
              socratic:
                '2027 = 4·506 + 3 puts it in the class 3 modulo 4, and a sum of two squares is '
                + '0, 1 or 2 there. What does that settle, and how many pairs (x, y) did you '
                + 'have to test to settle it?',
            },
            {
              label: 'Find the case this modulus cannot see, and change the modulus rather than the method',
              detail:
                '21 = 4·5 + 1 is in the reachable set, so the test passes and says nothing. But '
                + '21 is not a sum of two squares: subtracting the squares 0, 1, 4, 9 and 16 '
                + 'leaves 21, 20, 17, 12 and 5, and none of those is a square. The refutation '
                + 'lives at 9 instead. Squaring the nine classes gives {0, 1, 4, 7}, their '
                + 'pairwise sums reach {0, 1, 2, 4, 5, 7, 8} — seven of the nine — and the two '
                + 'missing are 3 and 6. Since 21 = 9·2 + 3, the modulus 9 refutes what the '
                + 'modulus 4 waved through. The method is identical in both and only the choice '
                + 'of modulus differs, which is the judgement this point exists to name.',
              socratic:
                '21 passes the test at the modulus 4 and is nevertheless not a sum of two '
                + 'squares. Squares modulo 9 are 0, 1, 4 and 7, so which classes can their '
                + 'pairwise sums NOT reach, and is 21 in that set?',
            },
            {
              label: 'Count the two tests as one test at a split modulus, and say what no modulus can do',
              detail:
                '36 = 4 × 9 with gcd(4, 9) = 1, so `chinese-remainder` says a class modulo 36 is '
                + 'exactly a pair of classes modulo 4 and modulo 9 and that the two may be '
                + 'prescribed independently. So x² + y² reaches a class modulo 36 precisely when '
                + 'it reaches both parts, and the counts multiply: 3 × 7 = 21 reachable classes, '
                + 'with 36 − 21 = 15 unreachable. Testing at 4 and at 9 is therefore not two '
                + 'methods but one method at a modulus taken apart. The limit belongs with the '
                + 'figure: those 15 classes are refutations and the other 21 are not '
                + 'endorsements — a right-hand side in a reachable class has survived the test '
                + 'and nothing more has been shown about it.',
              socratic:
                'A class modulo 36 is a pair of classes modulo 4 and modulo 9, and 3 of the '
                + 'first and 7 of the second are reachable. How many of the 36 classes does that '
                + 'make reachable, and does a right-hand side landing in one of them mean the '
                + 'equation HAS a solution?',
            },
          ],
          answer:
            'Squares are 0 or 1 modulo 4, so x² + y² is 0, 1 or 2 there; 2027 = 4·506 + 3 lies '
            + 'in the missing class, so the equation has no integer solutions. 21 = 4·5 + 1 '
            + 'survives that test and is still no sum of two squares, and the modulus 9 is what '
            + 'refutes it: squares are {0, 1, 4, 7} modulo 9, their pairwise sums miss 3 and 6, '
            + 'and 21 = 9·2 + 3. Across the split 36 = 4 × 9 the reachable classes number '
            + '3 × 7 = 21 of 36, leaving 15 refutations — and no modulus ever proves that a '
            + 'solution exists.',
        },
      },
      {
        id: 'the-shape-with-infinitely-many-solutions-is-parametrised-and-the-parity-is-forced',
        conceptId: 'diophantine-equations',
        statement:
          '`pythagoras` supplies the one equation in this concept that is certain to have '
          + 'solutions: a² + b² = c², with 3² + 4² = 5² already in front of the learner. There '
          + 'are infinitely many and they are not found by searching. EVERY PRIMITIVE TRIPLE IS '
          + 'a = m² − n², b = 2mn, c = m² + n² for some m > n > 0 with gcd(m, n) = 1 and m, n of '
          + 'opposite parity — primitive meaning the three share no common factor. That the '
          + 'formula PRODUCES triples is one line of algebra: '
          + '(m² − n²)² + (2mn)² = m⁴ − 2m²n² + n⁴ + 4m²n², the middle terms combine into '
          + '+2m²n², and that is (m² + n²)². That it produces ALL of them is NOT proved here — '
          + 'it needs a factorisation argument over the integers that sits a level above this '
          + 'subject, and saying so is better than implying a derivation the point does not '
          + 'give. WHAT IS PROVED HERE IS THE PARITY, AND THE PREVIOUS POINT PROVES IT. In a '
          + 'primitive triple exactly one leg is even. Both even is impossible outright, since '
          + 'then 4 divides a² + b² = c², so c is even too and 2 is a common factor. Both ODD is '
          + 'the interesting case and the modulus 4 kills it: two odd squares are 1 + 1 = 2 '
          + 'modulo 4, while c² is 0 or 1 — the same two-element list that refuted 2027, used '
          + 'here to constrain a shape instead of to kill an equation. So the obstruction of the '
          + 'previous point is not only a way of saying no; it is also what explains the 2mn in '
          + 'the parametrisation. AND THE PARAMETER CONDITIONS ARE EXACTLY WHAT PRIMITIVITY '
          + 'NEEDS, which is checkable by breaking one: m = 5 with n = 3 are both odd, the '
          + 'formula still returns a genuine triple in 16² + 30² = 34², and its three members '
          + 'share the factor 2 — it is twice the primitive triple (8, 15, 17). So the parity '
          + 'condition does not decide whether the output is a triple. It decides whether the '
          + 'triple is counted once or is a multiple of a smaller one.',
        position: 3,
        workedExample: {
          problem:
            'Produce the triple with parameters m = 5 and n = 2, check it, and check that it is '
            + 'primitive. Then break the parity condition by taking n = 3 and say exactly what '
            + 'goes wrong, which is not that the formula stops working. Finish by proving that '
            + 'no triple at all has two odd legs.',
          subgoals: [
            {
              label: 'Put the parameters through the three formulas',
              detail:
                'With m = 5 and n = 2: a = m² − n² = 25 − 4 = 21, b = 2mn = 2·5·2 = 20, and '
                + 'c = m² + n² = 25 + 4 = 29. Two parameters have produced three sides, which is '
                + 'what makes the family searchable — running m and n over the integers LISTS '
                + 'triples instead of testing candidates. The 21 here is the same 21 the previous '
                + 'point could not write as a sum of two squares, which is a coincidence of the '
                + 'numbers rather than of the mathematics and is worth noticing only so that it '
                + 'is not mistaken for one.',
              socratic:
                'Work out m² − n², 2mn and m² + n² at m = 5 and n = 2. Which of the three '
                + 'numbers is the hypotenuse, and how did you know that before checking '
                + 'anything?',
            },
            {
              label: 'Check the sum of squares, which is the only thing that makes it a triple',
              detail:
                '21² = 441 and 20² = 400, so a² + b² = 841; and 29² = 841. They agree. The '
                + 'identity behind the agreement is worth seeing once rather than trusting: '
                + '(m² − n²)² + (2mn)² expands to m⁴ − 2m²n² + n⁴ + 4m²n², the middle terms '
                + 'combine to +2m²n², and the result is (m² + n²)². So the check cannot fail for '
                + 'any m and n, and this binding is an instance of an identity rather than '
                + 'evidence for a pattern.',
              socratic:
                'Add 21² and 20², then square 29. Do the two numbers agree, and is the agreement '
                + 'a fact about 5 and 2 or a fact about m and n?',
            },
            {
              label: 'Check that the triple is primitive, and name which condition on the parameters did it',
              detail:
                'gcd(21, 20) = 1 already, so the three share nothing and the triple is '
                + 'primitive. The two facts that bought it are about the PARAMETERS and not '
                + 'about the sides: gcd(5, 2) = 1, and 5 is odd while 2 is even. Primitive is '
                + 'the property worth having because a non-primitive triple carries no new '
                + 'information — (42, 40, 58) is a triple too, and it is this one doubled.',
              socratic:
                'What is gcd(21, 20), and which two facts about the parameters 5 and 2, rather '
                + 'than about 21 and 20, are what guarantee it?',
            },
            {
              label: 'Break the parity condition and watch the triple survive while primitivity does not',
              detail:
                'Take m = 5 and n = 3, both odd. The formulas give a = 25 − 9 = 16, '
                + 'b = 2·5·3 = 30 and c = 25 + 9 = 34, and that IS a genuine triple: '
                + '256 + 900 = 1156 = 34². So the formula did not break. What broke is '
                + 'primitivity — gcd(16, 30) = 2 and 34 is even as well, so the triple is '
                + '2·(8, 15, 17), and 8² + 15² = 64 + 225 = 289 = 17² is the primitive one '
                + 'underneath. The condition is about counting each triple once, not about '
                + 'producing triples at all.',
              socratic:
                'Run m = 5 and n = 3 through the formulas and check the sum of squares. Is the '
                + 'output a triple, and if it is, what exactly has the equal parity of 5 and 3 '
                + 'cost you?',
            },
            {
              label: 'Prove both legs cannot be odd, by the modulus the previous point already set up',
              detail:
                'Suppose a and b are both odd. An odd number is 1 or 3 modulo 4 and both square '
                + 'to 1, so a² + b² ≡ 1 + 1 = 2 (mod 4). But c² is a square, and the previous '
                + 'point established that a square is 0 or 1 modulo 4 and never 2. So no triple '
                + 'has two odd legs — primitive or not, which is more than was asked for. Both '
                + 'even is ruled out separately and more cheaply: 2 would then divide a, b and '
                + 'c, which is exactly what primitive forbids. So one leg is even and one is '
                + 'odd, and that is why 2mn is the formula\'s even slot rather than an accident '
                + 'of how it was written down.',
              socratic:
                'If a and b are both odd then a² + b² is 2 modulo 4. The previous point listed '
                + 'every class a square can occupy modulo 4 — is 2 one of them, and what does '
                + 'that rule out for every triple rather than only for this one?',
            },
          ],
          answer:
            'm = 5 and n = 2 give (21, 20, 29), and 441 + 400 = 841 = 29². It is primitive, '
            + 'because gcd(5, 2) = 1 and the parameters have opposite parity; gcd(21, 20) = 1 '
            + 'confirms it. Breaking the parity with n = 3 gives (16, 30, 34), still a triple '
            + 'since 256 + 900 = 1156 = 34², but its gcd is 2 and it is 2·(8, 15, 17). And no '
            + 'triple has two odd legs: two odd squares sum to 2 modulo 4, which the previous '
            + 'point\'s list says no square ever is.',
        },
      },
      {
        id: 'descent-shrinks-a-solution-until-there-is-nowhere-left-to-go',
        conceptId: 'diophantine-equations',
        statement:
          'The `is` of this concept names descent as the classical tool, and descent answers the '
          + 'question the obstruction point cannot: not "is there a modulus that refutes this" '
          + 'but "is the only solution the obvious one". x² + y² = 3z² is the example to carry, '
          + 'because it is the previous point\'s shape with one coefficient changed and the '
          + 'answer is the opposite. SQUARES ARE 0 OR 1 MODULO 3, by squaring the three classes, '
          + 'and the only way to make 0 out of two of them is 0 + 0. So 3 dividing x² + y² '
          + 'forces 3 to divide BOTH x and y — which is a stronger use of a modulus than the '
          + 'second point makes, because there a missing class refutes and here the only '
          + 'available class dictates. Write x = 3u and y = 3v; then 9u² + 9v² = 3z² gives '
          + 'z² = 3(u² + v²), so 3 divides z² — and 3 is prime, so it divides z, because a prime '
          + 'dividing a product divides one of its factors. Put z = 3w and the equation becomes '
          + 'u² + v² = 3w²: THE '
          + 'SAME EQUATION, with every unknown a third of what it was. THAT IS THE '
          + 'CONTRADICTION, AND WHAT IT RESTS ON IS THAT THE POSITIVE INTEGERS HAVE NO INFINITE '
          + 'DESCENT. Take a solution with z > 0 and z as small as possible; the step above '
          + 'produces one with z ÷ 3 > 0, which is smaller. No such least solution can exist, so '
          + 'there is no solution with z ≠ 0 at all, and z = 0 forces x² + y² = 0 and hence '
          + 'x = y = 0. The whole solution set is (0, 0, 0). The least-element principle is '
          + 'CITED rather than proved and is deliberately not a prerequisite of this concept: a '
          + 'learner does not need to have met induction to see that a positive integer cannot '
          + 'be divided by 3 forever, and making it a gate would claim otherwise. WHAT THE '
          + 'CONTRAST IS FOR. a² + b² = c² has infinitely many solutions and a² + b² = 3c² has '
          + 'one, and what decides between them is a count of classes at a single modulus. TWO '
          + 'BOUNDARIES, BOTH NAMED AND NEITHER PROVED HERE. Pell\'s equation x² − 2y² = 1 is a '
          + 'third behaviour: its smallest solution beyond (1, 0) is (3, 2), since 9 − 8 = 1, '
          + 'and (3, 2) generates further ones by composition — (3 + 2√2)² = 17 + 12√2 gives '
          + '(17, 12), and 289 − 288 = 1. That EVERY solution arises that way is a theorem this '
          + 'material states and does not establish. And Fermat\'s Last Theorem, xⁿ + yⁿ = zⁿ '
          + 'with n ≥ 3, is where the tool stops: descent settles n = 4 and the general '
          + 'statement needs machinery nothing in this build touches. Naming it is the honest '
          + 'thing to do with a pattern that claims its title.',
        position: 4,
        workedExample: {
          problem:
            'Show that x² + y² = 3z² has no solution in integers apart from (0, 0, 0). Use the '
            + 'modulus 3 to find what it forces, descend once, and name what the descent '
            + 'contradicts. Then check the first three values of z by hand, so that the argument '
            + 'stands beside a search rather than instead of one.',
          subgoals: [
            {
              label: 'Square the three classes, which is the second point\'s move at a new modulus',
              detail:
                '0² = 0, 1² = 1 and 2² = 4 ≡ 1 modulo 3, so a square is 0 or 1 there — the same '
                + 'two-element shape as modulo 4, at a modulus chosen because 3 is the '
                + 'coefficient standing on the right-hand side. The choice is again the only '
                + 'judgement in the step, and here it is forced rather than inspired: the '
                + 'equation already contains the modulus to try.',
              socratic:
                'Square 0, 1 and 2 modulo 3. What two values do you get, and which number in '
                + 'x² + y² = 3z² is what suggested trying this modulus rather than another?',
            },
            {
              label: 'Read off what the right-hand side forces, and notice that it forces BOTH unknowns',
              detail:
                '3z² is 0 modulo 3 whatever z is, so x² + y² ≡ 0 (mod 3). The available sums are '
                + '0 + 0 = 0, 0 + 1 = 1 and 1 + 1 = 2, and only the first is 0 — so x² ≡ 0 and '
                + 'y² ≡ 0, which means 3 divides x and 3 divides y. This is the step that '
                + 'separates this point from the second one. There a MISSING class said the '
                + 'equation was impossible; here the only AVAILABLE class says what any solution '
                + 'has to look like, and that is what gives descent something to divide.',
              socratic:
                'x² + y² has to be 0 modulo 3, and the sums available are 0, 1 and 2 from the '
                + 'pairs 0+0, 0+1 and 1+1. Which pair is the only one that reaches 0, and what '
                + 'does that force about x and y separately?',
            },
            {
              label: 'Substitute the forced multiples back in and find that z has to go as well',
              detail:
                'Put x = 3u and y = 3v. The left-hand side becomes 9u² + 9v², so '
                + '9(u² + v²) = 3z² and z² = 3(u² + v²). So 3 divides z², and because 3 is prime '
                + 'it divides z — `prime-factorisation` is what licenses that step, a prime '
                + 'dividing a product dividing one of its factors. Write z = 3w. All three '
                + 'unknowns have now been shown to be multiples of 3, and no hypothesis put any '
                + 'of them there.',
              socratic:
                'With x = 3u and y = 3v the equation becomes 9(u² + v²) = 3z². What does that '
                + 'make z², and why does 3 dividing z² mean that 3 divides z?',
            },
            {
              label: 'Divide the whole triple by 3 and name what the smaller solution contradicts',
              detail:
                'Substituting z = 3w gives 9u² + 9v² = 27w², and dividing by 9 leaves '
                + 'u² + v² = 3w² — the equation it started as. So from any solution (x, y, z) '
                + 'with z > 0 there is another, (x ÷ 3, y ÷ 3, z ÷ 3), with a strictly smaller '
                + 'positive z. Now suppose the solution taken at the start had the SMALLEST '
                + 'positive z of any; this step has produced a smaller one, which is impossible. '
                + 'So no solution with z ≠ 0 exists; and z = 0 makes x² + y² = 0, which for '
                + 'integers forces x = y = 0. The solution set is exactly (0, 0, 0).',
              socratic:
                'Dividing 9u² + 9v² = 27w² by 9 returns the original equation in smaller '
                + 'unknowns. If you had started from the solution with the smallest positive z, '
                + 'what has this step just produced, and why can that not happen?',
            },
            {
              label: 'Check the smallest cases by hand, and say where the tool stops',
              detail:
                'z = 1 needs x² + y² = 3, and 3 − 0 = 3 and 3 − 1 = 2 are not squares. z = 2 '
                + 'needs 12, and 12, 11, 8 and 3 are not squares. z = 3 needs 27, and 27, 26, '
                + '23, 18, 11 and 2 are not squares. The search agrees with the argument and is '
                + 'worth nothing like as much: it has settled three values of z where the '
                + 'descent settled all of them, which is the same trade the second point makes '
                + 'between a pair and a modulus. Where the tool stops is Fermat\'s Last Theorem '
                + '— descent settles the exponent 4 and the general case does not yield to it, '
                + 'which is why this concept claims that title while the theorem stays outside '
                + 'the material.',
              socratic:
                'Test z = 1, 2 and 3 by subtracting squares from 3, 12 and 27. Does the search '
                + 'find anything, and how many values of z has it settled against the number the '
                + 'descent settled?',
            },
          ],
          answer:
            'Squares are 0 or 1 modulo 3 and 3z² ≡ 0, so x² + y² ≡ 0 forces the pair 0 + 0, '
            + 'which is 3 dividing x and 3 dividing y. Then x = 3u and y = 3v give '
            + 'z² = 3(u² + v²), so 3 divides z; writing z = 3w and dividing out leaves '
            + 'u² + v² = 3w². A solution with the smallest positive z therefore produces a '
            + 'smaller one, which is impossible, so (0, 0, 0) is the only solution. By hand: 3, '
            + '12 and 27 are not sums of two squares, which checks z = 1, 2 and 3.',
        },
      },
    ],
  },
  {
    id: 'primitive-roots',
    name: 'Primitive roots and discrete logarithms',
    subjectId: subject.id,
    scope: {
      id: 'primitive-roots',
      label: 'Primitive roots and discrete logarithms',
      hint: 'primitive root multiplicative order discrete logarithm cyclic',
      /*
       * Carried verbatim from the map node, as every promotion here has done:
       * widening a pattern in the change that adds material moves two figures in
       * one edit and hides which edit moved which.
       *
       * BOTH BRANCHES ARE LIVE, on "Primitive root modulo n" and "Discrete
       * logarithm". The second is claimed by `logarithm-definition` too, whose
       * pattern takes any `logarithm\w*`; that overlap predates this promotion
       * and is honest, since the article is about both.
       *
       * THE MISS IS "Multiplicative order", which is the first point's subject
       * and is claimed by nothing. The over-reach is "Primitive root of unity",
       * the complex-number namesake.
       */
      match: /\b(primitive root|discrete logarithm)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'produce-the-order-of-a-class-and-reduce-an-exponent-by-it',
        statement:
          'Produce the least exponent that sends a class to 1, and use it: count the exponents in '
          + 'a range that work, and reduce a large exponent by the order rather than by φ(n).',
        taskKinds: ['evaluate'],
      },
      {
        id: 'test-a-class-for-being-a-primitive-root-from-the-primes-of-phi',
        statement:
          'Decide whether a class generates every reversible class by producing one power for each '
          + 'prime dividing φ(n), and count the classes that a class failing the test never '
          + 'reaches.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-the-other-generators-from-one-and-say-how-many-there-are',
        statement:
          'From one primitive root g, produce another as a power of it, produce the order of a '
          + 'power that is not one, and count the primitive roots as φ(φ(n)).',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-the-smaller-exponent-that-rules-a-modulus-out',
        statement:
          'For a modulus with no primitive root, produce the exponent below φ(n) that already '
          + 'sends every reversible class to 1.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-and-combine-discrete-logarithms-modulo-phi',
        statement:
          'Produce the power a proposed discrete logarithm gives, combine two logarithms by adding '
          + 'them modulo φ(n), and count the multiplications the forward direction costs.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'the-exponents-that-give-1-are-the-multiples-of-the-least-one',
        conceptId: 'primitive-roots',
        statement:
          'Euler\'s theorem hands every class a with gcd(a, n) = 1 an exponent that sends it to 1, '
          + 'namely φ(n), and `fermat-euler` was careful to say that it need not be the least. Call '
          + 'the least positive one the ORDER of a modulo n, and write it d. Knowing d settles every '
          + 'other exponent at once: a^e ≡ 1 (mod n) EXACTLY WHEN d DIVIDES e. One direction is '
          + 'a^(dq) = (a^d)^q ≡ 1. For the other, divide: e = dq + r with 0 ≤ r < d, and then '
          + 'a^e = (a^d)^q · a^r ≡ a^r. If a^e ≡ 1 then a^r ≡ 1, and r is smaller than the least '
          + 'positive exponent that works, so r can only be 0. Two things follow. Since φ(n) is an '
          + 'exponent that works, THE ORDER DIVIDES φ(n) — which is why only the divisors of φ(n) '
          + 'ever need trying. And exponents of a may be reduced modulo d, which is at least as good '
          + 'as reducing them modulo φ(n) and often much better.',
        position: 1,
        workedExample: {
          problem:
            'Find the order of 5 modulo 13 without writing out twelve powers, and use it to compute '
            + '5¹⁰³ modulo 13.',
          subgoals: [
            {
              label: 'List the only exponents that could be the order',
              detail:
                '13 is prime, so φ(13) = 12 and 5¹² ≡ 1. The order divides 12, so it is one of 1, 2, '
                + '3, 4, 6 and 12. Six candidates instead of twelve, and nothing about 5 has been '
                + 'used yet beyond 13 not dividing it.',
              socratic:
                'You know one exponent that certainly sends 5 to 1 modulo 13. What is it, and what '
                + 'does it tell you about where the least such exponent can be found?',
            },
            {
              label: 'Try the candidates in increasing order, reducing as you go',
              detail:
                '5¹ = 5. 5² = 25 = 13 + 12, so 5² ≡ 12. 5³ ≡ 12·5 = 60 = 13·4 + 8, so 5³ ≡ 8. '
                + '5⁴ ≡ 12² = 144 = 13·11 + 1, so 5⁴ ≡ 1. The first candidate that works is 4, so the '
                + 'order of 5 is 4. Taking them in increasing order is what makes it the least rather '
                + 'than merely one that works.',
              socratic:
                'Work through your candidates from the smallest, reducing modulo 13 each time. Where '
                + 'do you first meet 1, and why does the order you tried them in matter?',
            },
            {
              label: 'Explain why no exponent outside the multiples of 4 can work',
              detail:
                'Any exponent e is 4q + r with r one of 0, 1, 2, 3, and 5^e ≡ (5⁴)^q · 5^r ≡ 5^r. '
                + 'The four possible values are 1, 5, 12 and 8, and only r = 0 gives 1. So the '
                + 'exponents that work are 4, 8, 12, 16, … and no others, and 12 being on that list is '
                + 'Euler\'s theorem turning up as one multiple among many.',
              socratic:
                'Write an arbitrary exponent as 4q + r. What does 5 to that exponent collapse to, and '
                + 'which values of r leave you with 1?',
            },
            {
              label: 'Reduce the large exponent by the order',
              detail:
                '103 = 4·25 + 3, so 5¹⁰³ ≡ 5³ ≡ 8 (mod 13). Reducing by φ(13) = 12 instead gives '
                + '103 = 12·8 + 7 and leaves 5⁷ to evaluate, which is 5⁴ · 5³ ≡ 8 as well. Both are '
                + 'right, because 12 is a multiple of 4; the order simply leaves less to do.',
              socratic:
                'You now have two numbers you could divide 103 by. Try both: do they agree about the '
                + 'final class, and which one leaves you the smaller power?',
            },
          ],
          answer:
            'The order divides φ(13) = 12, and 5, 5², 5³, 5⁴ reduce to 5, 12, 8, 1, so it is 4. Then '
            + '103 = 4·25 + 3 gives 5¹⁰³ ≡ 5³ ≡ 8 (mod 13).',
        },
      },
      {
        id: 'a-primitive-root-has-order-phi-so-its-powers-are-every-reversible-class',
        conceptId: 'primitive-roots',
        statement:
          'If a has order d then a⁰, a¹, …, a^(d−1) are d DIFFERENT classes. Were two of them equal, '
          + 'say a^i ≡ a^j with i < j, then cancelling a^i — allowed, because a is coprime to n — '
          + 'would leave a^(j−i) ≡ 1 with j − i smaller than the order. So the powers of a reach '
          + 'exactly d of the φ(n) reversible classes and then repeat. When d = φ(n) they reach ALL '
          + 'of them, and a is called a PRIMITIVE ROOT modulo n: one class whose powers are every '
          + 'class with a reverse. Testing for one does not need the whole list. The order divides '
          + 'φ(n), and a divisor of φ(n) smaller than φ(n) divides φ(n) ÷ q for some prime q dividing '
          + 'φ(n). So compute a^(φ(n)/q) once for each such prime: if none of them is 1, no smaller '
          + 'order is possible and a is a primitive root; if any of them is 1, it is not.',
        position: 2,
        workedExample: {
          problem:
            'Decide whether 2 and 3 are primitive roots modulo 13, and for the one that is not, say '
            + 'how many reversible classes its powers miss.',
          subgoals: [
            {
              label: 'Find which exponents the test needs',
              detail:
                'φ(13) = 12 = 2²·3, and its primes are 2 and 3. So the exponents to check are '
                + '12 ÷ 2 = 6 and 12 ÷ 3 = 4. Every proper divisor of 12 — 1, 2, 3, 4 and 6 — divides '
                + 'one of those two, so an order below 12 would have to show up as a 1 at exponent 6 '
                + 'or at exponent 4.',
              socratic:
                'The order of a class modulo 13 divides 12. If it were smaller than 12, which two '
                + 'exponents between them would be certain to reveal it?',
            },
            {
              label: 'Run the test on 2',
              detail:
                '2⁴ = 16 ≡ 3, and 2⁶ = 64 = 13·4 + 12 ≡ 12. Neither is 1, so the order of 2 is not a '
                + 'proper divisor of 12. It is 12, and 2 is a primitive root modulo 13.',
              socratic:
                'Reduce 2⁴ and 2⁶ modulo 13. What would a 1 in either place have told you, and what '
                + 'does its absence from both tell you?',
            },
            {
              label: 'Check the conclusion against the full list of powers',
              detail:
                'The powers 2¹ to 2¹² reduce to 2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7, 1. That is each of '
                + 'the classes 1 to 12 exactly once. The list is confirmation here and not the method: '
                + 'two powers had already decided it.',
              socratic:
                'Double and reduce, starting from 2, until you reach 1. How many different classes '
                + 'have you written, and is any class from 1 to 12 absent?',
            },
            {
              label: 'Run the same test on 3 and measure what it misses',
              detail:
                '3⁴ = 81 = 13·6 + 3 ≡ 3 passes, but 3⁶ = 729 = 13·56 + 1 ≡ 1 fails, so 3 is not a '
                + 'primitive root. Its order divides 6, and 3³ = 27 ≡ 1 with 3¹ = 3 and 3² = 9 not 1, '
                + 'so the order is 3. The powers of 3 are 3, 9 and 1, over and over, which leaves '
                + '12 − 3 = 9 reversible classes they never touch.',
              socratic:
                'Put 3 through the same two exponents. Which of them settles the matter, and once you '
                + 'know the order of 3, how many of the twelve classes can its powers visit?',
            },
          ],
          answer:
            '2 is a primitive root modulo 13: 2⁴ ≡ 3 and 2⁶ ≡ 12, neither of them 1. 3 is not: '
            + '3⁶ ≡ 1, and in fact 3³ ≡ 1, so its order is 3 and its powers miss 9 of the 12 classes.',
        },
      },
      {
        id: 'one-primitive-root-gives-the-rest-and-there-are-phi-of-phi',
        conceptId: 'primitive-roots',
        statement:
          'Suppose g is a primitive root modulo n, and write f = φ(n) for its order. Every reversible '
          + 'class is g^k for some k, so asking which classes are primitive roots is asking which '
          + 'exponents k give one. By the first point (g^k)^t ≡ 1 exactly when f divides kt, and that '
          + 'happens exactly when f ÷ gcd(k, f) divides t. So THE ORDER OF g^k IS f ÷ gcd(k, f). It '
          + 'is the full f exactly when k is coprime to f, and the exponents from 1 to f that are '
          + 'coprime to f number φ(f). So a modulus with one primitive root has φ(φ(n)) of them: φ '
          + 'applied twice, once to count the classes and once to count the exponents. What this does '
          + 'not do is produce the first one. No formula for that is known; you try 2, then 3, and '
          + 'keep going until one passes the test. That there is always one to find when the modulus '
          + 'is PRIME is a theorem, and it is used here without being proved.',
        position: 3,
        workedExample: {
          problem:
            'Given that 2 is a primitive root modulo 13, find all the others, and say what order the '
            + 'class 2⁸ has.',
          subgoals: [
            {
              label: 'Turn a question about classes into one about exponents',
              detail:
                'Every class from 1 to 12 is 2^k for one k from 1 to 12, because the powers of 2 '
                + 'reach all twelve. So instead of testing twelve classes one at a time, ask which '
                + 'twelve exponents give a power of order 12.',
              socratic:
                'Each reversible class modulo 13 is a power of 2. How does that let you replace '
                + 'twelve separate tests with one question about the numbers 1 to 12?',
            },
            {
              label: 'Find the order of a power from a gcd',
              detail:
                '(2⁸)^t = 2^(8t) is 1 exactly when 12 divides 8t. Since gcd(8, 12) = 4, divide both by '
                + '4: that is 3 dividing 2t, and 3 is coprime to 2, so it is 3 dividing t. The least '
                + 'such t is 3 = 12 ÷ 4. Checking directly, 2⁸ = 256 = 13·19 + 9 ≡ 9, and '
                + '9² = 81 ≡ 3, 9³ ≡ 3·9 = 27 ≡ 1.',
              socratic:
                'For which t is 8t a multiple of 12, and what does the common factor of 8 and 12 have '
                + 'to do with the smallest such t?',
            },
            {
              label: 'Pick out the exponents that lose nothing',
              detail:
                'The order 12 ÷ gcd(k, 12) is 12 only when gcd(k, 12) = 1, and the exponents from 1 '
                + 'to 12 coprime to 12 are 1, 5, 7 and 11. There are φ(12) = 4 of them.',
              socratic:
                'What must be true of k for the order of 2^k to stay at the full 12, and which k from '
                + '1 to 12 qualify?',
            },
            {
              label: 'Evaluate those powers to name the classes',
              detail:
                '2¹ = 2, 2⁵ = 32 = 13·2 + 6 ≡ 6, 2⁷ = 128 = 13·9 + 11 ≡ 11 and '
                + '2¹¹ = 2048 = 13·157 + 7 ≡ 7. So the primitive roots modulo 13 are 2, 6, 7 and 11. '
                + 'The exponents were 1, 5, 7 and 11, and the two lists are different things that '
                + 'happen to share members: an exponent lives modulo 12 and a class modulo 13.',
              socratic:
                'Raise 2 to each exponent you kept and reduce modulo 13. You now have a list of '
                + 'exponents and a list of classes — which of the two answers the question that was '
                + 'asked?',
            },
          ],
          answer:
            'The order of 2^k is 12 ÷ gcd(k, 12), so 2⁸ has order 3 and the primitive roots are 2^k '
            + 'for k = 1, 5, 7, 11, which are the classes 2, 6, 11 and 7 — four of them, φ(φ(13)).',
        },
      },
      {
        id: 'a-modulus-whose-parts-share-an-exponent-has-no-primitive-root',
        conceptId: 'primitive-roots',
        statement:
          'Some moduli have no primitive root at all, and splitting the modulus shows why. Let '
          + 'n = rs with r and s coprime and both greater than 2. Then φ(r) and φ(s) are both EVEN, '
          + 'because above 2 the reversible classes pair off as c and −c, which are never the same '
          + 'class. Take the exponent m = φ(r)φ(s) ÷ 2. It is φ(r) times the whole number φ(s) ÷ 2, '
          + 'so a^m ≡ 1 (mod r); it is φ(s) times the whole number φ(r) ÷ 2, so a^m ≡ 1 (mod s). A '
          + 'class that is 1 at both coprime parts is 1 modulo n, by `chinese-remainder`. So every '
          + 'reversible class reaches 1 by HALF of φ(n), no class has order φ(n), and there is no '
          + 'primitive root. That is an obstruction and not the only one: 8 has no such split, and '
          + '3², 5² and 7² are all 1 modulo 8 while φ(8) = 4. The complete answer is that n > 1 has a '
          + 'primitive root exactly when it is 2, 4, p^k or 2p^k with p an odd prime. That is stated '
          + 'here and not proved; the argument above is the half of it that says why most composite '
          + 'moduli fail.',
        position: 4,
        workedExample: {
          problem:
            'Show that 15 has no primitive root without computing the order of each of its reversible '
            + 'classes, then show the same for 8, where that argument does not apply.',
          subgoals: [
            {
              label: 'Count the reversible classes, which is the order a generator would need',
              detail:
                '15 = 3 × 5 with coprime parts, so φ(15) = φ(3)·φ(5) = 2 × 4 = 8. A primitive root '
                + 'modulo 15 would be a class whose first power equal to 1 is the eighth.',
              socratic:
                'How many classes modulo 15 have a reverse, and so what order would a single class '
                + 'need in order to reach them all?',
            },
            {
              label: 'Find one exponent that suits both parts',
              detail:
                'Modulo 3 any exponent that is a multiple of 2 sends a reversible class to 1, and '
                + 'modulo 5 any multiple of 4 does. The exponent 4 is a multiple of both. It is '
                + '2 × 4 ÷ 2, and the halving is possible because the two exponents share the factor '
                + '2: they do not need to be multiplied together to be satisfied together.',
              socratic:
                'Modulo 3 the exponent 2 always works and modulo 5 the exponent 4 always works. What '
                + 'is the smallest exponent you can be sure works at both, and is it their product?',
            },
            {
              label: 'Recombine the parts to get a statement about 15',
              detail:
                'If gcd(a, 15) = 1 then a⁴ ≡ 1 (mod 3) and a⁴ ≡ 1 (mod 5). The class 1 modulo 15 '
                + 'presents that same pair of residues, and `chinese-remainder` says only one class '
                + 'does, so a⁴ ≡ 1 (mod 15). For instance 7⁴ = 2401 = 15·160 + 1. Every order modulo '
                + '15 therefore divides 4, none is 8, and there is no primitive root.',
              socratic:
                'a⁴ leaves 1 on division by 3 and by 5. How many classes modulo 15 do that, and what '
                + 'does it force the order of a to divide?',
            },
            {
              label: 'Handle 8, which has no coprime split to use',
              detail:
                '8 = 2³ has no split into two coprime parts bigger than 1, so the argument has nothing to work on. But its '
                + 'reversible classes are only 1, 3, 5 and 7, and 3² = 9, 5² = 25 and 7² = 49 are each '
                + 'one more than a multiple of 8. So no order exceeds 2 while φ(8) = 4, and 8 has no '
                + 'primitive root either. By contrast 9 = 3² does have one: 2 has order 6 = φ(9), '
                + 'since 2² = 4 and 2³ = 8 are not 1.',
              socratic:
                'Why does the argument for 15 have nothing to say about 8? Square each reversible '
                + 'class modulo 8 instead: what is the largest order you find, and what order was '
                + 'needed?',
            },
          ],
          answer:
            'Modulo 15 every reversible class satisfies a⁴ ≡ 1, since 4 is a multiple of both φ(3) = 2 '
            + 'and φ(5) = 4, while a primitive root would need order φ(15) = 8. Modulo 8 every '
            + 'reversible class squares to 1 while φ(8) = 4. Neither modulus has a primitive root.',
        },
      },
      {
        id: 'a-discrete-logarithm-is-an-exponent-modulo-phi-with-no-order-to-climb',
        conceptId: 'primitive-roots',
        statement:
          'Fix a primitive root g modulo n. Every reversible class h is g^x for some x, and that x is '
          + 'the DISCRETE LOGARITHM of h to the base g — `logarithm-definition`\'s question, "which '
          + 'exponent gives this?", asked about classes. Because g^x repeats every φ(n) steps and not '
          + 'before, x is one class modulo φ(n) and not one integer. The law for products carries '
          + 'over with that change: g^x · g^y = g^(x+y), so the logarithm of a product is the sum of '
          + 'the logarithms, reduced MODULO φ(n). What does not carry over is the way of finding one. '
          + 'For ordinary powers, bigger exponents give bigger results, so an overshoot tells you to '
          + 'go back. The powers of 2 modulo 13 run 2, 4, 8, 3, 6, 12, 11, …, up and down, so being '
          + 'close to the target says nothing about the exponent. Going forwards, repeated squaring '
          + 'reaches g^x in at most about twice as many multiplications as x has binary digits. Going '
          + 'back, the obvious method is to try exponents in turn. There are better methods than '
          + 'that, but none is known that is fast for every large modulus on an ordinary computer, '
          + 'and nobody has proved that none exists. `cryptographic-number-theory` is built on that '
          + 'gap.',
        position: 5,
        workedExample: {
          problem:
            'Working modulo 13 with the primitive root 2, find the discrete logarithm of 11, use '
            + 'logarithms to multiply 5 by 10, and compare the cost of computing 2¹⁰⁰ with the cost of '
            + 'undoing such a power.',
          subgoals: [
            {
              label: 'Say what is being asked for in exponent form',
              detail:
                'The discrete logarithm of 11 to the base 2 is the x with 2^x ≡ 11 (mod 13). There is '
                + 'exactly one from 0 to 11, because 2 is a primitive root and its powers visit each '
                + 'of the twelve classes once per round.',
              socratic:
                'Rewrite "the discrete logarithm of 11 to the base 2, modulo 13" as a statement about '
                + 'a power of 2. What guarantees that such an exponent exists at all?',
            },
            {
              label: 'Search for it, and notice that nothing guides the search',
              detail:
                'The powers run 2, 4, 8, 3, 6, 12, 11, so x = 7: 2⁷ = 128 = 13·9 + 11. On the way '
                + 'they passed 12, one away from the target, at exponent 6, and 8, three away, at '
                + 'exponent 3. Ordinary powers of 2 only ever grow, so a miss says which way to move. '
                + 'These wrap round, so a miss says nothing.',
              socratic:
                'Double and reduce from 2 until you reach 11, keeping count. When you hunted for '
                + 'log₂(32), an answer that was too small told you something — does a wrong value tell '
                + 'you anything here?',
            },
            {
              label: 'Multiply two classes by adding their logarithms',
              detail:
                '2⁹ = 512 = 13·39 + 5 and 2¹⁰ = 1024 = 13·78 + 10, so the logarithms of 5 and 10 are 9 '
                + 'and 10. Their sum is 19, and 19 = 12 + 7, so 5 · 10 has logarithm 7 and is the class '
                + '11. Directly, 50 = 13·3 + 11. The sum was reduced by 12 and the product by 13: '
                + 'reducing the sum by 13 would give 6, and 2⁶ ≡ 12 is the wrong class.',
              socratic:
                'The logarithms 9 and 10 add to 19, which is off the end of the list. Which number do '
                + 'you reduce it by, 12 or 13, and how could you check your choice against 5 · 10?',
            },
            {
              label: 'Count the forward direction',
              detail:
                '100 = 64 + 32 + 4. Squaring six times from 2 gives 2², 2⁴, 2⁸, 2¹⁶, 2³² and 2⁶⁴, and '
                + 'two more multiplications combine 2⁶⁴, 2³² and 2⁴ into 2¹⁰⁰. That is 8 '
                + 'multiplications in place of 99, each reduced modulo 13 so the numbers never grow. '
                + 'Doubling the length of the exponent only about doubles this cost.',
              socratic:
                'If you may square whatever you already have, how few multiplications get you to 2⁶⁴? '
                + 'And which of the powers you passed on the way multiply together to make 2¹⁰⁰?',
            },
            {
              label: 'Set that against the backward direction',
              detail:
                'Undoing the power by trying exponents takes up to φ(n) − 1 steps. At 13 that is '
                + 'eleven, and nobody would notice. With a modulus 600 digits long the forward count '
                + 'is a few thousand multiplications and the search is hopeless. Cleverer methods '
                + 'shorten the search without closing the gap, and that they cannot close it is a '
                + 'long-standing belief and not a theorem.',
              socratic:
                'Imagine the modulus has 600 digits. How does the number of squarings grow with the '
                + 'number of digits, and how does the number of exponents to try grow?',
            },
          ],
          answer:
            '2⁷ = 128 ≡ 11, so the discrete logarithm of 11 is 7 (modulo 12). The logarithms 9 and 10 '
            + 'of 5 and 10 add to 19 ≡ 7 (mod 12), so 5 · 10 ≡ 11 (mod 13). Computing 2¹⁰⁰ takes 8 '
            + 'multiplications; recovering an exponent has no comparable shortcut known.',
        },
      },
    ],
  },
  {
    id: 'cryptographic-number-theory',
    name: 'Number theory in cryptography',
    subjectId: subject.id,
    scope: {
      id: 'cryptographic-number-theory',
      label: 'Number theory in cryptography',
      hint: 'rsa diffie hellman public key factoring hardness',
      /*
       * Carried from the map node, as every promotion here has done.
       *
       * It ends in `(?!\w)` and not `\b` since 2026-12-29: a `\b` after a bracket needs
       * a letter next, so "RSA (cryptosystem)" could never match.
       */
      match: /\b(rsa \(cryptosystem\)|public-key|diffie(–|-)hellman)(?!\w)/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'produce-a-public-value-and-the-secret-two-sides-share',
        statement:
          'Produce the public value a private exponent gives, and the shared secret from the other '
          + 'side\'s public value and your own exponent.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-the-undoing-exponent-and-encrypt-with-the-public-one',
        statement:
          'Produce the private exponent as the reverse of the public one modulo φ(n), and encrypt a '
          + 'message with the public one.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'recover-a-message-that-shares-a-factor-with-the-modulus',
        statement:
          'Recover, one prime at a time, a message that shares a factor with the modulus, and count '
          + 'the messages a repeated prime would destroy.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-the-two-primes-from-the-modulus-and-its-totient',
        statement:
          'Produce the sum of the two primes, and the square of their difference, from n and φ(n).',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-what-a-signature-check-and-an-interceptor-each-compute',
        statement:
          'Produce the value that checking a signature gives, and the secret that somebody sitting '
          + 'between the two sides ends up sharing with one of them.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'two-people-reach-one-secret-because-exponents-multiply-in-either-order',
        conceptId: 'cryptographic-number-theory',
        statement:
          'Two people who have only ever spoken in public can end up holding a number that nobody '
          + 'listening was told. Agree openly on a prime p and a primitive root g. One picks a '
          + 'private exponent a and announces A ≡ g^a; the other picks b and announces B ≡ g^b. The '
          + 'first then computes B^a and the second computes A^b, and THESE ARE THE SAME CLASS, '
          + 'because (g^b)^a = g^(ab) = (g^a)^b. This is DIFFIE–HELLMAN KEY EXCHANGE. A listener '
          + 'has p, g, A and B. Multiplying A by B does not help: it gives g^(a+b), and the exponent '
          + 'wanted is ab. The obvious way in is to find a from A, which is the discrete logarithm '
          + '`primitive-roots` ended on. So each side does a few squarings and the listener faces a '
          + 'search. That no quicker way in exists is believed and not proved.',
        position: 1,
        workedExample: {
          problem:
            'Two people agree in public on p = 23 and g = 5, a primitive root modulo 23. One picks '
            + '6 in private and the other picks 15. Find what each announces, the secret they share, '
            + 'and what a listener could make of the announcements.',
          subgoals: [
            {
              label: 'Compute the two announcements',
              detail:
                '5² = 25 ≡ 2, so 5⁴ ≡ 4 and 5⁸ ≡ 16. Then 5⁶ = 5⁴·5² ≡ 4·2 = 8. And 15 = 8 + 4 + 2 '
                + '+ 1, so 5¹⁵ ≡ 16·4·2·5 = 640 = 23·27 + 19, which is 19. The first announces 8 and '
                + 'the second announces 19.',
              socratic:
                'Square and reduce from 5 to get 5², 5⁴ and 5⁸ modulo 23. Which of them multiply '
                + 'together to make 5⁶, and which make 5¹⁵?',
            },
            {
              label: 'Let each side finish with its own exponent',
              detail:
                'The first raises the 19 it heard to its own 6. 19 ≡ −4, and (−4)⁶ = 4096 = 23·178 + '
                + '2, so it holds 2. The second raises the 8 it heard to its own 15. 8² ≡ 18, 8⁴ ≡ 2 '
                + 'and 8⁸ ≡ 4, so 8¹⁵ ≡ 4·2·18·8 = 1152 = 23·50 + 2, and it holds 2 as well.',
              socratic:
                'Each person knows one private exponent and has heard one number. What single '
                + 'calculation can each of them do with those, and do the results agree?',
            },
            {
              label: 'Say why they had to agree',
              detail:
                'The first computed (5¹⁵)⁶ and the second (5⁶)¹⁵. Both are 5⁹⁰. Multiplying exponents '
                + 'does not care about the order, so this was never a coincidence of 23. As a check, '
                + 'exponents reduce modulo 22 here, 90 = 22·4 + 2, and 5² ≡ 2.',
              socratic:
                'Write both results as a power of 5 without reducing anything. What exponent does '
                + 'each one have, and what rule about powers makes them match?',
            },
            {
              label: 'Try the listener\'s shortest idea',
              detail:
                'The listener has 8 and 19. Their product is 152 = 23·6 + 14, the class 14, and that '
                + 'is 5⁶⁺¹⁵ = 5²¹, not 5⁹⁰. To get 2 the listener needs 6 or 15, and the plain way '
                + 'to those is to run through the powers of 5 until 8 appears. At 23 that takes '
                + 'seconds. At a prime 600 digits long it is hopeless by any method known for an '
                + 'ordinary computer.',
              socratic:
                'You heard 8 and 19 but neither private exponent. If you multiply what you heard, '
                + 'which power of 5 do you get, and is it the one they share?',
            },
          ],
          answer:
            'They announce 5⁶ ≡ 8 and 5¹⁵ ≡ 19, and both reach 5⁹⁰ ≡ 2 modulo 23. The product of the '
            + 'announcements is 5²¹ ≡ 14, which is not the secret.',
        },
      },
      {
        id: 'rsa-undoes-a-public-power-with-the-reverse-exponent-modulo-phi',
        conceptId: 'cryptographic-number-theory',
        statement:
          'Take two different primes p and q and publish n = pq together with an exponent e coprime '
          + 'to φ(n) = (p − 1)(q − 1). Anybody can turn a message m, a number below n, into '
          + 'c ≡ m^e (mod n). To turn it back, keep a private d with ed ≡ 1 (mod φ(n)), which exists '
          + 'because e is coprime to φ(n) and is found by Bézout as in `linear-congruences`. Write '
          + 'ed = 1 + kφ(n). Then for m coprime to n, c^d ≡ m^(ed) = m · (m^φ(n))^k ≡ m · 1^k = m, by '
          + 'Euler\'s theorem and nothing else. This is RSA. TWO MODULI ARE IN USE AND THEY ARE NOT '
          + 'INTERCHANGEABLE: messages live modulo n, and e and d are reverses modulo φ(n). What is '
          + 'published is n and e. What is kept is d, along with p, q and φ(n), any of which would '
          + 'give d away.',
        position: 2,
        workedExample: {
          problem:
            'Build an RSA pair from the primes 5 and 11 with public exponent 3, encrypt the message '
            + '8, and decrypt the result.',
          subgoals: [
            {
              label: 'Count the reversible classes and check the exponent is allowed',
              detail:
                'n = 5 × 11 = 55 and φ(55) = 4 × 10 = 40. gcd(3, 40) = 1, so 3 has a reverse modulo '
                + '40. The exponent 5 would not do: 5 divides 40, so no d makes 5d one more than a '
                + 'multiple of 40.',
              socratic:
                'What is φ(55), and what has to be true of the public exponent for some other '
                + 'exponent to undo it?',
            },
            {
              label: 'Find the private exponent',
              detail:
                'We need 3d = 1 + 40k for a whole k. k = 1 gives 41, which 3 does not divide; k = 2 '
                + 'gives 81 = 3·27. So d = 27. Reversing 3 modulo 55 instead gives 37, since 3·37 = '
                + '111 = 2·55 + 1, and 37 is the wrong exponent.',
              socratic:
                'You want 3d to be one more than a multiple of something. Is that something 55 or '
                + '40, and which part of Euler\'s theorem tells you?',
            },
            {
              label: 'Encrypt with the public exponent',
              detail:
                '8³ = 512 = 55·9 + 17, so the ciphertext is 17. This used 55 and 3 only, which is '
                + 'why anybody can do it.',
              socratic:
                'Raise 8 to the public exponent and reduce. Which numbers did you need, and are any '
                + 'of them private?',
            },
            {
              label: 'Decrypt by repeated squaring',
              detail:
                '17² = 289 ≡ 14, 17⁴ ≡ 14² = 196 ≡ 31, 17⁸ ≡ 31² = 961 ≡ 26 and 17¹⁶ ≡ 26² = 676 ≡ '
                + '16. Since 27 = 16 + 8 + 2 + 1, multiply 16·26 = 416 ≡ 31, then 31·14 = 434 ≡ 49, '
                + 'then 49·17 = 833 = 55·15 + 8. The message 8 is back.',
              socratic:
                'Split 27 into powers of two. Which squarings of 17 do you need, and what do they '
                + 'multiply to modulo 55?',
            },
            {
              label: 'See the same thing without the arithmetic',
              detail:
                'Encrypting and decrypting raised 8 to the power 3·27 = 81 = 2·40 + 1 altogether. 8 '
                + 'is coprime to 55, so 8⁴⁰ ≡ 1 and 8⁸¹ = (8⁴⁰)²·8 ≡ 8. The two exponents were chosen '
                + 'so that all but one of the 81 factors would vanish.',
              socratic:
                'Altogether 8 has been raised to the power 81. How many full rounds of 40 are in '
                + 'that, and what is left over?',
            },
          ],
          answer:
            'φ(55) = 40 and 3·27 = 81 ≡ 1 (mod 40), so d = 27. The message 8 encrypts to 8³ ≡ 17, and '
            + '17²⁷ ≡ 8⁸¹ ≡ 8 (mod 55).',
        },
      },
      {
        id: 'two-different-primes-make-it-work-for-every-message-and-a-square-does-not',
        conceptId: 'cryptographic-number-theory',
        statement:
          'Euler\'s theorem asked for m coprime to n, and a sender does not check that. IT WORKS '
          + 'ANYWAY, for a reason that is about n and not about m. Look at one prime at a time. If p '
          + 'does not divide m, then m^(p−1) ≡ 1 (mod p); φ(n) is a multiple of p − 1, so m^(ed) = '
          + 'm · m^(kφ(n)) ≡ m (mod p). If p does divide m, both sides are 0 modulo p. So m^(ed) ≡ m '
          + 'modulo p in every case, and in the same way modulo q, and by `chinese-remainder` the '
          + 'two together give m^(ed) ≡ m (mod n) for EVERY m. The step that needs p and q to be '
          + 'different is the last one. With n = p² there is only one prime to look at, being right '
          + 'modulo p does not make you right modulo p², and messages are lost: every multiple of p '
          + 'becomes 0 as soon as it is squared.',
        position: 3,
        workedExample: {
          problem:
            'With n = 55, e = 3 and d = 27, send the message 15, which shares the factor 5 with 55, '
            + 'and check that it comes back. Then see what goes wrong with n = 9.',
          subgoals: [
            {
              label: 'Notice which theorem no longer applies',
              detail:
                'gcd(15, 55) = 5, so 15 is not a reversible class modulo 55 and no power of it is '
                + 'ever 1. The argument with 8⁴⁰ ≡ 1 has nothing to stand on here. The conclusion '
                + 'might still hold, but it needs another reason.',
              socratic:
                'Why can no power of 15 be 1 modulo 55, and which step of the last point does that '
                + 'take away?',
            },
            {
              label: 'Encrypt as usual',
              detail:
                '15³ = 3375 = 55·61 + 20, so the ciphertext is 20. Nothing about the sending has '
                + 'changed, and the sender need not know that anything is unusual.',
              socratic: 'What does 15³ leave on division by 55?',
            },
            {
              label: 'Decrypt at each prime separately',
              detail:
                'Modulo 5, 20 ≡ 0, so 20²⁷ ≡ 0. Modulo 11, 20 ≡ 9, and exponents reduce modulo 10, '
                + 'so 9²⁷ ≡ 9⁷. 9² = 81 ≡ 4, 9⁴ ≡ 16 ≡ 5, and 9⁷ ≡ 5·4·9 = 180 = 11·16 + 4. So the '
                + 'result is 0 modulo 5 and 4 modulo 11.',
              socratic:
                'What is 20 modulo 5 and what is it modulo 11? And what does each become when '
                + 'raised to the power 27, if you reduce the exponent where you are allowed to?',
            },
            {
              label: 'Put the two parts back together',
              detail:
                'The multiples of 5 below 55 leave 0, 5, 10, 4, 9, 3, 8, 2, 7, 1, 6 on division by '
                + '11, in order. Only one of them leaves 4, and it is 15. So the message is back, '
                + 'without its ever having been coprime to 55.',
              socratic:
                'Which classes modulo 55 are 0 modulo 5 and 4 modulo 11, and how do you know there '
                + 'is only one?',
            },
            {
              label: 'Try a modulus that is the square of a prime',
              detail:
                'Take n = 9, with φ(9) = 6, e = 5 and d = 5, since 25 = 4·6 + 1. The message 3 becomes '
                + '3⁵ = 243 = 9·27, which is 0, and so do 6 and 0 itself. Three messages share one '
                + 'ciphertext, so no exponent could tell them apart. The reverse exponent was right '
                + 'and the modulus was wrong.',
              socratic:
                'Encrypt 0, 3 and 6 modulo 9 with the exponent 5. If you received the result, could '
                + 'any calculation tell you which was sent?',
            },
          ],
          answer:
            '15 encrypts to 20, and 20²⁷ is 0 modulo 5 and 4 modulo 11, which only 15 is. Modulo 9, '
            + 'the messages 0, 3 and 6 all encrypt to 0, so they cannot be recovered.',
        },
      },
      {
        id: 'knowing-phi-is-knowing-the-primes-and-the-rest-is-belief',
        conceptId: 'cryptographic-number-theory',
        statement:
          'The secret d comes at once from φ(n), and φ(n) comes at once from p and q. So whoever can '
          + 'factor n can read everything. The reverse holds for φ(n): since φ(n) = (p − 1)(q − 1) = '
          + 'n − (p + q) + 1, KNOWING φ(n) GIVES THE SUM p + q = n + 1 − φ(n), and the product is n. '
          + 'Two numbers with a known sum s and product n satisfy (p − q)² = s² − 4n, so one square '
          + 'root finishes it. Finding φ(n) is therefore exactly as hard as factoring n, and no '
          + 'back way to φ(n) can be easier. What is NOT known is whether reading a message requires '
          + 'either: somebody might take e-th roots modulo n without learning the factors, and nobody '
          + 'has shown how or shown that it cannot be done. Nor is it proved that factoring is hard. '
          + 'It is hard as far as anybody knows, on an ordinary computer; a large enough quantum '
          + 'computer would factor quickly, and find discrete logarithms quickly too.',
        position: 4,
        workedExample: {
          problem:
            'Somebody publishes n = 187 and lets slip that φ(n) = 160. Recover the two primes, and say '
            + 'what the calculation does and does not show about breaking RSA.',
          subgoals: [
            {
              label: 'Get the sum of the primes',
              detail:
                '(p − 1)(q − 1) = pq − p − q + 1, so 160 = 187 − (p + q) + 1 and p + q = 28. No '
                + 'factoring has been done; this is one subtraction.',
              socratic:
                'Multiply out (p − 1)(q − 1). You know two of the pieces, so what does that tell you '
                + 'about p + q?',
            },
            {
              label: 'Get the difference from the sum and the product',
              detail:
                '(p + q)² − (p − q)² = 4pq, so (p − q)² = 28² − 4·187 = 784 − 748 = 36, and the primes '
                + 'differ by 6.',
              socratic:
                'You have p + q = 28 and pq = 187. How does (p + q)² differ from (p − q)², and what '
                + 'does that give you here?',
            },
            {
              label: 'Finish and check',
              detail:
                'Sum 28 and difference 6 give (28 + 6) ÷ 2 = 17 and (28 − 6) ÷ 2 = 11. And 17 × 11 = '
                + '187, with 16 × 10 = 160.',
              socratic:
                'Which two numbers have sum 28 and difference 6, and what two checks can you make on '
                + 'them?',
            },
            {
              label: 'State what has been shown and what has not',
              detail:
                'Anybody with φ(n) has the factors, and anybody with the factors has φ(n). So those two '
                + 'problems are equally hard. It does not follow that decrypting is as hard as either, '
                + 'because an attacker might recover messages by some route that never produces φ(n). '
                + 'Nobody has found one, and nobody has ruled one out.',
              socratic:
                'You turned φ(n) into the primes. Does that prove that anybody who can read messages '
                + 'can find the primes? What would be missing?',
            },
          ],
          answer:
            'p + q = 187 + 1 − 160 = 28 and (p − q)² = 784 − 748 = 36, so the primes are 17 and 11. '
            + 'Finding φ(n) and factoring n are equally hard; whether decrypting is as hard as either '
            + 'is an open question.',
        },
      },
      {
        id: 'the-same-powers-can-sign-and-nothing-in-them-says-who-is-speaking',
        conceptId: 'cryptographic-number-theory',
        statement:
          'The exponents in RSA undo one another in either order, since m^(ed) = m^(de). Use the '
          + 'private one FIRST and you get a SIGNATURE: the owner publishes s ≡ m^d, and anybody can '
          + 'compute s^e and see m come back. Only the holder of d has a known way to make an s that '
          + 'fits a chosen m. That matters because KEY EXCHANGE DOES NOT SAY WHO IS AT THE OTHER END. '
          + 'Somebody who can replace messages, and not only read them, can announce a power of their '
          + 'own to each side. Each side then shares a secret with the interceptor and believes it is '
          + 'shared with the other, and every calculation either of them does is correct. Signing the '
          + 'announcements is what stops this, provided each side already knows whose public key is '
          + 'whose. The bare powers here have another gap: the same message always encrypts to the '
          + 'same number, so a guess can be checked by encrypting it. Real systems mix in random '
          + 'padding, and nobody should protect anything with the bare version.',
        position: 5,
        workedExample: {
          problem:
            'Sign the message 2 with the pair n = 55, e = 3, d = 27 and check the signature. Then take '
            + 'the exchange modulo 23 with g = 5 and private exponents 6 and 15, and put an interceptor '
            + 'with private exponent 3 in the middle.',
          subgoals: [
            {
              label: 'Sign by using the private exponent first',
              detail:
                '2¹⁰ = 1024 ≡ 34 and 2²⁰ ≡ 34² = 1156 = 55·21 + 1 ≡ 1, so 2²⁷ ≡ 2⁷ = 128 ≡ 18. The '
                + 'signature is 18. Producing it took 27, which only the owner has.',
              socratic:
                'To sign, which of the two exponents is applied to the message? And which power of 2 '
                + 'is 1 modulo 55, so that you can shorten the work?',
            },
            {
              label: 'Check it with public numbers only',
              detail:
                '18³ = 5832 = 55·106 + 2, which is the message. Had somebody changed the message to 3, '
                + 'the check would still give 2 and the mismatch would show.',
              socratic:
                'You are given the message 2, the signature 18, and the public pair. What do you '
                + 'compute, and what would a forged message look like?',
            },
            {
              label: 'Put somebody in the middle of the exchange',
              detail:
                'The two sides announce 8 and 19. The interceptor stops both and sends each of them '
                + '5³ = 125 ≡ 10 instead. The first side computes 10⁶ ≡ 6, and the interceptor computes '
                + '8³ = 512 ≡ 6. The second side computes 10¹⁵ ≡ 5, and the interceptor computes '
                + '19³ ≡ (−4)³ = −64 ≡ 5.',
              socratic:
                'Each side receives 10 and raises it to its own exponent. What does each get, and '
                + 'which of those can the interceptor also compute?',
            },
            {
              label: 'Say what each person believes',
              detail:
                'The first side holds 6 and the second holds 5, where without interference both would '
                + 'hold 2. Neither can tell, because neither ever sees the other\'s number. The '
                + 'interceptor reads whatever arrives under one secret and passes it on under the '
                + 'other. No discrete logarithm was found: the hard problem was walked round.',
              socratic:
                'The two sides now hold different numbers. What would they have to compare to find '
                + 'out, and did the interceptor ever need to solve the hard problem?',
            },
            {
              label: 'Close the gap with a signature',
              detail:
                'If each announcement comes signed, the 10 fails the check, because the interceptor '
                + 'cannot sign it as somebody else. This moves the question and does not remove it: '
                + 'each side must already have the other\'s genuine public key, and no arithmetic '
                + 'supplies that.',
              socratic:
                'If announcements had to be signed, at which step would the interceptor be stuck, and '
                + 'what must each side have known beforehand for that to work?',
            },
          ],
          answer:
            'The signature is 2²⁷ ≡ 18, and 18³ ≡ 2 confirms it. The interceptor shares 6 with one side '
            + 'and 5 with the other, neither of them the 2 the two sides would have shared, and '
            + 'neither side can tell without signed announcements.',
        },
      },
    ],
  },
  {
    id: 'quadratic-reciprocity',
    name: 'Quadratic residues and reciprocity',
    subjectId: subject.id,
    scope: {
      id: 'quadratic-reciprocity',
      label: 'Quadratic residues and reciprocity',
      hint: 'quadratic residue legendre symbol reciprocity euler criterion',
      /*
       * Carried verbatim from the map node. All three branches are live, on "Quadratic
       * residue", "Quadratic reciprocity" and "Legendre symbol". The miss is "Euler's
       * criterion", which is the second point's subject and is claimed by nothing.
       */
      match: /\b(quadratic (reciprocity|residue)|legendre symbol)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'produce-how-many-classes-are-squares-and-the-second-square-root',
        statement:
          'Produce how many of the nonzero classes modulo an odd prime are squares, and from one '
          + 'square root of a class produce the other.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-the-legendre-symbol-by-eulers-criterion-and-by-factoring',
        statement:
          'Produce the 1 or −1 that Euler\'s criterion gives for a class, and produce the symbol of '
          + 'a product from the symbols of its factors.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-the-sign-for-minus-one-and-the-count-that-settles-two',
        statement:
          'Produce the symbol of −1 from the prime, and the count of even numbers that decides '
          + 'whether 2 is a square.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-the-sign-between-two-primes-and-the-smaller-question',
        statement:
          'Produce the sign that relates two primes\' questions about each other, and the smaller '
          + 'residue the question becomes when it is turned round.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-a-symbol-by-flipping-and-reducing-and-count-squares-at-a-composite',
        statement:
          'Produce a symbol by factoring, flipping and reducing, and count the reversible squares '
          + 'modulo a product of two odd primes.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'exactly-half-the-nonzero-classes-modulo-an-odd-prime-are-squares',
        conceptId: 'quadratic-reciprocity',
        statement:
          'Take an odd prime p and ask which classes x² can be. A nonzero class that is a square '
          + 'modulo p is called a QUADRATIC RESIDUE, and one that is not is a NON-RESIDUE. x and −x '
          + 'have the same square, and nothing else shares it: if x² ≡ y² then p divides '
          + '(x − y)(x + y), and a prime that divides a product divides one of the factors, so '
          + 'y ≡ x or y ≡ −x. Since p is odd, x and −x are different classes whenever x is not 0. So '
          + 'the p − 1 nonzero classes pair off, each pair gives one square, and EXACTLY '
          + '(p − 1)/2 OF THE NONZERO CLASSES ARE SQUARES, each with exactly two square roots. A '
          + 'primitive root g shows which half it is: g^k is a square exactly when k is even. If '
          + 'k = 2j the root is g^j. If g^k ≡ (g^j)² then k and 2j differ by a multiple of p − 1, '
          + 'which is even, so k is even too.',
        position: 1,
        workedExample: {
          problem:
            'Find every nonzero square modulo 13, show that none has been missed or counted twice, '
            + 'and find the same classes among the powers of the primitive root 2.',
          subgoals: [
            {
              label: 'Square half of the classes',
              detail:
                '1² = 1, 2² = 4, 3² = 9, 4² = 16 ≡ 3, 5² = 25 ≡ 12 and 6² = 36 ≡ 10. That is the '
                + 'list 1, 4, 9, 3, 12, 10.',
              socratic:
                'Square 1, 2, 3, 4, 5 and 6 and reduce each modulo 13. Which classes appear?',
            },
            {
              label: 'Say why the other half adds nothing',
              detail:
                'The classes 7 to 12 are −6 to −1. (−x)² = x², so 7 squares to what 6 did, 8 to what '
                + '5 did, and so on up to 12, which squares to 1. The list is complete.',
              socratic:
                'Write 7 as a negative class modulo 13. What does that tell you about its square '
                + 'before you work it out, and does the same thing happen for 8 to 12?',
            },
            {
              label: 'Say why the six squares are all different',
              detail:
                'If x and y are two different numbers from 1 to 6 with the same square, 13 divides '
                + '(x − y)(x + y), so it divides one of those factors. But x − y is between −5 and 5 '
                + 'and is not 0, and x + y is between 3 and 11. Neither can be a multiple of 13.',
              socratic:
                'Suppose two different numbers from 1 to 6 had the same square. What would 13 have to '
                + 'divide, and how large can those factors be?',
            },
            {
              label: 'Find them again as powers of 2',
              detail:
                'The even powers 2², 2⁴, 2⁶, 2⁸, 2¹⁰ and 2¹² reduce to 4, 3, 12, 9, 10 and 1, the same '
                + 'six classes. The odd powers give 2, 8, 6, 11, 5 and 7, which are the non-residues. '
                + 'Exponents reduce modulo 12, and taking away an even number never turns an even '
                + 'exponent odd.',
              socratic:
                'Every nonzero class is 2 to some power. What has to be true of that power for the '
                + 'class to have a square root which is itself a power of 2?',
            },
          ],
          answer:
            'The squares modulo 13 are 1, 3, 4, 9, 10 and 12: six of the twelve nonzero classes, and '
            + 'exactly the even powers of 2.',
        },
      },
      {
        id: 'one-power-decides-whether-a-class-is-a-square-and-the-answers-multiply',
        conceptId: 'quadratic-reciprocity',
        statement:
          'You do not need the list. For p an odd prime and a not divisible by p, a^((p−1)/2) is 1 '
          + 'when a is a square modulo p and −1 when it is not. This is EULER\'S CRITERION. Write '
          + 'a ≡ g^k for a primitive root g. Then a^((p−1)/2) ≡ g^(k(p−1)/2), and since g has order '
          + 'p − 1 that is 1 exactly when p − 1 divides k(p−1)/2, which is exactly when k is even. '
          + 'When it is not 1 it is still a class whose square is a^(p−1) ≡ 1, and the only square '
          + 'roots of 1 modulo a prime are 1 and −1. The value is written (a/p) and called the '
          + 'LEGENDRE SYMBOL; it is not a fraction, and it is set to 0 when p divides a. Because '
          + '(ab)^((p−1)/2) is the product of the two separate powers, (ab/p) = (a/p)(b/p). So a '
          + 'square times a non-square is a non-square, and TWO NON-SQUARES MULTIPLY TO A SQUARE. '
          + 'The criterion says that a root exists and does not hand you one.',
        position: 2,
        workedExample: {
          problem:
            'Decide whether 2, 5 and 10 are squares modulo 23, and find a square root of any that is.',
          subgoals: [
            {
              label: 'Find the exponent, and what the result can be',
              detail:
                '(23 − 1)/2 = 11. Whatever a¹¹ is, its square is a²² ≡ 1 by Fermat, and 23 divides '
                + '(y − 1)(y + 1) only when y ≡ 1 or y ≡ −1. So the outcome is 1 or 22, and any other '
                + 'result is a slip in the arithmetic.',
              socratic:
                'Which power does the criterion ask for at 23? If you squared the result, what would '
                + 'you be certain to get?',
            },
            {
              label: 'Test 2',
              detail:
                '2¹¹ = 2048 = 23·89 + 1, so (2/23) = 1 and 2 is a square modulo 23.',
              socratic:
                'What does 2048 leave on division by 23, and what does that say about 2?',
            },
            {
              label: 'Test 5 by squaring first',
              detail:
                '5² = 25 ≡ 2, so 5¹⁰ ≡ 2⁵ = 32 ≡ 9, and 5¹¹ ≡ 45 = 23 + 22 ≡ −1. So (5/23) = −1 and 5 '
                + 'is not a square modulo 23.',
              socratic:
                'Reduce 5² first. How does that turn 5¹⁰ into a small power of something else, and '
                + 'where does one more factor of 5 leave you?',
            },
            {
              label: 'Get 10 from the other two',
              detail:
                '10 = 2 · 5, so (10/23) = 1 · (−1) = −1, and 10 is not a square. No new power was '
                + 'needed. The two non-squares 5 and 10 multiply to 50 ≡ 4, which is 2².',
              socratic:
                'You have already tested both factors of 10. What does that settle about 10, and what '
                + 'do you expect of the product 5 · 10?',
            },
            {
              label: 'Find a root of the one that has one',
              detail:
                'Because 23 leaves 3 on division by 4, there is a shortcut: (2⁶)² = 2¹² = 2¹¹ · 2 ≡ 2, '
                + 'so 2⁶ = 64 ≡ 18 is a root. The other is −18 ≡ 5, and 5² = 25 ≡ 2 confirms it. This '
                + 'works because 11 + 1 is even. At a prime that leaves 1 on division by 4 the '
                + 'exponent cannot be halved like this.',
              socratic:
                'You know 2¹¹ ≡ 1. Multiply both sides by 2: which power of 2 is now equal to 2, and '
                + 'can you see a square root of that power?',
            },
          ],
          answer:
            '2¹¹ ≡ 1, so 2 is a square modulo 23, with roots 5 and 18. 5¹¹ ≡ −1 and '
            + '(10/23) = (2/23)(5/23) = −1, so 5 and 10 are not.',
        },
      },
      {
        id: 'minus-one-and-two-are-decided-by-the-prime-modulo-four-and-eight',
        conceptId: 'quadratic-reciprocity',
        statement:
          'Turn the question round: fix the number and ask at which primes it is a square. For −1 '
          + 'the criterion answers at once. (−1/p) = (−1)^((p−1)/2), so −1 IS A SQUARE MODULO p '
          + 'EXACTLY WHEN p LEAVES 1 ON DIVISION BY 4. For 2 there is one trick. Multiply the even '
          + 'numbers 2, 4, …, p − 1 together. Taking a 2 out of each gives 2^((p−1)/2) times '
          + '1 · 2 · … · (p−1)/2. Now replace each even number c above p/2 by −(p − c). The numbers '
          + 'p − c are the odd ones below p/2, so apart from signs the product is again '
          + '1 · 2 · … · (p−1)/2. Cancel it, and 2^((p−1)/2) ≡ (−1)^m, where m counts THE EVEN '
          + 'NUMBERS BETWEEN p/2 AND p. That count is even when p leaves 1 or 7 on division by 8 and '
          + 'odd when p leaves 3 or 5. So 2 IS A SQUARE MODULO p EXACTLY WHEN p LEAVES 1 OR 7 ON '
          + 'DIVISION BY 8. In both cases the answer depends only on a remainder of p.',
        position: 3,
        workedExample: {
          problem:
            'Decide whether −1 and 2 are squares modulo 11 and modulo 17, using the count and not a '
            + 'power.',
          subgoals: [
            {
              label: 'Settle −1 at both primes',
              detail:
                '(11 − 1)/2 = 5 is odd, so (−1)⁵ = −1 and −1 is not a square modulo 11. '
                + '(17 − 1)/2 = 8 is even, so −1 is a square modulo 17, and indeed 4² = 16 ≡ −1.',
              socratic:
                'Put a = −1 into Euler\'s criterion. What is the only thing about the exponent that '
                + 'matters, and what is it at 11 and at 17?',
            },
            {
              label: 'Multiply the even numbers below 11 one way',
              detail:
                '2 · 4 · 6 · 8 · 10 = (2·1)(2·2)(2·3)(2·4)(2·5) = 2⁵ · (1 · 2 · 3 · 4 · 5).',
              socratic:
                'Take a factor of 2 out of each of 2, 4, 6, 8 and 10. How many 2s come out, and what '
                + 'product is left behind?',
            },
            {
              label: 'Multiply them again modulo 11, using small negatives',
              detail:
                '6 ≡ −5, 8 ≡ −3 and 10 ≡ −1, while 2 and 4 stay. The product is '
                + '2 · 4 · (−5)(−3)(−1) = −(1 · 2 · 3 · 4 · 5). Three numbers were above 11/2, so there '
                + 'are three minus signs.',
              socratic:
                'Rewrite each even number above 5.5 as a negative class. Which sizes turn up '
                + 'altogether, and how many minus signs came with them?',
            },
            {
              label: 'Compare the two products',
              detail:
                '1 · 2 · 3 · 4 · 5 is not divisible by 11, so it cancels and 2⁵ ≡ −1. So 2 is not a '
                + 'square modulo 11. As a check, 2⁵ = 32 = 33 − 1.',
              socratic:
                'Both calculations are the same number modulo 11. What is left when you cancel what '
                + 'they share, and why is cancelling allowed?',
            },
            {
              label: 'Do only the counting at 17',
              detail:
                'The even numbers between 8.5 and 17 are 10, 12, 14 and 16. There are four, so '
                + '2⁸ ≡ (−1)⁴ = 1 and 2 is a square modulo 17: 6² = 36 = 34 + 2. The remainders agree, '
                + 'since 17 leaves 1 on division by 8 and 11 leaves 3.',
              socratic:
                'You no longer need the products. Which even numbers lie between 17/2 and 17, and '
                + 'what does their number decide?',
            },
          ],
          answer:
            'Modulo 11 neither −1 nor 2 is a square: the exponent 5 is odd, and three even numbers lie '
            + 'above 11/2. Modulo 17 both are: 4² ≡ −1 and 6² ≡ 2.',
        },
      },
      {
        id: 'two-odd-primes-answer-each-other-alike-unless-both-leave-three',
        conceptId: 'quadratic-reciprocity',
        statement:
          'Now let two different odd primes p and q ask about each other: is p a square modulo q, '
          + 'and is q a square modulo p? These look unrelated, being questions in two different '
          + 'arithmetics. QUADRATIC RECIPROCITY says that they have THE SAME ANSWER, unless p and q '
          + 'both leave 3 on division by 4, and then they have OPPOSITE ANSWERS. In symbols, '
          + '(p/q)(q/p) = (−1)^(((p−1)/2)·((q−1)/2)). The exponent is odd only when both halves are '
          + 'odd, which is the case of two 3s. The theorem was noticed from tables by Euler and '
          + 'Legendre and first proved by Gauss, who gave several proofs. NONE IS GIVEN HERE: '
          + 'everything in the three points before this was derived, and this law is stated, checked '
          + 'on examples and used. What it buys is a change of size. Whether 5 is a square modulo a '
          + 'large prime q becomes whether q is a square modulo 5, and that depends only on the '
          + 'remainder of q on division by 5.',
        position: 4,
        workedExample: {
          problem:
            'Check the law on the pair 13 and 17 and on the pair 3 and 7, and then use it to decide '
            + 'whether 5 is a square modulo 101.',
          subgoals: [
            {
              label: 'Ask 13 and 17 about each other',
              detail:
                '17 ≡ 4 = 2² modulo 13, so 17 is a square modulo 13. Modulo 17, 8² = 64 = 51 + 13, so '
                + '13 is a square modulo 17. The answers agree.',
              socratic:
                'What is 17 modulo 13, and is that a square there? Then run through the squares '
                + 'modulo 17: does 13 turn up?',
            },
            {
              label: 'Ask 3 and 7 about each other',
              detail:
                '7 ≡ 1 = 1² modulo 3, so 7 is a square modulo 3. The nonzero squares modulo 7 are 1, 4 '
                + 'and 2, so 3 is not a square modulo 7. The answers are opposite.',
              socratic:
                'What is 7 modulo 3? And which classes are the squares of 1, 2 and 3 modulo 7?',
            },
            {
              label: 'See what tells the two pairs apart',
              detail:
                '13 and 17 both leave 1 on division by 4, and the exponent is 6 · 8 = 48, which is '
                + 'even. 3 and 7 both leave 3, and the exponent is 1 · 3 = 3, which is odd. One prime '
                + 'leaving 1 would have been enough to make the exponent even.',
              socratic:
                'Work out (p − 1)/2 for each of the four primes. In which pair is the product of the '
                + 'two halves odd, and what does each prime have to be like for that?',
            },
            {
              label: 'Turn the question about 101 round',
              detail:
                '5 leaves 1 on division by 4, so (5/101) = (101/5) with no change of sign. And '
                + '101 = 5·20 + 1, so 101 ≡ 1 modulo 5, a square. So 5 is a square modulo 101.',
              socratic:
                'Does exchanging 5 and 101 change the answer? Once they are exchanged, what does 101 '
                + 'reduce to?',
            },
            {
              label: 'Confirm it with a root',
              detail:
                '45² = 2025 = 101·20 + 5. The law promised that such a root existed and gave no hint '
                + 'that it was 45, which took a search.',
              socratic:
                'What does 45² leave on division by 101, and did anything in the law tell you to try '
                + '45?',
            },
          ],
          answer:
            '13 and 17 are squares modulo each other. 7 is a square modulo 3 while 3 is not one modulo '
            + '7, both leaving 3 on division by 4. And (5/101) = (101/5) = (1/5) = 1, with 45² ≡ 5.',
        },
      },
      {
        id: 'factor-flip-and-reduce-computes-any-symbol-but-only-at-a-prime-modulus',
        conceptId: 'quadratic-reciprocity',
        statement:
          'The pieces make a method for (a/p). Reduce a modulo p. FACTOR it, because the law is '
          + 'about primes, and the symbol of a product is the product of the symbols. A factor of 2 '
          + 'is read off p modulo 8. FLIP each odd prime factor q, changing the sign only if q and p '
          + 'both leave 3 on division by 4, and REDUCE p modulo q. The new question has a smaller '
          + 'modulus, so repeating this must end. ALL OF IT NEEDS THE MODULUS ON THE BOTTOM TO BE '
          + 'PRIME. Modulo n = pq, with p and q different odd primes and a coprime to n, '
          + '`chinese-remainder` says that a is a square exactly when it is a square modulo p AND '
          + 'modulo q. So BOTH symbols have to be 1, and their product being 1 is not enough, since '
          + '(−1)(−1) = 1 as well. Counting pairs of residues, ((p−1)/2)((q−1)/2) reversible classes '
          + 'are squares, which is a quarter of them and not half.',
        position: 5,
        workedExample: {
          problem:
            'Decide whether 6 and 42 are squares modulo the prime 101. Then decide whether 2 is a '
            + 'square modulo 15.',
          subgoals: [
            {
              label: 'Factor, and deal with 2',
              detail:
                '6 = 2 · 3 and 42 = 2 · 3 · 7, so three symbols are needed. 101 = 8·12 + 5 leaves 5 on '
                + 'division by 8, so (2/101) = −1.',
              socratic:
                'Which primes do 6 and 42 need between them? For the even one, which remainder of 101 '
                + 'decides?',
            },
            {
              label: 'Flip 3',
              detail:
                '101 leaves 1 on division by 4, so flipping never changes the sign here. '
                + '(3/101) = (101/3), and 101 = 3·33 + 2. The only nonzero square modulo 3 is 1, so 2 '
                + 'is not one and (3/101) = −1.',
              socratic:
                'What does 101 leave on division by 4, and what does that say about every flip you '
                + 'make? What does 101 become modulo 3?',
            },
            {
              label: 'Flip 7, and then flip again',
              detail:
                '(7/101) = (101/7), and 101 = 7·14 + 3, so this is (3/7). Now 3 and 7 both leave 3 on '
                + 'division by 4, so (3/7) = −(7/3) = −(1/3) = −1. The two flips followed different '
                + 'rules because the pair had changed.',
              socratic:
                'After one flip you are asking about 3 modulo 7. If you exchange those two, does the '
                + 'sign survive this time?',
            },
            {
              label: 'Multiply the symbols',
              detail:
                '(6/101) = (−1)(−1) = 1, so 6 is a square, and 39² = 1521 = 101·15 + 6 shows a root. '
                + '(42/101) = (−1)(−1)(−1) = −1, so 42 is not a square, and no search is needed to '
                + 'know it.',
              socratic:
                'You have a symbol for each of 2, 3 and 7. What do they multiply to for 6, and what '
                + 'does bringing in 7 do?',
            },
            {
              label: 'Try 2 modulo 15',
              detail:
                '15 = 3 · 5. The squares modulo 3 are 0 and 1, and modulo 5 they are 0, 1 and 4, so 2 '
                + 'is a square at neither. If x² ≡ 2 modulo 15, then x² ≡ 2 modulo 3 too, which is '
                + 'impossible. So 2 is not a square modulo 15, although (2/3)(2/5) = (−1)(−1) = 1.',
              socratic:
                'If some x had x² ≡ 2 modulo 15, what would x² be modulo 3? Is the product of the two '
                + 'symbols telling you the same thing?',
            },
          ],
          answer:
            '(2/101), (3/101) and (7/101) are all −1, so 6 is a square modulo 101, with 39² ≡ 6, and '
            + '42 is not. Modulo 15, 2 is not a square, because it is not one modulo 3.',
        },
      },
    ],
  },
]

/*
 * TWO MORE, FROM `cryptographic-number-theory` (2026-12-29). Both of that node's `needs`
 * are concepts here, so both edges are ordinary entries below and the area gained no
 * `links` entry. It declared no `confusedWith` and nothing depends on it.
 *
 * ── THE NOTE FROM `primitive-roots` ───────────────────────────────────────
 *
 * A SIXTH ENTRY, FROM `primitive-roots` (2026-12-25), and an ordinary one. That
 * node declared `needs: ['fermat-euler', 'logarithm-definition']`. The first is a
 * concept here, so its edge is the last entry below; the second belongs to
 * `exponents-and-logarithms`, which this ontology may not name, so it is a
 * `links` entry on `abstract-algebra`, the area that owned the node.
 *
 * No `interferes_with` goes with it. The node declared no `confusedWith`, and the
 * one pair here that gating does not order, `diophantine-equations` with this,
 * shares neither notation nor a name.
 *
 * ── THE SEVENTY-SECOND'S NOTE ─────────────────────────────────────────────
 *
 * FIVE ENTRIES, AND FOR THE FIRST TIME ONE OF THEM IS NOT A PREREQUISITE.
 *
 * The seventy-second promotion added two: `chinese-remainder->diophantine-equations`,
 * which is the stranded half of that node's `needs` landing where the
 * containment test allows it, and `fermat-euler~diophantine-equations`, which is
 * an `interferes_with` and is the news.
 *
 * THE PREDICTION UNDER THE HEADING BELOW SURVIVED A FOURTH TIME, AT THE PRICE IT
 * NAMED. Its argument was that both remaining ready nodes in `number-theory` had
 * a second `needs` pointing out of this subject, so whichever was taken would
 * strand one edge into `NUMBER_THEORY.links`; `diophantine-equations` declared
 * `['chinese-remainder', 'pythagoras']`, the second lives in `plane-geometry`,
 * and that list is now FIVE. The qualifier the seventy-first had to add is still
 * doing its work: what is measured is a filing at no `links` cost, and the
 * answer to THAT is still nothing, because the area has no ready node left that
 * this subject could take for free. It now has no releasable node at all, which
 * is a different and stronger reason — see atlas-structures.ts.
 *
 * THE INTERFERENCE IS THE SEVENTY-FIRST'S OWN CONDITION FIRING, NOT A NEW
 * JUDGEMENT. That promotion established the subject was a CHAIN of four, that
 * every pair in a chain is ordered by gating, and therefore that "no internal
 * `interferes_with` is expressible in it at all until it forks". This promotion
 * forks it: `chinese-remainder` gates `fermat-euler` and `diophantine-equations`
 * and neither gates the other, so `assemble` may open both in one session and
 * the gate ordering will not stop it. That is the admitting condition
 * `division-algorithm ~ fraction-arithmetic` is stated under, and it is met
 * exactly.
 *
 * AND THE COLLISION WAS ALREADY WRITTEN DOWN, ONE PROMOTION BEFORE THE EDGE
 * COULD EXIST. tests/atlas.mjs carries ['Fermat\'s Last Theorem',
 * ['fermat-euler']] in its MUST_NOT table, added by the seventy-first with the
 * comment that the title "is a claim about whole-number solutions of a shape,
 * which is `diophantine-equations` — a SIBLING node of the same area", and that
 * handing it to the neighbour "is a worse failure than claiming a stranger's".
 * That is a measured statement that these two concepts are confusable in the
 * provider's own title space, which is better evidence than a reading of a
 * learner's head. The specific collision is the QUANTIFIER: one concept's
 * headline is an identity that holds for every coprime base, and the other's
 * most famous instance is an equation with no solutions at all, and both wear
 * the same surname over the same notation. A learner who has merged them states
 * Fermat's little theorem as a non-existence claim or Fermat's Last Theorem as
 * an identity, and each concept is where the other's wrong version comes from.
 *
 * Stated once, from `fermat-euler`, and read both ways.
 *
 * ── THE SEVENTY-FIRST'S NOTE, WHICH IS WHAT THE ABOVE IS ANSWERING ────────
 *
 * THREE ENTRIES, AND THE THIRD IS THE ONE THE NOTE BELOW PREDICTED — SO THE
 * PREDICTION HAS NOW SURVIVED THREE TIMES RUNNING, AND THIS IS THE FIRST OF THEM
 * THAT NEEDED A CORRECTION.
 *
 * The seventieth's half of this comment is headed "WHAT WOULD GIVE THIS SUBJECT A
 * THIRD EDGE IS NOTHING". Read literally that is FALSE and this promotion is what
 * falsifies it: `fermat-euler` declares `needs: ['chinese-remainder',
 * 'exponent-rules']`, the first of those is a concept this subject holds, so that
 * edge passes the containment test and is the third ordinary entry below.
 *
 * The ARGUMENT under the heading is right, and the gap between the two is the
 * thing worth carrying. Its two sentences say that both ready nodes have a second
 * `needs` pointing out of this subject and that whichever is taken strands one
 * edge into `NUMBER_THEORY.links`. Both held exactly — `exponent-rules` lives in
 * `exponents-and-logarithms`, that list is now FOUR, and the three-entry run has
 * ended as predicted. What the heading dropped was the qualifier the two
 * predictions before it carried implicitly: the question those were answering is
 * "which node would give this subject another edge AT NO `links` COST", and the
 * answer to THAT is still nothing. A heading that states the measurement without
 * the cost it was measuring reads as a stronger claim than the paragraph it
 * introduces, and a reader checking only the heading would have concluded this
 * promotion owed no edge here at all.
 *
 * So the discipline the three notes share is intact and has been sharpened rather
 * than refuted: name the cheapest filing as a MEASUREMENT with its own
 * recomputation instruction attached — and state what is being measured IN the
 * sentence, because the instruction to recompute is what caught this and a reader
 * who recomputed the wrong quantity would have agreed with the heading.
 *
 * ── THE SEVENTIETH'S NOTE, WHICH IS WHAT THE ABOVE IS ANSWERING ───────────
 *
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
  {
    id: 'chinese-remainder->fermat-euler',
    from: 'chinese-remainder',
    to: 'fermat-euler',
    kind: 'prerequisite',
    promotedBy: 'author:congruences-and-residues',
    rationale:
      'The dependence is on the theorem and not on the topic, which is what makes it sharper '
      + 'than "it comes earlier". The concept above is unusable without a φ that can be '
      + 'COMPUTED — its fourth point reduces an exponent modulo φ(210), and listing the 210 '
      + 'classes to find that 48 of them are reversible is not something anybody does — and the '
      + 'only reason φ can be computed is that it multiplies over coprime parts. That identity '
      + 'is not proved above; it is the concept below\'s residue bijection with one extra '
      + 'observation. A class is coprime to a product of coprime parts exactly when it is '
      + 'coprime to each, so the bijection between classes modulo m₁m₂ and pairs of residues '
      + 'RESTRICTS to the reversible ones, and counting the two sides is φ(m₁m₂) = φ(m₁)φ(m₂). '
      + 'A learner who has not got that bijection has to take the identity on trust, and the '
      + 'identity is the whole of the arithmetic. The failure case is needed too and for the '
      + 'same reason: φ(12) = 4 while the split 12 = 2 × 6 gives 1 × 2 = 2, and the only thing '
      + 'that explains the discrepancy is the concept below\'s count of how many residue pairs '
      + 'go unreached when the parts share a factor. Taken the other way round a learner meets '
      + 'the exponent that collapses a power before they can work out what that exponent is, '
      + 'which leaves the one computable route to it looking like a formula rather than a '
      + 'corollary of something they proved.',
  },
  {
    id: 'chinese-remainder->diophantine-equations',
    from: 'chinese-remainder',
    to: 'diophantine-equations',
    kind: 'prerequisite',
    promotedBy: 'author:congruences-and-residues',
    rationale:
      'The dependence is on the theorem rather than on the topic, which is what makes it sharper '
      + 'than "it comes earlier" — and it is load-bearing in exactly one place, which is worth '
      + 'saying rather than overstating. The obstruction point tests an equation at 4 and then '
      + 'at 9 and then claims those are ONE test at the modulus 36: a class modulo 36 is a pair '
      + 'of classes modulo 4 and modulo 9, the parts may be prescribed independently, and '
      + 'therefore x² + y² reaches a class modulo 36 exactly when it reaches both parts, so the '
      + 'reachable counts multiply to 3 × 7 = 21 of 36. Every clause of that is the concept '
      + 'below\'s residue bijection and nothing else supplies it — without the bijection a '
      + 'learner has two unrelated tests and no reason to think their results combine, and the '
      + 'independence of the parts is precisely what coprimality buys. The failure case is '
      + 'needed too: at moduli sharing a factor the bijection misses pairs, so the product rule '
      + 'would be wrong and the concept below is where that count lives. Taken the other way '
      + 'round a learner is handed a multiplication of two counts as an arithmetic convenience, '
      + 'which is the shape this family refuses: the product is a theorem about a split modulus '
      + 'and it has already been proved one concept down.',
  },
  {
    id: 'fermat-euler~diophantine-equations',
    from: 'fermat-euler',
    to: 'diophantine-equations',
    kind: 'interferes_with',
    promotedBy: 'author:congruences-and-residues',
    rationale:
      'Two theorems of Fermat about powers of integers, and each is the other\'s most plausible '
      + 'wrong version. One is an identity that holds for every base coprime to the modulus; the '
      + 'other\'s famous instance is an equation with no solutions at all for any exponent above '
      + '2. The notation is powers in both and the surname is the same, so a learner who meets '
      + 'them in one set has one circle of ideas rather than two and states the little theorem '
      + 'as a non-existence claim or the last theorem as an identity. The build had already '
      + 'measured the collision: tests/atlas.mjs forbids the title "Fermat\'s Last Theorem" to '
      + 'the first of them by name, because a widened pattern would have handed it there. They '
      + 'are genuinely introducible together — both are dependents of `chinese-remainder` and '
      + 'neither gates the other — so the gate ordering does not separate them and only this '
      + 'edge does.',
  },
  {
    id: 'fermat-euler->primitive-roots',
    from: 'fermat-euler',
    to: 'primitive-roots',
    kind: 'prerequisite',
    promotedBy: 'author:congruences-and-residues',
    rationale:
      'A primitive root is defined against φ(n): it is a class whose least exponent IS φ(n), so '
      + 'without the count of reversible classes there is nothing for the order to be measured '
      + 'against. Euler\'s theorem then does the work in every point above. It guarantees that some '
      + 'exponent sends a class to 1, so that a least one exists; it is why the order divides φ(n) '
      + 'and so why testing one power per prime of φ(n) is enough; and the multiplicativity of φ '
      + 'is what computes both φ(φ(n)) and the smaller exponent that rules out a split modulus. '
      + 'The concept below also leaves the question open in so many words, showing 7² ≡ 1 modulo '
      + '12 while φ(12) = 4 and declining to say why 2 divides 4.',
  },
  {
    id: 'fermat-euler->cryptographic-number-theory',
    from: 'fermat-euler',
    to: 'cryptographic-number-theory',
    kind: 'prerequisite',
    promotedBy: 'author:congruences-and-residues',
    rationale:
      'RSA is Euler\'s theorem read as a way back. The private exponent is a reverse modulo φ(n) '
      + 'and not modulo n, and a learner who has not already kept those two moduli apart has no '
      + 'reason to prefer one. The formula for φ of a product of two primes is what makes the '
      + 'private exponent easy for whoever chose the primes and is what gives the primes away when '
      + 'φ(n) leaks.',
  },
  {
    id: 'primitive-roots->cryptographic-number-theory',
    from: 'primitive-roots',
    to: 'cryptographic-number-theory',
    kind: 'prerequisite',
    promotedBy: 'author:congruences-and-residues',
    rationale:
      'The key exchange is powers of a primitive root, and what protects it is that the discrete '
      + 'logarithm has no known quick route. The concept below ends on exactly that gap, with the '
      + 'cost of each direction counted. Without it the first point above is a trick with exponents '
      + 'and there is no saying what a listener would have to do.',
  },
  {
    id: 'primitive-roots->quadratic-reciprocity',
    from: 'primitive-roots',
    to: 'quadratic-reciprocity',
    kind: 'prerequisite',
    promotedBy: 'author:congruences-and-residues',
    rationale:
      'Writing a class as a power of a primitive root turns "is it a square?" into "is the exponent '
      + 'even?", and Euler\'s criterion is that sentence raised to the power (p − 1)/2. The step which '
      + 'reads the result, that a power of g is 1 exactly when p − 1 divides the exponent, is the '
      + 'first point of the concept below. Without it the criterion can be computed and not '
      + 'explained.',
  },
]

export const CONGRUENCES_AND_RESIDUES: ConceptOntology = {
  subject,
  concepts: CONCEPTS,
  edges: EDGES,
}
