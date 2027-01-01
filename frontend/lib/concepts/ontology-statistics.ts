/**
 * An eleventh subject ontology: what can be said about a list of numbers you
 * already have, and nothing about one you do not.
 *
 * ── WHY THIS CONCEPT, AND WHY IT IS NOT A ROUTE PROMOTION ─────────────────
 *
 * Every one of the ten shipped journeys has read zero unwritten steps on route
 * since the fourteenth promotion, so route demand ranked nothing here and the
 * selection was made the way ontology-functions.ts's header describes:
 * rulability first, then whether the stranded edges can go in one ontology,
 * then dependents as a tie-break. Eleven map nodes were ready — every `needs`
 * already teachable — when this was written, and the field narrowed like this:
 *
 *  - SIX OF THE ELEVEN WERE OUT OF BOUNDS ON THE FLOOR, not on the content.
 *    `algebra-foundations` is at six nodes against a stub floor of five with
 *    FOUR ready candidates, and `linear-algebra` at six with two. Spending one
 *    of those strands the rest, and the answer atlas-foundations.ts argues for
 *    is to merge the remnant into a neighbour — a decision about the
 *    learner-facing map, which is a person's and not an authoring pass's.
 *  - THREE MORE ARE UNDER REFUSALS THAT STILL BIND. `graphs-of-functions` is a
 *    judgement about a drawing, which ontology-functions.ts argues at length;
 *    `constructions` is a procedure with a straightedge; `non-euclidean-geometry`
 *    is a choice of axioms. None of the three has an answer that is a number.
 *  - OF THE TWO LEFT, `supremum-and-completeness` and this one, this one is the
 *    more rulable by a wide margin and the other is an armature anchor. A mean,
 *    a median, a variance and an interquartile range are each one exact
 *    rational number computed from a list, so the whole subject grades locally
 *    with no worker — the sixth in the build to manage that. A least upper
 *    bound is a claim about a set, and the sets worth asking about are the ones
 *    whose bound is not attained.
 *
 * `statistics` is sixteen nodes against the floor, so the floor decided nothing
 * here. And `descriptive-statistics` is the FIRST authored concept anywhere in
 * the uncertainty half of the atlas: `probability` and `statistics` are
 * thirty-two nodes between them with nothing written, which is why this subject
 * exists at all rather than the concept joining one that already does.
 *
 * ── WHY AN ELEVENTH SUBJECT RATHER THAN A CONCEPT OF AN EXISTING ONE ──────
 *
 * The test ontology-solids.ts applied, run against every subject that now
 * exists: does each one's `covers` draw a boundary this concept falls outside?
 *
 *  - `arithmetic-foundations` says "nothing symbolic", and it is the nearest
 *    miss by a distance — a mean of five numbers really is arithmetic, and
 *    `percent` is one of its concepts and a prerequisite of this one. What rules
 *    it out is that nothing in that subject is a function of a LIST. Every one
 *    of its fifteen concepts is a claim about a number, or about two: a
 *    remainder, a reduced fraction, a percentage of a base. A median is not a
 *    property of any of the numbers it is computed from and cannot be stated
 *    without the whole list in hand, which is the move this subject is about.
 *  - `functions-and-inverses` owns `sigma-notation`, the other prerequisite, and
 *    is the second-nearest miss. A sum over a list is exactly what Σ is for. But
 *    that subject is about a RULE taking an input to an output, and the three
 *    points below are about a list of numbers with no rule behind it — which is
 *    the distinction that makes a sample different from a sequence, and the
 *    reason the data here is written out in full rather than generated.
 *  - `expressions-and-equations` is about what a letter standing for a number
 *    means. The letters below stand for members of a list.
 *  - `plane-geometry`, `solid-measure` and `triangle-trigonometry` are about
 *    figures and their measures; nothing here is a length or an angle.
 *  - `rational-expressions` and `exponents-and-logarithms` start at polynomial
 *    arithmetic and at powers, and both are above this concept rather than
 *    beside it.
 *  - `vectors-and-independence` is the one worth refusing out loud, because a
 *    list of eight numbers and a vector in eight dimensions are the same object
 *    written down. They are not the same claim. A vector's coordinates are
 *    ORDERED and its subject is about when a set of them is redundant; a sample
 *    is a multiset, every summary below is unchanged by shuffling it, and the
 *    one place order appears — the median's position — is order the computation
 *    IMPOSES rather than order the data carried. A subject that held both would
 *    have to stop making either claim.
 *  - `matrices-and-determinants` is above this concept, not beside it.
 *
 * So the layer gets its own subject and joins the rest through the area's
 * `links`, which is the pattern ontology-arithmetic.ts established and the
 * ninth and tenth subjects repeated. One concept is not a reason to hesitate:
 * `expressions-and-equations` shipped with exactly one for weeks and
 * `solid-measure` still has one, and a subject is a boundary rather than a
 * volume.
 *
 * ROOM TO GROW IS REAL HERE, which is the one thing this subject has that
 * `solid-measure` had to admit it did not. `sampling-and-bias` sits directly
 * above this concept and is reachable the moment it ships — but it needs
 * `sample-spaces` as well, which is a `probability` node with nothing written,
 * so it is one promotion away and not zero. What is NOT a growth path is
 * anything inferential: an estimator, an interval and a test are all claims
 * about a population from a sample, they all rest on `probability`, and the
 * whole of that area is unwritten. So this subject grows when somebody writes
 * probability, and the honest statement is that its second concept is behind a
 * different area rather than behind effort.
 *
 * ── THE SUBJECT IS NAMED FOR THE SUMMARY, AND NOT `statistics` ────────────
 *
 * `data-summaries`, which is a refusal twice over and for the two reasons the
 * ninth and tenth subjects each found the hard way.
 *
 * Not `statistics`, which is the id of the AREA this concept was promoted out
 * of. `areaOf` answers with a subject id for an authored concept and an area id
 * for a map node, so a collision would put two different things behind one
 * string and `getOntology(id)` and `conceptById(M, id)` would answer about
 * different objects. The ninth subject recorded that hazard and added the
 * assertion.
 *
 * Not `descriptive-statistics` either, which is the id of the one concept this
 * subject contains — the same hazard by a worse route, because nothing looks
 * wrong: the concept would report itself as its own area. The tenth subject
 * found that one and added the assertion for it.
 *
 * And `summaries` rather than `statistics` because a summary is what is
 * written. The area is named for a subject that argues from data back to a
 * mechanism, and not one step of that argument is here — naming this ontology
 * for the whole of statistics would make its `covers` a promise about fifteen
 * nodes nobody has touched, which is the mistake the ninth subject refused when
 * it declined to call itself `trigonometry`.
 *
 * ── THE DIVISOR IS n, AND SAYING SO IS NOT A DETAIL ───────────────────────
 *
 * The variance below is the mean of the squared deviations — divided by n, the
 * count of the list. That is the variance OF THE LIST, and it is a different
 * number from the n − 1 version a calculator's `s` button returns: for the
 * eight-value sample used throughout, 32/8 = 4 against 32/7 ≈ 4.571.
 *
 * It is stated in the `covers`, in the second knowledge point, and in that
 * point's worked example, because a learner who checks the answer against a
 * spreadsheet and finds 4.571 has been handed a contradiction rather than an
 * error. And the reason for the choice IS this subject's boundary: n − 1
 * corrects a bias in estimating the variance of a population you have not seen,
 * which is an inferential claim and belongs with `point-estimation`, still a map
 * node. Nothing below estimates anything. The list is the whole of what is
 * being described, so dividing by how many there are is not an approximation to
 * anything — it is the definition of a mean, applied to the squares.
 *
 * ── THE QUARTILE CONVENTION IS STATED, FOR THE SAME REASON ────────────────
 *
 * The third point splits an eight-value list into two halves of four and takes
 * each half's median. That gives Q₁ = 4 and Q₃ = 6 on the sample below, so an
 * interquartile range of 2. Linear interpolation between order statistics —
 * what `QUARTILE.INC` does — gives Q₃ = 5.5 and an interquartile range of 1.5
 * on the same eight numbers.
 *
 * Both are named in the point, because a convention nobody states is how a
 * learner concludes their arithmetic is broken. What is worth noticing is that
 * the CLAIM the point makes survives the disagreement and the number does not:
 * under either convention, replacing the largest value leaves both quartiles
 * exactly where they were. So the robustness is a property of which order
 * statistics a quartile reads, and the particular value is a property of the
 * convention — which is the right shape for a claim to have, and the reason
 * the task asserts the four inputs rather than the eight.
 *
 * ── WHAT IS PROVED HERE, AND WHAT IS MERELY COMPUTED ──────────────────────
 *
 * One fact below is proved and the rest are definitions applied carefully, and
 * the difference is worth marking because a subject that is mostly definitions
 * can look like it has no content.
 *
 *   PROVED: the deviations from the mean sum to exactly zero, for every list,
 *   with no assumption about its shape. Σ(xᵢ − x̄) = Σxᵢ − n·x̄, and n·x̄ IS Σxᵢ
 *   by the definition of the mean, so the difference is zero. That is one line
 *   and it is the whole reason the squares appear: the obvious measure of spread
 *   — average how far each value is from the centre, keeping the sign — is
 *   identically zero and therefore measures nothing. The worked example checks
 *   it on the most lopsided list in the file, where the cancellation is 150
 *   against 150 rather than a symmetry.
 *
 *   NOT PROVED, AND NOT PRETENDED TO BE: that squaring is the right repair. The
 *   mean ABSOLUTE deviation is not zero either and is a perfectly good measure
 *   of spread. What squaring buys is that the variance of a sum of independent
 *   quantities adds, which is `variance-and-covariance`'s claim in `probability`
 *   and is unwritten — so the second point says the squares are a choice with a
 *   reason elsewhere, rather than implying the absolute values would not work.
 *
 * ── NO FIGURE, WHICH IS A DECISION THE NODE'S OWN TERMS ARGUE AGAINST ─────
 *
 * The map node arrived with `histogram` and `boxplot` in its search terms, and
 * both are absent from the material. `visualRef` is omitted on all three
 * points, for the reason types.ts gives: no figure exists, and a placeholder
 * would be worse than the absence.
 *
 * But the deeper reason is the one this build has reached five times from other
 * directions. A histogram's shape is read off a drawing, and "is this
 * right-skewed" is a judgement about a picture, which is exactly what
 * ontology-functions.ts refuses for `graphs-of-functions`. The third point
 * therefore teaches the figure-free part: the SIGN of one subtraction says which
 * side the tail is on, and that is a number rather than an impression. What the
 * pictures would add is where the mass is rather than where the tail is, and
 * that is genuinely not here.
 *
 * ── EVERY TASK IS `evaluate`, AND EVERY OBJECTIVE NAMES ONLY THAT ─────────
 *
 * Eight `evaluate` tasks, settled by exact rational arithmetic with no worker,
 * and no `transform_to_form` anywhere — which is a fact about the subject rather
 * than a gap. A `NamedForm` is a claim about the SHAPE of an expression, and
 * nothing here asks for a shape: every question in the file is "which number
 * does this list give", and the one number that could have been a surd (a
 * standard deviation whose variance is not a perfect square) was avoided by
 * choosing a sample where it is exactly 2, because the point being made is that
 * the root returns the UNITS and a surd would make that step about radicals.
 *
 * Every objective names `evaluate` and nothing else. `justify` is named by
 * twenty-eight of `plane-geometry`'s objectives and no `justify` task exists
 * anywhere in this build, so naming it would promise an observation that cannot
 * be made — the rule ontology-solids.ts decided and the ninth subject first
 * asserted. The best unrulable question in this file is "why would anybody
 * square the deviations rather than take their absolute values", and it is the
 * fourth subgoal of the second point, where the tutor asks it and nothing
 * pretends to rule it.
 *
 * ── THE PATTERN IS CARRIED VERBATIM, AND LEAVES A RECORDED SHORTFALL ──────
 *
 * `/\b(descriptive statistics|median|quartile|histogram)\b/i`, off the map node
 * unchanged, for the reason every promotion since the fourth has kept: widening
 * a pattern in the same edit that adds material makes the recognition figure in
 * tests/atlas.mjs and the written-concept count move together, and there is no
 * way afterwards to say which half did it.
 *
 * The shortfall that leaves is named rather than fixed, and tests/atlas.mjs
 * asked for it to be named HERE. Its over-broad group records that the article
 * "Arithmetic mean" is claimed by nobody in the build and observes that it
 * belongs to this concept. It still does, and this pattern still does not take
 * it — nor "Mean", nor "Standard deviation", nor "Variance", nor "Interquartile
 * range", all of which are real titles and all of which are this concept's.
 * Adding them is a precise widening rather than a relaxation (the failure mode
 * is `/\bmean\b/i`, which takes the mean value theorem and most sentences about
 * meaning), and it is a separate change from this one.
 */

