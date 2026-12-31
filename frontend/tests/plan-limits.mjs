/**
 * What pages say a plan includes is what the database enforces, and nothing
 * still offers to charge for going over.
 */
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
const ROOT = new URL('../..', import.meta.url).pathname
const read = p => readFileSync(join(ROOT, p), 'utf8')

const sql = read('supabase/setup/99b_pro_spending_limit.sql')
const spend = sql.slice(sql.indexOf('AS spend_this_month'))
const at = re => Number(spend.match(re)?.[1])
const enforced = {
  anonymous: at(/'free'\) THEN ([\d.]+)/),
  free: at(/WHEN user_tier = 'free' THEN ([\d.]+)/),
  pro: Number(sql.match(/'billing\.included_cents', '(\d+)'/)?.[1]) / 100,
}
const said = Object.fromEntries([...read('frontend/lib/plans.ts').matchAll(/(anonymous|free|pro): (\d+)/g)].map(m => [m[1], Number(m[2])]))
assert.deepEqual(said, enforced)

const files = dir => readdirSync(join(ROOT, dir), { withFileTypes: true, recursive: true })
  .filter(f => f.isFile() && /\.(tsx?|mjs)$/.test(f.name)).map(f => join(f.parentPath, f.name))
const offers = [...files('frontend/app'), ...files('frontend/components'), ...files('frontend/lib'), ...files('supabase/functions')]
  .filter(f => /pay-as-you-go|reportOverage|meter_events|over included budget/i.test(readFileSync(f, 'utf8')))
assert.deepEqual(offers, [])
console.log('plan-limits: pages and database agree', JSON.stringify(said))
