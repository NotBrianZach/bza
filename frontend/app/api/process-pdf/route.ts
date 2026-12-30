import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { logUnitCall } from '@/lib/apiCost'
import { checkPdfQuota, checkQuota } from '@/lib/apiQuota'
import { ownUpload } from '@/lib/ownUpload'
import { serverData } from '@/lib/supabaseSchema'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

export async function POST(req: NextRequest) {
  try {
    const { storagePath, authToken } = await req.json()
    if (!storagePath || !authToken) {
      return NextResponse.json({ error: 'storagePath and authToken required' }, { status: 400 })
    }

    // Verify user via their JWT
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { ...serverData,
      global: { headers: { Authorization: `Bearer ${authToken}` } },
    })
    const { data: { user }, error: authError } = await userClient.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (!ownUpload(storagePath, user.id)) return NextResponse.json({ error: 'That file is not yours' }, { status: 403 })

    /*
     * Gated. A Jina read of a whole PDF is a paid call, and this route had no
     * quota check at all — so a free-tier reader already over their monthly
     * limit could keep converting documents indefinitely, which is the one
     * thing the limit exists to stop.
     */
    const blocked = await checkQuota(user.id) ?? await checkPdfQuota(user.id)
    if (blocked) return NextResponse.json({ error: blocked }, { status: 429 })

    // Service-role client for storage ops and billing
    const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { ...serverData })

    // Create a signed URL (10 min expiry) so Jina can fetch the PDF
    const { data: signedData, error: signErr } = await adminClient.storage
      .from('documents')
      .createSignedUrl(storagePath, 600)
    if (signErr || !signedData?.signedUrl) {
      return NextResponse.json({ error: 'Could not create signed URL' }, { status: 500 })
    }

    // Call Jina Reader
    const jinaHeaders: Record<string, string> = {
      'Accept': 'text/plain',
      'X-Return-Format': 'markdown',
      'X-Md-Math-Style': 'latex',
      'X-No-Cache': 'true',
    }
    if (process.env.JINA_API_KEY) jinaHeaders['Authorization'] = `Bearer ${process.env.JINA_API_KEY}`

    const jinaRes = await fetch(`https://r.jina.ai/${signedData.signedUrl}`, { headers: jinaHeaders })
    if (!jinaRes.ok) {
      throw new Error(`Jina failed (${jinaRes.status}) — PDF may be too large or inaccessible`)
    }
    const markdown = (await jinaRes.text()).trim()
    if (markdown.length < 100) {
      throw new Error('Jina returned no content for this PDF — it may be scanned/image-only')
    }

    // Delete the uploaded PDF now that we have the markdown (fire and forget)
    adminClient.storage.from('documents').remove([storagePath]).catch(() => {})

    /*
     * ONE r.jina.ai read, recorded as one unit.
     *
     * This read `(Math.ceil(markdown.length / 4) / 1_000_000) * 0.02` — an
     * estimate OF an estimate. The token count was guessed from the character
     * count at four chars a token, and the rate was a number typed into this
     * file. `api_usage.charged_cost` is generated over `base_cost`, so both
     * guesses landed on real invoices, and the hand-rolled insert they sat in
     * went around lib/apiCost.ts entirely — which is why
     * tests/billing-no-estimates.mjs stayed green over them for three months
     * while printing "every other call site bills from a measured source".
     *
     * Jina bills per read, not per token, so there is no token figure to want:
     * the honest quantity is 1 and the price is the operator's to state in
     * JINA_READ_USD. Until it is set this books `unmetered` at zero with the
     * unit count kept, so an invoice figure can be applied to these rows
     * retroactively. That is the trade lib/apiCost.ts was written to make — a
     * visible gap one query finds, rather than an invisible wrong bill.
     */
    await logUnitCall(user.id, 'jinaRead', 1, {
      model: 'jina-reader', endpoint: 'document', provider: 'jina',
    })

    return NextResponse.json({ markdown })
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'Unknown error' }, { status: 500 })
  }
}
