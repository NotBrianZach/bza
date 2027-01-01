/**
 * Counting and arrangements — the sixteenth subject, and one concept.
 *
 * `counting-principles` was a node of `discrete-mathematics` and is the whole of
 * this subject. `atlasProblems` rejects a map node whose id collides with an
 * authored concept — the composed list would hold two entries for the id and the
 * shadowing copy has no knowledge points, so a fully authored concept would read
 * as unteachable — so promoting is a MOVE out of that array rather than a
 * fill-in, and the node had to go.
 *
 * ── WHY THIS CONCEPT, WHICH IS THE FIRST PICK THE THIRD FACTOR DECIDED ────
 *
 * The field was recomputed from the tree rather than read out of the previous
 * promotion's header, which is the habit the fortieth promotion onward have each
 * had to repeat. 211 map nodes, 88 authored, 19 areas, 15 subjects, ELEVEN
 * ready — a ready node being one whose every `needs` is `isTeachable` — and none
 * floor-blocked. All ten journeys read zero unwritten steps on route, as they
 * have since 2026-11-18, so route demand ranked nothing and the three factors
 * had to do the whole job.
 *
 * NINE OF THE ELEVEN ARE UNDER A REFUSAL, and the count is only reachable by
 * opening files no habit points at. Seven are the standing set that promotions 40
 * through 42 each restated: `graphs-of-functions`, `relations`,
 * `linear-inequalities`, `complex-numbers`, `supremum-and-completeness`,
 * `constructions`, `non-euclidean-geometry`. The eighth is `word-problems`, which
 * the forty-third promotion refused on rulability — its content IS the
 * translation from a description into an equation, and an `evaluate` on the final
 * number grades the arithmetic and calls it modelling. The ninth is `eigenvalues`,
 * and it is the one worth naming twice: it is refused BY ITS HOST,
 * `ontology-matrices.ts`, in two separate places, while the live measurement
 * header recommended it as the strongest candidate. A refusal can live in the
 * file a concept would be FILED INTO, which is a place the measurement habit does
 * not look.
 *
 * That leaves `counting-principles` and `sample-spaces`, and the ranking went:
 *
 *  - RULABILITY REJECTED NEITHER. A number of arrangements and a probability are
 *    each a value `exactValue` settles. This is the usual outcome of the first
 *    factor and it is still worth computing, because when it does reject it
 *    rejects absolutely.
 *  - STRANDED EDGES TIED AT TWO, which is the first time that factor has tied
 *    since it was corrected. Count it as `needs.length` minus the number of
 *    `needs` sitting in the BEST HOST subject, not as subjects spanned — the
 *    forty-third promotion's correction. This node names `sets` and
 *    `binomial-theorem`, authored in `sets-and-membership` and
 *    `rational-expressions`; `sample-spaces` names `sets` and
 *    `fraction-arithmetic`, authored in `sets-and-membership` and
 *    `arithmetic-foundations`. Either could have taken the cheap filing beside
 *    `sets` and brought its stranding down to one, and `sets-and-membership` has
 *    declined BOTH by name — "it does not claim COUNTING as a subject". So each
 *    costs a new subject plus two `links` entries, which is what
 *    ontology-arithmetic.ts predicted of this pair at the thirty-ninth promotion
 *    and what has not changed since.
 *
 *    ONE CORRECTION TO WHERE THAT DECLINE LIVES, because four files now cite it
 *    and three of them cite it loosely. The sentence "it does not claim COUNTING
 *    as a subject" is in ontology-sets.ts's FILE HEADER, at the top, in a
 *    comment. It is NOT in that subject's `covers`. ontology-arithmetic.ts and
 *    ontology-vectors.ts both say "into its own file", which is right; a reader
 *    who compresses that to "into its own covers" — as an earlier draft of this
 *    header did — has upgraded a maintainer's note into shipped prose. The
 *    distinction decides how binding it is. What `covers` DOES say, verbatim and
 *    to a reader, is that the product and sum rules, permutations and
 *    combinations and many-set inclusion–exclusion "are `counting-principles`,
 *    also directly above" — a deferral by name, which is user-visible and is the
 *    stronger of the two facts for the argument below. Only the `covers` half is
 *    assertable from data, and tests/concepts-logic.mjs asserts that half.
 *  - DEPENDENTS DECIDED IT, four to two: `combinatorial-identities`,
 *    `recurrence-relations`, `group-actions` and `counting-probability` name this
 *    node, where `counting-probability` and `sampling-and-bias` name the other.
 *
 * THE THIRD FACTOR IS THE WEAKEST AND IT HAS NEVER BEEN THE DECIDER BEFORE, so
 * the pick is worth one line of argument rather than a citation. ontology-sets.ts
 * separated its own two candidates on dependents and called it "the weakest of
 * the three factors"; the reason it is weak is that a low dependent count costs
 * nothing SILENTLY — it is visible in the map the day it is taken — where a
 * dropped `links` entry leaves every suite green and a concept resting on
 * nothing. Here the silent cost is identical on both sides, so the visible one is
 * all there is to go on, and it is not close.
 *
 * ONE THING OUTSIDE THE THREE FACTORS POINTED THE OTHER WAY and is recorded
 * because it lost rather than because it decided. This node is an `armature.ts`
 * ANCHOR of the hasspab region and `sample-spaces` is not, so taking it empties a
 * slot and forces a refill — the fifth time that has been paid, and
 * ontology-sets.ts notes that a factor which only ever adds work to one side of a
 * choice belongs after the real ones. The refill is `generating-functions` and
 * the reasoning is in armature.ts beside it.
 *
 * AND ONE ARGUMENT THAT IS NOT A FACTOR AT ALL, which is the strongest single
 * reason this was the right node. `sets-and-membership`'s `covers` is PRINTED
 * VERBATIM to a reader, and it defers "the product and sum rules, permutations
 * and combinations, and inclusion–exclusion as a counting method over many sets"
 * to `counting-principles` by name. `rational-expressions` does the same in
 * prose: its `binomial-theorem` block says "what is genuinely missing is the
 * counting argument for why the entry is a count of subsets, and that is
 * `counting-principles` on the map". Two shipped subjects were pointing a learner
 * at a concept with no material. That is a different kind of debt from an
 * unwritten node nobody mentions, and authoring is the only thing that pays it.
 *
 * ── WHY A SIXTEENTH SUBJECT, WHICH WAS NOT A JUDGEMENT ────────────────────
 *
 * The cheap filing is foreclosed in writing, in two places of different weight.
 * `sets-and-membership` holds `sets`, this concept's nearer prerequisite. Its
 * file header says it "does not claim COUNTING as a subject: the product and sum
 * rules, permutations and combinations are `counting-principles`, also directly
 * above" — a maintainer's note, binding on whoever reads the file. Its `covers`
 * says the same boundary to a LEARNER, naming this node as where counting lives.
 * Filing here anyway would have made the second false, which is the half that
 * matters, and both are right on the merits: that subject's claim is an object
 * fixed by what belongs to it, and the one counting fact it keeps — the two-set
 * correction — is there because the operations force it, not because it is doing
 * combinatorics.
 *
 * `rational-expressions` holds `binomial-theorem`, the other prerequisite, and is
 * the worse home rather than the second-best one. C(9, 3) and the fourth entry of
 * row 9 are the same number, which is the connection the second knowledge point
 * below is built on — but that subject starts at polynomial arithmetic and is
 * about the algebra of quotients, and a counting subject inside it would make its
 * `covers` a promise about arrangements of people. The concepts are adjacent; the
 * subjects are not.
 *
 * So the layer gets its own subject and joins the rest through the area's
 * `links`, which is the pattern ontology-arithmetic.ts established and the ninth
 * through fifteenth subjects repeated. One concept is not a reason to hesitate:
 * `solid-measure`, `statements-and-connectives`, `predicates-and-quantifiers`,
 * `methods-of-proof`, `sets-and-membership` and `data-summaries` each ship with
 * exactly one, and a subject is a boundary rather than a volume.
 *
 * ROOM TO GROW IS REAL AND IS THE SAME PROMOTION THAT WOULD FILL IT.
 * `combinatorial-identities` sits directly above this concept and needs
 * `mathematical-induction` as well, which is authored in `functions-and-inverses`
 * — so the moment this file ships, that node is READY, and it is the only node
 * this promotion makes ready. A future run filing it here would give this subject
 * a second concept and an internal edge, which is the growth path
 * `solid-measure` had to admit it did not have.
 *
 * ── THE SUBJECT IS NAMED FOR THE LAYER, NOT THE AREA AND NOT THE NODE ─────
 *
 * `counting-and-arrangements`, and both halves of that are a refusal the ninth
 * and tenth subjects each found the hard way.
 *
 * Not `discrete-mathematics`, which is the id of the AREA this concept was
 * promoted out of. `areaOf` answers with a subject id for an authored concept and
 * an area id for a map node, so a collision would put two different things behind
 * one string and `getOntology(id)` and `conceptById(M, id)` would answer about
 * different objects.
 *
 * Not `counting-principles` either, which is the id of the one concept this
 * subject contains — the same hazard by a worse route, because nothing looks
 * wrong: the concept would report itself as its own area.
 *
 * And `counting-and-arrangements` rather than `combinatorics` because the second
 * would make this subject's `covers` a promise about generating functions, graph
 * enumeration and the probabilistic method, none of which is here and most of
 * which is unwritten two areas away. Naming it for what the three points below
 * actually do is the same discipline `data-summaries` applied when it declined to
 * call itself `statistics`.
 *
 * ── FIDELITY IS `checked`, AND THE PATTERN HAS TWO KNOWN SHORTFALLS ───────
 *
 * The map node's pattern is carried verbatim, as every promotion since the fourth
 * has carried its own. Widening or narrowing one in the same change that adds
 * material moves the recognition figure in tests/atlas.mjs and the
 * written-concept count at once, and there is no way afterwards to say which edit
 * moved which. The node already declared `checked` — `expandNode` sets it from
 * the presence of a `match` — so recognition is unmoved by this promotion, which
 * is the correct reading and the reason the figure is trustworthy.
 *
 * BOTH SHORTFALLS ARE PRECISION RATHER THAN RECALL, which is the worse direction
 * and so is named rather than left to be discovered:
 *
 *  - "Linear combination" is a real article title and matches, because the
 *    alternation has no left boundary on `combination`. That page is about
 *    vectors. `conceptsInOffering` sorts the matched concepts by pattern SOURCE
 *    LENGTH descending, and ontology-vectors.ts's span pattern is 65 characters
 *    against this one's 61, so the vectors concept ranks first and this one
 *    trails it — the collision is ordered correctly, and by an accident of
 *    character count rather than by anything about meaning. It is also only
 *    ordered at all because the one caller, ConceptTrail.tsx, passes the composed
 *    `MATHEMATICS`; called per-ontology the two never meet in one sort.
 *  - "Pigeonhole principle" matches and is NOT taught below, for the reason in
 *    the boundary section. So the pattern claims a page whose content this
 *    concept does not hold.
 *
 * Narrowing is a separate change and neither shortfall has a one-line fix: a
 * left boundary on `combination` would still take "Convex combination", and
 * dropping `pigeonhole principle` would give that page to nothing at all, which
 * is worse than giving it to the concept nearest it.
 *
 * ── WHAT IS NOT HERE, WHICH IS A BOUNDARY RATHER THAN A BACKLOG ───────────
 *
 * THE PIGEONHOLE PRINCIPLE. Its conclusion is an EXISTENCE claim — some box holds
 * at least two — and no kind in this build can ask for one: `evaluate` wants a
 * value, and "there is a box with two in it" is not a value. What IS rulable in
 * the vicinity is the THRESHOLD, the least number of objects forcing a repeat,
 * and that is a real concept's worth of material rather than a subgoal: the
 * interesting cases are the ones where the boxes have to be constructed, and
 * constructing the boxes is the whole difficulty. Writing one threshold task here
 * would teach a learner to divide and round up, which is not the principle.
 *
 * COUNTING WITH REPETITION ALLOWED, and the omission is deliberate. n^r for
 * ordered-with-repetition is one line from the product rule and would have been
 * cheap; the unordered-with-repetition count is C(n + r − 1, r) and is the one
 * place in elementary counting where the standard argument is a re-encoding
 * rather than a choice, so it does not belong beside three points that are all
 * about choices. The first point's worked example does count with a pool that
 * shrinks and one that does not, which is the distinction that matters at this
 * layer.
 *
 * GENERAL INCLUSION–EXCLUSION, over n sets. The third point does three, which is
 * the smallest number where the alternating sign is forced rather than decorative
 * — at two sets there is one correction and nothing to alternate. The general
 * statement needs a sum over subsets of the index set, and `combinatorial-
 * identities` directly above is where a counting identity gets PROVED by counting
 * the same set two ways. This point establishes the three-set case and audits it
 * element by element, which is the argument the general case generalises.
 *
 * ── WHY EVERY TASK IS `evaluate`, AND THE FUNCTION THAT IS MISSING ────────
 *
 * Nine tasks, three on each point, all nine `evaluate` and every one settled by
 * exact integer arithmetic with no worker. That is the worker-free property
 * ontology-sets.ts and ontology-algebra.ts both hold, and it is load-bearing in
 * the same way: a subject whose prerequisites are a set and a Pascal row sits low
 * enough that a worker outage must not wall it off.
 *
 * NO FACTORIAL, AND THE REASON IN ontology.ts IS NOW INACCURATE. That file's
 * `binomial-theorem` block says the closed form cannot be written "because
 * `ALLOWED_FUNCTIONS` in expr.ts has none" — and expr.ts does list `factorial`,
 * so the parser accepts it. What it cannot do is RULE it: `exactValue` in
 * numerals.ts switches on integer, rational, decimal, negate, add, multiply,
 * subtract, divide, power, sqrt and abs, and has no case for a function call. So
 * `factorial(9)/factorial(6)` parses and then returns null, which drops the task
 * to the worker. The conclusion both files reach is right and the stated reason
 * has moved, which is worth correcting here rather than quietly relying on.
 *
 * THE ENCODING IS THEREFORE THE DESCENDING PRODUCT ITSELF, and that is better
 * than the closed form rather than a workaround:
 *
 *     ordered, r from n        a*b*c — the pool shrinking by one per factor
 *     unordered, r from n      (a*b*c)/d — the same, divided by the r! orderings
 *     a union of three         a+b+c-d-e-f+g — three singles, three pairs, one triple
 *     a net multiplicity       a-b+c — how many times one element is counted
 *
 * `9*8*7` IS WHAT THE PRODUCT RULE SAYS and `factorial(9)/factorial(6)` is a
 * rearrangement of it that cancels back to the same three factors. A learner who
 * writes the descending product has performed the rule; one who writes the
 * quotient of factorials has performed a substitution into a formula. The
 * absence costs this concept nothing at the sizes it asks about, and it would
 * cost something at general n — which is why no task asks for a general n, the
 * same boundary `binomial-theorem` drew for the same reason.
 *
 * NO `transform_to_form`. The forms this build ships are claims about an
 * ALGEBRAIC shape — expanded, factored, a completed square, a prime
 * factorisation, a reduced surd — and there is no demand of shape in this
 * material. `(a*b*c)/d` is not asked as a form because the question is how many
 * committees there are, not how to write the count.
 *
 * NO `counterexample` AND NO `justify`, and the second is the live loss. The
 * `justify` ask is the third point's audit — "say why the triple overlap is added
 * back exactly once" — and naming the kind in an objective would promise an
 * observation nothing in this build can make. What stands in for it is a task
 * whose ANSWER is the justification: the net multiplicity of an element in all
 * three sets comes out as 1, and that number is the reason the term is there.
 *
 * NO `domainConditions` ON ANY OF THE NINE. Every expression is a sum,
 * difference, product or quotient of counts, and the one division is by 6, so
 * there is no value of a declared variable at which anything is undefined.
 *
 * ── THE TWO STRANDED EDGES, AND THE THIRD THAT WAS CHECKED FOR ────────────
 *
 * The node declared two `needs` and BOTH are stranded, which is the first time a
 * promotion has stranded two since the thirty-fourth. An authored ontology may
 * only name concepts it contains, so neither edge can live in the `EDGES` below —
 * `sets` is a concept of `sets-and-membership` and `binomial-theorem` one of
 * `rational-expressions`. Both are entries in `DISCRETE_MATHEMATICS.links`, filed
 * with the area that OWNED the departing node rather than with either subject
 * holding a far end, and both ends of both are authored, so unlike a `links`
 * entry pointing at an unwritten node each GATES from the moment it exists.
 *
 * `confusedWith` ON THE DEPARTING NODE: NONE, checked before deleting it rather
 * than assumed. `expandEdges` in atlas.ts turns a node's `confusedWith` into an
 * `interferes_with` edge, so deleting the node would have deleted the edge with
 * no suite going red — interference constrains SELECTION rather than gating.
 * `exercises`: none either, which becomes an `encompasses` edge by the same route
 * and vanishes just as silently. Both absences are asserted in tests/atlas.mjs
 * rather than merely described, because an absence has to be looked for to be
 * known.
 *
 * AN `encompasses` EDGE POINTED INTO THIS CONCEPT AND WAS NEVER AT RISK FROM THIS
 * PROMOTION — AND THE FORTY-SIXTH THEN DESTROYED IT. Worth the paragraph twice
 * over, because the check that found it was looking the other way and the thing
 * that killed it was not a dropped edge at all.
 *
 * `counting-probability`, then a node of `probability`, declared
 * `exercises: ['counting-principles']` — probability as a ratio of counts really
 * does exercise the counting — and `expandEdges` made that
 * `counting-probability => counting-principles`. The edge was owned by the node
 * that DECLARED it, that node stayed, and `composeAtlas` resolved it untouched.
 *
 * The forty-sixth promotion authored that node into `chance-and-events`, which
 * deleted the edge with nothing going red, and the credit claim is now
 * INEXPRESSIBLE: `encompasses` may only be declared in an ontology containing
 * both ends, that subject does not contain this concept, and a `links` entry
 * carries no KIND. So a learner who has just computed C(12, 3) still has this
 * concept come due as though untouched. ontology-chance.ts argues why the subject
 * boundary was worth that and records the loss; what belongs here is that the
 * claim held on the merits and that this subject is the one paying for it. The
 * repair is a `kind` on `links`, not a different filing.
 *
 * AND THE ASSERTION WENT THROUGH TWO WRONG FORMS BEFORE THE EDGE OUTLIVED BOTH,
 * which is the more useful half of the story. The first draft in tests/atlas.mjs
 * said "no non-prerequisite edge touches this id", which passed on the day the
 * material was written and was wrong in the one direction that matters: it would
 * have been satisfied by DELETING a credit edge another area owns. So the check
 * became two claims —
 * nothing this node declared is missing, and the inbound edge is still there —
 * and that is the general shape. An absence assertion scoped to an id rather than
 * to a DIRECTION silently demands the loss it was written to prevent.
 *
 * THE SECOND FORM WAS RIGHT AND STILL ROTTED. Its positive half asserted an edge
 * whose OWNER WAS A MAP NODE, which is a claim about where something has not been
 * authored YET — and the forty-sixth promotion authored it, so the clause went red
 * while nothing it was defending had changed. A direction-scoped assertion is safe
 * against the loss it was written against and is not safe against its subject
 * being promoted. What stands in tests/atlas.mjs now is the only form that
 * survives both: every edge naming this concept is a `prerequisite`, and the loss
 * is asserted in the group of the promotion that caused it.
 *
 * AND NO CREDIT EDGE, WHICH IS A JUDGEMENT THAT COULD NOT HAVE BEEN RECORDED
 * EITHER WAY. The obvious claim is `counting-principles => binomial-theorem`: the
 * second knowledge point computes C(9, 3) = 84 and reads the same 84 off row 9,
 * so a learner exercising this has surely exercised that. Measured against the
 * tasks it does not hold. What the binomial theorem drills is the EXPANSION of
 * (a + b)ⁿ, and nothing below expands anything — the Pascal row is read as a
 * check on a count, which is the arrow pointing the other way. A review deferred
 * on this evidence would be deferred on work the learner did not do.
 *
 * The part worth writing down is that the merits were the only thing that could
 * have settled it, because the edge is INEXPRESSIBLE here whichever way the
 * argument went. `encompasses` may only be declared in an ontology containing
 * both ends, this subject does not contain `binomial-theorem`, and a `links`
 * entry carries `from`, `to` and `because` and no KIND — it hard-codes
 * `prerequisite`. So had the credit claim held, filing this concept in
 * `rational-expressions` would have become the only way to say so, and a boundary
 * refused above on the merits would have had to be re-argued against a structural
 * limit. That is the fourth time a cross-subject edge kind has had nowhere to
 * live, and ontology.ts's `binomial-theorem` block records the same trap from the
 * other side.
 */

