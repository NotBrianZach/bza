/**
 * A seventh subject ontology: the step from arithmetic into algebra.
 *
 * ── Why this subject, and why it is its own ───────────────────────────────
 *
 * `variables-and-expressions` was a map node in `algebra-foundations`, and it
 * was the single unwritten concept standing on the route of TWO journeys —
 * "Run a function backwards" and "Find where an expression breaks" — each of
 * which had exactly one unwritten step left. Writing it finishes both, which
 * is worth more than reducing a sixteen-step route to fifteen.
 *
 * It is a subject of its own rather than an addition to an existing one, and
 * the reason is the same one that produced ontology-arithmetic.ts. Every
 * other authored subject declares a boundary in its `covers` that that concept
 * falls outside of:
 *
 *  - `arithmetic-foundations` says "nothing symbolic — the moment a letter
 *    stands for an unknown it is algebra". That is exactly this concept.
 *  - `rational-expressions` starts at polynomial arithmetic, and
 *    `polynomial-arithmetic` is the ROOT of that subject's own view. Filing
 *    this underneath it would make that root gated, so the whole subject
 *    would stop being introducible on its own terms.
 *  - `functions-and-inverses` is about functions. A letter standing for a
 *    number is what a function is written WITH, not a kind of function.
 *
 * So the layer beneath gets its own subject and joins the rest through the
 * area's `links`, which is the pattern ontology-arithmetic.ts established:
 * each subject keeps a standalone view that is still a valid, walkable
 * ontology, and the gates between subjects exist only in the composed map.
 *
 * ── THE SECOND CONCEPT, AND THE REFUSAL IT HAD TO OVERTURN ────────────────
 *
 * `linear-equations` is the other half the subject was named for, and this
 * file declined it IN WRITING when it was created. The refusal is reproduced
 * here rather than deleted, because half of it was right and the half that was
 * wrong is wrong in a way worth being able to recognise again:
 *
 *   Solving is a genuinely different skill from reading — it is about which
 *   operations preserve a truth, not about what a letter means — and it needs
 *   a task kind this build does not have: "solve for x" asks for the SET of
 *   numbers satisfying a condition, and no `NamedForm` and no `evaluate`
 *   target expresses a solution set. Authoring them as substitute-and-check
 *   tasks would drill verification and never ask for the solving, which is the
 *   proxy-task failure tasks.ts warns about.
 *
 * THE FIRST SENTENCE STANDS. There is still no `solve` kind, a solution is in
 * general a set, and no `evaluate` target expresses one. Nothing below claims
 * otherwise.
 *
 * THE LAST SENTENCE WAS FALSE, and types.ts names the counterexample three
 * screens from where the refusal was written. `solve-exponential-1` is a
 * shipped solve-for-x task of kind `evaluate`: it asks for the x satisfying
 * 9^x = 27, and its `given` carries `log(c, b)` — the expression the METHOD
 * leaves x equal to once logs have been taken of both sides. The learner reads
 * the equation, does the solving, and submits a number that is ruled exactly.
 * That is not substitute-and-check. The refusal had collapsed two different
 * limits into one: `evaluate` cannot express a solution SET, but it rules a
 * solution VALUE perfectly, and "the number the method produces" is a value.
 *
 * So the three tasks below that ask for a solution carry the method's own
 * output in `given` — `(c + b)/a` for ax − b = c, `(d - b)/(a - c)` for
 * ax + b = cx + d — and the prompt carries the equation. Same shape as the
 * exponential one, for the same reason, and the one-variable case is where it
 * is safest: with a ≠ 0 there is exactly one solution, so the set and the
 * value coincide and nothing is being rounded off.
 *
 * ── THE THIRD CONCEPT, AND THE OTHER HALF OF THAT SAME REFUSAL ────────────
 *
 * `systems-of-linear-equations` was declined in writing twice: once by the
 * section this one replaces, and once more sharply in tests/atlas.mjs, which
 * said it "DOES NOT INHERIT THE UNBLOCKING" above, on the grounds that a
 * system "resolves to a point, a line, or nothing", that "no solution" and
 * "every point on this line" are not values, and that the solution-set limit
 * therefore binds it "directly and in its own right". That is a better
 * argument than the first refusal made, it is careful to disclaim the easy
 * mistake of inheriting a block, and it is still wrong. How it is wrong is the
 * part worth keeping, because the same shape has now caught three concepts in
 * this build:
 *
 *   A SOLUTION SET IS NOT ONE THING TO ASK FOR. What `evaluate` cannot take is
 *   a set AS AN ANSWER. What it can take is the NUMBER THAT DECIDES ONE. For a
 *   system those are two different questions, and only the first is blocked.
 *
 * In the generic case the answer is a POINT. A point is not a value, and it is
 * TWO values — so a pair of `evaluate` tasks is what a point costs, which is a
 * price rather than an obstacle. The two tasks on the first knowledge point
 * ask for the x and for the y of one system, and neither number can be reached
 * without carrying out the elimination. tasks.ts already ships a pair that
 * means nothing read singly and the whole knowledge point read together —
 * `gained-solution-satisfies-the-new-equation-1` with
 * `gained-solution-fails-the-original-1` — so this is an established shape in
 * the file rather than one invented to get past a refusal.
 *
 * `given` carries the METHOD'S OWN OUTPUT here as it does above, and that is
 * what makes the first point honest rather than formulaic. Eliminate y from
 * ax + by = c and dx + ey = f on the letters instead of on the numbers —
 * multiply the first by e, the second by b, subtract — and what is left is
 * (ae − bd)x = ce − bf. So `(c*e - b*f)/(a*e - b*d)` is not a formula being
 * quoted at the learner; it is the elimination they are being asked to do,
 * performed once in general. The same is true of the substitution task, whose
 * `given` is what putting ax + b in for y leaves.
 *
 * In the DEGENERATE cases the limit binds exactly as the refusal said, and the
 * concession is worth stating before the answer to it: no task in this concept
 * asks how many solutions a system has, because "none" and "every point on
 * this line" are not values and nothing below pretends they are. What IS
 * askable is the number the elimination LEAVES. Double 2x + 3y = 7 and take
 * 4x + 6y = 11 off it and both letters go together, leaving 0 = 3; do it
 * against 4x + 6y = 14 instead and it leaves 0 = 0. Three and nought are
 * values, they are produced by doing the mathematics rather than by reporting
 * a conclusion about it, and which of the two comes out IS the distinction
 * between no solutions and infinitely many. The concept above reached the same
 * place by the same route for its own third point, where one number satisfying
 * a transformed equation and failing the original was the only form in which
 * "the solution set changed" could be said.
 *
 * AND THE DECIDING NUMBER IS THE DENOMINATOR OF THE FIRST POINT'S ANSWER,
 * which is the one fact that makes this a single concept rather than three
 * loosely related procedures. ae − bd is what the elimination divides by, and
 * it is zero exactly when one equation's left side is a multiple of the
 * other's — which is when both letters cancel together and the right-hand
 * sides are left to decide between nothing and the whole line. 2·6 − 3·4 = 0
 * for the pair in the third point; 2·(−1) − 3·5 = −17 for the system in the
 * first. The third knowledge point ends there deliberately.
 *
 * WHAT REMAINS TRUE AFTER ALL THREE PROMOTIONS. There is no `solve` kind, a
 * solution is in general a set, and no `evaluate` target expresses one.
 * Nothing above claims otherwise, and the sentence that keeps failing is never
 * that one — it is the inference from it to "therefore this concept cannot be
 * authored". That inference has now been drawn and withdrawn three times, for
 * `dot-product-geometry` (ontology-vectors.ts, where the useful question
 * turned out to be which DIRECTION the engine limit ran in: evaluating cos 16°
 * is out of reach, producing a cosine as a quotient is arithmetic), for
 * `linear-equations` above (a set against a value), and for this one (a set
 * against the number that decides a set). Three is enough to call it a
 * pattern: a refusal resting on a task-kind limit should name the exact
 * question it cannot ask, because the neighbouring question is usually askable
 * and is usually the one worth asking.
 *
 * ── THE FOURTH CONCEPT, AND THE FOURTH TIME THAT INFERENCE WAS WITHDRAWN ───
 *
 * `gaussian-elimination` was the last unwritten concept on any journey's route
 * in the whole build, and two files refused it in writing. Reproduced rather
 * than deleted, for the reason the refusals above are:
 *
 *   ontology-matrices.ts: "row reduction's answer is a matrix in a normal
 *   form, and checking 'is this in reduced row echelon form' is a `form` check
 *   over a structure the engine has no type for."
 *
 *   tests/atlas.mjs: what stops it is that "solve for x" asks for a solution
 *   SET and no `NamedForm` and no `evaluate` target expresses one, "which is a
 *   decision about what counts as evidence rather than an authoring job".
 *
 * BOTH HALVES OF THE FIRST ONE ARE TRUE AND NEITHER IS A BLOCK. There is no
 * matrix type, and `form` cannot express row-echelon shape. What follows from
 * that is not "this concept cannot be authored" but "this concept cannot be
 * authored AS A MATRIX TASK" — and ontology-matrices.ts had already settled
 * what to do about exactly that, two headings above the refusal: the engine
 * has no matrix type, so every task there asks for ONE ENTRY with the grid
 * living in the prompt. That is not a reduction of the subject, as that file
 * argues at length; it is how the subject is performed. The same move applied
 * here does not even need a grid in the prompt, because row reduction on three
 * equations is three equations, and that is what the material below is written
 * as throughout.
 *
 * THE SECOND REFUSAL IS THE SAME SENTENCE THIS FILE HAS ALREADY WITHDRAWN
 * TWICE, applied a third time and wrong for the third time. The answer to a
 * 3×3 solve is a TRIPLE, so it is not a value, and it is three values — a
 * triple costs three tasks the way a point cost two, which is a price and not
 * an obstacle. The forward pass produces the first of the three outright, and
 * the two tasks on the second knowledge point are the other two. When a row
 * empties the answer is again not a value, and again the number that DECIDES
 * it is: 0 = 3 against 0 = 0, generalised one letter up from the concept above.
 *
 * So the inference has now been drawn and withdrawn FOUR times — for
 * `dot-product-geometry`, for `linear-equations`, for
 * `systems-of-linear-equations`, and here. Each withdrawal was cheaper than
 * the last because the pattern was already written down, and the fourth took
 * the last unwritten concept off the last unfinished route. A refusal resting
 * on a task-kind limit should name the exact question it cannot ask; the
 * neighbouring question is usually askable, and is usually the one worth
 * asking.
 *
 * WHAT A FOURTH EXPIRY SAYS ABOUT THE REMAINING ONES. `linear-inequalities`
 * below is still blocked and the paragraph on it is still the right analysis —
 * it names a different obstacle rather than the same one waiting out its term.
 * The distinction to carry forward is that three of the four expired refusals
 * described the ANSWER'S SHAPE and the surviving ones describe the MOVE: an
 * answer's shape can almost always be swapped for a deciding number, and a
 * claim about the relation symbol has no number behind it to swap to.
 *
 * ── THE FIFTH CONCEPT, AND THE FIRST ONE NO REFUSAL STOOD IN FRONT OF ─────
 *
 * `nonlinear-systems` was a node of `algebra-foundations` and is the last
 * concept below. Four files had argued against the four concepts above it and
 * not one of them mentions this node, which is worth a sentence because it is
 * the first time that has been true in this subject: the three expired refusals
 * were all the same inference from the same task-kind limit, and this node never
 * attracted one because its answer was never the problem. A line meeting a
 * conic has two intersection points, each of them a pair of numbers, and a pair
 * costs two tasks — which is the price `systems-of-linear-equations` already
 * paid two concepts up.
 *
 * IT IS A FORK AND NOT THE FIFTH LINK OF THE CHAIN, which is the one structural
 * thing about this promotion that a reader must not get wrong. The four
 * concepts above are a chain — reading, then one equation, then two, then three
 * with the order fixed — and every assertion written about this subject so far
 * could have been phrased as an ordered walk and still have been correct. This
 * concept rests on `systems-of-linear-equations`, four back from the end of the
 * array and NOT on `gaussian-elimination` directly above it. Three unknowns are
 * nothing to do with it; what it borrows is the two-equation idea that a
 * solution is a PAIR and that one equation can be spent to remove one letter.
 * So `systems-of-linear-equations` now has two dependents in this file where it
 * had one, and an assertion phrased as "the subject is a chain in array order"
 * would accept this concept hung off the row reduction by accident. What
 * tests/concepts-logic.mjs asserts instead is the branch POINT, by name.
 *
 * ── THE OTHER PREREQUISITE IS THE QUADRATIC, AND IT COULD NOT COME HERE ───
 *
 * The node declared two `needs`. `systems-of-linear-equations` is a concept of
 * this subject, so that edge is an ordinary prerequisite below.
 * `quadratic-formula` is a concept of `rational-expressions`, and an authored
 * ontology may only name concepts it contains — so that edge has nowhere to
 * live but `ALGEBRA_FOUNDATIONS.links`, filed with the area that owned the
 * departing node rather than with the subject holding the far end. Both of its
 * ends are authored, so unlike a `links` entry pointing at an unwritten node it
 * gates from the moment it exists.
 *
 * That makes two promotions in a row costing `links` an entry, where the first
 * three cost it nothing. The cause is the same one the paragraph on the fourth
 * promotion names and it is not an accident of this area: a branch authored
 * from the bottom up keeps finding a local owner for its stranded edges, and
 * stops the moment a node's `needs` reach sideways into a subject somebody else
 * wrote. This one reaches into the quadratics, which were authored long before
 * this file existed.
 *
 * `confusedWith` on the departing node: NONE, checked before deleting it, as on
 * the four promotions above. `exercises`: none either, which the fourth
 * promotion had and which is why it is now checked separately — a map node's
 * `exercises` becomes an `encompasses` edge in `expandEdges` and vanishes with
 * the node just as silently as a `confusedWith` does. Both absences are
 * asserted rather than described, because an absence has to be looked for to be
 * known.
 *
 * ── AND NO CREDIT EDGE, WHICH IS A JUDGEMENT RATHER THAN AN OVERSIGHT ─────
 *
 * `gaussian-elimination => systems-of-linear-equations` is in the list below
 * because the last step of the forward pass IS a two-equation elimination, and
 * the two tasks are ruled by the SAME expression at different coefficients.
 * The obvious move is to claim the same thing here, on the grounds that the
 * first knowledge point substitutes one equation into another and the second
 * concept's second point is called `substitution-reduces-the-system-to-one-
 * equation`.
 *
 * Measured against the tasks rather than against the names, it does not hold.
 * What a learner performs here is the quadratic formula at coefficients the
 * substitution produced — `nonlinear-line-meets-circle-x-1`'s expression is the
 * formula, not the linear substitution's `(e - d*b)/(c + d*a)` — and the move
 * the two-equation concept drills, multiplying one whole equation through so
 * that a letter's coefficients cancel and then adding, is performed NOWHERE in
 * this concept. The third point's subtraction comes closest and is still not
 * it: the two squared terms are already identical, so nothing is multiplied
 * through and one subtraction does the work. So the credit claim would be about
 * the word "substitute" and not about the arithmetic, and a review deferred on
 * that evidence would be deferred on work the learner did not do. Declining it
 * costs a learner one review they may not need; granting it wrongly costs them
 * a prerequisite they never demonstrated, and the second is the error this edge
 * kind exists to avoid rather than to commit.
 *
 * ── What is STILL deliberately not here ───────────────────────────────────
 *
 * The degenerate cases OF A SINGLE EQUATION. When the x-terms cancel in one
 * linear equation it is either an identity satisfied by every number or a
 * contradiction satisfied by none, and those two outcomes are what `evaluate`
 * cannot ask for directly. They are not missing from `linear-equations` by
 * accident and they are not what it is about: the node's own one-liner is
 * "solving by doing the same thing to both sides, which works because equality
 * is preserved by any invertible operation".
 *
 * What the subject CAN say about them it now says twice, in the two places the
 * sentence is a value rather than a set. `linear-equations`' third point
 * exhibits one number that satisfies a transformed equation and not the one it
 * came from. `systems-of-linear-equations`' third point exhibits the leftover
 * of an elimination that killed both letters, and that one covers the empty and
 * the universal solution set both — because a system of two equations in two
 * unknowns is the smallest place where those outcomes arise from a METHOD
 * rather than from an equation chosen to be degenerate.
 *
 * `linear-inequalities` is what is left mapped, and it is blocked for a reason
 * none of the three overturned refusals answers: its answer is an INTERVAL, a
 * set with no finite list of deciding numbers behind it, and the move that
 * matters — multiplying by a negative reverses the relation — is a claim about
 * the relation symbol, which no `NamedForm` and no `evaluate` target mentions
 * at all. That is a different obstacle from "a set is not a value" and should
 * not be read as the same one waiting to expire.
 *
 * THE CONICS THEMSELVES, which the fifth concept uses and does not teach. It
 * solves systems in which one equation is a circle or a parabola, and it says
 * nothing about why x² + y² = r² is a circle, where a parabola's vertex is, or
 * what the other two conics look like. That is deliberate and it is a boundary
 * rather than a backlog: every equation in the material is handed over in
 * coordinates and every question asked of it is answered by algebra, so a
 * learner who has never heard the word "conic" can do all of it. The figures
 * are what makes the second knowledge point intelligible rather than what makes
 * it rulable — a line can cut a curve twice, touch it once or miss it, and
 * those three pictures are named in the prose where the discriminant's three
 * signs are produced. `circles-analytic` and `conic-sections` are nodes of
 * `euclidean-geometry` and are where the shapes belong; this concept names
 * neither in its `needs` and neither in its material, because nothing here
 * depends on either. The map node agreed — it declared `systems-of-linear-
 * equations` and `quadratic-formula` and nothing geometric — which is the
 * check that this boundary was the map's reading and not an authoring
 * convenience.
 *
 * ── THIS TIGHTENS THE GATE, AS AUTHORING ALWAYS DOES ──────────────────────
 *
 * Before this file, `gatingPrerequisitesOf` looked straight through
 * `variables-and-expressions` — it had no material, so it made no claim about
 * mastery and could not gate. `polynomial-arithmetic` and `function-concept`
 * were therefore gated by the arithmetic alone. Now there is a concept in
 * between that has to be demonstrated, so both move one step further from a
 * cold account.
 *
 * That is the design working rather than a regression (see
 * `gatingPrerequisitesOf`: gating tightens, never loosens, as material is
 * authored), and it is checked by name in tests/atlas.mjs.
 *
 * IT HAS NOW HAPPENED A SECOND TIME, one layer up, and to three nodes at once.
 * `linear-inequalities`, `systems-of-linear-equations` and `word-problems` all
 * name `linear-equations` in their own `needs` and all three were still map
 * nodes. While it was mapped-only the walk looked straight through it and
 * reported `variables-and-expressions`; now it gates in its own right, so all
 * three are one demonstration further from a cold account without anybody
 * editing them. Also checked by name, because three nodes acquiring a real
 * prerequisite is invisible from their own definitions.
 *
 * A THIRD TIME, AND THE TENSE ABOVE IS WHY THIS IS WORTH ITS OWN PARAGRAPH.
 * One of those three — `systems-of-linear-equations` — is a concept of this
 * subject now, so the sentence "all three are still map nodes" had to become
 * "were". Two nodes still rest on `linear-equations` and are checked as such;
 * the third has moved up a layer and is doing the gating itself. What it
 * tightened in turn is `nonlinear-systems` here and `gaussian-elimination` in
 * `linear-algebra`, both of which named it while it had no material and were
 * therefore gated by `linear-equations` through it. Neither was edited.
 *
 * The shape of this file's history is that paragraph three times over: every
 * promotion out of `algebra-foundations` tightens the gate on whatever rests
 * on the departing node, and every assertion recording a previous tightening
 * is phrased about nodes that may themselves be promoted next. There is no way
 * to write those claims so they never need amending — only the choice between
 * amending them and letting them rot.
 *
 * A FOURTH TIME, AND IT MADE THREE GATING SETS SHORTER RATHER THAN LONGER,
 * which reads backwards until you have the definition in front of you.
 * `gatingPrerequisitesOf` names the NEAREST teachable ancestors and looks
 * through the unteachable ones, so while `gaussian-elimination` had no material
 * the walk passed through it and reported what IT rested on — `matrices-and-maps`
 * and `systems-of-linear-equations`, two names for one unwritten node. Now the
 * walk stops at the node itself. `determinant` in `matrices-and-determinants`
 * goes from three gating concepts to two, and `rank-nullity` and
 * `numerical-linear-algebra` — both nodes of `linear-algebra` at the time, the
 * first of them a concept of `vectors-and-independence` since the thirtieth
 * promotion — do the same, with no edit to any of the three. A tighter gate is
 * a SHORTER list, so the quantity to assert
 * is membership and not length — and the figure has to be computed before and
 * after rather than predicted, because which way the count moves depends on how
 * many prerequisites the promoted node had.
 *
 * The gate on `determinant` is the one worth naming, because it crosses into
 * another subject through an entry in `LINEAR_ALGEBRA.links` — row reduction is
 * how a determinant is computed past 3×3 — so authoring here changed what a
 * matrices concept waits on, in a file this one does not touch and whose text
 * says nothing about it.
 *
 * ── Why every task here is `evaluate`, and the form that is missing ───────
 *
 * Collecting like terms is the natural `transform_to_form` ask and it cannot
 * be asked. There is no `collected` form, and the two that come closest both
 * fail in the way types.ts warns about for `maxDenominatorDegree`: `5x + 2 +
 * 3x − 7 + x²` is ALREADY a sum of monomials, so `expanded` is satisfied by
 * the input unchanged, and the equivalence check passes trivially because the
 * input is equivalent to itself. The task would be a free mark.
 *
 * So the tasks ask the one checkable question in the vicinity — the collected
 * form and the original must agree at every x, so they agree at x = 3 — and
 * each prompt names what it is standing in for. That keeps the subject
 * gradable with no math worker configured, which matters more here than
 * elsewhere: the first concept sits directly above arithmetic on the entry
 * route, so a worker outage must not wall it off.
 *
 * The equations half is `evaluate`-only for a different reason — there is no
 * `solve` kind at all, rather than a form that half-fits — and it holds the
 * worker-free property too. Every reference below is reached by exact rational
 * arithmetic on whole numbers, including the two answers that are not integers
 * (7/4 and 1/2, each chosen precisely so the division cannot be guessed past),
 * so the whole subject still rules with nothing configured.
 *
 * The systems half is `evaluate`-only for the same reason as the equations
 * half and keeps the same property, which is not a coincidence worth passing
 * over: a system is where the arithmetic first gets long enough that a worker
 * looks necessary, and it is not. Cramer's expressions in the coefficients are
 * four multiplications and two subtractions, and every one of the seven
 * references is an exact rational. A subject sitting this low on the entry
 * route must not acquire a service dependency at its top.
 *
 * The row-reduction half is where that contract was most at risk and it holds
 * unchanged. `transform_to_form` is the kind row reduction asks for in every
 * other telling — "put this in row echelon form" — and it is unavailable twice
 * over: there is no `NamedForm` for echelon shape and nothing in `expr.ts` can
 * hold a grid to check the shape OF. What is left is the numbers the pass
 * produces, and the seven tasks are all of them: a reduced coefficient, the
 * value the bottom row is left holding, the two coordinates the upward pass
 * recovers, the leftover of an emptied row in each of its two outcomes, and one
 * coordinate of one solution when a letter is left free. Every reference is an
 * exact rational on whole numbers, two of them deliberately not integers.
 *
 * The nonlinear half is `evaluate`-only for the same reason and holds the
 * property too, which took one choice rather than none. Every reference is an
 * exact INTEGER here, and that is not laziness about the arithmetic: the
 * quadratic a substitution leaves has irrational roots for almost every line
 * anybody writes down, and `quadratic-formula` already owns the surd — two of
 * its tasks exist precisely to refuse a decimal. What this concept is about is
 * which pairs come out and how many there are, so the systems are chosen so
 * that the roots do not fight the point being made. The two `sqrt` calls in its
 * eight tasks are the formula and a back-substitution into a square, and both
 * land on whole numbers because the circle was given radius 5 and the chord was
 * put at x = 3 — the same 3–4–5 triangle twice, which is also why a learner can
 * check either answer against a figure they already know.
 *
 * ── Objectives name `evaluate` and nothing else, which is a change of habit ─
 *
 * `variables-and-expressions` names `['evaluate', 'justify']` on two of its
 * three objectives and no `justify` task exists anywhere in the build. That is
 * defensible on the letter of types.ts — a justify task WOULD evidence those
 * objectives — and it is still a claim with nothing behind it, which is the
 * exact failure the "never empty" rule was written to prevent, one step up.
 *
 * The three objectives on `linear-equations` therefore name only the kind they
 * actually ship. Each was also phrased so that `evaluate` genuinely evidences
 * it: the third one asks for the VALUE of each side at the number a
 * non-invertible step created, rather than for an account of why the step was
 * illegal. The account is worth asking for and is asked for — in `socratic`,
 * where an unrulable question belongs, rather than in `taskKinds`, where it
 * would promise an observation that cannot be made.
 *
 * `systems-of-linear-equations` holds the same rule and its third objective is
 * where the rule did real work rather than being easy to obey. The obvious
 * phrasing is "say whether a system has no solutions, one, or infinitely
 * many", and that objective would be unsatisfiable by anything this build can
 * observe — it names a classification, and no verifiable kind returns one. So
 * it asks instead for the number the elimination leaves, which is a value, and
 * says in the statement what the two possible values mean. The classification
 * is the thing to understand and the leftover is the thing to produce; putting
 * the first in `taskKinds` would have been a curriculum claiming an
 * observation it cannot make, which is the failure the never-empty rule exists
 * one level below to prevent.
 *
 * `gaussian-elimination` holds the rule too, and the question it had to keep
 * out of `taskKinds` is the best question in the concept: WHY fixing the order
 * turns a search into a procedure, which is the whole difference between this
 * and the concept below it. No verifiable kind returns an argument, so that one
 * is asked in `socratic` — the fourth subgoal of the first point — while the
 * objective names what can be observed, the value the bottom row is left
 * holding. Its third objective is the generalisation of the one above and keeps
 * the same shape: the leftover is produced, the classification is not claimed.
 *
 * `nonlinear-systems` holds the rule and its second objective is where the rule
 * did the most work of any in this file. The natural phrasing is "say whether
 * the line cuts the curve twice, touches it once, or misses it", and that
 * objective names a classification — which is the shape the concept above
 * caught and refused, one subject earlier than this one existed. So it asks for
 * the DISCRIMINANT, which is a value, and says in the statement what the three
 * signs of it mean. The same distinction twice over in one file is the argument
 * for writing it down: the leftover and the discriminant are different numbers
 * doing identical work, each the one thing `evaluate` can be given when the
 * answer a learner should carry away is a count.
 */