import type { Concept, ConceptEdge, ConceptOntology, Subject } from './types'

const subject: Subject = {
  id: 'data-summaries',
  name: 'Summarising data',
  covers:
    'What can be computed from a list of numbers that is given IN FULL, and nothing that is a '
    + 'claim about numbers you do not have. Two centres, and the fact that they answer different '
    + 'questions rather than competing: the MEAN is the total shared out equally, so it is the '
    + 'number that could replace every value and leave the total alone, and the MEDIAN is the '
    + 'value at position (n + 1)/2 of the ordered list, so it is the number that leaves as many '
    + 'values below it as above. On a symmetric list they agree and the choice does not arise; on '
    + 'a list with a tail they come apart, and neither is wrong — "how much per person" wants the '
    + 'mean and "what did a typical one give" wants the median. An even-length list is where the '
    + 'median stops being one of the values at all, because (n + 1)/2 lands between two '
    + 'positions. Then spread, built on one proved fact: the deviations from the mean sum to '
    + 'EXACTLY zero for every list whatever its shape, since the mean is defined as the number '
    + 'that makes them, so averaging the signed distances from the centre measures nothing at all '
    + 'and the squares are what repair it. The VARIANCE is the mean of the squared deviations and '
    + 'the STANDARD DEVIATION is its square root, which is the step that puts the answer back in '
    + 'the units of the data; a value occurring three times contributes three times, which is the '
    + 'commonest way the arithmetic goes wrong. The divisor is n, the count of the list, NOT '
    + 'n − 1: this is the variance of the list itself, where n − 1 corrects a bias in estimating '
    + 'the variance of a population nobody has seen, and estimating is not here. Then shape, in '
    + 'the one form that needs no picture: the GAP between the mean and the median has a sign, '
    + 'and the sign says which side the long tail is on — positive means the tail runs to the '
    + 'high values and has pulled the mean up past the middle, negative means it runs to the low '
    + 'ones. A non-zero gap proves a tail; a zero gap does not prove symmetry. And the QUARTILES, '
    + 'which give a spread the tail cannot move: split the ordered list into two halves and take '
    + 'each half\'s median, and the interquartile range between them reads only the middle of the '
    + 'list, so replacing the largest value changes the range by exactly as much as that value '
    + 'moved and changes the interquartile range by nothing. Software disagrees about how to '
    + 'interpolate a quartile and the figure therefore depends on the convention, which is stated '
    + 'rather than hidden; the robustness does not depend on it. What is NOT here is every '
    + 'inferential claim, and that is the subject\'s boundary rather than a backlog: where the '
    + 'data came from is `sampling-and-bias`, what a statistic does over repeated samples is '
    + '`sampling-distributions`, and estimators, intervals and tests are all above those. All of '
    + 'them rest on `probability`, which is sixteen map nodes with nothing written, so none of '
    + 'them is one promotion away. The PICTURES are absent too and are named rather than quietly '
    + 'dropped: a histogram and a box plot are where the shape of a list is normally read, and '
    + 'reading a shape off a drawing is the judgement this build has declined to grade five '
    + 'times. What the pictures would add is where the mass of the list sits, where the sign of a '
    + 'subtraction only says where its tail does.',
  medium: 'theorem',
  facetName: 'Concept',
  facetDoes: 'Which concept the statement has to be about.',
}

