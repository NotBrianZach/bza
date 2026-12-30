/**
 * Rings and fields — the twenty-first subject, and five concepts.
 *
 * `rings` was a node of `abstract-algebra` in atlas-structures.ts, promoted out
 * of it at the eighty-first, `ideals-and-quotient-rings` followed out of the
 * same area at the eighty-second, and `fields` at the eighty-third — three
 * consecutive promotions out of one area into one subject, which is the longest
 * run any subject has had. `polynomial-rings` made it four on 2026-12-26, out of
 * the same area after its merge with number theory, and `field-extensions` five on
 * 2026-12-28. `atlasProblems` rejects a map node whose id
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
 * FIVE concepts, and both words in the name have material behind them. The fourth
 * is the first thing built ON a field: polynomials over one, and the fields that
 * an irreducible polynomial builds in turn. The fifth measures those fields by
 * degree. `unique-factorisation-domains` and `galois-theory` are still NODES on
 * the map in atlas-structures.ts, so factorisation in a general ring and the
 * Galois correspondence are unwritten, and `covers` below says so by name rather
 * than leaving a reader to infer it from the contents.
 *
 * WHERE THE THIRD CONCEPT STOPS IS AT WHICH SIZES A FINITE FIELD CAN HAVE, and
 * the boundary is not a matter of taste. It proves that ℤ/n is a field exactly
 * for prime n, and it EXHIBITS a four-member field — as a closed subset of the
 * 2×2 matrices over ℤ/2, where associativity and distributivity are inherited
 * from a ring `rings` already established, so nothing expensive is checked
 * twice. What it takes as GIVEN is that a field with pᵏ members exists for every
 * prime power and for no other size. The forward half needs a root of an
 * irreducible polynomial adjoined. `polynomial-rings`, the fourth concept, does
 * that construction for any irreducible polynomial you can produce, and still
 * takes as given that one of every degree exists. The reverse half needs the
 * field read as a vector space over the copy of ℤ/p inside it. `field-extensions`,
 * the fifth concept, does both: the size is pⁿ by counting coordinates, and the
 * roots of x^q − x are a field with q members. The four-member case is in the third concept
 * because it can be written down and checked without either of them.
 *
 * `EDGES` HAS FOUR ENTRIES, AND THE SECOND COST NOTHING. The third is
 * `fields` → `polynomial-rings` and the fourth `polynomial-rings` →
 * `field-extensions`; what follows was written at two. See the notes above the
 * array. The short form: `rings` → `ideals-and-quotient-rings` → `fields`, a
 * chain, with the first arrival's other `needs` — `modular-arithmetic`, a
 * concept of `congruences-and-residues` — stranded as the SEVENTH `links` entry
 * on `ABSTRACT_ALGEBRA`, and the second arrival stranding NOTHING, its single
 * `needs` pointing inside this subject. The two ways to get a stranded edge
 * wrong are opposite: a run that "tidied" one into this array would be caught by
 * `ontologyProblems`, and a run that DROPPED one would be caught only by the
 * `links` assertions in tests/atlas.mjs, which is the quieter failure and the
 * reason those assertions name every edge by hand.
 *
 * THIS SUBJECT OWES TWO CREDIT EDGES IT CANNOT WRITE ANYWHERE. The later is
 * `polynomial-rings` → `polynomial-division`, set out above the array. The first
 * came with the second concept, whose node declared
 * `exercises: ['modular-arithmetic']`, which `expandEdges` would have turned
 * into an `encompasses` — and a credit edge whose two ends sit in different
 * ontologies is expressible in no file: not in either ontology's `EDGES`, an
 * ontology naming only concepts it contains, and not in `MapArea.links`, which
 * `composeAtlas` hard-codes to `kind: 'prerequisite'`. So the edge is DESTROYED
 * by the promotion with every suite still green, and the consequence is the one
 * types.ts says `encompasses` exists to prevent: a learner who works through the
 * principal ideals of ℤ/12 has demonstrated modular arithmetic, and it will come
 * due as though untouched. Asserted as an absence WITH its reason in
 * tests/atlas.mjs — and with its second half, that the material really does
 * exercise the concept, because an absence with no direction is
 * indistinguishable from a correct omission. Same shape as the fifty-seventh's
 * `spectral-theorem`, and the fix is still one optional field on the links type.
 *
 * Every PREREQUISITE edge either subject has owed so far gates from the moment
 * it exists, all far ends being authored. Most stranded edges point at a node
 * still on the map and constrain nothing until it is written, which is exactly
 * why they are easy to drop; none of this subject's three are in that case.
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
    + 'THEN WHICH SUBSETS A RING CAN BE DIVIDED BY, which is the second concept and the first '
    + 'construction this subject carries out rather than defines. A SUBRING — closed under both '
    + 'operations — is the wrong object, and finding that out is the work: the multiples of 4 in '
    + 'ℤ/12, the polynomials over ℚ with zero constant term and the UPPER-TRIANGULAR 2×2 '
    + 'integer matrices are all three subrings, so that demand separates none of them. An IDEAL '
    + 'adds absorption — rI ⊆ I and Ir ⊆ I for every r in the WHOLE ring, not merely for r in I '
    + '— and the matrices fail it, the single 1 in the top-left multiplied on the LEFT by the '
    + 'single 1 in the bottom-left landing in the bottom-left. The demand is DERIVED and not '
    + 'imposed: defining (a + I)(b + I) = ab + I needs any other representatives to agree, and '
    + '(a + i)(b + j) − ab = aj + ib + ij leaves exactly the two ring-times-ideal terms to be '
    + 'accounted for. So ABSORPTION IS TO RINGS WHAT NORMALITY IS TO GROUPS, read off the same '
    + 'computation that `quotient-groups` read gNg⁻¹ ⊆ N off, and the two sides are two demands '
    + 'because the multiplication may not commute — which costs 2nm checks against m² for '
    + 'closure, the factor nm being the quantifier leaving the subset and the 2 being the same '
    + 'factor distributivity paid. THE FIRST EXAMPLE IS ONE ALREADY WRITTEN ELSEWHERE: ℤ/n is '
    + 'the quotient by nℤ, and `modular-arithmetic`\'s licence to replace a number by any other '
    + 'in its class before adding or multiplying IS this well-definedness, checked there as '
    + 'ab − a\'b\' = b(a − a\') + a\'(b − b\') without the word for what it had built. And EVERY '
    + 'IDEAL OF ℤ IS PRINCIPAL, by the division-with-remainder window: a nonzero ideal contains '
    + 'a least positive d, every member divided by d leaves a remainder that is in the ideal and '
    + 'smaller than d, so the remainder is 0 and the ideal is dℤ. Hence the quotients of ℤ are '
    + 'exactly the ℤ/d and nothing else; and in ℤ/m the ideal generated by c is the one '
    + 'generated by g = gcd(c, m), so (8) = (4) in ℤ/12 with m ÷ g = 3 members — a count '
    + '`modular-arithmetic` already made as the distinct entries in row c of the multiplication '
    + 'table, now with a name for the set it was counting. AND A QUOTIENT DOES NOT INHERIT ITS '
    + 'PARENT\'S GOOD BEHAVIOUR, which is where the two adjectives earn their keep. ℤ has no '
    + 'zero divisors and ℤ/12 has seven, so the construction MANUFACTURES the fault. (n) is '
    + 'PRIME when ab ∈ (n) forces a ∈ (n) or b ∈ (n) — for ℤ that is Euclid\'s lemma, so the '
    + 'adjective for an ideal and the adjective for a number are one statement — and the '
    + 'quotient then has no zero divisors. (n) is MAXIMAL when no proper ideal sits strictly '
    + 'above it, and the quotient is then a field, by Bézout: ua + vp = 1 gives every nonzero '
    + 'class an inverse. In ℤ the two coincide on the primes, with (0) prime and not maximal as '
    + 'the exception. ℤ/pᵏ is the case to hold onto, having exactly ONE maximal ideal, so its '
    + 'non-units ARE an ideal and the units number pᵏ − pᵏ⁻¹, everything outside it; ℤ/12 has '
    + 'two maximal ideals and its non-units are not an ideal at all, 2 and 3 both failing to '
    + 'invert while 2 + 3 = 5 does not. '
    + 'AND THEN PUTTING THE INVERSES BACK, which is the third concept and is the demand `rings` '
    + 'spent a whole paragraph declining. A FIELD is a commutative ring in which 1 ≠ 0 and '
    + 'every nonzero member is a UNIT, and the cost of asking for that is most of the examples: '
    + 'of the four rings the first two concepts work in, only ℤ/n is ever one and only for '
    + 'prime n. A field has no zero divisors, since ab = 0 with a ≠ 0 gives b = a⁻¹(ab) = 0, so '
    + 'every field is an INTEGRAL DOMAIN — and THE CONVERSE IS FALSE IN GENERAL AND TRUE FOR A '
    + 'FINITE RING, which is the one result of this layer that explains something about the '
    + 'layer below. In a finite commutative ring, x ↦ ax is injective whenever a is not a zero '
    + 'divisor, and an injective map from a finite set to ITSELF is onto, so 1 is hit and a is '
    + 'a unit. So the nonzero members of a finite commutative ring are exhausted by the units '
    + 'and the zero divisors with nothing in between — eight and six account for all fourteen '
    + 'of ℤ/15\'s — and for ℤ/n "no zero divisors" and "every nonzero class invertible" are ONE '
    + 'condition, which is why the two separate proofs above, Euclid\'s lemma and Bézout, '
    + 'returned the same n. ℤ fails exactly one step of that argument, the second: x ↦ 2x is '
    + 'injective there and 1 is simply not in its image. ℚ[x] is the ring showing the dichotomy '
    + 'is about finiteness and not about rings, x being neither a unit nor a zero divisor. '
    + 'THEN THE CHARACTERISTIC, which the second concept listed as absent and this one supplies. '
    + 'It is the least n > 0 with n · 1 = 0, or 0 when there is none, so char ℚ = 0 and '
    + 'char ℤ/m = m — and in a FIELD it is 0 or PRIME, because n = ab with 1 < a, b < n makes '
    + 'a · 1 and b · 1 two nonzero members multiplying to 0. char ℤ/12 = 12 is composite, which '
    + 'is the rule holding rather than failing. The multiples of 1 are then a copy of ℤ/p inside '
    + 'every field of characteristic p, and p · x = 0 for every member and not only for 1. WHAT '
    + 'CHARACTERISTIC 2 DOES IS CHANGE AN ANSWER rather than label a ring: x² = y² gives '
    + '(x − y)(x + y) = 0 and so x = ±y, and when 2 ≠ 0 a nonzero x is not its own negative, so '
    + 'the nonzero members pair off and the squares number (q + 1)/2 — four in ℤ/7, namely 0, 1, '
    + '2 and 4. Both inputs to that count are demands rather than conveniences, and each fails '
    + 'separately: ℤ/8 has three squares and (8 + 1)/2 is not an integer, the pairing breaking '
    + 'at 3² = 1² because (3 − 1)(3 + 1) = 2 · 4 = 0 there; while in characteristic 2 squaring '
    + 'is instead a BIJECTION and every member is a square, that map being additive, '
    + '(x + y)² = x² + y², which is the Frobenius. '
    + 'AND THEN THAT A FIELD IS NOT DETERMINED BY ITS SIZE, which is where the subject stops. '
    + 'ℤ/4 is not a field, 2 · 2 = 0 leaving it two units and one zero divisor; and yet a field '
    + 'with FOUR members exists, exhibited rather than constructed as the subset '
    + '{0, I, A, A + I} of the 2×2 matrices over ℤ/2, where A has rows (0, 1) and (1, 1). There '
    + 'A² = A + I, which is the only fact closure needs, and A(A + I) = A² + A = I makes A and '
    + 'A + I inverses, so all three nonzero members are units — associativity and distributivity '
    + 'being inherited from the matrix ring and never checked twice, and commutativity holding '
    + 'because every member is a sum of powers of one matrix. Its three units are the order-3 '
    + 'subgroup of the six this subject already identified with the symmetries of a triangle. It '
    + 'is not ℤ/4, whose characteristic is 4 rather than 2, so "the field with q members" is not '
    + '"ℤ/q". The unit counts separate them arithmetically: q − 1 for a field of size q against '
    + 'the pᵏ − pᵏ⁻¹ proved above for ℤ/pᵏ, so 3 against 2 at four members and 8 against 6 at '
    + 'nine, a gap of pᵏ⁻¹ − 1 that is 0 exactly at k = 1 — which is why nothing below this '
    + 'subject ever had to tell the two apart. '
    + 'AND THEN POLYNOMIALS OVER A FIELD, which is the fourth concept and the first thing built ON '
    + 'one. Division with remainder asks only that the divisor\'s leading coefficient has an '
    + 'inverse, so it works over every field and can fail over ℤ. Degree then does the work size '
    + 'does for integers: the Euclidean algorithm runs, a gcd is a combination of the two '
    + 'polynomials, and every ideal has one generator. An IRREDUCIBLE polynomial is one with no '
    + 'factors of lower degree, which depends on the field, x² + 1 factoring over ℤ/5 and not '
    + 'over ℤ/3. Having no root settles it in degrees 2 and 3 and not in degree 4, where '
    + 'x⁴ + 4 factors with no root. Over ℚ, Gauss\'s lemma and Eisenstein\'s criterion let one '
    + 'prime certify it. And ℤ/p[x] modulo an irreducible polynomial of degree d is a field with '
    + 'pᵈ members, for the same reason ℤ/p is one. '
    + 'AND THEN ONE FIELD MEASURED AGAINST A SMALLER ONE INSIDE IT, which is the fifth concept. A '
    + 'root α of some polynomial over F has a MINIMAL POLYNOMIAL there, monic and irreducible, '
    + 'which divides every polynomial over F with that root. If its degree is d, then F(α) is a '
    + 'vector space over F with basis 1, α, …, αᵈ⁻¹, and d is the DEGREE of the extension. Degrees '
    + 'multiply along a tower, which keeps ∛2 out of ℚ(√2, √3) because 3 does not divide 4, and '
    + 'settles a minimal polynomial without a search for factors. A SPLITTING FIELD holds every '
    + 'root: degree 6 for x³ − 2, where one root does not bring the others, and 3 for x³ − 3x + 1, '
    + 'where it does. And WHICH SIZES a finite field can have, taken as GIVEN by the third concept '
    + 'and half done by the fourth, is proved here: a field is a vector space over the ℤ/p inside '
    + 'it, so it has pⁿ members, and the roots of x^q − x are a field with q members for every '
    + 'prime power q. '
    + 'What is NOT here is the rest of what is built on a field. FIVE '
    + 'concepts of the ring/field layer are written. `unique-factorisation-domains` '
    + 'and `galois-theory` are still NODES on the map in atlas-structures.ts, '
    + 'so nothing here says which rings beyond ℤ and F[x] have unique factorisation, and nothing '
    + 'is said about the symmetries of an extension. That two splitting fields of one polynomial, '
    + 'or two finite fields of one size, are the same up to renaming is stated and not proved. '
    + 'Also still absent: the direct product of two '
    + 'rings, the isomorphism theorems for rings — the second concept builds the quotient and '
    + 'does not identify it with the image of a homomorphism, a kernel never being mentioned — '
    + 'and the multiplicative group of a finite field being CYCLIC. Its ℤ/p case is '
    + '`primitive-roots`, in `congruences-and-residues`, which uses it and does not prove it '
    + 'either, so the third concept exhibits the '
    + 'four-member field\'s unit group as an order-3 group and claims nothing in general. '
    + 'REPRESENTATION THEORY IS REFUSED HERE AND NOT MERELY ABSENT, which is the one '
    + 'exclusion a reader is most likely to think a mistake, this subject being the newest and '
    + 'the node being homeless. A representation is a group realised inside linear algebra, not '
    + 'a structure whose axioms name two operations and a law relating them, so it is not of '
    + 'this layer however convenient a home would be. No ring appears in the first three concepts that is '
    + 'not one of the four the first concept works in — ℤ, ℚ[x], ℤ/n and the 2×2 matrices: the '
    + 'second takes its one non-commutative example from the upper-triangular members of the '
    + 'fourth, and the third\'s four-member field is a SUBRING of the fourth over ℤ/2 — the '
    + 'exact ring the first concept counts the six units of — which is why its ring demands '
    + 'need no second check. No task asks for a verdict, '
    + 'a matrix or a SET, because the engine grades an expression. The fourth concept is the first '
    + 'where the answer can be a polynomial, and it and the fifth ask for four each. The first three '
    + 'ask only for a COUNT, and their nine counts are a number of checks twice over, a number of zero '
    + 'divisors twice over, a number of units twice over, the size of an ideal, a number of '
    + 'squares, and a difference of two unit counts. "Is this subset an ideal?", "which '
    + 'quotients are fields?" and "are these two rings of the same size the same ring?" are the '
    + 'three questions the material is actually about, and all three are verdicts; each is met '
    + 'in a worked example and none is asked as a task.',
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
       * REPAIRED 2026-12-29, with every other pattern of this shape: `(?!\w)` for the `\b`.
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
  {
    id: 'ideals-and-quotient-rings',
    name: 'Ideals and quotient rings',
    subjectId: subject.id,
    scope: {
      id: 'ideals-and-quotient-rings',
      label: 'Ideals and quotient rings',
      /*
       * The map node's `terms` as the hint and its pattern UNCHANGED, like every
       * promotion since the fourth: widening a pattern in the same change that
       * adds material moves the recognition figure in tests/atlas.mjs and the
       * written-concept count at once, and afterwards nothing can say which edit
       * moved which.
       *
       * ONE OF THE TWO ALTERNATIVES IS DEAD, AND THE PREVIOUS PROMOTION LEFT A
       * NOTE SAYING SO — which is the whole reason this is cheap to record rather
       * than expensive to rediscover. `\b(ideal \(ring theory\)|quotient ring)\b`
       * wraps the alternation in word boundaries, and the first alternative ends
       * in an escaped parenthesis: a `\b` after a non-word character demands a
       * word character next, and the title ends there. Measured, not reasoned
       * about: `test('Ideal (ring theory)')` is FALSE. "Quotient ring" fires, and
       * so does "Quotient ring (algebra)", the phrase being free to sit anywhere.
       *
       * THE DEAD TITLE IS CLAIMED BY `rings` INSTEAD, so the encyclopaedia page a
       * learner would most likely arrive from lands one concept BELOW this one.
       * That overlap is in the shipped map already — `\bring theory\b` fires
       * wherever the phrase appears parenthesised — and the note above `rings`'
       * own pattern recorded it for exactly this run. It is left alone for the
       * reason the first paragraph gives, and because repairing it means editing
       * the OTHER concept's pattern in a change that adds material here.
       *
       * THE RECALL SHORTFALL IS FIVE TITLES AND FOUR OF THEM ARE `terms`
       * ENTRIES. "Ideal", "Ideals", "Maximal ideal", "Prime ideal" and "Principal
       * ideal" all MISS — the bare "Ideal" being the article an encyclopaedia
       * would most likely use, and the other four being the words this concept
       * introduces. The pattern is carried verbatim regardless and the misses are
       * ASSERTED in tests/concepts-logic.mjs rather than repaired, so the day the
       * pattern-only commit lands, the assertion is what reports it.
       */
      hint: 'ideal principal ideal quotient ring maximal prime ideal',
      match: /\b(ideal \(ring theory\)|quotient ring)(?!\w)/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'count-what-absorption-demands-and-so-separate-an-ideal-from-a-subring',
        statement:
          'Produce the number of separate checks the ABSORPTION demand makes on a candidate '
          + 'subset, and so read the one way an ideal is more than a subring: the quantifier on '
          + 'one side of each product ranges over the WHOLE ring and not over the subset. And so '
          + 'account for both factors — the doubling, because left and right absorption are '
          + 'separate claims while a ring\'s multiplication may fail to commute, which is what '
          + 'makes the upper-triangular matrices a subring and no ideal; and the product of the '
          + 'two sizes, against the square of one size for closure.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'count-the-members-of-a-principal-ideal-and-so-recognise-modular-arithmetic',
        statement:
          'Produce the number of members of the ideal generated by c in ℤ/m, and so recognise a '
          + 'count `modular-arithmetic` already makes — the classes that multiplying by c can '
          + 'reach — as a PRINCIPAL IDEAL. And so use the fact that every ideal of ℤ is '
          + 'principal, generated by its least positive member, so that the ideal generated by c '
          + 'is the one generated by gcd(c, m) and (8) is (4) in ℤ/12 rather than anything to do '
          + 'with 8.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'count-the-members-outside-the-one-maximal-ideal-of-a-prime-power-modulus',
        statement:
          'Produce the number of UNITS of ℤ/pᵏ, and so find the case where the non-units are '
          + 'themselves an ideal — ℤ/pᵏ having exactly ONE maximal ideal, so that "not '
          + 'invertible" and "inside that ideal" are the same condition. And so see why ℤ/12 is '
          + 'not such a case, 2 and 3 both being non-units while 5 is not, and name what a '
          + 'maximal ideal buys: the quotient by one has no non-units left at all.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'an-ideal-absorbs-multiplication-by-the-whole-ring-and-that-is-what-a-quotient-needs',
        conceptId: 'ideals-and-quotient-rings',
        statement:
          'A SUBRING is a subset closed under both operations, and that is not enough to build a '
          + 'quotient from. An IDEAL is an additive subgroup I for which rI ⊆ I and Ir ⊆ I for '
          + 'every r in the WHOLE ring — not merely for every r in I. The extra demand is not an '
          + 'elegance: it is forced by wanting to multiply the cosets. Setting '
          + '(a + I)(b + I) = ab + I needs any other pair of representatives to give the same '
          + 'answer, and (a + i)(b + j) − ab = aj + ib + ij. The last term is in I by closure, '
          + 'and the first two are in I exactly when the ring absorbs into I from each side. So '
          + 'ABSORPTION IS TO RINGS WHAT NORMALITY IS TO GROUPS: `quotient-groups` demanded '
          + 'gNg⁻¹ ⊆ N for the same reason and got the same thing for it, a multiplication on '
          + 'the classes. The two sides are separate demands, because a ring\'s multiplication '
          + 'may fail to commute — and the upper-triangular 2×2 matrices are the example that '
          + 'separates them, a subring that absorbs from neither side. Counting the demand shows '
          + 'where the difference lives: on a ring of n members with a candidate subset of m, '
          + 'closure under multiplication is m² checks and absorption is 2nm, because one '
          + 'quantifier left the subset for the ring.',
        position: 1,
        workedExample: {
          problem:
            'Three candidates: {0, 4, 8} inside ℤ/12, the polynomials in ℚ[x] with ZERO constant '
            + 'term, and the UPPER-TRIANGULAR 2×2 matrices with integer entries. Which are '
            + 'ideals? Then derive the absorption demand from the coset multiplication rather '
            + 'than quoting it, and count what it costs for the first candidate.',
          subgoals: [
            {
              label: 'Check the additive half first, and find that it separates none of the three',
              detail:
                'Each candidate has to be an additive subgroup, which is `groups`\' demands read '
                + 'off rather than re-proved. {0, 4, 8} in ℤ/12: 4 + 8 = 12 = 0, 4 + 4 = 8, and '
                + '0 is there, with 8 inverting 4. The polynomials with zero constant term: a sum '
                + 'of two has zero constant term, the zero polynomial is one, and negation keeps '
                + 'the constant term at 0. The upper-triangular matrices: adding is entrywise, so '
                + 'a zero in the bottom-left of each summand gives a zero there in the sum, and '
                + 'the zero matrix and entrywise negation are both upper-triangular. All three '
                + 'pass. That is the useful outcome rather than a formality — whatever separates '
                + 'these three lives in the MULTIPLICATION, exactly as it did one concept down.',
              socratic:
                'Take each candidate under addition ALONE. Is a sum of two members a member? Is '
                + 'the additive identity in the set, and does every member have its negative '
                + 'there? How many of the three does this demand rule out — and what does that '
                + 'tell you about where to look next?',
            },
            {
              label: 'Check closure under multiplication, and find that it separates none either',
              detail:
                'This is the demand that makes a SUBRING, and all three meet it. In ℤ/12: '
                + '4 · 4 = 16 = 4, 4 · 8 = 32 = 8, 8 · 8 = 64 = 4 — nine products, all inside. '
                + 'The polynomials with zero constant term: multiplying two of them multiplies '
                + 'their constant terms, so the product has constant term 0 · 0 = 0. The '
                + 'upper-triangular matrices: the bottom-left entry of a product is '
                + '(row 2 of the first) · (column 1 of the second), and row 2 of an '
                + 'upper-triangular matrix starts with a 0 while column 1 ends with one, so that '
                + 'entry is 0 · a + d · 0 = 0. So all three are subrings, and SUBRING IS THE '
                + 'WRONG WORD FOR WHAT A QUOTIENT NEEDS — which is the point of doing this step '
                + 'and finding it settles nothing.',
              socratic:
                'Multiply members of each candidate together and ask whether the product stays '
                + 'inside. For the matrices, write out the bottom-left entry of a general product '
                + 'of two upper-triangular matrices — what is it? So how many of the three are '
                + 'subrings, and has anything been separated yet?',
            },
            {
              label: 'Now demand absorption by the WHOLE ring, and watch the third one fail',
              detail:
                'The demand is rI ⊆ I and Ir ⊆ I for every r in the ring, member of I or not. '
                + '{0, 4, 8} in ℤ/12: the multiples of 4 are closed under multiplication by '
                + 'ANYTHING, since r · 4k is again a multiple of 4 — 5 · 4 = 20 = 8, 7 · 8 = 56 = '
                + '8, and so on. The polynomials with zero constant term: multiplying by any '
                + 'polynomial multiplies the constant terms, and anything times 0 is 0. THE '
                + 'MATRICES FAIL, and one witness settles it. Take F with a single 1 in the '
                + 'TOP-LEFT, which is upper-triangular and so in the candidate, and take r with a '
                + 'single 1 in the BOTTOM-LEFT, which is in the RING and not in the candidate. '
                + 'Then rF has its single 1 in the bottom-left, because row 2 of r is (1, 0) and '
                + 'column 1 of F is (1, 0) — so rF is not upper-triangular and the candidate does '
                + 'not absorb from the left. It is a subring and not an ideal. Note that this '
                + 'witness fails on ONE SIDE ONLY: Fr is the ZERO matrix, which is '
                + 'upper-triangular and inside, so a reader who checked the right-hand demand on '
                + 'this pair would have passed it. That is why the two sides are two demands.',
              socratic:
                'Write down what absorption asks that closure did not — which set does r range '
                + 'over? Check it on the multiples of 4 in ℤ/12 by multiplying 4 by something '
                + 'that is NOT a multiple of 4. For the upper-triangular matrices, you want one '
                + 'member of the candidate and one matrix from the whole ring whose product '
                + 'escapes: try the matrix with a single 1 in the top-left, multiplied on the '
                + 'left by the matrix with a single 1 in the bottom-left. Where does the 1 end '
                + 'up, and is that upper-triangular?',
            },
            {
              label: 'Derive the demand instead of quoting it, from the coset multiplication',
              detail:
                'The quotient is meant to carry a multiplication, defined on classes by '
                + '(a + I)(b + I) = ab + I. That is only a definition if it does not depend on '
                + 'which representatives were written down, so replace a by a + i and b by b + j '
                + 'for i, j in I and ask whether the answer moved: '
                + '(a + i)(b + j) = ab + aj + ib + ij, so the difference from ab is aj + ib + ij. '
                + 'The term ij is in I because I is closed. The terms aj and ib are the ones in '
                + 'question — a and b are ARBITRARY ring members, so what is needed is exactly '
                + 'that the ring absorbs into I from the right and from the left. ABSORPTION IS '
                + 'NOT AN EXTRA CONDITION SOMEONE CHOSE; it is what the well-definedness '
                + 'computation returns. And it is the same shape as one layer down: '
                + '`quotient-groups` needed gNg⁻¹ ⊆ N for exactly this reason, and normality was '
                + 'likewise read off the coset multiplication rather than imposed.',
              socratic:
                'Write (a + i)(b + j) out in full and subtract ab. Which of the three terms is '
                + 'already handled by I being closed? For the other two, what do a and b range '
                + 'over — and so what exactly must be true of products of a ring member with an '
                + 'I member? Compare with the normality demand in `quotient-groups`: what was it '
                + 'there, and what was it there FOR?',
            },
            {
              label: 'Count what each demand costs, and read the difference off the count',
              detail:
                'Closure under multiplication quantifies over pairs from the candidate: m² '
                + 'checks on a subset of m members, which is nine for {0, 4, 8}. Absorption '
                + 'quantifies over one ring member and one subset member, and does it from both '
                + 'sides: 2nm, which is 2 · 12 · 3 = 72. The count says the thing the three '
                + 'candidates said. The factor nm rather than m² is the quantifier LEAVING the '
                + 'subset — the whole difference between a subring and an ideal, in one symbol. '
                + 'The factor of 2 is the same factor `rings` paid on distributivity and for the '
                + 'same reason: the left and right demands are separate claims while '
                + 'multiplication may fail to commute, and the matrices are what both of those '
                + 'factors are keeping in the theory. In a COMMUTATIVE ring the two collapse and '
                + 'the count is nm, which is why nobody writing about ℤ ever mentions sides.',
              socratic:
                'How many pairs does closure under multiplication quantify over, on a subset of '
                + 'm members? Now absorption: which set does each of the two factors come from, '
                + 'so how many checks is one side, and how many are both? Evaluate each count for '
                + '{0, 4, 8} inside ℤ/12. Which of the two counts has a factor that is not m, '
                + 'and what does that factor being n rather than m say about the demand? Under '
                + 'what condition would the 2 disappear?',
            },
          ],
          answer:
            'The first two are ideals and the upper-triangular matrices are not. All three are '
            + 'additive subgroups and all three are closed under multiplication, so all three are '
            + 'SUBRINGS and that demand separates nothing. Absorption separates them: r · 4k is a '
            + 'multiple of 4 for every r in ℤ/12, and multiplying by any polynomial multiplies '
            + 'the constant terms so 0 stays 0 — but the matrix with a single 1 in the top-left, '
            + 'multiplied on the LEFT by the matrix with a single 1 in the bottom-left, has its 1 '
            + 'in the bottom-left and is not upper-triangular. The demand is derived rather than '
            + 'imposed: (a + i)(b + j) − ab = aj + ib + ij, where ij is handled by closure and '
            + 'the other two force rI ⊆ I and Ir ⊆ I with a and b arbitrary — the same move '
            + '`quotient-groups` made in reading normality off its own coset multiplication. '
            + 'Closure costs m² = 9 checks and absorption costs 2nm = 2 · 12 · 3 = 72; the nm is '
            + 'the quantifier leaving the subset for the ring, and the 2 collapses in a '
            + 'commutative ring',
        },
      },
      {
        id: 'modular-arithmetic-is-the-quotient-and-every-ideal-of-the-integers-is-principal',
        conceptId: 'ideals-and-quotient-rings',
        statement:
          'ℤ/n IS a quotient ring, and nothing new has to be proved to say so. The ideal is '
          + 'nℤ, the cosets are the residue classes, and `modular-arithmetic`\'s licence to '
          + '"replace either number by any other in its class before adding or multiplying" IS '
          + 'the well-definedness the previous point derived — that concept checked it in the '
          + 'form ab − a\'b\' = b(a − a\') + a\'(b − b\') without having the word for what it had '
          + 'built. Two facts then make ℤ/n the only quotient ℤ has. EVERY IDEAL OF ℤ IS '
          + 'PRINCIPAL: a nonzero ideal contains a least positive member d, and division with '
          + 'remainder puts every other member in dℤ, since the remainder is in the ideal and '
          + 'smaller than d. So the ideals of ℤ are exactly the dℤ, one per d ≥ 0, and the '
          + 'quotients are exactly the ℤ/d. AND IN ℤ/m THE IDEAL GENERATED BY c IS THE ONE '
          + 'GENERATED BY gcd(c, m): the multiples of c are the multiples of g = gcd(c, m), by '
          + 'Bézout in one direction and divisibility in the other, so (8) = (4) in ℤ/12 and has '
          + 'm ÷ g = 3 members. That count is one `modular-arithmetic` already made, as the '
          + 'number of classes multiplying by c can reach; the word for the set it was counting '
          + 'is PRINCIPAL IDEAL.',
        position: 2,
        workedExample: {
          problem:
            'List the ideal generated by 8 in ℤ/12 and count it. Then do the same for 9, and for '
            + '7. Say which earlier count you have reproduced, and then show that every ideal of '
            + 'ℤ is the multiples of a single member.',
          subgoals: [
            {
              label: 'Generate the ideal from 8 by absorbing, not by guessing a set',
              detail:
                'The ideal generated by 8 has to contain 8 and absorb multiplication by every '
                + 'member of ℤ/12, so it contains every 8r: 8 · 1 = 8, 8 · 2 = 16 = 4, '
                + '8 · 3 = 24 = 0, 8 · 4 = 32 = 8, and from there it repeats. The set is '
                + '{0, 4, 8}, which is closed under addition as well — 4 + 8 = 0 — so it is an '
                + 'ideal and it is the smallest one containing 8. THE SURPRISE IS THAT IT IS NOT '
                + 'ABOUT 8. The same set is generated by 4, since 4 · 1, 4 · 2, 4 · 3 are 4, 8, '
                + '0; so (8) = (4) in ℤ/12, and the generator a reader was handed is not the one '
                + 'the ideal is named by. Three members, not eight and not four.',
              socratic:
                'What must the ideal generated by 8 contain, given that it absorbs multiplication '
                + 'by the whole of ℤ/12? Work out 8r for r = 1, 2, 3, 4 and see when it starts '
                + 'repeating. How many distinct members did you get? Now generate the ideal from '
                + '4 instead — is it a different set? So what is this ideal really named by?',
            },
            {
              label: 'Do 9 and 7, and find the rule the three cases share',
              detail:
                'From 9: 9 · 1 = 9, 9 · 2 = 18 = 6, 9 · 3 = 27 = 3, 9 · 4 = 36 = 0, then it '
                + 'repeats — so (9) = {0, 3, 6, 9}, four members, and equally (3). From 7: '
                + '7 · 1 = 7, 7 · 2 = 2, 7 · 3 = 9, 7 · 4 = 4, 7 · 5 = 11, 7 · 6 = 6, and '
                + 'continuing reaches every class, so (7) is the WHOLE RING, twelve members. The '
                + 'rule in all three is the gcd: gcd(8, 12) = 4 gives 12 ÷ 4 = 3, '
                + 'gcd(9, 12) = 3 gives 12 ÷ 3 = 4, and gcd(7, 12) = 1 gives 12 ÷ 1 = 12. The '
                + 'reason is two inclusions. Every multiple of c is a multiple of g, because g '
                + 'divides c. And g is itself a multiple of c in ℤ/m, because Bézout writes '
                + 'g = uc + vm and the vm vanishes — which is `euclidean-algorithm`\'s identity '
                + 'doing the work, one layer below the modulus.',
              socratic:
                'Generate the ideals from 9 and from 7 the same way. How many members does each '
                + 'have? Compute gcd(c, 12) for c = 8, 9 and 7 and compare with your three '
                + 'counts — what is the relation? Now argue both directions: why is every '
                + 'multiple of c a multiple of g, and why is g itself reachable from c once you '
                + 'may also add multiples of m?',
            },
            {
              label: 'Recognise the count rather than deriving it again',
              detail:
                '`modular-arithmetic` already computed m ÷ gcd(c, m), as the number of DISTINCT '
                + 'ENTRIES in row c of the multiplication table — "multiplying by 8 only ever '
                + 'lands on {0, 4, 8}, the three classes" is in that concept word for word. '
                + 'Nothing is being rederived here; what is new is the NAME and the reason the '
                + 'set is worth naming. The classes multiplying by c can reach form a set closed '
                + 'under addition and absorbing the whole ring, which is to say an IDEAL, and '
                + 'that is why the count behaves like a divisor count rather than like an '
                + 'accident of the table. The same concept also recorded that row c contains a 1 '
                + 'exactly when c can be cancelled; in this language, (c) is the whole ring '
                + 'exactly when c is a unit, which is the c = 7 case above.',
              socratic:
                'Where have you seen m ÷ gcd(c, m) before? What was it counting there? Why is the '
                + 'set of classes that multiplying by c reaches closed under addition, and why '
                + 'does it absorb multiplication by anything? And what does "row c contains a 1" '
                + 'say about the ideal (c)?',
            },
            {
              label: 'Show every ideal of ℤ is the multiples of ONE member',
              detail:
                'Take a nonzero ideal I of ℤ. It contains some nonzero a, and also −a, so it '
                + 'contains a positive member; let d be the least positive member it has. Every '
                + 'multiple of d is in I by absorption, so dℤ ⊆ I. For the other inclusion take '
                + 'any b in I and divide: b = qd + r with 0 ≤ r < d. Now r = b − qd is a '
                + 'difference of two members of I, so r is in I — and r < d with d least positive '
                + 'forces r = 0. So b is a multiple of d and I = dℤ. THE WINDOW DID THE WORK, '
                + 'which is `division-algorithm`\'s own move and the same one '
                + '`modular-arithmetic` used to make remainders unique. The zero ideal is 0ℤ, so '
                + 'the statement holds with no exception, and the ideals of ℤ are therefore one '
                + 'per d ≥ 0 — which is why ℤ/n is not one kind of quotient of ℤ but the only '
                + 'kind.',
              socratic:
                'Given a nonzero ideal of ℤ, why does it contain a positive member at all? Call '
                + 'the least one d — which inclusion do you get for free, and from which demand? '
                + 'For the other, divide an arbitrary member by d and look at the remainder: why '
                + 'is it in the ideal, and what does its size force? Which earlier concept\'s '
                + 'move is that, and so what are all the ideals of ℤ?',
            },
          ],
          answer:
            'The ideal generated by 8 in ℤ/12 is {0, 4, 8}, three members — and it is equally the '
            + 'ideal generated by 4, so the generator handed over is not what the ideal is named '
            + 'by. From 9 the ideal is {0, 3, 6, 9}, four members, equally (3); from 7 it is the '
            + 'whole ring, twelve. In each case the count is m ÷ gcd(c, m): 12 ÷ 4 = 3, '
            + '12 ÷ 3 = 4, 12 ÷ 1 = 12. Both inclusions are needed — every multiple of c is a '
            + 'multiple of g because g divides c, and g is reachable from c because Bézout writes '
            + 'g = uc + vm with the vm vanishing mod m. That count is `modular-arithmetic`\'s own '
            + 'count of the distinct entries in row c of the multiplication table, and the set it '
            + 'was counting is a principal ideal. Every ideal of ℤ is principal: it contains a '
            + 'least positive d, absorption gives dℤ ⊆ I, and dividing any member by d leaves a '
            + 'remainder that is in I and smaller than d, hence 0 — so I = dℤ, and the quotients '
            + 'of ℤ are exactly the ℤ/d',
        },
      },
      {
        id: 'a-quotient-gains-faults-the-parent-lacked-unless-the-ideal-is-maximal',
        conceptId: 'ideals-and-quotient-rings',
        statement:
          'A quotient is not a smaller copy of its parent and does not inherit the parent\'s '
          + 'good behaviour. ℤ has no zero divisors at all; ℤ/12 has seven, which `rings` '
          + 'counted. So the construction can MANUFACTURE the fault the layer below spent a '
          + 'whole point on, and which quotient you take decides whether it does. Two names '
          + 'settle it, and in ℤ they are the familiar ones. The ideal (n) is PRIME when '
          + 'ab ∈ (n) forces a ∈ (n) or b ∈ (n) — which for ℤ is Euclid\'s lemma, so the adjective '
          + 'for an ideal and the adjective for a number are the same statement — and the '
          + 'quotient then has no zero divisors. The ideal is MAXIMAL when no proper ideal sits '
          + 'strictly above it, and the quotient is then a FIELD: every nonzero member '
          + 'invertible, no fault left to find. In ℤ both happen for exactly the same n, the '
          + 'primes, with (0) prime and not maximal as the one exception. ℤ/pᵏ is the case worth '
          + 'holding onto: it has exactly ONE maximal ideal, namely (p), and the non-units are '
          + 'PRECISELY that ideal — so the units number pᵏ − pᵏ⁻¹, everything outside it. ℤ/12 '
          + 'is not such a case, having two maximal ideals, and its non-units are not an ideal at '
          + 'all: 2 and 3 are both non-units and 2 + 3 = 5 is a unit.',
        position: 3,
        workedExample: {
          problem:
            'Count the units of ℤ/8 and of ℤ/9, and in each case say what the non-units are. '
            + 'Then try the same bookkeeping on ℤ/12 and find where it breaks. Finally say which '
            + 'quotients of ℤ have no zero divisors and which are fields.',
          subgoals: [
            {
              label: 'Count the units of ℤ/8 by finding the non-units first',
              detail:
                'A member of ℤ/m is a unit exactly when it is coprime to m, which '
                + '`modular-arithmetic` settled: row c of the multiplication table contains a 1 '
                + 'exactly when gcd(c, m) = 1. For m = 8 the only prime dividing 8 is 2, so the '
                + 'non-units are exactly the EVEN classes: 0, 2, 4, 6 — four of them, which is '
                + '8 ÷ 2 = 2² = pᵏ⁻¹. The units are the other four, 1, 3, 5, 7, so the count is '
                + '8 − 4 = 2³ − 2² = 4. AND THE NON-UNITS ARE AN IDEAL, which is the thing to '
                + 'notice rather than the number: {0, 2, 4, 6} is (2), closed under addition and '
                + 'absorbing everything. Counting the units by counting what is NOT a unit is '
                + 'only this easy because the non-units are a single set with a name.',
              socratic:
                'Which members of ℤ/8 have a multiplicative inverse — use the coprimality test '
                + 'rather than searching. Which members are left over, and can you describe them '
                + 'in one phrase? How many of them are there, in terms of 8 and 2? Now check '
                + 'whether that leftover set is closed under addition and absorbs multiplication '
                + '— is it an ideal?',
            },
            {
              label: 'Do ℤ/9 and confirm the shape rather than the number',
              detail:
                'The only prime dividing 9 is 3, so the non-units are the multiples of 3: 0, 3, '
                + '6 — three of them, 9 ÷ 3 = 3¹ = pᵏ⁻¹ again. The units are 1, 2, 4, 5, 7, 8, '
                + 'six of them, and 9 − 3 = 3² − 3¹ = 6. The non-units are (3), again an ideal, '
                + 'and again the only maximal one: any ideal strictly containing (3) would have '
                + 'to contain a unit and so be the whole ring. SO THE PATTERN IS NOT ABOUT 8 OR '
                + '9 BUT ABOUT THE MODULUS HAVING ONE PRIME. With one prime there is one chain '
                + 'of ideals and one maximal member of it, the non-units are that member, and '
                + 'the unit count is pᵏ − pᵏ⁻¹.',
              socratic:
                'Repeat the previous step for ℤ/9: which classes are not units, and what is the '
                + 'one phrase describing them? Write the count as a difference of two powers of '
                + '3. Why can no proper ideal sit strictly above (3) — what would it have to '
                + 'contain? And what did 8 and 9 have in common that made both steps go the same '
                + 'way?',
            },
            {
              label: 'Try ℤ/12 and watch the bookkeeping break',
              detail:
                'The primes dividing 12 are 2 and 3, so the non-units are the classes sharing a '
                + 'factor with 12: 0, 2, 3, 4, 6, 8, 9, 10 — eight of them, with 1, 5, 7, 11 the '
                + 'four units `rings` found. The count 12 − 8 = 4 is right and the SHAPE is gone: '
                + '2 and 3 are both non-units and 2 + 3 = 5 is a unit, so the non-units are NOT '
                + 'closed under addition and are not an ideal. The reason is that there are TWO '
                + 'maximal ideals here, (2) = {0, 2, 4, 6, 8, 10} and (3) = {0, 3, 6, 9}, neither '
                + 'containing the other, and a non-unit lies in one or the other rather than in '
                + 'one set. So pᵏ − pᵏ⁻¹ is not a formula about ℤ/m in general; it is a formula '
                + 'about the one-prime case, and what makes that case special is a statement '
                + 'about IDEALS rather than about arithmetic.',
              socratic:
                'List the non-units of ℤ/12. Pick two of them whose sum is NOT a non-unit — what '
                + 'does that rule out? Now find two different maximal ideals of ℤ/12 and check '
                + 'that neither contains the other. Given that, where does a non-unit live, and '
                + 'why can you no longer count the units as "everything outside one ideal"?',
            },
            {
              label: 'Say which quotients of ℤ are domains and which are fields',
              detail:
                'ℤ/n has no zero divisors exactly when n is prime or 0, and is a FIELD exactly '
                + 'when n is prime. The domain half is Euclid\'s lemma restated: ab ≡ 0 (mod p) '
                + 'means p divides ab, which for p prime forces p to divide a or b — so no '
                + 'product of nonzero classes is 0, and that is precisely the ideal (p) being '
                + 'PRIME. The field half is Bézout: gcd(a, p) = 1 for every a not divisible by p, '
                + 'so ua + vp = 1 and ua ≡ 1, giving every nonzero class an inverse — and that is '
                + 'precisely (p) being MAXIMAL, since an ideal strictly above it contains '
                + 'something coprime to p and so contains 1. For composite n both fail together, '
                + 'ℤ/12 having zero divisors and non-units alike. (0) is the exception worth '
                + 'naming: it is prime, ℤ/(0) being ℤ itself with no zero divisors, and it is not '
                + 'maximal, ℤ not being a field. WHICH FIELDS THESE ARE AND WHAT ELSE A FIELD CAN '
                + 'BE is not settled here — `fields` is still a node on the map, and the finite '
                + 'fields beyond the ℤ/p are its question and not this one\'s.',
              socratic:
                'For which n does ℤ/n have no zero divisors? Prove the prime case by translating '
                + '"ab ≡ 0" into a divisibility and applying Euclid\'s lemma. Now for which n is '
                + 'every nonzero class invertible — given a not divisible by p, what does Bézout '
                + 'give you, and how does that produce an inverse? Which of those two conditions '
                + 'is "the ideal is prime" and which is "the ideal is maximal"? And which ideal '
                + 'of ℤ is prime without being maximal?',
            },
          ],
          answer:
            'ℤ/8 has four units, 1, 3, 5 and 7, and its non-units are {0, 2, 4, 6} = (2), an '
            + 'ideal; the count is 2³ − 2² = 4. ℤ/9 has six units and non-units {0, 3, 6} = (3), '
            + 'again an ideal; 3² − 3¹ = 6. In both cases the modulus has ONE prime, so there is '
            + 'ONE maximal ideal and the non-units are exactly it, which is why the units can be '
            + 'counted as everything outside. ℤ/12 breaks that: its non-units are 0, 2, 3, 4, 6, '
            + '8, 9, 10 and 2 + 3 = 5 is a unit, so they are not closed under addition and not an '
            + 'ideal — there being two maximal ideals, (2) and (3), with neither inside the '
            + 'other. A quotient does not inherit the parent\'s good behaviour: ℤ has no zero '
            + 'divisors and ℤ/12 has seven. ℤ/n has none exactly when n is prime or 0, which is '
            + '(n) being PRIME and is Euclid\'s lemma, and is a FIELD exactly when n is prime, '
            + 'which is (n) being MAXIMAL and is Bézout. (0) is prime and not maximal',
        },
      },
    ],
  },
  {
    id: 'fields',
    name: 'Fields',
    subjectId: subject.id,
    scope: {
      id: 'fields',
      label: 'Fields',
      /*
       * The map node's `terms` as the hint and its pattern UNCHANGED, like every
       * promotion since the fourth, and for the reason those runs give: widening
       * a pattern in the same change that adds material moves the recognition
       * figure in tests/atlas.mjs and the written-concept count at once, and
       * afterwards nothing can say which edit moved which.
       *
       * BOTH ALTERNATIVES ARE LIVE HERE, which makes this the first concept of
       * this subject where that is true and is worth stating because the other
       * two both carry a dead branch. The fault is a `\b` after a non-word
       * character: it demands a word character next, and a title ending in `)`
       * has none, so `\b(ring \(mathematics\)|…)\b` can never fire on its first
       * alternative. This pattern does not wrap the alternation at all —
       * `^field \(mathematics\)` is anchored and unterminated, so the escaped
       * parenthesis is the end of the match and nothing follows it to fail.
       * Measured, not reasoned about: `test('Field (mathematics)')` is TRUE, and
       * so is `test('Finite field')`.
       *
       * THE RECALL SHORTFALL IS SEVEN TITLES AND TWO OF THEM ARE `terms`
       * ENTRIES. "Field", "Fields", "Field theory", "Field theory
       * (mathematics)", "Finite fields", "Galois field" and "Division ring" all
       * MISS. The bare "Field" is the article an encyclopaedia would most likely
       * use and the anchored alternative is exactly what excludes it; the two
       * plurals miss on the trailing `\b`, "Finite fields" being the same `\b`
       * fault in the one branch that has it. The pattern is carried verbatim
       * regardless and the misses are ASSERTED in tests/concepts-logic.mjs
       * rather than repaired.
       *
       * ONE OF THE SEVEN GOES SOMEWHERE ELSE RATHER THAN NOWHERE, and it is the
       * one worth knowing. "Galois field" is the standard synonym for a FINITE
       * field, and `\bgalois\b` claims it for `galois-theory` — a node three
       * layers above this concept, so a learner arriving under that title lands
       * past the material rather than short of it. Measured the same way. It is
       * left alone because repairing it means editing a node this promotion does
       * not touch, and because the overlap is in the shipped map already.
       * "Division ring" is the other extreme and matches NOTHING in the whole
       * composed atlas, this concept included: it is a `terms` entry naming the
       * object you get by dropping commutativity, which this concept mentions
       * once as a boundary and does not develop.
       */
      hint: 'field finite field characteristic galois field division ring',
      match: /^field \(mathematics\)|\bfinite field\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'count-the-zero-divisors-of-a-modulus-from-its-unit-count',
        statement:
          'Produce the number of ZERO DIVISORS of ℤ/n from its unit count, and so use the one '
          + 'thing FINITENESS buys: in a finite commutative ring every nonzero member is a unit '
          + 'or a zero divisor and nothing else, because x ↦ ax is injective whenever a is not a '
          + 'zero divisor and an injective map from a finite set to itself is onto. And so read '
          + '"ℤ/n is a field" as the case where that count is ZERO — one condition where '
          + '`ideals-and-quotient-rings` proved two, the domain half by Euclid\'s lemma and the '
          + 'field half by Bézout — and name the ring where the dichotomy fails: x in ℚ[x] is '
          + 'neither a unit nor a zero divisor, and infinitude is why.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'count-the-squares-of-a-field-of-odd-characteristic',
        statement:
          'Produce the number of SQUARES in a field with q members whose characteristic is not '
          + '2, and so find the CHARACTERISTIC deciding the shape of an answer rather than only '
          + 'labelling the ring. And so account for both halves of the pairing separately: no '
          + 'zero divisors is what turns x² = y² into x = ±y, and 2 ≠ 0 is what keeps a nonzero '
          + 'x from being its own negative. And so account for both ways it can fail — ℤ/8 has '
          + 'three squares and (q + 1)/2 is not even an integer there, while in characteristic 2 '
          + 'squaring is a BIJECTION and every member is a square.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'count-the-gap-between-the-unit-counts-of-two-rings-of-the-same-size',
        statement:
          'Produce the DIFFERENCE between the number of units of a field with pᵏ members and the '
          + 'number of units of ℤ/pᵏ, and so find that a field is not determined by its SIZE: '
          + 'ℤ/4 has a zero divisor and the four-member field has none, and their characteristics '
          + 'are 4 and 2. And so place `ideals-and-quotient-rings`\' pᵏ − pᵏ⁻¹, counted as '
          + 'everything outside one maximal ideal, beside a field\'s pᵏ − 1, which is the '
          + 'definition and needs no counting. And so see the gap vanish exactly at k = 1 — the '
          + 'one case where ℤ/p IS the field, which is why nothing below this concept ever had to '
          + 'tell the two apart.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'every-nonzero-member-a-unit-and-in-a-finite-ring-that-is-having-no-zero-divisors',
        conceptId: 'fields',
        statement:
          'A FIELD is a commutative ring in which 1 ≠ 0 and every nonzero member is a UNIT. That '
          + 'is the one demand `rings` deliberately left off, and putting it back costs most of '
          + 'the examples: of the four rings the two concepts below work in — ℤ, ℚ[x], ℤ/n and '
          + 'the 2×2 matrices — only ℤ/n is ever a field, and only for prime n. A field has NO '
          + 'ZERO DIVISORS, since ab = 0 with a ≠ 0 gives b = a⁻¹(ab) = 0, so every field is an '
          + 'INTEGRAL DOMAIN. THE CONVERSE IS FALSE IN GENERAL AND TRUE FOR A FINITE RING, and '
          + 'that is the content of this point. ℤ is a domain with two units. But in a finite '
          + 'commutative ring, take a ≠ 0 that is not a zero divisor: then x ↦ ax is injective, '
          + 'because ax = ay gives a(x − y) = 0 and a cannot kill a nonzero member, and an '
          + 'injective map from a finite set to ITSELF is onto — so 1 is hit and a is a unit. '
          + 'Finiteness does the work infinitude denies ℤ. Two things follow. The nonzero members '
          + 'of a finite commutative ring are exhausted by the units and the zero divisors with '
          + 'nothing in between, so the zero divisors number n − 1 minus the units. And for ℤ/n, '
          + '"no zero divisors" and "every nonzero class invertible" are ONE condition rather '
          + 'than two — which is why `ideals-and-quotient-rings` could prove them separately, by '
          + 'Euclid\'s lemma and by Bézout, and get the same n both times. ℚ[x] is the ring that '
          + 'shows the dichotomy needs finiteness and is not a fact about rings: x there is '
          + 'neither a unit nor a zero divisor.',
        position: 1,
        workedExample: {
          problem:
            'Of ℤ/15, ℤ/13, ℤ and ℚ[x], which are fields? For the two modular ones count the '
            + 'units and the zero divisors separately and check that together they account for '
            + 'every nonzero class. Then find the member of ℚ[x] that is neither, and name what '
            + 'the two finite rings have that ℚ[x] does not.',
          subgoals: [
            {
              label: 'Rule ℤ/15 out on one product, and turn that product into a missing inverse',
              detail:
                '3 · 5 = 15 ≡ 0 with both factors nonzero, so 3 is a zero divisor — which is '
                + '`rings`\' word and `rings`\' example. A zero divisor can have no inverse, and '
                + 'the argument is one line rather than a search: if 3u = 1 then '
                + '5 = 5 · 1 = 5 · 3 · u = 0 · u = 0, which is false. So the failure is not that '
                + 'nobody has found an inverse for 3; it is that having one contradicts the '
                + 'product. Counting both kinds: the units are the eight classes coprime to 15, '
                + 'namely 1, 2, 4, 7, 8, 11, 13 and 14, and the zero divisors are the multiples '
                + 'of 3 — 3, 6, 9, 12 — together with the multiples of 5 — 5, 10 — six of them, '
                + 'which is `rings`\' p + q − 2 = 3 + 5 − 2 reached from the other side. Eight '
                + 'plus six is fourteen: every nonzero class, nothing left over.',
              socratic:
                'Find two nonzero classes of ℤ/15 whose product is 0. Now suppose the first of '
                + 'them had an inverse and multiply your equation through by it — what happens '
                + 'to the second class? Count the units and the zero divisors separately and add '
                + 'them: how does the total compare with 14, and what would it have meant if '
                + 'something had been left over?',
            },
            {
              label: 'Do ℤ/13 and find the zero-divisor count is zero, which is the only case the demand allows',
              detail:
                '13 is prime, so no class between 1 and 12 shares a factor with it, and Bézout '
                + 'gives each one an inverse: gcd(a, 13) = 1 means ua + 13v = 1, so ua ≡ 1. All '
                + 'twelve nonzero classes are units and there are no zero divisors at all, '
                + '12 + 0 = 12. So ℤ/13 is a field — and the useful form of the statement is that '
                + 'the shortfall from n − 1 is what decides it. That is the same n '
                + '`ideals-and-quotient-rings` arrived at twice: ℤ/n has no zero divisors exactly '
                + 'when (n) is PRIME, which for ℤ is Euclid\'s lemma, and is a field exactly when '
                + '(n) is MAXIMAL, which is Bézout. Both give the primes.',
              socratic:
                'How many classes of ℤ/13 share a factor with 13, and why that many? For one of '
                + 'the others, what does Bézout hand you, and how do you read an inverse off it? '
                + 'Now put the unit count beside 13 − 1 — what is the shortfall, and what is the '
                + 'shortfall counting?',
            },
            {
              label: 'Check the two infinite rings and watch the unit-or-zero-divisor dichotomy fail',
              detail:
                'ℤ: a product of nonzero integers is nonzero, so there are no zero divisors, and '
                + 'ab = 1 over ℤ forces both to be 1 or both −1, so there are two units. Every '
                + 'other integer is neither — 2 is not invertible and kills nothing. ℚ[x] makes '
                + 'the same point with one law: deg(fg) = deg f + deg g, which is '
                + '`polynomial-arithmetic`\'s and which `rings` already used here. It forces a '
                + 'unit to have degree 0, so the units are exactly the nonzero constants; and it '
                + 'makes a product of nonzero polynomials nonzero, so there are no zero divisors. '
                + 'So x is neither. "Unit or zero divisor" is therefore not a theorem about '
                + 'rings, and any count that subtracts one from the other is claiming something '
                + 'about the ring it is counting in.',
              socratic:
                'Is x a unit in ℚ[x] — what would the degrees of x and its inverse have to add '
                + 'to, and is that possible? Is x a zero divisor — what degree would a product '
                + 'of x with a nonzero polynomial have? So which of the two labels fits x? And '
                + 'what do ℤ/15 and ℤ/13 have that ℤ and ℚ[x] do not?',
            },
            {
              label: 'Derive what finiteness buys, and locate the single step ℤ fails',
              detail:
                'Fix a ≠ 0 in a finite commutative ring and look at x ↦ ax. It is INJECTIVE '
                + 'exactly when a is not a zero divisor: ax = ay gives a(x − y) = 0, and a kills '
                + 'nothing nonzero, so x = y. An injective map from a finite set to itself is '
                + 'ONTO — there is nowhere for the images to go but everywhere — so 1 is among '
                + 'them and ax = 1 for some x. That is a unit. So on a finite commutative ring '
                + 'every nonzero member is a unit or a zero divisor, and "no zero divisors" and '
                + '"every nonzero member invertible" are the same condition. THE STEP ℤ FAILS IS '
                + 'THE SECOND ONE AND ONLY THE SECOND: x ↦ 2x is perfectly injective on ℤ, and 1 '
                + 'is simply not in its image. Nothing about the first step mentions size, which '
                + 'is why the theorem reads as a fact about finiteness rather than about '
                + 'arithmetic.',
              socratic:
                'For a fixed nonzero a, when does x ↦ ax send two different members to the same '
                + 'place? If it never does, and the ring is finite, what else must be true of '
                + 'that map? Which member being in the image gives you an inverse? Now run the '
                + 'same argument on ℤ with a = 2: which of the two steps still holds, and which '
                + 'one breaks?',
            },
          ],
          answer:
            'ℤ/13 is the only field of the four. ℤ/15 has eight units and six zero divisors and '
            + '8 + 6 = 14 accounts for every nonzero class; ℤ/13 has twelve units, no zero '
            + 'divisors, and 12 + 0 = 12. ℤ and ℚ[x] are integral domains and not fields, and '
            + 'ℚ[x] is where the dichotomy fails: deg(fg) = deg f + deg g forces a unit to have '
            + 'degree 0 and makes a product of nonzero polynomials nonzero, so x is neither a '
            + 'unit nor a zero divisor. What the two finite rings have is FINITENESS: x ↦ ax is '
            + 'injective whenever a is not a zero divisor, and an injective self-map of a finite '
            + 'set is onto, so 1 is hit and a is a unit. ℤ fails only that second step. Hence for '
            + 'ℤ/n "no zero divisors" and "is a field" are one condition, which is why Euclid\'s '
            + 'lemma and Bézout returned the same n.',
        },
      },
      {
        id: 'the-characteristic-is-zero-or-prime-and-char-two-makes-squaring-injective',
        conceptId: 'fields',
        statement:
          'The CHARACTERISTIC of a ring is the least n > 0 with n · 1 = 0, meaning 1 added to '
          + 'itself n times, and is 0 when no such n exists. So char ℚ = 0 and char ℤ/m = m. IN A '
          + 'FIELD IT IS 0 OR PRIME and nothing else: if the characteristic is n = ab with '
          + '1 < a, b < n, then (a · 1)(b · 1) = (ab) · 1 = 0 while neither factor is 0, by n '
          + 'being the LEAST such — and point 1 forbids a zero divisor. char ℤ/12 = 12 is '
          + 'composite, which is what the rule predicts rather than a counterexample to it, ℤ/12 '
          + 'not being a field. Two consequences. The multiples of 1 are a copy of ℤ/p inside '
          + 'every field of characteristic p, so the smallest fields sit inside all the others; '
          + 'and p · x = (p · 1)x = 0 for EVERY member and not only for 1. THEN WHAT '
          + 'CHARACTERISTIC 2 DOES TO SQUARING, which is where the characteristic stops being a '
          + 'label and changes an answer. In any field x² = y² gives (x − y)(x + y) = 0 and so '
          + 'x = y or x = −y. When 2 ≠ 0 a nonzero x is not its own negative, so the nonzero '
          + 'members pair off two to each square and the squares number (q + 1)/2 of q — half the '
          + 'nonzero members, plus 0. When 2 = 0 the two cases coincide, x² = y² forces x = y '
          + 'outright, squaring is a BIJECTION and every member is a square. Both halves of that '
          + 'are point 1\'s demands doing work: no zero divisors is what splits the product, and '
          + '2 ≠ 0 is what keeps the pair distinct.',
        position: 2,
        workedExample: {
          problem:
            'Find the characteristic of ℚ, of ℤ/7 and of ℤ/12 from the definition, and say which '
            + 'of the three the 0-or-prime rule is a statement about. Prove that rule. Then count '
            + 'the squares in ℤ/7 and in ℤ/8, and say which of the two counts has a formula and '
            + 'what the other one is missing.',
          subgoals: [
            {
              label: 'Compute the three characteristics from the definition rather than from a rule',
              detail:
                'In ℚ the multiples of 1 are the integers and none of them is 0, so no n works '
                + 'and the characteristic is 0 — the case the definition has to make room for '
                + 'rather than an exception to it. In ℤ/7 the multiples of 1 run 1, 2, 3, 4, 5, '
                + '6 and then 7 ≡ 0, so the characteristic is 7, and the LEAST is doing work: 14 '
                + 'and 21 also give 0. In ℤ/12 the same walk reaches 0 first at 12. The rule is '
                + 'a statement about the first two, both fields; the third is not a field and its '
                + 'characteristic is composite, which is the rule holding rather than failing.',
              socratic:
                'Add 1 to itself repeatedly in ℚ — can the running total ever be 0? Do the same '
                + 'in ℤ/7: at which step do you first reach 0, and why does the word "least" '
                + 'matter there? Now ℤ/12. Which of the three answers is composite, and is that '
                + 'ring a field?',
            },
            {
              label: 'Prove the 0-or-prime rule from point 1 and nothing else',
              detail:
                'Suppose the characteristic is n and n = ab with 1 < a, b < n. Then '
                + '(a · 1)(b · 1) = (ab) · 1 = n · 1 = 0. Neither factor is 0: a and b are both '
                + 'strictly less than n, and n was the LEAST positive integer with n · 1 = 0. So '
                + 'the ring has two nonzero members multiplying to 0, which is a zero divisor, '
                + 'and point 1 says a field has none. Hence n admits no such factorisation and is '
                + 'prime. THE PROOF USES NOTHING ABOUT A FIELD BUT THE ABSENCE OF ZERO DIVISORS, '
                + 'so it holds in every integral domain — and ℤ is the degenerate case, '
                + 'characteristic 0 with no factorisation to attempt.',
              socratic:
                'Suppose the characteristic is n and it factors as ab with both factors strictly '
                + 'between 1 and n. What is (a · 1)(b · 1) in the ring? Why is neither of those '
                + 'two members 0 — which word in the definition of characteristic are you '
                + 'leaning on? Which property of a field has just been contradicted, and how '
                + 'much of "field" did you actually use?',
            },
            {
              label: 'Count the squares in ℤ/7 and find where the formula comes from',
              detail:
                'Square every class: 1² = 1, 2² = 4, 3² = 2, 4² = 2, 5² = 4, 6² = 1, and 0² = 0. '
                + 'The distinct answers are 0, 1, 2 and 4 — four of them, which is (7 + 1)/2. The '
                + 'six nonzero classes came in three pairs, and the pairing is not an accident of '
                + 'the table: x² = y² gives (x − y)(x + y) = 0, which with no zero divisors forces '
                + 'y = x or y = −x, so each nonzero square has exactly two square roots provided '
                + 'x ≠ −x. That proviso is 2x ≠ 0, which holds because 2 is invertible in ℤ/7. So '
                + 'three nonzero squares plus 0 is (7 − 1)/2 + 1 = (7 + 1)/2, and the two inputs '
                + 'to that count are both point 1\'s: no zero divisors, and the characteristic not '
                + 'being 2.',
              socratic:
                'Square each of the seven classes of ℤ/7 and list the distinct answers. Which '
                + 'classes shared a square, and what is the relation between the two members of '
                + 'each pair? Factor x² − y² and say which property of the ring lets you conclude '
                + 'x = ±y. Why can a nonzero class here not equal its own negative? So how many '
                + 'nonzero squares are there, in terms of 7?',
            },
            {
              label: 'Try ℤ/8, locate which half of the pairing breaks, then do the other half in characteristic 2',
              detail:
                'In ℤ/8: 0² = 0, 1² = 1, 2² = 4, 3² = 1, 4² = 0, 5² = 1, 6² = 4, 7² = 1. The '
                + 'squares are 0, 1 and 4 — three of them, and (8 + 1)/2 is not even an integer, '
                + 'so the formula is not simply off by a little. It breaks at the FIRST half: '
                + '3² = 1² with 3 equal to neither 1 nor −1 = 7, because '
                + '(3 − 1)(3 + 1) = 2 · 4 = 0 in ℤ/8 with neither factor 0. So the formula is not '
                + 'about odd moduli; it is about having no zero divisors, and ℤ/8 has them. '
                + 'DROPPING THE OTHER HALF INSTEAD BREAKS IT THE OTHER WAY AND MORE SHARPLY. In a '
                + 'field where 2 = 0, x = −x always, so x² = y² forces x = y and squaring is a '
                + 'BIJECTION: every one of the q members is a square, not half of them. That map '
                + 'is also additive there, (x + y)² = x² + 2xy + y² = x² + y², the cross term '
                + 'vanishing — it is the Frobenius map, and the general x ↦ xᵖ in characteristic '
                + 'p is the same phenomenon. The binomial coefficients that make the general case '
                + 'work are not computed in this concept; the p = 2 case needs no binomial '
                + 'theorem at all.',
              socratic:
                'Square every class of ℤ/8 and count the distinct answers — and check whether '
                + '(8 + 1)/2 even names an integer. Find two classes with equal squares that are '
                + 'not negatives of each other, then factor the difference of their squares: '
                + 'neither factor is 0, so what does their product being 0 make them? Now take a '
                + 'field in which 2 = 0: what does x² = y² force, and so how many of the q '
                + 'members are squares?',
            },
          ],
          answer:
            'char ℚ = 0, char ℤ/7 = 7, char ℤ/12 = 12. A field\'s characteristic is 0 or prime, '
            + 'because a factorisation n = ab with 1 < a, b < n makes a · 1 and b · 1 two nonzero '
            + 'members multiplying to 0 — so ℤ/12\'s composite 12 is the rule holding, that ring '
            + 'not being a field, and the proof uses only the absence of zero divisors. ℤ/7 has '
            + 'four squares, 0, 1, 2 and 4, which is (7 + 1)/2: the nonzero classes pair as x and '
            + '−x, distinct because 2 ≠ 0. ℤ/8 has three, 0, 1 and 4, and (8 + 1)/2 is not an '
            + 'integer — the pairing fails at 3² = 1², since (3 − 1)(3 + 1) = 2 · 4 = 0 with '
            + 'neither factor 0. So the count needs no zero divisors AND characteristic not 2, '
            + 'rather than an odd modulus. In characteristic 2 it fails the other way: squaring '
            + 'is a bijection, every member is a square, and (x + y)² = x² + y²',
        },
      },
      {
        id: 'a-field-is-not-determined-by-its-size-and-four-members-is-where-that-starts',
        conceptId: 'fields',
        statement:
          'ℤ/4 AND THE FOUR-MEMBER FIELD ARE DIFFERENT RINGS OF THE SAME SIZE, and four is the '
          + 'smallest size where that happens. ℤ/4 is not a field: 2 · 2 = 0, so 2 is a zero '
          + 'divisor, and point 1\'s dichotomy accounts for the rest — two units, 1 and 3, and '
          + '4 − 1 − 2 = 1 zero divisor. A field with four members exists all the same, and it '
          + 'can be EXHIBITED rather than constructed, inside a ring this subject already works '
          + 'in. Over ℤ/2, let A be the 2×2 matrix with rows (0, 1) and (1, 1). Then '
          + 'A² = A + I, so the set {0, I, A, A + I} is closed under multiplication; it is closed '
          + 'under addition because A + A = 0 there; and associativity, distributivity and '
          + 'commutativity come free — the first two inherited from the matrix ring `rings` '
          + 'already checked, the third because every member is a sum of powers of one matrix. '
          + 'A(A + I) = A² + A = (A + I) + A = I, so A and A + I invert each other and I inverts '
          + 'itself: all three nonzero members are units, and this is a field. IT IS NOT ℤ/4, and '
          + 'the characteristic says so — 2 here against 4 there, and a field\'s characteristic '
          + 'must be prime by point 2. So "the field with q members" is not "ℤ/q", and ℤ/q is a '
          + 'field only for prime q. The unit counts separate them outright: a field with q '
          + 'members has q − 1 units by definition, where `ideals-and-quotient-rings` counted '
          + 'pᵏ − pᵏ⁻¹ for ℤ/pᵏ as everything outside its one maximal ideal — 3 against 2 at four '
          + 'members and 8 against 6 at nine, a gap of pᵏ⁻¹ − 1 that is 0 exactly at k = 1. WHICH '
          + 'SIZES OCCUR IS NOT SETTLED HERE. That a field with pᵏ members exists for every prime '
          + 'power and for no other size is taken as GIVEN. `polynomial-rings`, the next concept, '
          + 'builds one from any irreducible polynomial of degree k over ℤ/p, but does not prove '
          + 'that there is one for every k. Ruling out the other sizes needs the field read as a '
          + 'vector space over the copy of ℤ/p inside it, which is `field-extensions`, a later '
          + 'concept of this subject. This concept builds the one case that can be checked by hand.',
        position: 3,
        workedExample: {
          problem:
            'Show that ℤ/4 is not a field and count its units. Then exhibit a field with four '
            + 'members as a subset of the 2×2 matrices over ℤ/2, and check the demand that makes '
            + 'it one. Then say what tells the two four-member rings apart, and put the unit '
            + 'counts of a field and of ℤ/pᵏ side by side at four members and at nine.',
          subgoals: [
            {
              label: 'Rule ℤ/4 out on one product and account for all three nonzero classes',
              detail:
                '2 · 2 = 4 ≡ 0 with 2 ≠ 0, so 2 is a zero divisor and by point 1 cannot be a '
                + 'unit. The units are 1 and 3, with 3 · 3 = 9 ≡ 1, so there are two — which is '
                + '`ideals-and-quotient-rings`\' 2² − 2¹, the non-units being the ideal (2). Point '
                + '1\'s dichotomy then leaves nothing unexplained: three nonzero classes, two '
                + 'units, so exactly 4 − 1 − 2 = 1 zero divisor, and 2 is it.',
              socratic:
                'Multiply 2 by itself in ℤ/4 — what does the answer make 2, and what does that '
                + 'rule out? Which classes of ℤ/4 do have inverses, and how many is that? Now '
                + 'use the dichotomy: of the three nonzero classes, how many are left over, and '
                + 'which one?',
            },
            {
              label: 'Build the candidate inside the matrix ring, so the ring demands are inherited rather than checked',
              detail:
                'Work over ℤ/2 and take A with rows (0, 1) and (1, 1). Squaring it entry by '
                + 'entry: the top-left is 0 · 0 + 1 · 1 = 1, the top-right is 0 · 1 + 1 · 1 = 1, '
                + 'the bottom-left is 1 · 0 + 1 · 1 = 1, and the bottom-right is '
                + '1 · 1 + 1 · 1 = 0. So A² has rows (1, 1) and (1, 0) — and A + I has rows '
                + '(0 + 1, 1) and (1, 1 + 1) = (1, 1) and (1, 0). They are equal: A² = A + I. Now '
                + '{0, I, A, A + I} is closed under addition, since I + A = A + I, '
                + 'I + (A + I) = A and A + (A + I) = I, every doubled term vanishing over ℤ/2. It '
                + 'is closed under multiplication, since the only products needing a decision are '
                + 'A · A = A + I, A(A + I) = A² + A = (A + I) + A = I and '
                + '(A + I)² = A² + I = (A + I) + I = A. AND THE EXPENSIVE DEMANDS ARE NOT CHECKED '
                + 'AT ALL, which is the reason for building it here rather than defining it by a '
                + 'table: associativity and distributivity hold because these are matrices and '
                + '`rings` established the 2×2 matrices over ℤ/q are a ring — it is the ring it '
                + 'counts the six units of at q = 2 — and a subset closed under both operations '
                + 'inherits every law stated as an identity. Commutativity is the '
                + 'one thing the matrix ring does NOT supply, and it holds because every member '
                + 'is a sum of powers of the single matrix A.',
              socratic:
                'Compute A² over ℤ/2 entry by entry, and write A + I out as a matrix too — are '
                + 'they the same? Add each pair of members of {0, I, A, A + I} and check that no '
                + 'sum leaves the set. Multiply each pair: which of those products needed '
                + 'A² = A + I? And which of a ring\'s demands do you NOT have to verify here, and '
                + 'what is it about this set that lets you skip them?',
            },
            {
              label: 'Check the field demand, then separate the two four-member rings by characteristic',
              detail:
                'I inverts itself, and A(A + I) = I makes A and A + I inverses of each other. So '
                + 'all three nonzero members are units and the set is a field with four members — '
                + 'and 3 = 4 − 1 is the unit count a field of size q has no choice about. It is '
                + 'NOT ℤ/4, and the cheapest certificate is the characteristic: here x + x = 0 '
                + 'for every member, so char 2, while in ℤ/4 1 + 1 = 2 ≠ 0 and only 2 + 2 = 0, so '
                + 'char 4 — and point 2 says a field\'s characteristic is prime, so no ring of '
                + 'characteristic 4 can be one. Two rings with different characteristics are not '
                + 'the same ring under any relabelling. One more thing falls out: the three units '
                + 'form a group of order 3 under multiplication, A³ = A · A² = A(A + I) = I, and '
                + 'they sit inside the six-member unit group of the full 2×2 matrices over ℤ/2 '
                + 'that `rings` identified with the symmetries of an equilateral triangle. They '
                + 'are its rotations.',
              socratic:
                'Which member inverts I? Multiply A by A + I — what do you get, and what does '
                + 'that make the two of them? How many of the four members are units, and what '
                + 'does a field with q members force that count to be? Now add 1 to itself in '
                + 'each of the two rings until you reach 0: which characteristics do you get, and '
                + 'can two rings with different characteristics be the same ring relabelled?',
            },
            {
              label: 'Put the two unit counts side by side at four members and at nine',
              detail:
                'A field with q members has q − 1 units, which is the definition and needs no '
                + 'argument. ℤ/pᵏ has pᵏ − pᵏ⁻¹, which `ideals-and-quotient-rings` proved by '
                + 'counting everything outside the single maximal ideal (p). At four members: 3 '
                + 'against 2. At nine: 8 against 6, taking the nine-member field as given, since '
                + 'its construction is the next concept\'s, `polynomial-rings`. The difference is '
                + 'pᵏ − 1 − (pᵏ − pᵏ⁻¹) = pᵏ⁻¹ − 1, which is 1 at four and 2 at nine. AND IT IS 0 '
                + 'EXACTLY AT k = 1, where pᵏ⁻¹ = p⁰ = 1 — the case in which ℤ/p IS the field '
                + 'with p members. That is why nothing below this concept ever had to tell the '
                + 'two apart: every field anything below ever met was a ℤ/p.',
              socratic:
                'How many units has a field with q members, and why is that a definition rather '
                + 'than a count? What did the previous concept give for ℤ/pᵏ, and by what route? '
                + 'Subtract one from the other and simplify — what is the gap in terms of p and '
                + 'k? For which k is the gap 0, and which ring is that?',
            },
          ],
          answer:
            'ℤ/4 is not a field: 2 · 2 = 0, so 2 is a zero divisor, and the units are 1 and 3 — '
            + 'two of them, 2² − 2¹, leaving exactly one zero divisor by the dichotomy. A '
            + 'four-member field exists inside the 2×2 matrices over ℤ/2: with A the matrix with '
            + 'rows (0, 1) and (1, 1), A² = A + I, so {0, I, A, A + I} is closed under both '
            + 'operations, and A(A + I) = A² + A = I makes A and A + I inverses, so all three '
            + 'nonzero members are units. Associativity and distributivity are inherited from the '
            + 'matrix ring and are never checked again; commutativity holds because every member '
            + 'is a sum of powers of A. It is not ℤ/4 — characteristic 2 against 4, and a field\'s '
            + 'characteristic must be prime — so a field is not determined by its size and ℤ/q is '
            + 'a field only for prime q. The unit counts separate them: q − 1 for a field of size '
            + 'q against pᵏ − pᵏ⁻¹ for ℤ/pᵏ, so 3 against 2 at four and 8 against 6 at nine, a '
            + 'gap of pᵏ⁻¹ − 1 that vanishes exactly at k = 1, where ℤ/p is the field',
        },
      },
    ],
  },

  {
    id: 'polynomial-rings',
    name: 'Polynomial rings and irreducibility',
    subjectId: subject.id,
    scope: {
      id: 'polynomial-rings',
      label: 'Polynomial rings and irreducibility',
      hint: 'polynomial ring irreducible eisenstein gauss lemma',
      /*
       * Carried verbatim from the map node, as every promotion here has done.
       * All three branches are live, on "Polynomial ring", "Irreducible
       * polynomial" and "Eisenstein's criterion". The miss is "Gauss's lemma
       * (polynomials)", which the fourth point uses and nothing claims.
       */
      match: /\b(polynomial ring|irreducible polynomial|eisenstein('|’)?s criterion)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'divide-polynomials-over-any-field-by-inverting-one-coefficient',
        statement:
          'Divide one polynomial by another over ℚ or ℤ/p, producing each quotient coefficient '
          + 'from the inverse of the leading coefficient, and check the result by multiplying back.',
        taskKinds: ['evaluate', 'transform_to_form'],
      },
      {
        id: 'run-euclid-on-polynomials-and-write-the-gcd-as-a-combination',
        statement:
          'Run the Euclidean algorithm on two polynomials, make the gcd monic, and write it as a '
          + 'combination of the two you started from.',
        taskKinds: ['transform_to_form', 'evaluate'],
      },
      {
        id: 'decide-irreducibility-in-low-degree-and-factor-without-a-root',
        statement:
          'Settle whether a quadratic or cubic is irreducible over ℤ/p by evaluating it at every '
          + 'class, and factor a quartic that has no root at all.',
        taskKinds: ['evaluate', 'transform_to_form'],
      },
      {
        id: 'check-eisenstein-and-shift-a-polynomial-until-it-applies',
        statement:
          'Check the conditions of the Eisenstein criterion at a prime, and rewrite a polynomial '
          + 'in x + 1 so that a prime appears where there was none.',
        taskKinds: ['transform_to_form', 'evaluate'],
      },
      {
        id: 'compute-in-the-field-an-irreducible-polynomial-builds',
        statement:
          'Count the members of ℤ/p[x] modulo an irreducible polynomial of degree d, and multiply '
          + 'two of them.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'division-over-a-field-needs-only-the-leading-coefficient-inverted',
        conceptId: 'polynomial-rings',
        statement:
          'Write F[x] for the polynomials with coefficients in a field F. For any f and any '
          + 'nonzero g there is exactly one pair q, r with f = qg + r and r either 0 or of lower '
          + 'degree than g. This is the long division you know over the real numbers, and the only '
          + 'thing it asks of the coefficients is that the leading coefficient of g has an inverse. '
          + 'In a field every nonzero member has one, so the method works unchanged over ℚ and over '
          + 'ℤ/p. Over ℤ it can fail at the first step.',
        position: 1,
        workedExample: {
          problem:
            'In ℤ/5[x], divide x³ + x² + 2x + 4 by 2x² + 1. Then say why the same division cannot '
            + 'start in ℤ[x].',
          subgoals: [
            {
              label: 'Invert the leading coefficient of the divisor',
              detail:
                '2 · 3 = 6 = 1 in ℤ/5, so the inverse of 2 is 3. Every quotient term below is a '
                + 'leading coefficient multiplied by 3, so this is the only inverse the whole '
                + 'division needs.',
              socratic:
                'To clear a leading term you must multiply 2x² by something and land on a '
                + 'coefficient of your choosing. Which class of ℤ/5 undoes multiplication by 2, and '
                + 'how many different inverses will the rest of the division call for?',
            },
            {
              label: 'Clear the cubic term',
              detail:
                'x³ over 2x² is 3x. Then 3x(2x² + 1) = 6x³ + 3x = x³ + 3x, and subtracting leaves '
                + 'x² + (2 − 3)x + 4 = x² + 4x + 4, since −1 = 4 in ℤ/5.',
              socratic:
                'What must 2x² + 1 be multiplied by for its leading term to become x³? Carry out '
                + 'that product with every coefficient reduced modulo 5 and subtract it. What is '
                + 'left, and what is its degree?',
            },
            {
              label: 'Clear the square term and stop',
              detail:
                'x² over 2x² is 3. Then 3(2x² + 1) = 6x² + 3 = x² + 3, and subtracting leaves '
                + '4x + 1. Its degree is 1 and the divisor has degree 2, so the division is over: '
                + 'q = 3x + 3 and r = 4x + 1.',
              socratic:
                'You are holding x² + 4x + 4 and the divisor still has degree 2. Do the same move '
                + 'again. What comparison tells you whether a third round is possible?',
            },
            {
              label: 'Multiply back, and see why the pair is the only one',
              detail:
                '(3x + 3)(2x² + 1) + 4x + 1 = 6x³ + 6x² + 3x + 3 + 4x + 1 = x³ + x² + 2x + 4 after '
                + 'reducing. If a second pair q′, r′ also worked, then (q − q′)g = r′ − r. Degrees add '
                + 'in F[x], so unless q = q′ the left side has degree at least 2 while the right '
                + 'side has degree at most 1. So q = q′, and then r = r′.',
              socratic:
                'Which product and sum should reproduce the polynomial you started from, and does '
                + 'it? Now suppose somebody else finds a different quotient and remainder. Subtract '
                + 'their identity from yours: what degree can each side of the result have?',
            },
            {
              label: 'Try it in ℤ[x]',
              detail:
                'The first quotient term would need an integer c with 2c = 1, and there is none. So '
                + 'x³ + x² + 2x + 4 has no division by 2x² + 1 with integer coefficients. A divisor '
                + 'whose leading coefficient is 1 or −1 is fine over ℤ, because those are the two '
                + 'integers with integer inverses.',
              socratic:
                'With integer coefficients only, what would the first quotient coefficient have to '
                + 'satisfy? Which leading coefficients would have let you begin?',
            },
          ],
          answer:
            'q = 3x + 3 and r = 4x + 1 in ℤ/5[x]. In ℤ[x] the division cannot start, because 2 has '
            + 'no inverse there.',
        },
      },
      {
        id: 'degree-does-for-polynomials-what-size-does-for-integers',
        conceptId: 'polynomial-rings',
        statement:
          'A remainder has lower degree than its divisor, so repeated division has to stop, and the '
          + 'Euclidean algorithm runs in F[x] as it does in ℤ. A ring with a division like this is '
          + 'called a EUCLIDEAN DOMAIN. Its last nonzero remainder is a greatest common divisor, and '
          + 'working back up writes it as uf + vg. Any nonzero constant is a unit, so a gcd is only '
          + 'fixed up to a constant multiple, and by convention we take the MONIC one, with leading '
          + 'coefficient 1. It follows, by the argument used for ℤ, that every ideal of F[x] '
          + 'other than {0} is generated by a single polynomial: any nonzero member of least degree.',
        position: 2,
        workedExample: {
          problem:
            'Over ℚ, find the monic gcd of f = x³ − 2x² + x − 2 and g = x² − 5x + 6, write it as a '
            + 'combination of f and g, and describe the ideal the two generate.',
          subgoals: [
            {
              label: 'Divide f by g',
              detail:
                'x · g = x³ − 5x² + 6x, leaving 3x² − 5x − 2. Then 3 · g = 3x² − 15x + 18, leaving '
                + '10x − 20. So f = (x + 3)g + (10x − 20).',
              socratic:
                'What quotient and remainder does long division give for f by g? Compare the degree '
                + 'of the remainder with the degree of g: what does that promise about how many more '
                + 'rounds there can be?',
            },
            {
              label: 'Divide g by that remainder',
              detail:
                'x² − 5x + 6 = (10x − 20)(x/10 − 3/10) + 0. Expanding the product gives '
                + 'x² − 3x − 2x + 6, which is g. The remainder is 0, so the last nonzero remainder is '
                + '10x − 20.',
              socratic:
                'In the integer version, which two numbers go into the next round? Do the matching '
                + 'step here. Fractions will appear in the quotient: is that a fault, given which '
                + 'ring the coefficients live in?',
            },
            {
              label: 'Make it monic',
              detail:
                '10x − 20 = 10(x − 2), and 10 is a unit of ℚ[x]. So 10x − 20 and x − 2 divide exactly '
                + 'the same polynomials, and x − 2 is the monic gcd. Both really are multiples: '
                + 'f = (x − 2)(x² + 1) and g = (x − 2)(x − 3).',
              socratic:
                'Does multiplying a polynomial by 10 change which polynomials it divides over ℚ? If '
                + 'not, which multiple of 10x − 20 is the tidiest to report, and does it divide both '
                + 'f and g?',
            },
            {
              label: 'Write it as a combination, and read off the ideal',
              detail:
                'The first division says 10x − 20 = f − (x + 3)g, so x − 2 = f/10 − (x + 3)g/10. '
                + 'Hence x − 2 is in the ideal generated by f and g, and since it divides both, every '
                + 'member of that ideal is a multiple of it. The ideal is (x − 2).',
              socratic:
                'Which line of your working already expresses 10x − 20 using f and g alone? Once '
                + 'x − 2 is known to belong to the ideal, what must be checked to be sure nothing in '
                + 'the ideal escapes being a multiple of it?',
            },
            {
              label: 'See what fails without a field',
              detail:
                'In ℤ[x], take the ideal of all 2a + xb. A single generator would have to divide '
                + 'both 2 and x, so it would be 1 or −1. But every member 2a + xb has an even '
                + 'constant term, so 1 is not in the ideal. It has no single generator, which is one '
                + 'more way of seeing that ℤ[x] has no such division.',
              socratic:
                'Collect every polynomial 2a + xb with integer coefficients. What would one '
                + 'generator of all of them have to divide? Look at the constant terms: can that '
                + 'generator itself be of the form 2a + xb?',
            },
          ],
          answer:
            'The monic gcd is x − 2 = f/10 − (x + 3)g/10, and the ideal generated by f and g is '
            + '(x − 2).',
        },
      },
      {
        id: 'irreducible-means-no-factors-of-lower-degree-and-the-field-decides',
        conceptId: 'polynomial-rings',
        statement:
          'A polynomial of degree at least 1 is IRREDUCIBLE over F when it is not a product of two '
          + 'polynomials over F of lower degree. The field is part of the question: x² + 1 is '
          + 'irreducible over ℚ and over ℤ/3, and factors over ℤ/5. A factor of degree 1 is the same '
          + 'thing as a root in F, so in degrees 2 and 3 a polynomial is irreducible exactly when it '
          + 'has no root. From degree 4 on that test is not enough. Irreducible polynomials play the '
          + 'part of the primes: if one divides a product, it divides one of the factors, and so '
          + 'every polynomial of degree at least 1 factors into irreducibles in one way, up to order '
          + 'and constant multiples.',
        position: 3,
        workedExample: {
          problem:
            'Decide whether x² + 1 is irreducible over ℤ/3 and over ℤ/5. Then decide whether x⁴ + 4 '
            + 'is irreducible over ℚ.',
          subgoals: [
            {
              label: 'Search ℤ/3 for a root',
              detail:
                'At 0, 1 and 2 the values of x² + 1 are 1, 2 and 5 = 2. None is 0, so there is no '
                + 'root and hence no factor of degree 1. Two factors of lower degree would each have '
                + 'degree 1, so x² + 1 is irreducible over ℤ/3.',
              socratic:
                'If x² + 1 were a product of two polynomials of lower degree, what degrees would '
                + 'they have? What would such a factor force some class of ℤ/3 to do, and how many '
                + 'classes are there to try?',
            },
            {
              label: 'Search ℤ/5',
              detail:
                '2² + 1 = 5 = 0, so 2 is a root, and so is −2 = 3. Indeed '
                + '(x − 2)(x + 2) = x² − 4 = x² + 1 in ℤ/5[x]. The same expression is irreducible over '
                + 'one field and not over another.',
              socratic:
                'Run the same search over ℤ/5. If a class gives 0, which factor does it hand you, '
                + 'and what is the other one? What does comparing the two fields tell you about '
                + 'asking whether a polynomial is irreducible without naming a field?',
            },
            {
              label: 'Find where the root test stops being enough',
              detail:
                'A cubic that factors has a factor of degree 1, because 3 = 1 + 2 is the only split. '
                + 'A quartic can also split as 2 + 2, and then neither factor need have a root. So '
                + '"no root" settles degrees 2 and 3 and leaves degree 4 open.',
              socratic:
                'List the ways to write 3 as a sum of two smaller positive degrees, and then the '
                + 'ways to write 4. In which of those splits is a factor of degree 1 not forced?',
            },
            {
              label: 'Factor x⁴ + 4 over ℚ',
              detail:
                'It is at least 4 at every rational, so it has no root. But '
                + 'x⁴ + 4 = (x² + 2)² − (2x)² = (x² + 2x + 2)(x² − 2x + 2). Each quadratic has '
                + 'discriminant 4 − 8 = −4, so neither has a rational root and both are irreducible. '
                + 'So x⁴ + 4 is not irreducible, with no root to give it away.',
              socratic:
                'Can x⁴ + 4 ever be 0 at a rational number? Now compare it with (x² + 2)²: what has '
                + 'to be subtracted to get back to x⁴ + 4, and what shape is the expression you are '
                + 'left with?',
            },
            {
              label: 'Prove the prime property',
              detail:
                'Let m be irreducible and divide ab without dividing a. The monic gcd of m and a '
                + 'divides m, so it is 1 or a constant multiple of m, and the second would divide a. '
                + 'So it is 1, and um + va = 1 for some u, v. Multiply by b: umb + vab = b, and m '
                + 'divides both terms, so m divides b. This is the proof for primes with "integer" '
                + 'changed to "polynomial".',
              socratic:
                'Suppose m is irreducible, divides ab, and does not divide a. What are the possible '
                + 'monic common divisors of m and a? Write the gcd as a combination, multiply '
                + 'through by b, and ask of each term: does m divide it?',
            },
          ],
          answer:
            'x² + 1 is irreducible over ℤ/3 and equals (x − 2)(x + 2) over ℤ/5. Over ℚ, x⁴ + 4 has no '
            + 'root and still factors, as (x² + 2x + 2)(x² − 2x + 2).',
        },
      },
      {
        id: 'one-prime-can-certify-a-polynomial-irreducible-over-the-rationals',
        conceptId: 'polynomial-rings',
        statement:
          'ℚ has no finite list of classes to try, so irreducibility over ℚ needs another tool. '
          + 'GAUSS\'S LEMMA says that an integer polynomial which factors over ℚ into lower degrees '
          + 'already factors over ℤ into the same degrees, which lets you work modulo a prime. '
          + 'EISENSTEIN\'S CRITERION uses that: if some prime p does not divide the leading '
          + 'coefficient, divides every other one, and p² does not divide the constant term, then the polynomial is '
          + 'irreducible over ℚ. It works in one direction only. When no prime fits, the criterion '
          + 'has said nothing.',
        position: 4,
        workedExample: {
          problem:
            'Show that x⁵ − 6x + 3 is irreducible over ℚ. Then deal with x² + 1, to which no prime '
            + 'applies.',
          subgoals: [
            {
              label: 'Move the question from ℚ to ℤ',
              detail:
                'Call an integer polynomial primitive when no prime divides all its coefficients. A '
                + 'product of two primitive polynomials is primitive: modulo any prime p both are '
                + 'nonzero in ℤ/p[x], which has no zero divisors, so the product is nonzero modulo p '
                + 'too. Given a factorisation over ℚ, rescale each factor to a primitive one. The '
                + 'constant left over must be 1 or −1, since x⁵ − 6x + 3 is primitive as well. So a '
                + 'factorisation over ℚ gives one over ℤ with the same degrees.',
              socratic:
                'Suppose a prime p divided every coefficient of a product of two integer '
                + 'polynomials. Read both factors modulo p: what is their product in ℤ/p[x], and '
                + 'what does having no zero divisors then say about one of them?',
            },
            {
              label: 'Check the conditions at 3',
              detail:
                'The coefficients after the leading 1 are 0, 0, 0, −6 and 3, and 3 divides all of '
                + 'them. 9 does not divide 3. So Eisenstein applies at p = 3.',
              socratic:
                'Which primes divide every coefficient after the leading one, counting the missing '
                + 'powers as coefficients too? For such a prime, what else has to be checked, and of '
                + 'which coefficient?',
            },
            {
              label: 'See why the conditions are enough',
              detail:
                'Suppose x⁵ − 6x + 3 = gh with integer coefficients and both degrees at least 1. '
                + 'Modulo 3 the left side is x⁵, and x is irreducible in ℤ/3[x], so by unique '
                + 'factorisation g and h are each a constant times a power of x modulo 3. Neither '
                + 'drops in degree, since the leading coefficients multiply to 1. So both constant '
                + 'terms are 0 modulo 3, and their product is divisible by 9. That product is 3, a '
                + 'contradiction.',
              socratic:
                'Reduce x⁵ − 6x + 3 modulo 3. If it had come from a product gh, which irreducible '
                + 'factors could g and h contain modulo 3? What does that say about the constant '
                + 'term of each, and so about the constant term of the product?',
            },
            {
              label: 'Notice what silence means',
              detail:
                'For x² + 1 the last coefficient is 1, which no prime divides, so the criterion '
                + 'never applies. Yet x² + 1 is irreducible over ℚ, having degree 2 and no rational '
                + 'root. For x⁴ + 4 it is silent as well, because 2 divides 4 but so does 2², and that '
                + 'one does factor. Silence is compatible with either answer.',
              socratic:
                'Try to find a prime for x² + 1, and then for x⁴ + 4. You know from before whether '
                + 'each of those factors over ℚ. What can you conclude about a polynomial from the '
                + 'criterion failing to apply?',
            },
            {
              label: 'Shift the variable to make a prime appear',
              detail:
                'Replacing x by x + 1 turns a factorisation into a factorisation, and replacing x by '
                + 'x − 1 turns it back, so irreducibility is unaffected. (x + 1)² + 1 = x² + 2x + 2, '
                + 'and there 2 divides 2 and 2 while 4 does not divide 2. Eisenstein applies at '
                + 'p = 2, so x² + 1 is irreducible.',
              socratic:
                'If p(x) factors, what happens to p(x + 1), and can the step be undone? Expand x² + 1 '
                + 'with x replaced by x + 1 and look at the new coefficients: what do they have that '
                + 'the old ones lacked?',
            },
          ],
          answer:
            'x⁵ − 6x + 3 is irreducible over ℚ by Eisenstein at 3. x² + 1 is too: the criterion is '
            + 'silent on it directly, and applies at 2 once x is replaced by x + 1.',
        },
      },
      {
        id: 'dividing-by-an-irreducible-polynomial-builds-a-field',
        conceptId: 'polynomial-rings',
        statement:
          'ℤ/n is a field exactly when n is prime. In the same way F[x]/(m), the polynomials with '
          + 'multiples of m counted as 0, is a field exactly when m is irreducible. Each class has '
          + 'one representative of degree less than d, where d is the degree of m, so over ℤ/p there '
          + 'are pᵈ members. You compute with those representatives, replacing xᵈ by what m says it '
          + 'equals. When d is at least 2 this is a field that is not any ℤ/p. That an irreducible polynomial of every degree exists over every ℤ/p is true '
          + 'and is not proved here.',
        position: 5,
        workedExample: {
          problem:
            'Build a field with nine members from x² + 1 over ℤ/3, and find the inverse of x + 1 in '
            + 'it. Then say what goes wrong with x² + 2.',
          subgoals: [
            {
              label: 'Check the polynomial is irreducible',
              detail:
                'Over ℤ/3 the values of x² + 1 at 0, 1 and 2 are 1, 2 and 2. There is no root, and '
                + 'the degree is 2, so x² + 1 is irreducible.',
              socratic:
                'What property must the polynomial have before the quotient can be a field? For a '
                + 'quadratic over ℤ/3, what is the quickest complete check of it?',
            },
            {
              label: 'List the members',
              detail:
                'Every polynomial leaves one remainder a + bx on division by x² + 1, and two '
                + 'different remainders are never in the same class, since their difference has '
                + 'degree below 2. There are 3 choices for a and 3 for b, so nine members.',
              socratic:
                'What can a remainder on division by x² + 1 look like? How many choices does each of '
                + 'its coefficients have, and could two different remainders differ by a multiple of '
                + 'x² + 1?',
            },
            {
              label: 'Find the rule for multiplying',
              detail:
                'x² + 1 counts as 0, so x² = −1 = 2. For example '
                + '(x + 1)(x + 1) = x² + 2x + 1 = 2 + 2x + 1 = 2x, since 3 = 0.',
              socratic:
                'If x² + 1 is counted as 0, what may you write in place of x²? Use it to bring '
                + '(x + 1)(x + 1) back to the form a + bx: what do you get?',
            },
            {
              label: 'Invert x + 1 by dividing',
              detail:
                'Division over ℤ/3 gives x² + 1 = (x + 1)(x + 2) + 2, because '
                + '(x + 1)(x + 2) = x² + 3x + 2 = x² + 2, and x² + 2 + 2 = x² + 1. In the quotient the '
                + 'left side is 0, so (x + 1)(x + 2) = −2 = 1. The inverse of x + 1 is x + 2. '
                + 'The same works for any nonzero member, because its gcd with an irreducible m is 1.',
              socratic:
                'Divide x² + 1 by x + 1 over ℤ/3. Now read that identity in the quotient, where the '
                + 'left side is 0. What does it say about the product on the right, and why was the '
                + 'remainder bound to be a nonzero constant?',
            },
            {
              label: 'Repeat with a polynomial that factors',
              detail:
                'Over ℤ/3, x² + 2 = (x + 1)(x + 2), as just computed. Modulo x² + 2 both factors are '
                + 'nonzero and their product is 0. So that quotient has nine members and zero '
                + 'divisors, and is not a field, exactly as ℤ/6 is not because 2 · 3 = 0.',
              socratic:
                'You have already seen a factorisation of x² + 2 over ℤ/3. If x² + 2 is counted as 0, '
                + 'what does that factorisation say about two nonzero members, and which integers '
                + 'modulo n behave the same way?',
            },
          ],
          answer:
            'ℤ/3[x]/(x² + 1) is a field with nine members a + bx, where x² = 2, and the inverse of '
            + 'x + 1 is x + 2. Modulo x² + 2 there are also nine classes, but (x + 1)(x + 2) = 0, so '
            + 'that is not a field.',
        },
      },
    ],
  },

  {
    id: 'field-extensions',
    name: 'Field extensions',
    subjectId: subject.id,
    scope: {
      id: 'field-extensions',
      label: 'Field extensions',
      hint: 'field extension degree algebraic element minimal polynomial splitting field',
      /*
       * Carried verbatim from the map node. Both branches are live, on "Field
       * extension" and "Algebraic extension". "Splitting field" and "Minimal
       * polynomial (field theory)" are missed, and nothing else claims them.
       */
      match: /\bfield extension\b|\balgebraic extension\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'find-the-minimal-polynomial-of-a-number',
        statement:
          'Turn a number built from square roots into a monic polynomial over ℚ that it satisfies, '
          + 'and read the coefficients of its minimal polynomial.',
        taskKinds: ['transform_to_form', 'evaluate'],
      },
      {
        id: 'compute-in-an-extension-using-the-powers-of-one-root',
        statement:
          'Multiply and invert members of F(α), bringing every result back to a combination of '
          + '1, α, …, αᵈ⁻¹.',
        taskKinds: ['evaluate', 'transform_to_form'],
      },
      {
        id: 'find-a-degree-by-multiplying-or-dividing-along-a-tower',
        statement:
          'Find the degree of one step of a tower from the other two degrees, and use a degree to '
          + 'settle which polynomial is minimal.',
        taskKinds: ['evaluate', 'transform_to_form'],
      },
      {
        id: 'find-the-degree-of-a-splitting-field',
        statement:
          'Adjoin the roots of a polynomial one at a time, deciding at each step whether the next '
          + 'root is already there, and find the degree of its splitting field.',
        taskKinds: ['transform_to_form', 'evaluate'],
      },
      {
        id: 'count-inside-a-finite-field-by-its-subfields',
        statement:
          'Find the size of a finite field from a smaller field inside it, and count the members '
          + 'that lie in no smaller field.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'the-minimal-polynomial-is-the-one-every-other-is-a-multiple-of',
        conceptId: 'field-extensions',
        statement:
          'When a field K contains a field F, K is called an EXTENSION of F. A member α of K is '
          + 'ALGEBRAIC over F when some nonzero polynomial over F has α as a root. Among those '
          + 'polynomials exactly one is monic of least degree, the MINIMAL POLYNOMIAL of α over F. It '
          + 'is irreducible, and every polynomial over F with root α is a multiple of it. So a monic '
          + 'irreducible polynomial over F with root α has to be the minimal one. The field matters: '
          + '√5 has minimal polynomial x² − 5 over ℚ and x − √5 over the real numbers. Not every '
          + 'number is algebraic over ℚ. π is not, which is true and is not proved here.',
        position: 1,
        workedExample: {
          problem:
            'Let α = (1 + √5)/2. Find its minimal polynomial over ℚ, and explain why x³ − 2x − 1, '
            + 'which also has α as a root, is a multiple of it.',
          subgoals: [
            {
              label: 'Isolate the root sign and square it away',
              detail:
                '2α − 1 = √5, so (2α − 1)² = 5. That is 4α² − 4α + 1 = 5, and dividing by 4 gives '
                + 'α² − α − 1 = 0. So α is a root of x² − x − 1, which is monic with rational '
                + 'coefficients.',
              socratic:
                'You want an equation for α with rational coefficients, and √5 is in the way. How '
                + 'can you rearrange α = (1 + √5)/2 so that one operation removes the root sign, and '
                + 'what equation does that leave?',
            },
            {
              label: 'Rule out anything of lower degree',
              detail:
                'A monic polynomial of degree 1 with root α is x − α, and it is over ℚ only if α is '
                + 'rational. Then √5 = 2α − 1 would be rational too, and it is not. So 2 is the '
                + 'least degree possible and x² − x − 1 is the minimal polynomial.',
              socratic:
                'What would a monic polynomial of degree 1 with root α have to be? For its '
                + 'coefficients to be rational, what would have to be true of √5?',
            },
            {
              label: 'Divide the cubic by it',
              detail:
                'x³ − 2x − 1 = (x + 1)(x² − x − 1), with remainder 0. Expanding the product gives '
                + 'x³ − x² − x + x² − x − 1, which is the cubic.',
              socratic:
                'Carry out the long division of x³ − 2x − 1 by x² − x − 1. What are the quotient and '
                + 'the remainder?',
            },
            {
              label: 'See why the remainder had to be 0',
              detail:
                'Let f be any polynomial over ℚ with f(α) = 0, let m be the minimal one, and divide: '
                + 'f = qm + r. At α this says 0 = 0 + r(α). So r has α as a root and has lower degree '
                + 'than m. The least degree of a nonzero polynomial with that root is the degree of '
                + 'm, so r is 0.',
              socratic:
                'Write f = qm + r for any f with root α, and put α in for x. What do you learn about '
                + 'r, and how does that sit with its degree and with the way m was chosen?',
            },
            {
              label: 'See why the minimal polynomial cannot factor',
              detail:
                'If m = gh with both factors of lower degree, then g(α)h(α) = 0. A field has no zero '
                + 'divisors, so one of g and h has α as a root, at a degree below the least. So m is '
                + 'irreducible. This also gives the quick route in reverse: x³ − 2 is monic with '
                + 'root ∛2, and is irreducible over ℚ by Eisenstein at 2, so it is the minimal '
                + 'polynomial of ∛2 with nothing more to check.',
              socratic:
                'Suppose m were a product of two polynomials of lower degree. Put α into both '
                + 'factors: what can you say about the two values? Then turn it round: you know that '
                + 'x³ − 2 is irreducible over ℚ, so what does that tell you about ∛2?',
            },
          ],
          answer:
            'The minimal polynomial is x² − x − 1, and x³ − 2x − 1 = (x + 1)(x² − x − 1). Any '
            + 'polynomial over ℚ with root α leaves remainder 0 on division by it.',
        },
      },
      {
        id: 'the-degree-counts-the-powers-of-the-root-you-need',
        conceptId: 'field-extensions',
        statement:
          'An extension K of F is a vector space over F: add members of K, and scale them by '
          + 'members of F. Its dimension is the DEGREE of the extension, written [K : F]. Write F(α) '
          + 'for the smallest field containing F and α. If α is algebraic with minimal polynomial of '
          + 'degree d, then 1, α, α², …, αᵈ⁻¹ is a basis of F(α) over F, so [F(α) : F] = d. Every '
          + 'member can be written in exactly one way as a combination of those powers, and inverses '
          + 'can be too. You multiply by using the minimal polynomial to replace αᵈ.',
        position: 2,
        workedExample: {
          problem:
            'Let α = ∛2. Find a basis of ℚ(α) over ℚ and its degree, and write 1/(1 + α) as a '
            + 'combination of the basis.',
          subgoals: [
            {
              label: 'Bring every power down',
              detail:
                'The minimal polynomial is x³ − 2, so α³ = 2, α⁴ = 2α, α⁵ = 2α², and so on. Every '
                + 'polynomial in α is therefore a + bα + cα² with a, b, c rational.',
              socratic:
                'What does the minimal polynomial let you write in place of α³? Use it on α⁴ and α⁵: '
                + 'which powers of α are ever still needed?',
            },
            {
              label: 'Check that the powers are independent',
              detail:
                'If a + bα + cα² = 0 with a, b, c not all 0, then a + bx + cx² would be a nonzero '
                + 'polynomial of degree at most 2 with root α. The least possible degree is 3. So '
                + 'a = b = c = 0, and no two different combinations are the same number.',
              socratic:
                'Suppose a + bα + cα² = 0 with rational coefficients. Read the left side as a '
                + 'polynomial with α put in. What does the degree of the minimal polynomial say '
                + 'about it?',
            },
            {
              label: 'Invert 1 + α',
              detail:
                'x³ + 1 = (x + 1)(x² − x + 1). At α the left side is 2 + 1 = 3, so '
                + '(α + 1)(α² − α + 1) = 3 and 1/(1 + α) = (α² − α + 1)/3 = 1/3 − α/3 + α²/3.',
              socratic:
                'You want something that multiplies 1 + α to a rational number. Which '
                + 'factorisation has x + 1 as a factor and a value at α that you already know?',
            },
            {
              label: 'See that every nonzero member can be inverted this way',
              detail:
                'A nonzero member is g(α) with g of degree at most 2. Since x³ − 2 is irreducible '
                + 'and g has lower degree, their gcd is 1, so ug + v(x³ − 2) = 1 for some u and v. '
                + 'At α that reads u(α)g(α) = 1. So the combinations of 1, α and α² already form a '
                + 'field, and that field is ℚ(α).',
              socratic:
                'Take any nonzero g of degree at most 2. What is its gcd with an irreducible cubic? '
                + 'Write that gcd as a combination of the two and put α in: what have you found?',
            },
            {
              label: 'Read off the degree',
              detail:
                'The basis 1, α, α² has three members, so [ℚ(∛2) : ℚ] = 3, the degree of the minimal '
                + 'polynomial. 1 and α alone would not do. α² is not a + bα for rational a and b, by '
                + 'the independence above.',
              socratic:
                'How many members does the basis have, and where have you seen that number already? '
                + 'What would go wrong if you tried to manage with 1 and α only?',
            },
          ],
          answer:
            'The basis is 1, α, α², so the degree is 3, and 1/(1 + ∛2) = (α² − α + 1)/3.',
        },
      },
      {
        id: 'degrees-multiply-along-a-tower-of-fields',
        conceptId: 'field-extensions',
        statement:
          'If F ⊆ E ⊆ K are fields and both steps have finite degree, then '
          + '[K : F] = [K : E] · [E : F]. Multiplying each member of a basis of K over E by each '
          + 'member of a basis of E over F gives a basis of K over F. So the degree of any field in '
          + 'between divides [K : F], and so does the degree of the minimal polynomial over F of any '
          + 'member of K. That is often the quickest way to show that a number is not in a field.',
        position: 3,
        workedExample: {
          problem:
            'Let K = ℚ(√2, √3), the smallest field containing ℚ, √2 and √3. Find its degree over ℚ, '
            + 'decide whether ∛2 is in it, and find the minimal polynomial of γ = √2 + √3.',
          subgoals: [
            {
              label: 'Take the first step',
              detail:
                '√2 is irrational and a root of x² − 2, so that is its minimal polynomial. '
                + 'E = ℚ(√2) has degree 2 over ℚ, with basis 1, √2.',
              socratic:
                'Adjoin one number at a time, starting with √2. What is its minimal polynomial over '
                + 'ℚ, and what basis does that give for the first field?',
            },
            {
              label: 'Check that the second step really is a step',
              detail:
                'If √3 = a + b√2 with a, b rational, squaring gives 3 = a² + 2b² + 2ab√2. Since √2 is '
                + 'irrational, ab = 0. With b = 0, a² = 3, and with a = 0, b² = 3/2. No rational '
                + 'number does either. So √3 is not in E, x² − 3 is its minimal polynomial over E, '
                + 'and [K : E] = 2.',
              socratic:
                'What would be the degree of the second step if √3 were already in E? To find out, '
                + 'suppose √3 = a + b√2 with rational a and b, and square both sides. What must a and '
                + 'b satisfy, and can they?',
            },
            {
              label: 'Multiply the two bases together',
              detail:
                'A member of K is u + v√3 with u and v in E. Writing u = a + b√2 and v = c + d√2 '
                + 'gives a + b√2 + c√3 + d√6. If that is 0, then u = v = 0 because 1, √3 are '
                + 'independent over E, and then a = b = c = d = 0. So 1, √2, √3, √6 is a basis over ℚ '
                + 'and the degree is 2 · 2 = 4.',
              socratic:
                'A member of K is u + v√3 with u and v in E. Write u and v out in the basis of E: '
                + 'which four numbers appear? If the total is 0, which independence do you use first '
                + 'and which second?',
            },
            {
              label: 'Use the degree to keep a number out',
              detail:
                'If ∛2 were in K, then ℚ(∛2) would be a field between ℚ and K. Its degree is 3, and 3 '
                + 'does not divide 4. So ∛2 is not in ℚ(√2, √3), and no equation in √2, √3 and √6 had '
                + 'to be attempted.',
              socratic:
                'Suppose ∛2 were in K. Which field would then sit between ℚ and K, what is its '
                + 'degree, and what does the product rule require of that degree?',
            },
            {
              label: 'Use the degree to settle a minimal polynomial',
              detail:
                'γ² = 5 + 2√6, so (γ² − 5)² = 24 and γ is a root of x⁴ − 10x² + 1. Is a lower degree '
                + 'possible? γ³ = 11√2 + 9√3, so √2 = (γ³ − 9γ)/2, and √3 = γ − √2. Both are in ℚ(γ), '
                + 'so ℚ(γ) = K has degree 4. The minimal polynomial has degree 4, and it is '
                + 'x⁴ − 10x² + 1.',
              socratic:
                'Square γ, isolate the root that is left, and square again: which quartic do you '
                + 'get? Rather than trying to factor it, work out γ³ and combine it with γ. Which '
                + 'field does γ generate by itself, and what does that say about the degree?',
            },
          ],
          answer:
            '[K : ℚ] = 4, with basis 1, √2, √3, √6. ∛2 is not in K, because 3 does not divide 4. The '
            + 'minimal polynomial of √2 + √3 is x⁴ − 10x² + 1.',
        },
      },
      {
        id: 'a-splitting-field-holds-every-root-and-one-root-may-not-be-enough',
        conceptId: 'field-extensions',
        statement:
          'Any irreducible polynomial m over F has a root in some extension: in F[x]/(m) the class '
          + 'of x is one. Repeating this, any polynomial f over F can be given all its roots. The '
          + 'field generated over F by all the roots of f is its SPLITTING FIELD, where f becomes a '
          + 'product of factors of degree 1. Adjoining one root sometimes brings in the others and '
          + 'sometimes does not. When f has degree n the splitting field has degree at most n!, '
          + 'because after each root is divided out the polynomial left has degree one lower. Any '
          + 'two splitting fields of f are the same up to renaming, which is true and is not proved '
          + 'here.',
        position: 4,
        workedExample: {
          problem:
            'Find the degree over ℚ of the splitting field of x³ − 2, and compare x⁴ − 10x² + 1.',
          subgoals: [
            {
              label: 'Adjoin one root and divide it out',
              detail:
                'Let α = ∛2, the real cube root, and E = ℚ(α), of degree 3. Over E, '
                + 'x³ − 2 = (x − α)(x² + αx + α²), since the right side expands to x³ − α³.',
              socratic:
                'Adjoin the real cube root α first. What degree is that step, and what is left when '
                + 'x − α is divided out of x³ − 2?',
            },
            {
              label: 'Ask whether the other two roots came with it',
              detail:
                'The quadratic x² + αx + α² has discriminant α² − 4α² = −3α², which is negative. '
                + 'Every member of E is a real number, so E contains no square root of it, and the '
                + 'quadratic has no root in E.',
              socratic:
                'What is the discriminant of the quadratic that is left, and what is its sign? What '
                + 'kind of numbers does E consist of?',
            },
            {
              label: 'Take the second step',
              detail:
                'With no root in E and degree 2, the quadratic is irreducible over E. Adjoining one '
                + 'root β of it is a step of degree 2. The third root is −α − β, since the two roots '
                + 'of the quadratic add to −α, so no further step is needed. The degree is '
                + '3 · 2 = 6.',
              socratic:
                'Adjoin a root β of that quadratic. What degree is the step? The two roots of a '
                + 'quadratic have a known sum: does the last root call for another step?',
            },
            {
              label: 'Compare a quartic where one root is enough',
              detail:
                'x⁴ − 10x² + 1 has the root γ = √2 + √3, and ℚ(γ) = ℚ(√2, √3). The four roots are '
                + '√2 + √3, √2 − √3, −√2 + √3 and −√2 − √3, since each of them squares to 5 + 2√6 or '
                + '5 − 2√6. All four are in ℚ(√2, √3). So the splitting field has degree 4, reached '
                + 'in one step.',
              socratic:
                'You know that √2 + √3 is a root of x⁴ − 10x² + 1. Which other sums of ±√2 and ±√3 '
                + 'have squares that satisfy the same condition? Which field are they in, and how '
                + 'many steps did it take to reach it?',
            },
            {
              label: 'Set both against the bound',
              detail:
                'For degree 3 the bound is 3! = 6, and x³ − 2 reaches it. For degree 4 it is '
                + '4! = 24, and x⁴ − 10x² + 1 stops at 4. So the degree of f alone does not '
                + 'determine the degree of its splitting field. You have to ask, after each step, '
                + 'which roots have already arrived.',
              socratic:
                'If every step were as large as it could be, what would the degrees multiply to for a '
                + 'cubic and for a quartic? Which of the two examples gets there, and what stopped '
                + 'the other?',
            },
          ],
          answer:
            'The splitting field of x³ − 2 has degree 6 over ℚ. That of x⁴ − 10x² + 1 has degree 4, '
            + 'one root being enough to give the rest.',
        },
      },
      {
        id: 'a-finite-field-has-a-prime-power-size-and-every-prime-power-occurs',
        conceptId: 'field-extensions',
        statement:
          'A finite field K has prime characteristic p, so it contains a copy of ℤ/p and is a vector '
          + 'space over it. If the dimension is n, then K has pⁿ members. No other sizes are '
          + 'possible. Every prime power does occur: the splitting field of x^q − x over ℤ/p, with '
          + 'q = pⁿ, has exactly q members. If a field with pⁿ members contains one with pᵐ, then m '
          + 'divides n, because degrees multiply along a tower. Any two fields with the same finite '
          + 'number of members are the same up to renaming, which is true and is not proved here.',
        position: 5,
        workedExample: {
          problem:
            'Is there a field with 12 members? Show that there is one with 8, and decide whether it '
            + 'contains a field with 4.',
          subgoals: [
            {
              label: 'Count a finite field by its coordinates',
              detail:
                'Let K have characteristic p and dimension n over its copy of ℤ/p. Each member is '
                + 'one combination of n basis members, with p choices for each coefficient. So K has '
                + 'pⁿ members. 12 = 2² · 3 is not a power of a prime, so no field has 12 members.',
              socratic:
                'Treat K as a vector space over the ℤ/p inside it, of dimension n. How many choices '
                + 'does each coordinate have, and so how many members are there? Can that number be '
                + '12?',
            },
            {
              label: 'Collect the roots of x⁸ − x',
              detail:
                'Over ℤ/2, take a splitting field of x⁸ − x and let S be the set of its roots there. '
                + 'If a⁸ = a and b⁸ = b then (ab)⁸ = ab, and 1/a is a root when a ≠ 0. Squaring is '
                + 'additive in characteristic 2, and an eighth power is three squarings, so '
                + '(a + b)⁸ = a⁸ + b⁸ = a + b. So S is itself a field.',
              socratic:
                'Let a and b satisfy a⁸ = a and b⁸ = b. Does ab satisfy the same equation? For '
                + 'a + b, what does squaring do to a sum in characteristic 2, and how many squarings '
                + 'make an eighth power?',
            },
            {
              label: 'Check that the eight roots are different',
              detail:
                'Let a be a root. In characteristic 2, (x − a)⁸ = x⁸ − a⁸ = x⁸ − a, so '
                + 'x⁸ − x = (x − a)⁸ − (x − a) = (x − a)((x − a)⁷ − 1). At a the second factor is −1, '
                + 'which is not 0, so a is a root only once. That holds for every root, so there are '
                + 'eight different ones and S has 8 members.',
              socratic:
                'A polynomial of degree 8 could have a repeated root. Write x⁸ − x in terms of x − a '
                + 'for a root a, and take out one factor x − a. What is the value at a of what is '
                + 'left?',
            },
            {
              label: 'Match it with a field you can compute in',
              detail:
                'Over ℤ/2, x⁸ − x = x(x + 1)(x³ + x + 1)(x³ + x² + 1). Let β be a root of the first '
                + 'cubic. It is irreducible, so ℤ/2(β) has 2³ = 8 members, and it lies in S, so it is '
                + 'all of S. The other cubic splits in the same field.',
              socratic:
                'x³ + x + 1 is one of the factors of x⁸ − x over ℤ/2. How many members does the '
                + 'field generated by one of its roots have, and how does that compare with S?',
            },
            {
              label: 'Look for a field with 4 members inside it',
              detail:
                'Suppose E has 4 members and lies in the field with 8. Then K is a vector space over '
                + 'E, so 8 would be a power of 4. It is not. In degrees, 3 would have to be a '
                + 'multiple of 2. So the only smaller field inside is ℤ/2, although 4 divides 8.',
              socratic:
                'If a field with 4 members sat inside the one with 8, the larger would be a vector '
                + 'space over it. What sizes can such a vector space have? Is it enough that 4 '
                + 'divides 8?',
            },
          ],
          answer:
            'No field has 12 members, since 12 is not a prime power. The roots of x⁸ − x over ℤ/2 form '
            + 'a field with 8, and it contains no field with 4, because 8 is not a power of 4.',
        },
      },
    ],
  },
]

