/**
 * A fifth subject: matrices as maps, and the four things you compute about one.
 *
 * ── Why linear algebra and not limits ─────────────────────────────────────
 *
 * The two obvious candidates above the existing syllabi were
 * `limits-and-continuity` and this. Limits lost on the same ground that
 * stopped `graphs-of-functions`: what makes a limit worth teaching is what a
 * function APPROACHES, and "approaches 3" is not a claim exact rational
 * arithmetic can settle. A task asking for the value of an indeterminate form
 * would be asking the engine the one question it cannot answer.
 *
 * Matrices have the opposite shape. Every quantity here — an entry of a
 * product, a determinant, an entry of an inverse — is a number computed from
 * other numbers by addition and multiplication, which is exactly what
 * `ruleEvaluate` settles exactly and locally. So this subject is gradable with
 * no worker configured, like arithmetic and functions.
 *
 * ── THE ENGINE HAS NO MATRIX TYPE, AND THAT SHAPED EVERY TASK ─────────────
 *
 * `parseExpression` knows numbers, symbols and the five operators. There is no
 * way to write a matrix, so there is no way to ask "compute AB" and have the
 * answer be a grid.
 *
 * Every task therefore asks for ONE ENTRY, with the matrices given in the
 * prompt and the entries named as symbols. That is not a reduction of the
 * subject — it is how the subject is actually performed. Nobody multiplies two
 * matrices in one step; they compute entry (1,1), then (1,2), and the rule
 * being drilled is "row i against column j". Asking for one entry asks for
 * exactly that rule, and asking for the whole grid would just be asking for it
 * four times.
 *
 * The honest limit of this: a learner can get every entry right and still not
 * be able to lay out a product, and nothing here tests the layout. That is a
 * real gap and it is the verifier's, not the curriculum's.
 *
 * ── Where it stops ────────────────────────────────────────────────────────
 *
 * This heading used to say "four concepts" and then refuse the fifth in one
 * sentence. The refusal is reproduced rather than deleted, because it names a
 * real hazard and the material below is shaped by it:
 *
 *   Four concepts: what a matrix IS, multiplication, the determinant, and the
 *   inverse. `eigenvalues` is left mapped because its honest task is "solve
 *   the characteristic polynomial", which is `factoring-quadratics` wearing a
 *   hat, and faking it as arithmetic would teach neither.
 *
 * Five concepts now. What the sentence got right is that ONE step of this
 * concept is a quadratic solve and that dressing that step up as though it
 * were the concept would teach neither topic. What does not follow is that the
 * concept IS that step — see the fifth-concept heading below, which measures
 * how much of the material the step accounts for and what the rest of it is.
 *
 * ── THE FIFTH CONCEPT THIS FILE RESERVED, AND WHY IT WENT ELSEWHERE ───────
 *
 * This heading used to refuse `gaussian-elimination` in one sentence, and the
 * refusal is reproduced rather than deleted because both halves of it are
 * still true and neither was ever a block:
 *
 *   `gaussian-elimination` is deliberately left mapped even though it sits
 *   inside this range — row reduction's answer is a matrix in a normal form,
 *   and checking "is this in reduced row echelon form" is a `form` check over
 *   a structure the engine has no type for.
 *
 * There is no matrix type and no `NamedForm` for echelon shape. What does not
 * follow is "therefore it cannot be authored" — only "therefore it cannot be
 * authored as a matrix task", and the heading two above this one had already
 * settled what to do about that: ask for ONE ENTRY, with the grid in the
 * prompt. The refusal argued from the answer's shape while the rest of the
 * file argues that the answer's shape is never what gets asked for here.
 *
 * It is a concept of `expressions-and-equations` now rather than a fifth
 * concept here, and the deciding reason is not taste. Row reduction on three
 * equations IS three equations: with no grid to display, every worked example
 * is written as rows of letters, every task asks for a number the elimination
 * produces, and filing it beside the matrices would have shipped a matrix
 * concept whose material never shows a matrix. The structural half is sharper
 * still — the map node declared `exercises: ['systems-of-linear-equations']`,
 * an `encompasses` edge, and an area's `links` carries `prerequisite` edges
 * only. Had it come here, that credit edge would have joined two concepts in
 * two different ontologies, which neither may declare and no `links` entry can
 * express, so it would have been dropped in silence.
 *
 * What this subject keeps is the edge: `gaussian-elimination → determinant`,
 * in `LINEAR_ALGEBRA.links`, because row reduction is how a determinant is
 * computed past 3×3. So `determinant` now waits on row reduction in earnest
 * rather than through an unwritten node — its gating set went from three
 * concepts to two, and the two are `matrix-multiplication` and
 * `gaussian-elimination`.
 *
 * ── THE FIFTH CONCEPT, AND THE TWO REFUSALS OF IT THIS FILE WROTE ─────────
 *
 * `eigenvalues` is the fifty-third promotion and this file refused it twice —
 * in `── Where it stops ──` above and by name in the subject `covers`. Both
 * are overturned here rather than quietly dropped, because the next run has to
 * be able to tell an expired refusal from a careless one.
 *
 * WHY THIS RUN HAD TO OVERTURN SOMETHING AT ALL. The fifty-second promotion
 * left the ready field EMPTY in a specific and checkable sense: eleven map
 * nodes had every prerequisite written, and all eleven were under a refusal
 * somebody had recorded in prose. tests/atlas.mjs asserts that the ready set is
 * exactly the recorded refusal list, so there was no unrefused node to author
 * and the only remaining moves were to overturn a refusal or to stop. Four
 * ontology-chance.ts sections in a row predicted this and all four named
 * `eigenvalues` as where to start, on the measurement rather than on taste:
 * FOUR dependents — `diagonalisation`, `cayley-hamilton`, `systems-of-odes`
 * and `markov-chains` — which is the most of anything on the map, refused or
 * not.
 *
 * THE FIRST REFUSAL IS NOT ABOUT RULABILITY, which is what made it worth
 * attacking first. "Its honest task is solve the characteristic polynomial,
 * which is `factoring-quadratics` wearing a hat" says the concept DUPLICATES
 * an authored one — a boundary claim, not a claim that nothing here can be
 * graded. Boundary claims are settled by counting, so: of the eleven subgoals
 * written below, ONE is a quadratic solve. The other ten are the test Av = λv
 * run forwards on a candidate and backwards on a non-candidate, the
 * rearrangement to (A − λI)v = 0, the determinant of a matrix with a letter
 * down its diagonal, the two coefficients read off the grid, the sum-and-
 * product check against the diagonal sum and ad − bc, the substitution of λ
 * back in, the two rows that collapse into one equation, and the ratio that
 * equation fixes. And NOT ONE of the four tasks is a quadratic solve — they ask
 * for an eigenvalue as a ratio, for the characteristic determinant's value at
 * an eigenvalue, for the second eigenvalue from the diagonal sum, and for a
 * component of a direction. So the sentence
 * was true of one eleventh of the concept and was stated as though it were
 * true of the whole, and the material is deliberately arranged so that the
 * quadratic is the step handed BACK to the prerequisite that owns it — the
 * example says so in the subgoal itself rather than pretending the factoring
 * is the lesson.
 *
 * THE SECOND REFUSAL IS A SHAPE REFUSAL AND THIS FILE HAS ALREADY OVERTURNED
 * ONE. `covers` declined the eigenvalue and every decomposition together, as
 * each needing "an answer that is itself a matrix, or a polynomial solved" —
 * and the heading two above this one is the record of the same file making the
 * same kind of claim about `gaussian-elimination` ("row reduction's answer is a
 * matrix in a normal form") and then finding that the answer's shape is never
 * what gets asked for here. An eigenvalue is a number and a component of an
 * eigenvector is a number, so the first disjunct is simply false of this
 * concept; the second describes the one step named above. The decomposition
 * half of that sentence was NOT overturned and is still in `covers`, because
 * there it is correct: a diagonalisation, a Jordan form and an SVD each answer
 * with matrices, and no task here can ask for one.
 *
 * ONE HONEST COST, AND IT IS THE RUNNING MATRIX. Every other concept of this
 * subject works on A = [[2, −1], [3, 4]], so a learner meets the same numbers
 * four times and sees det(A) = 11 come back as the inverse's denominator. That
 * matrix cannot be used here: its characteristic polynomial is λ² − 6λ + 11,
 * whose discriminant is 36 − 44 = −8, so it has no real eigenvalue at all and
 * `complex-numbers` is itself a refused node — `exactValue` has no complex
 * case. The material therefore introduces A = [[3, 1], [2, 2]] and keeps it
 * across all three points and all four tasks, which is the same discipline one
 * matrix lower down. Worth knowing that the subject's own exemplar is a
 * rotation-like map and that this is not a coincidence: a matrix picked to show
 * a clean determinant and a clean inverse has no reason to have real
 * eigenvalues, and the two choices pull in different directions.
 *
 * ── THE SIXTH CONCEPT, AND THE RULABILITY READ ITS PREDECESSOR DEFERRED ───
 *
 * `cayley-hamilton` is the fifty-fourth promotion. The section below this one
 * named it the cheapest filing on the map and then explicitly declined to say
 * whether it could be authored, leaving "an argument for the next run to make
 * in its own words". This is that argument, and it is the only thing that stood
 * between the node and the material: nothing anywhere refuses this concept.
 *
 * THE OBJECTION, STATED FAIRLY. The theorem is that A² − (a + d)A + (ad − bc)I
 * is the zero matrix, so "verify Cayley–Hamilton" asks for an answer that IS a
 * matrix — which is the disjunct of the old `covers` refusal that the
 * fifty-third did NOT overturn and which still stands over the decompositions.
 * If that were all the concept could ask, it would belong on the map.
 *
 * WHAT SETTLES IT IS THE MOVE THIS WHOLE SUBJECT IS BUILT ON, applied for the
 * third time. The heading two above records `gaussian-elimination`'s refusal
 * dissolving the same way: the answer's shape is never what gets asked for
 * here, because the engine has no matrix type and every task asks for ONE
 * ENTRY. Entry (2, 2) of A² − 5A + 4I is 0, and 0 is a number.
 *
 * BUT ONE ENTRY ALONE WOULD BE A THIN CONCEPT, and that is the half worth
 * stating, because "it can be graded" and "it is worth teaching" are different
 * questions and this file has twice answered only the first. So the material is
 * built on the two things the theorem is FOR rather than on verifying it:
 *
 *   - IT IS A REDUCTION RULE. A² = (a + d)A − (ad − bc)I, so every power of a
 *     2×2 is pA + qI, and the pair is found by arithmetic on two coefficients
 *     with no matrices multiplied at all. A³ = 21A − 20I for the running
 *     matrix, and both 21 and −20 are numbers a task can ask for — and cannot
 *     be shortcut by multiplying the matrices out, since that route produces
 *     entries rather than coefficients.
 *   - IT IS WHAT MAKES THE MINIMAL POLYNOMIAL A QUESTION. Degree 2 comes free
 *     from the theorem, so the only shorter law is a monic λ − c, and M obeys
 *     that exactly when M = cI. Hence the degree is 1 for the scalar multiples
 *     of the identity and 2 for everything else — an integer, and one the
 *     characteristic polynomial cannot see: [[4, 1], [0, 4]] and [[4, 0], [0, 4]]
 *     share the polynomial (λ − 4)² and differ in the degree.
 *
 * WHAT IS NOT CLAIMED. The general criterion — diagonalisable exactly when the
 * minimal polynomial is a product of distinct linear factors — is NOT written
 * here. The 2×2 case is argued in full and needs no division theorem (two monic
 * degree-2 annihilating polynomials would differ by a degree-1 law), and the
 * third point says in its own `detail` that what the direction count means for
 * choosing a basis belongs to `diagonalisation`, which is still a map node.
 *
 * THE RUNNING MATRIX IS INHERITED HERE, which the fifty-third's could not be —
 * see the cost section below it. A = [[3, 1], [2, 2]] has eigenvalues 1 and 4,
 * trace 5 and determinant 4, so λ² − 5λ + 4 is the polynomial already on the
 * page and three of this concept's four tasks run on it. The third point has to
 * introduce two others and the reason is mathematical rather than editorial: A
 * has DISTINCT eigenvalues, which forces its minimal polynomial to be the
 * characteristic one, so the question the point exists to ask is vacuous on it.
 *
 * ── THE SEVENTH CONCEPT, AND THE FIRST FILING AN EDGE KIND DECIDED ────────
 *
 * `markov-chains` is the fifty-fifth promotion and it did not come from this
 * half of the atlas. It was a node of `probability`, in atlas-uncertainty.ts,
 * where eight previous departures all went to `chance-and-events` — and that
 * subject holds the `conditional-probability` this node needs. It is here
 * anyway, and the reason is structural rather than editorial.
 *
 * THE COSTS WERE EQUAL AND THE EDGE KINDS WERE NOT. The node declared two
 * prerequisites, one in each candidate subject, so filing it either way stranded
 * exactly one edge and factor 2 could not separate them. It also declared
 * `exercises: ['eigenvalues']`, which `expandEdges` turns into an `encompasses`.
 * An authored ontology may name only concepts it contains, and an area's `links`
 * hard-codes `kind: 'prerequisite'` — so an `encompasses` edge between two
 * subjects is expressible NOWHERE. Filed with the probability, that credit claim
 * would have been deleted in silence with every suite green, which is what
 * happened to `counting-probability`'s claim at the forty-sixth. Filed here it
 * is an ordinary `EDGES` entry and the probability prerequisite becomes
 * `PROBABILITY.links`' seventh entry instead.
 *
 * AND THE MATERIAL AGREES, WHICH IS WHAT MAKES IT A FILING RATHER THAN A
 * WORKAROUND. The heading about `gaussian-elimination`, four above this one,
 * records this subject losing a concept on exactly this test: with no grid to
 * display, row reduction on three equations IS three equations, so filing it
 * here would have shipped a matrix concept whose material never shows a matrix.
 * Run on this concept the test answers the other way. All three worked examples
 * are on P = [[3/4, 1/4], [1/2, 1/2]], the two-step probability is an entry of
 * P², and the steady state and the rate of approach are the two eigenvalues.
 * What the probability supplies is the reason the entries multiply and add as
 * they do, and that arrives as a prerequisite.
 *
 * THE BOUNDARY THAT HAD TO BE SETTLED FIRST IS AGAINST `bayes-theorem`, not
 * against anything in this file. A two-step transition probability is the law of
 * total probability conditioning on the middle state, and that law is already
 * authored — so if the first point presented its sum as new, the concept would
 * be teaching conditional probability a second time under a matrix heading. The
 * material therefore borrows the arithmetic BY NAME and keeps the recognition:
 * 3/4·3/4 + 1/4·1/2 pairs row 1 with column 1, so it is one entry of P·P, and
 * n steps are the entries of Pⁿ. The subgoal that does the sum cites
 * `bayes-theorem`; the next one is where the matrix arrives.
 *
 * WHAT MAKES THE CONCEPT WORTH TEACHING RATHER THAN MERELY GRADABLE — the
 * distinction the sixth concept's heading insists on — is the second eigenvalue.
 * The long-run shares are the row P leaves alone, which is this subject's
 * fifth concept with the vector on the other side; the RATE at which an
 * arbitrary start reaches them is λ₂ = (diagonal sum) − 1, and the gap is
 * multiplied by it exactly, because two distributions each totalling 1 have a
 * difference totalling 0 and in two states that forces a multiple of (1, −1).
 * No probability treatment without the eigenvalue reaches that number, and no
 * power of P produces it. Two of the four tasks ask for quantities of that kind.
 *
 * THREE THINGS THE MATERIAL IS CAREFUL ABOUT, each of which could have been
 * silently wrong:
 *
 *   - THE SIDE THE VECTOR GOES ON. The right eigenvector of P for λ = 1 is
 *     (1, 1); scaled to total 1 that is (1/2, 1/2), and (1/2, 1/2)P = (5/8, 3/8)
 *     — so the right eigenvector is NOT the steady state. The second point
 *     checks that rather than asserting it, because the two vectors coincide for
 *     a symmetric P and a worked example built on one would teach the error.
 *   - CONVERGENCE IS NOT IMPLIED. A steady state can exist with nothing
 *     approaching it: the swap matrix [[0, 1], [1, 0]] has diagonal sum 0, so
 *     λ₂ = −1, and a start at (1, 0) oscillates for ever while (1/2, 1/2) sits
 *     there fixed. The third point builds that chain, so |λ₂| < 1 is a condition
 *     the material earns instead of a caveat.
 *   - NORMALISATION IS A CONDITION AN EIGENVECTOR PROBLEM DOES NOT HAVE. The
 *     fifth concept ends by insisting the answer is a DIRECTION and every
 *     non-zero multiple does the same job. Here exactly one multiple totals 1,
 *     and the second point says so against that concept by name.
 *
 * THE RUNNING MATRIX IS INHERITED, BY DIVISION. A = [[3, 1], [2, 2]] runs
 * through the fifth and sixth concepts, and BOTH of its rows total 4 — which is
 * exactly the condition that makes A/4 a transition matrix, and the same fact as
 * A(1, 1) = (4, 4), which the fifth concept's first point computes by hand. So
 * P = A/4, the eigenvalue 4 becomes the 1 every transition matrix is guaranteed,
 * and A² = [[11, 5], [10, 6]] from the sixth concept is 16P² — which is where
 * the first task's 11/16 comes from. The numbers were not chosen to be tidy;
 * they are the subject's own, and the reason they work is the reason a stochastic
 * matrix has an eigenvalue 1 at all.
 *
 * WHAT IS NOT CLAIMED. Absorbing and recurrent states, periodicity, chains with
 * more than two states, and the Perron–Frobenius theorem that makes the
 * two-state argument general are all absent. The node's `terms` named absorbing
 * and recurrent states and they are not here: with two states an absorbing one
 * makes the chain trivial, and the vocabulary without a third state would be a
 * list of words. `stochastic-processes` is the node above, and it is where time
 * becomes continuous.
 *
 * ── THE EIGHTH CONCEPT, AND THE OVERTURN THE SECTION BELOW ASKED FOR ──────
 *
 * `diagonalisation` is the fifty-sixth promotion, and it is the first in this
 * file taken against a refusal written in this file's own shipped `covers`
 * rather than in a comment. The section two below this one measured a ready
 * field with no unrefused node in it and said the next run owed an overturning
 * argument. This is that argument, and it is deliberately NOT the move this
 * file has used three times, because that section warned in advance that the
 * move would not be enough on its own.
 *
 * THE REFUSAL, STATED AS IT STOOD. `covers` declined "a diagonalisation, a
 * Jordan form and an SVD" by name, as each needing an answer that is itself a
 * matrix. The move that dissolved the same sentence for `gaussian-elimination`,
 * for `eigenvalues` and for `cayley-hamilton` is that the engine has no matrix
 * type, so every task asks for ONE ENTRY and the answer's shape is never what
 * gets asked for. Run on this concept it says an entry of PDⁿP⁻¹ is a number.
 *
 * AND THAT IS TRUE AND INSUFFICIENT, which is the whole reason this heading is
 * long. The sixth concept ALREADY reaches an entry of Aⁿ for a 2×2, with no P
 * anywhere, by the reduction A² = 5A − 4I; the seventh reaches the limiting
 * behaviour of Pⁿ through λ₂ with nothing diagonalised. So "an entry is a
 * number" would buy a third route to answers two concepts already give, and a
 * second route to the same entry is not a reason to author a concept. The
 * question the refusal really poses is what the diagonalisation ADDS, and it
 * has to be answered in things, not in restatements.
 *
 * THREE THINGS, AND NONE OF THEM IS REACHABLE FROM WHAT IS WRITTEN:
 *
 *   - THE COORDINATES. `eigenvalues` produces directions one at a time and
 *     never has two in hand at once. Taking both and asking for a given
 *     vector's two coordinates in them is a 2×2 solve nothing above asks for,
 *     and the answer is the first thing in this subject that is a PAIR fixed
 *     uniquely — against the eigenvector itself, which is a line of equally
 *     correct answers. The uniqueness is bought by a determinant, taken on a
 *     grid no other concept here builds.
 *   - WHICH PART OF A PARTICULAR START SURVIVES. This is the one the two
 *     difficulties above cannot touch. The reduction rule answers about the
 *     MATRIX Aⁿ and says nothing about a given v; the seventh concept answers
 *     about a RATE and not about what is decaying, and it gets away with no
 *     basis because a two-state gap totals zero and is therefore forced into
 *     one direction with nothing to choose. Here A⁵(5, −4) = 2·4⁵(1, 1) +
 *     3(1, −2) and the first component 2051 is 2·4⁵ + 3 — one term growing and
 *     one term that has not moved since the vector was written down. The
 *     integer hides the split and the coordinates show it.
 *   - WHETHER THERE ARE AXES AT ALL, which is a count and was RESERVED FOR
 *     THIS CONCEPT BY NAME. The sixth concept's last subgoal computes the
 *     direction counts of [[4, 1], [0, 4]] and [[4, 0], [0, 4]] — one and two —
 *     and then says in its own `detail` that what the count means for choosing
 *     a basis is `diagonalisation`, which is not written there. So this is a
 *     hand-off being taken up rather than a boundary being argued over, and it
 *     is also why the node needs `rank-nullity`: the count is the nullity of
 *     A − λI, and that is a dimension rather than an entry.
 *
 * WHAT IS NOT CLAIMED, AND THE LINE IS DRAWN AT P⁻¹. No worked example and no
 * task forms P⁻¹ or writes A as PDP⁻¹, and the omission is the honest half of
 * the overturn rather than a gap. The product of three matrices IS an answer
 * that is a matrix, which is the part of the old sentence that was right; what
 * this concept does instead is work in the coordinates throughout, which is
 * where the content was all along. The general n×n criterion, the algebraic
 * multiplicity against the geometric one, similar matrices as an equivalence
 * and the Jordan form the obstruction leads to are all absent — the node's
 * `terms` named multiplicity and similar matrices, and neither is here, since
 * with one repeated factor in a 2×2 the count is 1 or 2 and the vocabulary
 * would be words over a two-case check. `jordan-normal-form` is the node above
 * and it is where the obstruction becomes a form.
 *
 * THE RUNNING MATRIX IS INHERITED FOR THE SECOND CONCEPT RUNNING, and this time
 * BOTH of its directions come across rather than its polynomial: A = [[3, 1],
 * [2, 2]] has (1, 1) belonging to 4 and (1, −2) belonging to 1, and `eigenvalues`
 * already found each of them, by two different routes, in two of its three
 * points. So the first point of this concept computes nothing new at all before
 * its second subgoal, which is the cheapest opening any concept in this file has
 * had. The third point has to leave the matrix and the reason is mathematical:
 * A's two factors are DISTINCT, so its directions are automatically
 * independent and the question that point exists to ask is vacuous on it — the
 * same shape the sixth concept hit at the same position, and it borrows that
 * concept's two matrices rather than inventing a third pair.
 *
 * THE VECTOR WAS CHOSEN TO AVOID A COINCIDENCE, which is worth recording
 * because the obvious choices all have it. v = (5, −4) has coordinates (2, 3),
 * and 2 and 3 are neither of the two factors 4 and 1. Every smaller vector
 * tried gave a coordinate equal to a factor — (4, 1) gives (3, 1) and (3, 0)
 * gives (2, 1), both with a 1 that is also λ₂ — and a learner meeting
 * "coordinate 1, factor 1" in the first example has no way to see that the two
 * numbers are different kinds of thing.
 *
 * ── THE NINTH CONCEPT, AND THE QUESTION THE EIGHTH LEFT UNANSWERED ────────
 *
 * `spectral-theorem` is the ninth and it is the FIRST concept of this subject
 * that hangs off another concept of the eigenvalue branch rather than off
 * `eigenvalues` itself. Three siblings sit directly on the eigenvalue because
 * none of them uses another's output; this one uses the eighth's, and the edge
 * is the content rather than an ordering.
 *
 * THE EIGHTH PROMOTION LEFT A QUESTION IN WRITING AND THIS IS THE ANSWER. Its
 * header said the surviving half of this subject's `covers` refusal "no longer
 * names the spectral theorem, since that sentence listed three decompositions
 * and this promotion took one of them, but whether an ORTHONORMAL eigenbasis is
 * a fourth member of that sentence or a consequence of this concept is a
 * question nobody has written down."
 *
 * IT IS NEITHER, AND THAT IS WHY THE CONCEPT COULD BE WRITTEN. The usual
 * statement of the theorem is A = QΛQᵀ, which is a product of three matrices and
 * would be refused on exactly the ground the Jordan form and the SVD are still
 * refused on. What is authored is not that statement. Nothing here forms Q, and
 * `nothing in the concept forms Q, a transpose or an inverse` is an assertion in
 * tests/concepts-logic.mjs rather than a resolution, for the reason the eighth
 * concept's own P⁻¹ guard gives: the one sentence most tempting to add later is
 * "and so Qᵀ is the inverse", and adding it would make the withdrawn claim true
 * again in a change that reads as completing the material.
 *
 * NOR IS IT A CONSEQUENCE OF THE EIGHTH CONCEPT, and this is the half that had
 * to be argued rather than asserted, because the eighth's own header warned that
 * the shape argument is spent in this file and that the question would be what a
 * concept ADDS. Three things, and each one replaces a move the eighth concept
 * actually made:
 *
 *   - IT REPLACES A TEST WITH A STRONGER TEST ON THE SAME PAIR. The eighth
 *     concept's first point asks whether two invariant directions are axes at
 *     all and answers with the determinant of the matrix holding them as
 *     columns. Symmetry makes them PERPENDICULAR, which is one dot product
 *     coming out 0 — a fact the determinant cannot see either way. The old test
 *     still passes and is now the weaker of two.
 *   - IT REPLACES A SOLVE WITH A DIVISION. The eighth concept pays two equations
 *     and a subtraction for a vector's coordinates. Dot v with a perpendicular
 *     axis and the other coordinate's term is c₂ · 0, so c = (v · u)/(u · u) —
 *     one division, and normalising the axis removes the divisor too, which is
 *     what the word ORTHONORMAL in the theorem's statement is for.
 *   - IT REPLACES A CHECK WITH A GUARANTEE. The eighth concept's third point
 *     has to COUNT invariant directions because a repeated factor may supply
 *     one. A symmetric 2×2 cannot do that: the discriminant of a 2×2 is
 *     (a − d)² + 4bc, symmetry means c = b so the second term is 4b², and a sum
 *     of two squares is never negative and is zero only when a = d and b = 0 —
 *     a multiple of the identity, which the eighth concept itself showed has
 *     TWO directions. So the case that failed cannot occur.
 *
 * THE MATRIX THAT FAILED IS WHERE THE THIRD ARGUMENT GETS ITS TEETH, and it is
 * the eighth concept's own: B = [[4, 1], [0, 4]]. Its discriminant is zero and
 * it has one direction, which looks like a counterexample until you notice it
 * reaches a repeated factor through the PRODUCT bc being zero while b is not —
 * a route symmetry closes, since bc = b² vanishes only when b does. So the third
 * point names the hypothesis B breaks rather than proving a general theorem and
 * never mentioning it, and the task uses the general (a − d)² + 4bc rather than
 * the symmetric (a − d)² + 4b² precisely so the hypothesis stays visible inside
 * the expression.
 *
 * THE RUNNING MATRIX COULD NOT BE INHERITED FOR THE FIRST TIME IN FOUR
 * CONCEPTS, and the reason is the hypothesis: A = [[3, 1], [2, 2]] is not
 * symmetric. So the concept computes A = [[4, 2], [2, 7]] from scratch — factors
 * 3 and 8, directions (1, 2) and (2, −1) — and the old matrix comes back ONCE,
 * as the pair that FAILS the perpendicularity test at −1. That is not decoration:
 * a test whose answer is 0 on every matrix a learner is shown teaches a ritual,
 * so the second task runs the identical expression on the unsymmetric pair and
 * the two references are 0 and −1.
 *
 * THE COORDINATE COINCIDENCE THIS MATRIX HAS IS THE DIAGONAL, NOT THE FACTORS,
 * which is worth recording because it is a different near miss from the eighth
 * concept's. v = (21, 12) has coordinates (9, 6). The obvious smaller vector
 * (18, 1) gives (4, 7) — and 4 and 7 ARE the diagonal of A, so a learner meeting
 * "coordinate 4, entry 4" has nothing to tell them the two are different kinds
 * of thing. The eighth concept had to avoid a coordinate equal to a factor; the
 * test to apply is against every number the concept carries, not against one
 * list.
 *
 * WHAT THIS FILING COSTS, AND IT IS A COST RATHER THAN A CLEAN CALL. The
 * material exercises `inner-product-spaces` on every dot product it takes, so an
 * `encompasses` edge is owed — and there is nowhere to write it. This ontology
 * may not name a concept it does not contain, `vectors-and-independence` may not
 * name this one, and `MapArea.links` hard-codes `kind: 'prerequisite'` so it
 * carries the gate and not the credit. The consequence is concrete: a learner who
 * works through this concept has demonstrated the dot product and it will still
 * come due as though untouched. The filing is right for every other reason —
 * the theorem is about a symmetric GRID, its two dependents are matrix concepts,
 * and the concept it extends is here — so the edge is the price. It is asserted
 * as an absence in tests/atlas.mjs so that a later change adding `kind` to a
 * `links` entry has a test telling it what that unblocks.
 *
 * ── THE READY FIELD THIS PROMOTION LEAVES, AND THE YIELD IS SPLIT ─────────
 *
 * 208 map nodes, 102 authored, 19 areas, 17 subjects. THIRTEEN ready where there
 * were twelve, and the whole increase is this promotion's own yield: TWO of its
 * three dependents became ready, which is the second consecutive non-zero yield
 * after three zeroes.
 *
 *   - `quadratic-forms` needed only `spectral-theorem`. Ready.
 *   - `singular-value-decomposition` needed `spectral-theorem` and
 *     `least-squares`, the second authored at the forty-first. Ready.
 *   - `representation-theory` needed `spectral-theorem` and `group-actions`, and
 *     `group-actions` is an unwritten node of `abstract-algebra`. Not ready.
 *
 * AND THE TWO ARRIVALS ARE NOT IN THE SAME STATE, which has not happened before
 * and is the fact the next run needs. `singular-value-decomposition` is declined
 * BY NAME in this subject's shipped `covers` — "what is left of it is the Jordan
 * form and the SVD: each of those answers with a matrix and nothing here can ask
 * for one" — so it arrives ready and refused in one move, the state `eigenvalues`
 * and `diagonalisation` were both in before their overturns. `quadratic-forms`
 * is named in no refusal anywhere in this build.
 *
 * SO THE FIELD IS THE TEN UNCHANGED REFUSALS — `graphs-of-functions`,
 * `relations`, `linear-inequalities`, `complex-numbers`,
 * `supremum-and-completeness`, `constructions`, `non-euclidean-geometry`,
 * `word-problems`, `combinatorial-identities`, `sampling-and-bias` — plus
 * `jordan-normal-form`, `singular-value-decomposition` and `quadratic-forms`,
 * of which the first two are refused in this file and the third is not. ONE
 * unrefused candidate, so the next run does not owe an overturn, and the
 * ordinary ranking has only one entry to rank.
 *
 * `quadratic-forms` IS THEREFORE WHERE THE NEXT RUN SHOULD START, and the
 * ranking says so by having only one entry rather than by the candidate winning
 * on every factor. Its only `needs` is this concept, so filed here it strands
 * ZERO edges and is an ordinary `EDGES` entry — the cheapest shape there is, and
 * unseen since the fifty-fourth. It declares no `confusedWith`, no `exercises`
 * and no `encompasses`. It has ZERO dependents, which is the one factor pointing
 * the other way: the fifty-fourth established that cheapness and yield are
 * independent, and the fifty-fourth was itself the cheapest filing on the map and
 * bought nothing. So expect a zero-yield promotion and do not read the cheap
 * filing as a reason to expect otherwise. It is also a Krull anchor as of this
 * promotion, so taking it empties that slot a TENTH time.
 *
 * TWO THINGS TO SETTLE BEFORE WRITING IT, neither of which this run settles.
 * First, RULABILITY: a signature is a pair of COUNTS — how many of the
 * eigenvalues are positive and how many negative — and a count is a number, so
 * the shape looks right; but check whether the content is then merely "read the
 * signs of two numbers the previous concept computed", which would make the
 * concept that concept with a comparison in front of it. The candidate answer is
 * that a form is not handed to you as a matrix: ax² + 2bxy + cy² is an
 * expression, and recovering the symmetric grid from it is a move nothing above
 * makes. Second, THE BOUNDARY against `completing-the-square`, which is authored
 * in `rational-expressions` and does the one-variable case of exactly this —
 * whether a form is positive for every input is a discriminant question there
 * and an eigenvalue question here, and the two have to be told apart in the
 * material rather than in a header.
 *
 * `linear-algebra` IS AT FIVE NODES WITH FIFTEEN DEPARTURES — territory 20,
 * unchanged, and the NODE count is now EXACTLY the stub-floor literal. Nothing
 * binds, because the floor reads territory; but the sixteenth departure takes
 * the node count BELOW the literal, and `atlas-foundations.ts` says the answer
 * then is to MERGE the remnant into a neighbouring area rather than lower the
 * threshold. That is a decision about the learner-facing map and this promotion
 * raised it rather than acting on it — see the fifteenth-departure section in
 * atlas-structures.ts, which also answers the fourteenth's question about
 * whether the territory reading is still right, and the floor group in
 * tests/atlas.mjs, where the figure is `=== 0` rather than `>= 0` so the next
 * promotion out of that area goes red whatever else it does. Whoever hits that
 * red should raise the merge with a person and not patch the number.
 *
 * Its root set GREW from three to FOUR, by substitution twice — a sixth distinct
 * shape for that area and its second consecutive growth, which no other area has
 * had once. Krull's anchor slot emptied a NINTH time and the criterion was
 * forced again, returning `quadratic-forms` alone; armature.ts records one
 * correction the eighth turnover's prediction needed, and it generalises: writing
 * a concept changes the DEPTH of nodes two steps behind it, because the depth
 * measure's second clause is "and that one ready".
 *
 * ── THE READY FIELD THE FIFTY-SIXTH LEFT, SUPERSEDED BY THE SECTION ABOVE ──
 *
 * 209 map nodes, 101 authored, 19 areas, 17 subjects. TWELVE ready where there
 * were eleven, and the whole increase is this promotion's own yield: TWO of its
 * three dependents became ready at once, which ends three consecutive
 * zero-yield promotions and is the largest yield since the fifty-third.
 *
 *   - `spectral-theorem` needed `diagonalisation` and `inner-product-spaces`,
 *     the second already authored in `vectors-and-independence`. Ready.
 *   - `jordan-normal-form` needed `diagonalisation` and `cayley-hamilton`, the
 *     second authored by the fifty-fourth. Ready — so the fifty-fourth and the
 *     fifty-sixth between them unlocked it, neither alone.
 *   - `matrix-exponential` needed `diagonalisation` and `power-series`, and
 *     `power-series` is a node of `sequences-and-series` whose own `needs`
 *     (`convergence-tests`, `polynomial-functions`) are both unwritten. Not
 *     ready, and not one step from ready either.
 *
 * AND BOTH NEW ARRIVALS ARE UNDER NO RECORDED REFUSAL, which is the fact the
 * next run needs and which has not been true for four promotions. The ready set
 * is the ten unchanged refusals — `graphs-of-functions`, `relations`,
 * `linear-inequalities`, `complex-numbers`, `supremum-and-completeness`,
 * `constructions`, `non-euclidean-geometry`, `word-problems`,
 * `combinatorial-identities`, `sampling-and-bias` — plus those two. So the next
 * run does NOT owe an overturn. It owes the ordinary ranking, and the ordinary
 * ranking is between two nodes of ONE area for the first time since the
 * fifty-third.
 *
 * BUT READ THE HOST FILE BEFORE PLANNING EITHER, because this file is exactly
 * where the fifty-third went wrong about its own yield. `spectral-theorem` is a
 * DECOMPOSITION and the surviving half of this subject's `covers` refusal
 * declines "the Jordan form and the SVD" by name — it no longer names the
 * spectral theorem, since that sentence listed three decompositions and this
 * promotion took one of them, but whether an ORTHONORMAL eigenbasis is a
 * fourth member of that sentence or a consequence of this concept is a question
 * nobody has written down. `jordan-normal-form` IS named in it, plainly, so
 * that one needs an overturn and the shape argument is spent (see the advice
 * below). Neither of those is a recorded refusal and both are in the host file,
 * which is the distinction that cost the fifty-third a correction.
 *
 * `linear-algebra` is at SIX nodes with fourteen departures — territory 20,
 * unchanged, but the NODE count is now within one of the stub-floor literal for
 * the first time. Its root set GREW from one to THREE
 * ({`spectral-theorem`, `jordan-normal-form`, `matrix-exponential`}), a fifth
 * distinct shape for that area and the first time a departure from it has
 * produced more roots than it consumed: two arrived by substitution and
 * `matrix-exponential` arrived because the departing node was its last in-area
 * prerequisite. Krull's anchor slot emptied an EIGHTH time and the `because`
 * decided the refill for the first time, the distance criterion having returned
 * two candidates exactly as the seventh turnover predicted. See armature.ts,
 * which also records the one entry that prediction got wrong.
 *
 * WHAT THIS PROMOTION LEAVES AS ADVICE RATHER THAN MEASUREMENT. The overturn
 * above is a template and the template is: a refusal phrased as "the answer is
 * the wrong SHAPE" is attacked by naming what the concept ADDS, not by pointing
 * at the engine again. Three sections of this file have now dissolved the same
 * sentence by the shape argument and the fourth could not, because by then two
 * concepts already delivered what the shape argument would have bought. The
 * remaining half of that sentence covers the Jordan form and the SVD, and
 * whoever comes for either of those should expect the same: the shape argument
 * is spent in this file, and the question will be what the decomposition adds
 * that `diagonalisation` and `cayley-hamilton` do not already give.
 *
 * ── THE READY FIELD THE FIFTY-FIFTH LEFT, SUPERSEDED BY THE SECTION ABOVE ──
 *
 * 210 map nodes, 100 authored, 19 areas, 17 subjects. ELEVEN ready where there
 * were twelve: this promotion spent `markov-chains` and made NOTHING ready, its
 * only dependent `stochastic-processes` needing `central-limit-theorem` as well.
 * So the yield is ZERO for the second promotion running and the fifth time
 * overall — and for the second time it was the cheapest-looking candidate that
 * bought nothing.
 *
 * AND NOT ONE OF THE ELEVEN IS UNREFUSED, which is the fact the next run needs
 * and which has only been true once before, at the fifty-second. The ready set
 * is now exactly the recorded refusal list plus `diagonalisation`:
 * `graphs-of-functions`, `relations`, `linear-inequalities`, `complex-numbers`,
 * `supremum-and-completeness`, `constructions`, `non-euclidean-geometry`,
 * `word-problems`, `combinatorial-identities`, `sampling-and-bias` — and
 * `diagonalisation`, refused by THIS subject's shipped `covers`, which declines
 * "a diagonalisation, a Jordan form and an SVD" by name as each answering with
 * matrices. Only the eigenvalue half of that sentence was ever overturned.
 * tests/atlas.mjs asserts that equality by name in the fifty-fifth's group, so a
 * green suite means the field is still empty and a red one means it has moved —
 * which is cheaper than rebuilding the tree.
 *
 * SO THE NEXT RUN OWES AN OVERTURNING ARGUMENT, and the honest place to start is
 * `diagonalisation`: three dependents (`spectral-theorem`,
 * `jordan-normal-form`, `matrix-exponential`), one stranded edge (`rank-nullity`,
 * in `vectors-and-independence`), and a refusal in this file that this file has
 * now dissolved three times by the same move — the engine has no matrix type, so
 * the answer's shape is never what gets asked for, and an entry of PDⁿP⁻¹ is a
 * number. TWO DIFFICULTIES TO FACE RATHER THAN INHERIT. First, the sixth concept
 * already reaches an entry of Aⁿ for a 2×2 with no P at all, so the boundary
 * question is what the diagonalisation ADDS, and the answer has to be more than
 * a second route to the same entry — the eigenbasis as a change of coordinates
 * in which the map is two independent scalings is the candidate. Second, this
 * concept now reaches Pⁿ's limiting behaviour through λ₂ without diagonalising
 * anything, which narrows the gap further. Both are arguments a run can make;
 * neither is made here.
 *
 * `linear-algebra` is unchanged at SEVEN nodes with thirteen departures, this
 * promotion having come out of `probability` instead — which is at SEVEN nodes
 * with nine departures and NO `departed` array, two of headroom on the nodes
 * alone. The fifty-first set the deadline at six nodes and this promotion made
 * that the next one, so whoever promotes out of `probability` next declares
 * `departed` there. Its root set SHRANK from three to two
 * ({`continuous-distributions`, `law-of-large-numbers`}), and that shrink
 * FALSIFIED the forty-eighth promotion's rule — see the fifty-fifth's group in
 * tests/atlas.mjs, which computes both.
 *
 * ── THE READY FIELD THE FIFTY-FOURTH LEFT, SUPERSEDED BY THE SECTION ABOVE ─
 *
 * 211 map nodes, 99 authored, 19 areas, 17 subjects. TWELVE ready where there
 * were thirteen: this promotion spent `cayley-hamilton` and made NOTHING ready,
 * `jordan-normal-form` being its only dependent and needing `diagonalisation`
 * as well. So the yield is ZERO, which is the fourth time and is independent of
 * how cheap a promotion was — this was the cheapest filing available and bought
 * nothing. The dependent count was an upper bound of one and the realisation is
 * nought.
 *
 * TWO UNREFUSED CANDIDATES ARE LEFT and both are the fifty-third's yield rather
 * than this one's, so the next run still does not owe an overturning argument:
 *
 *   - `diagonalisation` — BUT READ THE `covers` ABOVE BEFORE PLANNING IT. The
 *     fifty-third's header lists it as unrefused and that is wrong in the one
 *     way the refusal set is routinely wrong: a refusal can live in the HOST
 *     file where no ready-field header mentions it, and this subject's shipped
 *     `covers` declines "a diagonalisation, a Jordan form and an SVD" by name as
 *     each answering with matrices. That half was NOT overturned at the
 *     fifty-third and is not overturned here. Whether the one-entry move
 *     dissolves it a fourth time is a real question — an entry of Aⁿ computed
 *     as PDⁿP⁻¹ is a number — but it is an overturn and has to be argued as
 *     one, and the honest difficulty is that this concept now reaches an entry
 *     of Aⁿ for a 2×2 without any P at all. Three dependents
 *     (`spectral-theorem`, `jordan-normal-form`, `matrix-exponential`), strands
 *     one (`rank-nullity`, in `vectors-and-independence`).
 *   - `markov-chains` — under no refusal anywhere, plainly rulable (a two-step
 *     transition probability and a steady-state share are numbers), ONE
 *     dependent (`stochastic-processes`). Its cost is the one factor 2 measured
 *     as stranded `needs` misses: it declares `exercises: ['eigenvalues']`, and
 *     a credit edge whose ends sit in two ontologies is expressible NOWHERE,
 *     since `links` hard-codes `kind: 'prerequisite'`. Filed in
 *     `chance-and-events`, where its prerequisite `conditional-probability`
 *     lives, that edge is dropped in silence. Filed HERE, where `eigenvalues`
 *     lives, the credit edge is an ordinary `EDGES` entry and the probability
 *     prerequisite becomes a `links` entry instead. The precedent is in the
 *     heading three above this one: `gaussian-elimination` was filed with its
 *     credit edge rather than against it. Decide that before writing anything.
 *
 * The ten refusals are untouched and still bind: `graphs-of-functions`,
 * `relations`, `linear-inequalities`, `complex-numbers`,
 * `supremum-and-completeness`, `constructions`, `non-euclidean-geometry`,
 * `word-problems`, `combinatorial-identities`, `sampling-and-bias`.
 *
 * `linear-algebra` is at SEVEN nodes with thirteen departures, so fifteen of
 * headroom against a floor of five — unchanged, since a departure moves a name
 * from `nodes` into `departed` and the floor reads the two together. Its root
 * set SHRANK from {`diagonalisation`, `cayley-hamilton`} to
 * {`diagonalisation`}, which is the fourth distinct shape this one area has
 * produced and the second shrink: the departing node was a root itself, and its
 * only dependent `jordan-normal-form` still names `diagonalisation` inside the
 * area, so nothing was substituted in.
 *
 * ── THE READY FIELD THE FIFTY-THIRD LEFT, SUPERSEDED BY THE SECTION ABOVE ─
 *
 * 212 map nodes, 98 authored, 19 areas, 17 subjects. THIRTEEN ready where
 * there were eleven, and the number is the smaller half of what moved: this
 * promotion spent `eigenvalues` and made THREE nodes ready — `diagonalisation`
 * (needs `rank-nullity`, written), `cayley-hamilton` (needs nothing else at
 * all) and `markov-chains` (needs `conditional-probability`, written). No
 * earlier promotion has made three; the record was two, at the forty-fifth.
 *
 * AND NONE OF THE THREE IS UNDER A RECORDED REFUSAL, which is the fact that
 * matters more than the count. The field was EMPTY — every ready node refused —
 * and it now holds three unrefused candidates, so the next run does not owe an
 * overturning argument at all. The eleven refusals are untouched and still
 * bind: `graphs-of-functions`, `relations`, `linear-inequalities`,
 * `complex-numbers`, `supremum-and-completeness`, `constructions`,
 * `non-euclidean-geometry`, `word-problems`, `combinatorial-identities`,
 * `sampling-and-bias` — ten, `eigenvalues` having been the eleventh and having
 * left the list by being written rather than by being re-refused.
 *
 * WHERE TO START, AND IT IS A JUDGEMENT THIS RUN DELIBERATELY DOES NOT MAKE.
 * `cayley-hamilton` is the cheapest filing on the map: its only `needs` is this
 * concept, so filed here it strands ZERO edges and is an ordinary `EDGES` entry
 * — the shape nothing has managed since the fifty-first. `diagonalisation`
 * strands one (`rank-nullity`, in `vectors-and-independence`) and unlocks three
 * further nodes. `markov-chains` strands one and would be a third concept of
 * `chance-and-events`. What a run picking between them owes is a rulability
 * read FIRST, before any authoring: `cayley-hamilton`'s content is that a
 * matrix satisfies its own characteristic polynomial, and "verify that
 * A² − 5A + 4I is the zero matrix" asks for an answer that IS a matrix, which
 * is the disjunct of the old `covers` refusal that this promotion did NOT
 * overturn. Asking instead for one ENTRY of A² − 5A + 4I is the move this whole
 * subject is built on and it does appear to settle it — but that is an argument
 * for the next run to make in its own words rather than inherit from this
 * paragraph.
 *
 * `linear-algebra` is at EIGHT nodes with twelve departures, so fifteen of
 * headroom against a floor of five — unchanged by this promotion, since a
 * departure moves a node from `nodes` into `departed` and the floor reads the
 * two together. Its area root set SPLIT from the sole root {`eigenvalues`} to
 * {`diagonalisation`, `cayley-hamilton`}, the second time that area has had a
 * sole root promoted out from under it.
 */

