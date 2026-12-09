#!/usr/bin/env node
/**
 * Nothing may bill a user a number a human typed.
 *
 * lib/apiCost.ts states the rule in prose — a figure that reaches an invoice
 * comes from the provider's per-call `cost`, from the vendor's fetched price
 * list, or from an operator-set unit price, and anything else records zero and
 * a flag. Prose does not hold. This is the rule as a check.
 *
 * WHY A GREP AND NOT A UNIT TEST. The defect is not "the arithmetic is wrong",
 * it is "somebody passed 0.002 at a call site", and that is a property of the
 * source text rather than of any behaviour you can exercise. A unit test over
 * `costFor` would pass perfectly while a new route hardcoded a guess beside it
 * — which is exactly the state the codebase was in before 2026-12-09, when
 * `costFor` did not exist and eleven call sites each had their own number.
 *
 * WHY IT IS WORTH HAVING. `api_usage.charged_cost` is a GENERATED column over
 * `base_cost`, so a literal at a call site is not an approximation in a metrics
 * table — it is money on somebody's invoice. The failure is also perfectly
 * silent: a stale guess produces a plausible bill, no error, and no drift
 * anybody notices. The only thing that catches it is refusing to let it in.
 *
 * ── THE ASSERTION CAN FAIL, AND ONE HALF OF IT MUST ───────────────────────
 *
 * There are known remaining sites, listed in ALLOWED below. That list is the
 * part of this file that does real work, and it is checked in BOTH directions:
 *
 *   - a literal at a site NOT on the list fails the suite
 *   - a site on the list that no longer has a literal ALSO fails the suite
 *
 * The second direction is the one that matters in six months. A bare allowlist
 * only ever grows stale in the direction of permitting more than it should: a
 * route gets fixed, nobody prunes the entry, and the exemption silently covers
 * whatever is written there next. Requiring every entry to still be a genuine
 * violation makes the list shrink as the work lands and makes it impossible to
 * leave a dead exemption behind. See tests/ for the sibling case —
 * `bza_one_sided_ratchet_assertions` is the shape being avoided.
 *
 * Run: node tests/billing-no-estimates.mjs      (from frontend/)
 */

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const FRONTEND = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const ROOTS = ['app', 'lib'].map(d => join(FRONTEND, d))

/**
 * Call sites that still pass a hardcoded cost, each with the value, so the
 * remaining work is legible from here rather than only from a commit message.
 *
 * Every one of these is a route that predates lib/apiCost.ts. Removing an entry
 * is the whole job: migrate the site to `logProviderCall` (and add
 * `usage: { include: true }` to its request), then delete its line here.
 *
 * `tts` is the one that cannot be done that way — OpenAI's speech endpoint
 * bills per character and returns audio, not a usage block — so it wants
 * `logUnitCall` against an operator-set price instead.
 */
const ALLOWED = new Map([
  // EMPTY, as of 2026-12-09. All ten original entries are gone.
  //
  // This emptied itself, which is the behaviour it was written for: the last
  // migration pass left every listed site clean, and the reverse check then
  // failed the suite eight times with "this site was fixed — delete its line".
  // The list could not be left stale even by someone who forgot to prune it.
  //
  // Adding an entry back is allowed and is not a defeat — a genuinely
  // unpriceable provider is better recorded here than hidden. But prefer
  // `logUnitCall` with an operator-set price, which keeps the unit count and
  // can be priced retroactively.
])

/** Files that define the accounting itself, so a number there is not a call site. */
const EXEMPT_FILES = new Set([
  'lib/apiCost.ts',
  'lib/apiQuota.ts',
  'lib/openrouterPricing.ts',
])

function walk(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) { out.push(...walk(p)); continue }
    if (/\.(ts|tsx)$/.test(name)) out.push(p)
  }
  return out
}

/**
 * `logUsage(<anything>, <numeric literal>` — the second positional argument is
 * `baseCost`.
 *
 * Deliberately narrow. It does not try to catch a cost computed into a variable
 * first, because `app/api/site-extract/route.ts` legitimately passes a
 * `costUsd` it derived, and a matcher that flagged every identifier would have
 * to exempt the honest cases — at which point it is checking nothing. A literal
 * is the shape somebody reaches for when guessing, and it is the shape every
 * one of the eleven original sites used.
 */
