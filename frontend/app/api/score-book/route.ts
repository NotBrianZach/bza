import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'
import type { ScoreBar } from '@/types'
import { logProviderCall } from '@/lib/apiCost'
import { checkQuota } from '@/lib/apiQuota'
import { schemaHeaders, serverData } from '@/lib/supabaseSchema'

const MAX_BARS = 5

/**
 * The models a caller may ask for, as OpenRouter ids.
 *
 * ── WHY OPENROUTER ────────────────────────────────────────────────────────
 *
 * This called `api.openai.com` and recorded nothing. OpenAI returns token
 * counts but no cost, and lib/apiCost.ts permits no price literals, so there
 * was no honest way to bill it where it was. OpenRouter returns a real `cost`
 * and serves the same two models, so the provider change *is* the billing fix.
 *
 * The client sends the bare OpenAI name, which it has always done and which is
 * stored in reader preferences, so the names are mapped here rather than at the
 * call site. An unknown name falls to the cheaper model exactly as before.
 */
const MODEL_IDS: Record<string, string> = {
  'gpt-4o-mini': 'openai/gpt-4o-mini',
  'gpt-4o': 'openai/gpt-4o',
}
const DEFAULT_MODEL = 'openai/gpt-4o-mini'

export async function POST(req: NextRequest) {
  try {
    const { bookId, content, bars, model = 'gpt-4o-mini' } = await req.json()

    if (!bookId || !content || !Array.isArray(bars)) {
      return NextResponse.json({ error: 'bookId, content, and bars required' }, { status: 400 })
    }

    /*
     * Session from cookies, like app/api/transform and app/api/translate-page.
     * This route had no authentication, so there was nobody to bill; its caller
     * (lib/queries/scores.ts) sends no Authorization header, and the browser
     * sends cookies by itself, so nothing on the client changes.
     *
     * Not a hard 401, for the same reason as transform: scoring runs on books a
     * signed-out reader can have locally, and a 401 would remove a working
     * feature rather than close a hole.
     */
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
      console.warn('[score-book] no session — serving unbilled, cost falls to the platform')
    }

    const orKey = process.env.OPENROUTER_API_KEY
    if (!orKey) return NextResponse.json({ error: 'Scoring is not configured' }, { status: 503 })

    const safeModel = MODEL_IDS[model] ?? DEFAULT_MODEL
    const enabledBars = (bars as ScoreBar[])
      .filter(b => b.enabled && b.label?.trim() && b.prompt?.trim())
      .slice(0, MAX_BARS)

    if (!enabledBars.length) return NextResponse.json({ scores: {} })

    const excerpt = String(content).slice(0, 3000)
    const scores: Record<string, number> = {}

    // Score bars in parallel — each is a tiny max_tokens=5 call
    await Promise.all(enabledBars.map(async bar => {
      try {
        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${orKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: safeModel,
            messages: [
              {
                role: 'system',
                content: 'You are a content analysis assistant. Respond with ONLY a single integer from 0 to 100. No explanation, no punctuation, just the number.',
              },
              {
                role: 'user',
                content: `${bar.prompt.trim()}\n\nText:\n${excerpt}`,
              },
            ],
            max_tokens: 5,
            temperature: 0,
            // Per-bar, because each bar is its own paid completion. See
            // lib/apiCost.ts — without this the call books as unmetered.
            usage: { include: true },
          }),
        })
        if (!res.ok) return
        const data = await res.json()
        /*
         * Billed PER BAR, not per request. Up to MAX_BARS completions run in
         * parallel here, so one record per request would under-count a
         * five-bar scoring run fivefold — the same error shape as billing a
         * librarian task once rather than once per step.
         */
        await logProviderCall(user?.id ?? null, data, { model: safeModel, endpoint: 'score-book' })
        const raw = (data.choices?.[0]?.message?.content ?? '').trim()
        const num = parseInt(raw, 10)
        if (!isNaN(num) && num >= 0 && num <= 100) scores[bar.label] = num
      } catch { /* skip this bar */ }
    }))

    // Persist to DB using service role key
    if (Object.keys(scores).length) {
      await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/books?id=eq.${encodeURIComponent(bookId)}`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
            ...schemaHeaders,
            'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY!,
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal',
          },
          body: JSON.stringify({ scores }),
        }
      )
    }

    return NextResponse.json({ scores })
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'Failed to score' }, { status: 500 })
  }
}
