import { NextRequest, NextResponse } from 'next/server'
import { logProviderCall } from '@/lib/apiCost'
import { CHAT_MODEL } from '@/lib/models'
import { getUserFromToken, checkQuota } from '@/lib/apiQuota'
import { librarianContext, sectionsNeeded } from '@/lib/librarian/context'
import { describeSurfaces } from '@/lib/librarian/surfaces'
import { describePage, pageContext } from '@/lib/librarian/page'
import {
  acquisitionTools, claimsAButton, collectProposals, describeAcquisition, runSearch,
  MAX_PROPOSALS, MAX_SEARCHES_PER_TURN, PROPOSE_TOOL, SEARCH_TOOL,
  type ProposedAddition,
} from '@/lib/librarian/acquisition'

/**
 * The librarian.
 *
 * It began as a chat over the user's books and the concepts extracted from
 * them. Two more things now exist in this app that it could not see: the
 * suggested feed, and the practice state. A reading companion unable to answer
 * "why is this in my feed" or "what should I work on next" is missing the two
 * questions a person would most want to ask it — so both are now in its context,
 * assembled by lib/librarian/context.ts.
 *
 * That module is where the care is. The librarian may only state reasons the
 * scorer, the selector or the practice scheduler already computed; it is told so
 * explicitly, and the context carries the stored explanations rather than
 * regenerating them. The reason that matters: both of those subsystems are built
 * around a refusal to fabricate — a bridge below 0.15 is withheld, a short
 * bucket is reported rather than filled, an unrulable answer is "inconclusive"
 * and never "wrong" — and a chat layer improvising over the top would undo every
 * one of those decisions at the last step, in the layer the user actually reads.
 */

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface ConceptContext {
  term: string
  concept_type: string
  explanation?: string
  first_page: number
  bookTitle: string
}

interface BookContext {
  id: number
  title: string
  summary?: string
  content_type?: string
  /**
   * Where this book was imported from, when it was imported from anywhere.
   *
   * Not shown to the model and not part of the prompt — it exists so a proposed
   * addition can be checked against what is already on the shelf. Optional
   * because most books have no source url at all (an uploaded PDF has none) and
   * because the dock sends no book list whatsoever.
   */
  sourceUrl?: string
}

