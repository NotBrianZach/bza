/**
 * Congruences and residues — the nineteenth subject, and the first one founded
 * on a decline that named what the material IS rather than refusing it.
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
 * SOLVING ax ≡ b IS `linear-congruences`, the node directly above this one, and
 * the boundary is sharp rather than a matter of degree. The third point below
 * establishes WHICH multipliers can be cancelled — the four coprime to 12 — and
 * exhibits the reverse multiplication for each of them by squaring, because mod
 * 12 every one of 1, 5, 7 and 11 happens to be its own. FINDING a reverse when
 * it is not sitting there, and solving the equation with it, is Bézout's job and
 * `euclidean-algorithm` already ships the identity: its own last subgoal says
 * "The map puts the version of this that uses congruence notation at
 * `linear-congruences`, two steps up the number-theory area". Nothing below
 * solves an equation.
 *
 * EXPONENTS LIVING MODULO φ(n) IS `fermat-euler`, four nodes up. The second
 * point does reduce a power — 7² ≡ 1 (mod 12), so 7¹⁰⁰ = (7²)⁵⁰ ≡ 1 — and that
 * is a consequence of the PRODUCT rule being well defined and nothing else: one
 * square is computed and the exponent is split. No general statement about which
 * exponent makes a power 1 is made or hinted at, and the φ that answers it is
 * not named.
 *
 * SIMULTANEOUS CONGRUENCES TO COPRIME MODULI ARE `chinese-remainder`, and WHICH
 * CLASSES ARE SQUARES IS `quadratic-reciprocity`. Both are further up the same
 * area and neither is touched. Nothing below works two moduli at once: the
 * fourth point puts the tables for m = 3 and m = 12 side by side, which is a
 * comparison of two finished systems rather than a claim about a number in both.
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
 * NO `transform_to_form` AND NO `justify`, for ontology-relations.ts's reasons
 * unchanged. The forms this build ships are claims about an algebraic shape and
 * there is no demand of shape here — a residue is wanted because it names the
 * class, not because the answer must be written as a remainder. The `justify`
 * ask would be "prove that congruence respects multiplication", which is the
 * second point's second subgoal and is written out as a derivation a learner
 * reads rather than as a task nothing in this build can observe.
 *
 * ── THE ANCHOR THIS PROMOTION EMPTIED ─────────────────────────────────────
 *
 * `modular-arithmetic` was one of Hasspab's three anchors, so authoring it
 * vacated a slot and armature.ts carries the refill and the argument. The short
 * version, because it is a judgement rather than a mechanism: Krull's rule is
 * "the node that was next", with the precondition this file's own promotion
 * triggers — the dependent that inherits the place is `linear-congruences`, and
 * this run made it READY, so handing it the slot would hand it to the node most
 * likely to empty the slot again. The refill is one step further up the same
 * chain.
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
    + 'primes, which is further up. What is NOT here is a boundary rather than a backlog. '
    + 'Solving ax ≡ b is `linear-congruences` directly above, and finding a reverse multiplier '
    + 'that is not simply the class itself needs the Bézout identity `euclidean-algorithm` '
    + 'already proves; nothing here solves an equation. Which exponent sends a power to 1 in '
    + 'general is `fermat-euler`, four nodes up — the 7¹⁰⁰ above is one square and a split '
    + 'exponent, not a theorem. Two moduli at once is `chinese-remainder`, and which classes are '
    + 'squares is `quadratic-reciprocity`. And the digit-sum test for 9 is NOT here although '
    + '10 ≡ 1 (mod 9) is its reason: `divisibility`, two layers down, already proves it from the '
    + 'places and proves it for every number, so it is cited rather than given a second proof. '
    + 'No task below asks for a class or for a yes: the engine grades an expression, so every '
    + 'question asks for a residue or a count, and the worked examples are where every class is '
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
                + '`linear-congruences`, the node directly above this concept. This point stops '
                + 'at which multipliers have one.',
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
]

/*
 * EMPTY, AND THIS IS THE FIRST SUBJECT FOUNDED WHOSE EMPTINESS IS FORCED TWICE
 * OVER RATHER THAN ONCE.
 *
 * There is one concept, so there is no internal pair to join — and BOTH of that
 * concept's prerequisites are authored concepts of OTHER subjects:
 * `euclidean-algorithm` in `arithmetic-foundations` and `relations` in
 * `relations-and-orders`. Being authored elsewhere fails the containment test
 * exactly as being an unwritten map node does, so both stranded edges live in
 * `NUMBER_THEORY.links` in atlas-structures.ts, which is the area that owned the
 * departing node.
 *
 * That makes this the same shape as ontology-counting.ts — two `needs` into two
 * subjects, neither of which would take the concept, so there is no chain to
 * walk and the "one edge per step" count has nothing to be a count of. The one
 * difference worth recording is that BOTH far ends have material here, where
 * that file's second edge pointed at a concept in a subject with its own
 * material too. So both of these entries GATE immediately rather than waiting
 * for somebody to author the far end, which is unusual for a `links` entry and
 * is asserted in tests/atlas.mjs from the composed graph.
 *
 * WHAT WOULD GIVE THIS SUBJECT A REAL EDGE is the one node this promotion makes
 * ready. `linear-congruences` needs this concept and nothing else, so authored
 * HERE it would make `modular-arithmetic → linear-congruences` an ordinary entry
 * in this array — the first edge this file could hold — and would strand
 * nothing at all. That is the cheapest shape available anywhere on the map after
 * this promotion, and it is recorded as a measurement rather than as a
 * recommendation: the next run should recompute the field, because a sentence of
 * exactly this form in ontology-counting.ts had to be corrected by the
 * promotion that followed it.
 *
 * Declared as an empty array rather than left off, because `ConceptOntology`
 * requires it and because an explicit empty list is the difference between
 * "there are none" and "somebody forgot".
 */
const EDGES: ConceptEdge[] = []

export const CONGRUENCES_AND_RESIDUES: ConceptOntology = {
  subject,
  concepts: CONCEPTS,
  edges: EDGES,
}
