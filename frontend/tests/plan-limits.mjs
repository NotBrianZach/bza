/**
 * What pages say a plan includes is what the database enforces, and nothing
 * still offers to charge for going over.
 */
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
const ROOT = new URL('../..', import.meta.url).pathname
const read = p => readFileSync(join(ROOT, p), 'utf8')

const sql = read('supabase/setup/99c_hard_limits.sql')
const num = re => Number(sql.match(re)?.[1])
const cents = Number(read('supabase/setup/99d_private_settings_and_pro.sql').match(/'billing\.included_cents', '(\d+)'/)?.[1])
const { AI_A_MONTH, BOOKS, FILES_MB } = Function(read('frontend/lib/plans.ts').replace(/export const/g, 'const').replace(/as const/g, '') + ';return { AI_A_MONTH, BOOKS, FILES_MB }')()
assert.deepEqual(AI_A_MONTH, { anonymous: num(/ai := case t when 'free' then \d+ else (\d+)/), free: num(/ai := case t when 'free' then (\d+)/), pro: cents / 100 })
const books = sql.match(/case t when 'pro' then (\d+) when 'free' then (\d+) else (\d+) end,/)
assert.deepEqual(BOOKS, { pro: +books[1], free: +books[2], anonymous: +books[3] })
const bytes = sql.match(/coalesce\(bought, 0\), (\d+)\) when 'free' then (\d+) else (\d+) end/)
assert.deepEqual(FILES_MB, { pro: bytes[1] / 2 ** 20, free: bytes[2] / 2 ** 20, anonymous: bytes[3] / 2 ** 20 })
// The pricing page writes the document numbers out.
const [, free, pro] = read('frontend/lib/apiQuota.ts').match(/anonymous: \d+, free: (\d+), pro: (\d+)/)
const page = read('frontend/components/billing/PricingTable.tsx')
assert.ok(page.includes(`${free} PDFs`) && page.includes(`${pro} PDFs`))
const said = AI_A_MONTH

const files = dir => readdirSync(join(ROOT, dir), { withFileTypes: true, recursive: true })
  .filter(f => f.isFile() && /\.(tsx?|mjs)$/.test(f.name)).map(f => join(f.parentPath, f.name))
const offers = [...files('frontend/app'), ...files('frontend/components'), ...files('frontend/lib'), ...files('supabase/functions')]
  .filter(f => /pay-as-you-go|reportOverage|meter_events|over included budget/i.test(readFileSync(f, 'utf8')))
assert.deepEqual(offers, [])
const endless = [...files('frontend/app'), ...files('frontend/components'), ...files('frontend/lib')]
  .filter(f => /unlimited (books|cloud|storage)|no monthly number|removes the cap/i.test(readFileSync(f, 'utf8')))
assert.deepEqual(endless, [])
console.log('plan-limits: pages and database agree', JSON.stringify(said))