import type { Concept, ConceptEdge, ConceptOntology, Subject } from './types'

const subject: Subject = {
  id: 'matrices-and-determinants',
  name: 'Matrices and determinants',
  covers:
    'A matrix as a linear map, multiplication as composition, the determinant, when a map can ' +
    'be undone, and which directions it leaves alone. Entries are the unit of work throughout — ' +
    'the engine has no matrix type, so every question asks for one number. THE EIGENVALUE IS ' +
    'WRITTEN, which is the sentence this subject has had to withdraw: it used to decline both ' +
    'the eigenvalue and every decomposition together, as each needing "an answer that is itself ' +
    'a matrix, or a polynomial solved". The decomposition half has now gone the same way for ' +
    'ONE of its three, and what is left of it is the Jordan form and the SVD: each of those ' +
    'answers with a matrix and nothing here can ask for one. AND THE ORTHONORMAL EIGENBASIS IS ' +
    'NOT A FOURTH MEMBER OF THAT SENTENCE, which is the question the eighth promotion left ' +
    'open and this one has to answer in order to write the ninth concept. The usual statement ' +
    'of the spectral theorem is A = QΛQᵀ, which is a product of three matrices and would be ' +
    'refused here on the same ground as the other two. What is written is not that statement: ' +
    'it is that a SYMMETRIC grid has two invariant directions meeting at a right angle, which ' +
    'is one dot product coming out 0; that a coordinate in perpendicular axes is therefore one ' +
    'division — (v · u)/(u · u) — where the diagonalisation needed a 2×2 solve; and that the ' +
    'axes can never fail to exist, because a 2×2\'s discriminant is (a − d)² + 4bc and ' +
    'symmetry turns the second term into a square. Every one of those answers is a number, and ' +
    'Q is never formed. THE DIAGONALISATION IS WRITTEN, ' +
    'and not as an answer that is a matrix — the two invariant directions are taken as AXES, a ' +
    'vector gets two coordinates in them by one 2×2 solve, and applying the map multiplies each ' +
    'coordinate by its own factor and mixes nothing — so a component of the FIFTH image of a ' +
    'vector is one factor raised to the fifth, written down in one go rather than ground out a ' +
    'power at a time. Whether those axes exist at all is a ' +
    'COUNT: the directions belonging to a repeated factor are what A − λI sends to the origin, ' +
    'two of them give a basis and one gives none, and [[4, 1], [0, 4]] and [[4, 0], [0, 4]] ' +
    'differ there while agreeing on every eigenvalue. The eigenvalue half does not: an eigenvalue is ' +
    'a NUMBER, the quadratic it solves has its two coefficients read straight off the grid, and ' +
    'the direction belonging to it is fixed by one equation in two unknowns. AND THE LAW THE ' +
    'MATRIX CANNOT ESCAPE is written too: a matrix satisfies its own characteristic polynomial, ' +
    'which turns that polynomial into a rule for lowering a power and raises the question of ' +
    'the SHORTEST law a given matrix obeys. That sits inside the withdrawn sentence rather than ' +
    'outside it — the degree of a minimal polynomial is a number, and for a 2×2 it is 1 exactly ' +
    'for the scalar multiples of the identity — while the FORM such a polynomial picks out is ' +
    'still a matrix and still out of reach. AND THE PROCESS THAT FORGETS ITS OWN HISTORY is ' +
    'written here as well, which is the one concept of this subject that does not begin with a ' +
    'matrix somebody handed you: a transition matrix is a grid of conditional probabilities ' +
    'whose every ROW totals 1 and whose columns need not total anything, a multi-step ' +
    'probability is one entry of a power of it, the long-run shares are the row the matrix ' +
    'leaves alone — an eigenvector for the 1 that every such matrix is guaranteed, and a LEFT ' +
    'one, since a distribution multiplies from that side — and how fast an arbitrary start ' +
    'reaches them is the OTHER eigenvalue, read off the diagonal with nothing solved. The ' +
    'probability it rests on is not claimed here: conditioning is written as ' +
    '`conditional-probability` in `chance-and-events` and reaches this subject as a ' +
    'prerequisite. Row reduction is ' +
    'written, but not here — with no grid to display it is three equations, so it is authored ' +
    'as `gaussian-elimination` in `expressions-and-equations` and reaches this subject as the ' +
    'prerequisite of the determinant rather than as a concept of it.',
  medium: 'theorem',
  facetName: 'Concept',
  facetDoes: 'Which concept the statement has to be about.',
}