import type { Concept, ConceptEdge, ConceptOntology, Subject } from './types'

const subject: Subject = {
  id: 'counting-and-arrangements',
  name: 'Counting and arrangements',
  covers:
    'How big a set is, worked out from the structure of the choices that build it rather than '
    + 'by writing its members down. Everything here is two rules and one repair. First, THE '
    + 'PRODUCT AND SUM RULES, and which applies is decided by a word. A thing built by making '
    + 'one choice AND then another is counted by MULTIPLYING, and the condition is narrower than '
    + '"the choices are unrelated": the number of options for the second choice must be the same '
    + 'whichever option was taken first. The SET of available options may change and usually '
    + 'does — after a first digit is used the remaining nine are a different nine — and only the '
    + 'COUNT has to hold still. A thing that is of one kind OR another, with nothing of both '
    + 'kinds, is counted by ADDING. When the product rule\'s condition fails the repair is to '
    + 'split into cases where it holds and add those, which is why the two rules are one topic '
    + 'and not two. Second, ORDER IS THE WHOLE DIFFERENCE BETWEEN THE TWO SELECTION COUNTS. '
    + 'Choosing r things from n in order is the product rule with the pool shrinking by one each '
    + 'time: n(n − 1)...(n − r + 1), a descending product of r factors. Choosing r things with '
    + 'no order is the same count divided by r!, because every selection of r things was reached '
    + 'once for each of the r! ways of putting those same r things in order — and the division '
    + 'is exact because that overcount is the same for every selection, which is the condition '
    + 'rather than a convenience. The unordered count is the BINOMIAL COEFFICIENT: C(9, 3) = 84 '
    + 'is the fourth entry of row 9 of the triangle `binomial-theorem` builds by adding adjacent '
    + 'entries, and the counting argument for why that entry counts subsets is here rather than '
    + 'there. Row 9 sums to 512 = 2⁹, which is the subset count `sets` gets from each member '
    + 'being independently in or out — the same number reached by choosing a size first and by '
    + 'not. Third, OVERLAPPING CASES NEED INCLUSION–EXCLUSION, AND AT THREE SETS THE FIRST '
    + 'REPAIR OVERSHOOTS. Adding three sizes counts an element of two sets twice and an element '
    + 'of all three three times; subtracting the three pairwise overlaps fixes the first and '
    + 'takes the second down to ZERO, so an element in all three has been counted out of the '
    + 'union entirely and the triple overlap is added back once: |A ∪ B ∪ C| = |A| + |B| + |C| − '
    + '|A ∩ B| − |A ∩ C| − |B ∩ C| + |A ∩ B ∩ C|. The way to read that is as an audit of one '
    + 'element at a time — exactly one, exactly two, all three — and each kind must end up '
    + 'counted once. What is NOT here is a boundary rather than a backlog. The PIGEONHOLE '
    + 'PRINCIPLE concludes that something EXISTS, which no task kind in this build can ask for, '
    + 'and the rulable question near it is a threshold whose difficulty is constructing the '
    + 'boxes. COUNTING WITH REPETITION allowed is left out: the ordered case is one line from '
    + 'the product rule and the unordered case is a re-encoding rather than a choice. '
    + 'INCLUSION–EXCLUSION over n sets, and proving a counting identity by counting one set two '
    + 'ways, are `combinatorial-identities` directly above. And no task below asks for a LIST: '
    + 'the engine grades an expression, so every question asks for a count, and the worked '
    + 'examples are where the arrangements get written out.',
  medium: 'theorem',
  facetName: 'Concept',
  facetDoes: 'Which concept the statement has to be about.',
}