import type { Concept, ConceptEdge, ConceptOntology, Subject } from './types'

const subject: Subject = {
  id: 'expressions-and-equations',
  name: 'Expressions and equations',
  covers:
    'What a letter standing for a number means: the two readings of one, an unknown a ' +
    'condition pins down and a variable a claim holds for; terms, and which of them collect; ' +
    'and substituting a signed number back in. Then solving one equation in one unknown — ' +
    'undoing the operations in reverse order, collecting the unknown when it stands on both ' +
    'sides, and why the rule is that the same move on both sides must be INVERTIBLE rather ' +
    'than merely the same. Then two equations in two unknowns: eliminating a letter by ' +
    'combining the equations, substituting when one of them already names a letter, and the ' +
    'two outcomes that are not a point — which arise when the elimination kills both letters ' +
    'and the number it leaves behind decides between no solution and every point on one line. ' +
    'Then three equations in three unknowns, where combining whichever two look convenient ' +
    'stops working and the order has to be fixed: clear one letter out of every row below the ' +
    'first, clear the next out of the row below that, and a staircase is left whose bottom row ' +
    'holds one letter — then come back up it, each row having exactly one letter in it you do ' +
    'not yet know. And the case where a row empties of every letter at once, which is the ' +
    'two-unknown leftover with one more letter in play. ' +
    'And then one equation of a pair stops being linear, which is a branch off the two-unknown ' +
    'case rather than a step past the three-unknown one: combining the equations no longer ' +
    'cancels anything, because a letter and its square are not multiples of each other, so what ' +
    'is left is substitution — and what substitution leaves is a QUADRATIC, which is why the ' +
    'count of solutions stops being one number and becomes the discriminant. Two intersection ' +
    'points where the linear case had one, a repeated root where a line touches a curve instead ' +
    'of crossing it, and no real root at all where it misses — and missing is the ordinary case ' +
    'here, not a degeneracy of contradictory equations. Each root has to be paired with its OWN ' +
    'partner coordinate, since a solution is a point and the four numbers two points are made ' +
    'of can be combined wrongly. When neither equation names a letter the linear move comes ' +
    'back one level up: if two conics carry the same squared terms, one subtraction removes both ' +
    'at once and leaves a line, which is where the intersection points are and nothing else is. ' +
    'What is not here is the inequality, whose answer is an interval and whose one interesting ' +
    'step is a claim about the relation symbol rather than about a number, so no form and no ' +
    'evaluate target can ask for it; it is still mapped only. Nor is the matrix: the engine has ' +
    'no type for a grid, so the row reduction here is written as equations throughout and ' +
    'nothing asks for a matrix in a normal form. Nor are the SHAPES: the nonlinear systems are ' +
    'solved in coordinates and nothing here says why one of the equations draws a circle or ' +
    'where a parabola\'s vertex is, which is `circles-analytic` and `conic-sections` on the ' +
    'map. The three pictures are named where the three signs of a discriminant are produced, ' +
    'and that is the whole of the geometry this subject claims.',
  medium: 'theorem',
  facetName: 'Concept',
  facetDoes: 'Which concept the statement has to be about.',
}

