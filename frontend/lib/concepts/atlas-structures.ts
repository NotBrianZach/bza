/**
 * Structures: the objects, and the mathematics of reasoning about them.
 *
 * Four areas — linear algebra, discrete mathematics, number theory with abstract
 * algebra, topology. They are grouped because what they share is a method: fix
 * a set with some structure on it, and ask what follows from the structure
 * alone.
 *
 * ── WHY `logic-and-proof` LIVES IN DISCRETE RATHER THAN AT THE ROOT ───────
 *
 * Logically it comes first. Pedagogically it does not: a reader with no
 * experience of a proof has nothing to formalise, which is why
 * `geometric-proof` in the foundations is the real entry point and this is the
 * second pass. The prerequisite edge runs from the geometry, and that direction
 * is deliberate.
 */

import type { MapArea } from './atlas'

const LINEAR_ALGEBRA: MapArea = {
  id: 'linear-algebra',
  name: 'Linear algebra',
  covers:
    'Vectors, matrices and linear maps, from dimension and rank through to the spectral ' +
    'theorem and the singular value decomposition. Row reduction is no longer here: it is ' +
    'authored as `gaussian-elimination` in `expressions-and-equations`, since the engine has ' +
    'no matrix type and every question the method can be asked is about a number the ' +
    'elimination produces, which makes the material equations rather than grids. Nor are the ' +
    'AXIOMS, nor the DIMENSION, nor the INNER PRODUCT: `vector-spaces`, `basis-and-dimension` ' +
    'and `inner-product-spaces` are all three authored in `vectors-and-independence`, the ' +
    'subject that made the span and independence arguments the axioms are a summary of, that ' +
    'owns the cross-check every coordinate divides by, and that owns the one product of two ' +
    'vectors returning a number. NOR IS THE RANK, which is the sentence this area has now had to ' +
    'withdraw: it used to say the area begins at "what a MAP does to them, which is a rank and a ' +
    'kernel", and `rank-nullity` is authored in that same subject as of the thirtieth promotion — ' +
    'because a rank and a nullity are dimensions, and the question "how many directions does ' +
    'this reach" belongs with the concept that taught the counting rather than with the grids. So ' +
    'this area begins one question later still, and the question is the EIGENVALUE: not how far a ' +
    'map reaches, but which directions it leaves alone. The definition of a space, the count of ' +
    'its directions, the rule that gives it angles and the measure of what a map hits and kills ' +
    'are all somewhere a learner arrives from the plane rather than from the top of this list. ' +
    'NOR IS THE EIGENVALUE, which is the sharpest sentence this area has had to withdraw, since ' +
    'it is the one the paragraph above had just finished making: `eigenvalues` is authored in ' +
    '`matrices-and-determinants` as of the fifty-third promotion, because the characteristic ' +
    'equation is a 2×2 determinant with a letter down its diagonal and the subject that owns the ' +
    'determinant is the one that had already made every question about an entry. So the area no ' +
    'longer begins at which directions a map leaves alone — it begins at the CHOICE OF BASIS ' +
    'that makes those directions the axes, which is `diagonalisation`, and at the law a matrix ' +
    'cannot escape, which is `cayley-hamilton`. Two beginnings rather than one, and that is the ' +
    'area view splitting rather than a change of mind. ' +
    'AND THE SECOND OF THOSE TWO BEGINNINGS WENT THE WAY THE FIRST SENTENCE DID, one promotion ' +
    'later: `cayley-hamilton` is authored in `matrices-and-determinants` as of the fifty-fourth, ' +
    'because a matrix satisfying its own characteristic polynomial is a statement about the ' +
    'polynomial that subject had just finished building, and because every question it raises — ' +
    'an entry of the substituted law, the coefficients that write a power as pA + qI, the degree ' +
    'of the shortest law a matrix obeys — is a number read off a grid, which is what that ' +
    'subject makes everything. So this area is back to ONE beginning and it is the choice of ' +
    'basis. The two sentences being withdrawn in consecutive promotions is worth reading as one ' +
    'event rather than two: what this area kept of the spectral chain is everything that needs a ' +
    'BASIS chosen, and what it has lost is everything answerable about a single grid. ' +
    'AND THAT LAST SENTENCE SURVIVED ONE PROMOTION, which is the shortest any of these has ' +
    'lasted: `diagonalisation` is authored in `matrices-and-determinants` as of the ' +
    'fifty-sixth, so the choice of basis has gone too and the division it proposed was wrong. ' +
    'What moved it is that the choice of basis turns out to be answerable about a single grid ' +
    'after all — the two invariant directions become AXES, a vector\'s coordinates in them are ' +
    'two numbers from one 2×2 solve, and whether those axes exist at all is a nullity. Every ' +
    'one of those is a number read off a grid, which is the test that has now taken four ' +
    'consecutive nodes out of this area. So this area has no beginning of its own left in the ' +
    'spectral chain and starts one question FURTHER up, at the theorem that a symmetric matrix ' +
    'has an ORTHONORMAL such basis — which needs an inner product and so cannot be reached from ' +
    'the grids alone. That is the first of these withdrawals that moves the boundary rather ' +
    'than merely shortening the list: three times the area kept a beginning and lost a node, ' +
    'and this time the kind of question changed. ' +
    'AND THE BOUNDARY THAT MOVED DID NOT HOLD EITHER, which is the fifth of these sentences to ' +
    'go and the one that was argued most carefully before it went: `spectral-theorem` is ' +
    'authored in `matrices-and-determinants` as of the fifty-seventh promotion. The sentence ' +
    'above said the orthonormal basis "needs an inner product and so cannot be reached from the ' +
    'grids alone", and the first half is right while the second does not follow. Needing a ' +
    'prerequisite from another subject is what a `links` entry is for, and this area had been ' +
    'treating it as a reason to KEEP material. What settled it is that every question the ' +
    'theorem can be asked is still a number read off a grid: whether the two directions are ' +
    'perpendicular is one dot product, a coordinate in them is one division rather than the 2×2 ' +
    'solve the diagonalisation paid, and whether the axes exist at all is the sign of ' +
    '(a − d)² + 4bc. So the test that took the four previous nodes took this one too, and the ' +
    'boundary this area thought it had found was a prerequisite crossing a file rather than a ' +
    'change in the kind of question. What is left here of the spectral chain is the two ' +
    'decompositions that genuinely answer WITH a matrix — the Jordan form and the SVD — and the ' +
    'two things standing behind them. ' +
    'NOR IS THE BEST ANSWER TO AN UNSOLVABLE SYSTEM, which is the half of the next sentence this ' +
    'area has now had to withdraw as well. It used to read "what is still here and rests on the ' +
    'last two of those is the ORTHOGONALITY THAT IS A THEOREM rather than a definition: a ' +
    'symmetric matrix having an orthonormal eigenbasis, and the best answer to an unsolvable ' +
    'system being a projection onto a column space" — and `least-squares` is authored in ' +
    '`vectors-and-independence` as of the forty-first promotion, because what it minimises is a ' +
    'SUM OF SQUARED misses, which is an inner product, and the condition picking the minimiser ' +
    'is the projection the subject that owns the inner product had already derived. So what is ' +
    'still here is the FIRST half of that sentence alone: a symmetric matrix having an ' +
    'orthonormal eigenbasis, which really does rest on the eigenvalue this area begins at and ' +
    'cannot be reached from the inner product by itself. ' +
    'AND NOW NEITHER HALF IS HERE, so that sentence is withdrawn entire: the fifty-seventh ' +
    'promotion authored the orthonormal eigenbasis into `matrices-and-determinants`. Both ' +
    'halves of it were right about the MATHEMATICS and wrong about the filing, and wrong in ' +
    'opposite directions — the projection went to the subject that owns the inner product, and ' +
    'the eigenbasis went to the subject that owns the grid, having been described here as ' +
    'resting on an eigenvalue this area no longer holds either. "Orthogonality that is a ' +
    'THEOREM rather than a definition" was a good heading for a pair of topics and a bad one ' +
    'for an area, because it groups them by what makes them interesting instead of by what a ' +
    'question about them asks for, and the second is what decides where material can be ' +
    'written. ' +
    'FIVE THINGS A SECOND COURSE COVERS WERE MISSING FROM THIS LIST AND HAVE BEEN ADDED: the ' +
    'canonical form a matrix takes when it has too few eigenvectors, the fact that a matrix ' +
    'satisfies its own characteristic polynomial and the least polynomial that it does, the ' +
    'classification of quadratic and bilinear forms by the signs of their eigenvalues, the dual ' +
    'space a row vector lives in, and the power series that turns a linear system of ' +
    'differential equations into a formula. They were absent by content and not merely under ' +
    'other names, which is the check worth stating: `similarity` is a concept of ' +
    '`plane-geometry` about figures, so matrix similarity was kept as a search term of ' +
    '`diagonalisation` rather than becoming a sixth node here — and when that node was ' +
    'authored at the fifty-sixth the term was NOT carried across, because the concept ' +
    'deliberately does not write similar matrices as an equivalence. So matrix similarity is ' +
    'claimed by nothing on this map now, which is the honest state and is recorded rather than ' +
    'repaired by widening a pattern around material that does not exist. ' +
    'AND THE FOURTH OF THOSE FIVE HAS ALREADY LEFT, which is the sentence this area has to ' +
    'withdraw one addition after making it: `dual-spaces` is authored in ' +
    '`vectors-and-independence` as of the forty-second promotion, because a functional is ' +
    'decided by its values on a BASIS and the dual basis is built out of the coordinate ' +
    'formulas that subject already owns — so the dual needs an address and a dimension count ' +
    'and no eigenvalue at all, which is the same argument that moved the axioms, the dimension, ' +
    'the inner product, the rank and the least squares. It was added here and promoted out of ' +
    'here within three weeks, and both halves were right: the gap was real, and this was never ' +
    'where the material belonged once somebody wrote it. What is still here of the five is the ' +
    'canonical form, the characteristic polynomial, the quadratic forms and the matrix ' +
    'exponential, and every one of those genuinely rests on the eigenvalue — which is now ' +
    'written, in another subject, so all four rest on material a learner can actually reach ' +
    'rather than on the node this area used to open with. ' +
    'AND A SECOND OF THE FIVE HAS NOW LEFT AS WELL: the characteristic polynomial is ' +
    '`cayley-hamilton` and it is authored in `matrices-and-determinants` as of the fifty-fourth ' +
    'promotion. So of the five found missing, two have been written and three are still here — ' +
    'the canonical form, the quadratic forms and the matrix exponential. Both of the two that ' +
    'went were written only after somebody authored the concept they stand on, which is the ' +
    'claim the addition made about itself coming true rather than being revised: finding a gap ' +
    'does not make it cheap to fill.',
  nodes: [
    /*
     * `diagonalisation` WAS THE FIRST NODE HERE AND HAS BEEN DELETED BY THE
     * FIFTY-SIXTH PROMOTION. It is a concept of `matrices-and-determinants`
     * now, in ontology-matrices.ts, so a node of the same id would collide with
     * it — `atlasProblems` reports that as an error rather than merging the
     * two, and the shadowing node has no knowledge points, so a fully authored
     * concept would read as unteachable. Promoting is a MOVE out of this array.
     *
     * ITS PATTERN AND ITS `terms` WENT TO TWO DIFFERENT PLACES, which is the
     * distinction this deletion is worth recording for. The `match` was carried
     * VERBATIM into the concept's `scope`, so the recognition rows in
     * tests/atlas.mjs that depended on it still resolve. The `terms` did not:
     * "multiplicity" and "similar matrices" name content the concept
     * deliberately does not write, so they are recorded as absent in its own
     * header rather than carried across as search words for material that is
     * not there.
     *
     * WHAT IT STRANDED WAS ONE OF ITS TWO `needs`, and that entry is at the
     * foot of `links` below. `eigenvalues` is a concept of the receiving
     * subject, so that edge is an ordinary `EDGES` entry there; `rank-nullity`
     * is a concept of `vectors-and-independence`, so neither ontology may
     * declare it and this area is its only home. That ends six promotions out
     * of this area whose `links` cost was zero.
     *
     * THE THREE EDGES POINTING IN SURVIVED UNTOUCHED. `spectral-theorem`,
     * `jordan-normal-form` and `matrix-exponential` all name the departing
     * concept in their OWN `needs`, so all three are declared on nodes that
     * remain and resolve across the file boundary in `composeAtlas`. Only a
     * node's own `needs` is stranded by deleting it.
     *
     * NOTHING WAS HANDED BACK. No `links` entry of this area — nor of any
     * other — named `diagonalisation` at either end, checked before the node
     * was deleted. That case is real and no test catches it: `composeAtlas`
     * would have produced the same edge twice and said nothing.
     *
     * THE NODE DECLARED NO `confusedWith` AND NO `exercises`, also checked
     * before deleting rather than after. A `confusedWith` becomes an
     * `interferes_with` in `expandEdges`, and deleting a node that declares one
     * destroys that edge with every suite green, since interference constrains
     * SELECTION rather than gating. There was none to lose here.
     */
    /*
     * `spectral-theorem` WAS THE FIRST NODE HERE AFTER THE FIFTY-SIXTH AND HAS
     * BEEN DELETED BY THE FIFTY-SEVENTH. It is a concept of
     * `matrices-and-determinants` now, in ontology-matrices.ts, so a node of
     * the same id would collide with it — `atlasProblems` reports that as an
     * error rather than merging the two, and the shadowing node has no
     * knowledge points, so a fully authored concept would read as unteachable.
     * Promoting is a MOVE out of this array.
     *
     * THIS IS THE FOURTH CONSECUTIVE DEPARTURE FROM HERE INTO THAT ONE SUBJECT
     * and the fifteenth overall, which is the figure to read before planning a
     * sixteenth. Five nodes are left and the stub floor's literal is five, so
     * the NODE count is now AT it. Nothing binds — the floor counts
     * `departed` as covered territory and the territory is still twenty — but
     * the next departure from this area takes the node count BELOW the literal,
     * and what `atlas-foundations.ts` says to do then is MERGE the remnant into
     * a neighbouring area rather than lower the threshold. That is a decision
     * about the learner-facing map and it is not an agent's to make. See the
     * floor group at the end of tests/atlas.mjs, where the figure is asserted
     * exactly rather than one-sidedly for this reason.
     *
     * ITS PATTERN WENT ACROSS VERBATIM AND ONE OF ITS `terms` DID NOT, which is
     * the same split the fifty-sixth recorded. The `match` is carried unchanged,
     * so the recognition rows in tests/atlas.mjs still resolve. "orthogonal
     * diagonalisation" was NOT carried: it names the factorisation A = QΛQᵀ,
     * which the concept deliberately does not write — for the same reason the
     * eighth concept refused A = PDP⁻¹ — so carrying it would advertise material
     * that is not there. "orthonormal eigenbasis" IS the concept's content and
     * went across.
     *
     * WHAT IT STRANDED WAS ONE OF ITS TWO `needs`, and that entry is at the
     * foot of `links` below. `diagonalisation` is a concept of the receiving
     * subject, so that edge is an ordinary `EDGES` entry there;
     * `inner-product-spaces` is a concept of `vectors-and-independence`, so
     * neither ontology may declare it and this area is its only home. That is
     * the second consecutive departure from here with a non-zero `links` cost,
     * after six with none.
     *
     * THE THREE EDGES POINTING IN SURVIVED UNTOUCHED, and one of them leaves
     * this map file. `singular-value-decomposition` and `quadratic-forms` are
     * nodes of this area; `representation-theory` is a node of
     * `abstract-algebra`, further down this file. All three name the departing
     * concept in their OWN `needs`, so all three are declared on nodes that
     * remain and resolve in `composeAtlas`. Only a node's own `needs` is
     * stranded by deleting it.
     *
     * NOTHING WAS HANDED BACK. No `links` entry of this area — nor of any
     * other — named `spectral-theorem` at either end, checked before the node
     * was deleted. That case is real and no test catches it: `composeAtlas`
     * would have produced the same edge twice and said nothing.
     *
     * THE NODE DECLARED NO `confusedWith` AND NO `exercises`, also checked
     * before deleting rather than after. A `confusedWith` becomes an
     * `interferes_with` in `expandEdges`, and deleting a node that declares one
     * destroys that edge with every suite green, since interference constrains
     * SELECTION rather than gating. There was none to lose here.
     *
     * AND ONE EDGE THE CONCEPT WANTS CANNOT BE DECLARED ANYWHERE, which is the
     * cost this departure pays that none of the previous fourteen did. The
     * material exercises `inner-product-spaces` on every dot product it takes,
     * so an `encompasses` edge is owed — but the two ends are in two ontologies
     * and `links` below hard-codes `kind: 'prerequisite'`, so there is no file
     * that can hold it. Recorded here and asserted as an absence in
     * tests/atlas.mjs rather than quietly skipped.
     */
    {
      id: 'singular-value-decomposition',
      match: /\bsingular value decomposition\b/i,
      name: 'The singular value decomposition',
      is: 'Every matrix is a rotation, a scaling and another rotation — which is why low-rank approximation works.',
      needs: ['spectral-theorem', 'least-squares'],
      terms: 'singular value decomposition svd low rank approximation pseudoinverse',
    },
    {
      id: 'numerical-linear-algebra',
      match: /\bnumerical linear algebra\b|\bmatrix decomposition\b/i,
      name: 'Numerical linear algebra',
      is: 'Conditioning, LU and QR factorisation, iterative methods — where floating point makes the exact theory insufficient.',
      needs: ['singular-value-decomposition', 'gaussian-elimination'],
      terms: 'condition number lu decomposition qr iterative method stability',
    },
    /*
     * ── THE FIVE BELOW WERE ADDED BECAUSE THE MAP WAS THIN, NOT TO BUY ROOM ──
     *
     * Worth separating, because the two readings suggest opposite standards.
     * This area had six nodes against a floor of five when these were written,
     * so adding them does raise the headroom — but the floor was fixed in the
     * same change, by `departed` below, and it was fixed FIRST for exactly this
     * reason. Nodes added to satisfy a check are topics invented to order, and
     * that is the failure the floor exists to prevent rather than a way of
     * passing it. These five are here on their own merits and would be correct
     * additions with no floor at all.
     *
     * The merit is that the area's `covers` claims the subject "from dimension
     * and rank through to the spectral theorem and the singular value
     * decomposition", and a linear algebra course that stopped where this one
     * did would have skipped the canonical form, the theorem that a matrix
     * satisfies its own characteristic polynomial, the classification of
     * quadratic forms, the dual, and the one construction that makes a linear
     * system of differential equations a formula. Those are not advanced
     * footnotes; four of the five are in every standard second course. The
     * atlas says of itself that it is "not a complete map of mathematics and
     * should not be described as one", and this is a case where the gap was
     * findable by reading the area against the subject it names.
     *
     * CHECKED FOR BY CONTENT AND NOT BY ID BEFORE BEING ADDED. `similarity` is
     * already a concept — of `plane-geometry`, about figures with equal angles —
     * so matrix similarity is deliberately NOT a node here and lives in
     * `diagonalisation`'s terms, where it was already. Two phrases moved out of
     * existing nodes' `terms` for the same reason, noted at each.
     *
     * ONE OF THE FIVE IS IMMEDIATELY READY (`dual-spaces`, whose only
     * prerequisite is authored) and the other four are not, which is the honest
     * distribution: they rest on the spectral chain this area has not written
     * yet. So this does not hand the next promotion four cheap candidates.
     *
     * AND THE ONE THAT WAS READY IS GONE, which is the sentence above coming
     * true rather than going stale. The forty-second promotion took
     * `dual-spaces`; the other four are still unready, so NONE of what remains
     * of these five is a candidate until somebody writes the spectral chain.
     * The next promotion out of this area is `eigenvalues`, which is ready, was
     * ready before these five were added, and is the gateway to four of them —
     * `cayley-hamilton` directly, and `jordan-normal-form`, `quadratic-forms`
     * and `matrix-exponential` behind `diagonalisation`.
     *
     * AND THAT PREDICTION CAME TRUE AT THE FIFTY-THIRD, which is the only
     * forecast in this file that an event has settled rather than eroded.
     * `eigenvalues` is a concept of `matrices-and-determinants` now, so of the
     * five topics added here two are gone and the gateway is open: of the
     * remaining three, `cayley-hamilton` is immediately ready and the other two
     * sit behind `diagonalisation`, which is also ready. The sentence that has
     * NOT come true is the one about depth — the chain was supposed to take
     * several promotions to reach, and one promotion into it put two of its
     * nodes within reach at once.
     *
     * AND THE READY ONE WAS TAKEN ONE PROMOTION LATER, so THREE of the five are
     * now gone and only `jordan-normal-form`, `quadratic-forms` and
     * `matrix-exponential` are still nodes here. `cayley-hamilton` is a concept
     * of `matrices-and-determinants` as of the fifty-fourth — the SECOND of
     * these five additions to be authored, after the dual — and it went by the
     * route the paragraph above describes rather than by a shortcut: it became
     * ready when the chain it rests on was started, and it was written the next
     * promotion along.
     *
     * WHAT THIS DOES TO THE "DOES NOT HAND THE NEXT PROMOTION FOUR CHEAP
     * CANDIDATES" CLAIM is nothing, and it is worth saying why rather than
     * leaving it to be re-derived. Two of the five have now been authored, and
     * each was authored only after somebody wrote the concept it stands on —
     * the dual needed `basis-and-dimension`, this one needed `eigenvalues`. The
     * claim was never that these nodes would stay unwritten; it was that adding
     * them bought no cheap authoring, and spending two of them across eleven
     * promotions at a cost of one prerequisite chain each is that claim holding.
     */
    {
      id: 'jordan-normal-form',
      match: /\bjordan (normal|canonical) form\b/i,
      name: 'Jordan normal form',
      is: 'The canonical form when there are not enough eigenvectors: diagonal blocks with ones above the diagonal, one block per invariant factor.',
      /*
       * `diagonalisation` names "the obstruction when there are not enough" and
       * this is what the obstruction turns out to be, so the edge is the whole
       * reason the sentence over there could be written. The minimal polynomial
       * is the second prerequisite rather than a nicety: it is what decides the
       * block SIZES, and without it the form can be stated but not found.
       *
       * "jordan form" was in `diagonalisation`'s `terms` and has been removed
       * from it, since a search for the phrase should land on the node that is
       * about it rather than on the node that mentions it.
       */
      needs: ['diagonalisation', 'cayley-hamilton'],
      terms: 'jordan normal form canonical form jordan block invariant factors nilpotent',
    },
    {
      id: 'quadratic-forms',
      match: /\bquadratic form\b|\bbilinear form\b/i,
      name: 'Quadratic and bilinear forms',
      is: 'A homogeneous degree-two expression in several variables, classified by the signs of the eigenvalues of its symmetric matrix.',
      /*
       * `spectral-theorem` and not `eigenvalues`: the classification IS the
       * orthogonal diagonalisation, so a node resting on the eigenvalues alone
       * would be able to state the forms and not to sort them. "quadratic form"
       * was in that node's `terms` and has been removed from it, for the reason
       * given on the Jordan form above.
       */
      needs: ['spectral-theorem'],
      terms: 'quadratic form bilinear form signature definite congruence sylvester',
    },
    /*
     * `dual-spaces` WAS THE FOURTH OF THE FIVE AND IS A CONCEPT NOW, WHICH
     * MAKES IT THE FIRST NODE THIS BUILD ADDED AND THEN AUTHORED OUT.
     *
     * It is a concept of `vectors-and-independence`, in ontology-vectors.ts, as
     * of the forty-second promotion — so a node of the same id here would
     * collide with it and `atlasProblems` reports that as an error rather than
     * merging the two: the authored copy would be shadowed by a node with no
     * knowledge points, and a written subject would silently read as
     * unteachable.
     *
     * THE PARAGRAPH ABOVE PREDICTED THIS AND WAS RIGHT FOR THE REASON IT GAVE.
     * It said this was "the one addition resting on written material rather
     * than on this area's own chain, and so the one that is ready", and that it
     * does not hand the next promotion four cheap candidates. One of the five
     * has now been taken and the other four are still unready, which is the
     * distribution the note claimed. What it did NOT foresee is the shape of
     * the cost: a node added because the map was thin and then promoted inside
     * three weeks spent nothing of this area's territory either way, because
     * the floor counts departures.
     *
     * WHAT IT STRANDED WAS ITS ONLY `needs`, AND NOTHING ELSE AT ALL. The node
     * declared one, `basis-and-dimension`, which is authored in the SAME
     * subject the concept went to — so it is an ordinary edge in that
     * ontology's `EDGES` and there is no `links` entry here. No node and no
     * concept in any file named `dual-spaces` in its own `needs` or
     * `exercises`, so no edge pointed IN and none had to survive; it is the
     * first promotion in this build with no dependents whatever. The node also
     * declared no `confusedWith`, which is the stranding `expandEdges` performs
     * silently and that no suite reports.
     *
     * TAKING IT COST AN ARMATURE ANCHOR, for the fifth time out of this area
     * and the second running with no derivable refill. See armature.ts, where
     * the judgement and its alternative are recorded.
     */
    {
      id: 'matrix-exponential',
      match: /\bmatrix exponential\b/i,
      name: 'The matrix exponential',
      is: 'Summing a power series of a matrix, which turns a linear system of differential equations into a single closed formula.',
      /*
       * Two prerequisites in two areas, and both are load-bearing: the series
       * is what the object IS, and the diagonalisation is the only way to sum
       * it by hand. `power-series` is a node of `sequences-and-series` and
       * unwritten, so this edge crosses from map to map and resolves in
       * `composeAtlas` — declared here rather than in `links` because this end
       * is a node of this area, which is the condition `links` exists for the
       * absence of.
       */
      needs: ['diagonalisation', 'power-series'],
      terms: 'matrix exponential one parameter group linear system fundamental matrix',
    },
  ],
  /*
   * FIFTEEN NODES HAVE BEEN AUTHORED OUT OF THIS AREA, which is more than any
   * other area has given up, and this is the list the stub floor reads so that
   * fifteen departures count as territory covered rather than territory
   * missing. See `MapArea.departed` in atlas.ts for why the floor needed it and
   * why absence means zero.
   *
   * THE FIFTEENTH IS THE ONE THAT PUTS THE NODE COUNT ON THE FLOOR'S LITERAL,
   * and that is the sentence to read before adding a sixteenth. Five nodes
   * remain and the threshold is five, so `nodes.length < 5` is one departure
   * away from true while `nodes.length + departed.length < 5` is fifteen away.
   * The floor reads the second, so nothing binds and no suite is in danger —
   * the point is that the two readings have been diverging on every departure,
   * which is exactly what a departure does, and they now disagree about whether
   * this area exists as a place on the map at all. `atlas-foundations.ts`
   * answers that: MERGE the remnant into a neighbouring area rather than lower
   * the threshold. Merging areas changes the map a learner is shown, so it
   * belongs to a person and not to whoever happens to promote next. The
   * fifty-seventh promotion raised it rather than acting on it.
   *
   * Four left together when ontology-matrices.ts was authored and are the four
   * the `links` block below restates the incoming edges for. The other seven
   * are one promotion each — the fourteenth, twentieth, twenty-second,
   * twenty-third, thirtieth, forty-first and forty-second — and every one of
   * them is named in `covers` above, which is where the reasoning for each move
   * lives. Nothing here is a node that merely points into this area:
   * `three-dimensional-coordinates` was authored into the same subject as six
   * of these and was a node of `euclidean-geometry`, so it is declared over
   * there and not here.
   *
   * SEVEN OF THE ELEVEN WENT TO ONE SUBJECT, which is worth noticing rather
   * than only recording. `vector-spaces`, `basis-and-dimension`,
   * `inner-product-spaces`, `rank-nullity`, `least-squares` and now
   * `dual-spaces` are all concepts of `vectors-and-independence`, and
   * `gaussian-elimination` went to the equations. The pattern is the one
   * `covers` argues at length: what this area kept is what genuinely needs an
   * eigenvalue, and almost everything that does not turns out to belong with
   * the subject a learner arrives from the plane into.
   *
   * THE ELEVENTH ENTRY IS THE ONE THAT WAS NEVER ON THE ORIGINAL MAP, and it is
   * worth separating from the other ten. `dual-spaces` was ADDED to this area
   * on 2026-11-24, when the area was read against its own `covers` and five
   * second-course topics were found missing, and it was authored out on
   * 2026-11-25. Every other name here was a node from the beginning. So this
   * list now records two different kinds of event — a node the map always had
   * and gave up, and a node the map gained and then grew material for — and the
   * second kind is what a thin area looks like when the fix works.
   *
   * AND THE TWELFTH IS THE ONE THIS AREA BEGAN AT. `eigenvalues` left on
   * 2026-11-27 and is the only name on this list that `covers` above once
   * described as the area's own starting question. Seven of the first eleven
   * went to `vectors-and-independence` and one to the equations; this one went
   * to `matrices-and-determinants`, which makes that subject the second to take
   * more than one node from here and the first to take one it had REFUSED in
   * writing. The departure section below records the refusal and where it is
   * answered.
   *
   * AND THE THIRTEENTH WENT STRAIGHT AFTER IT, TO THE SAME SUBJECT, ON THE SAME
   * DAY. `cayley-hamilton` is a concept of `matrices-and-determinants` as of
   * the fifty-fourth promotion. That is the first time this area has lost two
   * nodes to one subject in consecutive promotions, and it is not a coincidence
   * worth passing over: the twelfth made the thirteenth ready, so the receiving
   * subject unlocked its own next concept.
   *
   * AND THE FOURTEENTH WENT TO THE SAME SUBJECT AGAIN, which makes it three
   * consecutive promotions out of this one area into one syllabus.
   * `diagonalisation` is a concept of `matrices-and-determinants` as of the
   * fifty-sixth. The fourteen now split SEVEN to `matrices-and-determinants`,
   * SIX to `vectors-and-independence` and one to `expressions-and-equations` —
   * so the level the thirteenth produced lasted one promotion, and the grids
   * have taken the lead that the vectors held for nine.
   *
   * AND THE FIFTEENTH MAKES IT FOUR CONSECUTIVE PROMOTIONS INTO ONE SUBJECT.
   * `spectral-theorem` is a concept of `matrices-and-determinants` as of the
   * fifty-seventh, so the fifteen split EIGHT to that subject, SIX to
   * `vectors-and-independence` and one to `expressions-and-equations`. The
   * mechanism is the one the twelfth and thirteenth notes describe and it has
   * now run four deep: each departure made the next node ready, so the
   * receiving subject has been unlocking its own next concept rather than
   * waiting on anything. That is worth separating from the drain itself,
   * because it says the remaining five are not stranded — each of
   * `singular-value-decomposition` and `quadratic-forms` is ready now, and
   * both for the same reason this one went.
   */
  departed: [
    'matrices-and-maps',
    'matrix-multiplication',
    'determinant',
    'matrix-inverse',
    'gaussian-elimination',
    'vector-spaces',
    'basis-and-dimension',
    'inner-product-spaces',
    'rank-nullity',
    'least-squares',
    'dual-spaces',
    'eigenvalues',
    'cayley-hamilton',
    'diagonalisation',
    'spectral-theorem',
  ],
  /**
   * THE FOUR EDGES THAT CAME IN TO THE AUTHORED NODES.
   *
   * `matrices-and-maps`, `matrix-multiplication`, `determinant` and
   * `matrix-inverse` are real concepts now, in ontology-matrices.ts, so they
   * had to leave this area — `atlasProblems` rejects a node colliding with an
   * authored concept.
   *
   * Removing a node removes every edge declared on its OWN `needs`, and that
   * is the whole reason this block exists. It was learned the hard way one
   * subject ago: authoring `function-concept` silently deleted
   * `variables-and-expressions → function-concept` and made that syllabus a
   * root of the entire map, practisable from a cold account by somebody who
   * had never met a letter standing for a number.
   *
   * Edges pointing the other way — `numerical-linear-algebra` needs
   * `gaussian-elimination` — are declared on the nodes that REMAIN, so they
   * survive untouched and resolve across the file boundary in `composeAtlas`.
   * Only the incoming ones are restated here. This sentence used to lead with
   * `eigenvalues` needing `determinant`, which was the cleanest example of the
   * rule right up until the twelfth departure made it an example of the
   * opposite one: that node is a concept of the same subject now, so the edge
   * is an ordinary `EDGES` entry in ontology-matrices.ts and is declared by
   * neither end's map node, there being none.
   * `rank-nullity` used to be named in that list for its own row-reduction
   * edge; it is an authored concept now and the edge is a `links` entry below,
   * which is the ninth departure's section.
   *
   * Two of the four reach into another authored subject rather than into the
   * map, which is exactly what `links` is for: an edge whose endpoints are
   * both outside the area declaring it.
   *
   * ── AND NOW A FIFTH, FROM THE ONE NODE THIS AREA HAS LOST SINCE ──────────
   *
   * `gaussian-elimination` LEFT THIS AREA WHEN IT WAS AUTHORED, AND HAD TO.
   * It is a concept of `expressions-and-equations` now, in
   * ontology-algebra.ts, so a node of the same id here would collide with it
   * and `atlasProblems` reports that as an error rather than merging the two —
   * the authored copy would be shadowed by a node with no knowledge points,
   * and a written subject would silently read as unteachable.
   *
   * ELEVEN NODES BEFORE, TEN AFTER, against a stub floor of five. The area
   * keeps five spare, so nothing here is frozen by the departure and the two
   * nodes that rest on row reduction — `rank-nullity` and
   * `numerical-linear-algebra` — kept their edges, since both declare them.
   *
   * WHAT IT STRANDED WAS ONE HALF OF ITS OWN `needs`. The node declared two:
   * `systems-of-linear-equations` and `matrices-and-maps`. The first is
   * authored in the SAME subject the concept went to, so it is an ordinary
   * edge in that ontology's `EDGES` and is not here. The second is authored in
   * `matrices-and-determinants`, a different subject — and an authored
   * ontology's edges may only name concepts it contains, so neither ontology
   * could declare it. That is the entry below, filed with the area that OWNED
   * the departing node rather than with the subject holding the far end, which
   * is the rule when neither end is local.
   *
   * IT GATES, and that is the point of restating it: a matrix has to mean
   * something before a system is solved by reducing one. Dropping it instead
   * would have left row reduction resting on the equations alone, which is the
   * silent failure the paragraph above this one records for `function-concept`.
   *
   * AND IT STRANDED A SECOND EDGE OF A DIFFERENT KIND, WHICH `links` CANNOT
   * CARRY AND DID NOT HAVE TO. The node also declared
   * `exercises: ['systems-of-linear-equations']`, which `expandEdges` turns
   * into an `encompasses` edge; `links` produces `prerequisite` edges only, so
   * had the concept been filed in `matrices-and-determinants` — where
   * ontology-matrices.ts had reserved it — that credit edge would have joined
   * two concepts in different ontologies and been expressible nowhere at all.
   * It would have gone, in silence, with every suite green. The concept went
   * to the subject holding the far end instead, so it is an ordinary
   * `encompasses` edge there. Worth knowing that this constraint CHOSE the
   * filing: the usual question is which subject a concept belongs to, and here
   * one of the two candidate answers could not hold all of its edges.
   *
   * NOTHING WAS HANDED BACK THIS TIME, which is the comparison to make with
   * the deleted first entry below. `gaussian-elimination → determinant` is
   * still here and still has to be: this area owns neither end, the promoted
   * concept went to `expressions-and-equations` and `determinant` is in
   * `matrices-and-determinants`, so the two ends are in two different
   * ontologies and `links` remains the only home for it. A promotion hands an
   * edge back only when the promoted concept lands in the SAME ontology as the
   * far end, and that is a fact about where it was filed rather than about the
   * edge.
   *
   * `confusedWith` on the departing node: NONE. Checked before deleting it,
   * because `expandEdges` turns one into an `interferes_with` and interference
   * constrains SELECTION rather than gating — so losing one leaves every suite
   * green while freeing the scheduler to introduce the two most confusable
   * concepts in a subject together. There was none to lose, and an absence has
   * to be looked for to be known.
   *
   * ── AND A SIXTH, WHICH WAS THIS AREA'S ONLY ROOT ─────────────────────────
   *
   * `vector-spaces` LEFT THIS AREA WHEN IT WAS AUTHORED, AND HAD TO. It is a
   * concept of `vectors-and-independence` now, in ontology-vectors.ts, so a
   * node of the same id here would collide with it and `atlasProblems` reports
   * that as an error rather than merging the two.
   *
   * NINE NODES AFTER, against a stub floor of five, so the area keeps four
   * spare and nothing here is frozen by the departure. Two departures have now
   * cost this area two of its six nodes of headroom; the third would leave
   * three, and the area has no other node whose prerequisites are written, so
   * nothing is close.
   *
   * WHAT IT STRANDED WAS ONE EDGE AND THERE IS NO `links` ENTRY FOR IT. The
   * node declared a single `needs`, `linear-independence`, which is authored in
   * the very subject the concept went to — so both ends are concepts of one
   * ontology and the edge is declared in that ontology's own `EDGES`. This is
   * the cheapest shape a promotion can have and it is why this node was chosen
   * over two candidates with more dependents: a split `needs` costs an entry
   * down here, three files from anything that mentions the concept, and that is
   * the entry people drop.
   *
   * NOTHING WAS HANDED BACK. No `links` entry of this area named
   * `vector-spaces` at either end, so there was no duplicate edge to delete —
   * the case the first entry below records, and the one no test catches.
   *
   * THE EDGES POINTING IN SURVIVED, which is the half of a departure that
   * needs no action and is worth stating because it looks like the dangerous
   * half. `basis-and-dimension` and `inner-product-spaces` each name
   * `vector-spaces` in their OWN `needs`, so those two edges are declared on
   * nodes that remain and resolve across the file boundary in `composeAtlas`
   * untouched. Only a node's own `needs` is stranded by deleting it.
   *
   * THE AREA VIEW NOW HAS TWO ROOTS WHERE IT HAD ONE, and the direction is the
   * surprise. The departing node was the single root of this area — every other
   * node reaches it — and `areaOntology` filters each node's `needs` down to
   * the ones inside the area, so the two nodes that named ONLY `vector-spaces`
   * and something outside are now rooted themselves: `basis-and-dimension`
   * (whose other `needs` is `linear-independence`, authored elsewhere) and
   * `inner-product-spaces` (whose other is `dot-product-geometry`, likewise).
   * A promotion usually shrinks a root set or substitutes into it; promoting a
   * sole root SPLITS it into whichever dependents it was the last local
   * prerequisite of. Which is why tests/atlas.mjs asserts the set by named
   * membership and never by its length — a count would read "one became two"
   * and say nothing about which two, and getting the pair wrong is how a node
   * silently loses its only prerequisite.
   *
   * `confusedWith` and `exercises` on the departing node: NEITHER. Checked
   * before deleting it, for the reason the paragraph above this section gives.
   * The absence of `exercises` is the one that chose nothing here, and that is
   * worth a line: an `encompasses` edge whose ends land in two ontologies is
   * expressible nowhere — not in an ontology, which may only name concepts it
   * contains, and not in `links`, which hard-codes `kind: 'prerequisite'` — so
   * a node carrying one can only be filed in the subject holding the far end.
   * This one carried none, so the filing was decided on content.
   *
   * ── AND A SEVENTH, WHICH WAS ONE OF THE TWO ROOTS THE SIXTH LEFT ─────────
   *
   * `basis-and-dimension` LEFT THIS AREA WHEN IT WAS AUTHORED, AND HAD TO. It
   * is a concept of `vectors-and-independence` now, in ontology-vectors.ts, so
   * a node of the same id here would collide with it and `atlasProblems`
   * reports that as an error rather than merging the two — the authored copy
   * would be shadowed by a node with no knowledge points, and a written subject
   * would silently read as unteachable.
   *
   * THE PARAGRAPH TWO SECTIONS UP IS NOW HALF HISTORY, and it is left standing
   * rather than rewritten because the claim it made was true and is the reason
   * this departure cost nothing. It said the two edges INTO `vector-spaces`
   * survived that promotion untouched, `basis-and-dimension` and
   * `inner-product-spaces` each declaring one in their own `needs`. One of
   * those two declarations has now gone with its node — which is the same rule
   * from the other side, and the edge did not go with it: `vector-spaces` is a
   * concept of the subject this one joined, so the stranded edge is an ordinary
   * `EDGES` entry there. The surviving half of that sentence is
   * `inner-product-spaces`, which still declares it here.
   *
   * EIGHT NODES AFTER, against a stub floor of five, so the area keeps three
   * spare. Three departures have now cost it three of its six nodes of
   * headroom. The next one would leave two and the one after that would leave
   * one, so this is the point at which the count starts mattering.
   *
   * THE SENTENCE THAT USED TO FINISH THIS PARAGRAPH WAS WRONG AND IS WORTH
   * KEEPING AS A CORRECTION. It said that of the eight remaining nodes "exactly
   * one has every prerequisite written (`inner-product-spaces`), so there is
   * one more departure available before anything else here could be authored at
   * all". THREE did. Writing `basis-and-dimension` is what made `rank-nullity`
   * and `eigenvalues` ready — they each name it in their own `needs` — so the
   * promotion this paragraph describes created two of the three candidates its
   * own last clause denied existed. Readiness was computed BEFORE the edit and
   * written down as a claim about after it, and nothing tests a sentence, so it
   * would have rotted here indefinitely. The lesson is narrow and repeatable:
   * a promotion's effect on what is READY NEXT has to be recomputed after the
   * node is deleted, not predicted from the state it was chosen in.
   *
   * WHAT IT STRANDED WAS BOTH OF ITS `needs` AND THERE IS NO `links` ENTRY FOR
   * EITHER. The node declared `vector-spaces` and `linear-independence`, and
   * both are authored concepts of the subject it went to — so both edges are
   * declared in that ontology's own `EDGES` and this area owes nothing. Worth
   * noting against the sixth departure's note above, which calls a single
   * stranded edge "the cheapest shape a promotion can have": the cost is about
   * where each `needs` POINTS and not about how many there are, and two edges
   * landing in one ontology is as cheap as one.
   *
   * NOTHING WAS HANDED BACK. No `links` entry of this area named
   * `basis-and-dimension` at either end, so there was no duplicate edge to
   * delete — the case the first entry below records, and the one no test
   * catches.
   *
   * THE THREE EDGES POINTING IN SURVIVED. `rank-nullity` and `eigenvalues` are
   * nodes of this area and `field-extensions` is a node of `abstract-algebra`;
   * all three name the departing concept in their OWN `needs`, so those edges
   * are declared on nodes that remain and resolve across the file boundary in
   * `composeAtlas` untouched.
   *
   * THE AREA VIEW NOW HAS THREE ROOTS WHERE IT HAD TWO, AND ONLY ONE IS THE
   * SAME ONE. The departing node was a root itself, so it left the set; and it
   * was the last in-area prerequisite of `rank-nullity` (whose other `needs` is
   * `gaussian-elimination`, authored elsewhere) and of `eigenvalues` (whose
   * others are `determinant` and `polynomial-roots`, likewise), so both of them
   * are now rooted. Two out, one in, two newly in: the set went from
   * {`basis-and-dimension`, `inner-product-spaces`} to {`eigenvalues`,
   * `inner-product-spaces`, `rank-nullity`}. A promotion out of a root both
   * SHRINKS the set by its own member and SPLITS it into the dependents it was
   * the last local prerequisite of, and both halves happened here at once —
   * which is the reason tests/atlas.mjs asserts the set by named membership and
   * never by its length. Two became three, and a count saying so would make no
   * claim about which three.
   *
   * `confusedWith` and `exercises` on the departing node: NEITHER. Checked
   * before deleting it, for the reason the sixth departure's note gives. The
   * absence of `exercises` chose nothing here either, both `needs` pointing at
   * one ontology already.
   *
   * IT WAS ALSO AN `armature.ts` ANCHOR, which is the fifth file a promotion
   * can touch and the only one that is not in this directory's own dependency
   * graph. Krull anchored on it, an anchor must be a node of its region's
   * `area`, and `armatureProblems` fails loudly rather than quietly — so the
   * slot was refilled with `rank-nullity`, which inherited the departing node's
   * place in the area exactly as the departing node inherited the axioms'. That
   * is twice running for this region, and the comment there says so.
   *
   * ── AND AN EIGHTH, WHICH IS THE CHEAPEST DEPARTURE THIS AREA HAS HAD ─────
   *
   * `inner-product-spaces` LEFT THIS AREA WHEN IT WAS AUTHORED, AND HAD TO. It
   * is a concept of `vectors-and-independence` now, in ontology-vectors.ts, so
   * a node of the same id here would collide with it and `atlasProblems`
   * reports that as an error rather than merging the two.
   *
   * SEVEN NODES AFTER, against a stub floor of five, so the area keeps two
   * spare. Four departures have now cost it four of its six nodes of headroom.
   * Recomputed rather than predicted, which is the correction the paragraph
   * above this one records: of the SEVEN that remain, two have every
   * prerequisite written — `rank-nullity` and `eigenvalues`, both made ready by
   * the twenty-second promotion — so the floor is still not what would stop the
   * next one. Two departures of headroom and two ready candidates is the first
   * time those two numbers have been equal, and it is the point at which the
   * area's own `covers` stops being able to absorb another rewrite: a fifth
   * departure leaves one spare and a sixth freezes it. What `atlas-foundations.ts`
   * says to do then is MERGE the remnant into a neighbouring area, not lower the
   * threshold, and that is a decision about the learner-facing map.
   *
   * WHAT IT STRANDED WAS BOTH OF ITS `needs` AND THERE IS NO `links` ENTRY FOR
   * EITHER. The node declared `vector-spaces` and `dot-product-geometry`, and
   * both are authored concepts of the subject it went to — so both edges are
   * declared in that ontology's own `EDGES` and this area owes nothing. That is
   * now three promotions running out of this area with a `links` cost of zero,
   * which is a fact about where `vectors-and-independence` sits rather than
   * luck: it holds every concept the unwritten half of this area rests on
   * except the row reduction and the determinant.
   *
   * NOTHING WAS HANDED BACK. No `links` entry of this area — nor of any other —
   * named `inner-product-spaces` at either end, checked before the node was
   * deleted. That case is real and no test catches it: `composeAtlas` would
   * have produced the same edge twice and said nothing. See the deleted first
   * entry below.
   *
   * THE THREE EDGES POINTING IN SURVIVED, and they reach further than any
   * previous departure's. `spectral-theorem` and `least-squares` are nodes of
   * this area; `functional-analysis-intro` is a node of `real-analysis`, in
   * atlas-analysis.ts. All three name the departing concept in their OWN
   * `needs`, so all three are declared on nodes that remain and resolve across
   * the file boundary in `composeAtlas` untouched. Only a node's own `needs` is
   * stranded by deleting it.
   *
   * THE AREA VIEW LOST A ROOT AND GAINED NOTHING, which is the third distinct
   * shape this one area has now produced. The fourteenth promotion SUBSTITUTED
   * into the root set, the twentieth SPLIT it, the twenty-second did both at
   * once — and this one only SHRINKS it, from {`eigenvalues`,
   * `inner-product-spaces`, `rank-nullity`} to {`eigenvalues`,
   * `rank-nullity`}. The departing node was a root itself, so it left; and it
   * was the last in-area prerequisite of nothing, because both nodes that named
   * it — `spectral-theorem` and `least-squares` — name a second node of this
   * area as well (`diagonalisation` and `rank-nullity`), so neither became
   * rooted. Three became two with both survivors unchanged, and that is only
   * sayable by membership: a length check reading "three became two" would make
   * no claim about which two, and cannot tell a shrink from a shrink-and-split.
   *
   * `confusedWith` and `exercises` on the departing node: NEITHER. Checked
   * before deleting it, for the reason the sixth departure's note gives — and
   * the `exercises` absence chose nothing here either, both `needs` pointing at
   * one ontology already.
   *
   * IT WAS NOT AN `armature.ts` ANCHOR, which is the first of the four
   * departures from this area that was not. Krull's three anchors are
   * `rank-nullity`, `eigenvalues` and `diagonalisation`, and all three are
   * still nodes here, so the fifth file a promotion can touch was untouched.
   * Worth stating as an absence: the slot has turned over twice running and the
   * reason it did not a third time is that this node was never the root the
   * region anchors on.
   *
   * ── AND A NINTH, WHICH SPENDS THE SECOND-TO-LAST NODE OF HEADROOM ────────
   *
   * `rank-nullity` LEFT THIS AREA WHEN IT WAS AUTHORED, AND HAD TO. It is a
   * concept of `vectors-and-independence` now, in ontology-vectors.ts, so a
   * node of the same id here would collide with it and `atlasProblems` reports
   * that as an error rather than merging the two — the authored copy would be
   * shadowed by a node with no knowledge points, and a written subject would
   * silently read as unteachable.
   *
   * SIX NODES AFTER, against a stub floor of five, so the area keeps ONE spare.
   * Five departures have now cost it five of its six nodes of headroom.
   * Recomputed rather than predicted, which is the correction the seventh
   * departure's note records: of the SIX that remain, exactly one has every
   * prerequisite written — `eigenvalues`, made ready by the twenty-second
   * promotion alongside this node — so for the first time the headroom and the
   * ready-candidate count are both ONE, and spending it would land the area on
   * the floor. The paragraph above predicted this as "a fifth departure leaves
   * one spare and a sixth freezes it", and the prediction is now the state.
   *
   * WHAT TO DO AT THAT POINT IS NOT TO LOWER THE FLOOR. atlas-foundations.ts
   * says to MERGE the remnant into a neighbouring area, which is a decision
   * about the learner-facing map and belongs to a person rather than to an
   * authoring run. The merge that is already precedent — `coordinate-geometry`
   * into `euclidean-geometry` — is the shape, and the neighbour here is not
   * obvious: what remains of this area is the spectral half, which sits as
   * naturally beside `real-analysis` as beside anything in the foundations.
   * Stated here rather than decided.
   *
   * WHAT IT STRANDED WAS ONE EDGE OF ITS TWO, AND THERE IS A `links` ENTRY FOR
   * IT. The node declared `basis-and-dimension` and `gaussian-elimination`.
   * The first is authored in the subject the concept went to, so that edge is
   * an ordinary entry in that ontology's own `EDGES`. The second is authored
   * in `expressions-and-equations`, a different subject — and an authored
   * ontology's edges may only name concepts it contains, so neither ontology
   * could declare it. That is the last entry below, filed with the area that
   * OWNED the departing node rather than with the subject holding the far end,
   * which is the rule when neither end is local.
   *
   * IT ENDS THREE PROMOTIONS OF ZERO `links` COST, and the eighth departure's
   * note is the reason that run had to end: it said a zero cost was "a fact
   * about where `vectors-and-independence` sits rather than luck — it holds
   * every concept the unwritten half of this area rests on except the row
   * reduction and the determinant", and this is the first departure since whose
   * `needs` reaches one of the two exceptions. The sentence was right and it
   * named its own expiry.
   *
   * IT GATES IMMEDIATELY, both ends having material, which is why dropping it
   * would be the expensive kind of silence: the concept would rest on the
   * dimension alone and a learner could reach "the nullity is the number of
   * free columns" without ever having eliminated anything.
   *
   * NOTHING WAS HANDED BACK. No `links` entry of this area — nor of any other —
   * named `rank-nullity` at either end, checked before the node was deleted.
   * That case is real and no test catches it: `composeAtlas` would have
   * produced the same edge twice and said nothing. See the deleted first entry
   * below.
   *
   * THE FOUR EDGES POINTING IN SURVIVED, and they reach into two map files this
   * area's previous departures never touched. `diagonalisation` and
   * `least-squares` are nodes of this area; `homology` is a node of `topology`,
   * further down this same file, and `multiple-regression` is a node of
   * `statistics`, in atlas-uncertainty.ts. All four name the departing concept
   * in their OWN `needs`, so all four are declared on nodes that remain and
   * resolve across the file boundary in `composeAtlas`. Only a node's own
   * `needs` is stranded by deleting it.
   *
   * THE AREA VIEW SUBSTITUTED, WHICH IS THE FIRST SHAPE THIS AREA PRODUCED AND
   * THE FIRST ONE IT HAS REPEATED. The departing node was a root itself, so it
   * left the set; and it was the last in-area prerequisite of `least-squares`
   * (whose other `needs` is `inner-product-spaces`, authored elsewhere), so
   * that node is now rooted. `diagonalisation` named it too and did NOT become
   * rooted, `eigenvalues` being a second node of this area above it. So the set
   * went from {`eigenvalues`, `rank-nullity`} to {`eigenvalues`,
   * `least-squares`}: one out, one in, SIZE UNCHANGED AT TWO. That is exactly
   * why tests/atlas.mjs asserts the set by named membership and never by its
   * length — a count here reads "two and still two" and would pass while every
   * claim it makes about which two is stale.
   *
   * `confusedWith` and `exercises` on the departing node: NEITHER. Checked
   * before deleting it, for the reason the sixth departure's note gives. The
   * `exercises` absence CHOSE nothing here and that is worth one line, because
   * this is the first departure from this area where it could have: the node's
   * two `needs` land in two different subjects, so had it carried an
   * `encompasses` edge that edge would have joined two concepts in two
   * ontologies, which neither may declare and no `links` entry can express —
   * and the filing would have been forced to the subject holding the far end
   * rather than decided on content.
   *
   * IT WAS AN `armature.ts` ANCHOR, AND KRULL'S SLOT HAS NOW TURNED OVER THREE
   * TIMES ON ONE RULE. The region anchored on it, an anchor must be a node of
   * its region's `area`, and `armatureProblems` fails loudly rather than
   * quietly — so the slot was refilled with `least-squares`, which inherited
   * the departing node's place as a root of the area view exactly as that node
   * inherited `basis-and-dimension`'s and that one inherited the axioms'. The
   * rule the eighth departure's note wrote down — "a region anchoring on the
   * ROOT of a growing area will be refilled every time that area is authored
   * out from underneath it, and the refill is always the node that was next" —
   * predicted this one, and the comment there says so. What is new is that the
   * rule had TWO candidates to choose between for the first time, and only one
   * of them became a root; see the note in armature.ts.
   *
   * ── AND A TENTH, WHICH IS THE ONE THE REFILL RULE COULD NOT ANSWER ──────
   *
   * `least-squares` LEFT THIS AREA WHEN IT WAS AUTHORED, AND HAD TO. It is a
   * concept of `vectors-and-independence` now, in ontology-vectors.ts, so a
   * node of the same id here would collide with it and `atlasProblems` reports
   * that as an error rather than merging the two — the authored copy would be
   * shadowed by a node with no knowledge points, and a written subject would
   * silently read as unteachable.
   *
   * TEN NODES AFTER, against a stub floor of five, and the count no longer
   * decides anything: the floor reads `departed` as covered territory, so this
   * area stands at ten nodes plus ten departures against a threshold of five
   * and the total is unchanged by the move. The figures live in the group named
   * "the floor stopped binding" at the end of tests/atlas.mjs and nowhere else,
   * which is the rule five groups' worth of red taught that file.
   *
   * WHAT IT STRANDED WAS BOTH OF ITS `needs` AND THERE IS NO `links` ENTRY FOR
   * EITHER. The node declared `inner-product-spaces` and `rank-nullity`, and
   * both are authored concepts of the subject it went to — so both edges are
   * declared in that ontology's own `EDGES` and this area owes nothing. That is
   * the cheapest shape a promotion can have, it is the fourth time out of this
   * one area, and it is what chose this node over the five other unrefused
   * candidates whose `needs` reach across two or three subjects.
   *
   * NOTHING WAS HANDED BACK. No `links` entry of this area — or of any area —
   * named `least-squares` at either end, so there was no duplicate to delete.
   * An absence, and one that has to be looked for: `links` never cared whether
   * an end was a node or a concept, so a stale entry would go on resolving
   * perfectly well and `composeAtlas` would produce the same edge twice, which
   * is not a redundancy the loader notices and no suite checks for.
   *
   * THE ONE EDGE POINTING IN SURVIVED. `singular-value-decomposition` names
   * this concept in its OWN `needs`, so that edge is declared on a node that
   * remains and resolves untouched. Only a node's own `needs` is stranded by
   * deleting it — and this area has now recorded that fact ten times, which is
   * the number of times somebody could have got it backwards.
   *
   * THE AREA VIEW SHRANK WITHOUT SUBSTITUTING, which is the SEVENTH shape this
   * area has produced and the second of this one. The departing node was a root
   * of the area view, so it left the set; and nothing replaced it, because its
   * only in-area dependent is `singular-value-decomposition`, which also names
   * `spectral-theorem` — a node of this area — and so did not become rooted.
   * {`dual-spaces`, `eigenvalues`, `least-squares`} became {`dual-spaces`,
   * `eigenvalues`}: three to two, both survivors unchanged. A
   * direction-of-change check would read this and the twenty-second promotion's
   * shrink identically, and what distinguishes them is which members moved,
   * which is why tests/atlas.mjs asserts the set by named membership and never
   * by its length.
   *
   * `confusedWith` and `exercises` on the departing node: NEITHER, checked
   * before deleting it. `expandEdges` handles all THREE edge-bearing node
   * fields and `exercises` is the one no comment in this file named until the
   * fortieth promotion found it — an `encompasses` edge whose ends land in two
   * ontologies is expressible nowhere, so a node carrying one can only be filed
   * in the subject holding the far end, and this node's two `needs` are both in
   * one subject so it would not even have had that escape. Both absent, so the
   * filing was argued on content.
   *
   * AN `encompasses` EDGE DOES POINT AT IT, AND IT IS DECLARED SOMEWHERE ELSE
   * ENTIRELY. `linear-regression`, a node of `statistics` in
   * atlas-uncertainty.ts, carries `exercises: ['least-squares']` alongside its
   * `needs` — so the claim that fitting a regression line exercises this
   * concept survives the departure like any far-end declaration, and begins
   * doing work the day that node is written. The authored subject could not
   * have declared it: an ontology may only name concepts it contains.
   *
   * IT WAS AN `armature.ts` ANCHOR, AND KRULL'S SLOT HAS NOW TURNED OVER FOUR
   * TIMES — BUT THE DOCUMENTED REFILL RULE RETURNED NOBODY. The rule the eighth
   * departure's note wrote down is "the refill is always the node that was
   * next", and the thirtieth promotion sharpened it to the dependent that
   * BECOMES A ROOT of the area view. No node did, for the reason the paragraph
   * above gives. So the refill was a judgement for the first time, and
   * `dual-spaces` took the slot on the surviving half of the rule — it is the
   * area's other root, and this area's two ready nodes are exactly its two
   * roots, the other being `eigenvalues`, which is an anchor already. So it was
   * the only ready node available without shrinking the region to two. See the
   * note in armature.ts for the whole argument, including why the alternative
   * was tempting and lost, and for the claim this file got wrong first — that
   * the dual was the ONLY ready node here, which it is not and which the suite
   * caught.
   *
   * ── AND AN ELEVENTH, WHICH IS THE NODE THE PARAGRAPH ABOVE JUST REFILLED ──
   *
   * `dual-spaces` LEFT THIS AREA WHEN IT WAS AUTHORED, AND HAD TO, for the
   * collision reason every entry above gives. It is a concept of
   * `vectors-and-independence` now, which makes it the SEVENTH node of this
   * area to land in that one subject.
   *
   * NINE NODES AFTER, against a stub floor of five, and the count still decides
   * nothing: nine nodes plus eleven departures is the same twenty of territory
   * that ten plus ten was. The figures live in the group named "the floor
   * stopped binding" at the end of tests/atlas.mjs and nowhere else.
   *
   * IT STRANDED ONE EDGE AND THERE IS NO `links` ENTRY FOR IT. The node
   * declared a single `need`, `basis-and-dimension`, and that is an authored
   * concept of the subject it went to — so the edge is declared in that
   * ontology's own `EDGES` and this area owes nothing. Fifth time out of this
   * one area, and the third promotion running with that shape.
   *
   * NOTHING WAS HANDED BACK, checked the same way as above and for the same
   * reason: no `links` entry of any area named `dual-spaces` at either end, so
   * there was no duplicate to delete and no suite would have reported one.
   *
   * NOTHING POINTED IN AT ALL, which is new. Every departure above left at
   * least one far-end edge behind — `singular-value-decomposition` naming the
   * least squares, `numerical-linear-algebra` naming the elimination,
   * `eigenvalues` naming the determinant. This node had NO dependents anywhere
   * in the build: nothing names it in a `needs` and nothing names it in an
   * `exercises`. So the "edges declared at the far end survive untouched" half
   * of a departure was vacuous here, and that is precisely the third factor
   * this node lost on and took anyway — it was the only unrefused candidate
   * whose prerequisites sat in one subject, and the one with the fewest
   * dependents of any candidate at all. The node that would have unlocked four
   * is `eigenvalues`, which was still here and still ready when this was
   * written, and is the twelfth departure below.
   *
   * THE AREA VIEW SHRANK WITHOUT SUBSTITUTING AGAIN, which is the EIGHTH shape
   * and the third shrink. {`dual-spaces`, `eigenvalues`} became
   * {`eigenvalues`}: two to one, the survivor unchanged, and nothing could have
   * replaced it since it had no dependents at all to promote into the set. So
   * the root set of this area is a single node for the first time since the
   * fourteenth promotion, and the one member is the node every unwritten part
   * of this area stands on.
   *
   * `confusedWith` and `exercises` on the departing node: NEITHER, checked
   * before deleting it rather than inferred from the suites staying green,
   * which for `confusedWith` is the only way to know — `expandEdges` turns one
   * into an `interferes_with`, and interference constrains SELECTION rather
   * than gating, so losing one leaves every assertion in the build passing
   * while the scheduler is quietly freed to introduce two confusable concepts
   * together.
   *
   * IT WAS AN `armature.ts` ANCHOR, AND KRULL'S SLOT HAS NOW TURNED OVER FIVE
   * TIMES — with the documented refill rule returning nobody for the second
   * time running, and this time for a stronger reason than last. At the
   * forty-first the rule failed because the departing node's only in-area
   * dependent did not become a root; here it fails because the departing node
   * has no dependents at all, so there is no candidate for the rule to reject.
   * The refill is a judgement again and it is recorded in armature.ts, with its
   * alternative named.
   *
   * ── AND A TWELFTH, WHICH WAS THE QUESTION THIS AREA SAID IT BEGAN AT ──────
   *
   * `eigenvalues` LEFT THIS AREA WHEN IT WAS AUTHORED, AND HAD TO, for the
   * collision reason every entry above gives: `atlasProblems` rejects a node
   * whose id matches an authored concept rather than merging the two, and the
   * authored copy would be shadowed by a node with no knowledge points.
   *
   * IT WENT TO A SUBJECT THAT HAD REFUSED IT IN WRITING, which no departure
   * above did. ontology-matrices.ts declined this node in two places — in its
   * `── Where it stops ──` heading and by name in the subject `covers` a
   * learner is shown — and the fifty-third promotion overturned both there
   * rather than here, because a refusal is answered where it was written. The
   * short form: the refusal said the concept's honest task is "solve the
   * characteristic polynomial, which is `factoring-quadratics` wearing a hat",
   * which is a claim that the concept DUPLICATES an authored one; one of the
   * eleven subgoals written is a quadratic solve and none of the four tasks is,
   * so it was true of a step and stated of the whole. That file's header has
   * the count.
   *
   * EIGHT NODES AFTER, against a stub floor of five, and the count decides
   * nothing again: eight nodes plus twelve departures is the same twenty of
   * territory that nine plus eleven was. That conservation is the whole
   * mechanism `departed` exists for and it is asserted in tests/atlas.mjs
   * rather than restated here.
   *
   * IT STRANDED TWO EDGES AND BOTH ARE `links` ENTRIES BELOW — the most
   * expensive departure this area has had since the fourth, and the reason is
   * worth stating because it is the usual shape rather than bad luck. The node
   * declared THREE `needs`: `determinant`, `basis-and-dimension` and
   * `polynomial-roots`. The first is a concept of the subject this one joined,
   * so it is an ordinary `prerequisite` in that ontology's own `EDGES`. The
   * other two are concepts of `vectors-and-independence` and
   * `rational-expressions` — neither of them the receiving subject, so neither
   * ontology may declare the edge, since an authored ontology may only name
   * concepts it contains. They are filed here, with the area that OWNED the
   * departing node rather than with the subjects holding the far ends, which is
   * the rule whenever neither end is local.
   *
   * NEITHER OF THE TWO GATES ANYTHING NEW, and that is exactly why they are the
   * entries somebody drops. Both far ends were already written, so both edges
   * gated before the promotion and gate after it; what changed is only which
   * file declares them. An entry that makes no difference to any suite is the
   * kind that goes missing in silence — and if the `polynomial-roots` one went,
   * the material below would rest on a determinant and a dimension count with
   * nothing saying a learner must be able to solve a quadratic first, which is
   * the one step of this concept that was ever in doubt.
   *
   * NOTHING WAS HANDED BACK, checked rather than assumed. A promotion hands an
   * edge back when the promoted concept lands in the SAME ontology as the far
   * end of an existing `links` entry, which makes the entry a duplicate of an
   * ordinary `needs` and no suite notices two identical edges in the composed
   * graph. No `links` entry of any area named `eigenvalues` at either end
   * before this promotion, so there was nothing to delete. The absence had to
   * be looked for to be known.
   *
   * `confusedWith` and `exercises` on the departing node: NEITHER, checked
   * before deleting it. `expandEdges` turns a `confusedWith` into an
   * `interferes_with` and interference constrains SELECTION rather than gating,
   * so losing one leaves every assertion in the build green while the scheduler
   * is freed to introduce two confusable concepts together; and an
   * `encompasses` whose ends land in two ontologies is expressible nowhere,
   * since `links` hard-codes `kind: 'prerequisite'`. There was none of either,
   * so the filing was decided on content and not forced by an edge.
   *
   * THE AREA VIEW SPLIT ITS SOLE ROOT, for the second time in this area's
   * history and by the same mechanism as the sixth departure. {`eigenvalues`}
   * became {`diagonalisation`, `cayley-hamilton`}: every other node of this
   * area reached the departing one, `areaOntology` filters each node's `needs`
   * down to the ones inside the area, and the two nodes that named ONLY
   * `eigenvalues` and something already authored are therefore roots
   * themselves. One became two and the membership turned over completely,
   * which is why tests/atlas.mjs asserts this set by named membership and never
   * by its length.
   *
   * IT WAS AN `armature.ts` ANCHOR, AND KRULL'S SLOT HAS NOW TURNED OVER SIX
   * TIMES — and the documented refill rule failed a THIRD way, which is the
   * part worth reading. At the fourth turnover the rule's candidate was
   * disqualified; at the fifth there was no candidate at all. Here the rule
   * returns TWO candidates, both correct — `diagonalisation` and
   * `cayley-hamilton` are the dependents that became roots — and both were
   * already anchors of this region, so a rule that names existing anchors
   * cannot refill a slot. See armature.ts, where the judgement and the
   * criterion it was forced by are recorded.
   *
   * WHAT THIS AREA HAS LEFT. Eight nodes, TWO of them ready — the two new roots
   * — where one was ready before. That is the first departure from here to
   * leave the area with more ready nodes than it found, every earlier one
   * having spent the only one it had. `spectral-theorem` is one promotion
   * behind `diagonalisation`; `jordan-normal-form` needs both new roots
   * written; `quadratic-forms` is behind the spectral theorem and
   * `matrix-exponential` behind `power-series`, which is a node of another area
   * entirely.
   *
   * ── AND A THIRTEENTH, WHICH COST THIS AREA NOTHING AT ALL ────────────────
   *
   * `cayley-hamilton` LEFT THIS AREA WHEN IT WAS AUTHORED, AND HAD TO, for the
   * collision reason every entry above gives: `atlasProblems` rejects a node
   * whose id matches an authored concept rather than merging the two, and the
   * authored copy would be shadowed by a node with no knowledge points.
   *
   * IT IS THE SECOND OF THE FIVE SECOND-COURSE ADDITIONS TO BE WRITTEN, after
   * `dual-spaces`, and the second consecutive departure to the same subject —
   * which no departure above is. The twelfth is what made it ready, so this is
   * the first time one promotion out of here has unlocked the next one.
   *
   * SEVEN NODES AFTER, against a stub floor of five, and the count decides
   * nothing: seven nodes plus thirteen departures is the same twenty of
   * territory that eight plus twelve was. The figures live in the group named
   * "the floor stopped binding" at the end of tests/atlas.mjs and nowhere else.
   *
   * IT STRANDED NOTHING, WHICH IS THE CHEAPEST A DEPARTURE CAN BE AND HAS
   * HAPPENED FIVE TIMES OUT OF THIS AREA NOW. The node declared ONE `needs`,
   * `eigenvalues`, and that is a concept of the subject this one joined — so
   * the edge is an ordinary `prerequisite` in that ontology's own `EDGES` and
   * this area owes no `links` entry. It is also what chose this node over the
   * other two the twelfth left ready: `diagonalisation` strands `rank-nullity`
   * and `markov-chains` would strand either its probability prerequisite or its
   * credit edge depending on where it is filed.
   *
   * NOTHING WAS HANDED BACK, checked rather than assumed. A promotion hands an
   * edge back when the promoted concept lands in the SAME ontology as the far
   * end of an existing `links` entry, which makes that entry a duplicate of an
   * ordinary `needs` — and `composeAtlas` produces the same edge twice without
   * noticing, with no suite checking for it. No `links` entry of any area named
   * `cayley-hamilton` at either end before this promotion, so there was nothing
   * to delete. The absence had to be looked for to be known.
   *
   * THE ONE EDGE POINTING IN SURVIVED. `jordan-normal-form` names this concept
   * in its OWN `needs`, so the edge is declared on a node that remains and
   * resolves in `composeAtlas` untouched. Only a node's own `needs` is stranded
   * by deleting it, which this area has now recorded thirteen times.
   *
   * `confusedWith` and `exercises` on the departing node: NEITHER, checked
   * before deleting it, for the reason the sixth departure's note gives. Worth
   * one extra line here because a `confusedWith` was genuinely plausible: the
   * characteristic polynomial and the minimal polynomial are the two most
   * confusable objects this concept handles. They are both INSIDE it, so the
   * confusion is handled by the third knowledge point directly rather than by
   * an `interferes_with` edge, which can only hold between two concepts.
   *
   * THE AREA VIEW SHRANK, for the second time in this area's history and the
   * fourth distinct shape it has produced. {`diagonalisation`,
   * `cayley-hamilton`} became {`diagonalisation`}: the departing node was a
   * root itself, so it left; and it was the last in-area prerequisite of
   * nothing, because its only dependent `jordan-normal-form` names
   * `diagonalisation` as well and so stays below a node of this area. Two
   * became one with the survivor unchanged, which is only sayable by
   * membership — a length check reading "two became one" makes no claim about
   * which one survived.
   *
   * IT WAS AN `armature.ts` ANCHOR, AND KRULL'S SLOT HAS NOW TURNED OVER SEVEN
   * TIMES — and the documented refill rule WORKED, for the first time since the
   * thirtieth. The departing node's one dependent is `jordan-normal-form`, and
   * it is the unique node at the shallowest unanchored depth precisely BECAUSE
   * of this promotion: its two `needs` were `diagonalisation` and
   * `cayley-hamilton`, so writing one of them moved it from two prerequisites
   * away to one. So the departing anchor promoted its own successor into the
   * slot it vacated. The discriminating half of the rule — "the dependent that
   * becomes a ROOT" — still fails, since `jordan-normal-form` did not become a
   * root; it is the distance criterion the fifth and sixth turnovers used that
   * picks it, and it picks it uniquely. See armature.ts.
   *
   * ── AND A FOURTEENTH, WHICH ENDS SIX PROMOTIONS OF OWING NOTHING ─────────
   *
   * `diagonalisation` LEFT THIS AREA WHEN IT WAS AUTHORED, AND HAD TO, for the
   * collision reason every entry above gives: `atlasProblems` rejects a node
   * whose id matches an authored concept rather than merging the two, and the
   * authored copy would be shadowed by a node with no knowledge points.
   *
   * IT IS THE THIRD CONSECUTIVE DEPARTURE FROM THIS AREA TO THE SAME SUBJECT,
   * which no run of departures above reaches, and the third consecutive one
   * whose predecessor made it ready — `eigenvalues` at the twelfth unlocked
   * `cayley-hamilton` at the thirteenth, and both of them were in this node's
   * ancestry. One area feeding one subject three times running is a fact about
   * where the questions are answerable, not momentum: everything this area kept
   * of the spectral chain either needs an inner product or needs a basis
   * already chosen.
   *
   * IT STRANDED ONE EDGE AND THAT IS THE FIRST NON-ZERO `links` COST SINCE THE
   * NINTH DEPARTURE. The node declared TWO `needs`. `eigenvalues` is a concept
   * of the subject this one joined, so that edge is an ordinary `prerequisite`
   * in ontology-matrices.ts' own `EDGES`. `rank-nullity` is a concept of
   * `vectors-and-independence`, so that edge is at the foot of `links` below.
   * Five departures out of here have cost nothing and this one costs one,
   * which is worth stating plainly because the three sections above it describe
   * a cost of zero as though it were the area's normal state. It is not a
   * property of the area — it is a property of nodes whose `needs` happen to
   * sit in the receiving subject, and this is the first concept promoted out of
   * here that needs a DIMENSION COUNT rather than an entry.
   *
   * NOTHING WAS HANDED BACK, checked rather than assumed. No `links` entry of
   * any area named `diagonalisation` at either end before this promotion. The
   * check matters here more than usual: the receiving subject now holds
   * `eigenvalues`, `determinant` and `matrix-multiplication`, so an existing
   * entry pointing at any of those from this node would have become a
   * duplicate of an ordinary `EDGES` entry — and `composeAtlas` emits the same
   * edge twice without noticing, with no suite checking for it.
   *
   * `confusedWith` and `exercises` on the departing node: NEITHER, checked
   * before deleting it, for the reason the sixth departure's note gives. Worth
   * a line because a `confusedWith` was plausible here too: a diagonalisation
   * and the characteristic polynomial's repeated root are confusable, and the
   * concept's third point handles that INSIDE itself rather than across an
   * edge, which is the same resolution the thirteenth departure recorded.
   *
   * THE AREA VIEW LOST ITS SOLE ROOT AND GAINED THREE, which is the FIFTH
   * distinct shape this one area has produced — substitute, split, both at
   * once, shrink, and now a GROWTH. {`diagonalisation`} became
   * {`spectral-theorem`, `jordan-normal-form`, `matrix-exponential`}, measured
   * rather than predicted, and the three arrived by TWO different mechanisms
   * which is why the count is 3 and not 2. `spectral-theorem` and
   * `jordan-normal-form` substituted in the ordinary way: each named the
   * departing node and one other thing, and both of those other things are
   * authored, so `areaOntology` now finds no in-area prerequisite for either.
   * `matrix-exponential` arrived differently — the departing node was its last
   * in-area prerequisite, its other `need` being `power-series` in
   * `sequences-and-series` — so it is a root WITHOUT being ready, which is the
   * distinction the forty-ninth promotion recorded in atlas-uncertainty.ts and
   * the first time this area has had an instance.
   *
   * THE FIRST TWO ARE READY AND THE THIRD IS NOT, so this departure leaves the
   * area with two ready nodes where it had none — the second time a promotion
   * out of here has left more ready than it found, and the largest yield from
   * this area since the twelfth. The named members are asserted in the
   * fifty-sixth's group in tests/atlas.mjs and by MEMBERSHIP, never by the
   * count: a `length === 3` check would survive a complete turnover of which
   * three.
   *
   * SIX NODES AFTER, against a stub floor of five, and this is the first time
   * the NODE count has come within one of that literal. The floor is on
   * territory rather than on nodes — six plus fourteen is the same twenty this
   * area has had since the twelfth departure — so nothing is binding and the
   * group named "the floor stopped binding" at the end of tests/atlas.mjs holds
   * the figures. But the node count is now the number a careless reading would
   * trip on, so: a fifteenth departure takes this area to FIVE nodes and a
   * sixteenth would take it below, and at that point what
   * `atlas-foundations.ts` says to do is MERGE the remnant into a neighbouring
   * area rather than lower the threshold. Whoever promotes the fifteenth node
   * out of here should say in their own comment whether the territory reading
   * is still the right one, because by then the two readings disagree about
   * whether this area exists.
   *
   * IT WAS AN `armature.ts` ANCHOR, AND KRULL'S SLOT HAS NOW TURNED OVER EIGHT
   * TIMES. The refill is in armature.ts and is not predicted here, for the
   * reason the twelfth's note gives against itself.
   *
   * ── AND A FIFTEENTH, WHICH PUTS THE NODE COUNT ON THE LITERAL ────────────
   *
   * `spectral-theorem` LEFT THIS AREA WHEN IT WAS AUTHORED, AND HAD TO, for
   * the collision reason every entry above gives.
   *
   * THE QUESTION THE FOURTEENTH'S NOTE ASKED THIS PROMOTION TO ANSWER is
   * whether the territory reading is still the right one, so: YES, and the
   * reason is the one `MapArea.departed` was added for rather than a
   * convenience. The floor exists to stop the map becoming a scatter of
   * one-node areas, and what it is really asking is whether an area is a place
   * worth drawing. Twenty concepts' worth of this area's subject matter is
   * mapped and reachable; fifteen of them have syllabi and five do not. That is
   * a well-covered region of mathematics, not a stub, and a check reading only
   * `nodes.length` would call it one — which is precisely the reading
   * `departed` was introduced to replace. So the territory reading is right and
   * is not being stretched here.
   *
   * WHAT IS *NOT* ANSWERED HERE, AND IS NOT AN AGENT'S TO ANSWER. The node
   * count is five and the literal is five, so a sixteenth departure takes it
   * below, and `atlas-foundations.ts` says the answer then is to MERGE this
   * remnant into a neighbouring area. That is a change to the map a learner is
   * shown — which areas exist, what each is called, where a route runs — and it
   * is a human's call. This promotion raises it and stops: the threshold is not
   * lowered, the assertion is not deleted, and no areas are merged. The five
   * that remain are `jordan-normal-form`, `quadratic-forms`,
   * `singular-value-decomposition`, `matrix-exponential` and
   * `numerical-linear-algebra`, and the obvious neighbour is
   * `vectors-and-independence`'s territory, which took six of the fifteen.
   *
   * IT STRANDED ONE EDGE, so two consecutive promotions out of here have now
   * cost a `links` entry after six that cost nothing. `diagonalisation` is a
   * concept of the subject this one joined and is an ordinary `EDGES` entry
   * there; `inner-product-spaces` is a concept of `vectors-and-independence`
   * and is at the foot of `links` below. BOTH ENDS OF THAT ENTRY ARE EX-NODES
   * OF THIS AREA, which is new and is what fifteen departures to two subjects
   * produces: the entry is filed here because this area owned the DEPARTING
   * node, and it would be filed here even though the area now owns neither end.
   *
   * AND ONE EDGE IS OWED THAT NOTHING CAN EXPRESS, which is the cost none of
   * the fourteen above paid. The concept exercises `inner-product-spaces` and
   * `links` cannot carry an `encompasses`. See the entry's own comment; the
   * absence is asserted in tests/atlas.mjs so a later run that adds the kind to
   * `links` can find what it unblocks.
   *
   * NOTHING WAS HANDED BACK and the node declared NO `confusedWith` and NO
   * `exercises`, all three checked before deleting rather than inferred from a
   * green suite. The hand-back check matters as much here as it did at the
   * fourteenth: the receiving subject holds eight concepts now, so an entry
   * pointing at any of them from this node would have become a duplicate of an
   * ordinary `EDGES` entry, and `composeAtlas` emits the same edge twice
   * without noticing.
   *
   * THE AREA VIEW'S ROOT SET GREW AGAIN, 3 → 4, and by ONE mechanism this time
   * rather than the fourteenth's two. {`spectral-theorem`,
   * `jordan-normal-form`, `matrix-exponential`} became {`jordan-normal-form`,
   * `matrix-exponential`, `quadratic-forms`, `singular-value-decomposition`}:
   * both arrivals substituted in the ordinary way, each having named the
   * departing node as its only in-area prerequisite. So this is the SIXTH
   * distinct shape — a growth by substitution alone — and the second
   * consecutive growth, which no other area has had once. The members are
   * asserted by MEMBERSHIP in the fifty-seventh's group in tests/atlas.mjs.
   *
   * IT WAS AN `armature.ts` ANCHOR, AND KRULL'S SLOT HAS TURNED OVER NINE
   * TIMES — nine for nine. The refill is in armature.ts.
   */
  links: [
    /*
     * `three-dimensional-coordinates → vectors-and-spans` WAS THE FIRST ENTRY
     * HERE AND HAS BEEN DELETED, which is a shape of edit this file had not
     * made before and the one worth reading first.
     *
     * The entry existed because this area owned NEITHER end. `vectors-and-spans`
     * had been authored into ontology-vectors.ts and `three-dimensional-
     * coordinates` was a node of `euclidean-geometry`, so no ontology could
     * declare it and `links` was its only home. The thirteenth promotion wrote
     * that node into `vectors-and-independence` — the same subject as the far
     * end — so both ends are now concepts of ONE ontology, the edge is declared
     * there as an ordinary prerequisite with the `because` above carried over
     * verbatim as its `rationale`, and this entry had to go.
     *
     * IT WOULD NOT HAVE FAILED ANYTHING IF IT HAD STAYED, and that is the whole
     * reason this comment is long. `links` never cared whether an end was a
     * node or a concept — the note that used to sit here said exactly that, as
     * a reassurance — so the entry would have gone on resolving perfectly well
     * and `composeAtlas` would have produced the same edge twice, once from
     * here and once from the ontology. Two identical edges in the composed
     * graph is not a redundancy the loader notices and no suite checks for it.
     * So a promotion can hand an edge BACK to an ontology, and the only way to
     * find out is to read the file the far end lives in; the suites going green
     * is not evidence either way.
     *
     * The direction is the other thing to keep. It reads at a glance as though
     * span came first, and it is the reverse: the three dimensions GATE span,
     * which is why that concept landed in the middle of the receiving subject's
     * chain rather than on the end of it.
     */
    {
      from: 'vectors-and-spans',
      to: 'matrices-and-maps',
      because:
        'A matrix acts on vectors and its columns ARE vectors, so adding and scaling them has ' +
        'to mean something before a matrix can.',
    },
    {
      from: 'function-concept',
      to: 'matrices-and-maps',
      because:
        'A matrix is a function before it is a grid — the content of "linear map" is that it is ' +
        'a rule with exactly one output, which is the function concept itself.',
    },
    {
      from: 'function-composition',
      to: 'matrix-multiplication',
      because:
        'Matrix multiplication IS composition: AB means do B then A, and the row-by-column rule ' +
        'is derived from that rather than stated alongside it. A learner who has not composed ' +
        'two functions has no reason the rule is not arbitrary.',
    },
    {
      /*
       * The edge the fourteenth promotion stranded, restated.
       *
       * Direction is the thing to keep: the matrix reading GATES row
       * reduction, not the other way round. It reads backwards at a glance
       * because row reduction is the older topic in most tellings, and the map
       * takes the other view — the node's own `needs` named
       * `matrices-and-maps` and this entry carries that claim unchanged.
       *
       * It is also the half of the promotion that had to be written down
       * rather than noticed: the other stranded edge went to the receiving
       * ontology, where it is adjacent to the concept and impossible to miss,
       * and this one lives in the area the concept left, three files away from
       * anything that mentions it.
       */
      from: 'matrices-and-maps',
      to: 'gaussian-elimination',
      because:
        'Reducing a system is reducing a matrix of its coefficients, so "this grid is a map and ' +
        'its columns are where the basis goes" has to mean something before the rows of one are ' +
        'worth combining. Without it, row reduction rests on the equations alone and the ' +
        'reduced form is bookkeeping rather than a statement about a map.',
    },
    {
      from: 'gaussian-elimination',
      to: 'determinant',
      because:
        'Row reduction is how a determinant is computed at any size past 3×3, and the effect of ' +
        'each row operation on it is the standard derivation.',
    },
    {
      /**
       * The edge the map was missing, found by writing a journey across it.
       *
       * Authoring "When can a linear map be undone?" assumed the standard
       * telling — vectors, span, independence, then matrices — and the derived
       * route disagreed: there was no prerequisite path from
       * `linear-independence` to `matrix-inverse` at all. The two authored
       * subjects each had their own chain and nothing joined independence to
       * invertibility, which is the single most important equivalence in the
       * subject.
       *
       * Declared here and not in ontology-matrices.ts for the usual reason:
       * both endpoints are authored concepts in OTHER subjects, so an edge on
       * the subject's own `EDGES` would name a concept that ontology does not
       * contain and `ontologyProblems` would reject it when viewed alone.
       * `links` is the field for exactly this.
       *
       * It gates, which is the point and the cost: invertibility now waits on
       * independence, so a learner cannot reach it from the determinant alone.
       * That is the correct order — "det = 0" is a computation, and what it
       * MEANS is that the columns were dependent and a direction was lost.
       */
      from: 'linear-independence',
      to: 'matrix-inverse',
      because:
        'Invertible means no information was lost, and that is exactly the columns being ' +
        'independent — a zero determinant is the computation, dependence is what it says. ' +
        'Without independence first, "det = 0 so there is no inverse" is a rule to remember ' +
        'rather than a thing that follows.',
    },
    {
      /*
       * The edge the ninth departure stranded, restated — and the entry that
       * ends three promotions of owing nothing.
       *
       * It lives here rather than in either ontology because both of its ends
       * are authored concepts in OTHER subjects: `gaussian-elimination` is in
       * `expressions-and-equations` and `rank-nullity` is in
       * `vectors-and-independence`, so an edge on either subject's own `EDGES`
       * would name a concept that ontology does not contain and
       * `ontologyProblems` would reject it when the subject is viewed alone.
       *
       * It is also the half of that promotion that had to be written down
       * rather than noticed: the other stranded edge went to the receiving
       * ontology, where it sits beside the concept and cannot be missed, and
       * this one lives in the area the concept left, three files away from
       * anything that mentions it. The fourteenth promotion's entry above says
       * the same thing about the same hazard, which is why both are spelled out
       * instead of one referring to the other.
       */
      from: 'gaussian-elimination',
      to: 'rank-nullity',
      because:
        'The rank is the number of pivots and the nullity the number of free columns, so both ' +
        'counts are produced BY the elimination — "two of the three unknowns are pinned and one ' +
        'is free" is the whole content of the theorem and is a sentence about a reduced system. ' +
        'Without row reduction first, a rank is a number somebody asserts about a grid rather ' +
        'than a count a learner has watched being made.',
    },
    {
      /*
       * THE FIRST OF THE TWO EDGES THE TWELFTH DEPARTURE STRANDED.
       *
       * Both ends are authored concepts in subjects other than the one the
       * departing node joined: `basis-and-dimension` is in
       * `vectors-and-independence` and `eigenvalues` is in
       * `matrices-and-determinants`. So neither ontology may declare it — an
       * authored ontology may only name concepts it contains — and `links` is
       * the only home, filed with the area that owned the node rather than with
       * either subject.
       *
       * THE DIRECTION IS THE THING TO KEEP and it reads oddly at first, because
       * the eigenvalue is computed from a grid with no basis mentioned
       * anywhere. The node's own `needs` named this and the claim is about what
       * an eigenvector IS: a direction, which is to say a one-dimensional
       * subspace with a representative chosen for convenience, and the whole
       * reason "an eigenvector" is not a single vector. A learner who has not
       * met span and dimension can compute λ and then has no account of what
       * the thing belonging to it is.
       */
      from: 'basis-and-dimension',
      to: 'eigenvalues',
      because:
        'An eigenvector is a DIRECTION rather than a vector — every non-zero multiple of it ' +
        'does the same job — so the answer to "find the eigenvector" is a one-dimensional ' +
        'subspace with a representative picked for convenience. Without span and dimension ' +
        'first, that is an arbitrary-looking convention instead of the only honest reading, and ' +
        'two learners comparing different-looking correct answers have no way to agree.',
    },
    {
      /*
       * THE SECOND, AND IT IS THE ENTRY THIS AREA WOULD MOST EASILY HAVE LOST.
       *
       * `polynomial-roots` is a concept of `rational-expressions`, so again
       * neither the receiving ontology nor the far end's may declare the edge.
       *
       * It is also the edge the host subject's standing refusal of this node was
       * ABOUT. ontology-matrices.ts declined `eigenvalues` on the ground that
       * solving the characteristic polynomial is `factoring-quadratics` wearing
       * a hat; the overturn argues that one step of eleven is that solve, and
       * the correct consequence of the honest half is not to refuse the concept
       * but to make the prerequisite explicit — which is this entry. Drop it and
       * the concept rests on a determinant and a dimension count with nothing
       * saying a learner must be able to solve a quadratic, while every suite
       * stays green.
       */
      from: 'polynomial-roots',
      to: 'eigenvalues',
      because:
        'The eigenvalues of a 2×2 are the roots of λ² − (a + d)λ + (ad − bc), so the last step ' +
        'of finding them is solving a quadratic and nothing in this concept replaces that skill. ' +
        'Making it explicit is also the honest half of the refusal this node carried for months: ' +
        'the factoring really does belong to another concept, which is a reason to name the ' +
        'prerequisite rather than a reason to leave the eigenvalue unwritten.',
    },
    {
      /*
       * THE ONE EDGE THE THIRTEENTH DEPARTURE STRANDED, AND IT ENDS SIX
       * PROMOTIONS OF THIS AREA OWING NOTHING.
       *
       * `diagonalisation`'s other `need` was `eigenvalues`, a concept of the
       * subject it joined, so that edge is an ordinary `EDGES` entry in
       * ontology-matrices.ts. This one cannot be: `rank-nullity` is a concept
       * of `vectors-and-independence` and the node went to
       * `matrices-and-determinants`, so both ends are authored concepts in
       * subjects OTHER than each other's, neither ontology may name a concept
       * it does not contain, and `links` on the area that owned the node is the
       * only home. The three entries above say the same thing about the same
       * hazard and all four are spelled out rather than cross-referring,
       * because this is the half of a promotion that lives three files away
       * from anything that mentions the concept.
       *
       * THE DIRECTION READS ODDLY AND IS THE THING TO KEEP. The dimension count
       * GATES the change of basis, which looks backwards because a
       * diagonalisation is usually told as a construction and a rank as an
       * afterthought. The node's own `needs` named it and the claim is about
       * the concept's third point: whether a basis of invariant directions
       * exists at all is the NULLITY of A − λI, and a nullity is a dimension.
       * Without that count first, "B has only one direction" is an observation
       * about two rows rather than a measurement with a name.
       */
      from: 'rank-nullity',
      to: 'diagonalisation',
      because:
        'Whether a matrix has a basis of invariant directions is a COUNT of them, and that ' +
        'count is the nullity of A − λI — so the concept\'s third point is the rank–nullity ' +
        'theorem applied to a specific matrix rather than a new piece of machinery. ' +
        '[[4, 1], [0, 4]] and [[4, 0], [0, 4]] agree on every eigenvalue and differ by one in ' +
        'that nullity, which is the whole difference between having a diagonalisation and not. ' +
        'Without the dimension count first, a learner has two rows to stare at and no name for ' +
        'what they are measuring.',
    },
    {
      /*
       * THE ONE EDGE THE FIFTEENTH DEPARTURE STRANDED, AND THE SECOND
       * CONSECUTIVE PROMOTION OUT OF HERE TO OWE ONE.
       *
       * `spectral-theorem`'s other `need` was `diagonalisation`, a concept of
       * the subject it joined, so that edge is an ordinary `EDGES` entry in
       * ontology-matrices.ts. This one cannot be: `inner-product-spaces` is a
       * concept of `vectors-and-independence` and the node went to
       * `matrices-and-determinants`, so both ends are authored concepts in
       * subjects other than each other's, neither ontology may name a concept
       * it does not contain, and `links` on the area that owned the node is the
       * only home. The entry above says the same thing about the same hazard
       * and both are spelled out rather than cross-referring, because this is
       * the half of a promotion that lives three files away from anything that
       * mentions the concept.
       *
       * AND THIS AREA IS THE RIGHT HOME EVEN THOUGH IT NOW OWNS NEITHER END,
       * which reads wrong and is the rule: the entry belongs to the area that
       * owned the DEPARTING node, not to the area holding the other endpoint.
       * `inner-product-spaces` departed this same area at the twenty-third
       * promotion, so both ends of this edge are ex-nodes of here, which is
       * what fifteen departures to two subjects produces.
       *
       * ONE EDGE IS STILL MISSING AND NO FILE CAN HOLD IT. The concept
       * exercises `inner-product-spaces` — every dot product in it is that
       * concept's content — so an `encompasses` edge is owed as well as this
       * prerequisite. `MapArea.links` hard-codes `kind: 'prerequisite'`, so
       * this entry can carry the gate and not the credit, and the receiving
       * ontology may not name the far end at all. The consequence is concrete
       * and worth stating in the place somebody would look: a learner who works
       * through the spectral theorem has demonstrated the dot product and it
       * will still come due as though untouched.
       */
      from: 'inner-product-spaces',
      to: 'spectral-theorem',
      because:
        'The theorem\'s content is that the two invariant directions are PERPENDICULAR, and ' +
        'the test for that is the one product of two vectors returning a number — so without ' +
        'the inner product first there is no way to state what is being claimed, let alone ' +
        'check it. It is load-bearing twice more after that: a coordinate in perpendicular axes ' +
        'is (v · u)/(u · u), which is two dot products and a division where the diagonalisation ' +
        'needed a 2×2 solve, and scaling an axis to length 1 — the step that makes the basis ' +
        'ORTHONORMAL rather than merely orthogonal — is that concept\'s normalisation.',
    },
  ],
}