const CONCEPTS: Concept[] = [
  {
    id: 'matrices-and-maps',
    name: 'Matrices as linear maps',
    subjectId: subject.id,
    scope: {
      id: 'matrices-and-maps',
      label: 'Matrices as linear maps',
      hint: 'matrix linear transformation columns image basis vectors',
      match: /\b(matri(x|ces)|linear (map|transformation)|column space|image of a map|basis vector)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'apply-a-matrix',
        statement:
          'Apply a matrix to a vector, read its columns as the images of the basis vectors, and ' +
          'say what linearity buys.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'the-columns-are-where-the-basis-goes',
        conceptId: 'matrices-and-maps',
        statement:
          'The columns of a matrix are not an arbitrary arrangement: column j is exactly where ' +
          'the jth basis vector lands. Once you know that, you can read a matrix off a picture ' +
          'of the map and write one down without computing anything.',
        position: 1,
        automaticityTarget: 20_000,
        workedExample: {
          problem: 'A = [[2, −1], [3, 4]]. Find the first component of A·e₁, where e₁ = (1, 0).',
          subgoals: [
            {
              label: 'Apply the rule',
              detail: 'The first component is 2·1 + (−1)·0 = 2.',
              socratic:
                'The first component of the output is built out of the first row of A — that is ' +
                '(2, −1) — and the two entries of e₁. Which two products go into it, and what ' +
                'does each one come to?',
            },
            {
              label: 'Notice what came back',
              detail:
                'A·e₁ = (2, 3), which is the first COLUMN of A. Nothing was computed that was ' +
                'not already written down — multiplying by e₁ selects a column.',
              socratic:
                'The second row gives 3·1 + 4·0 = 3 by the same route, so A·e₁ = (2, 3). Look ' +
                'back at how A was written down — where has that pair of numbers already ' +
                'appeared, and what does that tell you about what the multiplication did?',
            },
            {
              label: 'Why this is the useful fact',
              detail:
                'It runs backwards. If you know a map sends (1,0) to (2,3) and (0,1) to (−1,4), ' +
                'the matrix is [[2,−1],[3,4]] with no further work. Every matrix you will ever ' +
                'write down is built this way.',
              socratic:
                'A·e₁ handed back column 1, and the same argument makes A·e₂ hand back column 2. ' +
                'So suppose nobody gives you A — only that the map sends (1, 0) to (2, 3) and ' +
                '(0, 1) to (−1, 4). How much of A can you write down, and how much arithmetic ' +
                'does it take?',
            },
          ],
          answer: '2 — the first entry of the first column',
        },
      },
      {
        id: 'a-matrix-respects-addition-and-scaling',
        conceptId: 'matrices-and-maps',
        statement:
          'A(u + v) = Au + Av, and A(cu) = c·Au. That is the whole definition of linear, and it ' +
          'is what makes the columns enough — every vector is a combination of basis vectors, so ' +
          'knowing where those go determines everything.',
        position: 2,
        workedExample: {
          problem:
            'A = [[2, −1], [3, 4]], u = (1, 2), v = (3, −1). Find the first component of A(u + v).',
          subgoals: [
            {
              label: 'Add the vectors first',
              detail: 'u + v = (4, 1).',
              socratic:
                'A(u + v) feeds one vector into A, and you have been handed two. What is the ' +
                'single vector that goes in, and what do you have to do to u and v to get it?',
            },
            {
              label: 'Apply A to the sum',
              detail: 'First component: 2·4 + (−1)·1 = 8 − 1 = 7.',
              socratic:
                'So (4, 1) is what goes in, and only the first component of the output was ' +
                'asked for. Which part of A does that one component depend on, and what does ' +
                'it come to?',
            },
            {
              label: 'Check it the other way',
              detail:
                'Au has first component 2·1 − 2 = 0; Av has 2·3 + 1 = 7. Their sum is 7 — the ' +
                'same answer. That it agrees is linearity; that it was cheaper the first way is ' +
                'why linearity is worth having.',
              socratic:
                'There was a second route: push u and v through A separately and add afterwards. ' +
                'Its first components are 0 and 7, so it lands on 7 as well. Was that agreement ' +
                'a coincidence of these particular numbers, or something you could have counted ' +
                'on before working out either side?',
            },
          ],
          answer: '7',
        },
      },
      {
        id: 'the-image-is-the-span-of-the-columns',
        conceptId: 'matrices-and-maps',
        statement:
          'Everything a matrix can reach is a combination of its columns. So the image is their ' +
          'span, and a matrix whose columns are dependent reaches less than its size suggests.',
        position: 3,
        workedExample: {
          problem:
            'With A = [[2, −1], [3, 4]], find the first component of 2·(column 1) + 3·(column 2).',
          subgoals: [
            {
              label: 'Take the combination',
              detail: 'First components of the columns are 2 and −1, so 2·2 + 3·(−1) = 4 − 3 = 1.',
              socratic:
                'Only the first component of the combination was asked for, so most of A plays ' +
                'no part in it. Which two entries does it depend on, and what does weighting ' +
                'those two by 2 and 3 come to?',
            },
            {
              label: 'What vector produced it',
              detail:
                'This is A applied to (2, 3) — combining the columns with weights 2 and 3 is the ' +
                'same as feeding in the vector (2, 3). Those are two descriptions of one ' +
                'operation.',
              socratic:
                'Column 1 is A·e₁ and column 2 is A·e₂, so what you just formed is 2·A·e₁ + ' +
                '3·A·e₂ — two outputs of A, scaled and then added. The previous point established ' +
                'that A respects exactly those two operations. What single vector, fed in once, ' +
                'would have produced the same result?',
            },
            {
              label: 'And when the image is smaller',
              detail:
                'Here the columns point in different directions, so together they reach the whole ' +
                'plane. Had column 2 been a multiple of column 1, every output would lie on a ' +
                'single line however the weights were chosen — which is what a zero determinant ' +
                'will turn out to mean.',
              socratic:
                'Nothing in that argument used the particular weights 2 and 3 — any pair of ' +
                'weights is some input vector, so every output of A whatsoever is a combination ' +
                'of these two columns. Now suppose column 2 had instead been (−4, −6), which is ' +
                '−2 times column 1. What can A still reach, and what decides how much that is?',
            },
          ],
          answer: '1',
        },
      },
    ],
  },

  {
    id: 'matrix-multiplication',
    name: 'Matrix multiplication',
    subjectId: subject.id,
    scope: {
      id: 'matrix-multiplication',
      label: 'Matrix multiplication',
      hint: 'matrix multiplication composition associative noncommutative row by column',
      match: /\b(matrix multiplication|row by column|noncommutativ\w+|associativ\w+|product of matrices|composition of maps)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'multiply-matrices',
        statement:
          'Compute an entry of a product, and say why the order matters and the grouping does ' +
          'not.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'row-against-column',
        conceptId: 'matrix-multiplication',
        statement:
          'Entry (i, j) of AB is row i of A against column j of B, multiplied term by term and ' +
          'added. The rule looks arbitrary until you see it is composition: it is A applied to ' +
          'the jth column of B.',
        position: 1,
        automaticityTarget: 25_000,
        workedExample: {
          problem: 'A = [[2, −1], [3, 4]], B = [[5, 0], [3, 1]]. Find entry (1,1) of AB.',
          subgoals: [
            {
              label: 'Take row 1 of A and column 1 of B',
              detail: 'Row 1 of A is (2, −1). Column 1 of B is (5, 3).',
              socratic:
                'The entry asked for is (1,1), and its two indices do not do the same job — one ' +
                'of them points into A and the other into B. Which part of A does the first ' +
                'index pick out, which part of B does the second, and which four of these eight ' +
                'entries are therefore the only ones in play?',
            },
            {
              label: 'Multiply term by term and add',
              detail: '2·5 + (−1)·3 = 10 − 3 = 7.',
              socratic:
                'Row 1 of A gave (2, −1) and column 1 of B gave (5, 3), and what has to come out ' +
                'of those four numbers is one entry. There is more than one way to pair them off ' +
                '— which pairing is the right one, what happens to each pair, and what does the ' +
                'entry come to?',
            },
            {
              label: 'Why that is composition',
              detail:
                'Column 1 of B is where B sends e₁. Applying A to it gives where AB sends e₁ — ' +
                'which, by the columns rule, is column 1 of AB. The row-by-column recipe is a ' +
                'consequence of "do B, then do A", not a separate definition to memorise.',
              socratic:
                'By the columns rule, the (5, 3) you took out of B is where B sends e₁ — and ' +
                '2·5 + (−1)·3 is exactly how you would have found the first component of ' +
                'A·(5, 3). So follow e₁ through B and then through A: where does it land, which ' +
                'column of AB is that, and what does it say about where the row-against-column ' +
                'recipe comes from?',
            },
          ],
          answer: '7',
        },
      },
      {
        /**
         * `matrix-order-matters`, not `the-order-matters`.
         *
         * The functions subject already owns that id, on the point about
         * f(g(x)) against g(f(x)) — which is the same mathematical fact, since
         * matrix multiplication IS composition. Reusing the id would have been
         * tempting for exactly that reason and is a bug: point ids are global,
         * so `tasksForPoint` would have returned both subjects' tasks and
         * `ontologyForPoint` would have answered with whichever came first.
         * Caught by `pointIdCollisions`.
         */
        id: 'matrix-order-matters',
        conceptId: 'matrix-multiplication',
        statement:
          'AB and BA are different matrices, usually. Composition is not commutative — doing B ' +
          'then A is not doing A then B — and matrices inherit that exactly.',
        position: 2,
        automaticityTarget: 25_000,
        workedExample: {
          problem: 'Same A and B. Find entry (1,1) of BA, and compare with AB.',
          subgoals: [
            {
              label: 'Now B supplies the row',
              detail: 'Row 1 of B is (5, 0). Column 1 of A is (2, 3).',
              socratic:
                'Entry (1,1) of AB came from row 1 of A against column 1 of B. Nothing about the ' +
                'rule changes for BA — what changes is which matrix is standing where. Which of A ' +
                'and B supplies the row this time, which supplies the column, and what are the ' +
                'four numbers that end up in play?',
            },
            {
              label: 'Multiply and add',
              detail: '5·2 + 0·3 = 10.',
              socratic:
                'The row is (5, 0) and the column is (2, 3). One of those four numbers makes half ' +
                'of the arithmetic vanish before you do it — which pairing does the rule call for, ' +
                'which product drops out, and what does entry (1,1) of BA come to?',
            },
            {
              label: 'Compare',
              detail:
                'Entry (1,1) is 7 in AB and 10 in BA. One entry differing is enough to prove the ' +
                'two products are different matrices — no need to compute the rest.',
              socratic:
                'So AB has 7 in position (1,1) and BA has 10, and between the two products that ' +
                'is one entry each — six of the eight are still uncomputed. What has that single ' +
                'disagreement already settled about AB and BA, and is there any arithmetic still ' +
                'outstanding that could unsettle it?',
            },
          ],
          answer: '10, against 7 the other way round',
        },
      },
      {
        id: 'grouping-does-not-matter',
        conceptId: 'matrix-multiplication',
        statement:
          '(AB)C = A(BC), always. Associativity is free: both sides mean "do C, then B, then A", ' +
          'and composition of functions never cared how you bracketed it.',
        position: 3,
        workedExample: {
          problem:
            'A = [[2, −1], [3, 4]], B = [[5, 0], [3, 1]], C = column (1, 2). Find the first ' +
            'component of A(BC).',
          subgoals: [
            {
              label: 'Innermost first',
              detail: 'BC = (5·1 + 0·2, 3·1 + 1·2) = (5, 5).',
              socratic:
                'A(BC) brackets B with C and leaves A outside, and C is a single column rather ' +
                'than a second square matrix. Which of the two available products does that ' +
                'bracketing put first, what shape does it return, and what are its components?',
            },
            {
              label: 'Then apply A',
              detail: 'First component: 2·5 + (−1)·5 = 10 − 5 = 5.',
              socratic:
                'BC came out as the column (5, 5), so what is left is A against a single ' +
                'column — the same row-against-column move as before, with A now supplying the ' +
                'row. The problem asks for the first component only: which row of A is therefore ' +
                'the only one in play, and what does that component come to?',
            },
            {
              label: 'And the other grouping',
              detail:
                'AB has first row (7, −1), so (AB)C gives 7·1 + (−1)·2 = 5. The same, as it must ' +
                'be — and note the arithmetic was genuinely different, which is why associativity ' +
                'is a theorem rather than an observation.',
              socratic:
                'Regroup it as (AB)C instead. You already found 7 in position (1,1) of AB, and ' +
                'its first row is (7, −1), so this route multiplies two matrices first and meets ' +
                'C only at the end — genuinely different arithmetic from the route you just took. ' +
                'What does the first component come to this time, and given that one disagreeing ' +
                'entry was enough to separate AB from BA, what would it take to settle that the ' +
                'two groupings agree every time rather than merely here — one matching component, ' +
                'or something that is not arithmetic at all?',
            },
            {
              label: 'Why it is worth knowing',
              detail:
                'It is what lets you choose the cheap order. A(BC) here multiplied a matrix by a ' +
                'vector twice; (AB)C multiplied two matrices and then hit a vector. For large ' +
                'matrices that choice is the difference between feasible and not.',
              socratic:
                'Both routes landed on the same number, so the bracketing is yours to choose — ' +
                'and the two were not equally cheap. Count what each one actually did: A(BC) hit ' +
                'a column with a matrix twice, while (AB)C built a full 2×2 product first and hit ' +
                'a column once. At this size the difference is nothing. What happens to it when A ' +
                'and B are 1000×1000 and C is still one column, and what does that make ' +
                'associativity worth having?',
            },
          ],
          answer: '5',
        },
      },
    ],
  },

  {
    id: 'determinant',
    name: 'The determinant',
    subjectId: subject.id,
    scope: {
      id: 'determinant',
      label: 'The determinant',
      hint: 'determinant volume scaling singular cofactor expansion',
      match: /\b(determinant|det\b|singular matrix|volume scaling|cofactor)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'compute-and-read-a-determinant',
        statement:
          'Compute a 2×2 determinant and say what its value, and particularly its vanishing, ' +
          'tells you about the map.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'ad-minus-bc',
        conceptId: 'determinant',
        statement:
          'For [[a, b], [c, d]] the determinant is ad − bc. The minus sign is not decoration: it ' +
          'is what makes the result SIGNED, so the determinant records whether the map flipped ' +
          'orientation as well as how much it stretched.',
        position: 1,
        automaticityTarget: 15_000,
        workedExample: {
          problem: 'Find the determinant of [[2, −1], [3, 4]].',
          subgoals: [
            {
              label: 'Apply the rule',
              detail: 'ad − bc = 2·4 − (−1)·3 = 8 + 3 = 11.',
              socratic:
                'In ad − bc, a and d are the pair sitting on the diagonal and b and c are the ' +
                'two off it — here that is 2 and 4 against −1 and 3. One of those four entries ' +
                'is already negative, so the minus sign in the rule will not do to it what it ' +
                'looks like it does. Which two products does the rule call for, what does ' +
                'subtracting the second one actually do to the first, and what does the ' +
                'determinant come to?',
            },
            {
              label: 'Read the size',
              detail:
                'A unit square has area 1; its image under this map has area 11. The determinant ' +
                'is the factor every area is multiplied by, anywhere in the plane.',
              socratic:
                '11 on its own is just a number, so put it next to something with units. The ' +
                'columns rule says e₁ lands on (2, 3) and e₂ on (−1, 4), so the unit square ' +
                'those two basis vectors span — area 1 — is sent to the parallelogram built on ' +
                'the two columns, and that parallelogram\'s area comes out as 11. A linear map ' +
                'treats no part of the plane differently from any other. What does that make ' +
                'the determinant a measure of, and is what you have just read off a fact about ' +
                'that one square or about every region at once?',
            },
            {
              label: 'Read the sign',
              detail:
                'Positive, so orientation is preserved — anticlockwise stays anticlockwise. A ' +
                'negative determinant would mean the map reflects, and |det| would still be the ' +
                'area factor.',
              socratic:
                '11 came out positive, but nothing in ad − bc forces that: write the same two ' +
                'columns down in the other order, as [[−1, 2], [4, 3]], and the rule returns ' +
                '−11. That map sends the unit square to the same parallelogram, so it stretches ' +
                'area by exactly as much, and no area is negative — so size cannot be all the ' +
                'determinant is recording. Take a pair of vectors that turn anticlockwise and ' +
                'push them through each of the two maps in turn: what happens to that turning ' +
                'in the second case that does not happen in the first, and when a determinant ' +
                'does come out negative, what is left of it that still gives you the area ' +
                'factor?',
            },
          ],
          answer: '11',
        },
      },
      {
        id: 'zero-means-collapse',
        conceptId: 'determinant',
        statement:
          'det = 0 exactly when the map crushes the plane onto a line or a point. That is the ' +
          'single most useful thing the determinant says, and every other "is it invertible" ' +
          'test is equivalent to it.',
        position: 2,
        workedExample: {
          problem: 'Find the determinant of [[2, 4], [1, 2]], and say what it means.',
          subgoals: [
            {
              label: 'Compute',
              detail: '2·2 − 4·1 = 4 − 4 = 0.',
              socratic:
                'The rule has not changed: ad − bc, with a and d the pair on the diagonal and b ' +
                'and c the two off it — here 2 and 2 against 4 and 1. Nothing is negative this ' +
                'time, so the subtraction does exactly what it looks like it does. What are the ' +
                'two products, and what is left when you take the second away from the first?',
            },
            {
              label: 'Look at the columns',
              detail:
                'They are (2, 1) and (4, 2), and the second is twice the first. The columns are ' +
                'dependent, so their span is a line rather than the plane.',
              socratic:
                'Set the determinant aside for a moment and read the matrix the way the columns ' +
                'rule reads it: e₁ lands on (2, 1), e₂ lands on (4, 2), and everything the map ' +
                'reaches is what those two columns span between them. Two vectors span the whole ' +
                'plane only when neither one is a multiple of the other. Hold (2, 1) and (4, 2) ' +
                'side by side and compare them entry by entry — then say how much of the plane ' +
                'the pair can reach: all of it, or something smaller, and if smaller, what shape ' +
                'is that?',
            },
            {
              label: 'Connect the two',
              detail:
                'Everything this matrix reaches lies on the line through (2, 1). Area is scaled ' +
                'by 0 because the image has no area at all. The determinant vanishing and the ' +
                'columns being dependent are the same fact.',
              socratic:
                'You now have two readings of the same matrix, arrived at independently: the ' +
                'rule returned 0, and the columns reach no further than the line through (2, 1). ' +
                'The last point established what a determinant measures — the factor every area ' +
                'is multiplied by — and a line, however long, encloses no area whatever. Put ' +
                'those together and the two readings stop being a coincidence: given where this ' +
                'map sends the unit square, what value was the rule never going to be able to ' +
                'return, and is the vanishing determinant a separate piece of evidence for the ' +
                'collapse or another way of stating it?',
            },
          ],
          answer: '0 — the map collapses the plane onto a line',
        },
      },
      {
        id: 'the-determinant-multiplies',
        conceptId: 'determinant',
        statement:
          'det(AB) = det(A)·det(B). Obvious once you read the determinant as a scale factor: ' +
          'doing one map then another scales area by one factor and then the other.',
        position: 3,
        workedExample: {
          problem:
            'A = [[2, −1], [3, 4]] and B = [[5, 0], [3, 1]]. Find det(A)·det(B), and say what it ' +
            'tells you about AB.',
          subgoals: [
            {
              label: 'Each determinant',
              detail: 'det(A) = 8 + 3 = 11. det(B) = 5·1 − 0·3 = 5.',
              socratic:
                'A is the matrix the first point in this concept already took apart, so one of ' +
                'these two determinants you can recall rather than recompute — though it costs ' +
                'nothing to check it. B is the new one, and it carries a 0 in the top-right ' +
                'corner, which means one of the two products ad − bc calls for is zero before ' +
                'you subtract anything. Which of the two products does that 0 kill, and what ' +
                'does each of det(A) and det(B) come to?',
            },
            {
              label: 'Multiply',
              detail: '11 · 5 = 55, so det(AB) = 55 without computing a single entry of AB.',
              socratic:
                'Earlier in this subject you worked out a single entry of AB — 7, in position ' +
                '(1,1) — and a determinant needs all four of them. So resist forming the matrix ' +
                'and use the reading instead: the first point in this concept settled that a ' +
                'determinant is the factor by which a map multiplies every area, anywhere in ' +
                'the plane, and AB is the one map that does B\'s work and then A\'s. Send the ' +
                'unit square through it in two stages, B scaling its area by one of your two ' +
                'numbers and A scaling whatever comes out by the other. What is the ' +
                'composite\'s area factor, what does that make det(AB), and how many entries ' +
                'of AB did you need in order to say so?',
            },
            {
              label: 'The consequence worth keeping',
              detail:
                'A product is singular exactly when one of its factors is. If either map ' +
                'collapses a dimension, the composite cannot recover it — which is why a chain ' +
                'of invertible maps is invertible and one bad link ruins it.',
              socratic:
                'Now stop using det(AB) = det(A)·det(B) to produce numbers and read it as a ' +
                'statement about zero. A product of two numbers vanishes exactly when one of ' +
                'the factors does — nothing else makes a product zero — and the previous point ' +
                'established what a vanishing determinant says about a map. So suppose B ' +
                'crushes the plane onto a line while A is as well behaved as you like: what ' +
                'does the equation force det(AB) to be, and what has become of the composite? ' +
                'Then push it along a longer chain of maps in which exactly one link collapses ' +
                'a dimension — what is true of the whole chain, and what does that say about a ' +
                'later map\'s prospects of undoing an earlier one\'s damage?',
            },
          ],
          answer: '55',
        },
      },
    ],
  },

  {
    id: 'matrix-inverse',
    name: 'Invertibility',
    subjectId: subject.id,
    scope: {
      id: 'matrix-inverse',
      label: 'Invertibility',
      hint: 'inverse matrix invertible nonsingular identity',
      match: /\b(inverse matrix|invertib\w+|nonsingular|identity matrix|A\^?-1)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'invert-a-matrix',
        statement:
          'Compute an entry of a 2×2 inverse, verify it against the identity, and say why a ' +
          'singular matrix has none.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'swap-negate-divide',
        conceptId: 'matrix-inverse',
        statement:
          'For [[a, b], [c, d]] the inverse is (1/det)·[[d, −b], [−c, a]] — swap the diagonal, ' +
          'negate the other two, divide by the determinant. The division is where invertibility ' +
          'lives: everything else works for any matrix at all.',
        position: 1,
        workedExample: {
          problem: 'A = [[2, −1], [3, 4]]. Find entry (1,1) of A⁻¹.',
          subgoals: [
            {
              label: 'Get the determinant',
              detail: 'det = 2·4 − (−1)·3 = 11.',
              socratic:
                'The inverse of [[a, b], [c, d]] is (1/det)·[[d, −b], [−c, a]], so the whole ' +
                'bracket is about to be scaled by a single number and nothing can be scaled ' +
                'until you have it. You have met this A already — it is the matrix the ' +
                'determinant concept opened with — so this is a check rather than fresh work, ' +
                'and the trap it carried is still here: b is −1, so subtracting bc takes ' +
                'nothing away. What are the two products ad − bc calls for, and what does the ' +
                'determinant come to?',
            },
            {
              label: 'Build the adjugate',
              detail:
                'Swap the diagonal and negate the off-diagonal: [[4, 1], [−3, 2]]. Entry (1,1) ' +
                'is 4, which was d.',
              socratic:
                'Set the 11 aside and read only the bracket, [[d, −b], [−c, a]], slot against ' +
                'slot with [[a, b], [c, d]]. Not one entry has stayed where it was: the two on ' +
                'the diagonal have traded places with each other, and the two off it have kept ' +
                'their slots but changed sign. A has b = −1, so one of those sign changes will ' +
                'not look like a sign change once you write it down. Fill the bracket in with ' +
                'A\'s own four numbers, then answer what the problem actually asked about ' +
                'position (1,1) — which of A\'s entries has landed there, and what number is it?',
            },
            {
              label: 'Divide',
              detail: '4/11.',
              socratic:
                'The 1/det sits outside the bracket, which means it multiplies every entry ' +
                'rather than picking one out — so apply it to the entry you have just found. ' +
                'Then look at the fraction before you commit to it: 11 is prime and 4 is no ' +
                'multiple of it, so nothing cancels and the only thing left to get wrong is ' +
                'which of the two numbers ends up on top. Which of 4/11 and 11/4 is entry ' +
                '(1,1) of A⁻¹, and what in the formula settles that rather than which of them ' +
                'looks tidier?',
            },
            {
              label: 'What the formula is really saying',
              detail:
                'Every step but the last is arithmetic on the entries and would work on any ' +
                'matrix. Only the division can fail, and it fails exactly when det = 0 — so ' +
                '"not invertible" and "determinant zero" are the same condition, not two tests.',
              socratic:
                'Now run the recipe in your head on any four numbers you like, including a ' +
                'matrix you suspect has no inverse at all. Swapping two of them and negating ' +
                'the other two is something you can always do — that part of the procedure has ' +
                'no way of refusing, whatever it is handed. Division is not like that: ' +
                'arithmetic refuses exactly one divisor and no others. So walk back over the ' +
                'three steps you have just done and say which single one of them is the only ' +
                'one that can ever fail, what that forces to be true of the matrix on the ' +
                'occasions when it does, and whether "A has no inverse" and "det A = 0" are ' +
                'therefore two things a learner should check or one condition going under two ' +
                'names?',
            },
          ],
          answer: '4/11',
        },
      },
      {
        id: 'it-composes-to-the-identity',
        conceptId: 'matrix-inverse',
        statement:
          'What makes A⁻¹ the inverse is A⁻¹A = I. That is the definition and the only check ' +
          'worth doing — the same standard as an inverse function, which this is a case of.',
        position: 2,
        workedExample: {
          problem: 'With A = [[2, −1], [3, 4]] and A⁻¹ = (1/11)[[4, 1], [−3, 2]], verify entry (1,1) of A⁻¹A.',
          subgoals: [
            {
              label: 'Row 1 of A⁻¹ against column 1 of A',
              detail:
                'Row 1 of the adjugate is (4, 1); column 1 of A is (2, 3). So (4·2 + 1·3)/11.',
              socratic:
                'The product being checked is A⁻¹A, in that order, and this subject has already ' +
                'shown that swapping the two factors generally changes the answer — so which ' +
                'matrix stands where is part of the question rather than a detail. A⁻¹ also ' +
                'arrives with its 1/11 outside the bracket, multiplying every entry rather than ' +
                'picking one out, so it need not join the pairing at all. Which of A⁻¹ and A ' +
                'supplies row 1, which supplies column 1, which four numbers does that leave in ' +
                'play, and where does the 1/11 wait meanwhile?',
            },
            {
              label: 'Compute',
              detail: '(8 + 3)/11 = 11/11 = 1.',
              socratic:
                'Row 1 of the adjugate is (4, 1) and column 1 of A is (2, 3). The 1 there is the ' +
                'entry the inverse formula negated, and because A\'s b was already −1 that ' +
                'negation handed back a positive number; the one visibly negative entry, −3, ' +
                'sits in the bracket\'s second row and never meets row 1. So all four numbers in ' +
                'front of you are positive and no sign is lying in wait. The 1/11 is still ' +
                'outside. Which pairing does the rule call for, what do the two products come to ' +
                'when added, and what is entry (1,1) of A⁻¹A once the 1/11 is applied?',
            },
            {
              label: 'Why 1 is the right answer',
              detail:
                'Entry (1,1) of the identity is 1. The numerator came out as exactly the ' +
                'determinant, which is not a coincidence — that cancellation is the whole reason ' +
                'the formula is divided by det.',
              socratic:
                'Entry (1,1) of the identity is 1, so this entry of A⁻¹A is exactly what the ' +
                'definition demands of it. The part worth stopping on is the numerator: before ' +
                'the division it was 8 + 3 = 11, and 11 is not a new number in this subject — it ' +
                'is what ad − bc returned for this same A in the previous concept, and what you ' +
                'divided by in the previous point. So the sum the row-against-column rule ' +
                'produced and the determinant sitting under the formula turned out to be the ' +
                'same number, which is the only reason the fraction reduced at all. Test whether ' +
                'that was luck about these four entries: take any [[a, b], [c, d]] with a ' +
                'nonzero determinant, write down row 1 of its adjugate against column 1 of the ' +
                'matrix itself, and multiply them out in the letters rather than in numbers. ' +
                'What is the numerator in general, and what does that make the 1/det in the ' +
                'inverse formula — a tidying step applied afterwards, or the one thing that was ' +
                'always going to turn this product into the identity?',
            },
          ],
          answer: '1',
        },
      },
      {
        id: 'singular-means-no-inverse',
        conceptId: 'matrix-inverse',
        statement:
          'A matrix with determinant zero has no inverse, and the reason is not that the formula ' +
          'divides by zero — it is that the map destroyed information. Two different inputs were ' +
          'sent to the same output, so nothing could send it back.',
        position: 3,
        workedExample: {
          problem: 'Find the determinant of [[6, 3], [4, 2]] and say why no inverse exists.',
          subgoals: [
            {
              label: 'Compute it',
              detail: '6·2 − 3·4 = 12 − 12 = 0.',
              socratic:
                'Every determinant you have taken in this subject has been ad − bc on a matrix ' +
                'whose b was −1, so the subtraction kept handing something back rather than ' +
                'taking anything away. [[6, 3], [4, 2]] has no negative entry anywhere in it, ' +
                'which means for the first time the second product is a genuine deduction from ' +
                'the first. Which two pairs of entries does ad − bc single out here, what does ' +
                'each of those two products come to, and what is left once you have subtracted?',
            },
            {
              label: 'The formula fails — but that is a symptom',
              detail:
                'Dividing the adjugate by 0 is undefined. On its own that only says this ' +
                'particular recipe does not apply.',
              socratic:
                'Carry that number back to the formula from two points ago. The bracket it asks ' +
                'for, [[d, −b], [−c, a]], is [[2, −3], [−4, 6]] here, and writing it down gave ' +
                'you no trouble at all — swapping and negating four numbers never does. Then the ' +
                'whole bracket is to be divided by what you have just computed, and division is ' +
                'the one step you already identified as capable of refusing. Be careful how much ' +
                'that settles, though: a recipe breaking down is a fact about the recipe, and ' +
                'plenty of quantities are reachable by some other route when one method stalls. ' +
                'So what exactly has the breakdown established, and what has it not yet ' +
                'established about whether any matrix at all can undo this one?',
            },
            {
              label: 'The real reason',
              detail:
                'The columns are dependent — (6,4) and (3,2) with the first twice the second — so ' +
                'the whole plane is crushed onto a line. The vectors (1, −2) and (0, 0) both map ' +
                'to the origin. An inverse would have to send the origin back to both, and a map ' +
                'returns one output.',
              socratic:
                'Argue it from the map instead of from the recipe. The determinant concept ' +
                'settled that this number is the factor by which the matrix multiplies every ' +
                'area, and you have just found the factor for this one; separately, a matrix\'s ' +
                'two columns are where the two basis vectors land, so hold (6, 4) against ' +
                '(3, 2) and say what has become of the plane. That comparison gives you ' +
                'something sharper than a shape, too. This matrix sends (x, y) to ' +
                'x·(6, 4) + y·(3, 2), so the relation between the columns is itself a recipe for ' +
                'a combination that cancels: produce a nonzero (x, y) that lands on the origin. ' +
                'The origin was already going there. An inverse is a map, and a map returns one ' +
                'output per input — so what would an inverse of this matrix be obliged to do ' +
                'with the origin, and which of those two requirements does that break?',
            },
            {
              label: 'The same argument you have seen before',
              detail:
                'This is `it-has-to-be-one-to-one` from inverse functions, in two dimensions. A ' +
                'matrix is a function; the condition for undoing one has not changed.',
              socratic:
                'Say back what you have just shown with every piece of matrix vocabulary taken ' +
                'out of it: two different inputs arrived at the same output, so no rule could ' +
                'send that output back. Nothing in that sentence mentions determinants, columns ' +
                'or 2×2 anything — and the first point of this concept had already warned you ' +
                'that every step of the inverse formula except the division works on any four ' +
                'numbers whatever, which was a hint that the real obstruction was never going to ' +
                'be arithmetic. You have met this argument in another subject, about an ' +
                'operation on plain numbers that sent two of them to one, and a matrix is after ' +
                'all a function from the plane to the plane. Where have you seen it, what ' +
                'condition on a function did it name as the price of being undoable, and what ' +
                'does moving from one variable to two change about that condition?',
            },
          ],
          answer: '0 — the map is not one-to-one, so nothing can undo it',
        },
      },
    ],
  },

  {
    id: 'eigenvalues',
    name: 'Eigenvalues and eigenvectors',
    subjectId: subject.id,
    scope: {
      id: 'eigenvalues',
      label: 'Eigenvalues and eigenvectors',
      hint: 'eigenvalue eigenvector characteristic polynomial invariant direction spectrum',
      match: /\beigen(value|vector|decomposition)s?\b|\bcharacteristic polynomial\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'test-a-direction-for-being-fixed',
        statement:
          'Decide whether a given vector is an eigenvector of a given matrix, and read off its ' +
          'eigenvalue when it is.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'find-the-eigenvalues-and-a-direction',
        statement:
          'Build a 2×2 characteristic polynomial from the entries, find the eigenvalues it ' +
          'vanishes at, and recover the direction belonging to one of them.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'a-direction-the-map-only-scales',
        conceptId: 'eigenvalues',
        statement:
          'Almost every vector comes out of a matrix pointing somewhere else. An eigenvector is ' +
          'one that does not: Av is v itself, scaled, and the scale factor λ is the eigenvalue. ' +
          'Testing a candidate needs nothing new at all — apply the matrix and ask whether what ' +
          'came out is a multiple of what went in.',
        position: 1,
        workedExample: {
          problem: 'A = [[3, 1], [2, 2]]. Is (1, 1) an eigenvector of A? Is (1, 0)?',
          subgoals: [
            {
              label: 'Apply the matrix to the first candidate',
              detail:
                'Row 1 against the vector gives 3·1 + 1·1 = 4, row 2 gives 2·1 + 2·1 = 4. So ' +
                'A(1, 1) = (4, 4).',
              socratic:
                'Nothing in this point is new machinery: applying a 2×2 to a vector is the row ' +
                'rule this subject opened with, one row at a time against the same two ' +
                'components. The vector is (1, 1), which makes each row\'s arithmetic a plain ' +
                'sum of its two entries rather than a weighted one. Take row 1 of A, then row 2, ' +
                'against (1, 1) — what two numbers come out, and what vector have you built?',
            },
            {
              label: 'Compare the output with the input',
              detail:
                '(4, 4) = 4·(1, 1). Same direction, four times as long, nothing turned — so ' +
                '(1, 1) is an eigenvector of A and its eigenvalue is 4.',
              socratic:
                'You have (1, 1) in and (4, 4) out, and the whole question this concept asks is ' +
                'whether those two point the same way. Two vectors point the same way exactly ' +
                'when one is a number times the other, so try to write (4, 4) as a multiple of ' +
                '(1, 1) and see whether a single number does it for BOTH components at once — ' +
                'that "both at once" is the condition doing the work, because one component can ' +
                'always be matched by some factor. If one number does serve, what is it, and ' +
                'which of the two names in this concept\'s title does the vector get and which ' +
                'does the number?',
            },
            {
              label: 'Try a vector that is not one',
              detail:
                'A(1, 0) = (3, 2), which is just column 1. (3, 2) is not a multiple of (1, 0) — ' +
                'it has a second component where (1, 0) has none — so (1, 0) is not an ' +
                'eigenvector. Nothing is wrong with it; being an eigenvector is the rare case, ' +
                'which is why the previous step is a test and not a formality.',
              socratic:
                'Now run the same test on a vector you can predict the answer for without ' +
                'arithmetic. The columns rule from the first concept of this subject says where ' +
                'A sends (1, 0): it is column 1, read straight off the grid. Hold that output ' +
                'next to (1, 0) and ask the multiple question again — (1, 0) has a zero second ' +
                'component, and scaling a zero by any factor whatever leaves it zero. So what ' +
                'would the output\'s second component have to be for a multiple to exist, what ' +
                'is it actually, and does the test fail here because the matrix is defective or ' +
                'because most directions simply get turned?',
            },
          ],
          answer: '(1, 1) is an eigenvector with eigenvalue 4; (1, 0) is not an eigenvector',
        },
      },
      {
        id: 'det-of-a-minus-lambda-i-vanishes',
        conceptId: 'eigenvalues',
        statement:
          'Av = λv rearranges to (A − λI)v = 0, so λ is an eigenvalue exactly when some non-zero ' +
          'vector is sent to the origin by A − λI — which is the collapse the determinant ' +
          'already tests for. The eigenvalues are therefore the λ with det(A − λI) = 0, and for ' +
          'a 2×2 that determinant is λ² − (a + d)λ + (ad − bc): both coefficients are read ' +
          'straight off the grid.',
        position: 2,
        workedExample: {
          problem: 'Find both eigenvalues of A = [[3, 1], [2, 2]].',
          subgoals: [
            {
              label: 'Subtract λ down the diagonal',
              detail:
                'A − λI = [[3 − λ, 1], [2, 2 − λ]]. Only the diagonal moves: I has nothing off ' +
                'its own diagonal to subtract.',
              socratic:
                'The equation to be satisfied is Av = λv, and as it stands the two sides are ' +
                'unlike things — a matrix acting on v against a number times v. Write λv as λI ' +
                'applied to v so that both sides are matrices acting on the same vector, bring ' +
                'them together, and you have a single matrix sending v to the origin. Now build ' +
                'that matrix for this A: where does λI put its entries, so which of A\'s four ' +
                'entries change and which are untouched?',
            },
            {
              label: 'Take its determinant',
              detail:
                '(3 − λ)(2 − λ) − 1·2 = (6 − 5λ + λ²) − 2 = λ² − 5λ + 4. The λ² comes from the ' +
                'two diagonal brackets, the −5λ from 3 + 2, and the 4 is 6 − 2, which is ad − bc.',
              socratic:
                'You are after the λ for which A − λI sends some non-zero vector to the origin, ' +
                'and the second point of the determinant concept settled exactly which matrices ' +
                'do that. So apply ad − bc to the matrix you have just built, with λ carried ' +
                'along as a letter rather than evaluated — the diagonal pair are both brackets ' +
                'now and the off-diagonal pair are the untouched 1 and 2. Expand it and collect: ' +
                'what degree does λ reach and why can it reach no higher, where did the ' +
                'coefficient of λ come from on the grid, and where did the constant?',
            },
            {
              label: 'Set it to zero and solve',
              detail:
                'λ² − 5λ + 4 = (λ − 1)(λ − 4), so the eigenvalues are λ = 1 and λ = 4. This last ' +
                'step is the factoring a prerequisite of this concept already owns; everything ' +
                'before it is the part that is about eigenvalues.',
              socratic:
                'The collapse condition is that this determinant be zero, so you now have a ' +
                'quadratic set to 0 and a move you have already learned elsewhere for exactly ' +
                'that. Two numbers multiplying to 4 and adding to 5 are not hard to find. Factor ' +
                'it, read off the two λ, and then notice what the division of labour has been: ' +
                'which steps of this example could only have been done by somebody who knows ' +
                'what an eigenvalue IS, and which one could have been handed to anybody who can ' +
                'factor a quadratic?',
            },
            {
              label: 'Check against the two invariants',
              detail:
                '1 + 4 = 5, which is 3 + 2, the diagonal sum; and 1·4 = 4, which is det A. Both ' +
                'coefficients came off the grid, so both checks were available before any ' +
                'solving — and 4 is the eigenvalue the previous point found by hand with no ' +
                'polynomial at all.',
              socratic:
                'Look at the polynomial you expanded rather than at the roots: its λ coefficient ' +
                'was −(3 + 2) and its constant was ad − bc, and a factored quadratic ' +
                '(λ − p)(λ − q) has −(p + q) and pq in those two places. Match them up and you ' +
                'get two statements relating your two answers to two numbers you could compute ' +
                'from A before you solved anything. What are those two statements, do your 1 and ' +
                '4 satisfy both, and what would you do if you were handed only ONE eigenvalue of ' +
                'this matrix and asked for the other?',
            },
          ],
          answer: 'λ = 1 and λ = 4',
        },
      },
      {
        id: 'the-direction-comes-from-the-collapse',
        conceptId: 'eigenvalues',
        statement:
          'An eigenvalue on its own is a number; the direction belonging to it is what the map ' +
          'actually leaves alone. Substitute λ back into A − λI and that matrix is singular by ' +
          'construction, so its two rows say the same thing once — and one equation in two ' +
          'unknowns fixes a ratio rather than a vector. The eigenvector is a DIRECTION: every ' +
          'non-zero multiple of it does the same job.',
        position: 3,
        workedExample: {
          problem:
            'A = [[3, 1], [2, 2]] has eigenvalue λ = 1. Find a direction A leaves unmoved.',
          subgoals: [
            {
              label: 'Substitute the eigenvalue',
              detail:
                'A − 1·I = [[2, 1], [2, 1]]. Its determinant is 2·1 − 1·2 = 0, and it had to be: ' +
                'that vanishing is what made 1 an eigenvalue in the first place.',
              socratic:
                'The previous point built A − λI with λ as a letter and then solved for the ' +
                'values that make its determinant vanish. Now run that backwards: put λ = 1 into ' +
                'the same matrix so every entry is a number again. Then compute ad − bc on the ' +
                'result — but before you do, what is it obliged to come to, and why should ' +
                'hearing that answer be a confirmation rather than news?',
            },
            {
              label: 'Read the one equation the rows give',
              detail:
                'Row 1 says 2x + y = 0 and row 2 says the same. The second row is no new ' +
                'information — which is precisely what a zero determinant means, and why there ' +
                'is a non-zero solution at all.',
              socratic:
                'You want the vectors (x, y) this matrix sends to the origin, so write out what ' +
                'each row demands of x and y. Two rows, two equations — except look at them side ' +
                'by side. If they had been genuinely different equations, the only pair ' +
                'satisfying both would be (0, 0), and the zero vector is no direction at all. ' +
                'What do these two rows turn out to say, how many independent conditions do you ' +
                'actually have, and which earlier fact about this matrix guaranteed that in ' +
                'advance?',
            },
            {
              label: 'Take any solution of it',
              detail:
                'y = −2x, so x = 1 gives (1, −2). Check it: A(1, −2) = (3 − 2, 2 − 4) = (1, −2), ' +
                'returned unchanged — which is exactly the claim an eigenvalue of 1 makes.',
              socratic:
                'One equation in two unknowns, so pick one of them and the other follows. ' +
                'Rearrange 2x + y = 0 for y, choose the easiest x you can that is not zero, and ' +
                'write the vector down. Then verify it the way the FIRST point of this concept ' +
                'tested a candidate, by applying A and comparing — and what does the output have ' +
                'to be here specifically, given which eigenvalue you were handed?',
            },
            {
              label: 'And the answer is the direction, not the vector',
              detail:
                '(2, −4) and (−1, 2) satisfy 2x + y = 0 just as well and are eigenvectors just ' +
                'as much. What A fixes is the whole line through (1, −2), so "the" eigenvector ' +
                'is a direction with a representative chosen for convenience.',
              socratic:
                'You chose x = 1 because it was easy; somebody else would have chosen x = 2 or ' +
                'x = −1 and written a different vector down. Work out what those two give, check ' +
                'whether each still satisfies the row equation, and apply A to one of them to ' +
                'see whether it too comes back unchanged. So what is the real answer to this ' +
                'problem — a single vector, or something larger that all of these are samples ' +
                'of — and what does that mean for two learners comparing answers?',
            },
          ],
          answer: '(1, −2), or any non-zero multiple of it',
        },
      },
    ],
  },

  {
    id: 'cayley-hamilton',
    name: 'Cayley–Hamilton and the minimal polynomial',
    subjectId: subject.id,
    scope: {
      id: 'cayley-hamilton',
      label: 'Cayley–Hamilton and the minimal polynomial',
      hint: 'cayley hamilton theorem minimal polynomial characteristic polynomial annihilating',
      match: /\bcayley[–-]hamilton\b|\bminimal polynomial\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'substitute-a-matrix-into-its-own-polynomial',
        statement:
          'Build a 2×2 matrix\'s characteristic polynomial from its entries, substitute the ' +
          'matrix into it, and check entry by entry that the result is the zero matrix.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'reduce-a-power-and-find-the-shortest-law',
        statement:
          'Use the theorem as a reduction rule to write a higher power of a 2×2 as pA + qI, and ' +
          'decide whether any shorter polynomial can annihilate the matrix.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'a-matrix-satisfies-its-own-characteristic-polynomial',
        conceptId: 'cayley-hamilton',
        statement:
          'The characteristic polynomial was built to have the eigenvalues as its roots, and it ' +
          'turns out to vanish at the matrix itself: A² − (a + d)A + (ad − bc)I is the zero ' +
          'matrix, always. Both coefficients are the ones already read straight off the grid, so ' +
          'nothing new is computed — the one step that is not mechanical substitution is that ' +
          'the constant term becomes a multiple of I, since a number cannot be added to a matrix.',
        position: 1,
        workedExample: {
          problem:
            'A = [[3, 1], [2, 2]], whose characteristic polynomial is λ² − 5λ + 4. Check entry ' +
            'by entry that A² − 5A + 4I is the zero matrix.',
          subgoals: [
            {
              label: 'Rebuild the two coefficients from the grid',
              detail:
                '3 + 2 = 5 is the diagonal sum and 3·2 − 1·2 = 4 is ad − bc, so the polynomial ' +
                'is λ² − 5λ + 4. This is the characteristic polynomial the previous concept ' +
                'built and not a new one; the theorem is about that same polynomial with the ' +
                'matrix put where λ was.',
              socratic:
                'The polynomial this theorem is about is one you have already made: the previous ' +
                'concept took both of its coefficients straight off the grid, the diagonal sum ' +
                'into one place and ad − bc into the other. Rebuild it for this A and watch the ' +
                'signs — which coefficient does the diagonal sum become, what sign does it ' +
                'carry, and what degree does the finished polynomial have, given that the ' +
                'degree is what decides which power of A the theorem will have anything to say ' +
                'about?',
            },
            {
              label: 'Substitute the matrix, and settle what the constant becomes',
              detail:
                'λ² becomes A², −5λ becomes −5A, and the 4 becomes 4I rather than the number 4. ' +
                'Nothing adds a number to a matrix; the matrix that does to a vector exactly ' +
                'what multiplying by 4 does is 4I, so that is what the constant term has to ' +
                'mean. Reading it that way is the whole content of "a matrix satisfies a ' +
                'polynomial".',
              socratic:
                'Putting A where λ stands is straightforward in the first two terms and the ' +
                'third is where a first attempt goes wrong. Write out what each of the three ' +
                'terms becomes, then look hard at the last one: the first two are 2×2 grids and ' +
                'the constant is a bare number, and the three have to combine into one object ' +
                'for the claim to be a claim at all. Which single matrix does to any vector ' +
                'precisely what multiplying it by 4 does, and so what must that constant term ' +
                'be read as?',
            },
            {
              label: 'Square the matrix by the row rule',
              detail:
                'A² = [[3·3 + 1·2, 3·1 + 1·2], [2·3 + 2·2, 2·1 + 2·2]] = [[11, 5], [10, 6]]. ' +
                'This is the second concept of this subject performed with both factors the ' +
                'same matrix; the rule does not change when B is A.',
              socratic:
                'The only genuinely new arithmetic in this example is the square, and it is the ' +
                'subject\'s multiplication rule with B set equal to A. Take row 1 of A against ' +
                'column 1, then row 1 against column 2, and so on for row 2. Which entry of the ' +
                'answer does row i against column j land in, and what is the trap in squaring a ' +
                'matrix that squaring a number does not have?',
            },
            {
              label: 'Add the three matrices one position at a time',
              detail:
                'Entry (1, 1) is 11 − 5·3 + 4 = 0, entry (1, 2) is 5 − 5·1 + 0 = 0, entry ' +
                '(2, 1) is 10 − 5·2 + 0 = 0, and entry (2, 2) is 6 − 5·2 + 4 = 0. All four ' +
                'vanish. The two off-diagonal entries get nothing at all from 4I, which is ' +
                'where that matrix\'s zeros do their work.',
              socratic:
                'Three 2×2 matrices to combine, and adding matrices never mixes positions — so ' +
                'this is four separate sums of three numbers each rather than one calculation. ' +
                'Work the diagonal pair first and then the off-diagonal pair, keeping track of ' +
                'what 4I contributes to each position. Do all four come to zero, and which two ' +
                'of them had to get there with no help whatever from the constant term?',
            },
          ],
          answer: 'all four entries come to 0, so A² − 5A + 4I is the zero matrix',
        },
      },
      {
        id: 'every-power-is-a-combination-of-a-and-i',
        conceptId: 'cayley-hamilton',
        statement:
          'Rearranged, the theorem stops being a fact to check and becomes a reduction rule: ' +
          'A² = (a + d)A − (ad − bc)I. Any A² inside an expression can be replaced by a ' +
          'combination of A and I, and applying that repeatedly writes EVERY power of a 2×2 as ' +
          'pA + qI for some pair of numbers. The pair is found by arithmetic on the ' +
          'coefficients, with no two matrices ever multiplied together.',
        position: 2,
        workedExample: {
          problem:
            'A = [[3, 1], [2, 2]] satisfies A² = 5A − 4I. Find p and q with A³ = pA + qI, then ' +
            'read off entry (1, 1) of A³.',
          subgoals: [
            {
              label: 'Rearrange the law so the power stands alone',
              detail:
                'A² − 5A + 4I = 0 gives A² = 5A − 4I. Moving terms across is legitimate here ' +
                'for the ordinary reason: adding and subtracting matrices behaves exactly like ' +
                'adding and subtracting numbers, position by position. What changes is the use — ' +
                'the equation is now a substitution that lowers a power rather than an identity ' +
                'to verify.',
              socratic:
                'You have an expression in A that equals the zero matrix and three terms in it. ' +
                'Move two of them across so that the highest power stands by itself — the same ' +
                'rearranging you would do with numbers, and allowed here for the same reason, ' +
                'since matrix addition works one position at a time and never mixes them. Which ' +
                'term do you isolate, and what does the result then let you DO to any ' +
                'expression that has an A² sitting inside it?',
            },
            {
              label: 'Multiply through by A and then reduce the A² that reappears',
              detail:
                'A³ = A·A² = A(5A − 4I) = 5A² − 4A, using A·I = A. The A² in that is reducible ' +
                'by the same rule, so 5(5A − 4I) − 4A = 25A − 20I − 4A = 21A − 20I. Hence ' +
                'p = 21 and q = −20, reached with no matrix multiplication anywhere.',
              socratic:
                'A³ is A times A², and you have a replacement for A². Make that substitution ' +
                'and expand, remembering that A·I is just A. Now look at what you are holding: ' +
                'a multiple of A² has appeared again, which is the very shape the rule already ' +
                'handles. Apply it a second time and collect the two kinds of term. What are ' +
                'the coefficients of A and of I once nothing reducible is left, and how many ' +
                'matrices did you multiply together to get them?',
            },
            {
              label: 'Read one entry off the combination',
              detail:
                'Entry (1, 1) of 21A − 20I is 21·3 − 20·1 = 63 − 20 = 43, since I contributes a ' +
                '1 on the diagonal. The answer pA + qI is a recipe for all four entries at ' +
                'once, so any one of them costs two multiplications and an addition.',
              socratic:
                'A³ = 21A − 20I describes all four entries at once and you want only one of ' +
                'them. Entry (1, 1) of a sum of matrices is the sum of their (1, 1) entries, so ' +
                'take 21 times A\'s and add q times I\'s. Which number is I\'s (1, 1) entry, and ' +
                'would the arithmetic have gone differently had you been asked for entry ' +
                '(1, 2) instead — in what specific way?',
            },
            {
              label: 'Check it the slow way, once',
              detail:
                'A³ = A²·A = [[11, 5], [10, 6]]·[[3, 1], [2, 2]], whose (1, 1) entry is ' +
                '11·3 + 5·2 = 43. The two routes agree. The saving is not in this example — one ' +
                'entry either way is about the same work. Both routes do get longer with the ' +
                'exponent, and at different rates: each further power is one more application of ' +
                'the two-line step, which is a handful of multiplications, against one more ' +
                'whole matrix product, which is eight.',
              socratic:
                'A claim this strong is worth checking the slow way at least once. You already ' +
                'have A² from the previous point, so multiply it by A and compute just the ' +
                '(1, 1) entry by the row rule. Does it agree with 43? Then price each route for ' +
                'ONE more power than you have just done — the reduction needs another ' +
                'substitute-and-collect and the direct route needs another product. Both get ' +
                'longer, so the question is by how much each time: how many multiplications does ' +
                'each step add, and which route would you rather be on at A¹⁰?',
            },
          ],
          answer: 'A³ = 21A − 20I, so entry (1, 1) of A³ is 43',
        },
      },
      {
        id: 'the-shortest-law-rather-than-the-known-one',
        conceptId: 'cayley-hamilton',
        statement:
          'The theorem supplies a degree-2 law for every 2×2, so the only way a matrix can have ' +
          'a shorter one is a monic λ − c, and M satisfies that exactly when M = cI. The ' +
          'minimal polynomial — the shortest monic polynomial a matrix satisfies — is therefore ' +
          'degree 1 for the scalar multiples of the identity and degree 2 for everything else. ' +
          'That distinction is invisible to the characteristic polynomial, which is the reason ' +
          'the minimal one is worth naming at all.',
        position: 3,
        workedExample: {
          problem:
            'B = [[4, 1], [0, 4]] and C = [[4, 0], [0, 4]]. What is the shortest monic ' +
            'polynomial each one satisfies?',
          subgoals: [
            {
              label: 'Check that the characteristic polynomials really do agree',
              detail:
                'Both have diagonal sum 8 and determinant 16, so both characteristic ' +
                'polynomials are λ² − 8λ + 16 = (λ − 4)², and 4 is the only eigenvalue of ' +
                'either. The first point of this concept guarantees that both matrices satisfy ' +
                'that polynomial. What it does not say is whether either satisfies something ' +
                'shorter.',
              socratic:
                'Compute the diagonal sum and the determinant of each of these two separately. ' +
                'B has a 1 where C has a 0, so you might expect one of the two quantities to ' +
                'notice, and neither does. What polynomial does each matrix produce, what does ' +
                'the first point of this concept then guarantee about both of them, and what is ' +
                'the one thing that guarantee leaves open?',
            },
            {
              label: 'Work out what a degree-1 law would demand',
              detail:
                'A monic polynomial of degree 1 is λ − c, and M satisfies it exactly when ' +
                'M − cI is the zero matrix — that is, when M = cI. So the only matrices with a ' +
                'degree-1 law are the scalar multiples of the identity, and that is a condition ' +
                'on all four entries rather than on the eigenvalues.',
              socratic:
                'Degree 2 is what the first point hands you for free, so the only way to do ' +
                'better is degree 1. Write down the general monic degree-1 polynomial in λ, ' +
                'substitute a matrix M for λ — remembering what the constant has to become, ' +
                'which is the step the first point settled — and set the whole thing to the ' +
                'zero matrix. Rearranged, what does that equation say M IS, and how many 2×2 ' +
                'matrices are of that shape?',
            },
            {
              label: 'Run that demand on each matrix',
              detail:
                'C − 4I = [[0, 0], [0, 0]], so C satisfies λ − 4 and its minimal polynomial has ' +
                'degree 1. B − 4I = [[0, 1], [0, 0]], whose (1, 2) entry is 1, so B is not cI ' +
                'for any c and no degree-1 polynomial annihilates it. B\'s minimal polynomial is ' +
                'therefore degree 2, and it is the characteristic one: two monic degree-2 ' +
                'polynomials both annihilating B would differ by a degree-1 law, which B has ' +
                'just been shown not to have.',
              socratic:
                'You now have a one-line test — is this matrix a number times the identity — ' +
                'and two matrices to run it on. Subtract 4I from each and look at all four ' +
                'entries of the result rather than at the diagonal alone. Which of the two comes ' +
                'out as the zero matrix, which single entry of the other one refuses, and so ' +
                'what is the shortest law each of B and C cannot escape?',
            },
            {
              label: 'Read off what the two degrees are telling you',
              detail:
                'The degrees differ where the characteristic polynomials do not, so the shorter ' +
                'law carries information the longer one cannot. The difference shows up as a ' +
                'count of directions: C − 4I sends every vector to the origin, so C fixes two ' +
                'independent directions, while B − 4I sends only the multiples of (1, 0) there, ' +
                'so B fixes one. Two matrices, one characteristic polynomial, two different ' +
                'answers to "how many directions does this leave alone". What that count means ' +
                'for choosing a basis is `diagonalisation`, which is not written here.',
              socratic:
                'Two matrices, one characteristic polynomial, two different minimal polynomials ' +
                '— so the shorter law is carrying something the longer one is not. Find out ' +
                'what, using the method the previous concept used to get an eigenvector: solve ' +
                '(M − 4I)v = 0 for each of B and C in turn, and count the independent ' +
                'directions you get. How many does C fix, how many does B, and which of the two ' +
                'degrees you just found goes with which count?',
            },
          ],
          answer:
            'C: λ − 4, degree 1. B: (λ − 4)², degree 2 — the same characteristic polynomial, '
            + 'different minimal polynomials',
        },
      },
    ],
  },

  {
    id: 'markov-chains',
    name: 'Markov chains and the steady state',
    subjectId: subject.id,
    scope: {
      id: 'markov-chains',
      label: 'Markov chains and the steady state',
      hint: 'markov chain transition matrix stationary distribution steady state long run',
      match: /\bmarkov (chain|process|property)\b|\btransition matrix\b|\bstationary distribution\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'read-a-process-off-a-transition-matrix',
        statement:
          'Check that a grid of numbers really is a transition matrix, and get a multi-step ' +
          'probability as one entry of a power of it.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'find-the-distribution-the-matrix-fixes',
        statement:
          'Find the distribution a chain settles on by solving for the row the transition matrix ' +
          'leaves alone, and say from the diagonal alone how fast an arbitrary start reaches it.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'the-rows-are-where-the-process-can-go',
        conceptId: 'markov-chains',
        statement:
          'A transition matrix is a grid of conditional probabilities: entry (i, j) is the chance ' +
          'of being in state j one step after being in state i. Every ROW is therefore a whole ' +
          'distribution and has to total 1, while a column need not total anything. Two steps ' +
          'split at the middle state, and the sum that splits them is row i against column j — so ' +
          'the two-step probabilities are the entries of P², and n steps are the entries of Pⁿ.',
        position: 1,
        workedExample: {
          problem:
            'A machine is either working (state 1) or down (state 2), with ' +
            'P = [[3/4, 1/4], [1/2, 1/2]]. Find the probability it is working two days after a ' +
            'day on which it was working.',
          subgoals: [
            {
              label: 'Check the rows before using them',
              detail:
                'Row 1 is 3/4 + 1/4 = 1 and row 2 is 1/2 + 1/2 = 1. A row is the distribution of ' +
                'tomorrow GIVEN today, so it has to total 1 — a machine working today does ' +
                'something tomorrow. The columns total 5/4 and 3/4, and nothing is wrong with ' +
                'that: a column collects one outcome across different starting points and is not ' +
                'a distribution at all.',
              socratic:
                'Before computing anything with this grid, add its numbers up two ways — along ' +
                'each row, then down each column. One direction gives 1 both times and the other ' +
                'does not. Each row answers a single question about a single starting state, so ' +
                'work out what that question is and what its answers must come to. Which ' +
                'direction is forced to total 1, what is it about the meaning of a row that ' +
                'forces it, and what is a column a collection of instead?',
            },
            {
              label: 'Split the two steps at the middle day',
              detail:
                'Working on day 2 means working on day 1 and then working, or down on day 1 and ' +
                'then working: 3/4·3/4 + 1/4·1/2 = 9/16 + 2/16 = 11/16. The arithmetic is the law ' +
                'of total probability conditioning on day 1, which `bayes-theorem` already ' +
                'writes. What is new is in the SECOND factor of each product — it is read off ' +
                'row 1 or row 2 with no reference to how the machine got there, and that ' +
                'assumption is the Markov property.',
              socratic:
                'Two days is not one row of this grid. Work out the two ways the machine can be ' +
                'working on day 2, each of them a statement about day 1 as well, and multiply ' +
                'along each way before adding. The arithmetic is a law you already own from ' +
                'conditional probability, so the interesting part is what you had to assume: look ' +
                'hard at the second factor in each product and at what it does NOT depend on. ' +
                'What is being assumed there, and what does the sum come to?',
            },
            {
              label: 'Recognise the sum as a row against a column',
              detail:
                '3/4·3/4 + 1/4·1/2 pairs the entries of row 1 with the entries of column 1, which ' +
                'is exactly what `matrix-multiplication` gives for entry (1, 1) of P·P. So the ' +
                'four two-step probabilities are the four entries of ' +
                'P² = [[11/16, 5/16], [5/8, 3/8]], whose rows still total 1 — and the n-step ' +
                'probabilities are the entries of Pⁿ.',
              socratic:
                'Look at that sum again and at nothing else: which two entries of the grid gave ' +
                'the first factors, and which two gave the second? Hold the pattern next to this ' +
                'subject\'s rule for one entry of a product. Which entry of which product have ' +
                'you just computed, what are the other three entries of it, and what do their row ' +
                'totals have to be if this reading is right?',
            },
            {
              label: 'Price the two routes at ten steps',
              detail:
                'Splitting by paths over n steps gives 2^(n−1) terms, each a product of n ' +
                'factors: at n = 10 that is 512 paths of ten factors for ONE probability. ' +
                'Reaching P¹⁰ by repeated multiplication is nine products of eight ' +
                'multiplications, so 72 multiplications, and it delivers all four ten-step ' +
                'probabilities at once. The matrix is not shorthand for the path sum; it is what ' +
                'makes the path sum unnecessary.',
              socratic:
                'The splitting route generalises: over n steps the machine has n − 1 intermediate ' +
                'days, each with two possibilities, and every such history is a separate product ' +
                'to work out and add. Count those histories for n = 10. Then price the matrix ' +
                'route instead — how many products, with eight multiplications in each. Which ' +
                'count is larger, and how many of the ten-step probabilities does each route hand ' +
                'you for its money?',
            },
          ],
          answer: '11/16',
        },
      },
      {
        id: 'the-row-the-matrix-leaves-alone',
        conceptId: 'markov-chains',
        statement:
          'A distribution that does not change from one step to the next satisfies πP = π, so it ' +
          'is a direction P leaves alone and this is `eigenvalues` at λ = 1. Two things differ ' +
          'from an ordinary eigenvector problem. The eigenvalue is free — every row totals 1, so ' +
          'P sends (1, 1) to itself — and the distribution multiplies from the LEFT, so the ' +
          'steady state is a left eigenvector and the right one is a different vector entirely. ' +
          'And where an eigenvector was a whole line, exactly one point of that line totals 1.',
        position: 2,
        workedExample: {
          problem:
            'P = [[3/4, 1/4], [1/2, 1/2]]. What share of days is the machine down in the long run?',
          subgoals: [
            {
              label: 'Get the eigenvalue without solving anything',
              detail:
                'Every row of P totals 1, so P(1, 1) = (1, 1) and 1 is an eigenvalue of every ' +
                'transition matrix — found by adding rather than by solving. It is an eigenvalue ' +
                'of Pᵀ as well: transposing swaps the 1/4 and the 1/2, which changes neither the ' +
                'diagonal sum nor ad − bc, so the characteristic polynomial is the same one. That ' +
                'is the half a distribution needs, a distribution being a row.',
              socratic:
                '`eigenvalues` found its first eigenvalue by applying the matrix to a candidate ' +
                'and comparing, and there is a candidate every transition matrix shares. You ' +
                'already know each row of P totals 1, so apply P to (1, 1) and read off what ' +
                'comes back. Which eigenvalue does that settle, and how much work was it next to ' +
                'building a quadratic? Then, since the two coefficients of a 2×2 characteristic ' +
                'polynomial are the diagonal sum and ad − bc, what does transposing P do to ' +
                'either of them?',
            },
            {
              label: 'Write the condition, and check which side the vector goes',
              detail:
                'A distribution is a row (π₁, π₂) and the next one is πP, so staying put means ' +
                '3/4·π₁ + 1/2·π₂ = π₁ and 1/4·π₁ + 1/2·π₂ = π₂. The side matters: the RIGHT ' +
                'eigenvector of P for λ = 1 is (1, 1), which scaled to total 1 is (1/2, 1/2) — ' +
                'and (1/2, 1/2)P = (5/8, 3/8), so it moves. The right eigenvector is not the ' +
                'steady state; only the left one is.',
              socratic:
                'Tomorrow\'s shares are built by sending each of today\'s shares along its own ' +
                'row, so write the two sums that give tomorrow\'s π₁ and π₂ and set each equal to ' +
                'today\'s. Now compare what you wrote with Av = λv from `eigenvalues`, where the ' +
                'vector sits to the RIGHT of the matrix. Test whether the difference is real: ' +
                'take (1, 1), scale it so its entries total 1, push it through one step, and see ' +
                'whether it comes back unchanged. What does the result say about which of the two ' +
                'eigenvectors a distribution is?',
            },
            {
              label: 'Solve the one equation the two rows share',
              detail:
                'The first equation gives π₂/2 = π₁/4, so π₁ = 2π₂; the second gives ' +
                'π₁/4 = π₂/2, which is the same equation again. That repetition is the collapse ' +
                '`eigenvalues` relies on — λ = 1 makes the system singular, so one equation in ' +
                'two unknowns fixes a ratio and nothing more. In words: twice as much share sits ' +
                'in "working" as in "down".',
              socratic:
                'You have two equations in two unknowns, so solve the first for one share in ' +
                'terms of the other. Now solve the SECOND the same way and put the two results ' +
                'side by side. They agree, and `eigenvalues`\' third point explains why they had ' +
                'to for this particular λ. What ratio has been fixed, how many independent ' +
                'conditions did two equations actually give you, and what is still missing before ' +
                'either share is a number?',
            },
            {
              label: 'Normalise — the condition an eigenvector problem does not have',
              detail:
                'π₁ + π₂ = 1 together with π₁ = 2π₂ gives π₂ = 1/3 and π₁ = 2/3. Check it: ' +
                '(2/3, 1/3)P = (1/2 + 1/6, 1/6 + 1/6) = (2/3, 1/3), returned unchanged. An ' +
                'eigenvector was a direction and every non-zero multiple did the same job; a ' +
                'distribution cannot be rescaled, so exactly one multiple is an answer and the ' +
                'ratio on its own is not one.',
              socratic:
                'A ratio is not a share. One fact about π has not been used yet, and it is not in ' +
                'the matrix at all — it is what makes π a distribution rather than a direction. ' +
                'State that condition, combine it with the ratio, and get both numbers; then ' +
                'verify them by pushing π through a step and seeing what returns. How many ' +
                'multiples of this direction are distributions, and how does that compare with ' +
                'the eigenvector answers in `eigenvalues`, where every non-zero multiple was ' +
                'equally good?',
            },
          ],
          answer: '1/3 of the days',
        },
      },
      {
        id: 'the-second-eigenvalue-is-the-rate',
        conceptId: 'markov-chains',
        statement:
          'A steady state says where a chain ends up, not whether it gets there. The gap between ' +
          'the current distribution and the steady state is a row totalling ZERO, which for two ' +
          'states forces it to be a multiple of (1, −1) — and that is a left eigenvector for the ' +
          'other eigenvalue. So one step multiplies the gap by λ₂, which is the diagonal sum ' +
          'minus 1. A chain converges exactly when |λ₂| < 1, and a steady state can exist without ' +
          'anything approaching it.',
        position: 3,
        workedExample: {
          problem:
            'P = [[3/4, 1/4], [1/2, 1/2]] has steady state (2/3, 1/3), and the machine is working ' +
            'on day 0. How far is the working probability from 2/3 after two days, and by what ' +
            'factor does that distance change per day?',
          subgoals: [
            {
              label: 'Take the second eigenvalue off the diagonal',
              detail:
                'The two eigenvalues add to the diagonal sum — the check `eigenvalues` makes ' +
                'against its polynomial\'s middle coefficient — and one of them is 1, so ' +
                'λ₂ = (3/4 + 1/2) − 1 = 1/4. The product relation agrees: det P = 3/8 − 1/8 = 1/4 ' +
                'and 1·λ₂ has to equal it. No polynomial was solved either way.',
              socratic:
                'The previous point got the eigenvalue 1 for nothing. `eigenvalues` closes with ' +
                'two relations between a 2×2\'s pair of eigenvalues and two quantities read ' +
                'straight off the grid — one of them an addition, one a multiplication — and you ' +
                'are already holding one of the pair. So either relation alone will give the ' +
                'other. Compute λ₂ both ways: what does each one give, do they agree, and what ' +
                'did neither route require you to do?',
            },
            {
              label: 'Measure the gap instead of the probability',
              detail:
                'Day 0 is (1, 0) and the steady state is (2/3, 1/3), so the state-1 gap starts ' +
                'at 1/3. Day 1 is (3/4, 1/4), a gap of 3/4 − 2/3 = 1/12. Day 2 is ' +
                '(11/16, 5/16) from this concept\'s first point, a gap of 11/16 − 2/3 = 1/48.',
              socratic:
                'Converging is a claim about a distance, not about a probability, so build the ' +
                'distance. Write the distribution on each of days 0, 1 and 2 — the first is ' +
                'certainty, the second is a row of P, and the third you computed in this ' +
                'concept\'s first point — then subtract 2/3 from each day\'s first entry. What ' +
                'three numbers come out, and which one of the three is a statement about the ' +
                'START rather than about P?',
            },
            {
              label: 'Read the ratio, and say why it is constant',
              detail:
                '(1/12)/(1/3) = 1/4 and (1/48)/(1/12) = 1/4 — the same factor each day, and it ' +
                'is λ₂. The reason: both rows total 1, so their difference totals 0, and in two ' +
                'states that forces the gap to be a multiple of (1, −1). Push it through and ' +
                '(1, −1)P = (1/4, −1/4). The gap is a left eigenvector for λ₂, so a step scales ' +
                'it by λ₂ exactly rather than approximately.',
              socratic:
                'Divide each gap by the one before it. The two answers are equal, and equal to a ' +
                'number you already computed in this point\'s first subgoal — so it is not an ' +
                'accident of this start. Find the reason: the gap is the difference of two rows ' +
                'that each total 1, so what does the gap itself total, and in two states what ' +
                'shape does that force on it? Push that shape through P. What has the gap turned ' +
                'out to be, and what does one step therefore do to it?',
            },
            {
              label: 'Find a chain its steady state does not attract',
              detail:
                'The swap matrix [[0, 1], [1, 0]] has diagonal sum 0, so λ₂ = −1. Its steady ' +
                'state (1/2, 1/2) is genuine and comes back unchanged. But a machine starting at ' +
                '(1, 0) goes to (0, 1), back to (1, 0), and on for ever: the gap is multiplied by ' +
                '−1 each step, so it never shrinks. Existence and convergence are separate ' +
                'questions, and |λ₂| < 1 settles the second.',
              socratic:
                'If each step multiplies the gap by λ₂, the gap only dies when λ₂ is small — so ' +
                'build the worst case. Write down a 2×2 transition matrix whose diagonal sum is ' +
                '0, which by this point\'s first subgoal pins λ₂ as far from the origin as a ' +
                'transition matrix can put it. Find its steady state, then follow a start of ' +
                '(1, 0) for three steps. Does the steady state exist, is anything approaching it, ' +
                'and what condition on λ₂ separates this chain from the one above?',
            },
          ],
          answer: 'a gap of 1/48 after two days, multiplied by 1/4 = (diagonal sum) − 1 each day',
        },
      },
    ],
  },

  {
    id: 'diagonalisation',
    name: 'Diagonalisation',
    subjectId: subject.id,
    scope: {
      id: 'diagonalisation',
      label: 'Diagonalisation',
      hint: 'diagonalisation eigenbasis change of basis similar matrices diagonalisable',
      /*
       * THE MAP NODE'S PATTERN, CARRIED VERBATIM. Not widened to `eigenbasis`,
       * which the `hint` names and the pattern does not, for the reason the
       * recognition table in tests/atlas.mjs gives five times over: a pattern
       * edit and a material edit in one commit leave no way to say which of
       * them moved that table. Widening is one word and belongs in its own
       * change. The shortfall is ONE title: "Eigenbasis" is claimed by nobody,
       * recorded here rather than repaired here.
       *
       * TWO THINGS MEASURED RATHER THAN ASSUMED. "Change of basis" is NOT a
       * shortfall — `basis-and-dimension` claims it, in
       * `vectors-and-independence`, and that is the right home, since a change
       * of basis is about coordinates in a space and this concept is about one
       * particular choice of them. And "Diagonalizable matrix" has TWO
       * claimants: `matrices-and-maps` carries `\bmatri(x|ces)\b` and takes
       * every title with the word in it. That is the generous-match design
       * working rather than an over-reach, because the other claimant is a
       * concept of THIS subject — the same situation `markov-chains` recorded
       * for "Transition matrix" one concept earlier.
       */
      match: /\bdiagonali[sz]able\b|\bdiagonali[sz]ation\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'write-a-vector-in-the-eigenbasis',
        statement:
          'Check that a 2×2\'s two eigen-directions really are coordinates for the plane, and ' +
          'find the two coordinates of a given vector in them.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'use-the-eigenbasis-and-decide-when-there-is-one',
        statement:
          'Get a component of Aⁿv from the eigenbasis as a formula in n rather than by ' +
          'stepping, and decide from a count of directions whether a matrix with a repeated ' +
          'eigenvalue has an eigenbasis at all.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'two-eigen-directions-become-coordinates',
        conceptId: 'diagonalisation',
        statement:
          'The previous concept found the directions a matrix leaves alone ONE AT A TIME. Take ' +
          'both at once and a different question arises: do they reach every vector in the ' +
          'plane? The test is the one this subject already owns — put the two directions in the ' +
          'columns of a matrix and ask whether its determinant vanishes. When it does not, ' +
          'every vector is a combination of the two in exactly ONE way, so the two directions ' +
          'are a set of AXES and a vector acquires two coordinates in them. Those coordinates ' +
          'are what the rest of this concept computes with, and they are the first thing here ' +
          'that is not a question about a single grid.',
        position: 1,
        workedExample: {
          problem:
            'A = [[3, 1], [2, 2]] leaves the direction (1, 1) alone up to a factor of 4, and ' +
            '(1, −2) alone up to a factor of 1. Write v = (5, −4) in terms of those two ' +
            'directions.',
          subgoals: [
            {
              label: 'Collect the two directions and keep each one\'s factor with it',
              detail:
                'u = (1, 1) with λ = 4, found by hand in `eigenvalues`\' first point, and ' +
                'w = (1, −2) with λ = 1, found from the collapse in its third. Nothing is ' +
                'computed in this step: the concept starts from two results that are already on ' +
                'the page, and the only new discipline is keeping each vector paired with its ' +
                'own factor rather than treating the pair as one scaling.',
              socratic:
                'The previous concept produced these two directions in separate examples by ' +
                'two different routes — one applied A to a candidate and read the factor off ' +
                'the output, the other substituted a known factor back and solved the single ' +
                'row equation that was left. Set them side by side with their factors attached. ' +
                'Which vector belongs to 4 and which to 1, and what would go wrong later if you ' +
                'recorded the pair as "the directions A scales" without recording which number ' +
                'goes with which?',
            },
            {
              label: 'Test whether the two directions reach the whole plane',
              detail:
                'Put them in the columns: P = [[1, 1], [1, −2]], whose determinant is ' +
                '1·(−2) − 1·1 = −3. Non-zero, so by the determinant concept\'s second point ' +
                'nothing collapses — the two columns do not lie along one line and between them ' +
                'they reach every vector in the plane. Two DISTINCT factors always come out this ' +
                'way; the case where this test has to be made rather than assumed is the third ' +
                'point of this concept.',
              socratic:
                'Two vectors are only coordinates for the plane if every vector can be reached ' +
                'from them, and this subject already settled exactly which matrices fail to ' +
                'reach everything: the determinant concept\'s second point reads a vanishing ' +
                'determinant as a collapse. So build the matrix whose two COLUMNS are these two ' +
                'directions and compute ad − bc on it. What number comes out, what does that ' +
                'concept\'s reading of a non-zero answer tell you about the pair, and what would ' +
                'these two directions have had to look like for the answer to have been 0?',
            },
            {
              label: 'Turn the claim into two equations, one per component',
              detail:
                'v = c₁u + c₂w says (5, −4) = c₁(1, 1) + c₂(1, −2). Adding vectors never mixes ' +
                'positions, so this is two separate statements: c₁ + c₂ = 5 on the first ' +
                'component and c₁ − 2c₂ = −4 on the second. Two equations in two unknowns, and ' +
                'the determinant just computed is precisely what guarantees they have exactly ' +
                'one solution.',
              socratic:
                'You are claiming v is c₁ of one direction plus c₂ of the other, with c₁ and c₂ ' +
                'unknown. Adding and scaling vectors works position by position and never moves ' +
                'anything between the two slots, so that single vector claim splits. Write out ' +
                'what it demands of the first components alone, then of the second components ' +
                'alone. How many equations do you end up with, how many unknowns do they share, ' +
                'and which number from the previous step is the reason you should expect exactly ' +
                'one answer rather than none or a family of them?',
            },
            {
              label: 'Solve, and notice the answer is unique where an eigenvector was not',
              detail:
                'Subtracting the second equation from the first gives 3c₂ = 9, so c₂ = 3 and ' +
                'then c₁ = 2. Check: 2(1, 1) + 3(1, −2) = (2 + 3, 2 − 6) = (5, −4). ✓ And the ' +
                'contrast with the previous concept is the thing worth keeping: "the eigenvector ' +
                'belonging to 1" was a whole line of equally correct answers, while "v\'s ' +
                'coordinates in these two directions" is the single pair (2, 3). The non-zero ' +
                'determinant is what bought the uniqueness.',
              socratic:
                'Two linear equations in c₁ and c₂, and c₁ appears with coefficient 1 in both — ' +
                'so one subtraction removes it. Carry that out, solve for the coordinate it ' +
                'leaves, substitute back, and then check your pair by rebuilding v from the two ' +
                'directions. Now compare the SHAPE of this answer with the shape of the answer ' +
                '`eigenvalues` gave when it was asked for a direction: one of the two was a ' +
                'representative standing for infinitely many correct answers and this one is ' +
                'not. Which is which, and what is the reason for the difference?',
            },
          ],
          answer: 'v = 2(1, 1) + 3(1, −2), so v\'s coordinates in those two directions are (2, 3)',
        },
      },
      {
        id: 'in-those-axes-the-map-is-two-separate-scalings',
        conceptId: 'diagonalisation',
        statement:
          'Apply A to a vector written in those axes and almost nothing happens: ' +
          'A(c₁u + c₂w) = c₁λ₁u + c₂λ₂w, because each of u and w is only scaled. Each ' +
          'coordinate is multiplied by its OWN factor and neither leaks into the other — in ' +
          'these axes the map is two independent scalings, and the matrix of it has nothing off ' +
          'the diagonal. That is what the word diagonalise names. Repeating it n times ' +
          'multiplies coordinate i by λᵢⁿ, which is a FORMULA in n rather than a rule for ' +
          'getting from one power to the next.',
        position: 2,
        workedExample: {
          problem:
            'A = [[3, 1], [2, 2]], and the previous point found v = (5, −4) = 2(1, 1) + ' +
            '3(1, −2) with factors 4 and 1. Find the first component of A⁵v.',
          subgoals: [
            {
              label: 'Apply A once, and watch the two coordinates separately',
              detail:
                'A(2u + 3w) = 2Au + 3Aw, which is the first concept of this subject\'s claim ' +
                'that a matrix respects addition and scaling. Then Au = 4u and Aw = 1·w, because ' +
                'that is what u and w were chosen for. So Av = 8u + 3w: the coordinates went ' +
                'from (2, 3) to (8, 3). The first was multiplied by 4, the second by 1, and ' +
                'nothing passed between them.',
              socratic:
                'Push A through the sum. The first concept of this subject established that a ' +
                'matrix distributes over addition and pulls scalars out, so A applied to ' +
                '2u + 3w becomes a combination of Au and Aw with the same two numbers in front. ' +
                'Now substitute what Au and Aw actually are — that is the whole property u and w ' +
                'were selected for. What does the pair of coordinates (2, 3) become, which ' +
                'operation happened to each of the two, and how much of the first coordinate ' +
                'ended up sitting on the second direction?',
            },
            {
              label: 'Say what "nothing passed between them" makes A, as a grid',
              detail:
                'Au is a multiple of u and Aw is a multiple of w, so no part of the u coordinate ' +
                'can ever land on w. A matrix that sends each axis to a multiple of itself has ' +
                'zeros everywhere off its diagonal — the first concept\'s columns rule says the ' +
                'columns are where the axes GO, and here they go to 4 times the first axis and 1 ' +
                'times the second. So written in u and w as the axes, A is [[4, 0], [0, 1]]: the ' +
                'two factors on the diagonal and nothing else. The grid did not change; the ' +
                'description of it did, because the axes did.',
              socratic:
                'The first concept of this subject read a matrix off a map by asking where each ' +
                'basis vector goes and putting the answers in the columns. Run that reading with ' +
                'u and w AS the two basis vectors instead of (1, 0) and (0, 1). Where does A ' +
                'send u, expressed in these axes, and where does it send w? Fill the two columns ' +
                'in. What shape has the grid come out as, which two numbers are in it, and is A ' +
                'a different map now or the same map described differently?',
            },
            {
              label: 'Iterate, and get a formula in n instead of a next step',
              detail:
                'Each application multiplies the first coordinate by 4 and leaves the second ' +
                'alone, so n applications give (2·4ⁿ, 3·1ⁿ) = (2·4ⁿ, 3). Note what this is NOT: ' +
                '`cayley-hamilton` reaches a power by reduction, A⁵ = pA + qI with the pair ' +
                'reached from A² = 5A − 4I applied repeatedly, so that route produces the ' +
                'matrix A⁵ and each power is got from the one before. This route never forms A⁵ ' +
                'at all. It says what happens to v\'s two pieces, separately, with 4⁵ written ' +
                'down in one go. The two agree, and only this one answers "which part of this ' +
                'particular start survives".',
              socratic:
                'You have watched one application multiply one coordinate by 4 and fix the ' +
                'other. Nothing about the second application is different, nor the third, so ' +
                'write down what n applications do to the pair (2, 3) — as an expression in n, ' +
                'not as a procedure. Then set it beside the other route to a power this subject ' +
                'owns: `cayley-hamilton` turns A² into 5A − 4I and grinds upward. Which of the ' +
                'two routes needs to know n in advance to get started, which one tells you about ' +
                'THIS v rather than about the matrix, and what does each one hand you at the end ' +
                '— a pair of coordinates or four entries?',
            },
            {
              label: 'Convert back to ordinary components and read off the one asked for',
              detail:
                'A⁵v = 2·4⁵·(1, 1) + 3·(1, −2) = 2048·(1, 1) + (3, −6) = (2051, 2042), so the ' +
                'first component is 2051. The SHAPE of that number is the point: 2051 is ' +
                '2·4⁵ + 3, one term growing by a factor of 4 every step and one term that has ' +
                'not moved since v was written down. The single integer 2051 hides that, and the ' +
                'two coordinates show it — which is why the eigenbasis is worth the solve the ' +
                'first point paid for.',
              socratic:
                'The coordinates are in the u, w axes and the question asks for an ordinary ' +
                'first component, so rebuild the vector: each coordinate times its own ' +
                'direction, added. Work out 2·4⁵ first, keep the second term exactly as it is, ' +
                'and add position by position. What are the two components, and then look at the ' +
                'first one as a SUM rather than as a total — which of its two pieces is the one ' +
                'that will have grown a thousandfold again by n = 10, which is fixed for ever, ' +
                'and what does that tell you about the direction Aⁿv is pointing for large n?',
            },
          ],
          answer: 'A⁵v = (2051, 2042), and the first component 2051 is 2·4⁵ + 3',
        },
      },
      {
        id: 'whether-there-is-an-eigenbasis-is-a-count-of-directions',
        conceptId: 'diagonalisation',
        statement:
          'Everything above needed TWO independent directions. Distinct factors always supply ' +
          'them. A REPEATED factor may or may not, and then the count has to be computed rather ' +
          'than assumed: the directions belonging to λ are the vectors A − λI sends to the ' +
          'origin, and how many independent ones there are is the NULLITY that `rank-nullity` ' +
          'names. Nullity 2 gives a basis of such directions and a diagonalisation; nullity 1 ' +
          'gives one direction, and no choice of axes can make a map with ONE invariant ' +
          'direction into two independent scalings, because the plane needs two axes.',
        position: 3,
        workedExample: {
          problem:
            'B = [[4, 1], [0, 4]] and C = [[4, 0], [0, 4]] have the same characteristic ' +
            'polynomial, which `cayley-hamilton` used to separate them by their shortest law. ' +
            'How many independent directions does each leave alone, and which of the two has an ' +
            'eigenbasis?',
          subgoals: [
            {
              label: 'Establish that the factors cannot decide it',
              detail:
                'Both have diagonal sum 8 and determinant 16, so both characteristic ' +
                'polynomials are λ² − 8λ + 16 = (λ − 4)² and 4 is the only factor either matrix ' +
                'has. So the shortcut from this concept\'s first point — distinct factors, ' +
                'therefore independent directions — is unavailable for BOTH, and anything that ' +
                'separates them has to be computed from the directions themselves.',
              socratic:
                'The first point of this concept leaned on the two factors being different: two ' +
                'different factors cannot share a direction, so the determinant test was a ' +
                'formality. Compute the diagonal sum and the determinant of each of these two ' +
                'matrices separately — B has a 1 where C has a 0, so you might expect one of ' +
                'the two quantities to notice it. What polynomial does each produce, how many ' +
                'distinct factors does that leave each matrix with, and what does that do to the ' +
                'first point\'s shortcut?',
            },
            {
              label: 'Count B\'s directions from the matrix that collapses',
              detail:
                'B − 4I = [[0, 1], [0, 0]]. Row 1 demands 0·x + 1·y = 0, so y = 0; row 2 demands ' +
                'nothing at all. One genuine condition on two unknowns leaves one free choice, ' +
                'so the vectors B − 4I sends to the origin are exactly the multiples of (1, 0). ' +
                'Rank 1 and nullity 1: ONE independent direction, and the two counts adding to ' +
                '2 is `rank-nullity` doing the arithmetic.',
              socratic:
                'The directions a matrix leaves alone up to a factor of 4 are the vectors ' +
                'B − 4I sends to the origin — which is how `eigenvalues` got every direction it ' +
                'found. Subtract 4I from B and write out what each of the two rows demands of x ' +
                'and y. One of the two rows says nothing whatever, which is the thing to notice. ' +
                'So how many independent conditions do you really have, how many free choices ' +
                'does that leave in two unknowns, and what is the complete set of vectors ' +
                'satisfying them?',
            },
            {
              label: 'Count C\'s, where the same matrix is the zero one',
              detail:
                'C − 4I = [[0, 0], [0, 0]]. Every vector whatever is sent to the origin, so ' +
                'every non-zero vector is a direction C leaves alone. Rank 0 and nullity 2: TWO ' +
                'independent directions, and more than that — ANY two independent vectors will ' +
                'serve, so there is not one eigenbasis here but a choice of them.',
              socratic:
                'Run the identical step on C. Subtract 4I and look at what is left, then ask ' +
                'what each row demands — the answer this time is different in kind rather than ' +
                'in degree. Which vectors does this matrix send to the origin, how many ' +
                'independent directions is that, and is the set of valid eigenbases for C a ' +
                'single one, as the first point\'s example had, or something larger?',
            },
            {
              label: 'Read off which one diagonalises, and pair the counts with the two degrees',
              detail:
                'C has two independent directions, so this concept\'s first point applies to it ' +
                'and C has an eigenbasis — trivially, since C = 4I is already two scalings by 4 ' +
                'in every set of axes. B has one. A basis of the plane needs two independent ' +
                'vectors and B offers one, so there is no basis of invariant directions for B ' +
                'at all and B has no diagonalisation. Now pair this with ' +
                '`cayley-hamilton`: the shortest laws it found were degree 1 for C and degree 2 ' +
                'for B, and the counts here are 2 for C and 1 for B. The matrix with the ' +
                'SHORTER law is the one with MORE directions — which is the pairing that ' +
                'concept computed and deliberately left uninterpreted.',
              socratic:
                'You have a count for each matrix and the first point of this concept says what ' +
                'a count of 2 buys. Apply it to each in turn, and for the one that falls short ' +
                'say what specifically is missing rather than that the method failed: a basis ' +
                'for the plane is a fixed number of independent vectors, and one of these two ' +
                'matrices cannot supply that many invariant directions. Which is which? Then set ' +
                'your two counts beside the two degrees `cayley-hamilton` found for the same ' +
                'pair of matrices. Does the shorter law go with the larger count or the smaller, ' +
                'and does that make the shortest law a worse or a better detector of this ' +
                'property than the characteristic polynomial was?',
            },
          ],
          answer:
            'C leaves two independent directions alone and has an eigenbasis; B leaves one and '
            + 'has no diagonalisation',
        },
      },
    ],
  },
  {
    id: 'spectral-theorem',
    name: 'The spectral theorem',
    subjectId: subject.id,
    scope: {
      id: 'spectral-theorem',
      label: 'The spectral theorem',
      /*
       * TWO OF THE NODE'S `terms` WERE NOT CARRIED, AND THEY ARE NOT THE SAME
       * KIND OF OMISSION.
       *
       * The node's list was "spectral theorem symmetric matrix orthogonal
       * diagonalisation orthonormal eigenbasis". "orthonormal eigenbasis" IS
       * this concept's content and is kept. "orthogonal diagonalisation" names
       * the factorisation A = QΛQᵀ, which this concept deliberately does not
       * write — the same reason the eighth concept refused A = PDP⁻¹ — so
       * carrying it would advertise material that is not here. "orthogonal" on
       * its own is kept, as "orthogonal eigenvectors", because the
       * perpendicularity of the two directions is the first point.
       *
       * Three terms were ADDED rather than inherited, which the node had no
       * reason to carry: "real eigenvalues" is half of what the third point
       * proves, and a learner searching for why a symmetric matrix cannot have
       * a complex factor should land here.
       */
      hint: 'spectral theorem symmetric matrix real eigenvalues orthogonal eigenvectors orthonormal eigenbasis',
      /*
       * THE MAP NODE'S PATTERN, CARRIED VERBATIM — one alternative, no bracket,
       * so the `\b`-after-a-bracket fault two earlier promotions found cannot be
       * present. Not widened to `symmetric matrix`, which would be wrong rather
       * than merely bold: `matrices-and-maps` carries `\bmatri(x|ces)\b` and
       * already claims every title with the word in it, so the widening would
       * buy nothing and would also claim "Symmetric matrix" away from the
       * concept that introduces the grid.
       */
      match: /\bspectral theorem\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'test-a-symmetric-pair-for-a-right-angle',
        statement:
          'Find the two invariant directions of a symmetric 2×2 and show with one dot product '
          + 'that they are perpendicular, which is a stronger fact than the determinant test the '
          + 'previous concept had to make.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'coordinate-by-dot-product-and-the-guarantee-behind-it',
        statement:
          'Read a vector\'s coordinate in perpendicular eigen-axes off a ratio of two dot '
          + 'products rather than by solving a system, and decide from one expression in the '
          + 'entries whether a symmetric grid\'s axes can fail to exist at all.',
        taskKinds: ['evaluate', 'justify'],
      },
    ],
    knowledgePoints: [
      {
        id: 'the-two-directions-of-a-symmetric-grid-are-perpendicular',
        conceptId: 'spectral-theorem',
        statement:
          'The previous concept had to TEST whether two invariant directions are axes at all — '
          + 'put them in the columns of a matrix and check the determinant does not vanish. When '
          + 'the grid is SYMMETRIC, with the entry above the diagonal equal to the one below, '
          + 'the two directions do better than reach the plane: they meet at a right angle. The '
          + 'test for that is the dot product `inner-product-spaces` owns, and for a symmetric '
          + 'grid it comes out 0 every time. Nothing about the determinant test was wrong; this '
          + 'is a stronger fact bought by one condition on the entries.',
        position: 1,
        workedExample: {
          problem:
            'A = [[4, 2], [2, 7]] is symmetric. Find the two directions it leaves alone, and '
            + 'test whether they are perpendicular.',
          subgoals: [
            {
              label: 'Get the two factors from the diagonal sum and the determinant',
              detail:
                'The characteristic polynomial of a 2×2 is λ² − (a + d)λ + (ad − bc), with both '
                + 'coefficients read straight off the grid as `eigenvalues` does it. The diagonal '
                + 'sum is 4 + 7 = 11 and the determinant is 4·7 − 2·2 = 24, so the polynomial is '
                + 'λ² − 11λ + 24 = (λ − 3)(λ − 8) and the two factors are 3 and 8. Symmetry has '
                + 'not been used yet — this step is the previous concepts\' move, unchanged.',
              socratic:
                'This subject reads both coefficients of the characteristic polynomial off the '
                + 'grid: the diagonal sum and the determinant. Compute each of them for this '
                + 'matrix, write down the quadratic they give, and factor it. What are the two '
                + 'numbers? And then a check on which coefficient carries what: if the 2 BELOW '
                + 'the diagonal had been a 5 instead, which of your two coefficients would have '
                + 'changed and which would not?',
            },
            {
              label: 'Find each direction from the single row the subtraction leaves',
              detail:
                'For λ = 8, A − 8I = [[−4, 2], [2, −1]]. The first row demands −4x + 2y = 0, so '
                + 'y = 2x and u = (1, 2) will do; the second row demands 2x − y = 0, which is the '
                + 'same condition — one genuine equation in two unknowns, exactly as `eigenvalues` '
                + 'found every direction it found. For λ = 3, A − 3I = [[1, 2], [2, 4]] and both '
                + 'rows demand x + 2y = 0, so w = (2, −1). Check against A itself: '
                + 'A(1, 2) = (4 + 4, 2 + 14) = (8, 16) = 8(1, 2), and '
                + 'A(2, −1) = (8 − 2, 4 − 7) = (6, −3) = 3(2, −1).',
              socratic:
                'A direction belonging to the factor 8 is a vector that A − 8I sends to the '
                + 'origin, which is how every direction in this subject has been found. Subtract '
                + '8I, write out what each of the two rows demands of x and y, and notice that the '
                + 'two rows are saying one thing. Take the simplest vector satisfying it, then run '
                + 'the whole step again for the factor 3. Finally apply A to each of your two '
                + 'answers — what exactly should come out if you have them right?',
            },
            {
              label: 'Test the pair with the dot product instead of the determinant',
              detail:
                'u · w = 1·2 + 2·(−1) = 2 − 2 = 0, and a zero dot product is a right angle — '
                + 'which is `inner-product-spaces`\' own content and the reason this concept needs '
                + 'it. The previous concept\'s test still passes and is now the weaker of the two '
                + 'facts: the determinant of [[1, 2], [2, −1]] is 1·(−1) − 2·2 = −5, non-zero, so '
                + 'the pair reaches the whole plane. And the previous concept\'s own running '
                + 'matrix FAILS this one: A = [[3, 1], [2, 2]] has directions (1, 1) and (1, −2) '
                + 'with (1, 1) · (1, −2) = 1 − 2 = −1, which is not 0 — those two are axes and are '
                + 'not perpendicular.',
              socratic:
                'You have two directions. The previous concept asked whether they reach the whole '
                + 'plane and answered with a determinant. Ask the different question '
                + '`inner-product-spaces` can answer: multiply the matching components and add '
                + 'them. What number comes out, and what does that number say about the angle '
                + 'between the two? Then run the identical arithmetic on the two directions of '
                + '[[3, 1], [2, 2]] from the previous concept — does that pair pass or fail, and '
                + 'which single entry is different between the two grids?',
            },
            {
              label: 'Say what the two equal off-diagonal entries are doing',
              detail:
                'For a symmetric grid (Au) · w and u · (Aw) are the same number. Write both out '
                + 'in the entries: each is a·u₁w₁ + b·u₂w₁ + b·u₁w₂ + d·u₂w₂, and the two middle '
                + 'terms share the letter b precisely because the entry above the diagonal equals '
                + 'the one below. Now substitute what u and w are: (Au) · w = 8(u · w) and '
                + 'u · (Aw) = 3(u · w), so 8(u · w) = 3(u · w), so 5(u · w) = 0, so u · w = 0. '
                + 'There is no arithmetic left to do. The two factors being DIFFERENT is the other '
                + 'hypothesis the last step used — with one repeated factor it would read '
                + '8(u · w) = 8(u · w) and say nothing, which is the third point of this concept.',
              socratic:
                'Reach the same number by two routes: apply A to u and dot the result with w, '
                + 'then dot u with Aw. Expand both in terms of the entries and the components, '
                + 'remembering that for a symmetric grid the entry above the diagonal and the one '
                + 'below are the SAME letter. Are the two expansions equal? If they are, '
                + 'substitute Au = 8u and Aw = 3w into them and set the results against each '
                + 'other. What equation in u · w have you got, what is the only number it allows, '
                + 'and which step of it would have collapsed into "0 = 0" if the two factors had '
                + 'been equal?',
            },
          ],
          answer:
            'The two directions are (1, 2) belonging to 8 and (2, −1) belonging to 3, and their '
            + 'dot product is 0 — a right angle, forced by the two off-diagonal entries being '
            + 'equal and the two factors being different',
        },
      },
      {
        id: 'perpendicular-axes-make-a-coordinate-one-division',
        conceptId: 'spectral-theorem',
        statement:
          'The previous concept got a vector\'s two coordinates in the eigen-axes by solving two '
          + 'equations in two unknowns. Perpendicular axes make the system unnecessary: dot v '
          + 'with one axis and the other coordinate\'s term vanishes, because the two axes have '
          + 'dot product 0. What is left is c = (v · u)/(u · u) — one division where there was a '
          + 'solve. Scale each axis to length 1 and the divisor becomes 1 as well, which is why '
          + 'the theorem is stated with an ORTHONORMAL basis rather than merely a perpendicular '
          + 'one.',
        position: 2,
        workedExample: {
          problem:
            'A = [[4, 2], [2, 7]] leaves u = (1, 2) alone up to a factor of 8 and w = (2, −1) '
            + 'alone up to a factor of 3, and the previous point showed the two are '
            + 'perpendicular. Find the coordinates of v = (21, 12) in those axes.',
          subgoals: [
            {
              label: 'Dot v with one axis and watch the other coordinate leave',
              detail:
                'v = c₁u + c₂w is the claim, exactly as in the previous concept. Dot both sides '
                + 'with u: the dot product distributes over a sum and scalars come out of it, so '
                + 'v · u = c₁(u · u) + c₂(w · u) is the whole expansion. The last term is c₂ · 0 '
                + 'by the previous point, whatever c₂ turns out to be. One unknown has gone '
                + 'without being eliminated, and that is the entire purchase perpendicularity '
                + 'makes.',
              socratic:
                'You are claiming v is c₁ of one axis plus c₂ of the other, with both unknown. '
                + 'Instead of splitting that into one equation per component, dot both sides with '
                + 'u — the dot product distributes over addition and pulls scalars out, so write '
                + 'the right-hand side as two terms. Now look at the second term and recall what '
                + 'the previous point computed for u · w. What is that term worth, how many '
                + 'unknowns are left, and what did the previous CONCEPT have to do to get as far '
                + 'as one unknown?',
            },
            {
              label: 'Read the first coordinate off as a ratio of two dot products',
              detail:
                'v · u = 21·1 + 12·2 = 45 and u · u = 1·1 + 2·2 = 5, so 45 = 5c₁ and c₁ = 9. '
                + 'Nothing was solved: the previous concept had two equations and a subtraction '
                + 'between them, and this is one division. The divisor u · u is there only because '
                + 'u is longer than 1 — it is the squared length of u, a number about u alone with '
                + 'nothing of v in it.',
              socratic:
                'The equation is now v · u = c₁(u · u), with one unknown. Compute the two dot '
                + 'products — matching components multiplied and added, both times — and divide. '
                + 'What is c₁? Then look hard at where the divisor came from: u · u involves u and '
                + 'nothing else, so what would have to be true of u for the division to be '
                + 'unnecessary altogether?',
            },
            {
              label: 'Repeat on the other axis, and rebuild v to check',
              detail:
                'The same move with w: v · w = 21·2 + 12·(−1) = 42 − 12 = 30 and '
                + 'w · w = 4 + 1 = 5, so c₂ = 6. The check is the previous concept\'s: '
                + '9(1, 2) + 6(2, −1) = (9 + 12, 18 − 6) = (21, 12). ✓ Both axes happen to have '
                + 'squared length 5 here, which is a fact about this matrix and not about the '
                + 'method — each divisor is computed from its own axis and nothing makes two of '
                + 'them agree.',
              socratic:
                'Run the identical step with w in place of u: dot v with it, dot it with itself, '
                + 'divide. Then prove the pair rather than trusting it — multiply each axis by its '
                + 'coordinate and add position by position. Do you get v back? And compare the two '
                + 'divisors you used: are they equal because the method forces it, or because of '
                + 'these two particular vectors?',
            },
            {
              label: 'Scale the axes to length 1, and say what changes and what does not',
              detail:
                'u has length √(1 + 4) = √5, so û = (1/√5, 2/√5), and û · û = 1/5 + 4/5 = 1. In '
                + 'the axes û, ŵ the divisor is 1 and a coordinate is just v · û, with no division '
                + 'at all. That is the ORTHONORMAL eigenbasis, and the spectral theorem is the '
                + 'claim that every symmetric grid has one. The coordinates themselves CHANGE: '
                + 'v · û = 45/√5 = 9√5, which is 9 times the length of u, so the same vector reads '
                + 'as 9 along u and 9√5 along û. Both are right about their own axis — what is '
                + 'fixed by the matrix is the direction, not the number sitting on it.',
              socratic:
                'Compute the length of u, divide u by it, and then dot the result with itself. '
                + 'What comes out, and what does that do to the divisor from the last two steps? '
                + 'Then compute v · û for the scaled axis and set it beside the 9 you found for '
                + 'the unscaled one. The two numbers are different and neither is wrong — so what '
                + 'is each of the two actually counting?',
            },
          ],
          answer:
            'v = 9(1, 2) + 6(2, −1), so its coordinates in those axes are (9, 6) — each one '
            + 'division rather than half of a solved system',
        },
      },
      {
        id: 'symmetry-is-a-guarantee-where-the-count-was-a-check',
        conceptId: 'spectral-theorem',
        statement:
          'The previous concept\'s third point had to COUNT invariant directions, because a '
          + 'repeated factor may supply only one: [[4, 1], [0, 4]] has one and [[4, 0], [0, 4]] '
          + 'has two. For a symmetric grid that count never has to be made, and one expression '
          + 'says why. A 2×2\'s discriminant is (a − d)² + 4bc, and symmetry means c = b, so the '
          + 'second term is 4b² — a square. The whole thing is then never negative, so the two '
          + 'factors are always real; and it is zero only when a = d and b = 0, which is a '
          + 'multiple of the identity, and that is the case the previous concept showed has TWO '
          + 'directions. The matrix that failed got its repeated factor from bc = 0 with b ≠ 0, '
          + 'which symmetry forbids.',
        position: 3,
        workedExample: {
          problem:
            'The previous concept found that B = [[4, 1], [0, 4]] leaves only ONE direction '
            + 'alone, so it has no eigenbasis. Show that no symmetric 2×2 can fail that way, and '
            + 'say which hypothesis B breaks.',
          subgoals: [
            {
              label: 'Write the discriminant for a 2×2 in general, before assuming anything',
              detail:
                'The characteristic polynomial of [[a, b], [c, d]] is λ² − (a + d)λ + (ad − bc), '
                + 'with the two coefficients read off the grid as `eigenvalues` does. For '
                + 'λ² − pλ + q the discriminant is p² − 4q, so here it is '
                + '(a + d)² − 4(ad − bc) = a² + 2ad + d² − 4ad + 4bc = (a − d)² + 4bc. No '
                + 'symmetry has been used — this holds for every 2×2 there is, and the second '
                + 'term is where the hypothesis will go in.',
              socratic:
                'Take a completely general 2×2 and read this subject\'s two coefficients off it: '
                + 'the diagonal sum and the determinant. Put them into the discriminant p² − 4q '
                + 'and expand everything. Three of the terms collect into a single square — what '
                + 'is the fourth term, and which two entries of the grid does it involve?',
            },
            {
              label: 'Put the symmetry in and watch the second term become a square',
              detail:
                'Symmetric means the entry above the diagonal equals the one below: c = b. Then '
                + '4bc = 4b² and the discriminant is (a − d)² + 4b², a sum of two squares. A real '
                + 'square is never negative and neither is a sum of two of them, so a symmetric '
                + '2×2 always has real factors and the quadratic can never fail to have roots. On '
                + 'the first point\'s matrix: (4 − 7)² + 4·2·2 = 9 + 16 = 25, whose square root is '
                + '5, and (11 ± 5)/2 gives back the 8 and the 3.',
              socratic:
                'The hypothesis is a single equation between two entries. Write it down and put it '
                + 'into the term you just isolated. What does 4bc become, and what kind of number '
                + 'is that? Say what the smallest possible value of the whole discriminant is, and '
                + 'what that rules out about the two factors. Then check the claim on the matrix '
                + 'from the first point — does the discriminant you get have the square root the '
                + 'factors 8 and 3 need it to have?',
            },
            {
              label: 'Settle the only case where the two factors coincide',
              detail:
                '(a − d)² + 4b² = 0 needs both squares to vanish at once, so a = d and b = 0, '
                + 'and the grid is [[a, 0], [0, a]] — a multiple of the identity. The previous '
                + 'concept computed exactly that case: C = [[4, 0], [0, 4]] has '
                + 'C − 4I = [[0, 0], [0, 0]], every vector is an invariant direction, the nullity '
                + 'is 2, and any two perpendicular vectors serve as axes. So the one symmetric '
                + 'grid with a repeated factor is the one with the MOST directions rather than the '
                + 'fewest — and the perpendicular pair exists there too, by choice rather than by '
                + 'force, which is the gap the first point\'s argument left open.',
              socratic:
                'Set the expression to zero. It is a sum of two things neither of which can be '
                + 'negative, so what must each of them be worth on its own, and what does that '
                + 'force a, b and d to be? Write the matrix down. Then look at what the previous '
                + 'concept computed for that exact matrix: how many independent invariant '
                + 'directions did it have, and does that make the repeated-factor case the '
                + 'dangerous one here or the safe one?',
            },
            {
              label: 'Name the hypothesis B breaks',
              detail:
                'B = [[4, 1], [0, 4]] has b = 1 and c = 0, so c ≠ b and nothing above applies to '
                + 'it. Its discriminant is (4 − 4)² + 4·1·0 = 0, a repeated factor — reached by '
                + 'the PRODUCT bc being zero while b is not. That route is closed to a symmetric '
                + 'grid, where bc is b² and can only vanish by b vanishing, which forces the '
                + 'multiple of the identity. So B is not a counterexample to anything here: it is '
                + 'the demonstration that the hypothesis does work, and the obstruction the '
                + 'previous concept found needs an unequal pair of off-diagonal entries to exist '
                + 'at all.',
              socratic:
                'Compare B\'s two off-diagonal entries — does it satisfy the hypothesis every step '
                + 'above used? Now compute its discriminant from the general formula. It comes out '
                + 'zero, so B has a repeated factor; but the step before this showed what a zero '
                + 'discriminant forces on a SYMMETRIC grid. Which of the two entries in the '
                + 'product bc is zero for B, and why can a symmetric grid never make that product '
                + 'zero the same way?',
            },
          ],
          answer:
            'A 2×2\'s discriminant is (a − d)² + 4bc, which symmetry turns into (a − d)² + 4b² — '
            + 'never negative, and zero only for a multiple of the identity. B reaches a repeated '
            + 'factor through bc = 0 with b ≠ 0, which is open only to an unsymmetric grid',
        },
      },
    ],
  },
]

