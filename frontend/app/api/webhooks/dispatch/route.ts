import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getUserFromToken } from '@/lib/apiQuota'
import { serverData } from '@/lib/supabaseSchema'

/**
 * Fire the signed-in user's own webhooks for an event.
 *
 * Called from the browser (lib/webhookDispatch.ts), so whose webhooks to fire
 * comes from the access token and never from the body. It used to be a `userId`
 * field with no check, and this route signs with the webhook's secret: anybody
 * who knew an id could send that person's endpoints a payload that verified.
 */
export async function POST(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  const body = await req.json().catch(() => null) as { event?: unknown; payload?: unknown } | null
  const event = body?.event
  const payload = body?.payload
  if (typeof event !== 'string' || !event) {
    return NextResponse.json({ error: 'event required' }, { status: 400 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { ...serverData },
  )

  // Get active webhooks for this user subscribed to this event
  const { data: webhooks } = await supabase
    .from('webhooks')
    .select('id, url, secret, events')
    .eq('user_id', userId)
    .eq('active', true)

  const matching = (webhooks ?? []).filter(w => w.events.includes(event) || w.events.includes('*'))
  if (matching.length === 0) {
    return NextResponse.json({ dispatched: 0 })
  }

  const envelope = {
    event,
    timestamp: new Date().toISOString(),
    data: payload,
  }

  const results = await Promise.allSettled(
    matching.map(async (webhook) => {
      const body = JSON.stringify(envelope)
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Webhook-Event': event,
      }

      // HMAC-SHA256 signature if secret is set
      if (webhook.secret) {
        const encoder = new TextEncoder()
        const key = await crypto.subtle.importKey(
          'raw',
          encoder.encode(webhook.secret),
          { name: 'HMAC', hash: 'SHA-256' },
          false,
          ['sign'],
        )
        const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(body))
        headers['X-Webhook-Signature'] = `sha256=${Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('')}`
      }

      let statusCode: number | null = null
      let responseBody: string | null = null
      let error: string | null = null

      try {
        const res = await fetch(webhook.url, {
          method: 'POST',
          headers,
          body,
          signal: AbortSignal.timeout(10000),
        })
        statusCode = res.status
        responseBody = await res.text().catch(() => null)
      } catch (err: any) {
        error = err.message ?? 'Delivery failed'
      }

      // Log delivery
      await supabase.from('webhook_deliveries').insert({
        webhook_id: webhook.id,
        event,
        payload: envelope,
        status_code: statusCode,
        response_body: responseBody?.slice(0, 1000) ?? null,
        error,
      })

      return { webhookId: webhook.id, statusCode, error }
    })
  )

  return NextResponse.json({ dispatched: matching.length, results: results.map(r => r.status === 'fulfilled' ? r.value : { error: 'failed' }) })
}