const CONCEPTS: Concept[] = [
  {
    id: 'counting-principles',
    name: 'Counting',
    subjectId: subject.id,
    scope: {
      id: 'counting-principles',
      label: 'Counting',
      hint: 'permutation combination factorial inclusion exclusion pigeonhole',
      /*
       * The map node's pattern and its `terms` as the hint, both carried across
       * unchanged. The two precision shortfalls — "Linear combination" and
       * "Pigeonhole principle" — are argued in this file's header, along with
       * why neither has a one-line narrowing and why the first is ranked
       * correctly anyway.
       */
      match: /\b(combination|permutation|pigeonhole principle|combinatoric)/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'decide-from-the-structure-whether-counts-multiply-or-add',
        statement: 'Decide whether to multiply or add, and count the results of several choices.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'count-ordered-and-unordered-selections-and-know-which-divides',
        statement: 'Count the ways to pick things when order matters, and when it does not.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'repair-an-overlapping-count-and-audit-one-element-through-it',
        statement: 'Count how many are in at least one of several overlapping groups.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'multiply-choices-that-and-together-and-add-cases-that-do-not-overlap',
        conceptId: 'counting-principles',
        position: 1,
        statement: 'If you make one choice and then another, multiply the numbers of options. If you pick from one list or another, and nothing is on both, add.',
        workedExample: {
          problem: 'A café sells 4 sandwiches, 3 drinks and 2 cakes. (a) A meal deal is one sandwich and one drink. How many meal deals are there? (b) A snack is one drink or one cake. How many snacks are there? (c) A lunch is one sandwich and one snack. How many lunches are there?',
          picture: {
            caption: 'Each square is one meal deal: 4 rows of 3.',
            kind: 'grid',
            rows: ['Sandwich 1', 'Sandwich 2', 'Sandwich 3', 'Sandwich 4'],
            cols: ['Drink 1', 'Drink 2', 'Drink 3'],
            on: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [3, 2]],
          },
          subgoals: [
            {
              label: 'A sandwich and a drink: multiply',
              detail: 'Each of the 4 sandwiches can go with any of the 3 drinks. That is 3 + 3 + 3 + 3, or 4 × 3 = 12 meal deals. Multiplying is a quick way to add the same number again and again: 3 drinks for the first sandwich, 3 for the second, and so on.',
              socratic: 'Pick one sandwich. How many meal deals can you make with it? And how many sandwiches could you have started with?',
            },
            {
              label: 'A drink or a cake: add',
              detail: 'You take one thing from the two lists together, so there are 3 + 2 = 5 snacks. You are not pairing anything up here. You walk away with one item, so each item is one possible snack.',
              socratic: 'If you may take only one item, a drink or a cake, how many items are you choosing from?',
            },
            {
              label: 'Check that nothing is on both lists',
              detail: 'No item is both a drink and a cake, so nothing has been counted twice. If something were on both lists, 3 + 2 would be too many. This is the question to ask every time you add. Say a fruit juice were sold as a drink and as a cake: you would count it twice.',
              socratic: 'When would 3 + 2 give too many snacks?',
            },
            {
              label: 'Put the two together',
              detail: 'A lunch is a sandwich and a snack, so multiply: 4 × 5 = 20. The word "and" joins two choices you make one after the other. Each of the 4 sandwiches can go with any of the 5 snacks, so the snack count goes in as one number.',
              socratic: 'A lunch is a sandwich and then a snack. You know how many of each there are. What do you do with the two numbers?',
            },
          ],
          answer: '12 meal deals, 5 snacks and 20 lunches.',
        },
        watchOut: 'The number of options can change as you go. How many two-digit numbers have two different digits? The first digit cannot be 0, so it has 9 options. The second can be 0 but cannot repeat the first, so it also has 9. That makes 9 × 9 = 81.',
      },
      {
        id: 'ordered-selections-are-a-descending-product-and-unordered-ones-divide-by-the-orderings',
        conceptId: 'counting-principles',
        position: 2,
        statement: 'When order matters, multiply a shrinking number of options, such as 6 × 5 × 4. When order does not matter, divide that by the number of ways to shuffle the things you picked.',
        workedExample: {
          problem: 'Six runners are in a race. (a) In how many ways can gold, silver and bronze be won? (b) The first three all go through to the final. How many different groups of three could go through?',
          picture: {
            caption: 'All six orders of Ana, Ben and Cal. For the medals these are 6 different results. For the final they are 1 group.',
            kind: 'grid',
            rows: ['Order 1', 'Order 2', 'Order 3', 'Order 4', 'Order 5', 'Order 6'],
            cols: ['First', 'Second', 'Third'],
            on: [],
            text: [
              ['Ana', 'Ben', 'Cal'],
              ['Ana', 'Cal', 'Ben'],
              ['Ben', 'Ana', 'Cal'],
              ['Ben', 'Cal', 'Ana'],
              ['Cal', 'Ana', 'Ben'],
              ['Cal', 'Ben', 'Ana'],
            ],
          },
          subgoals: [
            {
              label: 'Give out the medals one at a time',
              detail: 'Any of 6 can win gold. That leaves 5 for silver and 4 for bronze: 6 × 5 × 4 = 120. The number goes down by one each time because a runner who has won a medal cannot win another. You stop after three numbers because there are three medals.',
              socratic: 'How many runners could win gold? Once that is settled, how many are left for silver?',
            },
            {
              label: 'Ask whether order still matters',
              detail: 'For the final it does not. Ana, Ben, Cal is the same group as Cal, Ana, Ben, but the list of 120 has both. Look for what the question cares about. With medals, swapping two names changes who gets the gold. Here, swapping them changes nothing.',
              socratic: 'Swap the gold and bronze winners. Is it a different medal result? Is it a different group going to the final?',
            },
            {
              label: 'Count how often each group is repeated',
              detail: 'Three people can be put in order in 3 × 2 × 1 = 6 ways, so every group appears 6 times in the 120. Any of the 3 can be written first, then either of the 2 left, then the last one. That is the medal method again, on a list of three.',
              socratic: 'Take one group: Ana, Ben and Cal. In how many different orders do those same three appear in the medal list?',
            },
            {
              label: 'Divide',
              detail: '120 / 6 = 20 groups. This is called "6 choose 3" and written C(6, 3). Every group was counted 6 times, so the 120 is 6 times too big. Dividing puts that right.',
              socratic: 'If the list has 120 entries and every group is in it 6 times, how many groups are there?',
            },
            {
              label: 'Use the shortcut for big groups',
              detail: 'Choosing who goes also chooses who stays. So choosing 4 of the 6 is the same count as choosing 2 to leave out: (6 × 5) / 2 = 15. You can check it the long way: (6 × 5 × 4 × 3) / (4 × 3 × 2 × 1) = 360 / 24 = 15. Use the shortcut whenever you choose more than half.',
              socratic: 'Suppose 4 of the 6 went through. Would it be easier to count the ones who go, or the ones who stay?',
            },
          ],
          answer: '120 ways to win the medals, and 20 groups for the final.',
        },
        watchOut: 'Ask yourself: if I swap two of the things I picked, is that a different result? For medals, yes. For a team, no.',
      },
      {
        id: 'three-overlapping-sets-need-the-triple-added-back-after-the-pairs-remove-it-entirely',
        conceptId: 'counting-principles',
        position: 3,
        statement: 'If groups overlap, adding their sizes counts some people twice, so subtract the overlaps. With three groups, then add back anyone who is in all three.',
        workedExample: {
          problem: 'In a class, 12 pupils play football, 10 play tennis and 8 swim. 4 do football and tennis, 3 do football and swimming, 2 do tennis and swimming. 1 of them does all three. How many pupils do at least one of these?',
          picture: {
            caption: 'Every pupil is in exactly one region. The seven numbers add to 22.',
            kind: 'sets',
            names: ['Football 12', 'Tennis 10', 'Swimming 8'],
            holds: { a: '6', b: '5', c: '4', ab: '3', ac: '2', bc: '1', abc: '1' },
          },
          subgoals: [
            {
              label: 'Add the three groups',
              detail: '12 + 10 + 8 = 30. This counts someone who does two of them twice. That is a good first guess, and it is too big. A pupil who plays football and tennis is in the 12 and also in the 10.',
              socratic: 'Leo plays football and tennis. How many times is he counted in 12 + 10 + 8?',
            },
            {
              label: 'Subtract the pairs',
              detail: 'Take off each overlap once: 4 + 3 + 2 = 9, and 30 − 9 = 21. A pupil who does exactly two sports was counted twice. Taking off one overlap leaves them counted once, which is what you want.',
              socratic: 'To count Leo once and not twice, what has to come off?',
            },
            {
              label: 'Look at the pupil who does all three',
              detail: 'That pupil was added 3 times and is in all three overlaps, so they were taken off 3 times. Right now they are not counted at all. They are in football, tennis and swimming, so 3 times in. They are in football-and-tennis, football-and-swimming and tennis-and-swimming, so 3 times out. 3 − 3 = 0.',
              socratic: 'One pupil does all three. They were added three times. How many of the three overlaps are they in, and so how many times were they taken off?',
            },
            {
              label: 'Add them back',
              detail: '21 + 1 = 22. You want every pupil to be counted exactly once. The only one who was not is the pupil who does all three, and there is 1 of them.',
              socratic: 'That pupil is now counted zero times. How do you put it right?',
            },
            {
              label: 'Check with each kind of pupil',
              detail: 'Football only 6, tennis only 5, swimming only 4, exactly two of them 3 + 2 + 1, all three 1. That adds to 22. To get "football only", start with 12 and take away everyone in an overlap: 12 − 3 − 2 − 1 = 6. The others work the same way.',
              socratic: 'Split the pupils into kinds that do not overlap, such as football only. What do the kinds add to?',
            },
          ],
          answer: '22 pupils.',
        },
        watchOut: '"4 do football and tennis" includes the one who does all three. If it said "only football and tennis", you would have to work with different numbers.',
      },
    ],
  },
]

