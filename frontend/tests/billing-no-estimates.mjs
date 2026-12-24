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
 * `base_cost:` in an object literal — a hand-rolled `api_usage` insert.
 *
 * ── THIS CHECK EXISTS BECAUSE THE ONE ABOVE WAS BLIND ─────────────────────
 *
 * `LITERAL_COST` matches calls to `logUsage`. It therefore cannot see a route
 * that skips `logUsage` and writes the table itself, and lib/apiCost.ts's own
 * header lists that as a live shape — "a hand-rolled insert through an admin
 * client (app/api/process-pdf, app/api/mathpix-status)". Both of those routes
 * were billing from typed numbers (`pagesTotal * 0.004` and
 * `(estimatedTokens / 1_000_000) * 0.02`, the second an estimate OF an
 * estimate, since the token count was itself guessed at four chars a token)
 * while this suite printed "0 known literal(s) ... Every other call site bills
 * from a measured source".
 *
 * That sentence was false for three months and the suite was green the whole
 * time, which is the failure mode worth more than the two fixes: a guard whose
 * subject is one function name, protecting a rule about a COLUMN. The column is
 * the thing money comes out of, so the column is what to match on.
 *
 * ── WHAT IT MATCHES, AND WHY NOT `base_cost:` ────────────────────────────
 *
 * The table, not the column. `base_cost` is a perfectly ordinary column name
 * and appears in three honest places: the row TYPE in lib/queries/types.ts and
 * lib/supabase-queries.ts, the admin pages that aggregate it for reporting, and
 * `browser_extractions` in app/api/site-extract — a different table that
 * records what an extraction cost beside the extraction itself. A key matcher
 * fails on all of them and the only way to pass is to stop describing the
 * schema, which is not an improvement.
 *
 * WRITING `api_usage` has exactly one legitimate home, and it is `logUsage` in
 * lib/apiQuota.ts. Any other file inserting into that table has bypassed the
 * whole module — so the insert is the violation, and whether the number it
 * carries happens to be a literal today is beside the point. This is stricter
 * than LITERAL_COST on purpose: it fails on `base_cost: someDerivedValue` too,
 * because a call site cannot establish, by being read, that its number came
 * from a provider.
 *
 * READS are untouched, and that distinction is the whole of the matcher's
 * shape. app/api/analytics, lib/queries/billing.ts and lib/supabase-queries.ts
 * all select from `api_usage` to report on it, which is what the table is for.
 * An earlier draft matched the table alone and failed on those three — a check
 * that forbids reading your own billing data would have been removed rather
 * than satisfied. The `?select` lookahead does the same job for the raw-REST
 * arm, where app/api/admin/stats reads the table by URL; a POST body carries no
 * query string, so excluding `?select` separates the two without having to
 * parse the request.
 *
 * Both write shapes are covered, because this codebase has used both: the
 * query-builder chain (`adminClient.from('api_usage').insert({…})`, including
 * the `(db.from('api_usage') as any).insert` form the schema guard's profile
 * header check also has to allow for) and a raw POST to `/rest/v1/api_usage`,
 * which is how app/api/fetch-url wrote it. Matching only the builder would have
 * left the raw path as the way round the rule.
 */
const RAW_USAGE_INSERT =
  /from\(\s*['"`]api_usage['"`]\s*\)[^\n]{0,24}\.insert\s*\(|rest\/v1\/api_usage(?!\?select)/g

/**
 * Comments out, before matching.
 *
 * Found by this check failing on its first run, against a file it should have
 * passed: app/api/connection/turn/route.ts had just been migrated, and the hit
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

    /*
     * Counted together, against one ALLOWED budget per file. Two separate
     * budgets would let a route trade one shape for the other without the
     * number moving, and the rule they enforce is a single rule: nothing
     * outside lib/apiCost.ts decides what reaches `base_cost`.
     */
    const literals = (src.match(LITERAL_COST) ?? []).length
    const inserts = (src.match(RAW_USAGE_INSERT) ?? []).length
    const hits = literals + inserts
    if (hits === 0) continue
    seen.set(rel, hits)

    const allowed = ALLOWED.get(rel) ?? 0
    if (hits > allowed) {
      violations++
      // Named separately because the two have different fixes, and a message
      // saying "literal passed to logUsage" about a route that never calls
      // logUsage sends the reader looking for something that is not there.
      const what = [
        literals ? `${literals} hardcoded cost literal(s) passed to logUsage` : null,
        inserts ? `${inserts} direct insert(s) into api_usage` : null,
      ].filter(Boolean).join(' and ')
      console.error(
        `FAIL ${rel}: ${what}, ${allowed} permitted.\n` +
        '     A number a human typed must not reach api_usage.base_cost — ' +
        'charged_cost is generated over it, so it lands on an invoice.\n' +
        '     Use logProviderCall (and send `usage: { include: true }`), or ' +
        'logUnitCall with an operator-set price. Only lib/apiQuota.ts may ' +
        'write api_usage. See lib/apiCost.ts.',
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
