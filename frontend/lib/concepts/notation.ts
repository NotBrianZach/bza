/**
 * How an authored expression is SHOWN, as distinct from what it means.
 *
 * ── THE REPORT THIS EXISTS BECAUSE OF ─────────────────────────────────────
 *
 * A player at the table was given `(a + b)*c` at `a = 2, b = 3, c = 4`,
 * answered 24, was ruled wrong, and said why: "i thought the plus was a
 * times". They had read the `*` as the operator and the `+` as incidental.
 *
 * Three things made that easy. The expression was set in 11px monospace. The
 * task's own prose above it used a middle dot — "Evaluate (2 + 3) · 4" — so
 * the card showed two notations for multiplication an inch apart. And the
 * authoritative line, the one that had to be read character by character, was
 * the smallest text on the card.
 *
 * The size is fixed where it is rendered. This file fixes the notation.
 *
 * ── WHY IT IS NOT FIXED IN THE ONTOLOGIES ─────────────────────────────────
 *
 * The obvious repair is to author `·` in the 731 `given` strings that use `*`.
 * It is the wrong repair, because `given` is not prose: `verify.ts` does
 * `tryParse(task.given, symbols)` and re-derives the reference answer from it
 * at the task's `at` rather than trusting a stored value. The string is the
 * executable definition of the problem, and the reference answer is computed
 * FROM it.
 *
 * So changing it means changing the verifier's input language, across twenty
 * ontology files, to improve a font. The notation a human reads and the
 * notation a parser reads are simply different problems, and this is the
 * former.
 *
 * ── AND WHY IT IS ONE FUNCTION RATHER THAN THREE CALL SITES ───────────────
 *
 * The first objection to normalising at the display layer was that the table
 * would start disagreeing with the Practice tab about what a task says, which
 * is worse than the inconsistency it set out to fix. That objection is right
 * about two implementations and wrong about one: every surface that shows an
 * expression to a person calls this, so they cannot drift.
 *
 * What must NOT call it is anything feeding a parser or a model —
 * `app/learn/page.tsx` builds a `problem` string for the tutor out of
 * `task.given`, and that stays machine-faithful. A tutor shown `·` could
 * coach a learner into typing a character the verifier does not accept. The
 * rule is narrow and worth stating: normalise what a person reads, never what
 * a machine reads.
 */

/**
 * An authored expression, as it should appear to a reader.
 *
 * Only `*`, and deliberately only `*`. It is the one operator in the authored
 * set — `* - + / ^` — that is both confusable with another at small sizes and
 * already written differently in the prose beside it. Idempotent, since it
 * rewrites `*` and nothing else, so a string that has been through this
 * function or was authored with `·` comes out unchanged.
 *
 * `^` is left alone. Turning `p^a` into `pᵃ` needs a parser rather than a
 * replacement — `2^(12/4)` has no superscript form, and a half-applied
 * convention reads worse than a consistent plain one. It is a real
 * improvement and it is a different piece of work.
 */
export function forDisplay(expression: string): string {
  return expression.replace(/\*/g, '·')
}