/**
 * No edges, and the reason is containment rather than a judgement about which
 * edges are worth declaring.
 *
 * An authored ontology's edges may only name concepts it contains, or
 * `ontologyProblems` reports an unknown endpoint. This subject holds a single
 * concept, so there is no internal pair to join — and BOTH of that concept's
 * prerequisites are authored concepts of other subjects, `sets` in
 * `sets-and-membership` and `binomial-theorem` in `rational-expressions`. Being
 * authored elsewhere fails the containment test exactly as being an unwritten map
 * node does, so both stranded edges live in `DISCRETE_MATHEMATICS.links` in
 * atlas-structures.ts, which is the area that owned the departing node.
 *
 * THAT IS TWO ENTRIES FROM ONE PROMOTION, where the four before it added one
 * each. The rule ontology-proof.ts stated — an edge is owned by the node that
 * DECLARES it, so walking up a chain strands exactly one edge per step — is not
 * contradicted; its PRECONDITION has gone. "Walking up a chain" described the
 * four promotions out of this area because each departing node had one `needs`
 * into the subject below it. This node has two `needs` into two different
 * subjects, neither of which would take it, so there is no chain to walk and the
 * per-step count of one has nothing to be a count of. A future run should read
 * "one edge per step" as a fact about chains rather than about promotions.
 *
 * WHAT THIS SUBJECT WOULD GAIN A REAL EDGE FROM is the one node this promotion
 * makes ready. `combinatorial-identities` needs this concept and
 * `mathematical-induction`, which is authored in `functions-and-inverses` — so it
 * is ready now and was not before. Authored HERE it would make
 * `counting-principles → combinatorial-identities` an ordinary `needs` in the
 * array below, the first edge this file could hold, and would strand only the
 * induction edge. That is the cheapest shape available anywhere on the map after
 * this promotion, and it is recorded as a measurement rather than as a
 * recommendation: the next run should recompute the field, because this sentence
 * is exactly the kind the forty-second and forty-third promotions had to correct
 * in their predecessors.
 *
 * Declared as an empty array rather than left off, because `ConceptOntology`
 * requires it and because an explicit empty list is the difference between "there
 * are none" and "somebody forgot".
 */
const EDGES: ConceptEdge[] = []

export const COUNTING_AND_ARRANGEMENTS: ConceptOntology = {
  subject,
  concepts: CONCEPTS,
  edges: EDGES,
}