const CONCEPTS: Concept[] = [
  {
    id: 'variables-and-expressions',
    name: 'Variables and expressions',
    subjectId: subject.id,
    scope: {
      id: 'variables-and-expressions',
      label: 'Variables and expressions',
      hint: 'variable algebraic expression term coefficient',
      /*
       * Carried verbatim from the map node this concept was promoted out of.
       *
       * Deliberately unchanged. The pattern decides against an article title,
       * and widening it at the same time as writing the material would make
       * two changes at once — the recognition figure in tests/atlas.mjs would
       * move and there would be no way to say which edit moved it.
       */
      match: /\b(algebraic expression|elementary algebra)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'tell-an-unknown-from-a-variable',
        statement:
          'Say whether the letter in a given sentence is an unknown that a condition pins down ' +
          'or a variable that a claim holds for, and say what would count as an answer to each.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'collect-the-terms-that-collect',
        statement:
          'Break an expression into terms, collect the ones whose non-numeric part is identical, ' +
          'and leave the others standing as separate terms.',
        taskKinds: ['evaluate', 'justify'],
      },
      {
        id: 'substitute-a-signed-number',
        statement:
          'Substitute a negative number into an expression, supplying the brackets the letter was ' +
          'standing in for, and finish by the order of operations.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'a-letter-has-two-readings',
        conceptId: 'variables-and-expressions',
        statement:
          'A letter can be an unknown — one particular number, not yet named, that a condition ' +
          'picks out — or a variable, standing for any number at all in a claim that holds for ' +
          'all of them. Nothing in the symbol says which. The sentence it sits in says, and that ' +
          'decides what would count as an answer.',
        position: 1,
        /*
         * No `automaticityTarget`. This point is read-and-explain, and a timing
         * target on "say which reading is in force" measures typing — the case
         * types.ts names when it argues the field should usually be absent.
         */
        workedExample: {
          problem:
            'In 3x − 7 = 11 and in 3(x + 2) = 3x + 6, say which reading of x is in force in each, ' +
            'and what would count as an answer.',
          subgoals: [
            {
              label: 'Ask what each sentence claims about x',
              detail:
                'The first is a condition: true for some numbers and false for others, so it is ' +
                'singling one out. The second is a claim: it asserts that two ways of writing the ' +
                'same quantity agree, and it singles nothing out.',
              socratic:
                'Try a few numbers in each of these two sentences. What is different about how ' +
                'the two of them respond?',
            },
            {
              label: 'Test each with numbers',
              detail:
                '3x − 7 = 11 at x = 6 gives 18 − 7 = 11, which is true; at x = 5 it gives 8, which ' +
                'is not. So the first sentence accepts 6 and rejects 5. 3(x + 2) = 3x + 6 at x = 5 ' +
                'gives 21 on both sides, and at x = −1 gives 3 on both sides. Nothing has ' +
                'separated the two sides yet.',
              socratic:
                'You have found a number that satisfies the first sentence and a number that ' +
                'fails it. What happens when you go looking for a number that fails the second?',
            },
            {
              label: 'Read off what would count as an answer',
              detail:
                'For the unknown an answer is a number, and substituting it back is the check — ' +
                'which is why 6 settles the first sentence completely. For the variable no single ' +
                'number can be the answer, because the claim is about all of them: a substitution ' +
                'that works is one case and establishes nothing, and what settles it is the ' +
                'distributive law. A substitution that FAILED would disprove it, and that is the ' +
                'one thing substitution can do here.',
              socratic:
                'Substituting 5 made both sides of the second sentence equal. How much of the ' +
                'claim has that settled?',
            },
          ],
          answer:
            'In 3x − 7 = 11 the x is an unknown, and the answer is the number 6. In ' +
            '3(x + 2) = 3x + 6 the x is a variable, and the answer is that the two sides are the ' +
            'same number for every x — by the distributive law, not by substitution.',
        },
      },
      {
        id: 'terms-collect-only-when-the-letters-match',
        conceptId: 'variables-and-expressions',
        statement:
          'An expression breaks apart at its + and − signs into terms, and inside a term ' +
          'everything is multiplied together. Two terms collect only when the non-numeric part of ' +
          'each is identical, because collecting is the distributive law read backwards — which is ' +
          'also why 3x + 2x² does not collect, however much it looks as though it should.',
        position: 2,
        automaticityTarget: 20_000,
        workedExample: {
          problem: 'Simplify 5x + 2 + 3x − 7 + x², and say why the answer is not a single term.',
          subgoals: [
            {
              label: 'Cut the expression at its + and − signs',
              detail:
                'Five terms: 5x, +2, +3x, −7, +x². Each sign belongs to the term that follows it, ' +
                'which is why −7 is a term and not an instruction to do something to the 2.',
              socratic:
                'Where are you allowed to cut this expression into pieces that can be handled ' +
                'independently, and what happens to a minus sign when you cut just before it?',
            },
            {
              label: 'Find which terms share a non-numeric part',
              detail:
                '5x and 3x are each a number times x. 2 and −7 are numbers with no letter at all. ' +
                'x² is x · x, and nothing else here has an x · x in it.',
              socratic:
                'Two of these five terms have exactly the same letter part as each other. Which ' +
                'two — and what is the letter part of x²?',
            },
            {
              label: 'Collect by running the distributive law backwards',
              detail:
                '5x + 3x = (5 + 3)x = 8x. That is the entire justification, and it works only ' +
                'because x stands for a number and the law holds for numbers. The constants ' +
                'collect the same way: 2 − 7 = −5.',
              socratic:
                'What is it that allows 5x + 3x to be written as 8x — and would that same reason ' +
                'work on 5x + 3x²?',
            },
            {
              label: 'Say where it has to stop',
              detail:
                'x², 8x and −5 have three different non-numeric parts — x · x, x, and nothing — so ' +
                'no further collecting is legal. Three terms is the finished answer; an expression ' +
                'not coming down to one thing is the ordinary case, not unfinished work.',
              socratic:
                'You are left with three terms. What would have to be true of two of them for the ' +
                'simplification to carry on?',
            },
          ],
          answer: 'x² + 8x − 5',
        },
      },
      {
        id: 'substituting-supplies-the-hidden-brackets',
        conceptId: 'variables-and-expressions',
        statement:
          'An expression is a recipe rather than a number: it has a value only once the letter ' +
          'has one. Putting a number in means writing out the arithmetic the letter stood for — ' +
          'and a letter carries its sign and its wholeness invisibly, so a negative number needs ' +
          'brackets written down that the letter never needed.',
        position: 3,
        automaticityTarget: 20_000,
        workedExample: {
          problem: 'Evaluate 5 − 2x + x² at x = −3.',
          subgoals: [
            {
              label: 'Write the substitution with the brackets the letter was hiding',
              detail:
                '2x means 2 · x, so at x = −3 it is 2 · (−3), written 2(−3). The whole expression ' +
                'becomes 5 − 2(−3) + (−3)². Writing 5 − 2 − 3 + −3² instead is not a slip of ' +
                'notation; it is a different expression.',
              socratic:
                'x is one single number here, and that number is negative. What has to appear in ' +
                '2x when you write the −3 in, that was not needed while it was still x?',
            },
            {
              label: 'Let the order of operations finish it',
              detail:
                'The product binds tighter than the subtraction, so 2(−3) = −6 first, and then ' +
                '5 − (−6) = 5 + 6 = 11. The power binds tighter still: (−3)² = (−3)(−3) = 9. ' +
                'Together, 11 + 9 = 20.',
              socratic:
                'There are three operations waiting here and only one of them may go first. ' +
                'Which, and what decides that it is that one?',
            },
            {
              label: 'Check the square against the one it is not',
              detail:
                '(−3)² = 9, because x² is x · x and the letter\'s minus sign is inside the number ' +
                'it stands for. Written −3², the convention applies the power to the 3 alone and ' +
                'negates afterwards, giving −9. Two expressions differing by one pair of brackets, ' +
                'with answers of opposite sign — the same lesson brackets taught in arithmetic, ' +
                'now with a letter to hide the brackets from you.',
              socratic:
                '(−3)² and −3² are not the same number. Which of them is x² at x = −3, and which ' +
                'rule of reading decides that?',
            },
          ],
          answer: '20',
        },
      },
    ],
  },
  {
    id: 'linear-equations',
    name: 'Linear equations in one variable',
    subjectId: subject.id,
    scope: {
      id: 'linear-equations',
      label: 'Linear equations in one variable',
      hint: 'linear equation solve for x balance both sides',
      /*
       * Carried verbatim from the map node, for the reason the concept above
       * gives and which applies again unchanged: widening the pattern at the
       * same time as writing the material would move the recognition figure in
       * tests/atlas.mjs with no way to say which of the two edits moved it.
       *
       * Worth knowing that it is deliberately singular. `\b` after "equation"
       * fails against "equations", so this matches the provider's own title
       * "Linear equation" and not a plural heading. That is the right side of
       * the trade for a `checked` claim — a pattern loose enough to catch every
       * plural would also catch "system of linear equations", which is a
       * different concept and still a map node.
       */
      match: /\blinear equation\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'solve-by-undoing-in-reverse-order',
        statement: 'Solve an equation by undoing what was done to x.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'collect-the-unknown-before-undoing',
        statement: 'Solve an equation with x on both sides.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'show-a-non-invertible-step-changed-the-solutions',
        statement: 'Spot an answer that does not work, and say where it came from.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'undo-the-operations-in-reverse-order',
        conceptId: 'linear-equations',
        position: 1,
        statement: 'To solve an equation, undo what was done to x, starting with the last thing. Do the same to both sides each time.',
        workedExample: {
          problem: 'Three cinema tickets, with £7 off, cost £11 altogether. How much is one ticket? Solve 3x − 7 = 11.',
          picture: {
            caption: 'Both strips are the same length. Three tickets are worth the £11 you paid and the £7 you were let off: £18.',
            kind: 'bars',
            rows: [
              { label: 'Three tickets', parts: [{ size: 6, label: 'x', tone: 1 }, { size: 6, label: 'x', tone: 1 }, { size: 6, label: 'x', tone: 1 }] },
              { label: 'What they are worth', parts: [{ size: 11, label: '£11 paid' }, { size: 7, label: '£7 off', tone: 2 }] },
            ],
          },
          subgoals: [
            {
              label: 'See what was done to x',
              detail: 'x was multiplied by 3, and then 7 was taken away. Read 3x − 7 as a list of things done to x, in order. To get x back, you undo that list.',
              socratic: 'Start with the price of one ticket. What happened to it, in order?',
            },
            {
              label: 'Undo the last thing first',
              detail: 'Add 7 to both sides: 3x = 18. The − 7 was done last, so it comes off first, like shoes before socks. Adding 7 on the left undoes it. Adding it on the right as well keeps the two sides equal.',
              socratic: 'The last thing was taking away 7. What undoes that?',
            },
            {
              label: 'Undo the first thing',
              detail: 'Divide both sides by 3: x = 6. 3x means 3 times x, so divide to undo it. Three tickets cost £18, so one costs £6.',
              socratic: 'Three tickets cost £18. What is one?',
            },
            {
              label: 'Put it back',
              detail: '3 × 6 − 7 = 18 − 7 = 11. It works. Put your answer into the equation you started with, not a later line. Then you check every step at once.',
              socratic: 'How can you be sure that 6 is right?',
            },
          ],
          answer: 'x = 6, so a ticket is £6.',
        },
        watchOut: 'If you divide by 3 first, you have to divide everything by 3, including the 7. Undoing the last thing first avoids that.',
        automaticityTarget: 20_000,
      },
      {
        id: 'the-unknown-on-both-sides-is-collected-first',
        conceptId: 'linear-equations',
        position: 2,
        statement: 'If x is on both sides, first take the smaller amount of x away from both sides. Then carry on as before.',
        workedExample: {
          problem: 'Gym A costs £4 to join and £5 a visit. Gym B costs £19 to join and £2 a visit. After how many visits have you paid the same? Solve 5x + 4 = 2x + 19.',
          picture: {
            caption: 'What you have paid at each gym. Gym A starts lower and climbs faster. They meet after 5 visits.',
            kind: 'graph',
            x: [0, 8, 1],
            y: [0, 45, 10],
            lines: [{ m: 5, c: 4, label: 'Gym A: 5x + 4' }, { m: 2, c: 19, label: 'Gym B: 2x + 19' }],
            points: [{ x: 5, y: 29, label: '5 visits, £29' }],
          },
          subgoals: [
            {
              label: 'Get x on one side',
              detail: 'Take 2x from both sides: 3x + 4 = 19. You cannot undo anything while x is on both sides. Taking away the smaller amount, 2x, leaves a positive number of x.',
              socratic: 'Both sides have at least two lots of x. What happens if you take those away?',
            },
            {
              label: 'Undo the 4',
              detail: 'Take 4 from both sides: 3x = 15. Now it looks like the simpler kind of equation. The 4 was added last, so take it off first.',
              socratic: 'What was the last thing done to 3x?',
            },
            {
              label: 'Undo the 3',
              detail: 'x = 5. 3x = 15, so divide both sides by 3. Each visit to gym A costs £3 more than at gym B, and it takes 5 visits to use up the £15 you saved on joining.',
              socratic: 'Three lots of x make 15. What is one?',
            },
            {
              label: 'Put it back into both sides',
              detail: '5 × 5 + 4 = 29 and 2 × 5 + 19 = 29. Work out each side separately. If they come out different, a step went wrong, and you know before anyone else does.',
              socratic: 'What does each gym cost after that many visits?',
            },
          ],
          answer: 'x = 5, so after 5 visits. Both cost £29 by then.',
        },
        watchOut: 'Watch the signs. In 5x = 8 − 3x, you get rid of −3x by adding 3x: 8x = 8.',
        automaticityTarget: 20_000,
      },
      {
        id: 'a-non-invertible-step-changes-the-solutions',
        conceptId: 'linear-equations',
        position: 3,
        statement: 'Some steps can bring in an answer that does not work. If you multiply both sides by something with x in it, test every answer in the equation you started with.',
        workedExample: {
          problem: 'Solve x/(x − 2) = 2/(x − 2).',
          subgoals: [
            {
              label: 'Clear the bottoms',
              detail: 'Multiply both sides by x − 2: x = 2. On the left, x/(x − 2) times x − 2 is x. On the right, 2/(x − 2) times x − 2 is 2. The bottoms are gone, which is why you do this.',
              socratic: 'What could you multiply by to get rid of x − 2 on both sides?',
            },
            {
              label: 'Test it',
              detail: 'If x is 2, then x − 2 is 0, and you cannot divide by 0. So 2 does not work. Go back to the equation you started with. With x = 2, both sides say "something divided by 0", and that is not a number.',
              socratic: 'Put 2 back into the first equation. What is x − 2?',
            },
            {
              label: 'Draw the conclusion',
              detail: '2 was the only possibility, so there is no answer. The steps showed that if there is an answer, it has to be 2. They never promised that 2 works.',
              socratic: 'If the only number you found does not work, what does that tell you?',
            },
            {
              label: 'See where it came from',
              detail: 'When x is 2, you multiplied both sides by 0. That makes any two things equal, so it proves nothing. 0 × 5 = 0 × 8 is true, but 5 is not 8. So be careful whenever you multiply both sides by something that could be 0.',
              socratic: 'What were you really multiplying by when x is 2?',
            },
          ],
          answer: 'There is no answer.',
        },
        watchOut: 'Dividing by x is risky the other way: it can lose an answer. 2x = x × x is true for 2, but it is also true for 0.',
      },
    ],
  },
  {
    id: 'systems-of-linear-equations',
    name: 'Systems of two linear equations',
    subjectId: subject.id,
    scope: {
      id: 'systems-of-linear-equations',
      label: 'Systems of two linear equations',
      hint: 'simultaneous equations elimination substitution system',
      /*
       * Carried verbatim from the map node, for the reason both concepts above
       * give: widening a pattern at the same time as writing the material
       * would move the recognition figure in tests/atlas.mjs with no way to
       * say which of the two edits moved it.
       *
       * It does not collide with `linear-equations`' pattern and the reason is
       * worth knowing, because the two look like they should. That one is
       * `/\blinear equation\b/i` — singular, with the `\b` after "equation"
       * failing against "equations" — so the provider's title "System of
       * linear equations" is matched by this concept and by nothing else. The
       * note on that pattern predicted exactly this case as the reason not to
       * loosen it, and this is the promotion that cashes the prediction in.
       */
      match: /\bsystem of linear equations\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'eliminate-a-letter-and-produce-both-coordinates',
        statement: 'Solve two equations by making one letter disappear.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'substitute-and-reach-the-same-point',
        statement: 'Solve two equations by putting one into the other.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-the-leftover-when-both-letters-cancel',
        statement: 'Tell when there is no answer, and when there are endless answers.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'eliminate-a-letter-by-combining-the-equations',
        conceptId: 'systems-of-linear-equations',
        position: 1,
        statement: 'With two unknowns you need two equations. Add or subtract them so that one letter disappears, find the other letter, and then go back for the first.',
        workedExample: {
          problem: '2 coffees and 3 cakes cost £18. 4 coffees and 1 cake cost £16. What does each cost?',
          picture: {
            caption: 'Each line is every pair of prices that fits one bill. Only the point where they cross fits both.',
            kind: 'graph',
            x: [0, 8, 1],
            y: [0, 10, 2],
            lines: [{ m: -0.6666666666666666, c: 6, label: '2x + 3y = 18' }, { m: -4, c: 16, label: '4x + y = 16' }],
            points: [{ x: 3, y: 4, label: 'x = 3, y = 4' }],
          },
          subgoals: [
            {
              label: 'Write it with letters',
              detail: '2x + 3y = 18 and 4x + y = 16, where x is a coffee and y is a cake. Say what each letter stands for before you start. Here x and y are prices, in pounds, and each bill gives one equation.',
              socratic: 'If a coffee is x pounds and a cake is y pounds, what do the two bills say?',
            },
            {
              label: 'Make one letter match',
              detail: 'Double the first: 4x + 6y = 36. Now both have 4x. You may multiply a whole equation by any number except 0. Twice the order costs twice as much. You do it so that the coffees match.',
              socratic: 'How could you get the same number of coffees in both bills?',
            },
            {
              label: 'Subtract',
              detail: '(4x + 6y) − (4x + y) = 36 − 16, so 5y = 20 and y = 4. Both orders now have 4 coffees. So the difference in price, £20, comes only from the 5 extra cakes.',
              socratic: 'The two bills now have the same coffees. So what explains the difference in price?',
            },
            {
              label: 'Go back for the other',
              detail: '4x + 4 = 16, so 4x = 12 and x = 3. Once you know one price, either equation gives you the other. Use the easier one.',
              socratic: 'You know what a cake costs. Which bill tells you the price of a coffee?',
            },
            {
              label: 'Check in the other equation',
              detail: '2 × 3 + 3 × 4 = 6 + 12 = 18. You used the second equation to find x, so test the first. An answer has to fit both.',
              socratic: 'Which equation have you not used for checking yet?',
            },
          ],
          answer: 'A coffee is £3 and a cake is £4.',
        },
        watchOut: 'When you double an equation, double every part of it, including the number on the right.',
        automaticityTarget: 25_000,
      },
      {
        id: 'substitution-reduces-the-system-to-one-equation',
        conceptId: 'systems-of-linear-equations',
        position: 2,
        statement: 'If one equation tells you what y is, put that in place of y in the other one. Then only x is left.',
        workedExample: {
          problem: 'Ali is 4 years older than twice Beth’s age. Their ages add to 40. How old are they?',
          picture: {
            caption: 'The two facts as lines. They cross where Beth is 12 and Ali is 28.',
            kind: 'graph',
            x: [0, 24, 4],
            y: [0, 40, 10],
            lines: [{ m: 2, c: 4, label: 'Ali is twice Beth plus 4: y = 2x + 4' }, { m: -1, c: 40, label: 'The ages add to 40: x + y = 40' }],
            points: [{ x: 12, y: 28, label: 'x = 12, y = 28' }],
          },
          subgoals: [
            {
              label: 'Write it with letters',
              detail: 'If Beth is x and Ali is y, then y = 2x + 4 and x + y = 40. Use x for the age you know least about, and describe the other with it. "4 years older than twice" means double it, and then add 4.',
              socratic: 'Call Beth’s age x and Ali’s y. What do the two sentences say?',
            },
            {
              label: 'Put one into the other',
              detail: 'In x + y = 40, write 2x + 4 in place of y: x + 2x + 4 = 40. y and 2x + 4 are the same number. So you can always write one where you see the other. Now there is only one letter.',
              socratic: 'You know that y is the same as 2x + 4. Where can you use that?',
            },
            {
              label: 'Solve for x',
              detail: '3x + 4 = 40, so 3x = 36 and x = 12. x + 2x is 3x. From here it is an ordinary equation in one letter.',
              socratic: 'How many lots of x are there now?',
            },
            {
              label: 'Go back for y',
              detail: 'y = 2 × 12 + 4 = 28. Check: 12 + 28 = 40. You were asked for both ages, so do not stop at x. Then check with the fact you have not just used: the ages add to 40.',
              socratic: 'Beth is 12. How old is Ali?',
            },
          ],
          answer: 'Beth is 12 and Ali is 28.',
        },
        watchOut: 'Put brackets round what you put in. If y = 2x − 1, then 3y is 3(2x − 1) = 6x − 3, not 6x − 1.',
        automaticityTarget: 25_000,
      },
      {
        id: 'when-both-letters-cancel-the-leftover-decides',
        conceptId: 'systems-of-linear-equations',
        position: 3,
        statement: 'Sometimes both letters disappear. If what is left is false, such as 14 = 11, there is no answer. If it is true, such as 14 = 14, there are endless answers.',
        workedExample: {
          problem: 'Start with 2x + 3y = 7. What happens if the second equation is (a) 4x + 6y = 11, or (b) 4x + 6y = 14?',
          picture: {
            caption: 'Case (a): the lines are parallel and never meet. In case (b) the second line would lie exactly on the first.',
            kind: 'graph',
            x: [0, 4, 1],
            y: [0, 3, 1],
            lines: [
              { m: -0.6666666666666666, c: 2.3333333333333335, label: '2x + 3y = 7' },
              { m: -0.6666666666666666, c: 1.8333333333333333, label: '4x + 6y = 11' },
            ],
          },
          subgoals: [
            {
              label: 'Double the first equation',
              detail: '4x + 6y = 14. Try to make the left sides match, as you would to remove a letter. Here both letters match at once.',
              socratic: 'How can you make the left sides match?',
            },
            {
              label: 'Compare with (a)',
              detail: '4x + 6y cannot be 14 and 11 at the same time. No pair of numbers works. If you subtract the two equations, you get 0 = 3. That is never true, whatever x and y are. So no x and y can fit both.',
              socratic: 'The left sides are the same. What does that say about the right sides?',
            },
            {
              label: 'Compare with (b)',
              detail: 'This is the same equation again. It tells you nothing new, so every pair that fits the first one fits both. If you subtract them, you get 0 = 0. That is true, but it tells you nothing. Two equations that say the same thing are really only one.',
              socratic: 'What does the second equation tell you that the first did not?',
            },
            {
              label: 'Find some of the pairs',
              detail: 'Choose y, and x follows. y = 1 gives x = 2, and y = 3 gives x = −1. Put y = 1 in: 2x + 3 = 7, so x = 2. Any other y works in the same way, so there is no end to the list.',
              socratic: 'If y is 1, what must x be? And if y is 3?',
            },
            {
              label: 'Picture it',
              detail: 'Each equation is a straight line. In (a) the lines never meet, and in (b) they are the same line. A pair that fits an equation is a point on its line. So a pair that fits both is a point where the lines meet.',
              socratic: 'If you drew both lines, what would you see in each case?',
            },
          ],
          answer: '(a) No answer. (b) Endless answers: every pair with 2x + 3y = 7.',
        },
        watchOut: 'Endless answers does not mean that any numbers will do. x = 1 and y = 1 gives 5, not 7.',
      },
    ],
  },
  {
    id: 'gaussian-elimination',
    name: 'Gaussian elimination',
    subjectId: subject.id,
    scope: {
      id: 'gaussian-elimination',
      label: 'Gaussian elimination',
      hint: 'gaussian elimination row echelon pivot free variable rank',
      /*
       * Carried verbatim from the map node, for the reason all three concepts
       * above give and which applies again unchanged: widening a pattern at the
       * same time as writing the material would move the recognition figure in
       * tests/atlas.mjs with no way to say which of the two edits moved it.
       *
       * The two alternatives are both real article titles — "Gaussian
       * elimination" and "Row echelon form" — and the second is why the pattern
       * is worth more than the name alone. It does not collide with either
       * equation concept above: neither `\blinear equation\b` nor
       * `\bsystem of linear equations\b` appears in either title.
       */
      match: /\b(gaussian elimination|row echelon)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'clear-downwards-to-one-unknown',
        statement: 'Turn three equations in three letters into a staircase, by removing one letter at a time.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'back-substitute-up-the-staircase',
        statement: 'Work back up the staircase to find all three letters.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-the-leftover-of-an-emptied-row',
        statement: 'Tell when there is no answer, or when there are endless answers.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'clear-downwards-so-each-row-holds-one-letter-fewer',
        conceptId: 'gaussian-elimination',
        position: 1,
        statement: 'With three letters, use the first equation to remove x from the other two. Then use the second to remove y from the third. Each row now has one letter fewer than the row above.',
        workedExample: {
          problem: 'A tea, a bun and an apple cost £6 altogether. A tea and 2 buns cost £2 more than an apple. Two teas and an apple cost £3 more than a bun. With x, y and z for the three prices: x + y + z = 6, x + 2y − z = 2, 2x − y + z = 3. What does an apple cost?',
          table: [
            ['Row', 'x', 'y', 'z', 'Total'],
            ['1', '1', '1', '1', '6'],
            ['2', '0', '1', '−2', '−4'],
            ['3', '0', '0', '−7', '−21'],
          ],
          picture: {
            caption: 'The letters left in each row. Every row has one fewer than the row above, like a staircase.',
            kind: 'grid',
            rows: ['Row 1', 'Row 2', 'Row 3'],
            cols: ['x', 'y', 'z'],
            on: [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]],
            blank: [[1, 0], [2, 0], [2, 1]],
          },
          subgoals: [
            {
              label: 'Remove x from the second',
              detail: 'Take the first equation away from the second: (x + 2y − z) − (x + y + z) = 2 − 6, so y − 2z = −4. Both had one x, so it disappears.',
              socratic: 'How can you get rid of the x in the second equation?',
            },
            {
              label: 'Remove x from the third',
              detail: 'It has 2x, so take away twice the first: (2x − y + z) − (2x + 2y + 2z) = 3 − 12, so −3y − z = −9. Keep using the first equation, so that no x creeps back in.',
              socratic: 'How many copies of the first equation do you need?',
            },
            {
              label: 'Remove y from the third',
              detail: 'Now work only with the last two. Add 3 times y − 2z = −4 to −3y − z = −9: that gives −7z = −21.',
              socratic: 'Which two rows do you use now?',
            },
            {
              label: 'Read off z',
              detail: '−21 / −7 = 3. The bottom row has only one letter, so it tells you that letter straight away.',
              socratic: 'What does the last row say?',
            },
          ],
          answer: 'z = 3, so an apple costs £3.',
        },
        watchOut: 'Do the same to the total as to the letters. In the second step the 3 becomes 3 − 12 = −9, and it is easy to forget.',
        automaticityTarget: 30_000,
      },
      {
        id: 'back-substitution-runs-back-up-the-staircase',
        conceptId: 'gaussian-elimination',
        position: 2,
        statement: 'When you have a staircase, start at the bottom. Each row you go up has only one letter that you do not know yet.',
        workedExample: {
          problem: 'The staircase is x + y + z = 6, y − 2z = −4, −7z = −21. Find x, y and z.',
          picture: {
            caption: 'Working upwards. Each row gives one new letter (green), using the ones you already have (grey).',
            kind: 'grid',
            rows: ['Row 3', 'Row 2', 'Row 1'],
            cols: ['x', 'y', 'z'],
            on: [[0, 2], [1, 1], [2, 0]],
            blank: [[0, 0], [0, 1], [1, 0]],
            text: [['', '', 'z = 3'], ['', 'y = 2', 'z = 3'], ['x = 1', 'y = 2', 'z = 3']],
          },
          subgoals: [
            {
              label: 'Start at the bottom',
              detail: '−7z = −21, so z = 3. It is the only row with a single letter, so there is nowhere else to begin.',
              socratic: 'Which row can you solve straight away?',
            },
            {
              label: 'Go up one row',
              detail: 'y − 2z = −4. Put in z = 3: y − 6 = −4, so y = 2.',
              socratic: 'What does the middle row become when z is 3?',
            },
            {
              label: 'Go up again',
              detail: 'x + y + z = 6. Put in both: x + 2 + 3 = 6, so x = 1.',
              socratic: 'What is left in the top row?',
            },
            {
              label: 'Check in an equation you have not used',
              detail: 'The third of the equations you started with was 2x − y + z = 3. 2 − 2 + 3 = 3. It works. The rows you have just used would agree even if the staircase were wrong, so test another one.',
              socratic: 'Which equation is a real test?',
            },
          ],
          answer: 'x = 1, y = 2, z = 3.',
        },
        watchOut: 'Put the values in with their signs. In y − 2z, if z is 3 you take away 6.',
        automaticityTarget: 25_000,
      },
      {
        id: 'a-row-that-empties-reports-instead-of-stalling',
        conceptId: 'gaussian-elimination',
        position: 3,
        statement: 'Sometimes a whole row disappears. If it leaves something false, such as 0 = 3, there is no answer. If it leaves 0 = 0, there are endless answers.',
        workedExample: {
          problem: 'Start with x + y + z = 6 and x + 2y − z = 2. What happens if the third equation is (a) 2x + 3y = 11, or (b) 2x + 3y = 8?',
          picture: {
            caption: 'The first two equations together force 2x + 3y to be 8. A third equation that says 11 disagrees with them, by 3.',
            kind: 'line',
            from: 6,
            to: 12,
            step: 1,
            marks: [{ at: 8, label: 'rows 1 and 2 say 8' }, { at: 11, label: '(a) says 11', tone: 2 }],
            jumps: [{ from: 8, to: 11, label: '3' }],
          },
          subgoals: [
            {
              label: 'Add the first two',
              detail: '(x + y + z) + (x + 2y − z) = 6 + 2, so 2x + 3y = 8. The z has gone, and the left side is the same as in the third equation.',
              socratic: 'What do the first two equations say together?',
            },
            {
              label: 'Look at (a)',
              detail: '2x + 3y would have to be 8 and 11 at once. Take one from the other and you get 0 = 3. That is false for every x, y and z, so there is no answer.',
              socratic: 'Can 2x + 3y be two different numbers?',
            },
            {
              label: 'Look at (b)',
              detail: 'Now the third equation says 2x + 3y = 8, which you already knew. Take one from the other: 0 = 0. It is true, but it tells you nothing new.',
              socratic: 'What does the third equation add in case (b)?',
            },
            {
              label: 'Find some answers for (b)',
              detail: 'You really have only two equations for three letters, so you may choose one. If z = 3, then y = 2 and x = 1. If z = 0, then y = −4 and x = 10. Every z gives an answer.',
              socratic: 'What happens if you just choose z?',
            },
          ],
          answer: '(a) No answer. (b) Endless answers, one for each value of z.',
        },
        watchOut: '0 = 0 does not mean that x, y and z are 0, and it does not mean that anything works. The other two equations must still be true.',
      },
    ],
  },
  {
    id: 'nonlinear-systems',
    name: 'Nonlinear systems',
    subjectId: subject.id,
    scope: {
      id: 'nonlinear-systems',
      label: 'Nonlinear systems',
      // The map node's own `terms`, verbatim. There was no `match` to carry:
      // see `fidelity` below.
      hint: 'nonlinear system intersection simultaneous quadratic',
      /*
       * No `match`, and inventing one during an authoring pass is the change
       * the four concepts above each decline to make — widening or adding a
       * pattern while writing material moves the recognition figure in
       * tests/atlas.mjs and the written-concept count at once, with no way
       * afterwards to say which edit moved which. `expandNode` has been
       * reporting this absence correctly all along.
       *
       * It is also the right answer on the merits, which is the half worth
       * writing down. "Nonlinear system" IS an article title and it is about
       * the wrong thing: nonlinear DYNAMICS — chaos, attractors, differential
       * equations that do not superpose — not two simultaneous equations one of
       * which is a quadratic. A pattern on it would claim that page
       * confidently, which is worse than claiming nothing, and it is exactly
       * the failure `MapNode.match` warns about with `/probability/i`. The
       * pages that really cover this are filed under the shapes
       * (`circles-analytic`, `conic-sections`) or under solving in general, and
       * neither is wrong. `radical-equations` in ontology-exponentials.ts is
       * the closest sibling and the diagnosis there is the same one: a provider
       * that files by object has no title for a method.
       */
    },
    fidelity: 'guided',
    caveat:
      'Nothing here checks that a statement is really about solving a nonlinear system. The ' +
      'one article with this concept\'s name is about nonlinear DYNAMICS — chaos and ' +
      'differential equations — rather than about two simultaneous equations one of which is a ' +
      'quadratic, so a pattern matching the name would claim the wrong page rather than select ' +
      'the right one. What genuinely covers this is filed under the circle and the conics, or ' +
      'under solving equations in general. So this concept steers the search and filters ' +
      'nothing. The material below is written and practisable — it is the RECOGNITION that is ' +
      'unchecked, not the teaching.',
    objectives: [
      {
        id: 'substitute-into-the-conic-and-produce-both-coordinates',
        statement: 'Find where a line meets a curve, by putting one equation into the other.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'produce-the-discriminant-that-counts-the-intersections',
        /*
         * The DISCRIMINANT and not the count, for the reason the header's
         * objectives section gives at length. "Say whether it cuts, touches or
         * misses" names a classification, and no verifiable kind returns one;
         * the number behind the classification is a value, and the statement
         * says what each of its three signs means so nothing is lost by asking
         * for the number instead.
         */
        statement: 'Tell how many times a line meets a curve without solving for the points.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'subtract-two-conics-and-produce-the-coordinates',
        statement: 'Find where two circles cross, by taking one equation from the other.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'substitution-is-the-only-move-left',
        conceptId: 'nonlinear-systems',
        position: 1,
        statement: 'To find where a line meets a curve, put the line’s rule for y into the curve. You get a quadratic equation in x. Each answer for x has its own y.',
        workedExample: {
          problem: 'A radar covers a circle of radius 5 km around the point (0, 0): its edge is x² + y² = 25. A ship sails along the line y = x + 1. Where does it cross the edge?',
          picture: {
            caption: 'The ship’s path cuts the edge of the circle at two points.',
            kind: 'figure',
            points: { '(3, 4)': [3, 4], '(−4, −3)': [-4, -3], _a: [-7, -6], _b: [6, 7], _o: [0, 0] },
            lines: [{ from: '_a', to: '_b', label: 'y = x + 1', tone: 2 }],
            circles: [{ x: 0, y: 0, r: 5 }],
            dots: ['(3, 4)', '(−4, −3)', '_o'],
          },
          subgoals: [
            {
              label: 'Put the line into the circle',
              detail: 'Both rules are true where they meet, so y is x + 1 there. Write x + 1 in place of y: x² + (x + 1)² = 25. Now there is only one letter.',
              socratic: 'What can you write in place of y?',
            },
            {
              label: 'Multiply out and tidy',
              detail: '(x + 1)² = x² + 2x + 1. So 2x² + 2x + 1 = 25, and that is 2x² + 2x − 24 = 0. Divide by 2: x² + x − 12 = 0.',
              socratic: 'What does the equation look like when everything is on one side?',
            },
            {
              label: 'Solve for x',
              detail: 'You need two numbers that multiply to −12 and add to 1: 4 and −3. So (x + 4)(x − 3) = 0, and x is 3 or −4. Two answers, because the ship goes in and comes out.',
              socratic: 'Which values of x work?',
            },
            {
              label: 'Find the y for each',
              detail: 'Use the line, because it is easier: 3 + 1 = 4 and −4 + 1 = −3. Keep each x with its own y.',
              socratic: 'What is y at each of them?',
            },
            {
              label: 'Check in the circle',
              detail: '3² + 4² = 9 + 16 = 25, and (−4)² + (−3)² = 16 + 9 = 25. You used the line to find y, so the circle is the real test.',
              socratic: 'How do you check both points?',
            },
          ],
          answer: 'At (3, 4) and (−4, −3).',
        },
        watchOut: '(x + 1)² is not x² + 1. The middle part, 2x, is easy to forget.',
        automaticityTarget: 30_000,
      },
      {
        id: 'the-discriminant-counts-the-intersections',
        conceptId: 'nonlinear-systems',
        position: 2,
        statement: 'For ax² + bx + c = 0, look at b² − 4ac. If it is positive, there are two answers. If it is 0, there is one. If it is negative, there are none. So it counts the meeting points for you.',
        workedExample: {
          problem: 'How many times does the line y = 2x + k meet the curve y = x², if k is (a) 0, (b) −1, (c) −2?',
          table: [
            ['k', '0', '−1', '−2'],
            ['b² − 4ac', '4', '0', '−4'],
            ['Meeting points', '2', '1', '0'],
          ],
          picture: {
            caption: 'Three parallel lines and the curve y = x². The top line cuts it twice, the middle one touches it at (1, 1), and the lowest misses it.',
            kind: 'figure',
            points: { _a: [-1.3, -2.6], _b: [2.6, 5.2], _c: [-0.8, -2.6], _d: [3.1, 5.2], _e: [-0.3, -2.6], _f: [3.6, 5.2], _g: [0, 0], _h: [2, 4], _i: [1, 1] },
            lines: [{ from: '_a', to: '_b', tone: 2 }, { from: '_c', to: '_d', tone: 2 }, { from: '_e', to: '_f', tone: 2 }],
            curve: { a: 1, b: 0, c: 0, from: -2.28, to: 2.28 },
            dots: ['_g', '_h', '_i'],
          },
          subgoals: [
            {
              label: 'Put one into the other',
              detail: 'Where they meet, x² = 2x + k. Move everything to one side: x² − 2x − k = 0. So a = 1, b = −2 and c = −k.',
              socratic: 'Which equation do you get for x?',
            },
            {
              label: 'Work out b² − 4ac',
              detail: '(−2)² − 4 × 1 × (−k) = 4 + 4k. This is the number under the root sign in the quadratic formula, and that is why it decides.',
              socratic: 'What is under the root sign?',
            },
            {
              label: 'Try each k',
              detail: 'k = 0 gives 4, k = −1 gives 0, and k = −2 gives −4.',
              socratic: 'What is it for each of the three lines?',
            },
            {
              label: 'Say what each one means',
              detail: 'A positive number has two roots, one added and one taken away. 0 adds nothing, so both answers are the same. A negative number has no real root, so the line and the curve never meet.',
              socratic: 'What does the sign tell you?',
            },
            {
              label: 'Picture it',
              detail: 'The three lines are parallel, and each is lower than the last. The first cuts the curve twice, the second just touches it at x = 1, and the third passes underneath.',
              socratic: 'What does each line look like next to the curve?',
            },
          ],
          answer: '(a) Twice. (b) Once. (c) Never.',
        },
        watchOut: '0 means one meeting point, not none. The line touches the curve there without crossing it.',
      },
      {
        id: 'two-conics-lose-both-squares-at-once',
        conceptId: 'nonlinear-systems',
        position: 3,
        statement: 'To find where two circles cross, take one equation from the other. The squares disappear and a straight line is left. The crossing points are on that line.',
        workedExample: {
          problem: 'Two phone masts each reach 5 km. One is at (0, 0) and the other is 6 km east, at (6, 0). Where do the edges of their circles cross? The circles are x² + y² = 25 and (x − 6)² + y² = 25.',
          picture: {
            caption: 'The two masts are 6 km apart. The circles are the same size, so they cross exactly halfway between the masts.',
            kind: 'figure',
            points: { '(3, 4)': [3, 4], '(3, −4)': [3, -4], 'mast 1': [0, 0], 'mast 2': [6, 0] },
            lines: [{ from: '(3, 4)', to: '(3, −4)', dash: true }],
            circles: [{ x: 0, y: 0, r: 5, tone: 1 }, { x: 6, y: 0, r: 5, tone: 2 }],
            dots: ['(3, 4)', '(3, −4)', 'mast 1', 'mast 2'],
          },
          subgoals: [
            {
              label: 'Multiply out the second',
              detail: '(x − 6)² = x² − 12x + 36, so x² − 12x + 36 + y² = 25. Now both equations have the same x² + y².',
              socratic: 'What does the second circle look like without brackets?',
            },
            {
              label: 'Take one from the other',
              detail: 'Second minus first: −12x + 36 = 0. Both squares have gone, because they were the same in each.',
              socratic: 'What is left when the squares cancel?',
            },
            {
              label: 'Solve for x',
              detail: '12x = 36, so x = 3. That makes sense: the circles are the same size, so they cross halfway between the centres.',
              socratic: 'What does the line say about x?',
            },
            {
              label: 'Put it back into a circle',
              detail: '3² + y² = 25, so y² = 16 and y is 4 or −4. The line alone does not know about y. You need a circle to find it.',
              socratic: 'How do you find y?',
            },
            {
              label: 'Check in the other circle',
              detail: '(3 − 6)² + 4² = 9 + 16 = 25. It works for −4 too, because (−4)² is the same.',
              socratic: 'Are the points on both circles?',
            },
          ],
          answer: 'At (3, 4) and (3, −4).',
        },
        watchOut: 'y² = 16 has two answers, 4 and −4. Two circles can cross in two places.',
        automaticityTarget: 25_000,
      },
    ],
  },
]

