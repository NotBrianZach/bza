// sync-subscription: re-derives tier and storage from live Stripe subscription data.
// Safe to call any time — idempotent. Used for auto-heal on billing page load and manual re-sync.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'
import { dbSchema } from '../_shared/db.ts'
import { applyPlan, findCustomer, planFor, stripeClient } from '../_shared/billing.ts'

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
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const customerId = await findCustomer(db, stripe, user)
    if (!customerId) {
      return new Response(JSON.stringify({ tier: 'free', synced: false, reason: 'no_customer' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    const plan = await planFor(stripe, customerId)
    const { tier, changed } = await applyPlan(db, user.id, plan)

    return new Response(JSON.stringify({ tier, storage_limit_bytes: plan.storage, synced: changed }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('sync-subscription error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