const DISCRETE_MATHEMATICS: MapArea = {
  id: 'discrete-mathematics',
  name: 'Discrete mathematics',
  covers:
    'Counting, graphs and recurrences — the mathematics of finite and countable structures. ' +
    'The three bottom layers of the logic have problems written for them and live outside this ' +
    'area, and so now does the first layer the arguments are used ON. A letter standing for a ' +
    'whole statement, the connectives as finite tables, and which rearrangements of an ' +
    'implication are the same claim are the statements-and-connectives syllabus; a statement ' +
    'with a hole in it, the two words that close the hole, and why the order of two different ' +
    'ones changes the claim are the predicates-and-quantifiers syllabus; choosing which end of ' +
    'an implication to start from, assuming a claim false to reach something impossible, and ' +
    'splitting into cases that leave nothing out are the methods-of-proof syllabus; and ' +
    'membership, the operations as conditions on it, the sizes they force and the double ' +
    'inclusion an identity about them is proved by are the sets-and-membership syllabus; and ' +
    'the two rules a count is built from, the ordered and unordered selection counts that ' +
    'differ by a division, and the repair three overlapping conditions need are the ' +
    'counting-and-arrangements syllabus; and a set of ordered pairs, the three properties read ' +
    'as counts of what is missing, the partition an equivalence relation cuts, the pairs a ' +
    'partial order leaves incomparable, and — since a graph is a symmetric relation with its ' +
    'loops thrown away — the vertices and edges, the degree sum that is twice the edges, the ' +
    'count of vertices a search cannot reach, and now the tight case of that edge bound as ' +
    'well: what connectedness with no cycle forces on the count, the single path it leaves ' +
    'between any two vertices, and the one subtraction that reports a graph\'s surplus over a ' +
    'tree whether it is connected or not — and now the colouring and the drawing as well: the ' +
    'two bounds that bracket a chromatic number without meeting, the formula tying a plane ' +
    'drawing\'s faces to its vertices and edges, and the edge bound that can refute a drawing ' +
    'and never confirm one — all of which are the relations-and-orders ' +
    'syllabus. And the first layer ABOVE those six has gone as well, to a subject none of them ' +
    'founded: a function read as a set of pairs rather than as a rule, the two conditions that ' +
    '"exactly one output per input" runs together, a codomain declared rather than recovered ' +
    'from the pairs so that ONTO has something to be a claim about, and what an inverse costs ' +
    'once both conditions are named, are the functions-and-inverses syllabus — and so, now, is ' +
    'the layer above that one, the comparison of INFINITE sets by bijection: a part of a set ' +
    'coming out the same size as the whole, the positive rationals in one list because each ' +
    'total of numerator and denominator admits finitely many of them, and the reals in no list ' +
    'at all by the diagonal construction. Two consecutive departures went to that subject, so ' +
    'the layer this area used to hold above the relations is two concepts of somebody else\'s ' +
    'syllabus. ' +
    'This area points at all seven rather than restating any, and keeps the layers ' +
    'above them: the counting ' +
    'identities proved by counting one set two ways and inclusion–exclusion over n sets — the ' +
    'two-set correction having gone with the sets that force it and the three-set one with the ' +
    'counting that derives it — the sequences defined by their own predecessors, the ' +
    'traversals and shortest paths above the trees, and the formal systems, where derivation ' +
    'inside a stated calculus is a ' +
    'different subject from the arguments a person writes for another person and is the one ' +
    'still mapped only. What the departing comparison did NOT take with it is the aleph ' +
    'arithmetic, the ordinals and the cardinal of a power set, none of which is a node here ' +
    'either — so Cantor\'s theorem and the continuum hypothesis are on no layer of this map ' +
    'at present, which is a gap in the MAP rather than in anybody\'s syllabus.',
  /**
   * ELEVEN NODES HAVE LEFT THIS AREA. THE FIRST FOUR WENT ON FOUR CONSECUTIVE
   * PROMOTIONS, UP ONE CHAIN, EACH THE ROOT AT THE TIME. THE FIFTH IS NONE OF
   * THOSE THINGS, THE SIXTH WAS REFUSED IN WRITING BY THE FIFTH, THE SEVENTH IS
   * THE FIRST THAT DID NOT FOUND A SUBJECT, THE EIGHTH AND NINTH WENT TO THE
   * SAME SUBJECT AS THE SEVENTH, THE TENTH IS THE FIRST TO LEAVE FOR A
   * SUBJECT THIS AREA DID NOT FOUND, AND THE ELEVENTH FOLLOWED IT THERE.
   *
   * ── THE ELEVENTH DEPARTURE, AND THE FIRST TAKEN BY OVERTURNING A JUDGEMENT
   *    ABOUT RULABILITY ──────────────────────────────────────────────────────
   *
   * `cardinality` went to `functions-and-inverses` at the seventy-third
   * promotion, directly after `functions-formally` went to the same subject at
   * the sixty-ninth. Two consecutive departures from here into one subject
   * founded elsewhere, and they were the two bottom layers of the same stack —
   * a function as a set of pairs, then the comparison of infinite sets by
   * bijection that the first makes statable. So the fact the tenth's note
   * recorded as a one-off ("this one left for a subject founded out of
   * atlas-analysis.ts") is now the pattern for this neighbourhood of the map:
   * the layer above a relation is a function, the layer above that is the size
   * of a set, and the subject that teaches functions is somewhere else.
   *
   * IT WAS ON NO REFUSAL LIST, WHICH IS WHAT MADE THE SELECTION UNUSUAL. Every
   * departure from here since the sixty-seventh had to deal with a sentence some
   * subject had written against the node. This one had the opposite: three
   * subjects name it in their own `covers` as the place where comparing infinite
   * sets is taken up, and `relations-and-orders` does it again inside a shipped
   * knowledge point — "the first claim in this concept that does not survive
   * leaving finite sets, which `cardinality` is where to take up". What stood
   * against it was one run's judgement that the material could not be RULED:
   * "a verdict with no numeric substitute, the same shape as
   * `combinatorial-identities`". The argument against that is in
   * ontology-functions.ts and turns on the tenth concept of the host subject,
   * which is about three verdicts too and answered them by asking for the number
   * each verdict turns on. The transferable half is the test it suggests: a
   * rulability refusal survives only where the number a task would ask for is
   * one the learner could produce WITHOUT the concept.
   *
   * THE ROOT SET SHRANK TO THREE, which is the second time in twelve departures
   * and the first time the shrink was not also the yield being zero by accident.
   * The departing node had exactly one in-area dependent,
   * `computability-and-complexity`, and that node names `graph-algorithms` and
   * `asymptotic-comparison` as well, both still unwritten — so nothing arrived
   * and {`cardinality`, `combinatorial-identities`, `graph-algorithms`,
   * `recurrence-relations`} becomes {`combinatorial-identities`,
   * `graph-algorithms`, `recurrence-relations`}. The SEQUENCE of sizes across
   * twelve promotions out of here is 1, 1, 1, 1, 2, 3, 4, 5, 5, 4, 4, 3 — grown,
   * held, shrunk, held and shrunk again, so a `length` check would have been
   * wrong in three directions and right by accident in a fourth. Computed from
   * the live graph, not read off the departing node: that inference has been got
   * wrong in draft three times in this area's history.
   *
   * THE YIELD IS ZERO AND THE FIELD WENT DOWN, sixteen to FIFTEEN, for the
   * second time it has fallen on a promotion out of here. The reason is specific
   * and is not the sixty-eighth's: that node had NO dependents, so nothing could
   * have arrived. This one has a dependent and it has three prerequisites, of
   * which this promotion wrote the first. So the honest statement is that the
   * promotion bought material and a THIRD of one node's reach — and the edge it
   * did buy is visible, because `gatingPrerequisitesOf` looks straight through a
   * node with no material and no longer looks through this one. Measured:
   * `allPrerequisitesOf('computability-and-complexity')` still contains
   * `functions-formally` and `gatingPrerequisitesOf` no longer does, the gate
   * having stopped one layer earlier. That is a tightening rather than a lost
   * edge, and it is the same shape the ninth departure's group asserts.
   *
   * SEVENTEEN NODES, TWELVE OF HEADROOM, AND STILL NO `departed` ARRAY, for the
   * same reading the sixth through tenth recorded: the floor counts
   * `nodes.length + (departed?.length ?? 0)`, absence reads as zero, and an area
   * twelve clear of the literal has no use for the field. This is still the area
   * with the most NODES on the map. Adding the array would be the first thing to
   * do if that stopped being true, because the floor is the one assertion in
   * tests/atlas.mjs that still reads a raw node count.
   *
   * NO ANCHOR SLOT EMPTIED AND NO JUSTIFICATION SPENT, checked both ways this
   * time. The departing node was not one of Burdervruke's three —
   * `generating-functions`, `graph-algorithms`, `formal-logic-and-incompleteness`
   * — so there was no refill to make. And it was named in no anchor's
   * justification either, which is the other way a departure has cost this
   * armature something: the seventy-first spent `primitive-roots`' refill
   * argument without vacating a slot, because that argument's whole content was
   * that its one unwritten prerequisite was the node being authored. armature.ts
   * does not mention this node at all, so nothing there needed editing and
   * nothing there was quietly invalidated.
   *
   * NO `confusedWith`, NO `exercises` AND NO `encompasses` ON THE DEPARTING
   * NODE, checked before the deletion rather than after, for the sixth departure
   * running. The `confusedWith` check is the one that matters, because
   * `expandEdges` turns one into an `interferes_with` and deleting the node
   * destroys that edge with every suite staying green — interference constrains
   * SELECTION rather than gating, so nothing goes red while the scheduler is
   * freed to introduce two confusable concepts together. The two confusions this
   * concept really carries are both INTERNAL and could not have been declared
   * here anyway: COUNTABLE against FINITE, and A LISTING against AN INCREASING
   * ORDER. Where they are taught is named in ontology-functions.ts.
   *
   * ── THE TENTH DEPARTURE, AND THE FIRST TO LEAVE THE NEIGHBOURHOOD ────────
   *
   * `functions-formally` went to `functions-and-inverses` at the sixty-ninth
   * promotion. Every one of the nine before it went to one of the six subjects
   * founded out of this area — three logic subjects, `sets-and-membership`,
   * `counting-and-arrangements`, `relations-and-orders` — so the pattern until
   * now was that a departure stayed in the family. This one left for a subject
   * founded out of atlas-analysis.ts four promotions before this area released
   * anything at all, and that is a fact about the MAP rather than about this
   * run: the layer above a relation is a function, and the subject that teaches
   * functions is somewhere else.
   *
   * ITS HOST DECLINED IT AND THE DECLINE STILL STANDS, which is the shape worth
   * keeping because it is the opposite of the ninth's. The ninth took a node off
   * `relations-and-orders`' "what is NOT here" list by arguing the exclusion was
   * SCOPE and therefore revisable. This node is on the same list and its
   * exclusion is NOT revisable: ontology-relations.ts gives it a reason of KIND —
   * "the uniqueness condition is a restriction ON a relation, so it belongs one
   * layer up and arrives with something to restrict" — and says in terms that it
   * survives any amount of authoring there. Nothing here overturns it.
   *
   * WHAT FOUR RUNS GOT WRONG WAS THE SCOPE OF THAT SENTENCE, AND THAT IS THE
   * TRANSFERABLE PART. The sixty-seventh recorded this node as "content-refused"
   * and the sixty-eighth repeated it, which is how a field of fifteen came to
   * look empty. But a refusal is a sentence a subject writes about its OWN
   * syllabus, so it binds where it was written and nowhere else. This one
   * forecloses one host out of nineteen; it does not say the material is
   * unwritable, and its own second clause — "it belongs one layer up" — is a
   * LOCATOR pointing somewhere. Read as a reservation it would leave the concept
   * homeless forever, since the only subject containing `relations` is the one
   * declining. So: when a node's only adverse mention is a host's decline, the
   * question that remains is which OTHER subject may take it, and that question
   * is answered by the cost rule and by whether that subject's own `covers` has
   * written the concept out. `functions-and-inverses` had not.
   *
   * THE ROOT SET HELD AT FOUR WHILE A MEMBER TURNED OVER, which is the second
   * time this area has done that and the reason the fifth departure's note says
   * to COMPUTE the set. The departing node had exactly ONE in-area dependent,
   * `cardinality`, and was its only in-area prerequisite — `real-number-line`
   * being a node of `number-and-arithmetic` — so one arrived as one left:
   * {`combinatorial-identities`, `functions-formally`, `graph-algorithms`,
   * `recurrence-relations`} becomes {`cardinality`, `combinatorial-identities`,
   * `graph-algorithms`, `recurrence-relations`}. The SEQUENCE of sizes across
   * eleven promotions out of here is 1, 1, 1, 1, 2, 3, 4, 5, 5, 4, 4 — grown,
   * held, shrunk and held again, so a `length` check would have been wrong in
   * three directions and right by accident in a fourth.
   *
   * THE YIELD IS TWO, WHICH IS THE BEST SINCE THE FIFTY-EIGHTH, AND THE RUN THAT
   * MADE IT PREDICTED ZERO. Both dependents became READY, so the field went
   * fifteen → SIXTEEN across a promotion that spent one of its members. The
   * prediction failed on a specific and repeatable error: it read the OTHER
   * prerequisite of each dependent off a stale description of the map instead of
   * running `isTeachable`. `cardinality` needs `real-number-line`, which the
   * brief this run was given lists as unwritten in a frozen area, and it is
   * authored; `binary-operations` in `abstract-algebra` needs
   * `isometries-and-symmetry`, and that is authored too. Fifty-odd promotions had
   * happened since that description was written. So: a dependent's second
   * prerequisite is a question for the live graph and never for a prose summary,
   * and the cost of getting it wrong is a run that reports its own yield as
   * nothing.
   *
   * ONE OF THE TWO IS IN ANOTHER AREA AND BECAME THAT AREA'S FIRST READY NODE.
   * `abstract-algebra` had nothing ready and now has `binary-operations`, which
   * is its single root — so this promotion opened a region of the map that no
   * promotion has entered rather than merely lengthening a queue in this one.
   * The other, `cardinality`, is this area's new root and is the member that
   * replaced the departing node in the root set. (SUPERSEDED BY THE ELEVENTH
   * DEPARTURE, which authored that root: the set is now the three named in the
   * block above. The sentence is kept because the claim it makes about the
   * sixty-ninth — one arrived as one left — is what that promotion did.)
   *
   * EIGHTEEN NODES, THIRTEEN OF HEADROOM, AND STILL NO `departed` ARRAY, for the
   * same reading the sixth through ninth recorded: the floor counts
   * `nodes.length + (departed?.length ?? 0)`, absence reads as zero, and an area
   * thirteen clear of the literal has no use for the field. This is still the
   * area furthest from five on the map, though `linear-algebra` now scores
   * higher on TERRITORY — see the note the sixty-eighth left about the two
   * quantities not being the same one. (Eighteen and thirteen are what the
   * sixty-ninth left; the eleventh departure took them to seventeen and twelve.
   * Both readings — no `departed` array, furthest from five on nodes — survive.)
   *
   * NO ANCHOR SLOT EMPTIED, AND THE SPENT DURABILITY IS STILL SPENT. The
   * departing node was not one of Burdervruke's three; `graph-algorithms` still
   * holds the graphs slot and is still ready with its justification used up, so
   * there was no refill to make and none was made. The choice the eighth handed
   * on is unchanged and still open.
   *
   * NO `confusedWith`, NO `exercises` AND NO `encompasses` ON THE DEPARTING
   * NODE, checked and not assumed, for the fifth departure running — and this
   * time the check had a reason to come out the other way, which is why it is
   * worth recording rather than noting. The concept defines three words that a
   * learner confuses constantly, so an `interferes_with` looked likely before it
   * was looked for. The confusions turn out to be INTERNAL — injective against
   * surjective, and the inverse function against the preimage — and
   * `interferes_with` relates two CONCEPTS, so there was nothing for the node to
   * have declared and nothing lost by deleting it. ontology-functions.ts records
   * where each is taught instead.
   *
   * ── THE NINTH DEPARTURE, AND THE FIRST TO SHRINK THE ROOT SET ────────────
   *
   * `graph-colouring-planarity` went to `relations-and-orders` at the
   * sixty-eighth promotion, two runs after `trees` and three after `graphs`.
   * THREE CONSECUTIVE DEPARTURES INTO ONE EXISTING SUBJECT, where the eighth's
   * note below called two of them new.
   *
   * IT WAS NOT UNDER A REFUSAL, AND FOUR CONSECUTIVE RUNS HAD RECORDED THAT IT
   * WAS. This is the part worth keeping, because the cost was four runs that
   * authored nothing. The refusal lists that actually bind are written in
   * ontology-quantifiers.ts and ontology-proof.ts and they name four nodes —
   * `graphs-of-functions`, `constructions`, `non-euclidean-geometry` and
   * `supremum-and-completeness`. This node was in NEITHER list. What it had
   * instead were two mentions that read like refusals and are not: armature.ts
   * records it LOSING an anchor-fit contest, which is a judgement about which
   * node should hold a region's slot and says nothing about authorability, and
   * ontology-proof.ts names it as a DEPENDENT of `proof-techniques`. A run that
   * greps for a node's id and reads the hits as a verdict will find both. The
   * lesson is that a refusal has to be read out of the list that holds the
   * refusals, not out of every file that mentions the id.
   *
   * ITS HOST HAD WRITTEN IT OUT BY NAME, AND THAT WAS THE REAL QUESTION. The
   * `covers` of `relations-and-orders` listed colouring and planarity under
   * "what is NOT here", and the rule the fifty-ninth stated is that a subject
   * may not be handed a concept its own prose has written out of itself. The
   * sixtieth had already shown that list is not uniform — it took `trees` from
   * the same list — and the test it used was the KIND of the exclusion: a decline
   * of kind forecloses, a deferral of restraint asks to be completed. This
   * exclusion was neither, and ontology-relations.ts argues the third case at
   * length. In short: there is no layering reason against colouring, a chromatic
   * number being a property of the very graphs that subject already counts pairs
   * and degrees of; and nothing above reserved the material or specified what it
   * owed, which is what made `trees` takeable. What the list recorded was SCOPE,
   * and scope is revisable on the merits where a reason of kind is not.
   *
   * THE ROOT SET SHRANK, FOR THE FIRST TIME IN NINE DEPARTURES, and this is why
   * the fifth departure's note says to COMPUTE it. The departing node had NO
   * in-area dependents — nothing here names it — so nothing arrived to replace
   * it and the set simply lost a member:
   * {`combinatorial-identities`, `functions-formally`, `graph-algorithms`,
   * `graph-colouring-planarity`, `recurrence-relations`} becomes
   * {`combinatorial-identities`, `functions-formally`, `graph-algorithms`,
   * `recurrence-relations`}. The SEQUENCE of sizes across ten promotions out of
   * here is 1, 1, 1, 1, 2, 3, 4, 5, 5, 4 — so the set has now grown, held and
   * shrunk, and a `length` check would have been wrong in all three directions
   * at different times. The live set is asserted by named membership in the
   * sixty-eighth's group in tests/atlas.mjs.
   *
   * THE READY FIELD WENT DOWN BY ONE AND THAT IS THE WHOLE YIELD, which is
   * unusual enough to state plainly: sixteen to fifteen. The eighth departure
   * freed `graph-algorithms` and the seventh freed two, where this one frees
   * nothing, because a node with no dependents cannot. It was taken anyway — the
   * alternative was a fifth consecutive run authoring nothing — and the honest
   * record is that this promotion bought material rather than reach.
   *
   * NINETEEN NODES, FOURTEEN OF HEADROOM, AND STILL NO `departed` ARRAY, for the
   * same reading the sixth, seventh and eighth recorded: the floor counts
   * `nodes.length + (departed?.length ?? 0)`, absence reads as zero, and an area
   * fourteen clear of the literal has no use for the field. This is still the
   * area furthest from five on the map.
   *
   * NO ANCHOR SLOT EMPTIED, AND THE SPENT DURABILITY IS STILL SPENT. The
   * departing node was not one of Burdervruke's three — the graphs slot holds
   * `graph-algorithms`, which the seventh chose and the eighth's note says is now
   * READY with its justification used up — so there was no refill to make and
   * none was made. The eighth declined to re-pick on the run that spent the
   * durability; this run declines on the narrower ground that re-picking is not
   * its business at all, the slot having turned over twice in two promotions and
   * armature.ts's own tenth-turnover note saying that is the point to re-read the
   * region rather than patch the list. What HAS changed is the field of
   * candidates: `graph-algorithms` and nothing else now serves the graphs clause,
   * where the eighth left three and said two were ready. So the choice the eighth
   * handed on is narrower and still open.
   *
   * NO `confusedWith`, NO `exercises` AND NO `encompasses` ON THE DEPARTING NODE,
   * checked and not assumed, for the fourth departure running. That is the loss
   * nothing goes red for: `expandEdges` in atlas.ts turns a node's `confusedWith`
   * into an `interferes_with` edge, so deleting a node DELETES the edge, and
   * because interference constrains SELECTION rather than gating every suite
   * stays green while the scheduler is freed to introduce the two most
   * confusable concepts in a subject together. There was nothing to carry, and
   * ontology-relations.ts records why no `encompasses` was declared in its place
   * even though the first point re-uses that subject's own pair count and degrees.
   *
   * ── THE EIGHTH DEPARTURE, AND WHAT IT PUTS BACK ──────────────────────────
   *
   * `trees` went to `relations-and-orders` at the sixtieth promotion, one run
   * after `graphs` went to the same place. TWO CONSECUTIVE DEPARTURES INTO ONE
   * EXISTING SUBJECT is new — not only here but anywhere on the map — and it is
   * what the seventh's own note predicted would be cheap and then was not
   * quite.
   *
   * IT RESTORED THE RULE THE SEVENTH SUSPENDED, so read the two together or the
   * seventh's paragraphs below read as the general case. `trees` declared
   * `needs: ['graphs', 'mathematical-induction']`. The first went with it —
   * `graphs` was by then a concept of the destination subject, so the edge is an
   * ordinary `EDGES` entry in ontology-relations.ts — and the second could not,
   * `mathematical-induction` being a concept of `functions-and-inverses` and an
   * authored ontology being permitted to name only concepts it contains. So this
   * area's `links` list went from SEVEN to EIGHT, and the durable statement is
   * the one the fifth departure arrived at: a promotion costs one `links` entry
   * per `need` that points outside the host subject, and the seventh cost none
   * because its single `need` pointed inside. Nothing about the seventh was
   * wrong; it was a node with one prerequisite and the eighth had two.
   *
   * THE ROOT SET HELD AT FIVE WHILE ONE MEMBER WAS REPLACED, which is the first
   * time this area's set has changed membership without changing size, and it is
   * the mechanism the fifth departure's note says to COMPUTE rather than read
   * off the departing node. `trees` was a root with exactly ONE in-area
   * dependent, `graph-algorithms`, and was the last unwritten prerequisite of
   * it — so one arrived as one left and the size is unchanged:
   * {`combinatorial-identities`, `functions-formally`,
   * `graph-colouring-planarity`, `recurrence-relations`, `trees`} becomes
   * {`combinatorial-identities`, `functions-formally`, `graph-algorithms`,
   * `graph-colouring-planarity`, `recurrence-relations`}. The SEQUENCE of sizes
   * across nine promotions out of here is 1, 1, 1, 1, 2, 3, 4, 5, 5.
   *
   * THAT IS EXACTLY WHY A `length` CHECK IS THE WRONG ASSERTION, and this
   * departure is the first one here to demonstrate it rather than warn about it.
   * The set is the same size as the fifty-ninth left it and one of its five
   * names is different, so a check of the count passes while the claim it
   * appears to make is stale. tests/atlas.mjs asserts the live set by named
   * membership in the sixtieth's group, which is the only place it is named.
   *
   * TWENTY NODES, FIFTEEN OF HEADROOM, AND STILL NO `departed` ARRAY, for the
   * same reading the sixth and seventh recorded: the floor counts
   * `nodes.length + (departed?.length ?? 0)`, absence reads as zero, and an area
   * fifteen clear of the literal has no use for the field. The array earns its
   * place when an area approaches five, which this one is further from than any
   * other on the map.
   *
   * THE ARMATURE COST IS A COST THE SEVENTH PAID FOR IN ADVANCE AND THIS ONE
   * SPENT. `trees` was not an anchor, so there is no slot to refill and no
   * `authored` entry to add — the subject was claimed two promotions ago. What
   * changed is the ANCHOR ALREADY THERE: the seventh chose `graph-algorithms` to
   * refill Burdervruke's vacated graphs slot specifically because it needs
   * `trees`, then unwritten, and so could not be promoted out from under the
   * region at the next promotion. This was the next promotion. `graph-algorithms`
   * is now READY, and the durability that justified it is spent.
   *
   * IT WAS NOT RE-CHOSEN HERE, DELIBERATELY. An anchor being ready is not an
   * anchor being gone, and the grounds the seventh chose on have not been shown
   * wrong — only overtaken. Re-picking on the same run that spent the durability
   * would discard a one-promotion-old judgement in favour of this run's, on a
   * slot that has now turned over twice in two promotions, and armature.ts's
   * own tenth-turnover note says that is the point to stop patching the anchor
   * list and re-read the region. So the cost is recorded and the choice is left
   * to whoever promotes out of here next, who will have to make it: at that
   * point `graph-colouring-planarity`, `trees`-dependent `graph-algorithms` and
   * nothing else serve the graphs clause, and two of the three are ready.
   *
   * NO `confusedWith`, NO `exercises` AND NO `encompasses` ON THE DEPARTING
   * NODE, checked and not assumed, for the third departure running. That is the
   * loss nothing goes red for: `expandEdges` in atlas.ts turns a node's
   * `confusedWith` into an `interferes_with` edge, so deleting a node DELETES
   * the edge, and because interference constrains SELECTION rather than gating
   * every suite stays green while the scheduler is freed to introduce the two
   * most confusable concepts in a subject together. There was nothing to carry,
   * and ontology-relations.ts records why no `encompasses` was declared in its
   * place even though the fourth point recomputes the second concept's
   * components.
   *
   * ── THE SEVENTH DEPARTURE, AND WHAT IT ENDS ──────────────────────────────
   *
   * `graphs` went to `relations-and-orders` at the fifty-ninth promotion, and
   * every sentence below about what a departure from here COSTS has an exception
   * now. The six before it each founded a new subject, so "promote the root,
   * write a new file, claim it in armature.ts" had become the shape of leaving
   * this area. This one joined a subject that already existed — the one the
   * sixth departure founded, one promotion earlier.
   *
   * IT STRANDED NOTHING, WHICH NO DEPARTURE FROM HERE HAD DONE. The node's
   * single `needs` was `relations`, by then a concept of the destination
   * subject, so the edge is an ordinary `EDGES` entry in ontology-relations.ts
   * and this area's `links` list stayed at SEVEN. Every previous departure sent
   * at least one edge somewhere — the sixth sent `sets` to `links` and the fifth
   * sent two — and the reason this one sent none is worth separating from luck:
   * it is what the previous promotion bought. A node whose only prerequisite was
   * authored one run earlier, into a subject that would take the node too, is
   * the cheapest filing this build has had, and it existed for exactly one run
   * before somebody took it.
   *
   * THE ROOT SET GREW A THIRD TIME, TO FIVE, by the mechanism the fifth and
   * sixth departures established rather than a new one. `graphs` was a root, it
   * had TWO dependents inside this area — `trees` and
   * `graph-colouring-planarity` — and it was the last in-area prerequisite of
   * both, each one's other `needs` being an authored concept elsewhere
   * (`mathematical-induction` and `proof-techniques`). So two arrived as one
   * left: {`combinatorial-identities`, `functions-formally`, `graphs`,
   * `recurrence-relations`} becomes {`combinatorial-identities`,
   * `functions-formally`, `graph-colouring-planarity`, `recurrence-relations`,
   * `trees`}, and the sequence of sizes across eight promotions is
   * 1, 1, 1, 1, 2, 3, 4, 5. Both arrivals are also READY, so the yield is two
   * and the field went from fifteen to sixteen. The direction is still not
   * readable off the departing node — see the sixth departure's note about the
   * draft that got it backwards — and the live set is asserted by named
   * membership in the fifty-ninth's group in tests/atlas.mjs.
   *
   * THE ARMATURE COST IS THE EXACT INVERSE OF THE SIXTH'S, which is the thing a
   * reader comparing the two will want and would otherwise have to derive.
   * `relations` was not an anchor and founded a subject, so the sixth paid an
   * `authored` entry and no refill. `graphs` WAS one of Burdervruke's three and
   * founded nothing, so the seventh pays a refill and no `authored` entry — the
   * region's list stays at six. The refill is `graph-algorithms`, argued in
   * armature.ts on the clause it has to serve and on the one property the
   * thirty-seventh promotion's note says to check: it needs `trees`, which is
   * unwritten, so it cannot be a candidate until another promotion lands here.
   * The two nodes that fit the clause better are precisely the two this
   * promotion made ready, which is the trap that note describes.
   *
   * TWENTY-ONE NODES, SIXTEEN OF HEADROOM, AND STILL NO `departed` ARRAY. The
   * floor reads absence as zero and sixteen clear of it needs no field, which is
   * the same reading the sixth departure recorded at twenty-two. And the node
   * declared no `confusedWith`, no `exercises` and no `encompasses`, so nothing
   * else was stranded and no `interferes_with` edge was destroyed by the
   * deletion — the loss nothing goes red for, and so worth recording as an
   * absence rather than left unmentioned, for the second departure running.
   *
   * `propositional-logic` went first, to ontology-logic.ts as the single member
   * of a twelfth subject; `quantifiers` followed it, to ontology-quantifiers.ts
   * as the single member of a thirteenth; `proof-techniques` followed that, to
   * ontology-proof.ts as the single member of a fourteenth; `sets` followed
   * that, to ontology-sets.ts as the single member of a fifteenth. Then
   * `counting-principles` went to ontology-counting.ts as the single member of a
   * SIXTEENTH, five promotions later rather than one — the forty-fourth, where
   * the four before it were the thirty-fifth through thirty-eighth. Then
   * `relations` went to ontology-relations.ts as the single member of an
   * EIGHTEENTH, at the fifty-eighth. All six are real concepts now.
   * `atlasProblems` rejects a map node whose id collides with an authored
   * concept — the composed list would hold two entries for the id, and the
   * shadowing copy has no knowledge points, so a fully authored concept would
   * read as unteachable. So promoting is a MOVE out of this array and not a
   * fill-in, and each node had to go.
   *
   * ── THE SIXTH DEPARTURE, AND WHY A READER MUST NOT TAKE THE PARAGRAPHS
   *    BELOW ON `relations` AT FACE VALUE ─────────────────────────────────
   *
   * Three places further down this block say `relations` is refused on
   * rulability and that the refusal "still binds". THAT IS NO LONGER TRUE, and
   * the sentences have been left standing with this correction above them
   * rather than quietly rewritten, because what they record is why the
   * forty-fourth promotion chose the other node and that account is still
   * accurate about the forty-fourth. A refusal that was acted on is part of the
   * history of the choice it decided; deleting it would make the forty-fourth's
   * reasoning look arbitrary.
   *
   * THE REFUSAL SAID: "a relation is a SET OF PAIRS whose three defining
   * properties — reflexive, symmetric, transitive — are judgements no task kind
   * in this build can grade." The fifty-eighth promotion overturned it, and the
   * argument is in ontology-relations.ts at length. Two things of it belong
   * here, because they are about the MAP rather than about the material:
   *
   *  - THE REFUSAL NAMED A SHAPE, AND THIS BUILD'S OWN TEST SAYS A SHAPE
   *    EXPIRES. ontology-algebra.ts states it: "an answer's shape can almost
   *    always be swapped for a deciding number, and a claim about the relation
   *    symbol has no number behind it to swap to" — shape expires, MOVE binds.
   *    A set of pairs is a shape and a verdict is a shape, and the swap is a
   *    count of the pairs that are MISSING before each property holds, which is
   *    zero exactly when it holds. Seven refusals in this build have now been
   *    overturned and six of the seven named a shape.
   *  - THE NODE'S OWN `is` HAD SAID SO AND THE REFUSAL READ HALF OF IT. It read
   *    "A subset of a product, with equivalence relations PARTITIONING a set
   *    and orders ARRANGING it" — the three predicates are not in that
   *    sentence, and the two structures that are each come with a number. A
   *    partition has a count of classes and an arrangement has a count of
   *    incomparable pairs. The lesson for whoever reads the next refusal here
   *    is narrow and checkable: a refusal that paraphrases a node is arguing
   *    against the paraphrase, so re-read the `is` before accepting one.
   *
   * WHAT IT COST THE MAP. One `links` entry, the sixth, because the node's
   * single `needs` pointed at `sets` and `sets-and-membership` declines to hold
   * relations — see the entry itself for why that decline is right and not
   * merely written. An eighteenth subject, which is this area's sixth and the
   * reason armature.ts's burdervruke `authored` list is now six long. It cost
   * NO anchor: `relations` was not one, so for the second time since the
   * thirty-fifth a departure from here cost this region nothing but an
   * `authored` entry. And the node declared no `confusedWith`, so no
   * `interferes_with` edge was destroyed by the deletion — which is the loss
   * nothing goes red for, and is therefore worth recording as an absence rather
   * than leaving unmentioned.
   *
   * THE ROOT SET GREW A SECOND TIME, BY THE SAME MECHANISM AS THE FIFTH
   * DEPARTURE AND TO A SIZE NO AREA HAS REACHED BEFORE. `relations` was a root
   * — its one `needs` pointed outside the area — and it had TWO dependents
   * inside the area, `functions-formally` and `graphs`, and was the last in-area
   * prerequisite of both. `functions-formally` also needs `inverse-functions`
   * and `graphs` needs nothing else here, so both became rooted while one left:
   * two in, one out. {`relations`, `combinatorial-identities`,
   * `recurrence-relations`} becomes {`combinatorial-identities`,
   * `functions-formally`, `graphs`, `recurrence-relations`}, and the sequence of
   * sizes across seven promotions is 1, 1, 1, 1, 2, 3, 4.
   *
   * A FIRST DRAFT OF THIS PARAGRAPH SAID THE SET SHRANK, and the error is worth
   * leaving a line about because it is the exact mistake the forty-fourth's note
   * below warns of. It counted `functions-formally` as the only in-area
   * dependent, having read the five dependents off the composed graph and
   * checked the wrong ones for area membership; `graphs` is one of them and is a
   * node of this area. The direction a departure moves the root set is not
   * readable off the departing node — it is how many of its dependents are HERE
   * and whether it was the last in-area prerequisite of each — so the only
   * reliable way to write this paragraph is to compute the set and read it, which
   * is what the assertion in tests/atlas.mjs does. A `length` check would have
   * passed through five of these seven states while saying nothing about which
   * members, which is why that assertion is by named membership and in one place
   * only.
   *
   * THE FIFTH DEPARTURE IS WHERE EVERY GENERALISATION IN THIS BLOCK STOPS, and
   * it stops them in three different places rather than one, so they are worth
   * separating:
   *
   *  - IT WAS NOT UP THE CHAIN, because there was no chain left. `sets` was the
   *    last in-area prerequisite of TWO nodes, so the paragraphs below that say
   *    "the node directly above" had no referent after it. The choice was
   *    between `relations` and this node, and it went on content: `relations` is
   *    a SET OF PAIRS whose three defining properties — reflexive, symmetric,
   *    transitive — are judgements no task kind in this build can grade, which
   *    is a refusal the thirty-ninth promotion recorded and which still binds.
   *  - IT STRANDED TWO EDGES, NOT ONE, which is the first time any promotion
   *    anywhere has. The rule below — walking up a chain strands exactly one
   *    edge per step — is not contradicted; its PRECONDITION expired. One edge
   *    per step was a fact about a chain, where each node's `needs` pointed at
   *    the single subject below it. This node named `sets` in
   *    `sets-and-membership` and `binomial-theorem` in `rational-expressions`,
   *    neither of which would take it, so `links` went from four entries to SIX.
   *  - IT MADE THE ROOT SET BIGGER, which no previous departure from any area
   *    has done. Two in-area dependents, and it was the last in-area
   *    prerequisite of both, so both became rooted while it left: two in, one
   *    out. {`relations`, `counting-principles`} becomes {`relations`,
   *    `combinatorial-identities`, `recurrence-relations`}.
   *
   * WHY THERE IS STILL NO `departed` ARRAY ON THIS AREA, which a reader counting
   * five departures will reasonably go looking for. `MapArea.departed` exists for
   * the stub floor and its own comment says to declare it "WHERE IT IS
   * LOAD-BEARING, NOT EVERYWHERE" — the floor reads absence as zero. Twelve nodes
   * against a floor of five is seven of headroom, so nothing here needs the
   * field, and adding it would buy territory this area has no use for. The four
   * areas that declare one are the ones that have been drained near the floor.
   * This is an omission on purpose, and the five departures are recorded in prose
   * because prose is what carries the WHY.
   *
   * THE ARMATURE COST BOTH HALVES THIS TIME, which no previous departure from
   * here did. `counting-principles` was one of Burdervruke's three anchors, so
   * the slot had to be refilled — `armatureProblems` builds its anchor check from
   * `conceptIdsByArea` and reports an anchor that is no longer a node of its area
   * — AND the sixteenth subject had to be claimed, taking that region's
   * `authored` list to five. The thirty-eighth paid only the second. The refill is
   * `generating-functions`, and the obvious candidate was refused for a reason
   * this promotion created: `combinatorial-identities` needs this node and
   * `mathematical-induction`, both authored now, so it is READY and would have
   * emptied the slot again immediately.
   *
   * THE FOURTH DEPARTURE IS THE ONE THAT ENDS THE CHAIN AS A CHAIN, and it is
   * the only thing about this run that the three paragraphs below did not
   * already predict. Each of the first three nodes had exactly ONE dependent
   * inside this area, so the root set turned its single member over and stayed at
   * size one for three promotions running. `sets` has TWO in-area dependents —
   * `relations` and `counting-principles` — and was the last in-area prerequisite
   * of both, so the root set SPLITS: {`sets`} becomes {`relations`,
   * `counting-principles`}. The practical consequence is for whoever comes next.
   * Three promotions had no choice about which node to take, because there was
   * one; the fifth departure from this area has two candidates and they go to
   * different places — `relations` is the subset-of-a-product layer and
   * `counting-principles` is the product and sum rules, and `counting-principles`
   * also needs `binomial-theorem`, which is authored in `rational-expressions`,
   * so it would strand two edges into two subjects where `relations` strands one.
   * Stated rather than decided.
   *
   * IT WAS DECIDED, AND THE PARAGRAPH ABOVE GOT IT RIGHT, which is rare enough
   * here to be worth the sentence. The forty-fourth promotion took
   * `counting-principles` and paid exactly the two edges this predicted, so the
   * cost asymmetry was real and not a theory. `relations` stayed, and not because
   * it was the dearer option: it is refused on rulability, three defining
   * properties of a set of pairs being judgements nothing in this build can
   * grade. The prediction that held was about COST; what settled the choice was
   * content, which is the order those two factors are supposed to come in.
   *
   * THE AREA HAS LOST ITS ROOT FOUR TIMES AND HAS NOT LOST ITS ENTRY POINT
   * ONCE, which is the part worth explaining rather than counting. Every node
   * here stood on those four eventually, in that order, and the root set in
   * the composed graph moved up the same chain one step per promotion:
   * `propositional-logic`, then `quantifiers`, then `proof-techniques`, then
   * `sets` — and then stopped moving up a single chain, because `sets` was the
   * last in-area prerequisite of two nodes rather than one, so the set became
   * {`relations`, `counting-principles`}. Nothing was stranded and nothing
   * became unreachable: both edges those two declared still resolved, because
   * they resolve against the composed atlas, where the far end is now a concept
   * with problems instead of a skeleton.
   *
   * THE FIFTH DEPARTURE MADE THAT SET BIGGER RATHER THAN MOVING IT, so the live
   * one is {`relations`, `combinatorial-identities`, `recurrence-relations`} and
   * the sequence of sizes across six promotions is 1, 1, 1, 1, 2, 3. The
   * direction is not a property of the departing node on its own: it is how many
   * of that node's dependents are in the AREA, and whether it was the last
   * in-area prerequisite of each. `counting-principles` had two and was the last
   * for both, so two arrived as one left. tests/atlas.mjs asserts the live set by
   * named membership in the forty-fourth promotion's group, which is the only
   * place it is named — a `length` check of any kind would have passed through
   * four of these six states while saying nothing about which members.
   *
   * THE EDGES POINTING IN NEEDED NO ATTENTION ON THE DAY, every time, for the
   * reason the eighth promotion out of `euclidean-geometry` recorded: an edge is
   * owned by the node that DECLARES it. `graph-colouring-planarity` and
   * `division-algorithm` still named `proof-techniques` in their own `needs`,
   * they stayed, and `composeAtlas` resolved both untouched. `sets` named it
   * too and is the exception that proves the rule rather than a counterexample
   * to it: that node did not stay, so its edge is the one that moved, which is
   * the next paragraph.
   *
   * AND ONE OF THE TWO HAS SINCE STOPPED BEING A NODE, exactly the way the rule
   * two paragraphs down predicts and in the same shape it has been undone four
   * times here. The thirty-ninth promotion authored `division-algorithm` into
   * `arithmetic-foundations`, so the sentence above is kept in the past tense and
   * `graph-colouring-planarity` is the only node still carrying its own edge to
   * `proof-techniques`. The difference from the four departures out of THIS area
   * is where the stranded edge landed: `number-theory` owned the declarer, so the
   * entry is in that area's `links` and not in this one's, which is why this
   * area's four did not become five. `proof-techniques` is now a `from` in two
   * areas' `links` at once, and NUMBER_THEORY's own block explains why filing by
   * the `from` instead of by the declarer would be wrong.
   *
   * THE EDGE EACH NODE DECLARED ITSELF IS THE ONE THAT MOVED, which is why
   * there are now SIX entries in `links` where there was one — four of them one
   * per promotion, and two from the fifth departure alone. That is the case the
   * rule above does NOT cover: when the DECLARING end is promoted, its
   * `needs` have nowhere left to live, and the answer is the area the declarer
   * left rather than the area or subject holding the far end. Every far end is
   * an authored concept of another subject — `geometric-proof` in
   * `plane-geometry`, `propositional-logic` in `statements-and-connectives`,
   * `quantifiers` in `predicates-and-quantifiers`, `proof-techniques` in
   * `methods-of-proof`, and then `sets` in `sets-and-membership` and
   * `binomial-theorem` in `rational-expressions` — so no ontology may hold any
   * of the six edges, because
   * an authored ontology's edges may only name concepts it contains. An area's
   * `links` is the only place in the build that can say "an authored concept
   * rests on an authored concept of a third subject".
   *
   * THE SECOND PROMOTION SHOWED THE CHAIN'S SHAPE, THE THIRD CONFIRMED IT IS A
   * RULE RATHER THAN AN ACCIDENT, AND THE FOURTH HAS NOW PAID IT AGAIN. This is
   * worth stating as a rule because it looks like a mistake every time. The
   * thirty-fifth promotion's comment here said of `quantifiers` that "it stayed,
   * and `composeAtlas` resolves it untouched", and asserted the ABSENCE of a
   * `links` entry for it; the thirty-sixth said the same of `proof-techniques`
   * while adding the entry for `quantifiers`; the thirty-seventh said the same of
   * `sets` while adding the entry for `proof-techniques`. Each was right when
   * written and each was undone one promotion later, because the moment a
   * declaring end is authored the edge it owned is stranded and the absence
   * becomes a missing entry.
   *
   * THE RULE, AND IT HELD FOR A FOURTH STEP WITHOUT AMENDMENT: walking up a
   * chain strands exactly ONE edge per step — the one the node being promoted
   * declares — and invalidates exactly the previous promotion's claim that no
   * entry was needed for it. So when promoting, check not only the node's own
   * `needs` but whether the previous promotion's assertions rest on this node
   * staying put. Each of the last three runs paid two rewrites in
   * tests/atlas.mjs for it, every one anticipated in the comment beside it.
   *
   * WHAT THE FOURTH STEP ADDS IS THAT THE RULE'S PRECONDITION HAS NOW EXPIRED.
   * "Walking up a chain" was true of this area four times because each departing
   * node had one in-area dependent; `sets` had two, so there is no single next
   * node and the fifth departure is a choice (see the split above). The stranding
   * rule itself is unaffected — it is about the declaring end and not about the
   * shape of what is above — but the sentence "the next one up" has no referent
   * here any more, and a future run should not go looking for one.
   *
   * AND THE FIFTH STEP SHOWS WHAT THE PER-STEP COUNT WAS REALLY COUNTING. "One
   * edge per step" survived four steps and then read wrong at the fifth, which
   * added two — not because the stranding rule changed but because the count was
   * never about promotions. It was about CHAINS: one edge per step holds exactly
   * when the departing node's `needs` all point into the one subject below it,
   * which is what a chain means. `counting-principles` named two subjects and
   * neither would host it, so two edges had nowhere to go. The durable statement
   * is the one the rule already contains — an edge is owned by the node that
   * DECLARES it, so a promotion strands exactly as many edges as the node
   * declares `needs` outside its new subject. The number is read off the node,
   * and it is one only by coincidence of shape.
   *
   * NO `confusedWith` WAS LOST ANY OF THE FIVE TIMES, and it was checked rather
   * than assumed each time. `expandEdges` in atlas.ts turns a node's
   * `confusedWith` into an `interferes_with` edge, so deleting a node DELETES
   * that edge, and nothing goes red when it happens: interference constrains
   * SELECTION rather than gating, so every suite stays green while the
   * scheduler is freed to introduce the two most confusable concepts in a
   * subject together. None of the five declared one, so there was nothing to
   * re-home — but the check is the one a promotion forgets, and the candidates
   * are worth recording. ontology-functions.ts argues that
   * `mathematical-induction` and `propositional-logic` genuinely interfere,
   * ontology-quantifiers.ts that `mathematical-induction` and `quantifiers` do,
   * and ontology-proof.ts that `mathematical-induction` and `proof-techniques`
   * do, since induction is a proof technique for one shape of domain and
   * `proof-techniques` is the account of the other four.
   *
   * A FOURTH PAIR NOW JOINS THEM AND IT IS THE FIRST ONE THAT IS NOT ABOUT
   * INDUCTION: `sets` and `propositional-logic`. The two De Morgan identities
   * are written in the same shape and are about different objects — one swaps
   * `and` for `or` between two columns of truth values, the other between two
   * membership conditions — and a learner meeting them in either order will take
   * the second for a restatement of the first, which is precisely the mistake
   * the third knowledge point of ontology-sets.ts exists to prevent. Both ends
   * are authored concepts of different subjects, `links` hard-codes
   * `prerequisite`, and an ontology may not name a concept it does not contain.
   * A cross-subject `interferes_with` has no home in this build, which is the
   * sixth time that has had to be written down and the fourth pair it costs.
   */
  links: [
    /*
     * The one edge the departing node declared itself, restated.
     *
     * It GATES immediately and for real, which is unusual for a `links` entry:
     * most are written while the far end is still an unwritten node and
     * constrain nothing until somebody authors it. Both ends have material
     * here, so `gatingPrerequisitesOf` on the written concept returns exactly
     * this one, and a learner cannot be shown a truth table until the first
     * proofs about figures are strong.
     *
     * If `geometric-proof` ever MOVED into `statements-and-connectives` — which
     * is the shape the reasoning-subject question in ontology-functions.ts and
     * ontology-logic.ts leaves open — this edge would become an ordinary
     * `needs` there and the entry below would have to be DELETED. Two
     * identical edges in the composed graph is not a duplicate `composeAtlas`
     * notices, and no test reports one. tests/atlas.mjs asserts the subject of
     * the far end for exactly that reason.
     */
    {
      from: 'geometric-proof',
      to: 'propositional-logic',
      because:
        'The geometry is where a learner first meets a converse and a contrapositive at all — ' +
        'on one proved statement about triangles, used on three particular triangles, which is ' +
        'meeting the rearrangement before having a notation for it. This concept is the second ' +
        'pass: the same distinction as a subtraction of two columns, true of every implication ' +
        'rather than of that one. Taken in the other order the truth table is a table of ' +
        'symbols with nothing it has ever decided, and the rule that a proposed counterexample ' +
        'must pass the hypothesis first — the one fact both concepts share — arrives as ' +
        'bookkeeping instead of as something a learner has already been caught by.',
    },
    /*
     * The edge the SECOND departing node declared itself, restated — and the
     * entry the thirty-fifth promotion asserted was absent.
     *
     * It gates immediately and for real, like the one above and unlike most
     * `links` entries, which are written while the far end is still an
     * unwritten node and constrain nothing until somebody authors it. Both ends
     * have material, so `gatingPrerequisitesOf('quantifiers')` returns exactly
     * this one and a learner cannot be shown "for all" and "there exists" until
     * the truth table for "if ... then" is strong. That is the right order: the
     * material writes a universal as "and" repeated and an existential as "or"
     * repeated, so a learner who has not met those two connectives as tables
     * meets the quantifiers as a notation instead of as a generalisation.
     *
     * If the two logic subjects were ever MERGED — which ontology-quantifiers.ts
     * argues is an easy change somebody may want, and is the reason it refused
     * the cheaper filing — this edge would become an ordinary `needs` in the
     * merged ontology and the entry below would have to be DELETED. Two
     * identical edges in the composed graph is not a duplicate `composeAtlas`
     * notices and no test reports one, so tests/atlas.mjs asserts the far end's
     * subject by name for exactly that reason.
     */
    {
      from: 'propositional-logic',
      to: 'quantifiers',
      because:
        'A quantifier over a finite domain is one of the connectives repeated: "for all" is ' +
        '"and" across the domain and "there exists" is "or" across it, which is how this ' +
        'build asks and grades every question about either. A learner who has not met "and" ' +
        'and "or" as TABLES has nothing for the repetition to be a repetition of, and meets ' +
        'the two quantifiers as a pair of symbols to be translated rather than as the same ' +
        'two connectives at a larger scale. The negation rule is the sharper half of it: ' +
        '"not every x works" becoming "some x fails" is De Morgan one layer up, and the ' +
        'proof that the two are one claim is the earlier concept\'s subtraction of columns ' +
        'applied to a product.',
    },
    /*
     * The edge the THIRD departing node declared itself, restated — and the
     * entry the thirty-sixth promotion asserted was absent, in the same words
     * the thirty-fifth used about the entry above.
     *
     * It gates immediately and for real, like both of the others and unlike
     * most `links` entries, which are written while the far end is still an
     * unwritten node and constrain nothing until somebody authors it. Both ends
     * have material, so `gatingPrerequisitesOf('proof-techniques')` returns
     * exactly this one and a learner cannot be shown the four shapes of
     * argument until "for all" and "there exists" are strong. That is the right
     * order and it is the sharper of the three: ontology-proof.ts's whole
     * premise is that a quantified claim over a domain that does NOT run out
     * cannot be settled by multiplying, so a learner who has not met the
     * finite-domain product has not met the wall these techniques exist to get
     * over, and meets them as four styles rather than as four answers to one
     * problem.
     *
     * If the logic subjects were ever MERGED, or a single REASONING subject
     * founded out of them and `mathematical-induction` and `geometric-proof` —
     * which ontology-proof.ts argues is the change founding a fourteenth
     * subject keeps available rather than forecloses — this edge would become an
     * ordinary `needs` in the merged ontology and the entry below would have to
     * be DELETED. Two identical edges in the composed graph is not a duplicate
     * `composeAtlas` notices and no test reports one, so tests/atlas.mjs asserts
     * the far end's subject by name for exactly that reason, as it does for the
     * two above.
     */
    {
      from: 'quantifiers',
      to: 'proof-techniques',
      because:
        'The quantifiers are where the licence to settle a universal claim by writing all its ' +
        'cases down runs out, and these four techniques are what replaces it. That concept ' +
        'ends on the fact: a product needs a LAST factor, so "every whole number has a ' +
        'successor" is not a computation and an argument about an ARBITRARY member has to take ' +
        'over. Taken in this order the first technique is the answer to a question the learner ' +
        'has already been stopped by; taken in the other it is four styles of writing with ' +
        'nothing either has had to do. The negation rule is the half that is used rather than ' +
        'merely motivating: a proof by contradiction begins by negating the claim, and "there ' +
        'is no largest prime" only becomes a finite list you can multiply because the earlier ' +
        'concept says what the negation of a universal is.',
    },
    /*
     * The edge the FOURTH departing node declared itself, restated — and the
     * entry the thirty-seventh promotion asserted was absent, in the same words
     * the thirty-sixth used about the entry above and the thirty-fifth used
     * about the one above that. Three identical predictions, three identical
     * outcomes; the rule is in the block at the top of this area.
     *
     * It gates immediately and for real, like all three of the others and unlike
     * most `links` entries, which are written while the far end is still an
     * unwritten node and constrain nothing until somebody authors it. Both ends
     * have material, so `gatingPrerequisitesOf('sets')` returns exactly this one
     * and a learner cannot be shown membership and the operations until the four
     * shapes of argument are strong. That is the right order, and it is the one
     * of the four where the prerequisite is a METHOD the material cannot proceed
     * without rather than a fact it cites: every identity in ontology-sets.ts is
     * established by double inclusion, which is two universal implications each
     * proved from the end whose hypothesis is a form — the earlier concept's
     * first lesson, run twice. A learner who arrived here first would meet the
     * object and the only available means of saying anything general about it in
     * the same sitting.
     *
     * If the logic and proof subjects were ever MERGED, or a single REASONING
     * subject founded out of them, this edge would still live here: both of its
     * ends would remain authored concepts of two different subjects, because
     * ontology-sets.ts argues at length that the sets subject is not a candidate
     * for that merge — it is about an object and the other four are about
     * arguments. That is the one difference from the three entries above, each of
     * which says it would have to be DELETED in that event, and it is the reason
     * tests/atlas.mjs asserts the far end's subject here as well: the claim being
     * made is that these two are permanently in different subjects, which is a
     * stronger statement than "they happen to be today".
     */
    {
      from: 'proof-techniques',
      to: 'sets',
      because:
        'Two sets are equal when they have the same members, which is two universal implications ' +
        'at once — and every identity in the sets material is proved that way, by taking an ' +
        'arbitrary member of one side and rearranging its membership condition until it is the ' +
        'other side. That is the earlier concept\'s first lesson applied twice: each inclusion is ' +
        'proved from the end whose hypothesis is a FORM there is something to substitute into, ' +
        'which for a set is "x is in the left-hand expression" unpacked. Taken in this order the ' +
        'double inclusion is a technique the learner already owns, used on a new kind of object. ' +
        'Taken in the other it is a ritual, and the alternative on offer is the Venn diagram — ' +
        'which really does settle a three-set identity, really does fail from four sets up, and ' +
        'gives a learner no way to tell those two situations apart.',
    },
    /*
     * The FIRST of the two edges the fifth departing node declared, and the
     * first time one promotion has added two entries here.
     *
     * The four above are one chain, each stranded by promoting its declaring
     * end one step up. This is not a fifth link of that chain: `sets` was the
     * last in-area prerequisite of two nodes, and the node that left declared
     * `needs` on TWO authored subjects rather than one. So the per-step count
     * of one, which the block above states as a rule, described a chain and not
     * a promotion — and there was no chain left to walk.
     *
     * It gates immediately and for real, like all four above and unlike most
     * `links` entries, which are written while the far end is still an
     * unwritten node and constrain nothing until somebody authors it. Both ends
     * have material, so `gatingPrerequisitesOf('counting-principles')` returns
     * this one and the entry below it, and a learner cannot be shown the
     * counting rules until membership and the sizes the operations force are
     * strong.
     *
     * If `sets` and the counting subject were ever MERGED — which
     * ontology-sets.ts forecloses in its own `covers`, in the sentence that
     * forced a sixteenth subject in the first place, so this is the least
     * likely of the five to move — this edge would become an ordinary `needs`
     * there and this entry would have to be DELETED. Two identical edges in the
     * composed graph is not a duplicate `composeAtlas` notices and no test
     * reports one, so tests/atlas.mjs asserts the far end's subject by name for
     * exactly that reason.
     */
    {
      from: 'sets',
      to: 'counting-principles',
      because:
        'Every count below is the size of a set that is never written out, so the learner has to ' +
        'already believe that a set is fixed by what belongs to it and not by how it was listed ' +
        '— otherwise "how many committees" is a question about arrangements of names rather ' +
        'than about objects, and the division by 3! that collapses six orderings into one ' +
        'committee is a trick instead of a consequence. The sizes carry over too: the earlier ' +
        'concept counts the subsets of a 9-member set as 2⁹ by making each member an ' +
        'independent in-or-out choice, and the row of binomial coefficients here sums to that ' +
        'same 512 by choosing a size first. Taken in the other order, inclusion–exclusion over ' +
        'three conditions arrives before the two-set correction it overshoots, so the one new ' +
        'idea — that the first repair can remove an element entirely — has nothing to be new ' +
        'against.',
    },
    /*
     * The SECOND edge that node declared, and the reason this promotion cost two
     * entries where the four before it cost one each.
     *
     * Filed here rather than in `rational-expressions` for the rule the block
     * above states and the fourteenth promotion's entry spells out: the area
     * that owned the DECLARER owns the stranded edge, not the area or subject
     * holding the far end. `binomial-theorem` is a concept of
     * `rational-expressions`, which is three files away from anything that
     * mentions counting.
     *
     * THIS IS THE ENTRY WHOSE KIND IS WRONG AND CANNOT BE RIGHT, which is worth
     * saying here because the symptom is silence. `links` carries `from`, `to`
     * and `because` and hard-codes `prerequisite`. The edge that the second
     * knowledge point actually argues for is a prerequisite in this direction
     * AND an argument that C(9, 3) is why the Pascal entry counts subsets —
     * which, if it were a credit claim, would be an `encompasses` pointing back.
     * ontology-counting.ts declines that claim on the merits, because nothing in
     * the counting material expands a binomial. Had it held, no field in this
     * build could have recorded it without re-filing the concept into
     * `rational-expressions`, and that boundary was refused for separate
     * reasons. The merits and the structure agreed here; they are not obliged
     * to.
     */
    {
      from: 'binomial-theorem',
      to: 'counting-principles',
      because:
        'The triangle gives a learner the numbers before the reason for them. `binomial-theorem` ' +
        'builds row 9 by adding adjacent entries of row 8, which is how the triangle is made and ' +
        'is also the account that explains why the row is symmetric — but it says nothing about ' +
        'why the fourth entry counts the 3-member subsets of a 9-member set, and its own file ' +
        'records that absence as this concept\'s job. So the order is: have the 84 as an entry ' +
        'you built, then derive it as 9 × 8 × 7 ÷ 3! and watch the two meet. Taken the other way ' +
        'round the check in the second knowledge point has nothing to check against, and the ' +
        'symmetry C(9, 3) = C(9, 6) arrives as an identity to verify rather than as the row a ' +
        'learner has already seen read the same both ways.',
    },
    /*
     * The edge the SIXTH departing node declared itself, restated — and the
     * SECOND time this array has taken an entry whose far end is `sets`.
     *
     * It gates immediately and for real, like the four logic-and-proof entries
     * above and unlike most `links` entries, which are written while the far
     * end is still an unwritten node and constrain nothing until somebody
     * authors it. Both ends have material, so `gatingPrerequisitesOf`
     * ('relations') returns exactly this one and a learner cannot be shown a
     * set of ordered pairs until membership and the operations are strong.
     *
     * WHY THIS ENTRY EXISTS AT ALL IS THE PART WORTH READING, because the
     * cheaper filing was available and was refused for the second time in the
     * build. `relations` declared exactly ONE `needs` and it points at `sets`,
     * authored in `sets-and-membership` — so filing the concept into THAT
     * subject would have made this an ordinary internal `needs`, stranded
     * nothing, and left this array at six entries. ontology-sets.ts declines it
     * by name in its shipped `covers`, in its header, and in its one concept's
     * `statement`: "A subset of a product, with equivalence classes and orders,
     * is `relations` directly above." The decline is also right rather than
     * merely written — that subject's founding sentence is that a set is fixed
     * by what belongs to it and the order of a listing carries no information,
     * and a relation is a set of ORDERED pairs, so the two in one subject would
     * make that sentence false of half its own material. ontology-relations.ts
     * argues it at length. The fifteenth departure called the cost rule and the
     * honest home disagreeing "the first time in the build"; this is the
     * second, and both times the honest home won.
     *
     * If `relations` ever MOVED into `sets-and-membership` — which would need
     * that subject to withdraw a boundary it has now stated three times — this
     * edge would become an ordinary `needs` there and the entry below would
     * have to be DELETED. Two identical edges in the composed graph is not a
     * duplicate `composeAtlas` notices and no test reports one, so
     * tests/atlas.mjs asserts the far end's subject by name, as it does for the
     * four entries above.
     */
    {
      from: 'sets',
      to: 'relations',
      because:
        'A relation on A is a SUBSET of A × A and nothing else, so every count this concept ' +
        'asks for is a count of a subset against a fixed supply: 16 ordered pairs available on ' +
        'four members, 9 of them used by divisibility, 7 left out. A learner who has not met a ' +
        'set as fixed by which objects belong to it meets a relation as a rule that lives ' +
        'somewhere and gets consulted, which is the one reading this concept exists to replace. ' +
        'The subset count is the sharper half: `sets` establishes that each member is ' +
        'independently in or out so a four-member set has 2⁴ subsets, and the very same argument ' +
        'with pairs in place of members is what makes 2¹⁶ the number of relations on four ' +
        'members. Taken the other way round that exponent is a formula, and the division by 2 ' +
        'the order material uses to count unordered pairs has no selection behind it. It also ' +
        'sets up the one difference that defines this subject: order carried no information ' +
        'there and carries all of it here, so (2, 6) and (6, 2) being different pairs is a ' +
        'contrast a learner can feel rather than a convention to accept.',
    },
    /*
     * The edge the SEVENTH departing node declared and could not take with it,
     * and the entry the fifty-ninth promotion's comment did not have to write.
     *
     * `trees` declared TWO `needs`. `graphs` went with it, because by then that
     * was a concept of the same destination subject and the edge has an owner in
     * ontology-relations.ts. `mathematical-induction` could not: it is a concept
     * of `functions-and-inverses`, and an authored ontology's edges may only
     * name concepts it contains. So this is the eighth entry, and the departure
     * before it is the only one from this area that added none — which makes
     * "one `links` entry per `need` that points outside the host subject" the
     * rule and the fifty-ninth the exception, rather than the other way round.
     *
     * It GATES immediately and for real, like the six logic-and-proof and set
     * entries above and unlike most `links` entries, which are written while the
     * far end is still an unwritten node and constrain nothing until somebody
     * authors it. Both ends have material, so `gatingPrerequisitesOf('trees')`
     * returns this one alongside `graphs`, and a learner cannot be shown the
     * n − 1 count until induction is strong.
     *
     * WHICH IS THE RIGHT ORDER, and the sharpest case of it this array holds.
     * The n − 1 edge count is not merely provable by induction, it is the only
     * way the material establishes it: the first point's third subgoal deletes a
     * leaf, observes that what remains is a smaller tree, and runs that down to
     * the one-vertex base case. A learner without induction meets n − 1 as a
     * formula to remember and the concept loses the thing it exists to show —
     * that the count is FORCED. Taken the other way round there is nothing to
     * object to and nothing gained either, which is why this is a gate and not
     * a preference.
     *
     * If a REASONING subject were ever founded out of the logic ontologies
     * together with `mathematical-induction` and `geometric-proof` — the shape
     * ontology-functions.ts and ontology-logic.ts leave open, and which the
     * entries above already flag — this edge would move with it and stay a
     * `links` entry, since the far end would still be outside
     * `relations-and-orders`. That is the one case in this array where the
     * reasoning-subject question changes nothing.
     */
    {
      from: 'mathematical-induction',
      to: 'trees',
      because:
        'The concept\'s whole claim is that a tree on n vertices has exactly n − 1 edges and ' +
        'that this is FORCED rather than defined, and the only argument it gives is an ' +
        'induction: every tree of two or more vertices has a vertex of degree 1, deleting it ' +
        'costs one vertex and one edge together, what remains is a tree one size smaller, and ' +
        'the single vertex with no edges is the base case. A learner who has not met a base ' +
        'case and a step has no way to read that as a proof — the deletion looks like a ' +
        'procedure that happened to work on two examples, and n − 1 arrives as a formula to ' +
        'remember. The leaf is also exactly what induction on graphs usually lacks and what ' +
        'makes this instance a good first one: the step is available at every size because the ' +
        'longest path in a tree ends at a degree-1 vertex, so there is no gap between "smaller ' +
        'tree" and "a smaller tree I can actually reach".',
    },
    /*
     * The edge the NINTH departing node declared itself, restated — the second
     * of the two `needs` that `graph-colouring-planarity` carried, the other
     * having gone into ontology-relations.ts because its far end was already a
     * concept of the destination subject.
     *
     * It gates immediately and for real, like most of this array by now and
     * unlike a `links` entry whose far end is still an unwritten node. Both
     * ends have material, so `gatingPrerequisitesOf('graph-colouring-planarity')`
     * returns this one alongside `graphs`, and a learner cannot be shown a
     * chromatic number until the four shapes of argument are strong.
     *
     * WHICH IS THE RIGHT ORDER, and for a reason this array has not had before:
     * every number in the concept is a count, and yet neither of its two central
     * results is reached by counting alone. The colouring floor needs the step
     * that any proper colouring of the whole graph colours the clique too, so a
     * bound on the part is a bound on the whole; and the edge bound e ≤ 3v − 6 is
     * got by counting ONE quantity in two ways and reading an inequality off the
     * disagreement, which is ontology-proof.ts's double-counting argument used in
     * anger. A learner without those meets 3f ≤ 2e as a manipulation and the
     * clique bound as an assertion about four particular numbers.
     *
     * THE SECOND ENTRY IN THIS ARRAY WHOSE `from` IS `proof-techniques`, which
     * matters because tests/atlas.mjs asserted there would only ever be one. That
     * clause is replaced rather than deleted, in the shape the `sets` entry above
     * established: what it was protecting is that each of that node's dependent
     * edges resolves EXACTLY ONCE in the composed graph, which catches a
     * duplicate whether the edge arrives from a node's `needs` or from here, and
     * which a count of entries never checked.
     *
     * If a REASONING subject were ever founded out of the logic ontologies
     * together with `mathematical-induction` and `geometric-proof` — the shape
     * the entries above flag — this edge would move with it and stay a `links`
     * entry, the far end being outside `relations-and-orders` either way. That is
     * the second case in this array where the reasoning-subject question changes
     * nothing.
     */
    {
      from: 'proof-techniques',
      to: 'graph-colouring-planarity',
      because:
        'Both of the concept\'s central results are arguments rather than computations, which ' +
        'is easy to miss because every answer it asks for is a whole number. The edge bound is ' +
        'got by counting edge-and-face contacts TWICE — at least 3 per face, exactly 2 per edge ' +
        '— and reading an inequality off the fact that the two totals must agree; that is the ' +
        'double-counting argument this concept teaches, applied where the two counts are of ' +
        'different things. The colouring floor needs a different move again: a set of mutually ' +
        'joined vertices needs four colours, and the step from there to "the whole graph needs ' +
        'at least four" is that any colouring of the whole is also a colouring of the part. A ' +
        'learner without the four shapes meets 3f ≤ 2e as algebra that arrived from nowhere and ' +
        'the clique bound as a claim about 2, 4, 6 and 12 rather than as a general argument ' +
        'instantiated. Taken in this order the double count is the first place one of the four ' +
        'shapes produces a result the learner could not have got by arithmetic, which is the ' +
        'strongest thing that can be said for a method.',
    },
    /*
     * The edge the TENTH departing node declared itself, restated — the first of
     * the two `needs` that `functions-formally` carried, the other having gone
     * into ontology-functions.ts because its far end was already a concept of
     * the destination subject.
     *
     * THE FIRST ENTRY IN THIS ARRAY WHOSE NODE DID NOT GO TO A SUBJECT FOUNDED
     * OUT OF THIS AREA. The nine above all restate an edge for a concept now
     * living in one of the six subjects this area spawned, so each `from` is a
     * concept that also used to be a node here. This one points the other way:
     * `relations` is still one of ours and the node left for
     * `functions-and-inverses`, a subject founded out of atlas-analysis.ts. That
     * is why the `from` and not the `to` is the interesting end, and it is also
     * why the entry cannot be folded into the pattern the block at the top of
     * this area describes.
     *
     * It gates immediately and for real, like most of this array by now and
     * unlike a `links` entry whose far end is still an unwritten node. Both ends
     * have material, so `gatingPrerequisitesOf('functions-formally')` returns
     * this one alongside `inverse-functions`, and a learner cannot be shown a
     * bijection until a set of ordered pairs is strong.
     *
     * WHICH IS THE RIGHT ORDER, and this is the entry where the order is the
     * whole content rather than a convenience. The destination subject teaches a
     * function as a RULE you substitute into, and every one of its earlier
     * concepts is organised on what the input is. The promoted concept's first
     * move is to stop treating a function as a rule at all and read it as a set
     * of pairs that has to pass two conditions — which is `relations`' object
     * with a restriction on it, exactly as ontology-relations.ts says. A learner
     * without that concept has never had a set of pairs in their hands, so
     * "every member of A appears as a first coordinate exactly once" is a
     * condition on nothing, and the split of "exactly one output per input" into
     * at-least-once and at-most-once reads as pedantry rather than as two
     * failures they could point at.
     *
     * THE HOST SUBJECT IS THE ONE THAT DECLINED THIS NODE, which no other entry
     * in this array can say and which is the reason the edge exists at all.
     * `relations-and-orders` writes `functions-formally` out of its own `covers`
     * with a reason of KIND, so the cheap filing — both ends inside one
     * ontology, no entry here — was foreclosed. If that decline were ever
     * overturned, this edge would become an ordinary `needs` in
     * ontology-relations.ts and the entry below would have to be DELETED; two
     * identical edges in the composed graph is not a duplicate `composeAtlas`
     * notices and no test reports one, so tests/atlas.mjs asserts the far end's
     * subject by name, as it does for the entries above.
     */
    {
      from: 'relations',
      to: 'functions-formally',
      because:
        'The concept reads a function as a SET OF ORDERED PAIRS and not as a rule to substitute ' +
        'into, which is the whole of its first point and the reason the other nine concepts of ' +
        'its subject do not supply it: those are organised on what the input is — a number, an ' +
        'index, a pair of coordinates — and every one of them hands you a formula. Here the ' +
        'object is a subset of a product and the definition is two conditions on which first ' +
        'coordinates it uses: every member of the domain at least once, and none of them twice. ' +
        'A learner who has not met a set of pairs has nothing for those conditions to be about, ' +
        'and the split of "exactly one output per input" into two halves that fail differently — ' +
        'a pair missing, a first coordinate doubled — is the first thing the concept does. This ' +
        'concept is also where counting such a set is established, which the promoted material ' +
        'leans on twice: the eight functions from a three-element set to a two-element one, and ' +
        'the five preimages whose sizes have to total the domain because every input lands in ' +
        'exactly one of them.',
    },
    /*
     * THE ELEVENTH DEPARTURE'S STRANDED EDGE, and the second entry running whose
     * far end is a concept of `functions-and-inverses`.
     *
     * `cardinality` declared `needs: ['functions-formally', 'real-number-line']`
     * and the two edges split, which is why exactly one entry is owed here
     * rather than two or none. `functions-formally` is a concept of the subject
     * that took the node, so that edge became an ordinary `EDGES` entry in
     * ontology-functions.ts. `real-number-line` is a concept of
     * `arithmetic-foundations`, which the host ontology may not name, so this
     * edge has nowhere to live but the area the node LEFT. Filed here and not on
     * `number-and-arithmetic`: the rule is the departing node's area, not the
     * area holding the far end, and getting that backwards puts the entry where
     * nobody looking at this promotion would read it.
     *
     * IT GATES IMMEDIATELY, which half the entries above do not. Both ends have
     * material — `real-number-line` is a concept of `arithmetic-foundations` and
     * the promoted node is authored — so `gatingPrerequisitesOf` on the concept
     * returns this edge and the one from `functions-formally`, and a learner
     * cannot be shown the diagonal argument until the line the reals sit on is
     * strong. That is also the correction a run reading a stale summary of the
     * map would need: the seventieth's note records a draft that called
     * `real-number-line` unwritten and so predicted this node would not become
     * available at all.
     *
     * If `real-number-line` ever MOVED into `functions-and-inverses` this entry
     * would become an ordinary `needs` there and would have to be DELETED, which
     * is the same hazard the two entries above carry: two identical edges in the
     * composed graph is not a duplicate `composeAtlas` notices and no test
     * reports one, so tests/atlas.mjs asserts the far end's subject by name.
     */
    {
      from: 'real-number-line',
      to: 'cardinality',
      because:
        'The third point shows that no list holds every real, and the claim is empty without ' +
        'the reals already being a set a learner can distinguish from the rationals. That ' +
        'concept is where the distinction is made: a decimal that does not terminate and does ' +
        'not repeat is on the line and is not a fraction, so the line has members the second ' +
        'point\'s listing cannot reach. It is also where the decimal notation the construction ' +
        'manipulates is established at all — a real as a digit in every place, which is what ' +
        'makes "the nth digit of the nth entry" a thing to read — and where the one subtlety ' +
        'the fourth subgoal names lives, that 0.4999… and 0.5000… are the same point on the ' +
        'line. Taken the other way round the diagonal is a manipulation of symbols that refutes ' +
        'nothing, because the learner has no set it is supposed to be exhausting.',
    },
  ],
  nodes: [
    {
      id: 'combinatorial-identities',
      match: /\b(pascal('|’)?s triangle|inclusion(–|-)exclusion)\b/i,
      name: 'Combinatorial identities',
      is: 'Proving a counting identity by counting the same set two ways — a style of argument with no algebraic substitute.',
      needs: ['counting-principles', 'mathematical-induction'],
      terms: 'double counting bijective proof binomial identity vandermonde',
    },
    {
      id: 'recurrence-relations',
      match: /\b(recurrence relation|fibonacci (number|sequence))\b/i,
      name: 'Recurrence relations',
      is: 'Defining a sequence by its predecessors, and solving the linear ones by their characteristic polynomial.',
      needs: ['counting-principles', 'geometric-sequences'],
      terms: 'recurrence relation characteristic root fibonacci master theorem',
    },
    {
      id: 'generating-functions',
      match: /\bgenerating function\b/i,
      name: 'Generating functions',
      is: 'Encoding a sequence as the coefficients of a power series, so counting becomes algebra.',
      needs: ['recurrence-relations', 'power-series'],
      terms: 'generating function formal power series coefficient extraction convolution',
    },
    /*
     * `graphs` WAS HERE AND IS NOW A CONCEPT of `relations-and-orders`, authored
     * by the fifty-ninth promotion. Its `needs: ['relations']` is an ordinary
     * `EDGES` entry in ontology-relations.ts, since by then `relations` was a
     * concept of that same subject — so this area's `links` list did not grow,
     * which no previous departure from here has managed. See the block at the
     * top of this area for what the departure cost and did not cost.
     *
     * `graph-colouring-planarity` named it in its own `needs` and STAYED for
     * eight promotions while `composeAtlas` resolved that edge untouched, which
     * is the rule that an edge is owned by the node that DECLARES it. The
     * sixty-eighth then authored it into the same subject as `graphs`, so the
     * edge stopped being a node's `needs` and became an ordinary `EDGES` entry
     * there — the second time a departure from here has handed an edge to the
     * ontology that already held its far end. It became READY the moment the
     * `graphs` material landed, and so did `trees`, which was the other half of
     * that promotion's yield and is the next paragraph.
     *
     * `trees` WAS HERE TOO AND IS NOW THE THIRD CONCEPT of
     * `relations-and-orders`, authored by the SIXTIETH promotion — so two
     * consecutive departures from this area went into the same existing subject,
     * which no pair of departures from anywhere has done before. It read
     * "Connected and acyclic, with the n−1 edge count and the uniqueness of
     * paths as two readings of one fact", and that `is` was the specification
     * the material was held to: both readings are written, as the first and
     * second knowledge points.
     *
     * IT COST THIS AREA'S `links` LIST ITS EIGHTH ENTRY, which the departure
     * before it did not. `needs: ['graphs', 'mathematical-induction']` splits:
     * `graphs` was by then a concept of the destination subject, so that edge is
     * an ordinary `EDGES` entry in ontology-relations.ts, and
     * `mathematical-induction` is a concept of `functions-and-inverses`, which
     * that ontology may not name — so it is the entry in `links` above. The
     * fifty-ninth's "stranded nothing" was the exception and this is the rule
     * resuming: one `links` entry per `need` pointing outside the host subject.
     *
     * AND IT MADE `graph-algorithms` READY, which is a cost rather than only a
     * yield. The fifty-ninth made that node Burdervruke's anchor precisely
     * because it needed `trees` and so could not be promoted out from under the
     * region; this promotion authored `trees`. armature.ts carries the
     * consequence. The anchor was deliberately NOT re-chosen on the same run
     * that spent its durability — see the block at the top of this area.
     */
    {
      id: 'graph-algorithms',
      match: /\b(dijkstra|breadth-first|depth-first|shortest path)\b/i,
      name: 'Graph algorithms',
      is: 'Traversal, shortest paths and minimum spanning trees, where the correctness proof is the mathematics.',
      needs: ['trees'],
      terms: 'breadth first search dijkstra kruskal prim shortest path',
    },
    /*
     * `graph-colouring-planarity` WAS HERE AND IS NOW THE FOURTH CONCEPT of
     * `relations-and-orders`, authored by the SIXTY-EIGHTH promotion — so THREE
     * consecutive departures from this area have gone into the same existing
     * subject, extending the pair the eighth departure's note called new. It
     * read "Euler's formula, planar graphs and chromatic number — where easy
     * questions turn out to be genuinely hard", and that `is` was the
     * specification the material was held to, including the last clause, which
     * is the part worth the paragraph.
     *
     * THE HARDNESS CLAUSE IS NOT A KNOWLEDGE POINT, DELIBERATELY. No `TaskKind`
     * this build ships can observe "this question is computationally hard":
     * `justify` is unrulable by declaration and `state` records nothing, so a
     * point about it would have been a chain that cannot become evidence and
     * `chainsWithNoRuling` would have risen by one. So the clause is carried as
     * the CONTRAST the countable work sets up — a complete graph gives n and a
     * cycle gives 2 or 3 straight off the shape, while this graph's answer took
     * a clique hunt, a degree bound that failed to meet it, and a colouring
     * built by hand. Dropping the clause instead and writing only the arithmetic
     * would have been the "concept of the right name about something else"
     * failure ontology-relations.ts names.
     *
     * ITS `needs: ['graphs', 'proof-techniques']` SPLIT THE WAY THE EIGHTH'S
     * DID. `graphs` was by then a concept of the destination subject, so that
     * edge is an ordinary `EDGES` entry in ontology-relations.ts; and
     * `proof-techniques` is a concept of `methods-of-proof`, which that
     * ontology may not name — so it is the ninth entry in `links` below. One
     * entry per `need` pointing outside the host subject, for the third
     * departure running.
     */
    /*
     * ── THE MAP OF COMPLEXITY CLASSES, WHICH USED TO BE ONE NODE ───────────
     *
     * `computability-and-complexity` read "What an algorithm is, what cannot
     * be computed at all, and the P versus NP question as a precise
     * statement" — three different subjects behind one id, resting on one
     * `needs` list, teachable only as one lump. A map whose point is to show
     * what rests on what cannot say any of the interesting things in that
     * form: that P vs NP is a question about two classes you can define
     * separately, that reductions are the tool and NP-completeness the
     * consequence, or that the containment chain is mostly open.
     *
     * So it is split. The id SURVIVES as the entry node rather than being
     * replaced, because `formal-logic-and-incompleteness` below declares
     * `needs: ['computability-and-complexity', …]` — retiring the id would
     * strand that edge silently, which is the stranded-edge failure the
     * thirty-seventh promotion wrote its rule about. What changes is that it
     * now means only the first of its three subjects.
     *
     * NO `match` ON THE NEW NODES, deliberately. A mapped node without a
     * pattern ships `guided`, which is a known and honest state; a pattern
     * nobody has tested against a real article title is a check that looks
     * like one and matches nothing. The entry node keeps the pattern it
     * already had and was presumably written against.
     *
     * Depth is capped on purpose — the request was the map, "without getting
     * too much into the weeds". So there is no Cook–Levin, no specific
     * NP-complete catalogue, no oracle or relativisation, no hierarchy
     * theorems. Each node is a thing you can point at on the diagram and say
     * what it contains.
     */
    {
      id: 'computability-and-complexity',
      match: /\b(turing machine|computability|halting problem|np-completeness|computational complexity)\b/i,
      name: 'Computability and complexity',
      is: 'A fixed model of computation, and the line between what it can decide at all and what it cannot — the halting problem as the first thing on the far side.',
      needs: ['cardinality', 'graph-algorithms', 'asymptotic-comparison'],
      terms: 'turing machine halting problem computability decidable undecidable',
    },
    {
      id: 'decision-problems',
      name: 'Decision problems',
      is: 'Recasting a problem as a yes/no question about an input. The move that makes two unlike problems comparable at all, and the reason a "class" can have members.',
      needs: ['computability-and-complexity'],
      terms: 'decision problem language yes no instance',
    },
    {
      id: 'complexity-class-p',
      name: 'P — solvable in polynomial time',
      is: 'The decision problems some algorithm settles in time bounded by a polynomial in the input size. The usual stand-in for "tractable", and an imperfect one.',
      needs: ['decision-problems'],
      terms: 'polynomial time class P tractable',
    },
    {
      id: 'complexity-class-np',
      name: 'NP — checkable in polynomial time',
      is: 'Problems where a claimed yes comes with a certificate you can check quickly. Not "solvable by a computer eventually" and not "non-polynomial" — the two things the name is most often read as.',
      needs: ['decision-problems'],
      confusedWith: [{
        id: 'complexity-class-p',
        because: 'P is about FINDING an answer quickly and NP about CHECKING a given one, so every P problem is in NP by ignoring the certificate — the containment people expect to run the other way.',
      }],
      terms: 'NP nondeterministic certificate verifier checkable',
    },
    {
      id: 'polynomial-time-reduction',
      name: 'Polynomial-time reduction',
      is: 'Turning one problem into another cheaply enough that a fast solution to the second is a fast solution to the first. The tool that moves hardness around the map.',
      needs: ['complexity-class-p'],
      terms: 'reduction polynomial time many-one karp',
    },
    {
      id: 'np-completeness',
      name: 'NP-completeness',
      is: 'In NP, and every NP problem reduces to it — so it is at least as hard as anything in the class. One fast algorithm for one of them would collapse all of them.',
      needs: ['complexity-class-np', 'polynomial-time-reduction'],
      terms: 'NP-complete SAT satisfiability hardest',
    },
    {
      id: 'p-versus-np',
      name: 'P versus NP',
      is: 'Whether checking an answer quickly implies finding one quickly. Open, and NP-completeness is what makes it a single question rather than thousands.',
      needs: ['np-completeness'],
      terms: 'P versus NP open problem millennium',
    },
    {
      id: 'complexity-containments',
      name: 'The containment chain',
      is: 'P ⊆ NP ⊆ PSPACE ⊆ EXPTIME, with space reusable where time is not. Every inclusion is believed strict and only P ⊊ EXPTIME is known, which is the honest shape of the map.',
      needs: ['p-versus-np'],
      terms: 'PSPACE EXPTIME containment hierarchy space complexity',
    },

    /*
     * ── THE SECOND LAYER, ADDED ON REQUEST ────────────────────────────────
     *
     * The first pass stopped at the containment chain and said so: no
     * Cook–Levin, no catalogue, no oracles, no hierarchy theorems, because
     * the ask was the map without the weeds. The ask then changed, and these
     * four are what the first pass named as the things it was leaving out.
     *
     * They are a layer rather than a continuation of the chain, and the
     * `needs` say which: three of the four hang off nodes in the middle of
     * the first pass, not off its end. Cook–Levin is what makes
     * NP-completeness non-empty, the catalogue is what makes it useful, and
     * the two limitative results are about P-versus-NP rather than after it.
     * A reader who stops at the first layer has a complete picture; a reader
     * who goes on gets why it is hard rather than merely open.
     *
     * STILL NO `match`, for the reason the first pass gave: an untested
     * pattern is a check that matches nothing while looking like one.
     */
    {
      id: 'cook-levin-theorem',
      name: 'Cook–Levin: SAT is NP-complete',
      is: 'The first NP-complete problem, got by encoding a whole computation as a formula. Without it NP-completeness is a definition nothing is known to satisfy.',
      needs: ['np-completeness'],
      terms: 'cook levin SAT satisfiability first NP-complete',
    },
    {
      id: 'np-complete-catalogue',
      name: 'The catalogue of NP-complete problems',
      is: '3-SAT, clique, vertex cover, Hamiltonian cycle, subset sum and the rest — each proved by reduction FROM one already in the list, so the catalogue grows from Cook–Levin rather than from scratch.',
      needs: ['cook-levin-theorem'],
      terms: '3-SAT clique vertex cover hamiltonian subset sum knapsack karp 21',
    },
    {
      id: 'hierarchy-theorems',
      name: 'Time and space hierarchy theorems',
      is: 'Strictly more time decides strictly more problems, and likewise for space. The reason P ⊊ EXPTIME is known, and the one separation technique that does work.',
      needs: ['complexity-containments'],
      terms: 'time hierarchy space hierarchy diagonalisation separation',
    },
    {
      id: 'oracles-and-relativisation',
      name: 'Oracles and relativisation',
      is: 'Give both machines a free subroutine and P-versus-NP comes out BOTH ways depending on the subroutine. So any proof that survives adding an oracle — diagonalisation included — cannot settle it.',
      needs: ['hierarchy-theorems'],
      confusedWith: [{
        id: 'hierarchy-theorems',
        because: 'The hierarchy theorems separate classes by diagonalisation and relativisation says diagonalisation cannot separate P from NP — not a contradiction, because the hierarchy results relativise and hold in every oracle world, which is exactly why they cannot decide a question that does not.',
      }],
      terms: 'oracle relativisation baker gill solovay barrier',
    },
    {
      id: 'formal-logic-and-incompleteness',
      match: /\b(g(ö|o)del('|’)?s (incompleteness|completeness)|first-order logic|peano axioms)\b/i,
      name: 'Formal systems and incompleteness',
      is: 'Axioms, derivation and models, up to the statement that any adequate system has truths it cannot prove.',
      needs: ['computability-and-complexity', 'quantifiers'],
      terms: 'first order logic model completeness godel incompleteness consistency',
    },
  ],
}

/**
 * TWO NODES LEFT THIS AREA WHEN THEY WERE AUTHORED, AND HAD TO.
 *
 * The thirty-ninth promotion wrote `division-algorithm` into
 * `arithmetic-foundations` and the fortieth wrote `euclidean-algorithm` into the
 * same subject, and both nodes are DELETED from the list below rather
 * than annotated. That is not a style choice and it is the thing most likely to
 * trip whoever promotes the next one here, so it is stated at the top of the
 * area instead of beside the gap: `atlasProblems` REJECTS a map node whose id
 * collides with an authored concept. The two are siblings in the composed graph
 * — `composeAtlas` concatenates the areas and the authored ontologies — so a
 * surviving skeleton would put two different objects behind one string, and
 * `areaOf` would answer with an area id for one and a subject id for the other.
 * Promoting a concept is therefore a MOVE and never a fill-in. The same
 * paragraph is at the top of NUMBER_AND_ARITHMETIC's successor in
 * atlas-foundations.ts, where five nodes left at once.
 *
 * THE FIRST TWO DEPARTURES THIS AREA HAS EVER HAD, in consecutive promotions and
 * up one chain — the second node is the direct dependent of the first, and it
 * became ready in the edit that wrote the first. Twelve nodes down to ten, five
 * clear of the stub floor of five by nodes alone and seven once the two
 * departures count as covered territory, so nothing here is near frozen and the
 * next run has room.
 *
 * ── WHAT THE FORTIETH PROMOTION COST, WHICH WAS LESS THAN ANY BEFORE IT ───
 *
 * `euclidean-algorithm` declared `needs: ['division-algorithm', 'gcd-and-lcm']`
 * and both are authored concepts of `arithmetic-foundations`, so BOTH edges are
 * ordinary `prerequisite` entries in ontology-arithmetic.ts and this area needed
 * no new `links` entry in either direction. That is the cheap shape in its purest
 * form: zero entries, no new subject, nothing stranded anywhere. It was available
 * because the previous promotion created it — `division-algorithm` was a node of
 * this area on the morning of the thirty-ninth promotion, and a node's
 * prerequisites all being authored in one subject is a property that can arrive
 * without the node being edited at all.
 *
 * `modular-arithmetic` STAYED and declares `needs: ['euclidean-algorithm',
 * 'relations']` itself. By the rule stated below — an edge is owned by the node
 * that DECLARES it — that edge resolves in `composeAtlas` untouched and needs no
 * `links` entry, which is the case most often got wrong in the opposite
 * direction: a promotion is tempted to add an entry for something that stayed
 * and depended on what left, and a spurious entry is a duplicate edge no suite
 * reports. What did change with no edit at all is the GATE.
 * `gatingPrerequisitesOf('modular-arithmetic')` used to walk through this empty
 * node to the two concepts below it and answered `division-algorithm,
 * gcd-and-lcm, sets`; it now stops here and answers `euclidean-algorithm, sets`.
 * Three names to two, measured before and after rather than predicted.
 *
 * THE ROOT SET TURNED OVER WITHOUT CHANGING SIZE, which is the trap a count
 * would miss. This area's roots were `euclidean-algorithm` and
 * `prime-distribution`; they are now `modular-arithmetic` and
 * `prime-distribution`, because the departing node was `modular-arithmetic`'s
 * only in-area prerequisite — `relations` is a node of `discrete-mathematics`.
 * Two before, two after, one member different. tests/atlas.mjs asserts the
 * membership by name for exactly this reason.
 *
 * NO `confusedWith` WAS LOST — the node declared none, checked before the delete
 * rather than assumed. But it DID declare `exercises: ['gcd-and-lcm']`, and that
 * is a stranding of the same kind which nothing in this codebase had written
 * down: `expandEdges` turns `exercises` into an `encompasses` edge just as it
 * turns `confusedWith` into an `interferes_with` one, so deleting a node deletes
 * those too and no suite goes red, because `encompasses` governs credit
 * propagation rather than gating. That edge is declined rather than lost, and the
 * argument is in ontology-arithmetic.ts's `EDGES` beside the pair it concerns.
 * Three edge-bearing fields, three silent strandings; a promotion has to check
 * all three.
 *
 * ── WHERE THE THIRTY-NINTH PROMOTION'S TWO EDGES WENT ────────────────────
 *
 * WHY THEY WENT TO DIFFERENT PLACES.
 * The node declared `needs: ['divisibility', 'proof-techniques']`, and the rule
 * the discrete-mathematics block above states in full applies: an edge is owned
 * by the node that DECLARES it, so promoting a node strands only its own `needs`
 * and edges declared at the far end resolve untouched. Both of these were the
 * node's own, and they still parted company:
 *
 *   `divisibility` is authored in `arithmetic-foundations`, which is the subject
 *   the node was promoted INTO. Both ends are concepts of one ontology, so that
 *   edge is an ordinary `prerequisite` in ontology-arithmetic.ts and needs
 *   nothing here.
 *
 *   `proof-techniques` is authored in `methods-of-proof`. An authored ontology's
 *   edges may only name concepts it contains, so that edge may live in NEITHER
 *   subject — not in the arithmetic, which does not contain `proof-techniques`,
 *   and not in the proof subject, which does not contain `division-algorithm`.
 *   An area's `links` is the only place in the build that can say "an authored
 *   concept rests on an authored concept of a third subject", and the area it
 *   belongs to is the one the DECLARER left. Hence the first entry below.
 *
 * So the general cost of a promotion into an EXISTING subject is one `links`
 * entry per `need` that points outside it, and this node had one of each kind.
 * The five promotions before this founded new subjects, where every `need`
 * points outside by construction and every edge strands.
 *
 * `proof-techniques` IS NOW A `from` IN TWO AREAS' `links` AT ONCE —
 * `discrete-mathematics` holds the entry for `sets` and this area holds the one
 * for `division-algorithm` — and that is correct rather than a duplication to be
 * tidied. The entries are two different edges to two different `to`s, and the
 * area is chosen by which node declared the edge, not by where the `from` lives.
 * A reader who files by the `from` instead would collect every edge out of one
 * concept into one area and break the rule the moment a third dependent is
 * authored.
 *
 * NO `confusedWith` WAS LOST, and it was checked rather than assumed, because
 * this is the stranding no suite catches: `expandEdges` in atlas.ts turns a
 * node's `confusedWith` into an `interferes_with` edge, so deleting a node
 * DELETES that edge and nothing goes red — interference constrains SELECTION
 * rather than gating, so every suite stays green while the scheduler is freed to
 * introduce the two most confusable concepts in a subject together. This node
 * declared none, so there was nothing to carry.
 *
 * What is worth recording is that authoring it found one the map had never
 * noticed, which is the opposite shape and the first instance of it:
 * `division-algorithm ~ fraction-arithmetic` is declared in
 * ontology-arithmetic.ts, because writing out what the concept actually says
 * about a ÷ b made the collision with the fraction concrete in a way a skeleton
 * one-liner could not. A promotion can ADD an interference as well as drop one.
 *
 * AND HASSPAB LOST AN ANCHOR WITHOUT GAINING ANY COVERAGE, which is a
 * consequence of this departure that no other area's has had. armature.ts places
 * this area in Hasspab and `authored` subjects are claimed per region, but
 * `arithmetic-foundations` is claimed by Ringed Mountains and has been since the
 * `number-and-arithmetic` area was retired. So the material this area gave up
 * appears on the game's map in a different region, Hasspab still reports nothing
 * written, and its anchor slot had to be refilled. That file carries the refill
 * and the argument for it.
 */

/**
 * NUMBER THEORY WAS MERGED INTO THIS AREA ON 2026-12-25, by a person's decision
 * (question c2853a056451). Both areas sat on the five-node floor, so neither
 * could release a ready node without leaving a remnant. The floor was not
 * touched. Merged, the area has ten live nodes and seventeen departures.
 *
 * WHY THESE TWO. Unique factorisation and ideals are number theory's own
 * questions asked of other rings, and ℤ/n is the first example both halves use.
 *
 * WHY THIS ID SURVIVES. An area id is an address, not a label; `name` is what
 * a learner reads. This one is the more widely referenced of the two.
 *
 * WHAT IT COST. No `links` entry has both ends among the nodes here, so none
 * had to go, and neither half declared a `confusedWith`. On the armature the
 * merged area belongs to Tellgrad and Hasspab keeps the five number theory
 * nodes through `areaShare`; see armature.ts.
 *
 * Comments below that say "this area" and count nodes were written before the
 * merge, each about its own half. They are dated records, not live figures.
 */
const ABSTRACT_ALGEBRA: MapArea = {
  id: 'abstract-algebra',
  name: 'Number theory and abstract algebra',
  covers:
    'Two halves that were separate areas until each had been mostly written out: the integers, ' +
    'and the structures abstracted from them. THE INTEGERS FIRST. ' +
    'The integers taken seriously: divisibility, congruence, the multiplicative structure of the ' +
    'residues, and the distribution of primes. The one general fact underneath all of it — that ' +
    'a quotient and a remainder always exist, are unique, and put the remainder in 0 ≤ r < b — ' +
    'is no longer here: it is `division-algorithm`, authored in `arithmetic-foundations` ' +
    'alongside the divisibility it generalises. Nor is the step above it — computing a gcd by ' +
    'repeated remainder, and the identity that writes that gcd as a whole-number combination of ' +
    'the pair — which is `euclidean-algorithm`, authored in the same subject because both of ' +
    'its prerequisites are. Nor is the step this area used to BEGIN at, which was the step where ' +
    'the subject matter stops being about numbers: arithmetic on the remainders themselves, ' +
    'which is a claim about classes of integers rather than about integers. That is ' +
    '`modular-arithmetic`, and it is now the first concept of `congruences-and-residues`, a ' +
    'subject of its own founded on exactly that reading of where a boundary falls. Nor is the ' +
    'step above it — solving a congruence rather than evaluating one, which is one divisibility ' +
    'test and then one multiplication by a reverse multiplier Bézout produces — which is ' +
    '`linear-congruences`, authored into that same subject because the arithmetic it rests on ' +
    'is the only thing it rests on. Nor is the step above THAT — several congruences at once, ' +
    'and the reading of it that takes a single modulus APART into its prime-power parts ' +
    'instead — which is `chinese-remainder`, authored into the same subject for the same ' +
    'reason, so the four steps from a remainder to a pair of simultaneous congruences are one ' +
    'syllabus rather than a chain split across two files. Nor is the step above THAT — which ' +
    'exponent sends a power to 1, which is φ(n) for every class with a reverse, together with ' +
    'the multiplicativity of φ that makes it computable from a factorisation instead of from a ' +
    'list — which is `fermat-euler`, authored into the same subject because the bijection it ' +
    'rests on is the one the step below proved. So the five steps from a remainder to a reduced ' +
    'exponent are one syllabus too, and somebody who has walked it can evaluate a power at a ' +
    'modulus without ever forming the power. Nor, finally, is the question asked over the ' +
    'INTEGERS rather than over the classes — which equations are required to have whole-number ' +
    'solutions, the one division that settles a linear one, the modulus that refutes a ' +
    'quadratic one, and the descent that shows a shape has only the zero solution. That is ' +
    '`diophantine-equations`, authored into the same subject because the counting argument it ' +
    'rests on is the one `chinese-remainder` proved; it is the first of the seven departures to ' +
    'go SIDEWAYS instead of one step further up, so the subject below now forks rather than ' +
    'running in a line. An eighth has since gone up the other branch: when the classes with a ' +
    'reverse are all powers of a single one, and how much harder it is to recover the exponent ' +
    'than to apply it, which is `primitive-roots`, in the same subject. And a ninth on top of it: ' +
    'what the hard direction of a power is good for in cryptography, key exchange and RSA and ' +
    'signatures, which is `cryptographic-number-theory`, there as well. And a tenth ' +
    'beside that one: which classes are squares, and why two primes asking that about each other ' +
    'get related answers, which is `quadratic-reciprocity`, in the same subject again. ' +
    'Those last three rest on a SOLVED congruence, a SPLIT modulus and a REDUCED exponent. What ' +
    'remains mapped of this half rests on less: how the primes are spread, and what complex ' +
    'analysis says about it. ' +
    'THEN THE STRUCTURES. ' +
    'What is built ON a field, and what a group does once its subgroups are allowed to ' +
    'be special: what ' +
    'follows from the axioms ' +
    'alone, up to the Galois correspondence and why the quintic has no formula. TWELVE layers ' +
    'are the ones this area no longer holds, seven of them `operations-and-axioms` and the ' +
    'other five `rings-and-fields`. The axioms ' +
    'themselves — closure, associativity, an identity and inverses, as four separable demands on ' +
    'a rule — went at the seventy-fourth promotion. The GROUP they add up to went at the ' +
    'seventy-fifth, along with the symmetries of a figure read as one and the order of a member. ' +
    'Looking INSIDE a group for the first time — subgroups, cosets and Lagrange\'s theorem — ' +
    'went at the seventy-sixth. And putting two groups SIDE BY SIDE — a homomorphism as the one ' +
    'equation that respects an operation, the kernel as the measure of what it loses, and ' +
    'isomorphism as nothing lost and nothing missed — went at the seventy-seventh. And making ' +
    'the BLOCKS into a group — a normal subgroup as exactly what lets cosets be multiplied, the ' +
    'quotient they then form, and the first isomorphism theorem identifying that quotient with ' +
    'an image — went at the seventy-eighth. And what a group does to something OTHER than ' +
    'itself — an action as a homomorphism into the rearrangements of a set, the orbits it cuts ' +
    'that set into, the stabiliser whose cosets an orbit labels, and Burnside\'s count of ' +
    'arrangements up to symmetry — went at the seventy-ninth. And how far the ORDER ALONE pins ' +
    'a finite group down — Cauchy forcing a member of every prime order, the converse of ' +
    'Lagrange failing at 6 in a group of 12, Sylow\'s count of the prime-power subgroups, and ' +
    'the finite abelian groups as a complete list indexed by partitions — went at the ' +
    'eightieth. ' +
    'And then the SECOND OPERATION itself — a ring as one set carrying two, related by the ' +
    'single law of distributivity, with the second operation asked for neither commutativity ' +
    'nor inverses so that the integers and the 2×2 matrices are both admitted; the UNITS that ' +
    'are left, the ZERO DIVISORS that fill the gap where inverses are not, and the units of any ' +
    'ring turning out to be a GROUP again — went at the eighty-first, and founded ' +
    '`rings-and-fields` rather than joining the subject above, that one bounding itself at one ' +
    'operation. ' +
    'And then WHICH SUBSETS A RING CAN BE DIVIDED BY — an IDEAL as an additive subgroup ' +
    'absorbing multiplication by the whole ring rather than merely by itself, that demand ' +
    'derived from wanting to multiply cosets and so being to rings exactly what normality is to ' +
    'groups; ℤ/n read back as the quotient by nℤ, with every ideal of ℤ principal and the ideal ' +
    'generated by c in ℤ/m generated by gcd(c, m); and the PRIME and MAXIMAL ideals as the two ' +
    'conditions deciding whether the quotient keeps zero divisors or becomes a field — went at ' +
    'the eighty-second, to the subject the eighty-first founded. ' +
    'And then PUTTING THE INVERSES BACK — a FIELD as a commutative ring in which every nonzero ' +
    'member is a unit, so that of the four rings the layer below works in only ℤ/n is ever one ' +
    'and only for prime n; the CHARACTERISTIC, which is 0 or prime in a field and decides an ' +
    'answer rather than labelling a ring, the squares of a field numbering (q + 1)/2 away from ' +
    'characteristic 2 and all of them at it; and a field NOT being determined by its size, ℤ/4 ' +
    'and the four-member field being different rings with unit counts 2 and 3 — went at the ' +
    'eighty-third, to the same subject. ' +
    'And then POLYNOMIALS OVER A FIELD — division with remainder, the gcd it gives, what it ' +
    'means for a polynomial to be irreducible and how to tell, and the field that each ' +
    'irreducible polynomial builds — went after the merge, to that subject again. ' +
    'And then ONE FIELD MEASURED AGAINST A SMALLER ONE — the minimal polynomial of a root, the ' +
    'degree as a dimension, degrees multiplying along a tower, the splitting field, and the ' +
    'sizes a finite field can have — followed it there. ' +
    'What begins here is what a group looks like once it is carried onto matrices, and what ' +
    'happens to a ring once its FACTORISATIONS are asked about, and to an extension once its ' +
    'SYMMETRIES are — the ideals, the quotients, the fields and the extensions themselves having ' +
    'gone. `galois-theory` now sits directly on written material, the extensions on one side and ' +
    'the quotient groups on the other. Everything below still rests ' +
    'on all twelve departed layers.',
  /*
   * ── THE FIRST DEPARTURE FROM THIS AREA, AND IT TOOK THE ROOT ─────────────
   *
   * `binary-operations` was this area's first node and its only root — the one
   * node with no in-area prerequisite — and is now the whole of
   * `operations-and-axioms`, the twentieth subject, in lib/concepts/
   * ontology-structure.ts. FIFTEEN NODES BECOME FOURTEEN.
   *
   * WHY THE NODE HAD TO GO RATHER THAN BE FILLED IN, which is the rule a reader
   * meeting their first promotion most needs and the one most likely to be
   * rediscovered the expensive way. `atlasProblems` REJECTS a map node whose id
   * collides with an authored concept. The composed list would hold two entries
   * for `binary-operations`, the shadowing copy carries no knowledge points, and
   * `isTeachable` reads a concept with no points as unteachable — so a fully
   * authored concept would report itself as unwritten and the collision would
   * look like a data bug rather than like a duplicate. Promoting is therefore a
   * MOVE out of this array, never a fill-in, and the five files it moves across
   * are listed in the header of the file it moved into.
   *
   * TWO STRANDED EDGES, AND THIS AREA'S FIRST `links` ENTRIES. The departing
   * node declared `needs: ['functions-formally', 'isometries-and-symmetry']` and
   * BOTH are stranded, which has happened twice before on the map. An authored
   * ontology may only name concepts it contains, so neither edge can live in the
   * new subject's own `edges` — `functions-formally` is a concept of
   * `functions-and-inverses` and `isometries-and-symmetry` one of
   * `plane-geometry` — and `ontologyProblems` reports an unknown endpoint for
   * either. They are the two `links` entries below, filed with the area that
   * OWNED the departing node rather than with either subject holding a far end,
   * which is the rule every promotion since the thirtieth has filed by. Both
   * ends of both are authored, so each GATES from the moment it exists; a `links`
   * entry pointing at an unwritten node would not.
   *
   * Only a node's OWN `needs` is stranded by deleting it. `groups` names the
   * departing concept in its own `needs`, `groups` stayed, so that edge is
   * declared at the far end and `composeAtlas` resolves it across the file
   * boundary untouched. What moved is the GATE at the far end: the walk used to
   * pass through an empty node and land on nothing at all, this node having been
   * the root, and it now stops at a concept with material. A gate SUBSTITUTES;
   * it does not lengthen.
   *
   * THE ROOT SET HELD AT ONE WHILE ITS MEMBER TURNED OVER, which is the shape a
   * `length` check reads as "nothing happened". The departing node was the root,
   * so it left; it was the last — and only — in-area prerequisite of `groups`, so
   * `groups` arrived. One out, one in. Every claim a size-one assertion could
   * make about this set is now false while the size is unchanged, which is why the
   * assertion in tests/atlas.mjs names the member.
   *
   * NOTHING WAS HANDED BACK. No `links` entry of this area — nor of any other —
   * named `binary-operations` at either end, checked before the node was deleted.
   * That case is real and no test catches it: `composeAtlas` would have produced
   * the same edge twice and said nothing.
   *
   * NO `confusedWith`, NO `exercises` AND NO `encompasses` ON THE DEPARTING NODE,
   * checked on the node before the deletion rather than inferred from the suites
   * passing afterwards, because those three are the strandings no test catches.
   * `expandEdges` turns them into `interferes_with` and `encompasses` edges, which
   * constrain selection and credit rather than gating, so deleting a node that
   * declared one destroys the edge with every suite still green. Checked in the
   * other direction as well: no node anywhere named this one in either field.
   *
   * FOURTEEN NODES AND NINE OF HEADROOM, AND NO `departed` ARRAY, for the reading
   * the sixth through ninth departures from `discrete-mathematics` recorded: the
   * floor counts `nodes.length + (departed?.length ?? 0)`, absence reads as zero,
   * and an area nine clear of the literal has no use for the field. Declare one
   * here when this area reaches SIX, which is the deadline the fifty-first set for
   * `probability` and the only form of that instruction that survives being read
   * by a different area.
   *
   * WHAT IT COST THE ARMATURE IS NOTHING AND WHAT IT SPENT IS A DURABILITY.
   * Tellgrad anchors on `groups`, `subgroups-and-cosets` and
   * `group-homomorphisms`, so the departing node was not one of the three and
   * there was no slot to refill. But `groups` is now READY — this promotion
   * authored its gate — so Tellgrad's first anchor sits one step above authored
   * material, which armature.ts's note on Hasspab says is exactly when an anchor
   * stops being durable. Same shape as the seventy-first and seventy-second:
   * a durability spent with no slot emptied.
   *
   * ── THE SECOND DEPARTURE, AND IT TOOK THE NEW ROOT ───────────────────────
   *
   * `groups` was the root the paragraphs above left behind, and is now the SECOND
   * concept of `operations-and-axioms` in lib/concepts/ontology-structure.ts.
   * FOURTEEN NODES BECOME THIRTEEN. The rule in the first paragraph above is the
   * same rule and needs no restating: `atlasProblems` rejects a map node whose id
   * collides with an authored concept, so this was a MOVE out of this array.
   *
   * WHY IT WENT TO THE SAME SUBJECT RATHER THAN A TWENTY-FIRST, which is the
   * question the first departure's own filing argument makes unavoidable. That
   * promotion founded `operations-and-axioms` for a node whose `needs` pointed at
   * two OTHER subjects, paying two `links` entries rather than one, on the
   * explicit ground that "the second concept out of that area is an ordinary
   * `needs` in the array below and so is the third" — against fourteen entries
   * paid one at a time. This is that second concept. Filing it anywhere else
   * would spend an argument made one promotion ago and make the next twelve
   * departures face the same question with one more boundary in the way. So the
   * edge `binary-operations → groups` is an ordinary `prerequisite` in that
   * file's `EDGES`, the first edge it has ever held, and NOTHING was stranded.
   * The full argument, including why the subject is not renamed now that it holds
   * the structure it was named for not holding, is in that file's header.
   *
   * THE ROOT SET GREW FROM ONE TO TWO, and read beside the departure before it
   * this area has now produced three different sizes in three consecutive
   * promotions — nothing, one, two. The departing node was the only in-area
   * prerequisite of TWO nodes, so both inherit its place: `subgroups-and-cosets`
   * (whose other `needs`, `relations`, is a concept of `relations-and-orders`)
   * and `rings` (whose other `needs`, `polynomial-arithmetic`, is authored too).
   * One left and two arrived. A `length === 1` check written by the seventy-fourth
   * would have been wrong here, and a `length === 2` check written here will be
   * wrong at the next departure; tests/atlas.mjs names the members.
   *
   * AND BOTH ARRIVALS ARE READY, which is why this is the cheapest departure this
   * area will offer for a while and also the one that most constrains the next
   * run. Both of those nodes' remaining prerequisites are already authored
   * elsewhere, so the ready field goes fifteen to SIXTEEN — spent one, made two,
   * which only the forty-fifth and forty-seventh have managed.
   *
   * NOTHING STRANDED, NOTHING HANDED BACK, AND NO SILENT LOSS. The departing node
   * declared exactly one `needs` and it pointed at a concept of the subject it
   * joined, so there is no new `links` entry and the two below are unchanged. No
   * `links` entry of this area or of any other named `groups` at either end, so
   * nothing had to be DELETED — the case where a promotion hands an edge back and
   * `composeAtlas` would emit the same edge twice in silence. And no
   * `confusedWith`, no `exercises` and no `encompasses` on the node, checked on it
   * before the deletion rather than inferred from the suites passing afterwards,
   * and checked in the other direction as well: no node anywhere named it in any
   * of the three. Those are the strandings `expandEdges` turns into
   * `interferes_with` and `encompasses` edges, which constrain selection and
   * credit rather than gating, so losing one leaves every suite green.
   *
   * THE THREE EDGES POINTING IN ALL SURVIVED, and one of them leaves this area
   * entirely. `subgroups-and-cosets`, `rings` and `homotopy-and-fundamental-group`
   * — the last a node of `topology` — each name the departing node in their OWN
   * `needs`, and a node's `needs` is owned where it is declared, so all three
   * resolve across the file boundary in `composeAtlas` untouched. What moved is
   * the gate at each far end: it used to stop at an empty node and now stops at a
   * concept with material. A gate SUBSTITUTES rather than lengthening, for the
   * second departure running.
   *
   * THIRTEEN NODES AND EIGHT OF HEADROOM, AND STILL NO `departed` ARRAY, for the
   * reading the first departure recorded: the floor counts
   * `nodes.length + (departed?.length ?? 0)`, absence reads as zero, and an area
   * eight clear of the literal has no use for the field. The deadline is
   * unchanged and is worth repeating because it is now two departures nearer:
   * declare one when this area reaches SIX.
   *
   * WHAT IT COST THE ARMATURE IS ONE SLOT, THE FIRST THIS REGION HAS EVER HAD TO
   * REFILL. The departing node WAS Tellgrad's first anchor — the durability the
   * paragraph above recorded as spent, spent — so an anchor had to be chosen, and
   * `armatureProblems` would have failed loudly otherwise, an anchor being
   * required to be a node of its region's area. The refill is argued in
   * armature.ts. Worth reading before the next departure from here, because
   * `subgroups-and-cosets` is the second anchor and is one of this promotion's
   * two arrivals: the next run out of this area empties the slot along.
   *
   * ── `subgroups-and-cosets` WENT THIRD, TO THAT SAME SUBJECT AGAIN ────────
   *
   * THE THIRD DEPARTURE, by the SEVENTY-SIXTH promotion, and the third
   * consecutive one into `operations-and-axioms`. THIRTEEN NODES BECOME TWELVE.
   * It read "Cosets partition a group into equal blocks, so a subgroup's order
   * divides the group's — one of the great cheap theorems", and that `is` was the
   * specification the material was held to: two clauses, three knowledge points,
   * the third being the question the `is` leaves open. A clause count is a FLOOR
   * on the points, which is the seventieth's rule and still holds — the extra
   * point here is "and what does the theorem NOT say", because an `is` calling a
   * theorem cheap never says which direction it runs in.
   *
   * WHY IT WENT TO THE SAME SUBJECT AND NOT TO A TWENTY-FIRST, since the second
   * departure's answer does not automatically carry. That one could point at the
   * fourteen-departures argument and at a zero cost; this one costs a `links`
   * entry either way, so the cheapness argument is gone and the question had to
   * be re-answered on content. It is answered by what the material actually
   * needs: every verdict below rests on `groups`' three demands, its order of a
   * member and its six symmetries, and a subject boundary between a group and its
   * subgroups would put a file wall through the middle of one argument. The
   * subject's own `covers` said "no subgroups, no cosets, no Lagrange" and that
   * sentence is DISCHARGED rather than ignored — see that file's header for why a
   * decline that only LOCATES is revisable where one that argues a LAYER is not.
   *
   * ONE EDGE STRANDED, AND THIS AREA'S `links` GOES TO THREE. The node declared
   * `needs: ['groups', 'relations']`. `groups` is a concept of the host subject,
   * so that edge is an ordinary `prerequisite` there — the second that file holds.
   * `relations` is a concept of `relations-and-orders`, so it is the third entry
   * above, with the accounting on it. No filing could have avoided this: the two
   * `needs` sit in two different subjects, so one of them is stranded wherever the
   * node goes.
   *
   * THE ROOT SET HELD AT TWO WHILE A MEMBER TURNED OVER — a FOURTH distinct
   * behaviour in four consecutive promotions out of this area, after nothing, one
   * and two. The departing node was the only prerequisite of `group-homomorphisms`
   * anywhere, so that node inherits its place exactly; `rings` is untouched and
   * stays. One out, one in. A `length === 2` check written by the seventy-fifth
   * would have passed here while both its claims were half wrong, which is why
   * tests/atlas.mjs names the members and never the size.
   *
   * NOTHING ELSE IN THIS AREA NEEDED EDITING, and the check found one edge
   * pointing in. `group-homomorphisms` declares the departing node among its own
   * `needs`, so `composeAtlas` resolves it untouched — an edge is owned by the
   * node that DECLARES it. What moved is the gate at that end: it used to stop at
   * an empty node and now stops at a concept with material, which is a gate
   * SUBSTITUTING rather than lengthening, for the third departure running.
   *
   * NOTHING HANDED BACK AND NO SILENT LOSS. No `links` entry of this area or of
   * any other named `subgroups-and-cosets` or `relations` at either end before
   * this, so there was no duplicate to delete — the case where a promotion hands
   * an edge back and `composeAtlas` emits the same edge twice in silence. And no
   * `confusedWith`, no `exercises` and no `encompasses` on the departing node,
   * checked ON IT before the deletion rather than inferred from the suites passing
   * afterwards, and checked in the other direction too: no node and no concept
   * anywhere named it in any of the three. Those are the strandings `expandEdges`
   * turns into `interferes_with` and `encompasses` edges, which constrain
   * selection and credit rather than gating, so losing one leaves every suite
   * green.
   *
   * TWELVE NODES AND SEVEN OF HEADROOM, AND STILL NO `departed` ARRAY, for the
   * reading the first departure recorded: the floor counts
   * `nodes.length + (departed?.length ?? 0)`, absence reads as zero, and an area
   * seven clear of the literal has no use for the field. The deadline is
   * unchanged and is now three departures nearer: declare one when this area
   * reaches SIX.
   *
   * WHAT IT COST THE ARMATURE IS ONE SLOT, THE SECOND IN TWO PROMOTIONS, and the
   * seventy-fifth said in terms that it would be. The departing node WAS
   * Tellgrad's second anchor — the nesting slot — so a refill was forced rather
   * than weighed, and the third anchor's durability went with it, since
   * `group-homomorphisms` is this promotion's own arrival and now sits one step
   * above authored material. `authored` is unchanged at one, the concept having
   * joined a subject this region already claims. The refill is argued in
   * armature.ts, and so is the thing the next run inherits: two of the three slots
   * are now one step above material, which is the condition that file says to
   * re-read a `because` at rather than patch again.
   *
   * ── THE FOURTH DEPARTURE, AND IT IS THE FIRST TO COST THIS AREA NOTHING ──
   *
   * `group-homomorphisms` went at the seventy-seventh and is the fourth concept
   * of `operations-and-axioms`. TWELVE NODES BECOME ELEVEN. The rule the first
   * departure above states is unchanged and is why this is a deletion from the
   * array rather than a fill-in: `atlasProblems` rejects a map node whose id
   * collides with an authored concept, so the composed list would carry two
   * entries for the id, the shadowing copy would have no knowledge points, and
   * `isTeachable` would report a fully authored concept as unwritten.
   *
   * NO `links` ENTRY WAS OWED, which no previous departure from this area has
   * managed. The first owed two and the third owed one. The departing node
   * declared `needs: ['subgroups-and-cosets']` and that single endpoint is a
   * concept of the subject it joined — so the edge is an ordinary `prerequisite`
   * in `OPERATIONS_AND_AXIOMS.edges` and this array stays at THREE entries. An
   * authored ontology may name only concepts it contains, which is the whole
   * reason stranding is a question, and here the question does not arise.
   *
   * NOTHING WAS HANDED BACK, checked rather than assumed. A promotion can DELETE
   * a `links` entry as well as add one: an entry exists because its area owned
   * neither end, and if the promoted node lands in the same ontology as the far
   * end, that edge becomes an ordinary `needs` there and the entry must go, two
   * identical edges in the composed graph being something `composeAtlas` does not
   * notice. All three entries here were re-read against this node —
   * `functions-formally` and `isometries-and-symmetry` point at
   * `binary-operations`, `relations` points at `subgroups-and-cosets` — so no far
   * end is the departing node and none of the three moves.
   *
   * AND NO `confusedWith`, NO `exercises`, NO `encompasses` ON THE NODE, checked
   * ON IT before the deletion and in the other direction as well: nothing on the
   * map and nothing authored named it in any of the three. That check is the one
   * no suite performs. `expandEdges` turns `confusedWith` into an
   * `interferes_with` edge, which constrains SELECTION rather than gating, so
   * deleting a node with one silently frees the scheduler to introduce the two
   * most confusable concepts of a subject together while every suite stays green.
   *
   * ONE EDGE OUT OF THE DEPARTING NODE, AND IT RESOLVES UNTOUCHED.
   * `quotient-groups` — a node when this was written, and a concept of
   * `operations-and-axioms` since the seventy-eighth — declares
   * `needs: ['group-homomorphisms']` at its OWN end, and an edge is owned by the
   * node that declares it. So `composeAtlas` resolves it across the file boundary
   * with nothing moved, and the gate is SUBSTITUTED rather than lost.
   *
   * ELEVEN NODES AND SIX OF HEADROOM, AND STILL NO `departed` ARRAY. The floor
   * counts `nodes.length + (departed?.length ?? 0)` and absence reads as zero, so
   * the field is only for areas drained near the literal of five. The deadline the
   * seventy-sixth restated is now ONE departure away rather than three: declare
   * one when this area reaches SIX. A run taking two more nodes out of here
   * without writing it is the next way this area goes wrong.
   *
   * WHAT IT COST THE ARMATURE IS ONE SLOT, THE THIRD IN THREE PROMOTIONS, and the
   * seventy-sixth recorded its own refill as THIN precisely because this node was
   * one step from material and would take the slot straight back out. `authored`
   * is unchanged at one. The refill is argued in armature.ts.
   *
   * ── THE FIFTH DEPARTURE, AND THE FIRST ONE A PERSON ORDERED ───────────────
   *
   * `quotient-groups` is now the fifth concept of `operations-and-axioms`, and
   * ELEVEN NODES BECOME TEN. What is different about this one is not the shape —
   * the shape is the cheapest there is, for the third time in four departures —
   * but the authority. The four above were chosen by the promotion that made
   * them; this node was BLOCKED, by a clause in the host subject's own `covers`
   * declining normal subgroups and quotients "and with them the FIRST
   * ISOMORPHISM THEOREM", and eighteen consecutive runs declined to promote
   * anything rather than overturn it. A person overturned it on 2026-12-05 and
   * said what to write in its place, which is why the `covers` rewrite below is
   * narrower than an authoring run would have dared make it.
   *
   * WHAT THE RULING SAID, because a successor reading only this file would
   * otherwise re-derive it. The clause was WELL FORMED — it carried a real
   * layering argument and did not refuse its own promotion — so this is an
   * overturn on the merits rather than a repair of something ill formed. The
   * ground was that the host already ships every ingredient of the theorem: the
   * kernel as a subgroup, the members over one image value as a coset of it, and
   * |G| = |image| × |kernel|. Holding all three and declining only the sentence
   * that says those cosets themselves compose is a cut through the middle of one
   * argument, which is the move the seventy-seventh refused to make one layer
   * down. AND THE CEILING IS NOW FIXED rather than moved again: the boundary is
   * ONE OPERATION, stated once in the host's `covers`, and the ring clause is
   * what states it. A successor must not write a fresh clause declining whatever
   * sits above this — that instruction is the other half of the ruling and the
   * reason this promotion added no new decline to either file.
   *
   * NOTHING STRANDED, THE CHEAPEST SHAPE, FOR THE THIRD TIME IN FOUR. The
   * departing node declared `needs: ['group-homomorphisms']` and nothing else,
   * and that endpoint is a concept of the subject it joined — so the edge is an
   * ordinary `prerequisite` in `OPERATIONS_AND_AXIOMS.edges`, the fourth that
   * array holds, and no `links` entry was needed.
   *
   * NOTHING WAS HANDED BACK, checked rather than assumed, and the check is the
   * same one every departure from here has run: a `links` entry exists because
   * its area owned NEITHER end, so if the promoted node lands in the same
   * ontology as the far end that entry becomes an ordinary `needs` there and
   * must be DELETED, two identical edges in the composed graph being something
   * `composeAtlas` does not notice. All three entries were re-read against this
   * node — `functions-formally` and `isometries-and-symmetry` point at
   * `binary-operations`, `relations` points at `subgroups-and-cosets` — so no
   * far end is the departing node and `links` stays at three.
   *
   * AND NO `confusedWith`, NO `exercises`, NO `encompasses` ON THE NODE, checked
   * ON it before deletion and in the other direction too: nothing on the map and
   * nothing authored named it in any of the three. That is the check no suite
   * performs, because `expandEdges` turns `confusedWith` into an
   * `interferes_with` edge which constrains SELECTION rather than gating — so
   * deleting a node carrying one frees the scheduler to introduce the two most
   * confusable concepts of a subject together while every suite stays green.
   *
   * TWO EDGES OUT OF THE DEPARTING NODE, AND BOTH RESOLVE UNTOUCHED — the first
   * departure from here to have more than one. `group-actions` declares
   * `needs: ['quotient-groups', 'counting-principles']` and `galois-theory`
   * declares `needs: ['field-extensions', 'quotient-groups']`, both at their OWN
   * end, and an edge is owned by the node that declares it. So `composeAtlas`
   * resolves both across the file boundary with nothing moved, and each gate is
   * SUBSTITUTED rather than lost: both used to stop at an empty node and now
   * stop at a concept with material.
   *
   * THE ROOT SET HELD AT TWO WHILE A MEMBER TURNED OVER, for the THIRD
   * consecutive departure from this area. The departing node was the only
   * in-area prerequisite of `group-actions`, so that node inherits the place
   * exactly; `rings` is untouched and stays. One out, one in — and the size has
   * now been unchanged across three departures while the membership turned over
   * twice, which is why tests/atlas.mjs asserts the names.
   *
   * TEN NODES AND FIVE OF HEADROOM, AND STILL NO `departed` ARRAY. The floor
   * counts `nodes.length + (departed?.length ?? 0)` and absence reads as zero,
   * so the field is only for areas drained near the literal of five, and the
   * deadline the fifty-first set is unchanged: declare one at SIX. That is FOUR
   * departures away rather than one, the figure the seventy-seventh left having
   * been wrong about its own arithmetic — eleven nodes is five above six, not
   * one. Recorded because the wrong number is the kind a successor acts on.
   *
   * WHAT IT COST THE ARMATURE IS ONE SLOT, THE FOURTH IN FOUR PROMOTIONS, and
   * this one is the NESTING slot — `quotient-groups` was Tellgrad's second
   * anchor. `authored` is unchanged at one for the fourth time. The refill is
   * `ideals-and-quotient-rings` and it is argued in armature.ts, where the
   * durability argument turns on the ring clause the same ruling DECLINED to
   * overturn.
   *
   * ── THE SIXTH DEPARTURE: `group-actions`, AT THE SEVENTY-NINTH ────────────
   *
   * TEN NODES BECOME NINE, and the node is now the whole of the fifth concept of
   * `operations-and-axioms` in lib/concepts/ontology-structure.ts. The rule that
   * forces a MOVE rather than a fill-in is stated at the head of this area's
   * first departure above and has not changed: `atlasProblems` rejects a map
   * node whose id collides with an authored concept, and the shadowing copy
   * carries no knowledge points, so leaving the node here would make a fully
   * authored concept report itself as unwritten.
   *
   * ONE STRANDED EDGE, AND THIS AREA'S FOURTH `links` ENTRY. The departing node
   * declared `needs: ['quotient-groups', 'counting-principles']`. The first is a
   * concept of the subject it joined, so that edge is an ordinary `prerequisite`
   * in `OPERATIONS_AND_AXIOMS.edges`. `counting-principles` is a concept of
   * `counting-and-arrangements`, and an authored ontology may name only concepts
   * it contains — naming it there is exactly what `ontologyProblems` reports as
   * an unknown endpoint — so it is the fourth entry below, filed with the area
   * that OWNED the departing node rather than with the subject holding the far
   * end. BOTH ENDS ARE AUTHORED, so it gates from the moment it exists, which is
   * the unusual case for a stranded edge and the same as the third entry's.
   *
   * THE HOST WAS A TIE AT ONE STRANDED EDGE, broken by the seventy-fourth's
   * area-root argument rather than by the cost rule. `counting-and-arrangements`
   * holds `counting-principles` and `operations-and-axioms` holds
   * `quotient-groups`, so each host strands exactly one. What decided it is that
   * every remaining node of this area stands on the `operations-and-axioms`
   * chain, and `finite-group-classification` names the departing node as its
   * ONLY prerequisite: filed into a counting subject, the next departure from
   * here would have stranded an edge back across a subject boundary, and so
   * would the one after it. The argument is argued in full in that file's header,
   * with the host sweep that preceded it — `counting-and-arrangements` has never
   * written a sentence claiming orbit counting, and silence is not a host.
   *
   * TWO EDGES INTO THE DEPARTING NODE, BOTH DECLARED AT THEIR OWN END, so both
   * resolve untouched: `finite-group-classification` declares
   * `needs: ['group-actions']` and `representation-theory` declares
   * `needs: ['group-actions', 'spectral-theorem']`. An edge is owned by the node
   * that DECLARES it, so `composeAtlas` carries both across the file boundary
   * with nothing moved, and each gate is SUBSTITUTED rather than lost — both
   * used to stop at an empty node and now stop at a concept with material.
   *
   * AND THE DEPARTURE YIELDS TWO ARRIVALS, THE FIRST TIME THIS AREA HAS PRODUCED
   * TWO. Both of the nodes above become READY, because the departing node was
   * `finite-group-classification`'s only prerequisite and
   * `representation-theory`'s only unwritten one, `spectral-theorem` having been
   * authored at the fifty-seventh. The fifty-seventh's own group in
   * tests/atlas.mjs recorded that `representation-theory` was the one of
   * `spectral-theorem`'s three dependents that did NOT arrive then, and named
   * this node as the reason; that debt is paid here, which is why that group had
   * to be restated rather than left to redden.
   *
   * THE ROOT SET GREW, FROM TWO TO THREE, AND THAT IS THE FIRST TIME ITS SIZE
   * HAS MOVED SINCE THE SECOND DEPARTURE. Three consecutive departures held it
   * at two while a member turned over, and this one does not: the departing node
   * had TWO dependents in this area where every predecessor had one, so BOTH
   * lose their last in-area prerequisite and both become roots. One out, two in.
   * The roots are now `finite-group-classification`, `representation-theory` and
   * `rings`.
   *
   * THIS PARAGRAPH SAID "HELD AT TWO" UNTIL A TEST CONTRADICTED IT, which is
   * worth recording rather than quietly correcting. The three departures before
   * this one all held, the mechanism looked identical from the departing node's
   * side, and the second dependent is only visible from
   * `representation-theory`'s own `needs` — where the OTHER prerequisite sits
   * outside this area and so was never gating in-area at all. A reader checking
   * "did the root set hold?" from the departure alone gets the wrong answer; the
   * only reliable check is to recompute `roots(areaOntology(...))`. That is the
   * named-membership rule arriving from its other side: tests/atlas.mjs asserts
   * the NAMES, so a size that moved was caught, where a `length === 2` would
   * have passed three times and then at last failed on the one departure where
   * it was not merely stale.
   *
   * NINE NODES AND FOUR OF HEADROOM, AND STILL NO `departed` ARRAY. The floor
   * counts `nodes.length + (departed?.length ?? 0)` and absence reads as zero,
   * so the field is only for areas drained near the literal of five, and the
   * deadline the fifty-first set is unchanged: declare one at SIX. That is THREE
   * departures away, not four — the seventy-eighth's figure of four was right at
   * ten nodes and this departure spends one of them.
   *
   * NO `confusedWith`, NO `exercises` AND NO `encompasses` ON THE DEPARTING
   * NODE, read off the node before it was deleted rather than inferred from the
   * suites passing afterwards. `expandEdges` turns those three into
   * `interferes_with` and `encompasses` edges, which constrain SELECTION and
   * credit rather than gating, so deleting a node that declared one destroys an
   * edge with every suite still green. Checked in the other direction too: no
   * node anywhere named this one in any of the three.
   *
   * NOTHING WAS HANDED BACK. All three existing `links` entries were re-read
   * against the departing node: `functions-formally` and `isometries-and-
   * symmetry` point at `binary-operations` and `relations` points at
   * `subgroups-and-cosets`, so no far end is this node and none of the three
   * becomes an ordinary `needs` in the subject it joined. That case is real and
   * no test catches it — `composeAtlas` would produce the same edge twice and
   * say nothing.
   *
   * AND IT COST THE ARMATURE NOTHING, which is the first departure from this
   * area in five to pay no refill bill. `group-actions` is an anchor nowhere:
   * armature.ts weighed it for Tellgrad's nesting slot twice and it lost both
   * times on the same ground, that a group ACTING is its effect outward where
   * that clause is about what sits within. `authored` is unchanged at one for
   * the fifth time, the three anchors are untouched, and all three still stand
   * behind `rings`.
   *
   * ── THE SEVENTH DEPARTURE: `finite-group-classification`, AT THE EIGHTIETH ─
   *
   * NINE NODES BECOME EIGHT, and the node is now the whole of the SEVENTH
   * concept of `operations-and-axioms` in lib/concepts/ontology-structure.ts.
   * The rule that forces a MOVE rather than a fill-in is stated at the head of
   * this area's first departure above and has not changed: `atlasProblems`
   * rejects a map node whose id collides with an authored concept, and the
   * shadowing copy carries no knowledge points, so leaving the node here would
   * make a fully authored concept report itself as unwritten.
   *
   * ZERO STRANDED EDGES, AND THIS AREA'S `links` IS UNTOUCHED AT FOUR. The
   * departing node declared `needs: ['group-actions']` and nothing else, and
   * that concept is in the subject this node joined, so the edge is an ordinary
   * `prerequisite` in `OPERATIONS_AND_AXIOMS.edges`. No departure from this area
   * has cost nothing before — the seventy-fifth's run of free departures ended
   * at the seventy-sixth and every one since has paid at least one entry. A
   * reader should not take the cheapness as a trend: it is a fact about where
   * this one node's single prerequisite happened to live, and the OTHER arrival
   * of the seventy-ninth, `representation-theory`, would have cost a fifth entry
   * for `spectral-theorem`.
   *
   * THE DEPARTURE YIELDS NO ARRIVAL, which is the first time that has happened
   * here, and it is why the root set SHRINKS rather than substituting. The node
   * had ZERO dependents anywhere on the map — checked in the composed graph
   * rather than inferred from this area's nodes, since a dependent in another
   * area would be invisible from here, which is the trap the seventy-ninth
   * recorded after its own root-set paragraph came out wrong. So nothing became
   * ready and nothing lost a prerequisite. THE ROOTS ARE NOW
   * `representation-theory` AND `rings`, two where they were three, and the
   * shrink is the plain case the named-membership rule exists for: both
   * survivors were already roots and the third simply left, so a `length`
   * check could not tell this from a turnover. Recomputed with
   * `roots(areaOntology(...))` and asserted by NAME in tests/atlas.mjs.
   *
   * AND THE ONE NODE LEFT OFF THIS AREA'S RING CHAIN IS OUTSIDE THE HOST
   * SUBJECT'S BOUNDARY, which is the thing a successor most needs from this
   * block. `representation-theory` is the last dependent of `group-actions`, so
   * on dependency alone it looks like the eighty-first promotion. It is not
   * available: its own node text says LINEAR ALGEBRA answers what the group
   * axioms cannot, and `operations-and-axioms` ships a ONE OPERATION boundary,
   * a vector space being a second operation. So this area's remaining eight
   * nodes are the ring chain plus one node whose only plausible host declines
   * it, and a promotion out of here next needs either the ring clause overturned
   * — which the 2026-12-05 ruling expressly DECLINED to do — or a twenty-first
   * subject founded. Both are a person's call and neither is a run's.
   *
   * NO `confusedWith`, NO `exercises` AND NO `encompasses` ON THE DEPARTING
   * NODE, read off the node before it was deleted rather than inferred from the
   * suites passing afterwards. `expandEdges` turns those three into
   * `interferes_with` and `encompasses` edges, which constrain SELECTION and
   * credit rather than gating, so deleting a node that declared one destroys an
   * edge with every suite still green. Checked in the other direction too: no
   * node anywhere named this one in any of the three.
   *
   * NOTHING WAS HANDED BACK. All four `links` entries were re-read against the
   * departing node: `functions-formally` and `isometries-and-symmetry` point at
   * `binary-operations`, `relations` at `subgroups-and-cosets`, and
   * `counting-principles` at `group-actions`. No far end is this node, so none
   * of the four becomes an ordinary `needs` in the subject it joined. That case
   * is real and no test catches it — `composeAtlas` would produce the same edge
   * twice and say nothing.
   *
   * AND IT COST THE ARMATURE NOTHING, the SECOND departure from here in a row
   * to pay no refill. `finite-group-classification` is an anchor nowhere.
   * Tellgrad's three slots hold `fields`, `quotient-groups` and `galois-theory`,
   * two of which stand behind `rings`, so the refill arithmetic armature.ts
   * records is untouched by this promotion.
   *
   * EIGHT NODES AND THREE OF HEADROOM, AND STILL NO `departed` ARRAY. The floor
   * counts `nodes.length + (departed?.length ?? 0)` and absence reads as zero,
   * so the field is only for areas drained near the literal of five, and the
   * deadline the fifty-first set is unchanged: declare one at SIX. That is TWO
   * departures away — and per the paragraph above, neither of them is a
   * promotion a run may make on its own initiative.
   */
  links: [
    // ── from number theory ──
    /*
     * The one edge the departing node declared that had nowhere else to go.
     *
     * It GATES immediately and for real, which most `links` entries do not:
     * they are usually written while the far end is still an unwritten node and
     * constrain nothing until somebody authors it. Both ends have material, so
     * `gatingPrerequisitesOf('division-algorithm')` on the composed atlas
     * returns this alongside `divisibility`, and a learner cannot be shown the
     * uniqueness argument until the four shapes of proof are strong.
     *
     * The direction is worth checking against the material rather than taken on
     * trust, because `proof-techniques` leans the other way in its own prose.
     * That concept's third knowledge point uses "dividing by 3 leaves exactly
     * one of three remainders", which is an INSTANCE of what this edge's `to`
     * establishes in general — and ontology-proof.ts says so explicitly, uses
     * the instance only, and refuses the general form precisely because the map
     * puts it above. So the gate runs upward and the prose runs downward, and
     * both are right: the general theorem rests on knowing how to argue, and one
     * instance of it can be checked by hand before the theorem exists.
     * tests/atlas.mjs asserts that pairing by hand, since a circularity between
     * a gate and a citation is not a shape any walk detects.
     */
    {
      from: 'proof-techniques',
      to: 'division-algorithm',
      because:
        'Existence needs the least leftover to be reachable and uniqueness is a direct argument '
        + 'about the difference of two candidate remainders, so the claim cannot be stated — '
        + 'never mind believed — by somebody who has not met an argument about an arbitrary '
        + 'member. The concept below supplies one instance of the conclusion and this supplies '
        + 'the method the general statement needs.',
    },
    /*
     * THE SIXTY-FIRST PROMOTION'S TWO, AND THEY ARE TWO BECAUSE THE DEPARTING
     * NODE'S `needs` SPLIT NOWHERE.
     *
     * `modular-arithmetic` declared `needs: ['euclidean-algorithm', 'relations']`
     * and was authored into a NEW subject holding neither, so both edges are
     * here. The usual pattern is one entry per departure, because the departing
     * node usually has one `needs` pointing into the subject below it; this node
     * had two pointing into two different subjects, and the subject that took it
     * is a third. ontology-counting.ts met the same shape and its comment is the
     * one to read: "one edge per step" was always a fact about chains rather
     * than about promotions.
     *
     * BOTH GATE IMMEDIATELY AND FOR REAL, which is unusual enough to be worth
     * stating. A `links` entry is normally written while the far end is still an
     * unwritten node and constrains nothing until somebody authors it. Here both
     * far ends have material and so does the near end, so
     * `gatingPrerequisitesOf('modular-arithmetic')` on the composed atlas
     * returns both of these names and a learner is not shown the arithmetic on
     * remainders until the algorithm that produces a gcd and the classes it
     * works on are both strong. The entry above gates for real as well, which
     * makes this area the only one whose whole `links` list does.
     *
     * The DIRECTION of both is the same way round and is worth checking against
     * the material rather than taken on trust, since `relations` leans the other
     * way in its own prose: its third knowledge point partitions the numbers 1
     * to 12 by congruence mod 3, which is an INSTANCE of the thing this edge's
     * `to` is about. Same pairing as the entry above — the gate runs upward and
     * the citation runs downward, and both are right.
     */
    {
      from: 'euclidean-algorithm',
      to: 'modular-arithmetic',
      because:
        'The gcd is what decides whether a factor may be cancelled from a congruence — the '
        + 'conclusion survives modulo m ÷ gcd(c, m), so it survives at m exactly when that gcd '
        + 'is 1 — and the concept below is where a gcd comes from by three divisions rather '
        + 'than by a factorisation. Its Bézout identity is also the method the node directly '
        + 'above this one needs, so the dependence deepens rather than being spent here.',
    },
    {
      from: 'relations',
      to: 'modular-arithmetic',
      because:
        'Arithmetic on remainders is arithmetic on the CLASSES of an equivalence relation, and '
        + 'the concept below is where a learner meets a class, a partition and the three '
        + 'shortfalls that have to be zero before either exists. Its own third knowledge point '
        + 'already partitions the numbers 1 to 12 by congruence mod 3 and names the three '
        + 'classes; what it never does is add or multiply two of them, which is exactly what '
        + 'rests on it here.',
    },
    /*
     * THE SEVENTY-FIRST PROMOTION'S ONE, WHICH ENDS THE THREE-ENTRY RUN THE
     * SEVENTIETH SAID WOULD END.
     *
     * `fermat-euler` declared `needs: ['chinese-remainder', 'exponent-rules']`
     * and went into the subject holding the first, so only the second is here.
     * The usual pattern, resumed after two departures that stranded nothing:
     * one entry per `need` pointing outside the host subject.
     *
     * IT GATES IMMEDIATELY AND FOR REAL, so this area's whole `links` list still
     * does — a property the sixty-first's note claimed and which a fourth entry
     * is the first chance to break. Both ends have material, so
     * `gatingPrerequisitesOf('fermat-euler')` on the composed atlas returns this
     * name alongside `chinese-remainder`, and a learner is not shown the
     * exponent reduction until the law that splits a power is strong.
     *
     * THE DIRECTION IS WORTH CHECKING AGAINST THE MATERIAL rather than taken on
     * trust, because this is the one entry in the list whose far end leans
     * nowhere at all. `exponent-rules` does not mention a modulus; its laws are
     * stated over the integers, and nothing in it is an instance of anything
     * here. So unlike the three entries above — each of which had a prose
     * citation running the opposite way to the gate, and each of which needed
     * that pairing asserted by hand — this one is a plain one-way dependence.
     * That is the easier case and it is recorded as such, because "no citation
     * runs the other way" is a fact a later reader would otherwise have to
     * re-establish by reading another subject.
     *
     * WHAT CANNOT BE SAID HERE is that the concept EXERCISES the law it rests on,
     * which it plainly does: the fourth knowledge point's whole move is
     * a^(qφ+r) = (a^φ)^q · a^r. `links` hard-codes `kind: 'prerequisite'`, so a
     * credit edge between two authored concepts of different subjects is
     * expressible nowhere in this build — the gap atlas-structures.ts records for
     * `interferes_with` one entry down, met again for `encompasses`. The
     * consequence is concrete rather than theoretical: a learner who has just
     * reduced an exponent modulo φ(n) gets no credit against the exponent law
     * they used to do it, and will be re-drilled on it as though untouched.
     */
    {
      from: 'exponent-rules',
      to: 'fermat-euler',
      because:
        'Reducing an exponent is the law a^(m+k) = a^m · a^k used in the one direction that '
        + 'does work modulo n, and a learner who does not hold that law has no way to see why '
        + 'the reduction is legitimate rather than a rule to be trusted. Writing '
        + 'e = qφ(n) + r and then a^e = (a^φ(n))^q · a^r is the entire content of the step; '
        + 'Euler\'s theorem only supplies the 1 that the first factor collapses to. So the '
        + 'concept below is what makes the shortcut an argument, and without it the headline '
        + '"exponents live modulo φ(n)" is a slogan with nothing under it.',
    },
    /*
     * THE SEVENTY-SECOND PROMOTION'S ONE, AND THE LAST ENTRY THIS LIST CAN GAIN
     * FROM A DEPARTURE — because there is no departure left to take.
     *
     * `diophantine-equations` declared `needs: ['chinese-remainder', 'pythagoras']`
     * and went into the subject holding the first, so only the second is here:
     * the same shape as the entry above, one entry per `need` pointing outside
     * the host subject. The seventieth predicted this cost two promotions in
     * advance and the seventy-first paid the first half of it.
     *
     * IT GATES IMMEDIATELY AND FOR REAL, so the claim that this area's WHOLE
     * `links` list does has now survived a fifth entry. Both ends have material,
     * so `gatingPrerequisitesOf('diophantine-equations')` returns this name
     * alongside `chinese-remainder`, and a learner is not shown the
     * parametrisation of integer solutions until the geometry of a² + b² = c² is
     * strong.
     *
     * THE DIRECTION IS THE OPPOSITE CASE TO THE ENTRY ABOVE, which is why it is
     * worth a sentence rather than a shrug. That one was recorded as the easy
     * case — `exponent-rules` cites nothing up here, so the dependence is plainly
     * one-way. This one has a citation running the other way and it is harmless:
     * `pythagoras` is about a relation between three LENGTHS, and the integer
     * triples are an aside there if they appear at all, whereas the third
     * knowledge point above is entirely about which triples of INTEGERS satisfy
     * it and parametrises them. So the gate runs upward and nothing of substance
     * runs downward — the pairing the three oldest entries in this list needed
     * asserted by hand is not needed here, and saying which of the two shapes an
     * entry is saves the next reader a trip into another subject.
     *
     * WHAT CANNOT BE SAID HERE is again the credit, and this is the second
     * consecutive entry to record the same gap: the third knowledge point above
     * uses a² + b² = c² in every one of its five subgoals, so it plainly
     * EXERCISES the concept below, and `links` hard-codes `kind: 'prerequisite'`
     * so no `encompasses` edge between two authored concepts of different
     * subjects is expressible in this build. A learner who has just checked
     * 441 + 400 = 841 gets no credit against the theorem that says why that
     * matters.
     */
    {
      from: 'pythagoras',
      to: 'diophantine-equations',
      because:
        'The concept above spends a whole knowledge point on which triples of integers satisfy '
        + 'a² + b² = c², and a learner who does not hold that relation has nothing for the '
        + 'parametrisation to be a parametrisation OF — m² − n², 2mn, m² + n² is three '
        + 'expressions with no reason to be interesting until the sum of the first two squares '
        + 'being the third square is a fact that means something. The dependence is on the '
        + 'theorem and not on the topic: the point\'s second subgoal checks '
        + '441 + 400 = 841 = 29², which is the concept below\'s own claim at one binding, and '
        + 'its fifth subgoal rules out two odd legs by comparing c² against the squares modulo '
        + '4 — an argument about the hypotenuse that presupposes there IS a hypotenuse. Taken '
        + 'the other way round the learner meets integer solutions of an equation whose '
        + 'geometric content they have not met, which makes the triples a numerical curiosity '
        + 'rather than the answer to a question somebody asked.',
    },
    /*
     * `primitive-roots` needed two concepts and joined the subject holding the
     * other, so this is the one that had nowhere else to go. Both ends have
     * material, so it gates from the moment it exists.
     *
     * It carries the gate and cannot carry the credit. Reading a discrete
     * logarithm exercises the definition below, and `links` holds only
     * prerequisites, which is the gap the two entries above record.
     */
    {
      from: 'logarithm-definition',
      to: 'primitive-roots',
      because:
        'A discrete logarithm is the concept below asked about classes: "which exponent gives '
        + 'this?" is the same question, and somebody who does not already read a logarithm as an '
        + 'exponent has no question for the last point above to answer. The contrast needs it too. '
        + 'The concept below finds log₂(32) by climbing, because powers of 2 only grow; the '
        + 'powers of 2 modulo 13 do not, and losing that guide is what makes the search hard.',
    },
    // ── from abstract algebra ──
    {
      from: 'functions-formally',
      to: 'binary-operations',
      because:
        'An operation on S IS a function, with the ordered pairs of S as its domain and S '
        + 'itself as its codomain — so the two demands the authored concept opens on are that '
        + 'function\'s totality and its codomain, and its count of the operations a '
        + 'three-member set admits is this prerequisite\'s own one-choice-per-input counting '
        + 'applied to a domain of nine pairs.',
    },
    {
      from: 'isometries-and-symmetry',
      to: 'binary-operations',
      because:
        'Composing the symmetries of a figure is the motivating example the four demands are '
        + 'abstracted from, and `plane-geometry` declines the abstraction in its own `covers` '
        + 'rather than merely omitting it. It is also the one place the authored concept '
        + 'exhibits a law on something other than a formula: composition of maps is '
        + 'associative for every three, and two reflections in mirrors at 60° compose one way '
        + 'to one rotation and the other way to its opposite.',
    },
    /*
     * THE THIRD ENTRY, AND THE FIRST THIS AREA HAS OWED FOR A NODE OTHER THAN
     * `binary-operations`. The seventy-sixth authored `subgroups-and-cosets`,
     * which declared `needs: ['groups', 'relations']`. `groups` is a concept of
     * the subject it joined, so that edge is an ordinary `prerequisite` in
     * `OPERATIONS_AND_AXIOMS.edges`; `relations` is a concept of
     * `relations-and-orders`, and an authored ontology may name only concepts it
     * contains, so naming it there is what `ontologyProblems` reports as an
     * unknown endpoint. Hence this entry, filed with the area that OWNED the
     * departing node rather than with the subject holding the far end.
     *
     * BOTH ENDS ARE AUTHORED, SO IT GATES. That is worth stating because it is
     * not the usual case for a stranded edge: most point at a node still on the
     * map and constrain nothing until it is written, which is exactly why they
     * are easy to drop. This one is live from the moment it exists.
     *
     * THE SEVENTY-FIFTH'S RUN OF FREE DEPARTURES THEREFORE ENDED HERE, and it
     * predicted that too — "whichever is taken next strands one edge" is the
     * shape `number-theory` recorded twice above, arriving in this area. The cost
     * is a fact about where the node's prerequisites live and not about the
     * filing: there is no subject that could have taken this node and stranded
     * nothing, since its two `needs` sit in two different ones.
     */
    {
      from: 'relations',
      to: 'subgroups-and-cosets',
      because:
        'A coset is a CLASS. "Lies in the same coset" is an equivalence relation, and the '
        + 'authored concept takes from this prerequisite exactly what an equivalence relation '
        + 'gives — that its classes cover the set and do not overlap, which is what a partition '
        + 'is — and re-derives none of it. The prerequisite also supplies the contrast the '
        + 'second point turns on: it states in terms that classes may be UNEVEN, setting a cut '
        + 'of twelve members into 5, 4 and 3 beside three classes of 4 as an equally good '
        + 'partition. So the thing a group adds is that its blocks are forced equal, and that '
        + 'is the whole reason the number of them can be got by dividing.',
    },
    /*
     * THE FOURTH ENTRY, OWED BY THE SEVENTY-NINTH'S `group-actions`. The filing
     * argument is in the departure block above; what belongs here is what the
     * authored concept actually takes from the far end, which is more than a
     * citation.
     */
    {
      from: 'counting-principles',
      to: 'group-actions',
      because:
        'BURNSIDE\'S LEMMA IS A COUNTING ARGUMENT, and the counting is this prerequisite\'s. '
        + 'The authored concept\'s third point acts on the COLOURINGS of a figure rather than '
        + 'on the figure, and the size of that set is the product rule: three vertices each '
        + 'taking either colour independently is 2 × 2 × 2. The same rule, applied once per '
        + 'CYCLE, is what makes the fixed-point count computable at all — a colouring survives '
        + 'g exactly when it is constant on each cycle of g, so the count is the number of '
        + 'colours raised to the number of cycles, one free choice per cycle. Without the '
        + 'product rule the lemma would have a divisor and no dividend. '
        + 'AND THE PREREQUISITE\'S OWN BOUNDARY BOUNDS WHAT THE DEPENDENT MAY CITE, which is '
        + 'worth recording because an earlier draft of this entry got it wrong. The obvious '
        + 'second citation is the answer: the ten three-colourings up to symmetry are the '
        + 'choices of three colours from three with repetition and without order. That count '
        + 'is NOT this prerequisite\'s — its `covers` leaves out "COUNTING WITH REPETITION" '
        + 'in terms, holding that the unordered case is a re-encoding rather than a choice. So '
        + 'the authored concept checks its ten by partitioning them instead, 3 + 6 + 1, and '
        + 'cites this prerequisite for the product rule alone.',
    },
    /*
     * THE FIFTH AND SIXTH ENTRIES, OWED BY THE EIGHTY-FIRST'S `rings`, AND THE
     * FIRST TIME ONE DEPARTURE OWED TWO. The filing argument is in the departure
     * block below; what belongs here is what the authored concept takes from
     * each far end.
     *
     * Both ends of both are authored, so both GATE from the moment they exist.
     * That is still not the usual case for a stranded edge — most point at a node
     * still on the map and constrain nothing until it is written — and it is the
     * second departure running to be in the live case, the fourth entry above
     * being the first.
     */
    {
      from: 'groups',
      to: 'rings',
      because:
        'THE ADDITIVE HALF OF A RING IS THIS PREREQUISITE, TAKEN WHOLE AND NOT REBUILT. A ring '
        + 'is a set whose addition makes it an abelian group, and the authored concept checks '
        + 'that demand on three candidates by reading this prerequisite\'s four off them rather '
        + 'than re-deriving anything — which is why its first worked example can report that '
        + 'the additive half separates none of the three and move straight to the second '
        + 'operation. Two further pieces are load-bearing rather than merely cited. THE '
        + 'CANCELLATION THAT DERIVES 0·a = 0 is this prerequisite\'s inverses and nothing else: '
        + '0·a = 0·a + 0·a is turned into 0·a = 0 by adding an additive inverse, a move the '
        + 'multiplication cannot offer, and the asymmetry between the two operations first shows '
        + 'up there as a method rather than as a definition. AND THE REASON COMMUTATIVITY IS '
        + 'LEFT OFF is this prerequisite\'s own reason reused — it declines to demand '
        + 'commutativity because the symmetries of a figure fail it, and the authored concept '
        + 'makes that same move twice, dropping commutativity to keep the 2×2 matrices and '
        + 'dropping multiplicative inverses to keep the integers. THE THIRD POINT CLOSES THE '
        + 'CIRCLE ON THIS PREREQUISITE: the units of a ring are shown to satisfy its demands, '
        + 'and the unit group of the 2×2 matrices over ℤ/2 is shown to BE the six symmetries '
        + 'this prerequisite works in, every rearrangement of three vertices realised. So the '
        + 'edge is not only a gate but the thing the top of the authored concept is about.',
    },
    {
      from: 'polynomial-arithmetic',
      to: 'rings',
      because:
        'THE DEGREE LAW IS WHAT IDENTIFIES ONE OF THE THREE UNIT GROUPS, and it is this '
        + 'prerequisite\'s. deg(fg) = deg f + deg g is taken as given and used to settle a '
        + 'question no counting could reach: ℚ[x] is infinite, so its units cannot be '
        + 'enumerated, and fg = 1 forces deg f + deg g = 0, which with no negative degrees '
        + 'available makes both 0 — so the units are exactly the nonzero constants and x has no '
        + 'inverse however much room there is. The same law supplies the second claim of that '
        + 'subgoal, that ℚ[x] has no zero divisors, since degrees adding presumes the leading '
        + 'coefficients multiply to something nonzero. The authored concept also needs this '
        + 'prerequisite for the bare fact that the polynomials over a field are CLOSED under '
        + 'both operations, which is what lets them stand beside the integers and the matrices '
        + 'as a third example of the same kind of object. AND THE PREREQUISITE\'S OWN BOUNDARY '
        + 'BOUNDS WHAT THE DEPENDENT MAY CITE. Its `covers` is real coefficients in one '
        + 'variable through partial fractions, so polynomial DIVISION with remainder is '
        + 'available and irreducibility is not — the authored concept therefore stops at which '
        + 'polynomials are units and says nothing about which are irreducible, that being '
        + '`polynomial-rings`, a later concept of the same subject.',
    },
    /*
     * THE SEVENTH ENTRY, OWED BY THE EIGHTY-SECOND'S `ideals-and-quotient-rings`.
     * The filing argument is in the third departure block below; what belongs
     * here is what the authored concept takes from the far end, which in this
     * case is a result it does not re-derive and a COUNT it does not recompute.
     *
     * IT IS THE ONLY ENTRY ON THIS LIST WHOSE DEPARTING NODE ALSO OWED A CREDIT
     * EDGE TO THE SAME FAR END, and that edge is absent because it is
     * inexpressible — `composeAtlas` hard-codes `kind: 'prerequisite'` here, so
     * this list carries the gate and cannot carry the credit. Do not read the
     * single entry as the whole relationship; the departure block says what is
     * missing and tests/atlas.mjs asserts it with its reason.
     */
    {
      from: 'modular-arithmetic',
      to: 'ideals-and-quotient-rings',
      because:
        'ℤ/n IS THE QUOTIENT, SO THE PREREQUISITE IS THE AUTHORED CONCEPT\'S FIRST EXAMPLE AND '
        + 'NOT A CITATION. Two pieces are load-bearing. THE WELL-DEFINEDNESS IS ALREADY PROVED '
        + 'THERE: that concept establishes that congruence respects + and ×, in the form '
        + 'ab − a\'b\' = b(a − a\') + a\'(b − b\'), and calls the consequence a licence to replace '
        + 'either number by any other in its class before operating. That IS the condition the '
        + 'authored concept derives for a general ideal, so the general construction arrives with '
        + 'its first instance already checked rather than needing one built. AND THE COUNT '
        + 'm ÷ gcd(c, m) IS TAKEN WHOLE: the prerequisite computes it as the number of distinct '
        + 'entries in row c of the multiplication table and states the case outright — '
        + 'multiplying by 8 mod 12 lands only on {0, 4, 8}, three classes — and the authored '
        + 'concept recomputes nothing, adding only that the set being counted is closed under '
        + 'addition and absorbs the whole ring, which is to say that it is a PRINCIPAL IDEAL. '
        + 'The same concept\'s "row c contains a 1 exactly when c can be cancelled" becomes '
        + '"(c) is the whole ring exactly when c is a unit". The third point leans on it once '
        + 'more, for the fact that a class is a unit exactly when it is coprime to the modulus, '
        + 'which is what makes the non-units of ℤ/pᵏ nameable as the multiples of p. '
        + 'AND THE PREREQUISITE\'S OWN BOUNDARY BOUNDS WHAT THE DEPENDENT MAY CITE. Its subject '
        + 'puts "exponents living modulo φ(n)" in `fermat-euler`, four nodes up its own area and '
        + 'unwritten, so the totient as a FUNCTION is not available — the authored concept '
        + 'therefore counts the units of ℤ/pᵏ as everything outside one ideal, pᵏ − pᵏ⁻¹, and '
        + 'never as a value of φ. That is not a workaround: counting the complement of an ideal '
        + 'is the claim the concept is making, and the arithmetic coinciding with φ(pᵏ) is a '
        + 'coincidence of this one case.',
    },
    /*
     * Owed by `polynomial-rings`. Like the entry above it, this one stands where the
     * node also declared a CREDIT edge to the same far end, and carries only the gate.
     */
    {
      from: 'polynomial-division',
      to: 'polynomial-rings',
      because:
        'The long division is taken whole and not taught again. What the authored concept adds is '
        + 'which coefficients it works over: it reads the method for the one step that needs an '
        + 'inverse, and finds that any field will do and that ℤ will not. The Euclidean algorithm, '
        + 'the test that a root gives a factor of degree 1, and the remainders that make up the '
        + 'field with pᵈ members are all that same division, used again.',
    },
    /*
     * Owed by `field-extensions`. Both ends are authored, so it gates now.
     */
    {
      from: 'basis-and-dimension',
      to: 'field-extensions',
      because:
        'The degree of an extension IS a dimension, so without a basis there is no number to '
        + 'state. The authored concept checks spanning and independence of 1, α, …, αᵈ⁻¹, gets the '
        + 'product rule for a tower by multiplying two bases, and counts a finite field by its '
        + 'coordinates. What changes is where the scalars come from: a smaller field, which may be '
        + 'ℚ or ℤ/p, in place of the real numbers.',
    },
  ],
  /*
   * `field-extensions` followed on 2026-12-28 and the area is at SEVEN live nodes:
   * two more can leave before the five-node floor. What follows was written before.
   *
   * `polynomial-rings` followed on 2026-12-26, from the algebra half, and the merged
   * area is at EIGHT live nodes: three more can leave before the five-node floor.
   *
   * AN EIGHTH HAS GONE SINCE THE NOTE BELOW WAS WRITTEN, because the merge of
   * 2026-12-25 answered the question it ends on. `primitive-roots` was the first
   * node to leave the MERGED area, which went from ten live nodes to NINE. It can
   * release four more before it is on the five-node floor. The block at the top of
   * `nodes` has the filing. What follows is about `number-theory` as it stood
   * alone, and its figures are that area's.
   *
   * SEVEN NODES HAVE BEEN AUTHORED OUT OF THIS AREA, AND THERE IS NO EIGHTH
   * AVAILABLE. See `MapArea.departed` in atlas.ts for the mechanism, which
   * landed between the thirty-ninth promotion's first edit and its last and is
   * the reason this list exists at all.
   *
   * ── THE FLOOR IS NOW REACHED, WHICH IS WHAT THE PARAGRAPHS BELOW PREDICTED ─
   *
   * FIVE nodes remain and the one assertion in tests/atlas.mjs that still reads
   * the raw node count is `AREAS.filter(a => a.nodes.length < 5)`. Five is not
   * less than five, so this area passes it and the seventy-second promotion was
   * entitled to take the seventh departure. A SIXTH node cannot be removed: four
   * is less than five and the check trips. So the deadline the seventieth
   * attached and the seventy-first decremented has now arrived, and the state it
   * arrives in is worth stating exactly, because "blocked" and "exhausted" are
   * different and only one of them is true here.
   *
   * THE AREA IS BLOCKED AND NOT EXHAUSTED, AND THE DIFFERENCE IS A READY NODE.
   * `primitive-roots` is READY — every one of its `needs` is teachable, its
   * filing into `congruences-and-residues` would be the same cheap shape the
   * last four departures had, and it is rulable throughout. It cannot be taken
   * anyway. So what stops the next promotion here is not a shortage of material
   * or a refusal about kind; it is a check about the learner-facing SHAPE of the
   * map, and the answer atlas-foundations.ts argues for is merging this remnant
   * into a neighbouring area rather than lowering the threshold. That is a
   * decision about what a learner sees and it belongs to a person. Do not lower
   * the literal, do not delete the assertion, and do not merge the areas on an
   * authoring pass's own initiative.
   *
   * WHAT A PERSON TAKING THAT DECISION IS LOOKING AT, so that it can be decided
   * rather than rediscovered. Territory is TWELVE — five nodes plus seven
   * departures — so every territory-based assertion in tests/atlas.mjs passes
   * with seven to spare and only the raw-count literal binds. The five remaining
   * nodes are `primitive-roots`, which is ready; `quadratic-reciprocity` and
   * `cryptographic-number-theory`, which both stand directly on it;
   * `prime-distribution`, waiting on `asymptotic-comparison` in another area;
   * and `analytic-number-theory` behind that. So two of the five would become
   * ready the moment `primitive-roots` were authored, which is the case FOR
   * resolving this rather than leaving it: the block is holding back a run of
   * departures and not one stranded node.
   *
   * AND THE FLOOR HAS GIVEN THE ARMATURE SOMETHING BACK, which is the one
   * cheerful consequence and is recorded because armature.ts's note asks for it.
   * That file concluded this region had "run out of the property the sixtieth's
   * note asked for" — no anchor here could be durable, because a durable anchor
   * is one whose gate is unwritten and the gate of such a node is the area's own
   * cheapest next filing. At the floor no node can depart at all, so all three
   * anchors are durable for as long as the block lasts. Durability has stopped
   * being a property of the node and become a property of the area.
   *
   * ── THE NOTES THE ABOVE IS THE ARRIVAL OF, KEPT BECAUSE THEY WERE RIGHT ───
   *
   * Everything from here down was written while the area still had headroom, and
   * each paragraph's arithmetic held: the declaration paid four times and then a
   * fifth, and the deadline went from "two and a third" to "one departure away"
   * to this. Read them in the past tense; the live figures are above.
   *
   * DECLARED ALTHOUGH THIS AREA IS NOWHERE NEAR THE FLOOR — eight nodes against
   * five, so `STUB_FLOOR_TERRITORY` would pass on the nodes alone and this
   * changes no check's outcome today. It follows the precedent of the area that
   * declared nine with two of headroom, and for the same reason: the field's job
   * is to stop a DRAINED area reading as an abandoned one, and the moment to
   * record a departure is when it happens rather than when the arithmetic starts
   * to matter. A list written at the floor has to be reconstructed from prose by
   * somebody under pressure.
   *
   * AND THE EARLY DECLARATION HAS NOW PAID FOUR TIMES RATHER THAN ONCE, which
   * is the argument above being tested rather than restated. The sixty-first
   * added the third entry, the sixty-second the fourth, the seventieth the fifth
   * and the seventy-first the sixth, so this area has drained four times in
   * eleven promotions — and because territory counts nodes plus departures, those
   * four moved the node count from ten to SIX while moving territory not at all.
   * It has been twelve since the fortieth. A reader who measured headroom off
   * `nodes.length` would have seen it fall by four and concluded the area was
   * four closer to a merge question, which is precisely the misreading the floor
   * comment in atlas-foundations.ts forbids: territory is what the check reads,
   * and a departure is coverage that moved rather than coverage lost.
   *
   * THE DEADLINE THE SEVENTIETH ATTACHED IS NOW ONE DEPARTURE AWAY, and that is
   * the figure this block exists to keep honest. tests/atlas.mjs asserts the
   * floor on TERRITORY in most places and still has exactly one assertion reading
   * the raw node count — `AREAS.filter(a => a.nodes.length < 5)`, in the
   * forty-third promotion's neighbourhood, kept there deliberately because it is
   * a claim about every area rather than a figure about one. SIX nodes is one
   * clear of five, so exactly ONE more departure from this area is available and
   * the SECOND would trip that literal however much territory the area has — the
   * check is `< 5`, so an area may sit ON the floor but not below it. The
   * seventieth said two and a third, which was right then and is what makes this
   * paragraph a decrement rather than a correction.
   *
   * SO THE MERGE QUESTION IS NO LONGER SOMETHING THIS AREA MIGHT REACH; IT IS THE
   * NEXT DEPARTURE BUT ONE. That is not a decision to take here: territory twelve
   * says this area has spent its coverage rather than lost it, and
   * atlas-foundations.ts reserves for a person both the choice between migrating
   * that last assertion and the choice to merge a remnant into a neighbour.
   * Whoever takes the seventh departure should decide it rather than discover it,
   * and should decide it BEFORE authoring, because the red arrives at the end of
   * a run that has already written a concept. `linear-algebra` and
   * `algebra-foundations` are both sitting on the literal right now for exactly
   * this reason, and between them they hold six ready nodes nobody can take.
   *
   * The why of the first two is in the block at the top of this area, and the why
   * of the third, fourth and fifth is in the block at the top of `nodes` below;
   * this carries only the fact.
   */
  /*
   * ── THE SECOND DEPARTURE FROM THIS AREA, AND IT FOUNDED A SUBJECT ─────────
   *
   * `rings` is now the whole of `rings-and-fields`, the twenty-first subject, in
   * lib/concepts/ontology-rings.ts. EIGHT NODES BECOME SEVEN.
   *
   * WHY THIS ONE NEEDED A RULING AND THE FIRST DEPARTURE DID NOT. Every
   * promotion before this chose a node whose material had an obvious host, or
   * founded a subject because the node's own content was the subject. `rings`
   * had neither. `operations-and-axioms` — which took this area's first
   * departure — bounds itself at ONE OPERATION and names rings in its own
   * `covers` as the layer it does not reach, calling that "a difference of KIND
   * rather than one more theorem up". So the node could not go there, and the
   * twenty-first subject had been DEFERRED rather than declined, on the stated
   * ground that one node does not pay the seven-file armature a subject costs.
   * The deferral named its own trigger: a SECOND two-operation node coming
   * ready. The eightieth promotion made `representation-theory` ready, refused
   * only by that same one-operation boundary, so the predicate shutting that
   * node was the predicate the deferral watched for. Ruled 2026-12-10 and
   * founded. READ THAT AS A RULE: an ANSWERED question can carry a condition a
   * later promotion satisfies, so "answered" is not the same as "closed".
   *
   * TWO STRANDED EDGES, AND BOTH OF THEM GATE. The departing node declared
   * `needs: ['groups', 'polynomial-arithmetic']` and BOTH are stranded, which is
   * the shape the first departure from this area had too. Neither can live in
   * the new subject's own `edges` — an authored ontology may only name concepts
   * it contains, `groups` belongs to `operations-and-axioms` and
   * `polynomial-arithmetic` to `rational-expressions`, and `ontologyProblems`
   * reports an unknown endpoint for either — so they are the fifth and sixth
   * `links` entries above, filed with the area that OWNED the departing node.
   * `RINGS_AND_FIELDS.edges` is therefore `[]`, and the comment there says so
   * rather than leaving the emptiness to look like an oversight.
   *
   * THE NEW SUBJECT'S NAME PROMISES MORE THAN IT HOLDS, DELIBERATELY. It is
   * `rings-and-fields` because the ruling authorised the ring/field LAYER, and
   * `fields` is still a node below — as are `ideals-and-quotient-rings`,
   * `unique-factorisation-domains`, `polynomial-rings`, `field-extensions` and
   * `galois-theory`. Its `covers` states which of those it expects to take and
   * that nothing about ideals, quotients, factorisation or extensions is
   * written. A reader meeting a one-concept subject named for two should find
   * that said out loud rather than infer it from the contents.
   *
   * `representation-theory` IS NOT GOING THERE, and the ruling said so in terms.
   * It is refused by `operations-and-axioms` for needing a second operation, it
   * is declined by `matrices-and-determinants` for answers that are "itself a
   * matrix, or a polynomial solved", and it is NOT of the ring/field layer — a
   * representation is a group realised inside linear algebra, not a structure
   * whose axioms name two operations and a law relating them. So the newest and
   * nearest-looking subject is the wrong home, and sweeping the node into it to
   * tidy this area up would be a content decision taken by accident. It stays a
   * node and stays refused; a subject of its own is a separate question.
   *
   * Only a node's OWN `needs` is stranded by deleting it.
   * `ideals-and-quotient-rings` names the departing concept in its own `needs`,
   * it stayed, so that edge is declared at the far end and `composeAtlas`
   * resolves it across the file boundary untouched. What moved is the GATE at
   * the far end: the walk used to pass through an empty node and it now stops at
   * a concept with material. A gate SUBSTITUTES; it does not lengthen.
   *
   * THE ROOT SET HELD AT TWO WHILE BOTH ITS CLAIMS CHANGED, which is the shape a
   * `length` check reads as "nothing happened" — and it is the second departure
   * from this area running to have that shape, the first having held the set at
   * ONE while turning its single member over. Computed rather than assumed, in
   * both directions. BEFORE: the in-area roots — the nodes with no prerequisite
   * among this area's own nodes — were `rings`, whose two `needs` both point at
   * authored concepts elsewhere, and `representation-theory`, whose
   * `group-actions` and `spectral-theorem` are likewise both outside. AFTER:
   * `representation-theory` is untouched, and `ideals-and-quotient-rings`
   * arrives, because `rings` was its only in-area prerequisite and
   * `modular-arithmetic` is a concept of `congruences-and-residues`. Two before
   * and two after, one member replaced. So a size assertion passes while half of
   * what it implies is false, which is why the assertion in tests/atlas.mjs names
   * BOTH members rather than counting them.
   *
   * THE ARRIVAL IS ALSO AN ANCHOR, AND THAT SPENDS A DURABILITY THIS REGION'S
   * OWN NOTES PREDICTED. `ideals-and-quotient-rings` is the second of Tellgrad's
   * three anchors, and both of its prerequisites are now authored — so it is
   * READY, where before this change nothing in this area was. The armature note
   * is correct that all three anchors stood behind `rings` and that one ruling
   * would put every slot in play; what it did not say is that the first of the
   * three comes due immediately. No slot EMPTIED, `rings` not having been an
   * anchor, so nothing had to be refilled here. The cost is recorded in
   * armature.ts rather than acted on.
   *
   * NOTHING WAS HANDED BACK, checked before the node was deleted rather than
   * inferred from the suites passing afterwards. No `links` entry of this area
   * — nor of any other — named `rings` at either end; the four that existed name
   * `binary-operations` twice, `subgroups-and-cosets` and `group-actions`. That
   * case is real and no test catches it: `composeAtlas` would have produced the
   * same edge twice and said nothing.
   *
   * NO `confusedWith`, NO `exercises` AND NO `encompasses` ON THE DEPARTING
   * NODE, checked on the node itself for the reason the first departure gives:
   * those three are the strandings no test catches, because `expandEdges` turns
   * them into `interferes_with` and `encompasses` edges that constrain selection
   * and credit rather than gating, so deleting a node that declared one destroys
   * the edge with every suite still green. Its fields were `id`, `match`,
   * `name`, `is`, `needs` and `terms`, and nothing else. Checked in the other
   * direction as well: no node anywhere named this one in either field.
   *
   * SEVEN NODES, AND THE `departed` DEADLINE IS NOW ONE DEPARTURE AWAY. The
   * floor counts `nodes.length + (departed?.length ?? 0)`, absence reads as
   * zero, and the first departure set the instruction: declare one here when
   * this area reaches SIX. It is at seven, so no array is declared now — but the
   * NEXT departure from this area is the one that must declare it, and a run
   * that promotes out of here without doing so leaves the floor counting six
   * where it should count seven.
   *
   * WHAT THIS DID NOT BUY. Three areas — `linear-algebra`,
   * `algebra-foundations` and `number-theory` — are still ON the five-node
   * floor, and this promotion is no precedent for taking anything out of them.
   * `rings` was takeable precisely because this area had eight nodes and three
   * of headroom, so no floor literal was touched and nothing needed merging.
   * The ruling that authorised the subject said the same thing in its own words:
   * founding a subject for `rings` is not permission to take a node out of a
   * five-node area.
   *
   * ── THE THIRD DEPARTURE, AND IT IS THE FIRST THE FOUNDED SUBJECT TOOK ─────
   *
   * `ideals-and-quotient-rings` is now the SECOND concept of `rings-and-fields`
   * in lib/concepts/ontology-rings.ts. SEVEN NODES BECOME SIX. The rule the
   * first departure states is the same rule and needs no restating:
   * `atlasProblems` rejects a map node whose id collides with an authored
   * concept, so this was a MOVE out of the array below.
   *
   * WHY IT NEEDED NO RULING WHERE THE PREVIOUS ONE DID, which is the question
   * the paragraph above makes unavoidable. The eighty-first had no host and had
   * to found one. This node's host already exists and already named it: the
   * subject's own `covers` listed `ideals-and-quotient-rings` among the nodes it
   * expects to take, and the file header listed it again. So the expensive part
   * of a promotion out of this area — deciding where the material belongs — was
   * paid a run ago, and what was left was the ordinary bill. Three guard columns
   * were checked rather than assumed: it is on no refusal table and in no
   * `covers` decline; this area is at seven nodes and two clear of the stub
   * floor literal of five; and it IS an armature anchor, which is a COST and
   * never a block.
   *
   * ONE STRANDED EDGE AND ONE EDGE THAT STOPPED BEING STRANDED, which is a shape
   * this area has not seen. The departing node declared
   * `needs: ['rings', 'modular-arithmetic']`. `rings` is a concept of the
   * subject it joined, so that edge is an ordinary `prerequisite` in
   * `RINGS_AND_FIELDS.edges` — the FIRST entry that array has ever had, it
   * having been `[]` since the founding. `modular-arithmetic` is a concept of
   * `congruences-and-residues`, and an authored ontology may name only concepts
   * it contains, so that one is the SEVENTH `links` entry above. Both ends of it
   * are authored, so it gates from the moment it exists, which is now true of
   * every stranded edge this area has filed.
   *
   * THE FOUNDING PREDICTED THE WRONG NODE FOR THAT FIRST ONTOLOGY EDGE, and the
   * correction is worth a line because the method generalises. ontology-rings.ts
   * said the array would fill "when a SECOND concept of this subject is authored
   * and the first is its prerequisite, which on the map means `fields`" — and
   * `fields` needs THIS node, so the second concept is one layer below the
   * predicted one. The subject's `covers` makes the same mistake, calling
   * `fields` "the concept this subject expects to take next". Both were reading
   * the prose; the map's `needs` chain answers it outright. Read the chain.
   *
   * THE CREDIT EDGE IS DESTROYED AND THERE IS NOWHERE TO PUT IT, which is the
   * one cost of this promotion that no suite would have reported. The departing
   * node declared `exercises: ['modular-arithmetic']`, which `expandEdges` turns
   * into an `encompasses` edge — and a credit edge whose two ends sit in
   * different ontologies is expressible in NO file: not in either ontology's
   * `EDGES`, since an ontology may name only concepts it contains, and not in a
   * `links` entry, since `composeAtlas` hard-codes `kind: 'prerequisite'` for
   * every one of them. So `links` carries the GATE and cannot carry the CREDIT.
   * The consequence is the one types.ts says `encompasses` exists to prevent: a
   * learner who has just worked through the principal ideals of ℤ/12 has
   * demonstrated modular arithmetic, and it will come due as though untouched.
   * Asserted as an absence WITH its reason and WITH its second half — that the
   * material really does exercise the concept — in tests/atlas.mjs, because an
   * absence with no direction cannot be told from a correct omission. Same shape
   * as the fifty-seventh's `spectral-theorem`, and the fix is still one optional
   * `kind` field on the links entry type.
   *
   * NO `confusedWith` AND NO `encompasses` ON THE DEPARTING NODE, and nothing
   * anywhere named it in any of the three edge-bearing fields either — checked
   * in both directions on the node before the deletion rather than inferred from
   * the suites passing afterwards. Its fields were `id`, `match`, `name`, `is`,
   * `needs`, `exercises` and `terms`. The `exercises` is the one that mattered
   * and is handled above; this is the first departure from this area where that
   * check returned something rather than confirming an absence, which is exactly
   * why the first departure's note insists on making it.
   *
   * NOTHING WAS HANDED BACK. All six `links` entries were re-read against the
   * departing node before it was deleted: they name `binary-operations` twice,
   * `subgroups-and-cosets`, `group-actions`, `rings` and `rings`. No far end is
   * this node, so none of the six becomes an ordinary `needs` in the subject it
   * joined. That case is real and no test catches it — `composeAtlas` would
   * produce the same edge twice and say nothing.
   *
   * THE ROOT SET HELD AT TWO FOR THE THIRD DEPARTURE RUNNING, AND THIS TIME
   * WITHOUT A TURNOVER, which is the one reading a `length` check gets right by
   * accident. Computed in both directions against the pre-change tree, as the
   * previous departure's own correction requires. BEFORE: the in-area roots —
   * nodes with no prerequisite among this area's own nodes — were
   * `representation-theory`, whose `group-actions` and `spectral-theorem` are
   * both outside, and `ideals-and-quotient-rings`, whose `rings` is now authored
   * and whose `modular-arithmetic` was always elsewhere. AFTER: the departing
   * member leaves, and its only dependents in this area are
   * `unique-factorisation-domains` and `fields`, BOTH of which become roots
   * because neither has any other in-area prerequisite — `prime-factorisation`
   * is `arithmetic-foundations`'. So one leaves and TWO arrive: the set is
   * `representation-theory`, `unique-factorisation-domains`, `fields`, and it
   * GREW from two to three. The previous departure's note warns that the
   * direction is not readable off the file; it is not readable off the previous
   * two departures either, both of which held. Asserted by NAMED MEMBERSHIP.
   *
   * SIX NODES, SO THE `departed` DEADLINE HAS ARRIVED AND IS DISCHARGED BELOW.
   * The floor counts `nodes.length + (departed?.length ?? 0)` and absence reads
   * as zero, and the first departure from this area set the instruction in
   * terms: declare one here when this area reaches SIX. It is at six, so the
   * array is declared, with all NINE departures named — the seven that went to
   * `operations-and-axioms` and the two that went to `rings-and-fields`. Without
   * it the floor would count six where it should count fifteen, which is the
   * precise failure `MapArea.departed` was added for.
   *
   * ── THE TENTH DEPARTURE, AND THE FIRST THAT STRANDED NOTHING AT ALL ──────
   *
   * `fields` is now the third concept of `rings-and-fields` in
   * lib/concepts/ontology-rings.ts. SIX NODES BECOME FIVE, and the `departed`
   * array above becomes TEN.
   *
   * THIS IS THE CHEAPEST DEPARTURE THIS AREA HAS HAD, and the reason is one
   * line of the node: `needs: ['ideals-and-quotient-rings']`, a single
   * prerequisite, already authored, and in the very subject the node was going
   * to. So the whole of its edge burden became an ordinary `EDGES` entry there
   * and the `links` array below is UNTOUCHED at seven. Every earlier departure
   * from this area stranded at least one edge. A strand cost of zero is what
   * made this the cheapest filing on the map rather than merely a ready node,
   * and it is worth stating because the readiness recipe ranks on exactly that
   * and nothing else ever scored it.
   *
   * THE OTHER THREE EDGE-BEARING FIELDS WERE EMPTY, checked on the node before
   * the deletion rather than inferred from the suites passing afterwards. Its
   * fields were `id`, `match`, `name`, `is`, `needs` and `terms` — no
   * `confusedWith`, no `exercises`, no `encompasses`. The check matters most
   * when it comes back empty, because the previous departure is the one where
   * it did not: that node declared `exercises: ['modular-arithmetic']` and the
   * credit edge was destroyed with nowhere expressible to put it. Nothing was
   * destroyed here, and that is a measurement rather than a hope.
   *
   * NOTHING WAS HANDED BACK EITHER. All seven `links` entries were re-read
   * against the departing node before it was deleted: they name
   * `binary-operations` twice, `subgroups-and-cosets`, `group-actions`, `rings`
   * twice and `ideals-and-quotient-rings`. No far end is this node, so none of
   * the seven becomes an ordinary `needs` in the subject it joined. That case
   * is real and no test catches it — `composeAtlas` would emit the same edge
   * twice and say nothing.
   *
   * BUT ONE EDGE POINTS THE OTHER WAY AND IS NOT THIS PROMOTION'S TO FILE.
   * `polynomial-rings` declares `needs: ['fields', 'polynomial-division']` and
   * STAYS. An edge is owned by the node that declares it, so that one resolves
   * in `composeAtlas` untouched — a promotion strands only the `needs` written
   * on the node that leaves. Its consequence is not nothing, though, and it is
   * the most expensive thing this promotion does: `polynomial-division` was
   * already authored, so `polynomial-rings` is READY the moment this lands, and
   * it becomes a ROOT of this area at the same time.
   *
   * THE ROOT SET HELD AT THREE AND THIS TIME WITH A TURNOVER, which is the
   * reading a `length` check gets wrong in the one direction that looks right.
   * Computed in both directions against the pre-change tree, as the eighty-first
   * departure's own correction requires. BEFORE, the in-area roots — nodes with
   * no prerequisite among this area's own nodes — were
   * `unique-factorisation-domains` (both its `needs` outside),
   * `representation-theory` (both outside) and this node (its one `need` now
   * authored). AFTER: this node leaves, and `polynomial-rings` substitutes into
   * the set because this node WAS its only in-area prerequisite. So one leaves
   * and one arrives: the set is `unique-factorisation-domains`,
   * `polynomial-rings`, `representation-theory`, three both times, with a member
   * replaced. Asserted by NAMED MEMBERSHIP in tests/atlas.mjs, which is the only
   * form that can see this.
   *
   * FIVE NODES, AND WHAT THAT DOES AND DOES NOT MEAN. Territory is
   * `nodes.length + (departed?.length ?? 0)` = 5 + 10 = FIFTEEN, unchanged by
   * this edit as it is by every promotion, and every AREAS-wide floor site in
   * tests/atlas.mjs now reads `STUB_FLOOR_TERRITORY` rather than the bare node
   * count — the migration finished on a person's ruling, with the threshold left
   * at five and the area MERGE left to a person. So no floor literal is touched
   * here and this area is ten clear of the guard that actually reddens.
   * WHAT DOES CHANGE IS THAT THE NODE COUNT IS NOW FIVE, which is the figure the
   * PER-AREA assertions elsewhere in that suite pin exactly, and `linear-algebra`
   * is the precedent: its own note says the sixteenth departure from there "takes
   * the node count BELOW the literal", the remedy is to merge the remnant into a
   * neighbouring area, and that is a decision about the learner-facing map and
   * not an agent's to make. No such exact figure is written for THIS area and
   * none is added by this edit, but a future departure from here would be the
   * same question in a second place, and the honest statement is that this
   * promotion is the last one out of this area that is free of it.
   *
   * THE SUBJECT'S NAME IS NOW HALF EARNED, which is the learner-facing half of
   * the accounting and the reason the `covers` above was rewritten rather than
   * extended. `rings-and-fields` held rings and no fields for two promotions;
   * it holds both now, so the opening clause of this area's `covers` — which
   * read "Fields and what is built on them" — became false in the same edit
   * that made the subject's name true, and now reads "What is built ON a
   * field". The three nodes left on that branch are `polynomial-rings`,
   * `field-extensions` and `galois-theory`, and all three now stand on written
   * material rather than on a promise.
   */
  departed: [
    // from number theory
    'division-algorithm', 'euclidean-algorithm', 'modular-arithmetic', 'linear-congruences',
    'chinese-remainder', 'fermat-euler', 'diophantine-equations', 'primitive-roots',
    'cryptographic-number-theory', 'quadratic-reciprocity',
    // from abstract algebra, the first two after the merge
    'polynomial-rings', 'field-extensions',
    'binary-operations',
    'groups',
    'subgroups-and-cosets',
    'group-homomorphisms',
    'quotient-groups',
    'group-actions',
    'finite-group-classification',
    'rings',
    'ideals-and-quotient-rings',
    'fields',
  ],
  nodes: [
    /*
     * `fermat-euler` WAS HERE AND IS NOW THE FOURTH CONCEPT of
     * `congruences-and-residues`, authored by the SEVENTY-FIRST promotion — so
     * FOUR consecutive departures from this area have gone into the same subject
     * and the chain from a remainder to a reduced exponent is one syllabus. It
     * read "Exponents live modulo φ(n), which is what makes modular
     * exponentiation cheap and RSA possible", and that `is` was the specification
     * the material was held to: the fourth knowledge point is the first clause
     * taken literally, and the RSA half is NOT written, because a cryptosystem is
     * `cryptographic-number-theory` two nodes up and naming it in an `is` was the
     * node advertising what it unlocks rather than what it teaches.
     *
     * THE FILING WAS DECIDED BY THE HOST'S OWN PROSE AND NOT BY THE CHEAPEST
     * COUNT, which is the thing worth recording about the selection. Four
     * sentences already shipped in ontology-congruences.ts hand this concept its
     * syllabus by name: "which exponent sends a power to 1 in general is
     * `fermat-euler`", "the identity φ(n₁n₂) = φ(n₁)φ(n₂) … is left where φ is",
     * "φ(m) is never used to find an inverse because Bézout also handles the case
     * g is not 1", and `modular-arithmetic`'s scope comment handing it "Modular
     * exponentiation". A host that has written down what it is NOT teaching, and
     * named the concept that would, has specified that concept — see the
     * sixty-ninth's note on reading a hand-off in shipped material as a
     * specification. The cheaper candidate on the stranded-edge count was
     * `graph-algorithms`, which strands nothing, and its only available host
     * declines it three ways in ontology-relations.ts: traversal and
     * shortest-path algorithms are "`graph-algorithms` above this subject", "no
     * greedy algorithm is run as an algorithm", and the "Minimum spanning tree"
     * title is held there as "a reservation this concept is holding rather than
     * claiming on the merits". That is a decline of KIND — structure rather than
     * procedure — stated consistently, so taking it needs the overturn argued and
     * is a run of its own.
     *
     * IT COST THIS AREA'S `links` LIST ITS FOURTH ENTRY, which the two departures
     * before it did not, and the seventieth predicted exactly that. `needs:
     * ['chinese-remainder', 'exponent-rules']` splits: `chinese-remainder` was by
     * then a concept of the destination subject, so that edge is an ordinary
     * `EDGES` entry in ontology-congruences.ts, and `exponent-rules` is a concept
     * of `exponents-and-logarithms`, which that ontology may not name — so it is
     * the fourth entry in `links` above. The three-entry run that the
     * sixty-first's two departures and the seventieth's one held is over, and the
     * rule resuming is the ordinary one: one `links` entry per `need` pointing
     * outside the host subject.
     *
     * NOTHING ELSE IN THIS AREA NEEDED EDITING, and the check had something to
     * find for the second departure running. TWO nodes that stayed name this one
     * — `primitive-roots` and `cryptographic-number-theory` — and both declare it
     * at their own end, so `composeAtlas` resolves both untouched and no `links`
     * entry is owed for either. An edge is owned by the node that DECLARES it and
     * the count of such edges makes no difference to that. The departing node
     * declared no `confusedWith`, no `exercises` and no `encompasses`, checked
     * before the deletion rather than after, because those three are the
     * strandings no test catches.
     *
     * AND THE INTERFERENCE THE SEVENTIETH HANDED ON IS ANSWERED IN THE NEGATIVE,
     * BY ITS OWN RULE RATHER THAN BY A JUDGEMENT. That promotion's group in
     * tests/atlas.mjs names `chinese-remainder ~ fermat-euler` as "the pair that
     * is genuinely tempting", leaves it absent because the far end was unwritten,
     * and asks whoever authors this node to decide it. The same comment supplies
     * the answer two sentences earlier: "a PREREQUISITE pair is not an
     * interference pair". Authoring this node is what makes the pair a
     * prerequisite pair — the edge is the third entry in that ontology's `EDGES`
     * — so the question does not need judging, it dissolves. The general form is
     * worth having: this subject is a CHAIN of four, every pair in it is ordered
     * by gating, and an `interferes_with` constrains which two concepts may be
     * introduced TOGETHER. So no internal interference is expressible in this
     * subject at all, and none will be until it forks.
     *
     * WHAT IT COST THE ARMATURE IS A JUSTIFICATION RATHER THAN A SLOT, for the
     * second time in this area and by the same mechanism the seventieth
     * predicted. This node was not an anchor — Hasspab holds
     * `quadratic-reciprocity`, `primitive-roots` and `prime-distribution`, all
     * three still nodes here — but the seventieth chose `primitive-roots` as its
     * refill on the distance criterion, whose whole content was that its one
     * unwritten prerequisite was THIS node. Authoring it spends that
     * justification. armature.ts records the spend beside the anchor and does not
     * re-pick, which is the rule the sixtieth set out and the third area to apply
     * it.
     *
     * ── `euclidean-algorithm` WAS HERE TOO ──────────────────────────────────
     *
     * `euclidean-algorithm` was here and is now authored in
     * `arithmetic-foundations`, by the fortieth promotion. It was the node
     * `modular-arithmetic` named, and that node has since left as well — see
     * the block below — so what this comment now records is the first half of a
     * two-step drain: the gate the area declares stopped at written material one
     * step down instead of walking through an empty node to two, and then the
     * empty node was filled too.
     *
     * ── `modular-arithmetic` WAS HERE AND IS NOW A SUBJECT OF ITS OWN ───────
     *
     * THE THIRD NODE AUTHORED OUT OF THIS AREA, by the SIXTY-FIRST promotion,
     * and the first that could not go into either subject already holding one of
     * its prerequisites. It read "Arithmetic on remainders, well defined because
     * congruence respects addition and multiplication — but not division", and
     * that `is` was the specification the material was held to: the three
     * clauses are the first three knowledge points, and the fourth is the first
     * clause taken literally as two finite tables.
     *
     * IT FOUNDED `congruences-and-residues`, THE NINETEENTH SUBJECT, AND THE
     * ARGUMENT FOR THAT IS IN THIS AREA'S OWN `covers`. That sentence already
     * said where the boundary falls — "What remains mapped begins where the
     * subject matter stops being about numbers: arithmetic on the remainders
     * themselves, which is a claim about classes of integers rather than about
     * integers" — and `arithmetic-foundations`' shipped `covers` says the same
     * thing from the other side, declining this node by name because "this
     * subject stops at the numbers". Two learner-facing sentences agreeing that
     * a boundary is a subject boundary is a stronger warrant than a cheap
     * filing, and the cheap filings were both foreclosed: that decline, and the
     * cost `relations-and-orders` has already recorded twice of carrying
     * structures its name does not name. ontology-congruences.ts argues both.
     *
     * IT COST THIS AREA'S `links` LIST ITS SECOND AND THIRD ENTRIES, which is
     * the most any single promotion has added anywhere. `needs:
     * ['euclidean-algorithm', 'relations']` splits NOWHERE: both are authored
     * concepts of other subjects, and an authored ontology may only name
     * concepts it contains, so neither edge could sit in the new ontology's
     * `edges` and both are entries in `links` above. That is not a new rule and
     * not an overrun — it is ontology-counting.ts's shape, where a node with two
     * `needs` into two subjects neither of which would take it strands both.
     * What IS new is that both far ends have material, so both entries gate a
     * real learner immediately rather than waiting for somebody to author the
     * far end, which is what most `links` entries do.
     *
     * AND IT MADE `linear-congruences` READY, which is a cost as well as a
     * yield. `modular-arithmetic` was one of Hasspab's three anchors, so this
     * promotion emptied that slot, and the obvious refill is the node directly
     * below — which this promotion is precisely what made ready, so handing it
     * the slot would hand it to the node most likely to empty the slot again.
     * armature.ts carries the refill and the argument.
     *
     * NOTHING ELSE IN THIS AREA NEEDED EDITING. No node that stayed names
     * `modular-arithmetic` except `linear-congruences`, which declares that edge
     * itself and so has it resolved by `composeAtlas` untouched: an edge is
     * owned by the node that DECLARES it, and promoting the far end strands only
     * the departing node's own `needs`. The node declared no `confusedWith`, no
     * `exercises` and no `encompasses`, so no interference or credit edge was
     * destroyed — checked before the deletion rather than after, because that is
     * the stranding no test catches.
     *
     * ── `linear-congruences` WAS HERE AND JOINED THAT SAME SUBJECT ──────────
     *
     * THE FOURTH NODE AUTHORED OUT OF THIS AREA, by the SIXTY-SECOND promotion,
     * one run after the third and into the subject the third founded. It read
     * "Solving ax ≡ b, which is solvable exactly when the gcd divides b — so
     * Bézout is the solution method", and that `is` was the specification the
     * material was held to: its three clauses are the first three knowledge
     * points, taken in the order two, three, one rather than as written, because
     * the criterion is what says whether there is anything to solve. The fourth
     * point asks the question the clauses leave open, which is not which x solve
     * it but how MANY.
     *
     * IT IS THE CHEAPEST DEPARTURE THIS AREA HAS HAD AND THE EXACT INVERSE OF
     * THE ONE ABOVE. That promotion's node had two `needs` pointing into two
     * subjects neither of which would take it, so both edges stranded and
     * `links` went from one entry to three — the most any single promotion has
     * added anywhere. This node had ONE `need`, `modular-arithmetic`, and it
     * points at the subject the node was authored into, so the edge is an
     * ordinary `prerequisite` in ontology-congruences.ts's `EDGES` — the first
     * entry that file could hold — and `links` is UNTOUCHED at three. Two
     * consecutive departures, three stranded edges and then none: the cost of a
     * promotion is a fact about where the node's prerequisites live and not
     * about how far up the area it sat.
     *
     * SO THE CHAIN THIS AREA BEGAN WITH HAS NOW LEFT IT ENTIRELY, four nodes
     * deep, and each departure made the next one cheap. `division-algorithm`
     * went to `arithmetic-foundations` at the thirty-ninth; `euclidean-algorithm`
     * followed it there at the fortieth because both of ITS prerequisites were
     * already in that subject; `modular-arithmetic` could follow neither and
     * founded a subject; and this node had nowhere else to go but that new
     * subject, because its only prerequisite was already in it. A reader
     * wondering why a number-theory area starts at the Chinese remainder theorem
     * has the whole answer in these four comments, which is what they are for.
     *
     * NOTHING ELSE IN THIS AREA NEEDED EDITING EITHER, and the check is the same
     * three fields. `chinese-remainder` is the only node that stayed and names
     * this one, and it declares that edge itself, so `composeAtlas` resolves it
     * untouched and no `links` entry is owed — an edge is owned by the node that
     * DECLARES it. The departing node declared no `confusedWith`, no `exercises`
     * and no `encompasses`, checked before the deletion rather than after,
     * because those three are the strandings no test catches: `expandEdges`
     * turns them into `interferes_with` and `encompasses` edges, which constrain
     * selection and credit rather than gating, so deleting a node that declared
     * one destroys the edge with every suite still green.
     *
     * WHAT IT COST THE ARMATURE IS A JUSTIFICATION RATHER THAN A SLOT. This node
     * was not an anchor, so Hasspab's three are untouched; but the sixty-first
     * chose `chinese-remainder` as its refill partly BECAUSE this node was
     * unwritten and that anchor needs it, so authoring it spends the durability
     * the choice was made on. armature.ts records the spend beside the anchor and
     * does not re-pick, for the reasons the sixtieth promotion set out when the
     * same thing happened to Burdervruke.
     *
     * ── `chinese-remainder` WAS HERE AND JOINED THAT SAME SUBJECT TOO ───────
     *
     * THE FIFTH NODE AUTHORED OUT OF THIS AREA, by the SEVENTIETH promotion, one
     * further step up the chain the three above walked and into the subject the
     * third of them founded. It read "Independent congruences to coprime moduli
     * have a simultaneous solution, which splits a modulus into its prime-power
     * parts", and that `is` was the specification the material was held to — with
     * one difference from its three predecessors worth recording, because it
     * changes how an `is` should be read.
     *
     * AN `is` WITH TWO CLAUSES DOES NOT FILL A CONCEPT, which is the first time
     * the "one clause per knowledge point" discipline has not been enough. The
     * three nodes below each had three clauses and each produced three or four
     * points by reordering them and adding the question they left open. This one
     * has two, and the material is four points, so the mapping had to be argued
     * rather than applied: the first clause carries existence AND uniqueness,
     * which are two different arguments and became two points; the second clause
     * is the theorem read backwards and became the fourth; and the third point is
     * the question an `is` stating a HYPOTHESIS never answers, which is what the
     * hypothesis is for. ontology-congruences.ts sets that out in full. The
     * transferable part is that a clause count is a floor on the points and not
     * an estimate of them, and the place to look for the missing ones is any
     * condition the `is` states without justifying.
     *
     * IT IS THE SECOND CHEAPEST DEPARTURE IN A ROW, which no area has managed
     * before and which the previous comment PREDICTED. The node's only `need`
     * was `linear-congruences`, by then a concept of `congruences-and-residues`,
     * so the edge is an ordinary `prerequisite` in that file's `EDGES` — its
     * second — and `links` is UNTOUCHED at three for the second consecutive
     * promotion. Three departures and three stranded edges, then none, then
     * none: the cost of a promotion is a fact about where the node's
     * prerequisites live, and once a chain's bottom is authored into one subject
     * the rest of the chain is free.
     *
     * AND THAT RUN OF FREE DEPARTURES ENDS NEXT, which is worth writing down
     * because the previous two comments each named the next cheap filing and were
     * each right. The two nodes this promotion made ready are `fermat-euler` and
     * `diophantine-equations`, and each has a second `need` pointing OUT of
     * `congruences-and-residues` — `exponent-rules` in `exponents-and-logarithms`
     * and `pythagoras` in `plane-geometry`. So whichever is taken next strands
     * one edge into `links` and this list grows to four. Recompute before
     * believing it.
     *
     * NOTHING ELSE IN THIS AREA NEEDED EDITING, and for the first time in the
     * four departures the check had something to find: TWO nodes that stayed name
     * this one, not one. `fermat-euler` and `diophantine-equations` both declare
     * `chinese-remainder` among their `needs`, and both declare it at their own
     * end, so `composeAtlas` resolves both untouched and no `links` entry is owed
     * for either — an edge is owned by the node that DECLARES it, and the count
     * of such edges makes no difference to that. What it DID change is the root
     * set, which grew for the first time here: two dependents inheriting one
     * departing node's place is two new roots where every previous departure
     * supplied one. The departing node declared no `confusedWith`, no `exercises`
     * and no `encompasses`, checked before the deletion rather than after,
     * because those three are the strandings no test catches.
     *
     * WHAT IT COST THE ARMATURE IS A SLOT, for the third time in four promotions.
     * This node WAS one of Hasspab's three anchors — the sixty-first's own refill
     * — so authoring it vacated the slot the sixty-second had already spent the
     * durability of, exactly as that promotion's note said would happen if its
     * gate were taken. Krull's rule returns both dependents and its precondition
     * excludes both, since this promotion is what made them ready; armature.ts
     * carries the refill and the argument, and it is the first turnover where the
     * precondition has had to exclude two candidates rather than one.
     */
    /*
     * ── `primitive-roots` WAS HERE AND JOINED THAT SAME SUBJECT ────────────
     *
     * The first node authored out of the area after the 2026-12-25 merge, and the
     * sixth concept of `congruences-and-residues`. It HAD to leave this list:
     * `atlasProblems` rejects a map node whose id is also an authored concept, and
     * the copy left behind would make a written concept read as unwritten. It read
     * "When the units modulo n are generated by a single element, and the asymmetry
     * of inverting that", and the five knowledge points are that sentence: the
     * order of a class, the generator test, how many generators there are, the
     * moduli with none, and the discrete logarithm.
     *
     * ITS TWO `needs` SPLIT. `fermat-euler` is a concept of the host subject, so
     * that edge is in ontology-congruences.ts. `logarithm-definition` is a concept
     * of `exponents-and-logarithms`, which that ontology may not name, so it is a
     * `links` entry above. The node declared no `confusedWith`, `exercises` or
     * `encompasses`, so no interference or credit edge went with it.
     *
     * TWO NODES THAT STAYED NAME IT, `quadratic-reciprocity` and
     * `cryptographic-number-theory`. Both declare the edge at their own end, so
     * `composeAtlas` resolves them unchanged, and BOTH ARE NOW READY: this was the
     * last unwritten prerequisite of each. They also replace it among the area's
     * roots.
     *
     * It was one of Hasspab's three anchors. armature.ts has the refill.
     */
    /*
     * `quadratic-reciprocity` WAS HERE (2026-12-30) and is the eighth concept of
     * `congruences-and-residues`. It had to leave: `atlasProblems` rejects a node whose id
     * is also an authored concept. Its one `needs`, `primitive-roots`, is in that subject,
     * so the edge is there and no `links` entry was owed. It declared no `confusedWith`,
     * `exercises` or `encompasses`, and nothing depended on it, so it made nothing ready.
     *
     * IT PUT THIS AREA ON THE FIVE-NODE FLOOR. `unique-factorisation-domains` and
     * `galois-theory` are ready and refused nowhere, and neither may leave until a person
     * merges the area with another. It was an anchor of Hasspab, which had nothing to refill
     * the slot with and now has two; armature.ts has that decision.
     */
    /*
     * ── `diophantine-equations` WAS HERE AND JOINED THAT SAME SUBJECT TOO ───
     *
     * THE SEVENTH NODE AUTHORED OUT OF THIS AREA, by the SEVENTY-SECOND
     * promotion, and the FIFTH consecutive departure into
     * `congruences-and-residues` — but the first that went SIDEWAYS rather than
     * one step further up the chain. It read "Equations required to have integer
     * solutions, where existence is the hard question and descent is the
     * classical tool", and that `is` was the specification the material was held
     * to. Its two clauses became four knowledge points the way
     * `chinese-remainder`'s two did, by the rule that promotion established: a
     * clause count is a FLOOR on the points and the place to look for the
     * missing ones is any condition the `is` states without justifying. Here the
     * first clause split into the case that HAS a criterion and the case that
     * has none, "existence is the hard question" turned out to be the reason the
     * second point exists rather than a point of its own, and the third point is
     * not in the `is` at all — `pythagoras` hands this concept the one equation
     * of the subject certain to have solutions, and a concept about existence
     * that never writes one down would teach only the negative half.
     *
     * IT IS WHAT MADE THIS AREA A FORK RATHER THAN A CHAIN, which is the
     * structural fact worth carrying. Four departures walked one chain upward:
     * `division-algorithm`, `euclidean-algorithm`, `modular-arithmetic`,
     * `linear-congruences`, `chinese-remainder`, `fermat-euler`, each the next
     * node above the last. This one stood beside `fermat-euler` with the same
     * prerequisite rather than above it, so the subject it joined now forks at
     * `chinese-remainder` — and the seventy-first had written down, in those
     * words, that no `interferes_with` was expressible in that subject "until it
     * forks". ontology-congruences.ts declares the edge that condition licensed.
     *
     * THE COST WAS ONE `links` ENTRY AND IT WAS PREDICTED TWO PROMOTIONS AHEAD.
     * The node declared `needs: ['chinese-remainder', 'pythagoras']`; the first
     * is a concept of the host subject so that edge is an ordinary
     * `prerequisite` there, and `pythagoras` is a concept of `plane-geometry`,
     * which an authored ontology may not name — so it is the FIFTH entry in this
     * area's `links`, with the accounting in the comment on it. The seventieth
     * named the cost while both candidates were still nodes, the seventy-first
     * paid half of it, and this pays the other half unaltered.
     *
     * NOTHING ELSE IN THIS AREA NEEDED EDITING, and the check is the same three
     * fields it has been for seven departures. No node that stayed names this
     * one — `dependentsOf` returns nothing for it, which is why it was the
     * cheapest departure available on that factor and the dearest on the
     * tie-break. The departing node declared no `confusedWith`, no `exercises`
     * and no `encompasses`, checked before the deletion rather than after,
     * because those three are the strandings no test catches: `expandEdges`
     * turns them into `interferes_with` and `encompasses` edges, which constrain
     * selection and credit rather than gating, so deleting a node that declared
     * one destroys the edge with every suite still green.
     *
     * WHAT IT COST THE ARMATURE IS NOTHING, FOR THE FIRST TIME IN FIVE
     * DEPARTURES FROM THIS AREA. The node was not one of Hasspab's anchors, and
     * — unlike the sixty-second and the seventy-first, which each spent a
     * durability without emptying a slot — it does not make any anchor ready
     * either: `quadratic-reciprocity` still waits on `primitive-roots`,
     * `prime-distribution` still waits on `asymptotic-comparison`, and
     * `primitive-roots` was already ready before this promotion ran. So all
     * three anchors are exactly as they were, and the floor has made them
     * durable by a route armature.ts had not considered — see the block above
     * `departed`.
     *
     * AND IT SHRANK THE ROOT SET, which is the case the named-membership rule
     * exists for in its other direction. The seventieth GREW this area's roots
     * from two to three by departing a node with two in-area dependents; the
     * seventy-first HELD it at three while replacing a member; this one departs
     * a node with NO dependents, so nothing inherits its place and the set falls
     * to two, `prime-distribution` and `primitive-roots`. Three sizes across
     * three consecutive departures — grown, held, shrunk — and a `length` check
     * written by any one of them would have been wrong for the other two.
     */
    {
      id: 'prime-distribution',
      match: /\b(prime number theorem|distribution of primes|prime-counting)\b/i,
      name: 'The distribution of primes',
      is: 'There are infinitely many, they thin out like 1/log, and the prime number theorem says exactly how.',
      needs: ['prime-factorisation', 'asymptotic-comparison'],
      terms: 'prime number theorem sieve of eratosthenes euclid infinitude density',
    },
    {
      id: 'analytic-number-theory',
      match: /\b(riemann (zeta|hypothesis)|dirichlet (series|l-function)|analytic number theory)\b/i,
      name: 'Analytic number theory',
      is: 'Using complex analysis on the zeta function to count primes, which is where the Riemann hypothesis lives.',
      needs: ['prime-distribution', 'analytic-continuation'],
      terms: 'riemann zeta function dirichlet series euler product riemann hypothesis',
    },
    /*
     * `cryptographic-number-theory` WAS HERE (2026-12-29) and is the seventh concept of
     * `congruences-and-residues`. Both its `needs` are there too, so it left no `links`
     * entry. Nothing depended on it, so it made nothing ready, and it was an anchor of
     * no region, so no slot emptied.
     */
    {
      id: 'unique-factorisation-domains',
      match: /\b(unique factori[sz]ation|principal ideal domain|euclidean domain)\b/i,
      name: 'Factorisation in rings',
      is: 'Where unique factorisation survives and where it fails — the failure is what motivated algebraic number theory.',
      needs: ['ideals-and-quotient-rings', 'prime-factorisation'],
      terms: 'euclidean domain principal ideal domain unique factorisation irreducible',
    },
    /*
     * `polynomial-rings` WAS HERE AND IS NOW AUTHORED, 2026-12-26, as the fourth
     * concept of `rings-and-fields` in ontology-rings.ts. It was the second node to
     * leave the merged area: NINE LIVE NODES BECOME EIGHT, so three more can go
     * before the floor. It had to go rather than be filled in, because
     * `atlasProblems` rejects a node whose id collides with an authored concept.
     *
     * Its `is` read "Polynomials over a field as a Euclidean domain, with
     * irreducibility playing the role of primality". The first two knowledge points
     * are the first clause, the third is the second, and the last two are what the
     * comparison buys: a certificate over ℚ, and a field from each irreducible
     * polynomial as ℤ/p is one from each prime.
     *
     * ITS TWO `needs` SPLIT. `fields` is in the host subject, so that edge is in
     * ontology-rings.ts. `polynomial-division` is a concept of
     * `rational-expressions`, so it is the last `links` entry above.
     *
     * IT DECLARED `exercises: ['polynomial-division']` AND THAT EDGE IS LOST. A
     * credit edge between two ontologies has nowhere to live, `links` holding only
     * prerequisites. The note above `EDGES` in ontology-rings.ts says why the
     * concept was not filed where the edge would have survived. It declared no
     * `confusedWith`, and no other node named it in either field.
     *
     * `field-extensions` names it in its own `needs`, so that edge resolves
     * untouched. This was that node's last unwritten prerequisite: it is now READY,
     * and takes this one's place among the area's roots.
     *
     * AND `field-extensions` FOLLOWED IT on 2026-12-28, as the fifth concept of the
     * same subject and the third node to leave the merged area: EIGHT LIVE NODES
     * BECOME SEVEN, so two more can go before the floor. It had to go for the reason
     * above, an id may not be both a node and an authored concept.
     *
     * Its `is` read "Building a bigger field by adjoining a root, and measuring the
     * result as a vector space over the smaller one". The first knowledge point is
     * the root, the second is the measuring, and the other three are what the
     * measure is good for: a tower, a splitting field, and the finite fields, whose
     * possible sizes `fields` had to take as given.
     *
     * ITS TWO `needs` SPLIT. `polynomial-rings` is in the host subject, so that edge
     * is in ontology-rings.ts. `basis-and-dimension` is a concept of
     * `vectors-and-independence`, so it is the last `links` entry above. It declared
     * no `confusedWith`, `exercises` or `encompasses`, and no other node named it in
     * any of them, so no interference or credit edge went with it.
     *
     * `galois-theory` names it in its own `needs`, so that edge resolves untouched.
     * This was that node's last unwritten prerequisite: it is now READY, and takes
     * this one's place among the area's roots.
     *
     * It was one of Tellgrad's three anchors. armature.ts has the refill.
     */
    {
      id: 'galois-theory',
      match: /\bgalois\b/i,
      name: 'Galois theory',
      is: 'A correspondence between subfields and subgroups, which converts a question about roots into a question about a group.',
      needs: ['field-extensions', 'quotient-groups'],
      terms: 'galois group correspondence solvable by radicals quintic constructible',
    },
    {
      id: 'representation-theory',
      match: /\brepresentation theory\b|\bcharacter theory\b/i,
      name: 'Representation theory',
      is: 'Realising a group as matrices, so linear algebra answers questions the group axioms alone cannot.',
      needs: ['group-actions', 'spectral-theorem'],
      terms: 'representation character irreducible schur lemma maschke',
    },
  ],
}

const TOPOLOGY: MapArea = {
  id: 'topology',
  name: 'Topology',
  covers:
    'What survives when distance is dropped and only nearness is kept: continuity, compactness, ' +
    'connectedness, and the first invariants.',
  nodes: [
    {
      id: 'topological-spaces',
      match: /\b(topological space|topology)\b/i,
      name: 'Topological spaces',
      is: 'Declaring which sets are open and requiring only unions and finite intersections — less structure than a metric, and enough for continuity.',
      needs: ['metric-spaces', 'sets'],
      terms: 'topological space open set closed set basis subspace topology',
    },
    {
      id: 'closure-and-interior',
      match: /\b(closure \(topology\)|interior \(topology\)|boundary \(topology\))(?!\w)/i,
      name: 'Closure, interior and boundary',
      is: 'The largest open set inside, the smallest closed set outside, and what is left over — with density as a consequence.',
      needs: ['topological-spaces'],
      terms: 'closure interior boundary dense limit point',
    },
    {
      id: 'topological-continuity',
      match: /\bcontinuous function \(topology\)|\bhomeomorphism\b/i,
      name: 'Continuity without distance',
      is: 'Preimages of open sets are open, which is equivalent to ε-δ on a metric space and makes sense where ε does not.',
      needs: ['closure-and-interior', 'uniform-continuity'],
      terms: 'continuous map preimage open homeomorphism topological equivalence',
    },
    {
      id: 'compactness',
      match: /\bcompact (space|set)\b|\bcompactness\b|\bheine(–|-)borel\b/i,
      name: 'Compactness',
      is: 'Every open cover has a finite subcover — the property that makes "closed and bounded" work, generalised correctly.',
      needs: ['topological-continuity', 'bolzano-weierstrass'],
      terms: 'compact open cover finite subcover heine borel tychonoff',
    },
    {
      id: 'connectedness',
      match: /\bconnected space\b|\bconnectedness\b/i,
      name: 'Connectedness',
      is: 'Not splittable into two open pieces, which is what the intermediate value theorem is really a statement about.',
      needs: ['topological-continuity'],
      terms: 'connected path connected component intermediate value',
    },
    {
      id: 'separation-and-metrisability',
      match: /\b(separation axiom|hausdorff space|urysohn)\b/i,
      name: 'Separation axioms',
      is: 'Hausdorff and its relatives: how much a topology has to allow points to be told apart before it behaves.',
      needs: ['compactness'],
      terms: 'hausdorff regular normal separation axiom urysohn metrisable',
    },
    {
      id: 'quotient-and-product-spaces',
      match: /\b(quotient space \(topology\)|product topology)(?!\w)/i,
      name: 'Products and quotients',
      is: 'Building new spaces by gluing or multiplying, which is how the torus and the Möbius band get defined precisely.',
      needs: ['separation-and-metrisability', 'relations'],
      terms: 'product topology quotient space gluing identification torus mobius',
    },
    {
      id: 'homotopy-and-fundamental-group',
      match: /\b(homotopy|fundamental group|covering space)\b/i,
      name: 'Homotopy and the fundamental group',
      is: 'Loops up to deformation, forming a group whose non-triviality detects a hole.',
      needs: ['quotient-and-product-spaces', 'groups'],
      terms: 'homotopy fundamental group loop covering space simply connected',
    },
    {
      id: 'homology',
      match: /\bhomology\b|\bcohomology\b/i,
      name: 'Homology',
      is: 'Counting holes of each dimension by linear algebra on chains, which is computable where homotopy is not.',
      needs: ['homotopy-and-fundamental-group', 'rank-nullity'],
      terms: 'homology chain complex betti number euler characteristic exact sequence',
    },
    {
      id: 'manifolds',
      match: /\bmanifold/i,
      name: 'Manifolds',
      is: 'Spaces that look locally like Euclidean space, which is the minimum needed to do calculus on something curved.',
      needs: ['quotient-and-product-spaces', 'multivariable-chain-rule'],
      terms: 'manifold chart atlas tangent space smooth structure',
    },
    {
      id: 'differential-forms',
      match: /\bdifferential form\b|\bexterior derivative\b/i,
      name: 'Differential forms and Stokes',
      is: 'The object an integral really eats, under which Green, Stokes and divergence become one equation.',
      needs: ['manifolds', 'greens-stokes-divergence'],
      exercises: ['greens-stokes-divergence'],
      terms: 'differential form exterior derivative wedge product generalised stokes',
    },
  ],
}

export const STRUCTURE_AREAS: MapArea[] = [
  LINEAR_ALGEBRA,
  DISCRETE_MATHEMATICS,
  ABSTRACT_ALGEBRA,
  TOPOLOGY,
]