/**
 * TWO EDGES, AND BOTH ARE THE EDGE THE PROMOTED NODE ARRIVED CARRYING.
 *
 * This list was empty, and the comment explaining the emptiness was a correct
 * statement about a one-concept subject: an authored ontology's edges may only
 * name concepts it contains, so with nothing to pair there was no internal
 * edge to declare, and everything crossing the boundary lived in
 * `ALGEBRA_FOUNDATIONS.links` instead.
 *
 * The promotion of `linear-equations` is the cheapest shape a promotion has,
 * and this edge is why. The node declared exactly one `needs`, pointing at
 * `variables-and-expressions` — and that concept is authored in THIS subject.
 * So the stranded edge has an owner here, it crosses no boundary, and the
 * promotion cost `links` nothing in either direction. Compare the concept
 * above it, whose two `needs` pointed into `arithmetic-foundations` and
 * therefore had to go to `links` and stay there.
 *
 * Dropping it instead is the failure atlas-foundations.ts keeps recording:
 * removing a map node removes every edge declared on its own `needs`, in
 * silence, and a syllabus joined to nothing beneath it is practisable from a
 * cold account. Here that would have made `linear-equations` a root of
 * mathematics alongside `place-value`, which tests/atlas.mjs refuses by name.
 *
 * THE SECOND EDGE IS THE SAME SHAPE A SECOND TIME, which is worth one
 * paragraph rather than none because two in a row is what turns a cheap
 * promotion from luck into a property. `systems-of-linear-equations` also
 * declared exactly one `needs`, and it also pointed at a concept authored in
 * this subject — `linear-equations`, promoted here one change earlier. So
 * again the stranded edge has an owner here, again it crosses no boundary, and
 * again `links` needed nothing in either direction.
 *
 * The property is not about this area or this subject. It is what a branch
 * authored from the BOTTOM UP looks like: each promoted node's own `needs`
 * point at nodes promoted just before it into the same file, so there is
 * always somewhere local for the stranded edge to go. atlas-foundations.ts
 * reaches the same conclusion from the arithmetic half, where a run of three
 * cheap promotions ended as soon as the next candidate had a dependent
 * STAYING in the area. This subject is now a chain of three authored in
 * dependency order, which is the cheapest shape available, and it will stop
 * being cheap the moment something is authored that an area node depends on.
 *
 * WHAT IS NOT HERE, because it is not this file's to declare. The interference
 * between `linear-equations` and `linear-inequalities` is real and survives the
 * promotion untouched — it is declared by `linear-inequalities`, as a
 * `confusedWith`, and that node is still on the map. An edge is owned by the
 * node that DECLARES it, so this one never came off `linear-equations` and
 * there is nothing to re-home. Restating it here would be the duplicate
 * `composeAtlas` does not notice.
 *
 * The same check was run on the second promotion and came back empty, which is
 * the one thing about it worth recording: `systems-of-linear-equations`
 * declared NO `confusedWith`, so nothing was deleted in silence. That is the
 * stranding no suite catches — `expandEdges` turns a node's `confusedWith`
 * into an `interferes_with`, and interference constrains selection rather than
 * gating, so losing one leaves every test green while freeing the scheduler to
 * introduce the two most confusable concepts in the subject together. An
 * absence has to be looked for to be known, and this is the record that it was.
 *
 * Two edges, and `roots(EXPRESSIONS_AND_EQUATIONS)` is still just the reading:
 * the subject is a chain, reading before solving before solving two at once.
 * tests/concepts-logic.mjs asserts the two edges by NAME rather than as an
 * ordered pair, which matters the moment the chain forks — a positional check
 * reads correctly today and would pass an edge accidentally hung off the wrong
 * parent later.
 *
 * ── THE FOURTH PROMOTION ENDED THE RUN OF CHEAP ONES, EXACTLY AS PREDICTED ─
 *
 * The paragraph above says the property "will stop being cheap the moment
 * something is authored that an area node depends on". `gaussian-elimination`
 * is that thing and this is the sentence being cashed in rather than corrected.
 * The node declared TWO `needs`: `systems-of-linear-equations`, authored here
 * one change earlier, and `matrices-and-maps`, authored in
 * `matrices-and-determinants`. So one stranded edge has an owner in this file
 * and the other cannot — an authored ontology's edges may only name concepts
 * it contains — and that one is in `LINEAR_ALGEBRA.links` now, filed with the
 * area that owned the departing node rather than with the subject holding the
 * far end. Three promotions cost `links` nothing; the fourth cost it an entry.
 *
 * ── AND A SECOND EDGE KIND, WHICH IS WHAT DECIDED WHERE THE CONCEPT WENT ───
 *
 * The node also declared `exercises: ['systems-of-linear-equations']`, which
 * `expandEdges` turned into an `encompasses` edge for free while it was a map
 * node (lib/concepts/atlas.ts). Deleting the node deletes that edge, and it is
 * restated below — but as an authored claim, which tests/atlas.mjs is careful
 * to say is a DIFFERENT claim from the map's: a map node's `exercises` is a
 * statement about the mathematics and is expanded unconditionally, while an
 * ontology's `encompasses` is a statement about what PRACTISING this material
 * exercises, measured against the tasks that actually exist.
 *
 * Measured against them it holds, and not approximately. The last step of the
 * forward pass IS a two-equation elimination — the third knowledge point of
 * `systems-of-linear-equations`, performed on rows the previous step produced
 * — and `gaussian-forward-pass-for-z-1` rules it with the SAME expression
 * `solve-system-eliminate-for-y-1` uses, `(a*f - c*d)/(a*e - b*d)`, at the
 * reduced coefficients instead of the original ones. A learner who has just
 * done that has demonstrated the two-equation elimination, and without this
 * edge it would come due for review as though untouched.
 *
 * THAT EDGE IS ALSO WHY THIS CONCEPT IS FILED HERE AND NOT IN
 * `matrices-and-determinants`, which is where ontology-matrices.ts had
 * reserved it. Two reasons, and the second is the structural one:
 *
 *  - The engine has no matrix type (that file's own second heading), so no task
 *    here can ask for a grid or for a row-echelon FORM. Every question this
 *    concept can actually ask is about a number the elimination produces, and
 *    every worked example is written as equations in letters. The material is
 *    this subject's material; filing it next to the matrices would have shipped
 *    a matrix concept whose tasks never mention a matrix.
 *  - `links` carries `prerequisite` edges only. Had the concept gone into the
 *    matrices subject, the credit edge would have joined two concepts in
 *    different ontologies, which neither ontology may declare and no `links`
 *    entry can express — so it would have had to be dropped, silently and with
 *    every suite green, which is the stranding `confusedWith` is famous for.
 *    Keeping both ends in one subject is what made it sayable at all.
 *
 * `confusedWith` on the departing node: NONE, checked before deleting it, as
 * on the two promotions above. So nothing was lost that way for a third time,
 * and that fact is asserted rather than described, because an absence has to
 * be looked for to be known.
 *
 * Four edges now, and `roots` is still just the reading. The chain is four
 * long: reading, then one equation, then two, then three with the order fixed.
 *
 * ── THE FIFTH PROMOTION ENDED THE CHAIN, WHICH IS A SENTENCE ABOUT THIS LIST ─
 *
 * Five edges, and the paragraph directly above is now wrong about the shape in
 * a way worth correcting in place rather than deleting. The subject is NOT a
 * chain five long. `nonlinear-systems` declared `needs:
 * ['systems-of-linear-equations', 'quadratic-formula']`, and the first of those
 * is the THIRD concept in this file, not the fourth — so the new edge hangs off
 * the two-equation case alongside `gaussian-elimination` rather than behind it.
 * `systems-of-linear-equations` has two dependents here where it had one, and
 * `roots` is still just the reading, which is the one thing about the shape
 * that has not changed.
 *
 * tests/concepts-logic.mjs already asserted the edges by NAME rather than as an
 * ordered pair, and the comment giving the reason — "a positional check reads
 * correctly today and would pass an edge accidentally hung off the wrong parent
 * later" — was written two promotions before the fork it was guarding against
 * arrived. That is the whole return on the habit: nothing had to be rewritten
 * to stay true, only added to. An ordered-walk assertion would have passed this
 * concept hung off the row reduction, and three unknowns have nothing whatever
 * to do with a line meeting a circle.
 *
 * THE SECOND `needs` IS NOT HERE AND CANNOT BE. `quadratic-formula` is a
 * concept of `rational-expressions`, and an authored ontology's edges may only
 * name concepts it contains, so that edge is an entry in
 * `ALGEBRA_FOUNDATIONS.links` — filed with the area that owned the departing
 * node, which is the rule the fourth promotion's entry follows into
 * `LINEAR_ALGEBRA.links`. Both of its ends are authored, so it gates from the
 * moment it exists rather than waiting on a node somebody has yet to write.
 *
 * AND NO `encompasses`, which the header argues at length and which is the one
 * thing in this list a reader might expect to find and should not. The short
 * form: the credit claim would rest on the word "substitute" rather than on
 * arithmetic the learner performs, because the linear substitution's expression
 * appears in none of the eight new tasks.
 */
