// Which Stripe customer a reader is, and what their subscriptions entitle them to.
//
// Shared by stripe-webhook, stripe-checkout, stripe-portal, sync-subscription and
// buy-storage. Each used to read `profiles.stripe_customer_id`, a column that
// moved to `billing_customers`; the read failed, nobody looked at the error, and
// "no Stripe customer" was the answer for everybody.
//
// Every write here throws on failure. A webhook that swallows one tells Stripe
// "received", Stripe never retries, and somebody has paid for a plan they do
// not have.

import Stripe from 'https://esm.sh/stripe@14.0.0?target=deno'
import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'

const GB2 = 2 * 1024 * 1024 * 1024

export function stripeClient(): Stripe {
  return new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
    apiVersion: '2023-10-16',
    httpClient: Stripe.createFetchHttpClient(),
  })
}

export interface Reader {
  id: string
  email?: string | null
  email_confirmed_at?: string | null
}

/**
 * Is this Stripe customer this reader?
 *
 * Checked before every use, because `billing_customers` is a table readers can
 * write their own row of: without this, putting somebody else's customer id in
 * it would open their billing portal. An unconfirmed address proves nothing.
 */
export function ownsCustomer(customer: any, reader: Reader): boolean {
  if (!customer || customer.deleted) return false
  if (customer.metadata?.supabase_user_id === reader.id) return true
  return !!reader.email && !!reader.email_confirmed_at
    && customer.email?.toLowerCase() === reader.email.toLowerCase()
}

export async function linkCustomer(db: SupabaseClient, userId: string, customer: { id: string; email?: string | null }) {
  const { error } = await db.from('billing_customers').upsert({
    user_id: userId,
    stripe_customer_id: customer.id,
    billing_email: customer.email ?? null,
  }, { onConflict: 'user_id' })
  if (error) throw new Error(`Could not save the billing account: ${error.message}`)
}

async function fetchCustomer(stripe: Stripe, id: string): Promise<any | null> {
  try {
    return await stripe.customers.retrieve(id)
  } catch (err: any) {
    if (err?.code === 'resource_missing') return null
    throw err
  }
}

/** The tier and storage a customer's live subscriptions add up to. */
export async function planFor(stripe: Stripe, customerId: string): Promise<{ hasPro: boolean; storage: number }> {
  const pro = Deno.env.get('STRIPE_PRO_PRICE_ID') ?? ''
  const extra = Deno.env.get('STRIPE_STORAGE_PRICE_ID') ?? ''
  const subs = await stripe.subscriptions.list({ customer: customerId, limit: 100 })
  let hasPro = false
  let storage = 0
  for (const sub of subs.data) {
    if (sub.status !== 'active' && sub.status !== 'trialing') continue
    for (const item of sub.items.data) {
      if (pro && item.price.id === pro) { hasPro = true; storage += GB2 }
      if (extra && item.price.id === extra) storage += GB2 * (item.quantity ?? 1)
    }
  }
  return { hasPro, storage }
}

/**
 * The reader's Stripe customer id, or null if they have never had one.
 *
 * The stored id is only a hint: customers get deleted in Stripe. When it does
 * not hold up, look for one that is theirs, preferring one that is paying.
 */
export async function findCustomer(db: SupabaseClient, stripe: Stripe, reader: Reader): Promise<string | null> {
  const { data: row, error } = await db
    .from('billing_customers').select('stripe_customer_id').eq('user_id', reader.id).maybeSingle()
  if (error) throw new Error(`Could not read the billing account: ${error.message}`)

  if (row?.stripe_customer_id && ownsCustomer(await fetchCustomer(stripe, row.stripe_customer_id), reader)) {
    return row.stripe_customer_id
  }

  const found = new Map<string, any>()
  const tagged = await stripe.customers.search({ query: `metadata['supabase_user_id']:'${reader.id}'`, limit: 10 })
  for (const c of tagged.data) found.set(c.id, c)
  if (reader.email && reader.email_confirmed_at) {
    const same = await stripe.customers.list({ email: reader.email, limit: 10 })
    for (const c of same.data) found.set(c.id, c)
  }
  const mine = [...found.values()].filter(c => ownsCustomer(c, reader)).sort((a, b) => b.created - a.created)
  if (!mine.length) return null

  let best = mine[0]
  for (const c of mine) if ((await planFor(stripe, c.id)).hasPro) { best = c; break }
  await linkCustomer(db, reader.id, best)
  return best.id
}

/** Write what the reader is entitled to. Returns whether anything changed. */
export async function applyPlan(
  db: SupabaseClient, userId: string, plan: { hasPro: boolean; storage: number },
): Promise<{ tier: string; changed: boolean }> {
  const { data: profile, error } = await db
    .from('profiles').select('tier, storage_limit_bytes').eq('id', userId).maybeSingle()
  if (error) throw new Error(`Could not read the profile: ${error.message}`)
  if (!profile) throw new Error(`No profile for user ${userId}`)
  // Enterprise is granted by hand and no subscription describes it.
  if (profile.tier === 'enterprise') return { tier: 'enterprise', changed: false }

  const tier = plan.hasPro ? 'pro' : 'free'
  if (profile.tier === tier && Number(profile.storage_limit_bytes ?? 0) === plan.storage) return { tier, changed: false }
  const { error: writeError } = await db
    .from('profiles').update({ tier, storage_limit_bytes: plan.storage }).eq('id', userId)
  if (writeError) throw new Error(`Could not update the plan: ${writeError.message}`)
  return { tier, changed: true }
}

/**
 * Whose customer an event is about, or null when it is nobody here.
 *
 * Falls back to the id stamped on the customer at checkout, so an event that
 * beats the link into the database is still credited to the right reader.
 */
export async function readerForCustomer(db: SupabaseClient, stripe: Stripe, customerId: string): Promise<string | null> {
  const { data: row, error } = await db
    .from('billing_customers').select('user_id').eq('stripe_customer_id', customerId).maybeSingle()
  if (error) throw new Error(`Could not read the billing account: ${error.message}`)
  if (row) return row.user_id

  const customer = await fetchCustomer(stripe, customerId)
  const userId = customer && !customer.deleted ? customer.metadata?.supabase_user_id : null
  if (!userId) return null
  await linkCustomer(db, userId, customer)
  return userId
}