/**
 * The edges.
 *
 * One chain, each link a real dependency. Multiplication needs the map reading
 * because the row-by-column rule is *derived* from composition rather than
 * stated. The determinant needs multiplication because `det(AB) = det(A)det(B)`
 * is a third of the concept. And the inverse needs the determinant outright —
 * the formula divides by it.
 *
 * The cross-subject edges this subject rests on — `function-concept` under
 * `matrices-and-maps`, `function-composition` under `matrix-multiplication`,
 * `vectors-and-spans` under `matrices-and-maps`, and `gaussian-elimination`
 * under `determinant` — are NOT here. They cannot be: an edge naming a concept
 * this ontology does not contain fails `ontologyProblems` on the subject
 * viewed alone. They live in the linear-algebra area's `links`, which is the
 * field for an edge whose endpoints are both outside the area declaring it.
 *
 * Three of those four now name an AUTHORED concept rather than a map node, and
 * `gaussian-elimination` is the one that changed most recently: the edge is
 * the same edge and the entry was not touched, but the far end acquired
 * material, so a prerequisite that gated nothing now gates. `links` never
 * cared whether an end was a node or a concept, which is exactly why that kind
 * of change is invisible from the entry.
 */
const EDGES: ConceptEdge[] = [
  {
    id: 'matrices-and-maps->matrix-multiplication',
    from: 'matrices-and-maps',
    to: 'matrix-multiplication',
    kind: 'prerequisite',
    promotedBy: 'author:matrices-and-determinants',
  },
  {
    id: 'matrix-multiplication->determinant',
    from: 'matrix-multiplication',
    to: 'determinant',
    kind: 'prerequisite',
    promotedBy: 'author:matrices-and-determinants',
  },
  {
    id: 'determinant->matrix-inverse',
    from: 'determinant',
    to: 'matrix-inverse',
    kind: 'prerequisite',
    promotedBy: 'author:matrices-and-determinants',
  },

  {
    id: 'matrix-multiplication=>matrices-and-maps',
    from: 'matrix-multiplication',
    to: 'matrices-and-maps',
    kind: 'encompasses',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'An entry of a product is A applied to a column of B, so every multiplication task also ' +
      'applies a matrix to a vector.',
  },
  {
    id: 'matrix-inverse=>determinant',
    from: 'matrix-inverse',
    to: 'determinant',
    kind: 'encompasses',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'The inverse formula divides by the determinant, so computing one computes the other — ' +
      'and the singular case is a determinant question with no division at all.',
  },
  {
    id: 'matrix-inverse=>matrix-multiplication',
    from: 'matrix-inverse',
    to: 'matrix-multiplication',
    kind: 'encompasses',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'Verifying an inverse IS multiplying it by the original and checking the identity, so an ' +
      'inverse task performs a product with its answer known in advance.',
  },

  /**
   * The one real interference in this subject, and it is the error that makes
   * matrix algebra feel arbitrary: AB and BA are different, so every scalar
   * habit — cancelling, reordering a product, expanding (A+B)² — is wrong here
   * in a way that still produces a confident answer.
   *
   * Introduced alongside the determinant it is worse, not better, because
   * det(AB) = det(A)det(B) DOES commute, being a product of numbers. A learner
   * meeting both in one set has every reason to conclude the matrices commute
   * too.
   */
  {
    id: 'matrix-multiplication~determinant',
    from: 'matrix-multiplication',
    to: 'determinant',
    kind: 'interferes_with',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'det(AB) = det(A)det(B) is commutative because determinants are numbers, while AB and BA ' +
      'are not. Practised together, the determinant rule supplies exactly the false reassurance ' +
      'that matrix products can be reordered — which is the error multiplication exists to ' +
      'prevent.',
  },

  /*
   * THE FIFTH CONCEPT'S EDGES, AND THE ONE OF ITS THREE `needs` THAT COULD COME
   * HERE.
   *
   * The map node declared three prerequisites — `determinant`,
   * `basis-and-dimension` and `polynomial-roots` — and exactly one of them is a
   * concept of this subject, so exactly one can be an edge in this file. An
   * authored ontology may only name concepts it contains; the other two join
   * two concepts in two different ontologies and are `links` entries of
   * `linear-algebra`, the area that owned the departing node. See
   * atlas-structures.ts, where the twelfth departure records both.
   *
   * THE CHAIN FORKS HERE RATHER THAN LENGTHENING, which is worth stating
   * because four promotions into this subject had made it a straight line. The
   * node named `determinant` and not `matrix-inverse`, and that is right: the
   * characteristic equation needs a determinant to vanish and never needs
   * anything inverted. So `determinant` now gates two concepts — the inverse
   * and this — and neither waits on the other.
   */
  {
    id: 'determinant->eigenvalues',
    from: 'determinant',
    to: 'eigenvalues',
    kind: 'prerequisite',
    promotedBy: 'author:matrices-and-determinants',
  },

  /*
   * TWO CREDIT EDGES, AND BOTH ARE THE SAME CLAIM THE OTHER TWO `encompasses`
   * ENTRIES ABOVE MAKE: the work this concept asks for IS the earlier concept's
   * work, so a learner who has just done it should not be handed the earlier
   * one as though untouched.
   */
  {
    id: 'eigenvalues=>determinant',
    from: 'eigenvalues',
    to: 'determinant',
    kind: 'encompasses',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'The characteristic polynomial IS a 2×2 determinant with a letter down the diagonal, so ' +
      'forming one computes ad − bc; and the reason the equation is the right one to solve is ' +
      'the determinant concept\'s own reading of a vanishing determinant as a collapse.',
  },
  {
    id: 'eigenvalues=>matrices-and-maps',
    from: 'eigenvalues',
    to: 'matrices-and-maps',
    kind: 'encompasses',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'Testing a candidate direction is applying the matrix to a vector and comparing, so the ' +
      'first knowledge point and its task are the row rule performed with the answer\'s shape ' +
      'known in advance.',
  },

  /*
   * THE SIXTH CONCEPT'S EDGES, AND IT IS THE CHEAPEST FILING THIS FILE HAS HAD.
   *
   * The map node declared ONE prerequisite, `eigenvalues`, and that is a concept
   * of this subject — so the whole of what the promotion stranded is the single
   * edge below and no area `links` entry was needed anywhere. Nothing since the
   * fifty-first has had that shape, and it is the reason this node was taken
   * ahead of the other two the fifty-third left ready.
   *
   * THE CHAIN LENGTHENS RATHER THAN FORKING AGAIN. The fifth concept forked the
   * subject at `determinant`; this one extends the eigenvalue branch by one and
   * leaves the inverse branch alone, so the subject is now a fork with a long
   * arm and a short one. That is the right shape: Cayley–Hamilton needs the
   * characteristic polynomial and has no use for an inverse, even though it can
   * produce one.
   */
  {
    id: 'eigenvalues->cayley-hamilton',
    from: 'eigenvalues',
    to: 'cayley-hamilton',
    kind: 'prerequisite',
    promotedBy: 'author:matrices-and-determinants',
  },

  /*
   * TWO CREDIT EDGES, AND A THIRD DELIBERATELY NOT DECLARED.
   *
   * The two below are the same claim the `encompasses` entries above make: the
   * work this concept asks for IS the earlier concept's work, so a learner who
   * has just done it should not meet the earlier one as though untouched.
   *
   * The third would be `cayley-hamilton => determinant`, and it is left out
   * rather than forgotten. The determinant does appear — ad − bc is one of the
   * two coefficients — but it arrives as part of the characteristic polynomial,
   * which is `eigenvalues`' own content, and `eigenvalues => determinant`
   * already carries exactly that credit. Declaring it here would credit one
   * piece of work twice and would weaken the claim the other entries make.
   */
  {
    id: 'cayley-hamilton=>eigenvalues',
    from: 'cayley-hamilton',
    to: 'eigenvalues',
    kind: 'encompasses',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'Every point here starts by building the characteristic polynomial from the diagonal sum ' +
      'and ad − bc, which is the eigenvalue concept\'s own first move; and the third point ends ' +
      'by counting the directions a matrix leaves alone, which is that concept\'s last one.',
  },
  {
    id: 'cayley-hamilton=>matrix-multiplication',
    from: 'cayley-hamilton',
    to: 'matrix-multiplication',
    kind: 'encompasses',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'Squaring a matrix is the row-by-column rule with both factors the same, so verifying the ' +
      'theorem performs a full product — and the second point\'s check does a second one, with ' +
      'the answer already known from the reduction.',
  },

  /*
   * THE SEVENTH CONCEPT'S EDGES, AND THE CREDIT EDGE IS WHY THE CONCEPT IS IN
   * THIS FILE AT ALL.
   *
   * The map node declared two prerequisites — `conditional-probability` and
   * `eigenvalues` — and a credit claim, `exercises: ['eigenvalues']`. Only one
   * of those three names a concept of this subject on its own terms, so a run
   * ranking the filing by stranded prerequisites would have sent it to
   * `chance-and-events`, where its probability prerequisite already lives and
   * where it strands one edge either way.
   *
   * THE EDGE KIND DECIDED IT INSTEAD, and the heading four above this one is
   * the precedent running the other way. `exercises` expands into an
   * `encompasses` edge; an authored ontology may only name concepts it
   * contains, and an area's `links` hard-codes `prerequisite` and carries no
   * kind. So an `encompasses` edge between two subjects is expressible NOWHERE.
   * Filed with the probability, this concept's credit claim on `eigenvalues`
   * would have been deleted in silence with every suite green — the thing that
   * happened to `counting-probability`'s claim at the forty-sixth promotion.
   * Filed here it is the ordinary entry below, and the probability prerequisite
   * becomes a `links` entry on `probability`, the area the node left.
   *
   * THE MATERIAL AGREES WITH THE STRUCTURE, which is what makes this a filing
   * rather than a workaround. `gaussian-elimination` went to
   * `expressions-and-equations` because with no grid to display, row reduction
   * on three equations IS three equations — a matrix concept whose material
   * never shows a matrix. The test run on this concept is the same one with the
   * answer reversed: a transition matrix is on the page in all three points,
   * the two-step probability is an entry of P², and the steady state and the
   * rate of approach are the two eigenvalues. What the probability supplies is
   * the reason the entries multiply and add as they do, and that arrives
   * through the `links` entry as a prerequisite.
   */
  {
    id: 'eigenvalues->markov-chains',
    from: 'eigenvalues',
    to: 'markov-chains',
    kind: 'prerequisite',
    promotedBy: 'author:matrices-and-determinants',
  },

  /*
   * TWO CREDIT EDGES, AND THE THIRD LEFT OUT FOR THE REASON THE SIXTH
   * CONCEPT'S BLOCK GIVES.
   *
   * The first is the node's own `exercises` claim, re-declared rather than
   * inherited: `expandEdges` built it from the node, so deleting the node
   * deleted it, and nothing would have gone red.
   *
   * `markov-chains => determinant` is available and absent on purpose. det P
   * does appear — it is the product check on the two eigenvalues in the third
   * point's first subgoal — but it arrives as `eigenvalues`' own invariant
   * relation, and `eigenvalues => determinant` already carries that credit.
   */
  {
    id: 'markov-chains=>eigenvalues',
    from: 'markov-chains',
    to: 'eigenvalues',
    kind: 'encompasses',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'The steady state IS an eigenvector for λ = 1 and the rate of approach IS the second ' +
      'eigenvalue, so two of the three points are the eigenvalue concept\'s own moves — apply ' +
      'the matrix to a candidate and compare, then recover a direction from the one equation a ' +
      'singular matrix leaves. The second eigenvalue even comes from that concept\'s closing ' +
      'sum-and-product check rather than from a polynomial.',
  },
  {
    id: 'markov-chains=>matrix-multiplication',
    from: 'markov-chains',
    to: 'matrix-multiplication',
    kind: 'encompasses',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'The first point\'s whole move is recognising a sum over the middle state as row i against ' +
      'column j, so a two-step probability is computed by performing one entry of P·P — the ' +
      'multiplication rule with both factors the same matrix, reached from the probability side ' +
      'rather than stated.',
  },

  /*
   * THE EIGHTH CONCEPT'S EDGES, AND THE FIRST PROMOTION INTO THIS SUBJECT THAT
   * OWES AN AREA `links` ENTRY.
   *
   * The map node declared TWO prerequisites. `eigenvalues` is a concept of this
   * subject, so that edge is the ordinary entry below. `rank-nullity` is a
   * concept of `vectors-and-independence`, so its edge CANNOT be here — an
   * authored ontology may only name concepts it contains, and `ontologyProblems`
   * rejects the unknown endpoint when the subject is viewed alone. It is a
   * `links` entry on `linear-algebra` in atlas-structures.ts, the area the node
   * left, filed there rather than with either subject because that area owns
   * neither end. Six promotions into this subject have cost zero `links`
   * entries and this one costs one, which is a fact about the node and not a
   * change of practice: this is the first concept here that needs a DIMENSION
   * COUNT rather than an entry.
   *
   * THE EIGENVALUE BRANCH NOW FORKS THREE WAYS. `cayley-hamilton`,
   * `markov-chains` and this all hang off `eigenvalues` directly and none of
   * them off each other — correctly, since the reduction rule, the transition
   * matrix and the change of axes each use the eigenvalue and none uses
   * another's output. The third point of this concept reads
   * `cayley-hamilton`'s two matrices and its two degrees, which is a borrowing
   * and not a dependency: the degrees are quoted as a cross-check on a count
   * computed here from scratch, so a learner who has not done that concept
   * loses the last paragraph of one subgoal and nothing else. An edge would
   * have gated three points on a concept two of them never touch.
   */
  {
    id: 'eigenvalues->diagonalisation',
    from: 'eigenvalues',
    to: 'diagonalisation',
    kind: 'prerequisite',
    promotedBy: 'author:matrices-and-determinants',
  },

  /*
   * TWO CREDIT EDGES, AND THE SECOND ONE IS THE LESS OBVIOUS HALF OF THE WORK.
   *
   * `eigenvalues` is the expected one: this concept opens by collecting both
   * directions that concept found and spends its whole second point on the
   * factors belonging to them.
   *
   * `determinant` is declared here where `cayley-hamilton` deliberately did
   * NOT declare it, and the difference is worth stating because the two look
   * alike. There, ad − bc arrived only as a coefficient of the characteristic
   * polynomial, which is `eigenvalues`' own content already credited by
   * `eigenvalues => determinant`. Here the determinant is taken of a DIFFERENT
   * matrix — the one holding the two directions as its columns — and it is
   * taken for that concept's own reason, a vanishing determinant meaning a
   * collapse. That is the second point of `determinant` performed on a grid
   * nothing else in this subject builds, so the credit is this concept's to
   * claim rather than a second claim on work already credited.
   */
  {
    id: 'diagonalisation=>eigenvalues',
    from: 'diagonalisation',
    to: 'eigenvalues',
    kind: 'encompasses',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'The first point begins by collecting both invariant directions and both factors that ' +
      'concept produced, the second point rests entirely on Au = λu for each of them, and the ' +
      'third gets its counts the way that concept got every direction it found — by solving ' +
      '(A − λI)v = 0.',
  },
  {
    id: 'diagonalisation=>determinant',
    from: 'diagonalisation',
    to: 'determinant',
    kind: 'encompasses',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'Deciding whether the two directions are axes at all is ad − bc taken on the matrix ' +
      'holding them as its columns, and the reading that makes the answer mean something is ' +
      'that concept\'s own: a vanishing determinant is a collapse, so a non-zero one is the two ' +
      'columns reaching the whole plane.',
  },

  /*
   * THE NINTH CONCEPT HANGS OFF THE EIGHTH AND NOT OFF THE EIGENVALUE, which
   * is the first time the eigenvalue branch has gained a second level rather
   * than a fourth sibling.
   *
   * `cayley-hamilton`, `markov-chains` and `diagonalisation` all sit directly
   * on `eigenvalues` because none of them uses another's output. This one does:
   * its first point inherits "two directions taken together are axes" and its
   * second point replaces the 2×2 solve that concept paid for. Strip
   * `diagonalisation` out and there is nothing for the dot product to be an
   * improvement ON, so the edge is the content rather than a tidy ordering.
   *
   * `inner-product-spaces` IS THE OTHER PREREQUISITE AND CANNOT BE DECLARED
   * HERE. It is a concept of `vectors-and-independence`, and an authored
   * ontology may only name concepts it contains — `ontologyProblems` reports an
   * unknown endpoint otherwise. That edge is a `links` entry on
   * `linear-algebra`, the area that owned the departing node, and it is in
   * atlas-structures.ts.
   */
  {
    id: 'diagonalisation->spectral-theorem',
    from: 'diagonalisation',
    to: 'spectral-theorem',
    kind: 'prerequisite',
    promotedBy: 'author:matrices-and-determinants',
  },

  /*
   * TWO CREDIT EDGES, AND THE INTERESTING PART IS THE THIRD ONE THIS CONCEPT
   * CANNOT DECLARE.
   *
   * `diagonalisation` and `eigenvalues` are both plainly exercised and both are
   * concepts of this subject, so both are ordinary entries.
   *
   * `determinant` IS DECLINED, which puts this concept with `cayley-hamilton`
   * rather than with `diagonalisation`, and the asymmetry is deliberate. The
   * eighth concept claimed the determinant because it took ad − bc on a
   * DIFFERENT matrix — the one holding the two directions as columns — for that
   * concept's own reason. This one never builds that matrix: the whole point of
   * the second knowledge point is that a dot product replaces it. The only
   * determinant here is the coefficient of the characteristic polynomial, which
   * is `eigenvalues`' own content and is already credited by
   * `eigenvalues => determinant`. So declaring it would credit one piece of work
   * twice, which is the test the sixth concept applied and the eighth passed the
   * other way.
   *
   * `inner-product-spaces` IS EXERCISED AND THE EDGE IS EXPRESSIBLE NOWHERE,
   * which is a real cost of this filing and is recorded rather than worked
   * around. Every dot product in this concept is that concept's content, so a
   * learner who does this material has demonstrated it and should not have it
   * come due as though untouched — which is exactly what `encompasses` exists
   * for. But the two ends sit in two ontologies, so this file may not name it,
   * and `MapArea.links` hard-codes `kind: 'prerequisite'` and so cannot carry a
   * credit edge either. The same shape cost `markov-chains` its
   * `exercises: ['eigenvalues']` had it been filed in `chance-and-events`; here
   * the filing is right for every other reason and the edge is the price. It is
   * asserted as an ABSENCE in tests/atlas.mjs so that a later run adding the
   * kind to `links` has somewhere to look for what it unblocks.
   */
  {
    id: 'spectral-theorem=>diagonalisation',
    from: 'spectral-theorem',
    to: 'diagonalisation',
    kind: 'encompasses',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'The second point computes a vector\'s coordinates in the two invariant directions, which ' +
      'is that concept\'s first point reached by a cheaper route and checked by rebuilding the ' +
      'vector exactly as it did; and the third point settles the repeated-factor case that ' +
      'concept had to leave as a computation, on the same two matrices.',
  },
  {
    id: 'spectral-theorem=>eigenvalues',
    from: 'spectral-theorem',
    to: 'eigenvalues',
    kind: 'encompasses',
    promotedBy: 'author:matrices-and-determinants',
    rationale:
      'The first point finds both factors from the diagonal sum and the determinant and then ' +
      'both directions by solving (A − λI)v = 0 on each — that concept\'s whole method, run ' +
      'twice from scratch rather than quoted — and the third point works with the discriminant ' +
      'of the same characteristic polynomial in letters.',
  },
]

export const MATRICES_AND_DETERMINANTS: ConceptOntology = {
  subject,
  concepts: CONCEPTS,
  edges: EDGES,
}