export async function POST(req: NextRequest) {
  const {
    messages, books, concepts, personaPrompt,
    model: requestModel, provider: requestProvider,
    includeFeed, includePractice, pathname, surface, reading, canAdd,
  }: {
    messages: ChatMessage[]
    books: BookContext[]
    concepts: ConceptContext[]
    personaPrompt?: string
    model?: string
    provider?: 'openai' | 'openrouter'
    /**
     * Whether to load the feed and practice context.
     *
     * Omitted means DECIDE FROM THE CONVERSATION — `sectionsNeeded` scans the
     * last few messages for feed or practice vocabulary. Loading both on every
     * message costs two rounds of database reads and a meaningful number of
     * tokens, which is not worth paying when somebody is asking about a book.
     *
     * Pass `true` to force a section on (a dedicated feed-side chat entry
     * point would), or `false` to force it off.
     */
    includeFeed?: boolean
    includePractice?: boolean
    /**
     * Where the reader is, as a pathname, from the dock that follows them.
     *
     * Resolved server-side by `lib/librarian/page.ts` rather than taken as a
     * ready-made description, so a client cannot hand the model a sentence
     * about what it can see. A path is a fact; a description is a claim, and
     * this is the one module whose job is to keep those apart.
     *
     * Omitted by the drawer on the home page, which has always been the
     * library and says so without being told.
     */
    pathname?: string
    /**
     * Which of this app's chat surfaces the message came from.
     *
     * `/books/41` means two different things and the blind notice has to differ:
     * the floating dock cannot reach the page text, while the reader's own chat
     * tab in library scope declined to send it. Telling the second one to "use
     * the chat inside the reader" sends it to itself. See `Surface` in
     * lib/librarian/page.ts.
     *
     * Defaults to the dock, which is what every caller before this was.
     */
    surface?: 'dock' | 'reader'
    /**
     * The book they have open, for a librarian reached from inside it.
     *
     * "How does this relate to the rest of what I've read" is the question
     * library scope exists to answer and it is unanswerable without knowing
     * which book "this" is — but a path cannot carry a title, so page.ts
     * deliberately refuses to name one.
     *
     * The title is resolved from `books` below and NEVER taken from the client
     * as prose, and no line is emitted when the id is absent from that list.
     * Both halves matter: an id the server cannot resolve is the exact shape of
     * thing a model fills in for itself.
     */
    reading?: { bookId: number; page?: number }
    /**
     * Whether THIS surface can execute an addition the librarian proposes.
     *
     * Declared by the caller, never defaulted on. The add is performed by the
     * client — see the reasoning in lib/librarian/acquisition.ts — so a surface
     * that does not render the proposal UI must not be offered the tool, or the
     * librarian says "I've added it" and nothing is anywhere. The home drawer
     * and the floating dock pass true; the reader's sidebar does not, and gets
     * told to hand over a link instead.
     */
    canAdd?: boolean
  } = await req.json()

  if (!messages?.length) return NextResponse.json({ error: 'messages required' }, { status: 400 })

  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (userId) {
    const quotaErr = await checkQuota(userId)
    if (quotaErr) return NextResponse.json({ error: quotaErr }, { status: 429 })
  }

  /**
   * The feed and practice sections, for a signed-in user who asked for them.
   *
   * Failure is swallowed to an empty string HERE and nowhere deeper: the
   * context builder already turns a per-section failure into a sentence saying
   * so, which is what the model needs. This catch only covers the case where
   * the whole builder throws, and in that case the librarian falls back to
   * being a books-only assistant rather than returning an error for a chat
   * message that had nothing to do with either feature.
   */
  const needed = sectionsNeeded(messages)
  /**
   * The page the dock is standing on, and what it is owed.
   *
   * `wants` is OR'd with the conversation scan rather than replacing it: being
   * on /suggest is reason enough to load the feed, because "why this one?" is
   * the commonest question anybody standing there has and it contains none of
   * the vocabulary `sectionsNeeded` looks for. An explicit `includeFeed:false`
   * still wins over both — a caller that says no means no.
   */
  const page = pathname ? pageContext(pathname, surface ?? 'dock') : null
  const extraContext = userId
    ? await librarianContext(userId, {
        feed: includeFeed ?? (needed.feed || !!page?.wants.feed),
        practice: includePractice ?? (needed.practice || !!page?.wants.practice),
      }).catch(() => '')
    : ''

  const bookList = books.map(b =>
    `- "${b.title}"${b.content_type ? ` (${b.content_type.replace(/_/g, ' ')})` : ''}${b.summary ? `: ${b.summary.slice(0, 200)}` : ''}`
  ).join('\n')

  const conceptList = concepts?.length
    ? concepts.slice(0, 25).map(c =>
        `- ${c.term} [${c.concept_type}] in "${c.bookTitle}" p.${c.first_page}${c.explanation ? `: ${c.explanation}` : ''}`
      ).join('\n')
    : ''

  const personaLine = personaPrompt?.trim() ? `\n\nPERSONALITY: ${personaPrompt.trim()}\n` : ''

  /**
   * The open book, named only if the library list already names it.
   *
   * The lookup is the point. `reading.bookId` is a fact the reader knows about
   * itself; "they are reading Middlemarch" is a claim, and it is only made here
   * when the id matches a book the same request supplied. A mismatch — a stale
   * tab, a book deleted in another window — produces no line at all rather than
   * a book number the model would turn into a title.
   *
   * The page number rides along because library scope sends no page TEXT: the
   * librarian may say where they are up to, which is a fact, and page.ts has
   * already told it not to characterise what is written there.
   */
  const open = reading ? books?.find(b => b.id === reading.bookId) : undefined
  const readingLine = open
    ? `CURRENTLY READING: "${open.title}"${reading?.page ? `, page ${reading.page}` : ''}. ` +
      'When they say "this book" they mean that one. Relating it to the rest of ' +
      'their library is the main reason they are asking you from inside it.'
    : ''

  /**
   * What this turn is allowed to go and do, as opposed to say.
   *
   * `canSearch` is the user id and not a flag: `search` bills the asker through
   * `logUnitCall` and takes the id as a required argument, because there is no
   * such thing as an unattributed paid search. So an anonymous caller — who
   * cannot be billed and has no library to add to either — gets neither tool and
   * no mention of them, which is the behaviour this route has always had.
   */
  const canSearch = !!userId
  const tools = acquisitionTools({ canSearch, canAdd: !!canAdd })

  const systemPrompt = `You are a reading assistant helping a user explore and connect ideas across their personal library.${personaLine}

Their library (${books.length} text${books.length !== 1 ? 's' : ''}):
${bookList}

${conceptList ? `Relevant concepts from their library:\n${conceptList}\n` : ''}${extraContext ? `\n${extraContext}\n` : ''}${readingLine ? `\n${readingLine}\n` : ''}${page ? `\n${describePage(page)}\n` : ''}
${describeSurfaces()}
${describeAcquisition({ canSearch, canAdd: !!canAdd })}

Help them find connections between books, recall what they've read, explore ideas, and think deeper. When referencing content, cite the book title and page number. Keep responses concise and conversational.

You can also discuss their suggested feed and their maths practice when the sections above are present — including why a particular item appeared, what their feed is or is not covering, and what they are ready to practise or blocked on. Connect the three where there is a real connection: an article that bears on something they are reading, or a feed topic that a concept in their practice would help them read critically. Where there is no real connection, do not manufacture one.`

  const openrouterKey = process.env.OPENROUTER_API_KEY
  const openaiKey = process.env.OPENAI_API_KEY

  const aiMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map(m => ({ role: m.role, content: m.content })),
  ]

  // Determine provider and model from request or defaults
  /*
   * OpenRouter is preferred whenever a key exists, which is what every other
   * route in this app does and what this one uniquely did not.
   *
   * The old expression ended `: !openaiKey && !!openrouterKey` — OpenRouter only
   * if OpenAI was NOT configured. Both are configured in production, so the
   * default path was OpenAI with the bare model id `gpt-4o-mini`, and that had
   * two consequences measured on 2026-12-09:
   *
   *  - It was the one route billing NOTHING for real work. OpenAI reports no
   *    cost, so `logProviderCall` books `unmetered`; a probe recorded 959 prompt
   *    tokens at a base_cost of zero. The price-list fallback could not rescue
   *    it either, because the bare `gpt-4o-mini` does not match OpenRouter's
   *    canonical `openai/gpt-4o-mini` — the same alias trap as
   *    `claude-haiku-4-5` versus `claude-haiku-4.5`.
   *  - It made this route the only one whose provider nobody could predict from
   *    reading the others.
   *
   * An explicit `provider: 'openai'` from the client is still honoured, and the
   * OpenAI fallback below still catches an OpenRouter failure.
   */
  const useOpenRouter = requestProvider === 'openai' ? false : !!openrouterKey
  const apiUrl = useOpenRouter ? 'https://openrouter.ai/api/v1/chat/completions' : 'https://api.openai.com/v1/chat/completions'
  const apiKey = useOpenRouter ? openrouterKey : openaiKey
  const modelId = requestModel || (useOpenRouter ? CHAT_MODEL : 'gpt-4o-mini')

  if (!apiKey) return NextResponse.json({ error: 'No AI API key configured' }, { status: 500 })

  /**
   * The output budget. Was 1024, which searching broke.
   *
   * Measured against production on 2026-12-13, first live turn after the search
   * tool shipped: asked for a reading sequence on the astrolabe, the librarian
   * made its two searches, correctly judged the results to be essay-mill pages
   * and shop listings, and was cut off mid-sentence — "Nothing there is" — with
   * `additions: []`. A correct refusal, truncated into an unreadable one.
   *
   * 1024 was right for a chat turn and is not right for this one. The default
   * model is a reasoning model whose thinking counts against the same budget
   * (`CHAT_MODEL` falls back to the `MODEL_PIN`, deepseek flash, which is also
   * documented as thinking up to whatever cap it is given), and a turn that
   * searched has twenty candidates with snippets to sort before it writes a
   * word. The answer is the part that gets squeezed out.
   *
   * It applies to every round rather than only the ones after a tool result:
   * the round that decides WHETHER to search reasons about the same question,
   * and a truncated tool call is a worse failure than a truncated sentence.
   */
  const MAX_ANSWER_TOKENS = 2048

  /**
   * One model call: the provider fallback, the tool retry, and the billing.
   *
   * ── WHY A TOOL-LESS RETRY SITS INSIDE THE FALLBACK CHAIN ─────────────────
   *
   * `CHAT_MODEL` is a pin (`deepseek/deepseek-v4.1-flash-1017`) and the model
   * is also overridable per user from settings, so the set of models this route
   * reaches is not knowable from here. Some of them do not do tool calls, and a
   * provider's answer to `tools` on a model that cannot is a 4xx on the whole
   * request — the librarian would stop answering at all, for everybody on that
   * model, the moment this shipped.
   *
   * That is not hypothetical here. This exact route was broken in production on
   * 2026-12-09 by `usage: { include: true }`, a field OpenRouter wants and
   * OpenAI rejects with a 400; tsc, lint and the guard suite were all green.
   * So the request that carries a new field retries once without it, and a
   * reader on a tool-less model gets the librarian they had yesterday instead
   * of an error.
   *
   * A model-capability allowlist was the alternative and was rejected: it would
   * be a copy of a fact that lives at two providers and changes without notice,
   * and when it went stale it would fail in this same total way.
   *
   * Every successful call is billed, including the mid-loop ones. A turn that
   * searched and then answered is three model calls plus a Jina query, and a
   * route that booked only the last of them would make the expensive shape of
   * this feature the invisible one.
   */
  const callModel = async (
    convo: unknown[],
    roundTools: unknown[] | undefined,
  ): Promise<{ message: any } | { error: string }> => {
    const send = (
      url: string, key: string, model: string, or: boolean, withTools: boolean,
    ) => fetch(url, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model, max_tokens: MAX_ANSWER_TOKENS, messages: convo,
        ...(withTools && roundTools ? { tools: roundTools, tool_choice: 'auto' } : {}),
        ...(or ? { usage: { include: true } } : {}),
      }),
    })

    const attempts: { url: string; key: string; model: string; or: boolean; withTools: boolean }[] = [
      { url: apiUrl, key: apiKey, model: modelId, or: useOpenRouter, withTools: true },
    ]
    // The tool-less retry, on the same provider and model. Only worth making
    // when there were tools to drop.
    if (roundTools) {
      attempts.push({ url: apiUrl, key: apiKey, model: modelId, or: useOpenRouter, withTools: false })
    }
    // The pre-existing OpenAI fallback, unchanged in effect: if OpenRouter is
    // down, gpt-4o-mini answers. It keeps the tools because it has always
    // supported them — this attempt is for a provider outage, not a capability.
    if (useOpenRouter && openaiKey) {
      attempts.push({
        url: 'https://api.openai.com/v1/chat/completions',
        key: openaiKey, model: 'gpt-4o-mini', or: false, withTools: true,
      })
    }

    let lastStatus = 0
    let lastBody: any = {}
    for (const a of attempts) {
      const res = await send(a.url, a.key, a.model, a.or, a.withTools)
      if (res.ok) {
        const data = await res.json()
        if (userId) await logProviderCall(userId, data, { model: a.model, endpoint: 'library-chat' })
        return { message: data.choices?.[0]?.message ?? {} }
      }
      lastStatus = res.status
      lastBody = await res.json().catch(() => ({}))
    }
    return { error: lastBody?.error?.message ?? `AI error (${lastStatus})` }
  }

  /**
   * The urls and titles already on this reader's shelf, so nothing is offered
   * twice.
   *
   * Both, because neither alone is enough: a search engine hands back a
   * different copy of the same public-domain text under a different url, and a
   * reader can rename a book to something a title match would never see. The
   * dock sends an empty book list by design (it has not loaded the library),
   * so there the dedupe genuinely cannot run — the proposal still names what it
   * is, and a reader who already owns it declines it.
   */
  const have = books?.map(b => b.sourceUrl).filter((u): u is string => !!u) ?? []
  const haveTitles = books?.map(b => b.title).filter(Boolean) ?? []

  /**
   * How many assistant turns may reach for a tool before the librarian is made
   * to answer in prose.
   *
   * Three, which is one search, a second search when the first missed, and a
   * round to put something forward. The cap is not about correctness but about
   * the clock: a Jina query took 23.5s and 9.9s when measured, and this is the
   * one caller of it that somebody is sitting and waiting for.
   */
  const MAX_TOOL_ROUNDS = 3

  const convo: any[] = [...aiMessages]
  const additions: ProposedAddition[] = []
  let searches = 0
  let content = ''
  /** Whether this turn reached for a tool at all — see the correction below. */
  let usedTools = false

  for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
    /*
     * Rebuilt per round rather than hoisted, so a turn that has spent its
     * searches can still put a text forward. Hoisting it made the two caps one
     * cap, and the shape that produced was a librarian that found something on
     * its last search and then had no way to offer it.
     *
     * The final round offers nothing, which is what forces prose out of a model
     * that would otherwise keep calling.
     */
    const roundTools = round < MAX_TOOL_ROUNDS
      ? acquisitionTools({
          canSearch: canSearch && searches < MAX_SEARCHES_PER_TURN,
          canAdd: !!canAdd && additions.length < MAX_PROPOSALS,
        })
      : undefined

    const turn = await callModel(convo, roundTools)
    if ('error' in turn) return NextResponse.json({ error: turn.error }, { status: 500 })

    const calls: any[] = turn.message?.tool_calls ?? []
    // Kept whenever it is there, not only on the last round: a model that
    // explains itself and then calls a tool has already said the useful part,
    // and dropping it left the reader with buttons and no sentence.
    if (typeof turn.message?.content === 'string' && turn.message.content.trim()) {
      content = turn.message.content
    }
    /*
     * `!roundTools` ends it as surely as an empty call list. A model can emit a
     * tool call in a round where none were offered, and running one would spend
     * a paid search whose result nothing would ever read — this loop is over,
     * so there is no further call to feed it to.
     */
    if (!calls.length || !roundTools) break

    usedTools = true
    convo.push(turn.message)

    for (const call of calls) {
      const name = call?.function?.name
      let args: any = {}
      try { args = JSON.parse(call?.function?.arguments ?? '{}') } catch { args = {} }

      let result: string
      if (name === SEARCH_TOOL && canSearch && searches < MAX_SEARCHES_PER_TURN) {
        searches++
        result = await runSearch(userId!, String(args?.query ?? ''))
      } else if (name === SEARCH_TOOL) {
        result = `No search was made: ${canSearch
          ? `this message has already used its ${MAX_SEARCHES_PER_TURN} searches`
          : 'searching needs a signed-in reader to bill it to'}. `
          + 'Answer from what you have and say that you stopped looking.'
      } else if (name === PROPOSE_TOOL && canAdd && additions.length >= MAX_PROPOSALS) {
        /*
         * The cap, named as the cap.
         *
         * The round gate above stops a FOURTH round reaching for the tool, but
         * a model answering "pull together a reading sequence" emits its calls
         * in parallel inside ONE message — so the cap is hit here, several
         * calls into a single round, and this is the only place that can say
         * so. Rolling it into the validation message below would tell the model
         * its url was malformed when the url was fine, and the prose it then
         * wrote would be wrong about the wrong thing.
         */
        result = `Not offered: ${MAX_PROPOSALS} is the most that can be put forward in one `
          + 'message and that many are already there. Say what the next ones in the sequence '
          + 'would be in your answer, and offer them if they ask.'
      } else if (name === PROPOSE_TOOL && canAdd) {
        /*
         * Validated HERE, at the moment of the call, rather than once at the
         * end — so a rejection can be told to the model while it can still act
         * on it. Validating afterwards produced the one bad outcome this whole
         * design is arranged against: prose promising a button, and no button.
         */
        const { additions: ok } = collectProposals([args], {
          // Both lists grown with what this turn has already accepted, not just
          // seeded from the shelf. Two tool calls in one message proposing two
          // copies of the same text is the ordinary case, not an edge one.
          have: [...have, ...additions.map(a => a.url)],
          haveTitles: [...haveTitles, ...additions.map(a => a.title)],
        })
        if (ok.length) {
          additions.push(...ok)
          result = `Offered to the reader as a button for "${ok[0].title}". It is NOT in their `
            + 'library yet. Mention that you can add it, not that you have.'
        } else {
          result = 'Not offered: the url must be http(s) and lead to the text itself, the title '
            + 'must not be empty, the type must be one of the listed ones, and it must not '
            + 'already be on their shelf. Do not tell them you offered it. Say what you found '
            + 'and give them the link in your answer instead.'
        }
      } else if (name === PROPOSE_TOOL) {
        result = 'Nothing was offered: this surface cannot add to the library. Give them the '
          + 'link and point at [Upload](/upload) instead.'
      } else {
        result = `Unknown tool "${name}". Answer in prose.`
      }

      convo.push({ role: 'tool', tool_call_id: call?.id, content: result })
    }
  }

  /**
   * THE ANSWER PROMISED A BUTTON THAT IS NOT THERE. SAY IT AGAIN WITHOUT ONE.
   *
   * ── The turn that made this necessary ────────────────────────────────────
   *
   * Live, 2026-12-13, first run after this shipped. Asked for a reading
   * sequence on the astrolabe with the search account out of credit, the
   * librarian wrote a genuinely good four-step sequence, said "I've only put
   * buttons on the two links I'm confident actually resolve" and "buttons
   * below" — and `additions` was empty, because it never called
   * `propose_addition` at all. Not a broken tool: it narrated using a tool it
   * had been offered and had not touched.
   *
   * Nothing elsewhere can catch that. The tool-result messages govern a model
   * that CALLS the tool and are silent about one that only describes calling
   * it, and a reader hunting for a button that was never drawn has been lied to
   * in the one layer they actually read.
   *
   * ── Why a regex is the right instrument here and not elsewhere ────────────
   *
   * A substring match is a bad SAFETY property — the guards in this repo were
   * moved to structural assertions for exactly that reason. It is a fine
   * TRIGGER for a cheap correction, because the asymmetry runs the right way: a
   * false positive costs one short model call that restates a true answer, and
   * a false negative leaves the behaviour exactly as it is today. The invariant
   * is enforced by the CORRECTION — which is handed the ground truth as a
   * fact — not by the pattern that decides when to ask for one.
   *
   * Only fires when tools were actually used and nothing was offered, so an
   * ordinary chat turn never pays for it. `claimsAButton` lives in the
   * acquisition module, above its pure marker, so the pattern is under test —
   * a trigger nobody checks is one that silently stops triggering.
   */
  if (usedTools && !additions.length && claimsAButton(content)) {
    convo.push({ role: 'assistant', content })
    convo.push({
      role: 'system',
      content:
        'CORRECTION, AND THIS IS A FACT ABOUT THE SCREEN, NOT AN OPINION: there are NO buttons. '
        + `You did not call ${PROPOSE_TOOL}, so nothing at all is offered to the reader and there `
        + 'is nothing for them to press. Say the same thing again, keeping the substance and the '
        + 'order, but with every reference to a button, to clicking, or to adding something '
        + 'removed — give them the links inline instead, and if you want to offer something, say '
        + 'they can ask you to and you will.',
    })
    const corrected = await callModel(convo, undefined)
    if (!('error' in corrected) && typeof corrected.message?.content === 'string'
        && corrected.message.content.trim()) {
      content = corrected.message.content
    }
  }

  /*
   * `additions` rides alongside the prose rather than inside it.
   *
   * A url in a sentence is a thing to copy into the upload page; a url in this
   * array is a button. Both are returned because the prose is what says WHY and
   * the button is what acts, and a surface that cannot render the buttons still
   * gets an answer it can show (see `canAdd`).
   */
  return NextResponse.json({ content, additions })
}
