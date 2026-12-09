import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'
import { logProviderCall } from '@/lib/apiCost'
import { checkQuota } from '@/lib/apiQuota'
import { serverData } from '@/lib/supabaseSchema'

/**
 * Named so the billing record and the request body cannot disagree about which
 * model ran. They were two separate literals, which is the shape that goes
 * wrong quietly the first time one of them is changed.
 */
const MODEL = 'anthropic/claude-haiku-4-5'

export async function POST(req: NextRequest) {
  let response = NextResponse.next()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      ...serverData,
      cookies: {
        getAll() { return req.cookies.getAll() },
        setAll(cs) { cs.forEach(({ name, value, options }) => response.cookies.set(name, value, options)) },
      },
    }
  )
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  // Gated as well as billed. This route took payment-shaped work without
  // consulting the quota at all, so a free-tier reader over budget could keep
  // transforming pages indefinitely.
  const blocked = await checkQuota(user.id)
  if (blocked) return NextResponse.json({ error: blocked }, { status: 429 })

  const { content, prevContent, prevTranslation, prompt } = await req.json()
  if (!content || !prompt) return NextResponse.json({ error: 'content and prompt required' }, { status: 400 })

  const contextBlock = (prevContent && prevTranslation)
    ? `\n\nFor continuity, here is how the immediately preceding passage was transformed:\n\nORIGINAL:\n${(prevContent as string).slice(0, 800)}\n\nTRANSFORMED:\n${(prevTranslation as string).slice(0, 800)}`
    : prevContent
    ? `\n\nFor context, the immediately preceding passage was:\n${(prevContent as string).slice(0, 800)}`
    : ''

  const systemPrompt = `You are a text transformation engine. The user provides a passage of text and a transformation instruction. Apply the transformation faithfully and output ONLY the transformed text — no preamble, no explanation, no meta-commentary.${contextBlock}`

  const aiRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2048,
      stream: false,
      // Makes OpenRouter return what the call cost. lib/apiCost.ts permits no
      // price literals, so without this the call books as `unmetered` and is
      // charged nothing.
      usage: { include: true },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Transformation instruction: ${prompt}\n\nText to transform:\n\n${content}` },
      ],
    }),
  })

  if (!aiRes.ok) {
    const err = await aiRes.json().catch(() => ({}))
    return NextResponse.json({ error: (err as any)?.error?.message ?? `OpenRouter ${aiRes.status}` }, { status: 500 })
  }

  const data = await aiRes.json()
  /*
   * Billed before the empty-response check below, because an empty completion
   * still burned the tokens it burned. callNarrator makes the same argument for
   * billing a failed attempt: a quota that counted only successes would be one
   * the expensive failure mode was invisible to.
   */
  await logProviderCall(user.id, data, { model: MODEL, endpoint: 'translate-page' })
  const text = data?.choices?.[0]?.message?.content ?? ''
  if (!text) return NextResponse.json({ error: 'Empty response from AI' }, { status: 500 })

  return new NextResponse(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
