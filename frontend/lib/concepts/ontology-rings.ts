/**
 * Rings and fields — the twenty-first subject, and one concept.
 *
 * `rings` was a node of `abstract-algebra` in atlas-structures.ts, promoted out
 * of it at the eighty-first. `atlasProblems` rejects a map node whose id
 * collides with an authored concept — the composed list would hold two entries
 * for the id and the shadowing copy has no knowledge points, so a fully authored
 * concept would read as unteachable — so promoting is a MOVE out of that array
 * rather than a fill-in, and the node had to go.
 *
 * ── WHY THIS IS A NEW SUBJECT AND NOT A CONCEPT OF `operations-and-axioms` ──
 *
 * This is the first subject founded on an explicit human ruling rather than on
 * an author's reading of where a node belongs, and the ruling is the thing to
 * read before changing anything here.
 *
 * `operations-and-axioms` bounds itself at ONE OPERATION. Its `covers` says so
 * in terms and names rings as the layer it does not reach: "no RINGS, which need
 * a second operation and a law relating the two, a layer nothing here reaches
 * because no more than one operation is ever in play at a time". That is a
 * difference of KIND rather than one more theorem up, which is what made it a
 * stopping point instead of a clause to be overturned — and it is still written
 * there, unchanged by this promotion. Only the clause locating the node was
 * edited, because that clause became false the moment the node left the map.
 *
 * So `rings` had no host. The twenty-first subject had been DEFERRED rather than
 * declined, on the stated ground that "one node does not pay the seven-file
 * armature a subject costs, and the honest trigger is a SECOND two-operation
 * node coming ready". At the time of that deferral the one node was this one.
 * The eightieth promotion then made `representation-theory` ready, and the only
 * thing refusing it is the same ONE OPERATION boundary — a vector space being a
 * second operation. The predicate that shuts that node is therefore the
 * predicate the deferral was watching for, and the trigger fired. Ruled on
 * 2026-12-10 and founded here.
 *
 * TWO BOUNDS CAME WITH THE RULING AND BOTH ARE LOAD-BEARING.
 *
 * FIRST, THIS SUBJECT DOES NOT HOST `representation-theory`, and that is not an
 * omission to be tidied up by a later run. The node belongs with neither
 * `operations-and-axioms`, which is one-operation bound, nor
 * `matrices-and-determinants`, which declines answers that are "itself a matrix,
 * or a polynomial solved". It is not the ring/field layer either: a
 * representation is a group realised inside linear algebra, not a structure
 * whose axioms name two operations and a law relating them. So it stays homeless
 * and stays refused, and a subject of its own is a separate and larger question.
 * Do not sweep it in here to make the map look finished.
 *
 * SECOND, FOUNDING THIS SUBJECT IS NOT PERMISSION TO EMPTY AN AREA. Two
 * questions were left open by the same ruling — `quadratic-forms` as a
 * sixteenth departure from `linear-algebra`, and this area's own ceiling — and
 * `linear-algebra`, `algebra-foundations` and `number-theory` all sit on the
 * five-node stub floor. `rings` was takeable precisely because
 * `abstract-algebra` had eight nodes and three of headroom, so no floor literal
 * is touched by this change and nothing needed merging to land it.
 *
 * ── WHAT IS WRITTEN HERE AND WHAT THE NAME PROMISES ───────────────────────
 *
 * ONE concept of two. The subject is named for the layer rather than for its
 * contents, which is a thing worth stating plainly rather than letting a reader
 * discover: `fields` is still a NODE on the map in atlas-structures.ts, and so
 * are `ideals-and-quotient-rings`, `unique-factorisation-domains`,
 * `polynomial-rings`, `field-extensions` and `galois-theory`. Nothing about
 * quotients, ideals, factorisation or extensions is in here, and `covers` below
 * says which of those this subject expects to take and which it does not.
 *
 * `EDGES` IS EMPTY AND MUST STAY EMPTY UNTIL A SECOND CONCEPT ARRIVES. Both of
 * the promoted node's `needs` point outside this subject — `groups` into
 * `operations-and-axioms`, `polynomial-arithmetic` into `rational-expressions` —
 * and an authored ontology may name only concepts it contains, so
 * `ontologyProblems` reports an unknown endpoint for either. Both edges are
 * `links` entries on `ABSTRACT_ALGEBRA` instead, filed with the area that OWNED
 * the departing node. The two ways to get that wrong are opposite: a run that
 * "tidied" either edge into this array would be caught by `ontologyProblems`,
 * and a run that DROPPED either would be caught only by the `links` assertions
 * in tests/atlas.mjs, which is the quieter failure and the reason those
 * assertions name both edges by hand.
 *
 * This is the first founding where BOTH stranded edges were already gating from
 * the moment they existed, both far ends being authored. Most stranded edges
 * point at a node still on the map and constrain nothing until it is written,
 * which is exactly why they are easy to drop.
 */
import type { Concept, ConceptEdge, ConceptOntology, Subject } from './types'

