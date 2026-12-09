import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'
import { logProviderCall } from '@/lib/apiCost'
import { checkQuota } from '@/lib/apiQuota'
import { serverData } from '@/lib/supabaseSchema'

/**
 * `openai/gpt-4o` through OpenRouter rather than `gpt-4o` direct.
 *
 * Same model; the difference is that OpenRouter returns what the call cost.
 * lib/apiCost.ts permits no price literals, so on the direct endpoint — which
 * reports tokens and no cost — there was no honest way to bill this at all.
 * One constant so the request and the billing record cannot name two models.
 */
const MODEL = 'openai/gpt-4o'

const SYSTEM_PROMPT = `You are a Typst markup expert. Convert plain English descriptions into valid Typst snippets.

Key Typst syntax:
- Display math: $ expression $ (spaces inside the dollar signs)
- Inline math: $expression$ (no spaces)
- Headings: = H1, == H2, === H3
- Bold: *text*, Italic: _text_
- Bullet list: - item
- Numbered list: + item
- Fraction: $a/b$
- Summation: $ sum_(i=0)^n i $
- Integral: $ integral_a^b f(x) dif x $
- Matrix: $ mat(1, 0; 0, 1) $
- Limit: $ lim_(x -> 0) sin(x)/x = 1 $
- Implies: $ A => B $

Return ONLY valid Typst code — no markdown fences, no explanation. Make it self-contained and ready to render.`

export async function POST(req: NextRequest) {
  const { prompt, pageContext, customSystemPrompt } = await req.json() as { prompt: string; pageContext?: string; customSystemPrompt?: string }

  if (!prompt?.trim()) {
    return NextResponse.json({ error: 'prompt required' }, { status: 400 })
  }

  const userMessage = pageContext?.trim()
    ? `Page context:\n${pageContext.slice(0, 1500)}\n\nCreate: ${prompt}`
    : prompt

  // Session from cookies, as in transform and score-book. This route had no
  // authentication, so there was nobody to bill. Not a hard 401 — the Typst
  // scratchpad is reachable without an account and a 401 would remove it.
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
  if (user) {
    const blocked = await checkQuota(user.id)
    if (blocked) return NextResponse.json({ error: blocked }, { status: 429 })
  } else {
    console.warn('[typst-ai] no session — serving unbilled, cost falls to the platform')
  }

  const orKey = process.env.OPENROUTER_API_KEY
  if (!orKey) return NextResponse.json({ error: 'Typst generation is not configured' }, { status: 503 })

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${orKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: customSystemPrompt ? `${SYSTEM_PROMPT}\n\nAdditional style: ${customSystemPrompt}` : SYSTEM_PROMPT },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 1500,
      // What makes the call billable. See lib/apiCost.ts.
      usage: { include: true },
    }),
  })

  if (!res.ok) {
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 })
  }

  const data = await res.json()
  // Before the content is read out, so an empty completion is still charged for
  // the tokens it spent.
  await logProviderCall(user?.id ?? null, data, { model: MODEL, endpoint: 'typst-ai' })
  let typst = data.choices?.[0]?.message?.content?.trim() ?? ''

  // Strip markdown fences the model might have added
  typst = typst.replace(/^```[\w]*\n?/, '').replace(/\n?```$/, '').trim()

  return NextResponse.json({ typst })
}