const LITERAL_COST = /logUsage\(\s*[^,]+,\s*\d/g

/**
 * Comments out, before matching.
 *
 * Found by this check failing on its first run, against a file it should have
 * passed: app/api/correlate/turn/route.ts had just been migrated, and the hit
 * was in the comment RECORDING the migration — "This read
 * `logUsage(userId, 0.005, …)` — a flat estimate." A source-text matcher
 * matches prose, and this codebase's comments quote code constantly, so
 * without this every explanation of a fixed violation would re-trigger it and
 * the incentive would be to stop writing the explanations.
 */
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1')
}

/**
 * `usage: { include: true },` as an unconditional property in a request body.
 *
 * Only a defect in a file that can also call OpenAI, which REJECTS the
 * parameter: `400 Unrecognized request argument supplied: usage`. Routes here
 * choose their endpoint at runtime from `useOpenRouter`, so an unconditional
 * flag in a shared body takes the fallback path down.
 *
 * This check exists because that shipped. /api/library-chat returned that 400
 * in production on 2026-12-09 while typecheck, lint and the cost-literal check
 * above were all green — it is an API contract, invisible to all three. The
 * correct form is `...(useOpenRouter ? { usage: { include: true } } : {}),`
 * which this pattern does not match, since it requires the bare property.
 */
const UNCONDITIONAL_USAGE = /^\s*usage:\s*\{\s*include:\s*true\s*\}\s*,/m

let violations = 0
let missing = 0
const seen = new Map()

for (const root of ROOTS) {
  for (const file of walk(root)) {
    const rel = relative(FRONTEND, file).split('\\').join('/')
    if (EXEMPT_FILES.has(rel)) continue
    const src = stripComments(readFileSync(file, 'utf8'))

    // The provider-flag check. Independent of the allowlist: there is no
    // legitimate reason to send this unconditionally from a file that can
    // reach OpenAI, so it has no exemptions.
    if (src.includes('api.openai.com') && UNCONDITIONAL_USAGE.test(src)) {
      violations++
      console.error(
        `FAIL ${rel}: sends \`usage: { include: true }\` unconditionally, and ` +
        'this file can call api.openai.com.\n' +
        '     OpenAI answers 400 "Unrecognized request argument supplied: ' +
        'usage" — the fallback path breaks.\n' +
        '     Use: ...(useOpenRouter ? { usage: { include: true } } : {}),',
      )
    }

    const hits = (src.match(LITERAL_COST) ?? []).length
    if (hits === 0) continue
    seen.set(rel, hits)

    const allowed = ALLOWED.get(rel) ?? 0
    if (hits > allowed) {
      violations++
      console.error(
        `FAIL ${rel}: ${hits} hardcoded cost literal(s) passed to logUsage, ` +
        `${allowed} permitted.\n` +
        '     A number a human typed must not reach api_usage.base_cost — ' +
        'charged_cost is generated over it.\n' +
        '     Use logProviderCall (and send `usage: { include: true }`), or ' +
        'logUnitCall with an operator-set price. See lib/apiCost.ts.',
      )
    }
  }
}

// The other direction: an exemption that is no longer needed must be removed,
// or it quietly licenses the next literal written in that file.
for (const [rel, count] of ALLOWED) {
  const actual = seen.get(rel) ?? 0
  if (actual < count) {
    missing++
    console.error(
      `FAIL ${rel}: ALLOWED expects ${count} literal(s), found ${actual}.\n` +
      '     This site was fixed — delete its line from ALLOWED so the ' +
      'exemption cannot cover future code.',
    )
  }
}

const total = [...seen.values()].reduce((a, b) => a + b, 0)
if (violations || missing) {
  console.error(`\n${violations} unpermitted file(s), ${missing} stale exemption(s).`)
  process.exit(1)
}

console.log(
  `billing-no-estimates: OK — ${total} known literal(s) across ${seen.size} file(s), ` +
  `all accounted for in ALLOWED. Every other call site bills from a measured source.`,
)