/*
 * ONE ENTRY, AND THE PREDICTION THAT PRODUCED IT NAMED THE WRONG CONCEPT.
 *
 * This array was `[]` at the founding, because both of `rings`' `needs` point
 * OUTSIDE this subject — `groups` into `operations-and-axioms`,
 * `polynomial-arithmetic` into `rational-expressions` — and an authored ontology
 * may name only concepts it contains, `ontologyProblems` reporting an unknown
 * endpoint otherwise. Both of those are still `links` entries on
 * `ABSTRACT_ALGEBRA`, filed with the area that OWNED the departing node, and
 * neither moves here: this promotion does not touch them.
 *
 * THE FOUNDING SAID THIS ARRAY WOULD FILL "when a SECOND concept of this subject
 * is authored and the first is its prerequisite, which on the map means
 * `fields`". The condition was right and the concept was wrong. `fields` needs
 * `ideals-and-quotient-rings` and that is what came, so the second concept is
 * the node BELOW the one predicted, and the edge is `rings` → it. Worth
 * recording rather than quietly correcting: a prediction about which node is
 * next was made by reading the subject's `covers` ("the concept this subject
 * expects to take next" is `fields` there too), and the map's own `needs` chain
 * answers it better than the prose does. Read the chain.
 *
 * THE OTHER HALF OF THE ARRIVING NODE'S `needs` IS STILL STRANDED.
 * `modular-arithmetic` is a concept of `congruences-and-residues`, so that edge
 * cannot live here either and is the SEVENTH `links` entry on
 * `ABSTRACT_ALGEBRA`. So this promotion both fills this array for the first time
 * and adds to that list — one `needs` in, one out, which is what the readiness
 * recipe calls a strand cost of one rather than of two.
 *
 * ── THE SECOND ENTRY, AND THE FIRST PROMOTION HERE THAT STRANDED NOTHING ──
 *
 * `fields` arrived at the eighty-third with ONE `needs`, and it pointed at
 * `ideals-and-quotient-rings` — a concept of this subject. So the whole of that
 * node's edge burden lands in this array, no `links` entry is needed anywhere,
 * and `ABSTRACT_ALGEBRA`'s list is untouched at seven. That is a strand cost of
 * ZERO, the first in this subject and the thing that made this node the cheapest
 * filing on the map rather than merely a ready one.
 *
 * THE OTHER THREE EDGE-BEARING FIELDS WERE EMPTY ON THE DEPARTING NODE, checked
 * on the node before the deletion rather than inferred from the suites passing
 * afterwards: its fields were `id`, `match`, `name`, `is`, `needs` and `terms`,
 * so there was no `confusedWith` to re-declare and no `exercises` or
 * `encompasses` credit edge to lose. The previous promotion's note is worth
 * reading beside that, because it is the one that found something — a destroyed
 * `exercises` edge with nowhere expressible to go — and the check is the same
 * check either way.
 *
 * NOTHING WAS HANDED BACK EITHER. All seven `links` entries on
 * `ABSTRACT_ALGEBRA` were re-read against the arriving node: they name
 * `binary-operations` twice, `subgroups-and-cosets`, `group-actions`, `rings`
 * twice and `ideals-and-quotient-rings`. No far end is `fields`, so none of the
 * seven becomes an ordinary `needs` here. That case is real and no test catches
 * it — `composeAtlas` would emit the same edge twice and say nothing.
 *
 * ── THE THIRD ENTRY, AND THE SECOND CREDIT EDGE LOST ─────────────────────
 *
 * `polynomial-rings` arrived on 2026-12-26 with two `needs`. `fields` is a concept
 * of this subject, so that edge is below. `polynomial-division` is a concept of
 * `rational-expressions`, so that one is a `links` entry on `ABSTRACT_ALGEBRA`.
 *
 * The node also declared `exercises: ['polynomial-division']`, and that edge is
 * GONE. An `encompasses` edge can only be declared by an ontology holding both
 * ends, and `links` carries prerequisites only. So a learner who has just divided
 * polynomials here will still find polynomial division coming due.
 *
 * Filing the concept in `rational-expressions` would have kept the edge, and the
 * binomial theorem was filed there for exactly that reason. It was not done here
 * because that subject's `covers` bounds it at real coefficients, and most of this
 * concept is over ℤ/p; and because `fields` and the four-member field, which the
 * last point generalises, are in this one. The loss is asserted with its reason in
 * tests/atlas.mjs.
 *
 * ── THE FOURTH ENTRY ─────────────────────────────────────────────────────
 *
 * `field-extensions` arrived on 2026-12-28 with two `needs`. `polynomial-rings`
 * is a concept of this subject, so that edge is below. `basis-and-dimension` is a
 * concept of `vectors-and-independence`, so that one is a `links` entry on
 * `ABSTRACT_ALGEBRA`. The node declared no `confusedWith`, `exercises` or
 * `encompasses`, and no `links` entry of any area named it, so nothing else moved.
 *
 * The paragraph below was written while `polynomial-rings` was still on the map.
 *
 * WHAT IS STILL OUTSIDE THIS ARRAY is the one edge pointing the other way:
 * `polynomial-rings` declares `needs: ['fields', 'polynomial-division']` and is
 * still a node of `ABSTRACT_ALGEBRA`. An edge is owned by the node that DECLARES
 * it, so that one resolves in `composeAtlas` untouched and is not this
 * promotion's to file. Its consequence is elsewhere: `polynomial-rings` is now a
 * ROOT of that area and is READY, both of its `needs` being authored.
 */