const EDGES: ConceptEdge[] = [
  {
    id: 'variables-and-expressions->linear-equations',
    from: 'variables-and-expressions',
    to: 'linear-equations',
    kind: 'prerequisite',
    promotedBy: 'author:expressions-and-equations',
  },
  {
    id: 'linear-equations->systems-of-linear-equations',
    from: 'linear-equations',
    to: 'systems-of-linear-equations',
    kind: 'prerequisite',
    promotedBy: 'author:expressions-and-equations',
  },
  {
    id: 'systems-of-linear-equations->gaussian-elimination',
    from: 'systems-of-linear-equations',
    to: 'gaussian-elimination',
    kind: 'prerequisite',
    promotedBy: 'author:expressions-and-equations',
  },
  /*
   * The fork. Same `from` as the edge directly above and a different `to`, so
   * the two are siblings rather than a chain — see the header's note on why
   * that had to be said out loud.
   */
  {
    id: 'systems-of-linear-equations->nonlinear-systems',
    from: 'systems-of-linear-equations',
    to: 'nonlinear-systems',
    kind: 'prerequisite',
    promotedBy: 'author:expressions-and-equations',
  },

  {
    id: 'gaussian-elimination=>systems-of-linear-equations',
    from: 'gaussian-elimination',
    to: 'systems-of-linear-equations',
    kind: 'encompasses',
    promotedBy: 'author:expressions-and-equations',
    rationale:
      'The last step of the forward pass is a two-equation elimination on rows the earlier ' +
      'steps produced, and the emptied-row tasks are the two-unknown leftover with one more ' +
      'letter in play — so row reduction cannot be practised without performing the ' +
      'two-equation solve, and that review should not come due as though untouched.',
  },
]

export const EXPRESSIONS_AND_EQUATIONS: ConceptOntology = {
  subject,
  concepts: CONCEPTS,
  edges: EDGES,
}