const subject: Subject = {
  id: 'rings-and-fields',
  name: 'Rings and fields',
  covers:
    'ONE SET CARRYING TWO OPERATIONS, and what the second one is NOT asked to do. Everything '
    + 'below `rings` has at most one operation in play at a time, which is the boundary '
    + '`operations-and-axioms` writes into its own `covers` and the reason this subject exists '
    + 'separately rather than as one more layer there. A RING is a set with an addition making '
    + 'it an abelian GROUP — that structure taken whole from the subject below and not rebuilt '
    + '— together with a multiplication that is associative and has an identity, and ONE LAW '
    + 'relating the two: DISTRIBUTIVITY, a(b + c) = ab + ac and (b + c)a = ba + ca. Both '
    + 'directions are demanded because multiplication is not required to commute and neither '
    + 'form follows from the other; a condition on an ordered TRIPLE rather than a pair, so on '
    + 'an n-member set it is 2n³ checks where associativity of one operation was n³, and that '
    + 'factor of two is the whole price of letting matrices in. '
    + 'WHAT THE SECOND OPERATION IS NOT ASKED FOR IS INVERSES, and the asymmetry is the '
    + 'subject. Requiring them would throw out the integers, which are the example the '
    + 'definition exists to hold; requiring commutativity would throw out the 2×2 matrices, '
    + 'which are the other one. That is the same move `groups` made in leaving commutativity '
    + 'off because the symmetries of a figure fail it, and it is made twice here. The integers, '
    + 'the polynomials with rational coefficients and the 2×2 integer matrices therefore become '
    + 'the SAME KIND OF OBJECT, and a claim proved from the demands alone holds in all three. '
    + 'The even integers are not one, failing on the multiplicative identity alone — a '
    + 'convention this subject states rather than assumes, some books calling that a ring too. '
    + 'The law earns its keep immediately: 0·a = 0 is DERIVED and not demanded, from '
    + '0·a = (0 + 0)·a = 0·a + 0·a and cancellation in the additive group, and the same move '
    + 'gives (−a)b = −(ab) — so "minus times minus is plus" is a theorem about any ring and not '
    + 'a rule of arithmetic. Cancellation is available there because addition IS a group, and '
    + 'nothing resembling it is available for the multiplication, which is the asymmetry '
    + 'showing up as a method rather than as a definition. '
    + 'THEN WHAT FILLS THE GAP THE MISSING INVERSES LEAVE, which has no analogue one layer '
    + 'down. A UNIT is a member with a multiplicative inverse, and in the integers exactly two '
    + 'of infinitely many members are units. A ZERO DIVISOR is a NONZERO member multiplying '
    + 'some other nonzero member to 0 — impossible in a group, where a ∗ b = a ∗ c forces '
    + 'b = c. The integers have none; ℤ/12 has seven, and its four units 1, 5, 7 and 11 are '
    + 'each their own inverse, so 4 + 7 + 1 = 12 and the two names exhaust what is there. Zero '
    + 'itself is excluded by definition, since otherwise every ring with more than one member '
    + 'would have a zero divisor and the word would say nothing. A commutative ring with none '
    + 'is an INTEGRAL DOMAIN, and what the absence buys is exactly CANCELLATION: ab = ac with '
    + 'a ≠ 0 gives a(b − c) = 0 and so b = c, a step that fails in ℤ/12 at 3·4 = 3·8 = 0 with '
    + '4 ≠ 8. Where the modulus is a product of two distinct primes the zero divisors can be '
    + 'counted without searching — the multiples of p and the multiples of q, with no member '
    + 'below pq a multiple of both, so p + q − 2 of them, which is 6 for ℤ/15 and 10 for ℤ/35. '
    + 'The count does NOT extend to a modulus that is not squarefree: ℤ/12 has seven zero '
    + 'divisors and 2 + 3 − 2 is 3. '
    + 'AND THEN THE GROUP COMES BACK, which is the result that makes the layer below a '
    + 'component of this one rather than a stage left behind. The UNITS of any ring form a '
    + 'GROUP under multiplication: closure because (ab)(b⁻¹a⁻¹) = 1, in that order because the '
    + 'operation may not commute, with associativity inherited, 1 as the identity, and inverses '
    + 'by definition. The integers\' unit group has two members. The polynomials over ℚ are an '
    + 'infinite ring whose units are exactly the nonzero CONSTANTS, and the reason is degree: '
    + 'deg(fg) = deg f + deg g, so fg = 1 forces both degrees to 0 — the same law giving that '
    + 'ℚ[x] has no zero divisors, since the leading coefficients multiply and ℚ has none. The '
    + '2×2 matrices over ℤ/q for PRIME q have a unit group that can be counted outright: a '
    + 'first row that is any nonzero vector and a second that is not a multiple of it, so '
    + '(q² − 1)(q² − q), which is 6 of the 16 matrices at q = 2 and 48 of 81 at q = 3 — non-'
    + 'units getting RARER as q grows, there being more directions for a second row to miss. '
    + 'The count needs q prime at exactly one step, "the multiples of a nonzero vector number '
    + 'q" requiring a nonzero scalar times a nonzero vector to stay nonzero, which is ℤ/q '
    + 'having no zero divisors — so the zero-divisor layer is load-bearing in the unit count '
    + 'and not merely adjacent to it. And those six at q = 2 realise ALL SIX rearrangements of '
    + 'the three nonzero vectors, so that unit group IS the six symmetries of an equilateral '
    + 'triangle, the group the subject below worked in throughout, arrived at from the other '
    + 'direction. '
    + 'What is NOT here is the rest of this subject\'s own layer, and the honest statement is '
    + 'that ONE concept of the ring/field layer is written and the name promises more than the '
    + 'contents. `fields` — every nonzero member a unit — is still a NODE on the map in '
    + 'atlas-structures.ts and is the concept this subject expects to take next; so are '
    + '`ideals-and-quotient-rings`, `unique-factorisation-domains`, `polynomial-rings`, '
    + '`field-extensions` and `galois-theory`. Nothing about IDEALS, quotient rings, '
    + 'factorisation, irreducibility or extensions is in here, and no attempt is made to '
    + 'gesture at them: the quotient construction is the ring analogue of a normal subgroup and '
    + 'needs the normality argument `quotient-groups` holds, which is a layer this concept does '
    + 'not reach. REPRESENTATION THEORY IS REFUSED HERE AND NOT MERELY ABSENT, which is the one '
    + 'exclusion a reader is most likely to think a mistake, this subject being the newest and '
    + 'the node being homeless. A representation is a group realised inside linear algebra, not '
    + 'a structure whose axioms name two operations and a law relating them, so it is not of '
    + 'this layer however convenient a home would be. Also absent: the CHARACTERISTIC of a '
    + 'ring, the direct product of two rings, and any ring that is not one of the four this '
    + 'concept works in — ℤ, ℚ[x], ℤ/n and the 2×2 matrices. And no task below asks for a '
    + 'verdict, a matrix or a polynomial: the engine grades an expression, so every question '
    + 'asks for a COUNT, and the three counts are a number of checks, a number of zero divisors '
    + 'and a number of units.',
  medium: 'theorem',
  facetName: 'Concept',
  facetDoes: 'Which concept the statement has to be about.',
}

