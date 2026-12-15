# One reason to reopen a book

**Recommendation.** Start with people studying a difficult text they chose. Help them leave a page with one useful question, then return to that page after trying to answer it a day later. A reader who regularly does that has a plausible reason to keep a library here. A reader who watches the model make clever connections once may never come back.

## What the interface revealed

The empty mobile library showed zero texts, zero storage, a free-tier badge, a pricing allowance, two sign-in prompts, six feature chips, and separate upload actions. A reader who came for a PDF had to work out whether an account was required. The revised empty state leads with adding a text and describes selection. It hides empty counters, retains signed-in tools, and exposes Play, Learn math and Notebook without opening the mobile menu. The screenshots show development UI. The local build used fallback fonts. The ten-second comprehension and thirty-second first-action targets still need a human test.

The reader already had a useful interaction when selecting text. It was available to signed-in users only. Explore in notebook also works on local books. A suggested concept must be selected before it can seed a search. The game receives an atlas term, while the note holds the original passage. The game can contribute one exchange to the note. This is a deliberate limit for the first test. Returning to the reader uses a page number, so changed pagination can move the passage. A text anchor would be a better second step than another game picker.

Three friction points remain. The picker can produce no relevant catalogue hit. The practice tab may require account setup or prerequisite work. And a note saved in one browser profile is easy to lose when changing devices. Measure where people stop before building sync. Keep the low-level share controls, persona editing and world history accessible to experienced players, outside the first decision. Retire a control only after observing usage and retrieving an equivalent path.

## Strategic alternatives

These are hypotheses from the implementation and a local walkthrough. No customer interviews, payment tests or retention measurements were performed.

| Strategy | Differentiation | Reason to return | Principal cost | What a user might pay for | Comparable experience |
|---|---|---|---|---|---|
| Reading and review | Modest for storage, stronger for applying a passage | Ongoing text and unresolved questions | Import, OCR, narration and sync | Reliable documents, saved work and time | [Readwise Reader](https://docs.readwise.io/reader/docs/faqs/exporting) already connects highlights to exports |
| Guided mathematics | Strong where a personal text leads to a verified task | Repeated practice with useful feedback | Authoring, review and calibration | A credible path to a specific skill | [Math Academy](https://mathacademy.com/how-our-ai-works) already connects a knowledge graph to spaced review |
| Cross-media play | Highest novelty | Another person or a challenge worth replaying | Model calls, retries and catalogue reliability | A regular creative activity or collaborative session | [Semantris](https://ml.experiments.withgoogle.com/semantris) provides a simpler word-association loop |

The first strategy has the shortest path to an observable benefit. The largest risk is that switching activities breaks a reader's concentration. If users consistently finish the question faster by staying in the reader, make the notebook optional and move the question inline. For games the risk is an interpreter that rewards eloquence regardless of predictive content. For mathematics the risk is mistaking the size of a map for coverage by checked exercises.

## A small falsification test

Recruit 12 people with a real technical reading assignment. Randomize the order of two comparable passages per person. Offer existing highlighting and chat for one, and the linked notebook flow for the other. Keep reading time equal. Let each person choose whether to play. After 48 hours give a fresh application question for each passage and score blind with a fixed rubric. Log only consented event counts, time, provider cost and completion, never passage contents. Count unprompted returns through day seven separately.

Before running, set a decision rule. If fewer than four people voluntarily revisit a note, or if median application accuracy falls while median time rises, stop making the notebook the primary path. Interview those who abandoned it. If early evidence looks promising, use a larger randomized study before claiming an effect. A small sample supports product triage only. Cost per successful return should include failed provider calls. Test willingness to pay separately with a concrete storage or narration offer.

## Durable artifacts

The first artifact preserves a source page, selected excerpt, atlas identity, game and turn identifiers, catalogue attribution, interpretation, preserved and lost qualities, and the reader's own editable reflection. A text snapshot survives catalogue disappearance. No binary media or entire document is copied. Saved notes are local to a browser and owner. They are neither encrypted nor synced. Local drafts can supersede a saved copy in the current tab. Exporting Markdown deliberately includes the excerpt and private navigation links. Review the file before sharing it.

For Emacs, an Org importer could map each note to a heading with source, game and turn properties. For TempleDB, retain the original identities and model a snapshot and a later edit as separate revisions. Neither integration needs to participate in ordinary reading.
