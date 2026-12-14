# Can a connection help someone predict an answer?

A week after a reader studies a derivative, can they identify the same local rate in an unfamiliar graph? BZA can test this question by recording what the reader saw, what they predicted, and which alternatives would also have fit. A convincing paragraph written after the answer is visible cannot settle it.

## What ran

From frontend, run `npm run test:lab` with Node 24. All inputs are authored fixtures. The application imports none of these modules. The scripts make zero provider calls and write zero observations. No learners, model comparisons or live catalogue records were involved.

### Blind recovery

In lab/recovery.ts each synthetic work has two features, motion and intensity. Each occurs in music, artwork, text and math. There are eight combinations per medium. Each trial draws three distinct distractors from the target medium, inserts the target and shuffles. The same choices go to the evaluator with and without the cue. The judge sees only descriptions, media and the permitted cue. An independent real judge should run statelessly. Review descriptions for identifying text before substituting catalogue data.

The fixture judge knows the synthetic vocabulary. Each matched feature named by the cue adds three to the logit. Ties go to shuffled order. Twenty seeds × eight pairs × two directions gives 320 decisions per cue in each arm. These are repeated draws from eight pairs per row. They are correlated.

| Cue | No cue top 1 | Cued top 1 | Top 2 | Both directions | Mean bits over uniform |
|---|---:|---:|---:|---:|---:|
| Motion and intensity | 21.2% | 100% | 100% | 100% | 1.877 |
| Intensity alone | 23.4% | 44.4% | 83.8% | 18.1% | 0.809 |
| Similar mood | 22.5% | 22.5% | 51.0% | 5.0% | 0 |
| Motion alone | 24.7% | 77.2% | 100% | 58.8% | 1.451 |

The judge has no mood detector. Its failure on mood verifies the control. It tells us nothing about a human's ability to hear mood. Motion is four-valued and intensity binary, so cardinality alone makes the motion cue more useful. Media and cues are confounded in this first fixture. Rotate them before comparing media.

The runner also reports mean reciprocal rank, chance-adjusted accuracy (accuracy − 1/k)/(1 − 1/k) and ten-bin expected calibration error. The log score is log₂(k p(target)), clipped below at p = 10⁻¹². It measures predictive improvement against uniform choices. A conditional mutual information estimate would need representative sampling and calibrated conditional distributions. The score depends strongly on the distractors. Add a second nearly identical valid target and a creative association can score poorly. Let players mark multiple defensible answers and collect appeal reasons separately.

### Compression

lab/compression.ts has 10 familiar concepts plus the invented zindle, each with nine responses. The literal evaluator recovers both claims from 0/11 bare names. A decoder intentionally given a lookup table for familiar names recovers both from 10/11. Both leave every name-only answer inconclusive once explicit evidence is required. Each supports 33/99 responses including memorized wording. These are toy claim fragments, insufficient as textbook definitions.

Every record reports recovery above an empty input and above the name alone. A negative difference can mean the answer distracted the decoder. The literal check recognizes a small set of aliases, a designated contradiction per concept and one fabricated detail. It cannot resolve negation generally. Rival phrases are a minimal discrimination check. It would be unsafe to grade real prose with this matcher.

For a real evaluation, randomize invented concepts, compare against close neighbors with one changed property, and give separate raters only the student's statement for regeneration. Have another rater compare claims with quoted evidence. Measure inter-rater agreement and repeat each decoding across models. Hold out application questions and test next-week performance at matched starting ability. Treat a keyword that reconstructs beautifully but fails application as a failure of the metric. Keep explanations and justifications distinct.

### Transfer and representation

lab/transfer.ts models 12 representations and eight directed transformations. Each edge carries a preserved quantity, loss, provenance and prerequisite. Examples use equations, descriptions of diagrams and applications. A snapshot of an exercise records the parameter and prompt so an answer can be audited. The observation reuses assistance, answer and time fields. Its verdict stays experimental. Numeric input outside the accepted grammar is inconclusive.

Four families × five tasks × 99 parameter choices produced 1,980 scorer checks. Each accepted its own key, refused key + 1 and abstained on a question mark. This verifies plumbing. Independently reviewed keys and real responses remain necessary.

For f(t) = 3t², the derivative at 2 is 12. A tangent rising 24 over 2 has slope 12. The instantaneous velocity at 2 is also 12, while average velocity from 0 to 2 is 6. A simulated learner answering 12, 12, 6 on the first three exposes a possible transfer gap. A learner can also copy the number. In a study, vary n across questions, counterbalance order, withhold feedback and use a different n after a delay. Assess composition separately because a new prerequisite can explain an error. For a foil, a 90° rotation with doubling preserves a scale for lengths yet fails the eigenvector test.

Keep evidence at the level of task, representation pair and direction. A correct single-form calculation provides baseline evidence only. Compare a concept-only predictor to an edge-specific predictor on held-out answers before changing scheduling. Share a reference to an atlas ID only after human review. A candidate correspondence must never gate learning.

## Three competing models

1. **Directed graph.** Representations are vertices. An edge has a transformation, a property it preserves and success probability p. The graph predicts route success by multiplying edge probabilities. A direct 0.5 route loses to two 0.8 steps (0.64). Offer a diagram as an intermediate move and measure improvement on a fresh problem. A shared misconception can correlate both failures and invalidate multiplication. The function bestRoute computes the maximum product by relaxation. Hyperedges would be useful for genuinely joint prerequisites. Demanding invertible translations would discard the informative losses players already record.
2. **Rate and distortion.** Let X be a uniformly chosen local slope in {0,1,2,3}. A two-bit exact report has zero squared error. One bit encoding the lower even value gives errors 0,1,0,1 and mean 0.5. If the goal is deciding whether slope is at least 2, that same report is perfect. Give a player the same budget with a changed downstream question. This model predicts different preferred encodings. The rateDistortion function evaluates a supplied fixed-length quantizer. It does not optimize the Shannon rate-distortion function. A knowledgeable decoder or a poorly chosen loss can invert the ranking.
3. **Bayesian task success.** Give each edge a Beta(1,1) prior. With s successes and f failures the next success probability under an independent, stable Bernoulli model is (1+s)/(2+s+f). Two successes and one failure give 0.6 pooled, versus 1/3 on an application edge with one failure. Offer a fresh application probe where those predictions differ most. Practice changes ability and hints change the task. Stratify by assistance and time before interpreting the posterior. The toy posterior skips inconclusive responses.

Use structural analogy to author distractors that preserve vocabulary while changing relations. Use graph search to choose an intervention, the loss to specify what counts as useful, and held-out predictive accuracy to choose the learner model. None of these requires a universal scalar for understanding.

Background reading includes [Gentner on structure mapping](https://www.sciencedirect.com/science/article/pii/S0364021383800093), [MIT on rate and distortion](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/resources/mit6_441s16_chapter_23/) and [Bayesian Data Analysis, chapter 2](https://sites.stat.columbia.edu/gelman/book/BDA3.pdf).