const CONCEPTS: Concept[] = [
  {
    id: 'rings',
    name: 'Rings',
    subjectId: subject.id,
    scope: {
      id: 'rings',
      label: 'Rings',
      /*
       * The map node's `terms` as the hint and its pattern unchanged, like every
       * promotion since the fourth, and for the reason those runs give: widening
       * a pattern in the same change that adds material moves the recognition
       * figure in tests/atlas.mjs and the written-concept count at once, and
       * afterwards nothing can say which edit moved which.
       *
       * BOTH BRANCHES ARE LIVE, and the first one is live only because it has no
       * trailing `\b`. `^ring \(mathematics\)` ends in an escaped parenthesis,
       * which is exactly the shape that kills a branch when a word boundary
       * follows it — `\b` after a non-word character demands a word character
       * next, and a title ends after the closing bracket. That is the fault
       * `binary-operations` and `subgroups-and-cosets` carry, and it is also
       * carried RIGHT NOW by the node this concept leaves behind:
       * `ideals-and-quotient-rings` matches `/\b(ideal \(ring theory\)|quotient
       * ring)\b/i`, whose first alternative can never fire on a title that ends
       * there. Measured, not reasoned about: "Ideal (ring theory)" is matched by
       * THIS concept and not by that node.
       *
       * So this pattern claims "Ideal (ring theory)" and "Unit (ring theory)" as
       * well as "Ring (mathematics)" and "Ring theory", because `\bring theory\b`
       * fires wherever that phrase appears parenthesised. The second of those is
       * right and the first is not, and it is left alone deliberately: the
       * overlap exists in the shipped map already, repairing it means editing a
       * node this promotion does not touch, and narrowing a pattern while adding
       * material is the confound the paragraph above refuses. Recorded here so
       * the next run to author `ideals-and-quotient-rings` finds it rather than
       * rediscovering it.
       *
       * THE RECALL SHORTFALL IS FIVE TERMS AND IT IS WORTH STATING. "Rings"
       * plural, "Ring" alone, "Commutative ring", "Integral domain" and "Zero
       * divisor" all MISS — the last three being `terms` entries and the second
       * being the article an encyclopaedia would most likely use. The pattern is
       * carried verbatim regardless and the misses are ASSERTED in
       * tests/concepts-logic.mjs rather than repaired. One correct exclusion
       * falls out of the same character class: "String theory" contains the
       * letters of "ring theory" and does not match, the `\b` wanting a non-word
       * character before the r and finding the t of "string". So does
       * "Representation theory", which this concept must not claim and does not.
       */
      hint: 'ring commutative ring unit zero divisor integral domain',
      match: /^ring \(mathematics\)|\bring theory\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'count-the-checks-the-one-law-relating-two-operations-demands',
        statement:
          'Produce the number of separate checks DISTRIBUTIVITY demands on an n-member set, and '
          + 'so read the one law relating a ring\'s two operations as a condition on an ordered '
          + 'TRIPLE rather than on a pair — which is why it cannot be read off an operation '
          + 'table the way commutativity can. And so account for the factor of two: both '
          + 'a(b + c) = ab + ac and (b + c)a = ba + ca are demanded, neither follows from the '
          + 'other while multiplication may fail to commute, and that factor is the entire '
          + 'price of admitting the 2×2 matrices.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'count-the-zero-divisors-of-a-modulus-that-is-two-primes',
        statement:
          'Produce the number of ZERO DIVISORS of ℤ/pq for distinct primes p and q, and so use '
          + 'the fact that has no analogue in a group: a nonzero member can multiply another '
          + 'nonzero member to 0, where a ∗ b = a ∗ c forced b = c one layer down. And so read '
          + 'the nonzero members of ℤ/n as exhausted by the units and the zero divisors with '
          + 'nothing left over, and name what their absence buys — CANCELLATION, which fails in '
          + 'ℤ/12 at 3·4 = 3·8 with 4 ≠ 8.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'count-the-units-of-a-matrix-ring-and-name-the-group-they-form',
        statement:
          'Produce the number of UNITS of the 2×2 matrices over ℤ/q for prime q, and so find '
          + 'the group axioms returning INSIDE a ring rather than being left behind by the '
          + 'second operation — the units of any ring being a group under multiplication, '
          + 'closed because (ab)(b⁻¹a⁻¹) = 1. And so identify one such unit group outright: the '
          + 'six at q = 2 realise every rearrangement of the three nonzero vectors, so they are '
          + 'the six symmetries of an equilateral triangle reached from the other direction.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'a-ring-is-two-operations-and-one-law-and-the-second-gives-no-inverses',
        conceptId: 'rings',
        statement:
          'Everything below this concept has at most ONE operation in play at a time. A RING has '
          + 'two. Its addition makes the set an abelian GROUP — that structure taken whole from '
          + '`groups` and not rebuilt — and its multiplication is asked for two things only: '
          + 'that it be ASSOCIATIVE, and that it have an IDENTITY. It is not asked to COMMUTE '
          + 'and it is not asked for INVERSES. The two operations are then related by one law, '
          + 'DISTRIBUTIVITY: a(b + c) = ab + ac, together with (b + c)a = ba + ca. Both '
          + 'directions are demanded separately, because neither follows from the other while '
          + 'multiplication may fail to commute — and each is a condition on an ordered TRIPLE, '
          + 'so on an n-member set the two come to 2n³ checks where associativity of a single '
          + 'operation was n³. WHAT IS LEFT OFF IS THE POINT. Requiring multiplicative inverses '
          + 'would throw the integers out of the definition, and requiring commutativity would '
          + 'throw out the 2×2 matrices; those are the two examples the definition exists to '
          + 'hold together, so both demands are dropped. It is the move `groups` already made '
          + 'once, leaving commutativity off because the symmetries of a figure fail it, made '
          + 'twice over. A multiplicative identity IS required here, which is a convention and '
          + 'not a theorem: it is what rules the even integers out, and some books call those a '
          + 'ring as well. The law earns its keep at once, because 0·a = 0 is DERIVED rather '
          + 'than demanded — 0·a = (0 + 0)·a = 0·a + 0·a, and the term cancels because addition '
          + 'is a group. Nothing resembling that cancellation is available for the '
          + 'multiplication, which is the asymmetry turning up as a method rather than as a '
          + 'definition.',
        position: 1,
        workedExample: {
          problem:
            'Each of these carries its usual addition and multiplication: the INTEGERS, the 2×2 '
            + 'matrices with INTEGER entries, and the EVEN integers. Which of the three are '
            + 'rings, and which single demand decides it? Then derive 0·a = 0 from the demands '
            + 'rather than assuming it, and say what the same move gives for (−a)b.',
          subgoals: [
            {
              label: 'Check the additive half first, and find that it separates none of the three',
              detail:
                'The demand is that addition make the set an abelian group, which is `groups`\' '
                + 'own four demands plus commutativity, read off rather than re-proved. The '
                + 'integers: closed, associative, 0 is the identity, −a inverts a, and a + b = '
                + 'b + a. The 2×2 integer matrices: addition is entrywise, so each demand holds '
                + 'in each of the four slots at once — the zero matrix is the identity and '
                + 'entrywise negation the inverse. The even integers: even + even is even, 0 is '
                + 'even, and the negative of an even number is even. So all three pass, and '
                + 'that is the useful outcome of this step rather than a formality: the additive '
                + 'half rules nothing out, so whatever separates these three lives in the '
                + 'SECOND operation.',
              socratic:
                'Take each of the three under addition ALONE. Is a sum of two members always a '
                + 'member? Which member is the additive identity, and is it in the set? Does '
                + 'every member have an inverse that is also in the set? Now count how many of '
                + 'the three this demand rules out — and what does that answer tell you about '
                + 'where to look next?',
            },
            {
              label: 'Check what multiplication IS asked for — associativity and an identity',
              detail:
                'Associativity: integer multiplication has it; matrix multiplication has it for '
                + 'every three matrices; and the even integers inherit it from the integers. '
                + 'Again no separation. The IDENTITY is where the three come apart. The integers '
                + 'have 1. The matrices have the identity matrix, with 1 down the diagonal and 0 '
                + 'elsewhere. The even integers have NOTHING: a multiplicative identity would '
                + 'have to satisfy a · e = a for every even a, which forces e = 1, and 1 is not '
                + 'even. So the even integers fail, and they fail on exactly one demand — '
                + 'closure, associativity, distributivity and the whole additive half all hold. '
                + 'That this single demand is what excludes them is a CONVENTION, stated here '
                + 'rather than assumed: a book that does not require an identity calls them a '
                + 'ring, and this subject does not.',
              socratic:
                'Which two demands does a ring make on its multiplication? Check associativity '
                + 'in all three — does it separate them? Now look for a multiplicative '
                + 'identity: write down what a · e = a must hold for in the even integers, and '
                + 'solve it. Is the answer in the set? And how many of the other demands does '
                + 'that set satisfy, so how much turns on this one?',
            },
            {
              label: 'Check what multiplication is NOT asked for, and see why each is left off',
              detail:
                'COMMUTATIVITY is not demanded, and the matrices are why. Take A with rows '
                + '(1, 1) and (0, 1) and B with rows (1, 0) and (1, 1). Then AB has rows (2, 1) '
                + 'and (1, 1), while BA has rows (1, 1) and (1, 2) — different matrices, so '
                + 'multiplication here does not commute. INVERSES are not demanded, and the '
                + 'integers are why: a · b = 1 over the integers forces both to be 1 or both '
                + '−1, so all but two of infinitely many members have no inverse. Each omission '
                + 'is therefore keeping one of the two motivating examples inside the '
                + 'definition, and this is the same reasoning `groups` used in leaving '
                + 'commutativity off — requiring it would have thrown the symmetries of a '
                + 'figure out of the definition written for them. The difference is that here '
                + 'the move is made twice and the two examples it protects are different ones.',
              socratic:
                'Multiply A with rows (1, 1), (0, 1) by B with rows (1, 0), (1, 1), then '
                + 'multiply them the other way round. Are the answers the same? Now solve '
                + 'a · b = 1 over the integers — how many members have a multiplicative '
                + 'inverse, out of how many? So if a ring DID demand commutativity, which '
                + 'example would be lost, and if it demanded inverses, which one? What does '
                + 'that tell you about why the definition is shaped this way?',
            },
            {
              label: 'Count what the one remaining law demands, and notice its shape',
              detail:
                'Distributivity is the only demand mentioning both operations, and it is where '
                + 'the two forms matter. a(b + c) = ab + ac names an ordered triple (a, b, c); '
                + '(b + c)a = ba + ca names one too, and it is a genuinely separate claim '
                + 'whenever multiplication fails to commute — so a ring on an n-member set '
                + 'carries 2n³ of these checks, against n³ for the associativity of a single '
                + 'operation. The factor of two is exactly the price of letting the matrices in: '
                + 'a COMMUTATIVE ring\'s two distributive laws say the same thing and collapse '
                + 'to n³. The shape also explains why this demand cannot be eyeballed. '
                + 'Commutativity of an operation is visible in an operation table as symmetry '
                + 'across the diagonal; a condition on triples is not visible in a table of '
                + 'pairs at all.',
              socratic:
                'Write out both distributive laws. How many members of the set does each one '
                + 'mention, and are they the same claim? Under what condition would the two '
                + 'collapse into one? So on a set of n members, how many checks is each law, and '
                + 'how many are the two together — and how does that compare with the count for '
                + 'associativity of one operation?',
            },
            {
              label: 'Derive 0·a = 0, which is the first work the law does',
              detail:
                'It is not a demand and it is not arithmetic carried over. 0 = 0 + 0 because 0 '
                + 'is the additive identity, so 0·a = (0 + 0)·a, and distributivity turns the '
                + 'right side into 0·a + 0·a. Now add the additive inverse of 0·a to both sides '
                + '— which exists because addition is a GROUP, by demand — and the left becomes '
                + '0 and the right becomes 0·a. So 0·a = 0 in every ring there is. The same move '
                + 'gives the other familiar rule: ab + (−a)b = (a + (−a))b = 0·b = 0, so (−a)b '
                + 'is the additive inverse of ab, which is to say (−a)b = −(ab) — and twice over, '
                + '(−a)(−b) = ab. "Minus times minus is plus" is therefore a theorem about any '
                + 'ring and not a rule of arithmetic. NOTICE WHICH HALF DID THE WORK: the '
                + 'cancellation step used the additive group\'s inverses, and the multiplication '
                + 'has none to offer. Every derivation at this layer leans the same way, which '
                + 'is what the asymmetry in the definition costs and buys.',
              socratic:
                'Start from 0 = 0 + 0 and multiply both sides by a on the right. What does '
                + 'distributivity give you? You now have x = x + x for x = 0·a — which demand '
                + 'lets you cancel one copy, and which operation does it belong to? Now try the '
                + 'same trick on ab + (−a)b by factoring out the b: what does the bracket come '
                + 'to, so what is (−a)b? And at which step did you need the multiplication to '
                + 'have inverses — did you?',
            },
          ],
          answer:
            'The integers and the 2×2 integer matrices are rings; the even integers are not. The '
            + 'single demand that decides it is the MULTIPLICATIVE IDENTITY, since a · e = a for '
            + 'every even a forces e = 1 and 1 is not even — every other demand holds for them, '
            + 'and requiring an identity at all is this subject\'s stated convention. The '
            + 'matrices do not commute, A with rows (1, 1), (0, 1) and B with rows (1, 0), '
            + '(1, 1) giving AB with rows (2, 1), (1, 1) against BA with rows (1, 1), (1, 2); '
            + 'the integers have only 1 and −1 as multiplicative inverses. Neither of those is a '
            + 'fault, because neither demand is made, and dropping each is what keeps one of the '
            + 'two examples inside the definition. 0·a = 0 is derived: 0·a = (0 + 0)·a = '
            + '0·a + 0·a by distributivity, then one copy cancels using the ADDITIVE group\'s '
            + 'inverses. The same move gives (−a)b = −(ab), since ab + (−a)b = (a + (−a))b = '
            + '0·b = 0',
        },
      },
      {
        id: 'a-unit-is-rare-and-the-nonzero-members-left-over-multiply-to-zero',
        conceptId: 'rings',
        statement:
          'In a GROUP every member has an inverse. A ring\'s second operation gives almost none, '
          + 'and the two words this point introduces are what fills the gap. A UNIT is a member '
          + 'with a multiplicative inverse: in the integers there are exactly two, out of '
          + 'infinitely many members. A ZERO DIVISOR is a NONZERO member a for which some '
          + 'nonzero b has ab = 0 — and nothing like it can happen one layer down, where '
          + 'a ∗ b = a ∗ c forces b = c and so nothing but the identity can be sent to the '
          + 'identity by multiplying. The integers have no zero divisors. ℤ/12 has seven, and its '
          + 'four units are each their own inverse, so 4 + 7 + 1 = 12 and the two names exhaust '
          + 'what is there with only 0 outside both. Zero is excluded from being a zero divisor '
          + 'BY DEFINITION, and not arbitrarily: 0·b = 0 holds in every ring, so including it '
          + 'would make every ring with more than one member have one and the word would say '
          + 'nothing. A commutative ring with no zero divisors is an INTEGRAL DOMAIN, and what '
          + 'their absence buys is exactly CANCELLATION — ab = ac with a ≠ 0 gives a(b − c) = 0 '
          + 'and therefore b = c. That step is the one ℤ/12 cannot take.',
        position: 2,
        workedExample: {
          problem:
            'In ℤ/12, find every unit and every zero divisor, and check that nothing is left '
            + 'over. Then do ℤ/15, where the modulus is a product of two distinct primes, and '
            + 'get the zero-divisor count without searching. Finally decide whether cancellation '
            + 'survives in either.',
          subgoals: [
            {
              label: 'Find the units by exhibiting an inverse, not by quoting a criterion',
              detail:
                'Work through 1 to 11 looking for a partner whose product is 1 in ℤ/12. 1·1 = 1. '
                + '5·5 = 25 = 24 + 1, so 1. 7·7 = 49 = 48 + 1, so 1. 11·11 = 121 = 120 + 1, so '
                + '1. Four units — 1, 5, 7 and 11 — and the striking thing is that each is its '
                + 'OWN inverse, which is a fact about 12 rather than a general one. The others '
                + 'cannot be units, and the reason is one line rather than seven searches: if '
                + 'ab = 1 in ℤ/12 then ab = 1 + 12k over the integers, so any factor common to '
                + 'a and 12 divides 1. Each of 2, 3, 4, 6, 8, 9 and 10 shares a factor with 12, '
                + 'so each is ruled out at once.',
              socratic:
                'Go along 1, 2, 3, … and for each ask whether any member multiplies it to 1 in '
                + 'ℤ/12. Which four work, and what do you notice about each one\'s partner? Now '
                + 'take the general case: if ab = 1 in ℤ/12, what equation does that give over '
                + 'the ordinary integers? What must a common factor of a and 12 then divide — '
                + 'and so which members are excluded without being tried?',
            },
            {
              label: 'Find the zero divisors by exhibiting a nonzero partner',
              detail:
                'A zero divisor needs a NONZERO partner taking it to 0. 2·6 = 12, which is 0 in '
                + 'ℤ/12. 3·4 = 12, so 0. 4·3 = 0. 6·2 = 0. 8·3 = 24, so 0. 9·4 = 36, so 0. '
                + '10·6 = 60, so 0. That is seven members — 2, 3, 4, 6, 8, 9, 10 — each with a '
                + 'witness written down rather than asserted. Every one of them shares a factor '
                + 'with 12, which is the same condition that stopped them being units, read the '
                + 'other way: if d > 1 divides both a and 12 then a · (12/d) is a multiple of '
                + '12, and 12/d is not 0 in ℤ/12 because d > 1. NOTHING OF THIS KIND EXISTS IN A '
                + 'GROUP, and that is worth being explicit about: there, multiplying by a fixed '
                + 'member is reversible, so only the identity can be carried to the identity.',
              socratic:
                'For each of 2, 3, 4, 6, 8, 9 and 10, find a NONZERO member of ℤ/12 that '
                + 'multiplies it to 0 — write the witness down each time. What do all seven have '
                + 'in common with 12, and how does that compare with what stopped them being '
                + 'units? Given d > 1 dividing both a and 12, can you name the partner directly? '
                + 'And why can no group have a pair like this?',
            },
            {
              label: 'Add the two lists up, and check nothing is unaccounted for',
              detail:
                'Four units, seven zero divisors, and 0 itself: 4 + 7 + 1 = 12, which is every '
                + 'member of ℤ/12 exactly once. So in this ring the two names EXHAUST the '
                + 'nonzero members, with no third category and no member in both lists — a '
                + 'member in both would be a unit a with ab = 0, whence b = a⁻¹ab = 0, '
                + 'contradicting b ≠ 0. The exhaustion is the claim worth carrying, and it is '
                + 'not a general fact about rings: the integers have two units, no zero '
                + 'divisors, and infinitely many members in neither list. It holds here because '
                + 'ℤ/12 is FINITE.',
              socratic:
                'Count your two lists and add 0. Does the total come to 12? Could a member be on '
                + 'both lists — suppose a is a unit and ab = 0, then multiply by a⁻¹ and see what '
                + 'b must be. Now try the same bookkeeping on the ordinary integers: how many '
                + 'units, how many zero divisors, and does anything like the exhaustion hold '
                + 'there? What is different about ℤ/12?',
            },
            {
              label: 'Change the modulus to two distinct primes, and replace the search by a count',
              detail:
                'In ℤ/15 the zero divisors are the members sharing a factor with 15, which is to '
                + 'say the multiples of 3 and the multiples of 5. The multiples of 3 below 15 '
                + 'are 3, 6, 9 and 12 — four of them, which is 5 − 1 — and the multiples of 5 '
                + 'are 5 and 10, which is 3 − 1. No member below 15 is a multiple of both, since '
                + 'the smallest such is 15 itself, so the two families do not overlap and the '
                + 'total is 4 + 2 = 6. In general, for n = pq with p and q distinct primes, the '
                + 'count is (q − 1) + (p − 1) = p + q − 2. The units are then everything else: '
                + '15 − 1 − 6 = 8. WHAT THIS DOES NOT EXTEND TO is a modulus that is not '
                + 'squarefree — ℤ/12 has seven zero divisors and 2 + 3 − 2 is 3, because 12 is '
                + '2² · 3 and the multiples of 2 and of 3 overlap at 6.',
              socratic:
                'Which members of ℤ/15 share a factor with 15? Split them into the multiples of '
                + '3 and the multiples of 5 and count each family — how many in each, expressed '
                + 'in terms of the other prime? Could a member below 15 be in both families, and '
                + 'why not? So what is the count for n = pq in general? Now test your formula on '
                + 'n = 12 — does it give seven, and if not, which step failed?',
            },
            {
              label: 'Ask whether cancellation survives, which is what the absence was for',
              detail:
                'In the integers, ab = ac with a ≠ 0 lets you conclude b = c: rewrite it as '
                + 'a(b − c) = 0, and since the integers have no zero divisors and a ≠ 0, the '
                + 'other factor must be 0. The step uses the absence of zero divisors and '
                + 'nothing else. In ℤ/12 it fails, and the counterexample is already on the list '
                + 'above: 3·4 = 12 = 0 and 3·8 = 24 = 0, so 3·4 = 3·8 with 3 ≠ 0, and yet 4 ≠ 8. '
                + 'So INTEGRAL DOMAIN — commutative, no zero divisors — is not a tidy extra '
                + 'condition; it is the exact hypothesis under which the cancelling everyone '
                + 'does by reflex is legitimate. The integers are one and ℤ/12 is not.',
              socratic:
                'Take ab = ac with a ≠ 0 and rearrange it so that one side is 0. What do you '
                + 'need to know about the ring to conclude that b − c is 0? Now look back at '
                + 'your ℤ/12 zero divisors and find two different members that 3 sends to the '
                + 'same thing. So in which of the two rings may you cancel, and what is the '
                + 'exact property that licenses it?',
            },
          ],
          answer:
            'ℤ/12 has four units — 1, 5, 7 and 11, each its own inverse since 25, 49 and 121 are '
            + 'all one more than a multiple of 12 — and seven zero divisors: 2, 3, 4, 6, 8, 9 '
            + 'and 10, with witnesses 2·6, 3·4, 4·3, 6·2, 8·3, 9·4 and 10·6 all landing on a '
            + 'multiple of 12. Nothing is left over, 4 + 7 + 1 = 12, and no member is on both '
            + 'lists. ℤ/15 has six zero divisors — the four multiples of 3 and the two of 5, '
            + 'with no overlap below 15 — which is (5 − 1) + (3 − 1) = 3 + 5 − 2, and so eight '
            + 'units. The formula is for a product of two DISTINCT primes only: ℤ/12 has seven '
            + 'and 2 + 3 − 2 is 3. Cancellation survives in the integers, which are an integral '
            + 'domain, and fails in ℤ/12 at 3·4 = 3·8 = 0 with 4 ≠ 8',
        },
      },
      {
        id: 'the-units-of-a-ring-form-a-group-and-here-it-is-the-group-below',
        conceptId: 'rings',
        statement:
          'The UNITS of any ring form a GROUP under multiplication, so the subject below is not '
          + 'a stage left behind when the second operation arrives — it reappears inside. '
          + 'Closure is the only demand needing an argument, and it is one line: '
          + '(ab)(b⁻¹a⁻¹) = a(bb⁻¹)a⁻¹ = 1, with the inverses written in the opposite order '
          + 'because the operation may not commute. Associativity is inherited, 1 is the '
          + 'identity, and inverses hold by the definition of a unit. The integers\' unit group '
          + 'has two members. The polynomials over ℚ are an INFINITE ring whose unit group is '
          + 'only the nonzero CONSTANTS, and the reason is `polynomial-arithmetic`\' degree law: '
          + 'deg(fg) = deg f + deg g, so fg = 1 forces both degrees to be 0 — the same law also '
          + 'giving that ℚ[x] has no zero divisors, since the leading coefficients multiply and '
          + 'ℚ has none to offer. And the 2×2 matrices over ℤ/q for PRIME q have a unit group '
          + 'small enough to count outright: (q² − 1)(q² − q), by choosing a nonzero first row '
          + 'and then a second row that is not a multiple of it. At q = 2 that is six of the '
          + 'sixteen matrices, and those six turn out to be a group already met.',
        position: 3,
        workedExample: {
          problem:
            'Count the units of the 2×2 matrices with entries in ℤ/2, then say WHICH group they '
            + 'form. Count the units again at q = 3. Then answer the same question for the '
            + 'polynomials over ℚ, where the ring is infinite.',
          subgoals: [
            {
              label: 'Check the units are a group at all, before counting one',
              detail:
                'Three of the four demands are free. Associativity is inherited from the ring\'s '
                + 'multiplication. The identity 1 is a unit, inverting itself. Every unit has an '
                + 'inverse, that being what the word means — and that inverse is itself a unit, '
                + 'inverted by the original. CLOSURE is the one needing work: if a and b are '
                + 'units, is ab? Try b⁻¹a⁻¹ as the candidate inverse and multiply out — '
                + '(ab)(b⁻¹a⁻¹) = a(bb⁻¹)a⁻¹ = a·1·a⁻¹ = 1, using associativity to regroup. THE '
                + 'ORDER IS NOT A TYPO: a⁻¹b⁻¹ would not work, because the b⁻¹ needs to meet the '
                + 'b first and the multiplication may not commute. So the set of units satisfies '
                + '`groups`\' demands, and the group it names is a genuine object rather than a '
                + 'turn of phrase.',
              socratic:
                'Go through the group demands one at a time against the set of units. Which three '
                + 'need no argument, and why does each come free? For closure: given units a and '
                + 'b, guess an inverse for ab and multiply it out to check. Why must the two '
                + 'inverses be written in the reverse order — what goes wrong with a⁻¹b⁻¹ if the '
                + 'multiplication does not commute?',
            },
            {
              label: 'Count the whole ring first, so the unit count has something to be out of',
              detail:
                'A 2×2 matrix over ℤ/2 has four entries, each independently one of the two '
                + 'members of ℤ/2. By the product rule that is 2⁴ = 16 matrices altogether, and '
                + 'they really are a ring: addition is entrywise and makes an abelian group, '
                + 'matrix multiplication is associative and has the identity matrix, and both '
                + 'distributive laws hold — the second being a separate claim here, since this '
                + 'is one of the rings whose multiplication does not commute. The count matters '
                + 'because "how many units" is only informative beside it: a ring where every '
                + 'nonzero member is a unit is a different kind of object, and that is the '
                + '`fields` node this subject has not reached.',
              socratic:
                'How many choices are there for each entry of a 2×2 matrix over ℤ/2, and so how '
                + 'many such matrices are there in total? Check the ring demands on them — which '
                + 'one has to be checked in BOTH directions here, and why? And why is the total '
                + 'worth having before you count the units?',
            },
            {
              label: 'Count the units by building the rows in order',
              detail:
                'A 2×2 matrix is a unit exactly when its two rows are independent — when neither '
                + 'is a multiple of the other and neither is zero. Build one: the FIRST row may '
                + 'be any nonzero vector, and there are q² − 1 of those, which at q = 2 is '
                + '4 − 1 = 3. The SECOND row may be anything that is not a multiple of the '
                + 'first. The multiples of a nonzero vector are 0 together with its q − 1 '
                + 'nonzero scalar multiples, so q of them are forbidden and q² − q remain, which '
                + 'at q = 2 is 4 − 2 = 2. The two choices are independent, so the count is '
                + '(q² − 1)(q² − q) = 3 × 2 = 6. Six of the sixteen are units, so ten are not — '
                + 'and at q = 3 the same formula gives (9 − 1)(9 − 3) = 8 × 6 = 48 out of '
                + '3⁴ = 81. The non-units get RARER as q grows, 10 of 16 down to 33 of 81: there '
                + 'are more directions for a second row to miss.',
              socratic:
                'When is a 2×2 matrix invertible, said in terms of its ROWS? Build one row at a '
                + 'time: how many nonzero vectors are there over ℤ/q, and so how many choices for '
                + 'the first row? Now list what the second row must avoid — how many multiples '
                + 'does a nonzero vector have, counting 0? So how many choices remain, and what '
                + 'is the product? Now run the same count at q = 3 — what does it come to there, '
                + 'and at which of the two values of q is a larger fraction of all the matrices '
                + 'NOT a unit?',
            },
            {
              label: 'Find where that count used the previous point, and where it would break',
              detail:
                'One step leaned on the layer below and it is easy to miss: "the multiples of a '
                + 'nonzero vector number q" needs a nonzero scalar times a nonzero vector to '
                + 'stay nonzero, which is exactly ℤ/q having NO ZERO DIVISORS. That holds here '
                + 'because q is PRIME. Over ℤ/4 it fails — 2 is a zero divisor there, 2·2 = 4 = '
                + '0 — so 2 times a vector with a 2 in it can collapse to zero, the multiples of '
                + 'a nonzero vector no longer number 4, and the formula is simply wrong. So the '
                + 'zero-divisor point is load-bearing in this one rather than sitting beside it, '
                + 'and the word PRIME in the problem is doing work rather than keeping the '
                + 'arithmetic small.',
              socratic:
                'Go back over the row count and find the step that assumed something about ℤ/q '
                + 'beyond it being a ring. What has to be true of a nonzero scalar times a '
                + 'nonzero vector? Which property of ℤ/q is that, and which q have it? Now take '
                + 'q = 4 — which member of ℤ/4 is a zero divisor, and which step of the count '
                + 'does it break?',
            },
            {
              label: 'Identify the group, rather than stopping at its size',
              detail:
                'Each of the six units sends the three nonzero vectors of ℤ/2² — (1, 0), (0, 1) '
                + 'and (1, 1) — to nonzero vectors, since an invertible matrix sends only 0 to '
                + '0, and it does so one-to-one. So each unit REARRANGES those three, which '
                + 'gives a map from the unit group into the six rearrangements of three things. '
                + 'That map is one-to-one: a matrix fixing all three nonzero vectors fixes '
                + '(1, 0) and (0, 1), which are its two columns, so it is the identity matrix. '
                + 'Six members mapping one-to-one into a set of six must hit all of them. So '
                + 'EVERY rearrangement of the three is realised — and the six symmetries of an '
                + 'equilateral triangle are exactly the six rearrangements of its three '
                + 'vertices. The unit group of this ring IS the group `groups`, '
                + '`subgroups-and-cosets` and everything above them worked in, arrived at from a '
                + 'completely different direction.',
              socratic:
                'List the three nonzero vectors over ℤ/2. Why must a unit send each of them to a '
                + 'nonzero vector, and why can two of them not go to the same place? So what '
                + 'does each unit DO to that set of three? Suppose a unit fixes all three — look '
                + 'at the first two, which are the columns of the matrix, and say which matrix it '
                + 'must be. You have six members going one-to-one into six rearrangements: how '
                + 'many are realised? And which group, met several layers ago, is the six '
                + 'rearrangements of three things?',
            },
            {
              label: 'Ask the same question where the ring is infinite, and let degree answer it',
              detail:
                'The polynomials with rational coefficients are a ring and there is no counting '
                + 'to do, so the units have to be identified by an argument. `polynomial-'
                + 'arithmetic` supplies the one that settles it in a line: the degree of a '
                + 'product is the SUM of the degrees. If fg = 1 then the right side has degree '
                + '0, so deg f + deg g = 0, and degrees of nonzero polynomials are not negative '
                + '— so both are 0 and both f and g are nonzero constants. Those really are '
                + 'units, c having 1/c. So an infinite ring can have a tiny unit group: ℚ[x]\'s '
                + 'is the nonzero rationals and nothing else, and x has no inverse however much '
                + 'room there is. The same degree law also makes ℚ[x] an INTEGRAL DOMAIN, since '
                + 'deg(fg) = deg f + deg g presumes the leading coefficients multiply to '
                + 'something nonzero, which holds because ℚ has no zero divisors. Both of this '
                + 'concept\'s prerequisites are therefore doing real work in the same sentence: '
                + 'the group demands say what the units ARE, and the degree law says WHICH '
                + 'members they are.',
              socratic:
                'Suppose f·g = 1 in ℚ[x]. What is the degree of the right-hand side, and what '
                + 'does the degree law make that say about deg f and deg g? Can either be '
                + 'negative? So what are f and g, and is every such polynomial really a unit? '
                + 'Does x have an inverse? And where in the degree law did you need ℚ to have no '
                + 'zero divisors?',
            },
          ],
          answer:
            'Over ℤ/2 there are 2⁴ = 16 matrices and exactly 6 are units, counted as '
            + '(2² − 1)(2² − 2) = 3 × 2: a nonzero first row, then a second row avoiding the two '
            + 'multiples of it. Those six realise all six rearrangements of the nonzero vectors '
            + '(1, 0), (0, 1) and (1, 1) — the map into the rearrangements being one-to-one '
            + 'because a matrix fixing the first two fixes its own columns — so the unit group is '
            + 'the six symmetries of an equilateral triangle. At q = 3 the formula gives '
            + '(9 − 1)(9 − 3) = 48 out of 81, so non-units become rarer rather than commoner. '
            + 'The count needs q PRIME at one step: the multiples of a nonzero vector number q '
            + 'only when ℤ/q has no zero divisors, and over ℤ/4 it breaks. In ℚ[x] the units are '
            + 'exactly the nonzero constants, because degree adds and fg = 1 forces both degrees '
            + 'to 0 — an infinite ring whose unit group is only the nonzero rationals, with x '
            + 'having no inverse at all',
        },
      },
    ],
  },
]

/*
 * EMPTY, AND THE EMPTINESS IS THE ASSERTION.
 *
 * Both of the promoted node's `needs` point OUTSIDE this subject: `groups` is a
 * concept of `operations-and-axioms` and `polynomial-arithmetic` one of
 * `rational-expressions`. An authored ontology may name only concepts it
 * contains — `ontologyProblems` reports an unknown endpoint otherwise — so
 * neither edge can live here, and both are `links` entries on
 * `ABSTRACT_ALGEBRA`, filed with the area that OWNED the departing node rather
 * than with either subject holding a far end.
 *
 * This array becomes non-empty when a SECOND concept of this subject is authored
 * and the first is its prerequisite, which on the map means `fields` — whose
 * `needs` is `ideals-and-quotient-rings`, still a node, so the subject needs that
 * one first. Until then the right value is `[]` and not a candidate edge: a
 * `candidate_prerequisite` here would be imported structure held for review, and
 * there is nothing to review.
 */
const EDGES: ConceptEdge[] = []

export const RINGS_AND_FIELDS: ConceptOntology = {
  subject,
  concepts: CONCEPTS,
  edges: EDGES,
}
