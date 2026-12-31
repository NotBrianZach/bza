import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'
import { logProviderCall } from '@/lib/apiCost'
import { refuseSpending, tooLong } from '@/lib/apiQuota'
import { CHAT_MODEL } from '@/lib/models'
import { serverData } from '@/lib/supabaseSchema'

/**
 * Apply a free-text instruction to a document. Called from FeedBrowser.
 *
 * ── WHY THIS NOW GOES THROUGH OPENROUTER ──────────────────────────────────
 *
 * It called `api.openai.com` with `gpt-4o-mini` and recorded nothing. OpenAI
 * returns token counts but no cost, and lib/apiCost.ts permits no price
 * literals — a rate in source is a claim about somebody else's price list that
 * no test can check and that over- or under-charges real people as it goes
 * stale. So the fix for a model that will not say what it charged is to call it
 * through something that will: OpenRouter returns a real `cost` when asked, and
 * `openai/gpt-4o-mini` is the same model.
 *
 * ── AND WHY THE USER COMES FROM A COOKIE ──────────────────────────────────
 *
 * This route had no authentication of any kind, so there was nobody to bill
 * even in principle. Its caller sends no `Authorization` header, which is why
 * this reads the session from cookies the way app/api/translate-page does
 * rather than calling `getUserFromToken` — the browser sends cookies by itself,
 * so nothing on the client has to change.
 *
 * It does NOT hard-401 on a missing user, deliberately. The feed is usable
 * signed out, and turning an open endpoint into a 401 would remove a working
 * feature from everyone who is not signed in. A signed-out call is served and
 * recorded as a platform cost — which is a known hole, logged below rather than
 * hidden, and the reason it is not closed here is that closing it is a product
 * decision about whether the feed transform is a signed-in feature.
 */
export async function POST(req: NextRequest) {
  const { markdown, prompt } = await req.json() as { markdown: string; prompt: string }

  if (!markdown || !prompt?.trim()) {
    return NextResponse.json({ markdown })
  }

  const response = NextResponse.next()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      ...serverData,
      cookies: {
        getAll() { return req.cookies.getAll() },
        setAll(cs) { cs.forEach(({ name, value, options }) => response.cookies.set(name, value, options)) },
      },
    },
  )
  const { data: { user } } = await supabase.auth.getUser()

  const long = tooLong(markdown, prompt)
  if (long) return NextResponse.json({ error: long, markdown }, { status: 413 })
  const refused = await refuseSpending(user?.id)
  if (refused) return NextResponse.json({ error: refused.error, markdown }, { status: refused.status })

  const key = process.env.OPENROUTER_API_KEY
  if (!key) return NextResponse.json({ error: 'Transform is not configured', markdown }, { status: 503 })

  const systemPrompt = `You are a content editor. The user wants you to apply the following instruction to the document below. Keep all sections, headers, and the overall structure intact unless the instruction says otherwise. Return only the resulting markdown with no commentary.\n\nInstruction: ${prompt.trim()}`

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: markdown.slice(0, 60000) },
      ],
      max_tokens: 16000,
      // What makes the call billable at all. See lib/apiCost.ts.
      usage: { include: true },
    }),
  })

  if (!res.ok) {
    return NextResponse.json({ error: 'Transform failed', markdown }, { status: 500 })
  }

  const data = await res.json()
  // Before reading the content out, so a response that came back empty is still
  // charged for the tokens it spent.
  await logProviderCall(user?.id ?? null, data, { model: MODEL, endpoint: 'transform' })
  const filtered = data.choices?.[0]?.message?.content ?? markdown
  return NextResponse.json({ markdown: filtered })
}

/** One literal, so the billing record and the request cannot name different models. */
const MODEL = CHAT_MODEL
