// Stripe Webhook Edge Function
//
// ── THIS ONE MUST BE DEPLOYED WITH verify_jwt = false ─────────────────────
//
// Stripe does not send a Supabase token. With the check on, the gateway answered
// every event 401 before this code ran, so no event was ever processed: the
// invoices table was empty after eleven paid invoices. The signature below is
// the authentication. scripts/edge-functions.mjs holds the setting.
//
// ── A FAILURE ANSWERS 500 ─────────────────────────────────────────────────
//
// Stripe retries for three days on anything but a 2xx. Answering "received"
// after a failed write is how a payment goes uncredited for good.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'
import Stripe from 'https://esm.sh/stripe@14.0.0?target=deno'
import { dbSchema } from '../_shared/db.ts'
import { applyPlan, linkCustomer, planFor, readerForCustomer, stripeClient } from '../_shared/billing.ts'

const stripe = stripeClient()
const cryptoProvider = Stripe.createSubtleCryptoProvider()

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

serve(async (req) => {
  const signature = req.headers.get('Stripe-Signature')
  if (!signature) return new Response('No signature', { status: 400 })

  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
  if (!webhookSecret) return reply({ error: 'Webhook secret not configured' }, 500)

  let event: Stripe.Event
  try {
    event = await stripe.webhooks.constructEventAsync(
      await req.text(), signature, webhookSecret, undefined, cryptoProvider)
  } catch (error) {
    console.error('Webhook signature rejected:', error.message)
    return reply({ error: 'Invalid signature' }, 400)
  }

  try {
    const db = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { ...dbSchema, auth: { persistSession: false } }
    )
    console.log('Webhook event:', event.type)

    /** Re-derive the plan from Stripe, so events can arrive late or out of order. */
    const refresh = async (userId: string, customerId: string) => {
      const { tier, changed } = await applyPlan(db, userId, await planFor(stripe, customerId))
      console.log(`${event.type}: user ${userId} tier=${tier} changed=${changed}`)
    }

    switch (event.type) {
      case 'customer.created': {
        const customer = event.data.object as Stripe.Customer
        // Only a customer our checkout made. Matching on the address instead
        // would let a customer made elsewhere take over a reader's billing.
        const userId = customer.metadata?.supabase_user_id
        if (userId) await linkCustomer(db, userId, customer)
        break
      }

      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        if (session.mode !== 'subscription' || !session.subscription) break
        const customerId = session.customer as string
        let userId = session.client_reference_id
        if (userId) await linkCustomer(db, userId, { id: customerId, email: session.customer_details?.email })
        else userId = await readerForCustomer(db, stripe, customerId)
        if (userId) await refresh(userId, customerId)
        else console.warn('checkout.session.completed: nobody here is customer', customerId)
        break
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        // Not paid for yet. An update follows when it is.
        if (subscription.status === 'incomplete' || subscription.status === 'incomplete_expired') break
        const customerId = subscription.customer as string
        const userId = await readerForCustomer(db, stripe, customerId)
        if (userId) await refresh(userId, customerId)
        break
      }

      case 'invoice.paid':
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const userId = await readerForCustomer(db, stripe, invoice.customer as string)
        if (!userId) break
        const paid = event.type === 'invoice.paid'
        // The line's period, not the invoice's: a first invoice starts and ends
        // at the same instant, which the table's valid_period check refuses.
        const line = invoice.lines?.data?.[0]?.period
        const start = line?.start ?? invoice.period_start
        const end = Math.max(line?.end ?? invoice.period_end, start + 1)
        const { error } = await db.from('invoices').upsert({
          user_id: userId,
          stripe_invoice_id: invoice.id,
          period_start: new Date(start * 1000).toISOString(),
          period_end: new Date(end * 1000).toISOString(),
          total_charged_cost: ((paid ? invoice.amount_paid : invoice.amount_due) || 0) / 100,
          status: paid ? 'paid' : 'open',
          ...(paid ? { paid_at: new Date().toISOString() } : {}),
        }, { onConflict: 'stripe_invoice_id' })
        if (error) throw new Error(`Could not record the invoice: ${error.message}`)
        break
      }

      case 'payment_method.attached': {
        const paymentMethod = event.data.object as Stripe.PaymentMethod
        if (paymentMethod.customer) {
          const { error } = await db.from('billing_customers')
            .update({ payment_method_id: paymentMethod.id })
            .eq('stripe_customer_id', paymentMethod.customer)
          if (error) throw new Error(`Could not record the payment method: ${error.message}`)
        }
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return reply({ received: true })
  } catch (error) {
    console.error('Webhook error:', event.type, event.id, error)
    return reply({ error: 'Could not process this event' }, 500)
  }
})
