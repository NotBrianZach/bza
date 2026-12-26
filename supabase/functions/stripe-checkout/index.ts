// stripe-checkout: creates a Stripe Checkout session for upgrading to Pro.
// Returns { url } — the frontend redirects the user there.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'
import { dbSchema } from '../_shared/db.ts'
import { applyPlan, findCustomer, linkCustomer, planFor, stripeClient } from '../_shared/billing.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const stripe = stripeClient()

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const db = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { ...dbSchema, auth: { persistSession: false } }
    )

    const token = req.headers.get('Authorization')?.replace('Bearer ', '') ?? ''
    const { data: { user }, error: authError } = await db.auth.getUser(token)
    if (authError || !user) throw new Error('Unauthorized')

    // A guest account lives in one browser's cookies. Somebody who paid from one
    // and later signed up had a subscription attached to an account they could
    // never get back into.
    if (!user.email) throw new Error('Please create an account or sign in before upgrading.')

    let customerId = await findCustomer(db, stripe, user)
    if (customerId) {
      // Already paying: put the plan right rather than sell a second one.
      const plan = await planFor(stripe, customerId)
      if (plan.hasPro) {
        await applyPlan(db, user.id, plan)
        throw new Error('You already have Pro. Reload this page to see it.')
      }
    } else {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      })
      await linkCustomer(db, user.id, customer)
      customerId = customer.id
    }

    const siteUrl = Deno.env.get('SITE_URL') || 'http://localhost:3000'
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      client_reference_id: user.id,
      mode: 'subscription',
      line_items: [{ price: Deno.env.get('STRIPE_PRO_PRICE_ID'), quantity: 1 }],
      success_url: `${siteUrl}/billing?upgraded=true`,
      cancel_url: `${siteUrl}/billing`,
      allow_promotion_codes: true,
    })

    return new Response(
      JSON.stringify({ url: session.url }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('stripe-checkout error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