const CONCEPTS: Concept[] = [
  {
    id: 'descriptive-statistics',
    name: 'Describing data',
    subjectId: subject.id,
    scope: {
      id: 'descriptive-statistics',
      label: 'Describing data',
      hint: 'mean median mode quartile standard deviation histogram boxplot skew',
      /*
       * Carried verbatim from the map node, as every promotion since the fourth
       * has carried its own, and for their reason: widening a pattern in the
       * same change that adds material moves the recognition figure in
       * tests/atlas.mjs and the written-concept count at once, and there is no
       * way afterwards to say which edit moved which.
       *
       * Its shape is worth reading, because the four alternatives are doing
       * four different jobs. "Descriptive statistics" is where an encyclopaedia
       * files the concept itself. "Median", "Quartile" and "Histogram" are
       * titles of three of the things taught below, and they are the three
       * whose names belong to nothing else in mathematics — which is precisely
       * why they, and not the other candidates, are the ones a bare word may
       * safely claim.
       *
       * What it does NOT take is named in this file's header and recorded
       * rather than repaired: "Mean", "Arithmetic mean", "Variance",
       * "Standard deviation" and "Interquartile range" are all real articles,
       * all of them this concept's, and none of them matches. tests/atlas.mjs
       * already records the first of those as claimed by nobody and says it
       * belongs here. So this pattern selects precisely and recalls badly, and
       * `fidelity` is still `checked`: what `checked` claims is that the
       * pattern really decides membership for what it matches, not that it
       * matches everything the concept covers.
       */
      match: /\b(descriptive statistics|median|quartile|histogram)\b/i,
    },
    fidelity: 'checked',
    objectives: [
      {
        id: 'produce-both-centres-and-say-which-question-each-answers',
        statement: 'Find the mean and the median, and choose the one that answers the question.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'measure-spread-about-the-mean-and-show-the-signed-distances-cannot',
        statement: 'Measure how spread out a list of numbers is.',
        taskKinds: ['evaluate'],
      },
      {
        id: 'read-the-tail-off-a-sign-and-produce-a-spread-it-cannot-move',
        statement: 'Tell when a few unusual values are pulling the mean, and use a measure of spread that they hardly affect.',
        taskKinds: ['evaluate'],
      },
    ],
    knowledgePoints: [
      {
        id: 'the-mean-keeps-the-total-and-the-median-keeps-the-position',
        conceptId: 'descriptive-statistics',
        position: 1,
        statement: 'The mean shares the total out equally. The median is the middle value once the list is in order.',
        workedExample: {
          problem: 'Five friends pay these phone bills each month: £12, £15, £10, £14, £99. (a) Find the mean and the median. (b) Which one says what a typical friend pays? (c) A sixth friend pays £18. What is the median now?',
          picture: {
            caption: 'Four bills are close together and one is far away. The median stays with the four. The mean is pulled towards the £99.',
            kind: 'line',
            from: 0,
            to: 100,
            step: 20,
            marks: [
              { at: 10 },
              { at: 12 },
              { at: 14, label: 'median 14' },
              { at: 15 },
              { at: 99, label: '£99' },
              { at: 30, label: 'mean 30', tone: 2 },
            ],
          },
          subgoals: [
            {
              label: 'Find the mean',
              detail: 'Add them and divide by how many: 150 / 5 = £30. 12 + 15 + 10 + 14 + 99 = 150. If everyone paid the same and the total stayed at £150, each would pay £30.',
              socratic: 'If all five paid the same and the total did not change, what would each pay?',
            },
            {
              label: 'Put the list in order',
              detail: '10, 12, 14, 15, 99. Do this first, every time. The middle of a list that is not in order tells you nothing.',
              socratic: 'Before you can find the middle value, what do you have to do to the list?',
            },
            {
              label: 'Find the median',
              detail: 'The third of the five is in the middle: £14. Two bills are smaller and two are larger. It does not matter how much larger.',
              socratic: 'Which place in a list of five has as many before it as after it?',
            },
            {
              label: 'Choose between them',
              detail: 'Four of the five pay £15 or less, so £14 is typical. The £99 pulls the mean up to £30. But if you want to know the total bill, use the mean: 5 × 30 = 150. Nobody pays anything like £30. Choose by the question: the median for a typical person, and the mean when the total matters.',
              socratic: 'Which friend pays about £30? Then what has happened to the mean?',
            },
            {
              label: 'Deal with an even number',
              detail: 'In order: 10, 12, 14, 15, 18, 99. Two values share the middle, so go halfway between them: (14 + 15) / 2 = £14.50. With six bills there is no single middle one. The third and the fourth are equally close to it, so take the number halfway between.',
              socratic: 'With six values there is no single middle one. What could you use?',
            },
          ],
          answer: '(a) Mean £30, median £14. (b) The median. (c) £14.50.',
        },
        watchOut: 'Put the list in order before you look for the median. The third number in the list as it was given is £10, which is the lowest bill.',
      },
      {
        id: 'the-signed-deviations-cancel-which-is-why-the-squares-are-there',
        conceptId: 'descriptive-statistics',
        position: 2,
        statement: 'The standard deviation says roughly how far values are from the mean. Square the distances, average them, then take the square root.',
        workedExample: {
          problem: 'You wait 7, 9, 10, 11 and 13 minutes for five buses. What are the variance and the standard deviation of these waits?',
          table: [
            ['Wait', '7', '9', '10', '11', '13'],
            ['Distance from 10', '−3', '−1', '0', '1', '3'],
            ['Squared', '9', '1', '0', '1', '9'],
          ],
          picture: {
            caption: 'The five waits. The distances below and above the mean of 10 cancel out, which is why you square them.',
            kind: 'line',
            from: 6,
            to: 14,
            step: 1,
            marks: [{ at: 7 }, { at: 9 }, { at: 10, label: 'mean', tone: 2 }, { at: 11 }, { at: 13 }],
            jumps: [{ from: 10, to: 7, label: '−3' }, { from: 10, to: 13, label: '3' }],
          },
          subgoals: [
            {
              label: 'Find the mean',
              detail: '50 / 5 = 10 minutes. 7 + 9 + 10 + 11 + 13 = 50. Spread is measured from the middle, so you need the mean first.',
              socratic: 'What is the average wait?',
            },
            {
              label: 'Find each distance from it',
              detail: '−3, −1, 0, 1, 3. Take 10 from each wait. Minus means a shorter wait than usual.',
              socratic: 'How far is each wait from 10 minutes? Is it above or below?',
            },
            {
              label: 'See why you cannot just average them',
              detail: 'They add up to 0. They always do, for any list, because the mean is the balance point. The short waits cancel the long ones exactly. An average of 0 would say that there is no spread, and there is.',
              socratic: 'What do those five distances add up to? Would that happen with another list?',
            },
            {
              label: 'Square them and average',
              detail: '9 + 1 + 0 + 1 + 9 = 20, and 20 / 5 = 4. This is the variance. Squares are never negative, so nothing cancels now. The long distances, 3 and −3, count the most.',
              socratic: 'How can you stop the distances below the mean cancelling the ones above it?',
            },
            {
              label: 'Take the square root',
              detail: 'The root of 4 is 2, so the standard deviation is 2 minutes. The variance is in squared minutes. The root brings you back to minutes: a typical wait is about 2 minutes away from 10.',
              socratic: 'The variance is in square minutes. How do you get back to minutes?',
            },
          ],
          answer: 'The variance is 4 and the standard deviation is 2 minutes.',
        },
        watchOut: 'Some books and calculators divide by one less than the number of values. That is for when your list is a sample and you want to estimate the spread of a larger group. Here the five waits are the whole list, so divide by 5.',
      },
      {
        id: 'the-sign-of-the-gap-names-the-tail-and-the-quartiles-ignore-it',
        conceptId: 'descriptive-statistics',
        position: 3,
        statement: 'If the mean is well above the median, a few large values are pulling it up. The interquartile range measures the spread of the middle half, so those values hardly affect it.',
        workedExample: {
          problem: 'Eight houses on a street sold for these prices, in thousands of pounds: 150, 160, 170, 180, 190, 200, 210, 900. (a) Compare the mean and the median. (b) Find the range and the interquartile range. (c) What changes if the last house sold for 9000?',
          picture: {
            caption: 'Seven prices are close together. The eighth pulls the mean to 270, above all seven of them.',
            kind: 'line',
            from: 100,
            to: 900,
            step: 200,
            marks: [
              { at: 150 },
              { at: 160 },
              { at: 170 },
              { at: 180 },
              { at: 190 },
              { at: 200 },
              { at: 210 },
              { at: 900 },
              { at: 185, label: 'median 185', tone: 2 },
              { at: 270, label: 'mean 270', tone: 2 },
            ],
          },
          subgoals: [
            {
              label: 'Find the mean and the median',
              detail: 'The mean is 2160 / 8 = 270. The median is halfway between 180 and 190: 185. There are 8 prices, so the median is halfway between the fourth and the fifth. They are already in order.',
              socratic: 'What is the average price? What is the middle one?',
            },
            {
              label: 'Read the gap',
              detail: 'The mean is 85 above the median, so the unusual values are on the high side. Seven of the eight houses cost less than the mean. If the mean were well below the median, a few very low values would be pulling it down. If the two are close, the list is fairly even.',
              socratic: 'The mean is higher than all but one of the prices. What is pulling it up?',
            },
            {
              label: 'Find the range',
              detail: '900 − 150 = 750. This uses only the two end values. It is quick to find, but it says nothing about the six houses in between. One strange price changes it completely.',
              socratic: 'How far is it from the cheapest to the dearest? Does that describe the street well?',
            },
            {
              label: 'Find the quartiles',
              detail: 'Split the list in half. The middle of the lower four is (160 + 170) / 2 = 165. The middle of the upper four is (200 + 210) / 2 = 205. The interquartile range is 205 − 165 = 40. The quartiles cut the list into four equal parts. Half of the houses are between them, and the two ends are left out.',
              socratic: 'Cut the list into a lower half and an upper half. What is the middle of each?',
            },
            {
              label: 'Change the last price',
              detail: 'The mean jumps to 1282.5 and the range to 8850. The median is still 185 and the interquartile range is still 40. The total went up by 8100, and each of the 8 shares of it goes up by 1012.5. The last house is still the last house, so the middle of the list does not move.',
              socratic: 'If the dearest house cost ten times as much, which of your four answers would change?',
            },
          ],
          answer: '(a) Mean 270, median 185: one very high price pulls the mean up. (b) Range 750, interquartile range 40. (c) The mean and the range change. The median and the interquartile range do not.',
        },
        watchOut: 'There is more than one way to find quartiles, so a calculator or spreadsheet may give a slightly different answer. Here you split the list in half and take the median of each half.',
      },
    ],
  },
]