const EDGES: ConceptEdge[] = [
  {
    id: 'rings->ideals-and-quotient-rings',
    from: 'rings',
    to: 'ideals-and-quotient-rings',
    kind: 'prerequisite',
    promotedBy: 'author:rings-and-fields',
    rationale:
      'THE WORD "IDEAL" IS A DEMAND ABOUT A RING\'S TWO OPERATIONS AND SAYS NOTHING WITHOUT '
      + 'THEM. An ideal is an additive subgroup absorbing multiplication by the whole ring, so '
      + 'the dependent concept\'s opening move — check the additive half, check closure under '
      + 'multiplication, then demand absorption — is the prerequisite\'s own definition walked '
      + 'through in order, and its first worked example re-uses that concept\'s three rings as '
      + 'its three candidates. Three further pieces are load-bearing rather than cited. THE '
      + 'ONE-SIDEDNESS IS THE PREREQUISITE\'S OWN OMISSION CASHED IN: multiplication was not '
      + 'asked to commute, so left and right absorption are separate demands, and the '
      + 'upper-triangular matrices — a subring absorbing from neither side — are only an example '
      + 'because that concept kept the 2×2 matrices in the definition. The factor of 2 in the '
      + 'check count is the same factor it paid on distributivity, for the same reason. THE '
      + 'FAULTS A QUOTIENT ACQUIRES ARE ITS UNITS AND ZERO DIVISORS: the dependent concept\'s '
      + 'third point turns on ℤ having no zero divisors while ℤ/12 has seven, which is that '
      + 'concept\'s own count, and on the non-units of ℤ/8 being an ideal while those of ℤ/12 '
      + 'are not — a claim that needs "unit" to already mean something. AND THE PAYOFF IS STATED '
      + 'IN ITS VOCABULARY: the quotient by a maximal ideal is a ring with no non-units left, '
      + 'which is only a result if the rarity of units was the prerequisite\'s subject, and it '
      + 'was. Taken the other way round, a learner meets a condition on products in a structure '
      + 'whose second operation has not been introduced, and "absorbs multiplication" is a '
      + 'phrase rather than a demand they could check.',
  },
  {
    id: 'ideals-and-quotient-rings->fields',
    from: 'ideals-and-quotient-rings',
    to: 'fields',
    kind: 'prerequisite',
    promotedBy: 'author:rings-and-fields',
    rationale:
      'THE PREREQUISITE ALREADY PROVED THE DEPENDENT\'S DEFINING CONDITION FOR ℤ/n AND STOPPED '
      + 'THERE IN TERMS. Its last subgoal establishes that ℤ/n is a field exactly when n is '
      + 'prime, by Bézout, and then says outright that WHICH fields these are and what else a '
      + 'field can be is `fields`\' question. So the dependent opens where the prerequisite '
      + 'closed, and the first thing it does is re-use that result as the one case of its own '
      + 'definition the learner has already seen. Three further pieces are load-bearing rather '
      + 'than cited. THE UNIT COUNT THE WHOLE THIRD POINT TURNS ON IS THE PREREQUISITE\'S: '
      + 'pᵏ − pᵏ⁻¹ for ℤ/pᵏ, counted there as everything outside the single maximal ideal (p), '
      + 'is what a field\'s pᵏ − 1 is placed beside — 3 against 2 at four members, 8 against 6 '
      + 'at nine — and the gap pᵏ⁻¹ − 1 vanishing at k = 1 is what explains why nothing below '
      + 'had to tell the two rings apart. Without that count there is no contrast to draw and '
      + 'the dependent\'s headline claim, that a field is not determined by its size, has no '
      + 'arithmetic behind it. THE PREREQUISITE\'S OWN TWO SEPARATE PROOFS BECOME ONE RESULT '
      + 'HERE: it showed "no zero divisors" by Euclid\'s lemma and "every nonzero class '
      + 'invertible" by Bézout and got the primes both times, and the dependent\'s first point '
      + 'explains why one argument would have done — on a FINITE commutative ring the two '
      + 'conditions coincide, x ↦ ax being injective when a is not a zero divisor and an '
      + 'injective self-map of a finite set being onto. That is a remark about the prerequisite '
      + 'and is unsayable without it. AND ℤ/4 IS THE PREREQUISITE\'S RING, not a new example: '
      + 'the dependent needs a non-field with four members to set beside the four-member field, '
      + 'and the units of ℤ/pᵏ at p = 2, k = 2 are exactly what the prerequisite\'s third task '
      + 'counts. AND THE PREREQUISITE\'S OWN BOUNDARY BOUNDS WHAT THE DEPENDENT MAY CITE. Its '
      + 'subject puts irreducibility in `polynomial-rings` and the vector-space reading of an '
      + 'extension in `field-extensions`, neither of which comes before it, so the '
      + 'dependent may not construct a general finite field. It therefore EXHIBITS the '
      + 'four-member one as a closed subset of the 2×2 matrices over ℤ/2 — a ring `rings` '
      + 'established — and takes the prime-power sizes as given rather than proving them. Taken '
      + 'the other way round, a learner meets "every nonzero member is a unit" with no reason '
      + 'to find that remarkable: the rarity of units is the layer below\'s subject, and the '
      + 'single modulus for which it fails to be rare is the layer below\'s theorem.',
  },
  {
    id: 'fields->polynomial-rings',
    from: 'fields',
    to: 'polynomial-rings',
    kind: 'prerequisite',
    promotedBy: 'author:rings-and-fields',
    rationale:
      'Every division step inverts a leading coefficient, and "every nonzero member has an '
      + 'inverse" is the definition of a field, so the dependent\'s first claim is unreadable '
      + 'without it. The absence of zero divisors is what makes degrees add, which gives the '
      + 'uniqueness of the quotient and remainder and the proof of Gauss\'s lemma. And the last '
      + 'point builds finite fields that are not any ℤ/p, which is only news to somebody who has '
      + 'already seen that a field is not determined by its size.',
  },
  {
    id: 'polynomial-rings->field-extensions',
    from: 'polynomial-rings',
    to: 'field-extensions',
    kind: 'prerequisite',
    promotedBy: 'author:rings-and-fields',
    rationale:
      'A minimal polynomial is an irreducible one, and every claim about it is a division with '
      + 'remainder read at the root. That F(α) has inverses is the gcd written as a combination, '
      + 'Eisenstein is how the degree of a root such as ∛2 is settled, and the field in which a '
      + 'polynomial first gets a root is the quotient the prerequisite ends on.',
  },
]

export const RINGS_AND_FIELDS: ConceptOntology = {
  subject,
  concepts: CONCEPTS,
  edges: EDGES,
}
