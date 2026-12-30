import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { logUnitCall } from '@/lib/apiCost'
import { getUserFromToken } from '@/lib/apiQuota'
import { ownUpload } from '@/lib/ownUpload'
import { serverData } from '@/lib/supabaseSchema'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const mathpixPdfId = searchParams.get('pdfId')
    const storagePath = searchParams.get('storagePath')

    /*
     * FROM THE TOKEN, NOT FROM `?userId=`.
     *
     * This route used to read the user out of a query parameter and bill them,
     * with no auth of any kind. Two things followed, and neither needed a
     * clever attack:
     *
     *   * `?userId=<anybody>` charged that person for OCR somebody else asked
     *     for. The cost lands on `api_usage.base_cost`, which `charged_cost` is
     *     generated over, so it reached their invoice.
     *   * OMITTING the parameter billed nobody, while still returning the
     *     markdown. Unlimited free Mathpix OCR for an unauthenticated caller,
     *     at the platform's expense, by leaving a field out.
     *
     * The id is now derived from the bearer token and the parameter is ignored.
     * Callers send the session — see lib/pdfToMarkdown.ts and
     * components/upload/UrlTab.tsx.
     */
    const userId = await getUserFromToken(req.headers.get('authorization'))
    if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

    if (!mathpixPdfId) {
      return NextResponse.json({ error: 'pdfId required' }, { status: 400 })
    }

    const MATHPIX_APP_ID = process.env.MATHPIX_APP_ID
    const MATHPIX_APP_KEY = process.env.MATHPIX_APP_KEY
    if (!MATHPIX_APP_ID || !MATHPIX_APP_KEY) {
      return NextResponse.json({ error: 'Mathpix not configured' }, { status: 503 })
    }

    // Check conversion status
    const statusRes = await fetch(`https://api.mathpix.com/v3/pdf/${mathpixPdfId}`, {
      headers: { app_id: MATHPIX_APP_ID, app_key: MATHPIX_APP_KEY },
    })
    const statusData = await statusRes.json() as {
      status?: string
      num_pages?: number
      num_pages_completed?: number
      error?: string
    }

    if (statusData.error) {
      throw new Error(`Mathpix error: ${statusData.error}`)
    }

    const status = statusData.status ?? 'loading'
    const pagesTotal = statusData.num_pages ?? 0
    const pagesDone = statusData.num_pages_completed ?? 0
    const progressPct = pagesTotal > 0 ? Math.round((pagesDone / pagesTotal) * 100) : 0

    if (status !== 'completed') {
      return NextResponse.json({ status, progressPct, pagesTotal, pagesDone })
    }

    // Fetch the .mmd markdown output
    const mmdRes = await fetch(`https://api.mathpix.com/v3/pdf/${mathpixPdfId}.mmd`, {
      headers: { app_id: MATHPIX_APP_ID, app_key: MATHPIX_APP_KEY },
    })
    if (!mmdRes.ok) {
      throw new Error(`Failed to fetch Mathpix result (${mmdRes.status})`)
    }
    const markdown = await mmdRes.text()
    if (markdown.length < 100) {
      throw new Error('Mathpix returned no content for this PDF')
    }

    // Clean up the uploaded PDF now that we have the markdown (fire and forget)
    if (ownUpload(storagePath, userId)) {
      const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { ...serverData })
      adminClient.storage.from('documents').remove([storagePath]).catch(() => {})
    }

    /*
     * BILLED HERE because this is the first moment the quantity is known.
     *
     * Mathpix charges per page and the submit routes do not know how many pages
     * a PDF has — `num_pages` comes back with the conversion status. So the
     * charge belongs to completion, not to submission.
     *
     * This read `pagesTotal * 0.004` through a hand-rolled `api_usage` insert,
     * with the markup written out beside it. The rate was a number typed into
     * this file three months ago about somebody else's price list, and because
     * the insert bypassed lib/apiCost.ts, tests/billing-no-estimates.mjs never
     * saw it — the suite matched calls to `logUsage`, and this route does not
     * make one. It now does, through the per-unit path: the PAGE COUNT is a fact
     * this code knows exactly, and the price is the operator's to set in
     * MATHPIX_PAGE_USD. Unset books `unmetered` at zero with the page count
     * kept, so a real invoice figure can be applied over these rows later.
     */
    // ONCE PER pdfId, not once per poll.
    //
    // This route is polled every 5s by lib/pdfToMarkdown.ts, and Mathpix
    // keeps a completed job queryable indefinitely — so without a key,
    // every repeat GET after completion booked another full page charge.
    // The client returns on the first 'completed' it sees, which is why
    // this was invisible rather than absent; a reload mid-conversion
    // restarts the loop against the same pdfId, and a slow .mmd fetch can
    // leave two polls in flight past the same transition.
    //
    // The pdfId is Mathpix's own handle for the conversion, so it is
    // exactly the identity of the thing being billed — one job, one
    // charge, however many times we ask whether it is done.
    await logUnitCall(userId, 'mathpixPage', pagesTotal, {
      model: 'mathpix-pdf', endpoint: 'document', provider: 'mathpix',
    }, `mathpix:${mathpixPdfId}`)

    return NextResponse.json({ status: 'completed', markdown, pagesTotal })
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'Unknown error' }, { status: 500 })
  }
}