/**
 * No edges, and that is a fact about the boundary rather than an omission.
 *
 * An authored ontology's edges may only name concepts it contains, or
 * `ontologyProblems` reports an unknown endpoint for every one. This subject
 * holds a single concept, so there is no internal pair to join — and both of
 * that concept's prerequisites are authored in OTHER subjects: `percent` in
 * `arithmetic-foundations` and `sigma-notation` in `functions-and-inverses`.
 * Being authored elsewhere fails the containment test exactly as being unwritten
 * does, so both stranded edges live in `STATISTICS.links` in
 * atlas-uncertainty.ts, which is the area that owned the departing node.
 *
 * This is the first promotion whose stranded edges reach TWO different authored
 * subjects. `solid-measure` had one prerequisite and `triangle-trigonometry` had
 * two in the same subject; either could in principle have been argued into the
 * receiving ontology by moving the far concept. Here no single ontology contains
 * both ends, so the `links` entries are forced rather than chosen, and an edge
 * added below naming either concept would look right and would make
 * `ontologyProblems` report an unknown endpoint.
 *
 * Declared as an empty array rather than left off, because `ConceptOntology`
 * requires it and because an explicit empty list is the difference between
 * "there are none" and "somebody forgot".
 */
const EDGES: ConceptEdge[] = []

export const DATA_SUMMARIES: ConceptOntology = {
  subject,
  concepts: CONCEPTS,
  edges: EDGES,
}
