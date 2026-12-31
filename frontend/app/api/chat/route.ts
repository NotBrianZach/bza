import { FOLLOW_LATEST } from '@/lib/latestModel'
import { NextRequest } from 'next/server'
import { logProviderCall } from '@/lib/apiCost'
import { getUserFromToken, refuseSpending, tooLong } from '@/lib/apiQuota'

/**
 * Streaming chat API route for book conversations, and for a thing in play.
 * Uses OpenRouter with SSE streaming. Context is passed by the client.
 *
 * POST body: { messages, bookTitle, pageContent, model?, personaPrompt?, about? }
 * Returns: SSE stream of content chunks, then a [DONE] sentinel.
 *
 * `about` is the connection game's branch — see `AboutInPlay` below. It is
 * handled here rather than in a route of its own because what a second route
 * would duplicate is the part that has already been got wrong once: the SSE
 * transform, the quota check, and `logUsage`, whose failure mode is a silently
 * empty `api_usage` table. One streaming chat, two framings.
 */

/**
 * A thing on the table in /play, and optionally the part of it being asked about.
 *
 * Named fields rather than reusing `bookTitle` and `pageContent`, which would
 * have worked and would have made every later reader of this route believe a
 * connection game had books and page numbers in it.
 */
interface AboutInPlay {
  /** The game being played, so the conversation knows the rules it is beside. */
  game?: string
  /** What is on the table: title, attribution, medium. */
  what?: string
  medium?: string
  /** The offering's own text, where it has one — a theorem, a passage. */
  text?: string
  /** The partner's reading of the exchange. */
  reading?: string
  /** The span the player highlighted. The subject of the conversation. */
  selection?: string
}
export async function POST(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  const refused = await refuseSpending(userId)
  if (refused) return Response.json({ error: refused.error }, { status: refused.status })

  const {
    messages,
    bookTitle,
    pageContent,
    pageNum,
    model: requestModel,
    personaPrompt,
    about,
  } = await req.json() as {
    messages: { role: string; content: string }[]
    bookTitle?: string
    pageContent?: string
    pageNum?: number
    model?: string
    personaPrompt?: string
    about?: AboutInPlay
  }
  const long = tooLong(messages, pageContent, personaPrompt, about)
  if (long) return Response.json({ error: long }, { status: 413 })

  const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'No API key configured' }), {
      status: 501,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const useOpenRouter = !!process.env.OPENROUTER_API_KEY
  const apiUrl = useOpenRouter
    ? 'https://openrouter.ai/api/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions'
  const modelId = requestModel || (useOpenRouter ? FOLLOW_LATEST : 'gpt-4o-mini')

  // Build system prompt
  let systemPrompt = `You are a knowledgeable reading companion. You help readers understand, discuss, and explore the book they're reading. Be concise but thorough. Use markdown for formatting.`

  if (personaPrompt) {
    systemPrompt = personaPrompt + '\n\n' + systemPrompt
  }

  if (about) {
    /*
     * Talking about something in play, which is a different job from the
     * reading companion above — and the instructions it needs are mostly
     * prohibitions.
     *
     * The game's whole value is that the chain is a record: each turn was
     * answered under rules, by an interpreter that ruled on relations and
     * refused illegal moves. This conversation writes nothing. So it must not
     * behave as though it could — a chat that proposed the next answer, or
     * narrated what the partner "would" say, would be inventing chain content
     * in a surface that cannot record it, and the player would reasonably
     * believe they had played a turn.
     *
     * The selection is named as the subject explicitly. Without that the model
     * reliably answers about the whole offering, which is the thing the player
     * just went to the trouble of narrowing.
     *
     * ── Two kinds of question, and one guard that used to conflate them ─────
     *
     * This block ended with a flat "if the text in front of you does not settle
     * it, say so and do not guess". Correct for claims about the game; wrong,
     * and uselessly so, for everything else — because the *interesting* thing a
     * player does here is learn a term and immediately want it placed.
     *
     * A real case: someone learned from an offering that a tongue is a muscular
     * hydrostat, highlighted it, and asked how that differs from a diaphragm.
     * Nothing in the exchange settles that. Under the old instruction the model
     * declines and explains what would be needed to answer — to a question any
     * encyclopaedia answers, about a term the game had just taught them. The
     * refusal was the whole reason they had highlighted it.
     *
     * So the prohibition is now scoped to the thing it was protecting: claims
     * about the chain, the offerings and the partner, which are records this
     * surface cannot see all of and must never invent. General knowledge about
     * a thing *named* in the selection is not a claim about the game, and
     * answering it is the point of the section rather than a risk to it.
     */
    systemPrompt =
      `${personaPrompt ? `${personaPrompt}\n\n` : ''}` +
      `You are talking with someone playing a connection game: a game of answering ` +
      `something in one medium with something in another — a song with a painting, a ` +
      `painting with a passage. They have highlighted part of what is in front of them ` +
      `and want to talk about it.\n\n` +
      `Talk about what they highlighted. Be specific and concrete, and short — two or ` +
      `three sentences unless they ask for more. Markdown is fine.\n\n` +
      `You are not taking a turn in their game. Do not offer a move, do not suggest what ` +
      `should be played next unless they ask, and never describe what the game "would" ` +
      `answer — nothing said here is recorded in their chain, so presenting it as play ` +
      `would be inventing a turn they did not take.\n\n` +
      `Two kinds of question arrive here and they get OPPOSITE treatment.\n\n` +
      `ABOUT THEIR GAME — what is in the chain, what an offering contains or says, what ` +
      `the partner meant, whose turn it is, how the game is going: answer only from what ` +
      `is given below. When it is not there, say so and say what would show it. Never ` +
      `fill that gap; you would be inventing their own record back at them.\n\n` +
      `ABOUT THE WORLD — what a thing named here IS, how it works, how it compares to ` +
      `something else, who made it, where it sits in a field: answer properly, from what ` +
      `you know, even though nothing below settles it. This is the good question. Someone ` +
      `who has just learned from an offering that a tongue is a muscular hydrostat and ` +
      `asks how that differs from a diaphragm is asking to be taught, not to have the ` +
      `passage read back. Declining because the offering does not define the term is the ` +
      `least useful thing you can do — it is the exact reason they highlighted it. Mark ` +
      `the shift in one short clause when it matters ("not from the text, but —"), then ` +
      `answer. Ordinary uncertainty about the world is yours to state as uncertainty; it ` +
      `is not a reason to refuse.`

    if (about.game) systemPrompt += `\n\nThe game is ${about.game}.`
    if (about.what) {
      systemPrompt += `\n\nOn the table: ${about.what}${about.medium ? ` (${about.medium})` : ''}.`
    }
    if (about.reading) {
      systemPrompt += `\n\nThe game's own reading of this exchange was: ${about.reading}`
    }
    if (about.text) {
      systemPrompt += `\n\n--- THE FULL TEXT ---\n${about.text}\n--- END ---`
    }
    if (about.selection) {
      systemPrompt +=
        `\n\n--- WHAT THEY HIGHLIGHTED, which is the subject ---\n${about.selection}\n--- END ---`
    }
  } else {
    if (bookTitle) {
      systemPrompt += `\n\nThe reader is currently reading "${bookTitle}".`
    }

    if (pageContent) {
      systemPrompt += `\n\n--- CURRENT PAGE CONTENT (page ${pageNum ?? '?'}) ---\n${pageContent}\n--- END PAGE CONTENT ---\n\nUse this page content to answer questions about what the reader is currently looking at. Reference specific passages when relevant.`
    }
  }

  // Build message array with system prompt
  const apiMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m: any) => ({
      role: m.role,
      content: m.content,
    })),
  ]

  // Call OpenRouter/OpenAI with streaming
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      ...(useOpenRouter ? {
        'HTTP-Referer': 'https://aireadalong.com',
        'X-Title': 'AI Read Along',
      } : {}),
    },
    body: JSON.stringify({
      model: modelId,
      messages: apiMessages,
      stream: true,
      max_tokens: 2048,
      /*
       * Asks for the cost, which on a STREAM arrives differently: not on the
       * response body — there isn't one — but as a final SSE chunk carrying a
       * `usage` block and an empty `choices` array, after the content is done.
       * The reader loop below watches for it. See lib/apiCost.ts for why a
       * measured figure is the only acceptable one.
       */
      ...(useOpenRouter ? { usage: { include: true } } : {}),
    }),
  })

  if (!response.ok) {
    const errText = await response.text().catch(() => '')
    return new Response(JSON.stringify({ error: errText || `API error (${response.status})` }), {
      status: response.status,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Transform the upstream SSE stream into our own SSE response
  const encoder = new TextEncoder()
  const decoder = new TextDecoder()

  const readable = new ReadableStream({
    async start(controller) {
      const reader = response.body!.getReader()
      let buffer = ''
      let totalContent = ''
      /**
       * The usage block from the stream's final chunk, if it sends one.
       *
       * Held rather than acted on immediately, because it arrives AFTER the
       * last content delta and the billing call is below the loop. Stays null
       * when the provider sends no such chunk, which books the call
       * `unmetered` — the honest outcome, and distinguishable in the data from
       * a call that was never recorded at all.
       */
      let streamUsage: unknown = null

      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            const data = line.slice(6).trim()
            if (data === '[DONE]') {
              controller.enqueue(encoder.encode(`data: [DONE]\n\n`))
              continue
            }

            try {
              const parsed = JSON.parse(data)
              // The usage chunk. It has no delta, so it must be picked up here
              // rather than inferred from the content — and it is read on every
              // chunk that carries one, keeping the last, because the field is
              // documented to arrive at the end and guessing which chunk is the
              // end is how this would break on a provider that moves it.
              if (parsed.usage) streamUsage = parsed.usage
              const delta = parsed.choices?.[0]?.delta?.content
              if (delta) {
                totalContent += delta
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ content: delta })}\n\n`)
                )
              }
            } catch {
              // skip malformed chunks
            }
          }
        }

        // Log usage.
        //
        // This call was `logUsage(userId, modelId, 0, totalContent.length)` — the
        // signature it was written against, (userId, model, inputTokens,
        // outputTokens), no longer exists. logUsage now takes
        // (userId, baseCost, meta), so modelId landed in baseCost and `0` landed
        // in meta, making `meta.model.includes('/')` a TypeError on undefined.
        // logUsage swallows its own exceptions and the call site adds
        // `.catch(() => {})`, so it failed in complete silence: api_usage has no
        // chat row after 2026-07-06, while other endpoints kept logging.
        //
        // That is a quota hole, not just missing telemetry — get_user_quota reads
        // api_usage and checkQuota gates free-tier users on spend_this_month, so
        // chat, the highest-volume endpoint, stopped counting against the limit.
        //
        // THE ESTIMATE IS GONE. It was 0.0002 — "the mean of the 1063 chat rows
        // logged while this worked (0.2007 total)" — which was the best figure
        // available at the time and still only a historical average applied to
        // a call whose actual cost nobody measured. It also hardened a circular
        // error: those 1063 rows were themselves written by whatever estimate
        // preceded them, so the mean was an average of guesses.
        //
        // The request now asks for the real figure and the reader loop above
        // captures it off the stream's final chunk. A stream that sends no
        // usage chunk books `unmetered` rather than falling back to an average.
        //
        // AWAITED, and that is the second half of the bug. Fixing the signature
        // alone changed nothing: this sits immediately before
        // `finally { controller.close() }`, so a fire-and-forget promise is
        // started and the response then completes. On Cloudflare Workers the
        // isolate may be torn down at that point and un-awaited work is simply
        // dropped — there is no ctx.waitUntil registration here to keep it
        // alive. Verified empirically: with the signature fixed but the call
        // still floating, a successful chat request produced no api_usage row.
        //
        // Awaiting delays only the stream's close, not the content — every
        // chunk including [DONE] has already been enqueued by this point, so
        // the client sees the full reply either way.
        //
        // app/api/connection/turn/route.ts gets away with not awaiting because
        // its call is followed by more awaits inside the handler, which keeps
        // the isolate alive long enough. That is luck rather than design.
        if (userId && totalContent) {
          try {
            // Labelled apart, so the two framings can be counted separately —
            // they have different cost shapes (a game selection is short, a
            // book page is not) and rolling them together would make either
            // one unreadable in the usage table.
            await logProviderCall(userId, { usage: streamUsage, model: modelId }, {
              model: modelId,
              endpoint: about ? 'connection-chat' : 'chat',
            })
          } catch {
            // Usage logging must never fail a reply the user already received.
          }
        }
      } catch (err) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: 'Stream interrupted' })}\n\n`)
        )
      } finally {
        controller.close()
      }
    },
  })

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
