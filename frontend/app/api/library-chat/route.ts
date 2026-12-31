import { NextRequest, NextResponse } from 'next/server'
import { logProviderCall } from '@/lib/apiCost'
import { CHAT_MODEL } from '@/lib/models'
import { getUserFromToken, refuseSpending, tooLong } from '@/lib/apiQuota'
import { librarianContext, sectionsNeeded } from '@/lib/librarian/context'
import { readerKnowledge, readerPassages } from '@/lib/knowledge/store'
import { describeSurfaces } from '@/lib/librarian/surfaces'
import { describePage, pageContext } from '@/lib/librarian/page'
import { gameContext } from '@/lib/librarian/gameContext'
import { DEFAULT_SCOPE, gameNeeded, parseScope, resolveScope, SECTION_LABELS, SECTIONS } from '@/lib/librarian/scope'
import {
  acquisitionTools, claimsAButton, collectProposals, describeAcquisition, loadShelf, runSearch,
  MAX_PROPOSALS, MAX_SEARCHES_PER_TURN, PROPOSE_TOOL, SEARCH_TOOL,
  type ProposedAddition,
} from '@/lib/librarian/acquisition'
import { findFeed } from '@/lib/librarian/findFeed'
import {
  CARDS_TOOL, cleanCards, describeOffers, FEED_TOOL, MAX_OFFERS, offerTools, resolveBook, type Offer,
} from '@/lib/librarian/offers'
import {
  describeExercises, describePlay, GAME_TOOL, gameOffer, namedOffers, playTools, PRACTICE_TOOL, practiceOffer,
} from '@/lib/librarian/play'
import { PLAYABLE_GAMES, practiceTopics } from '@/lib/librarian/playCatalog'
import { LOOKUPS_PER_TURN, type Budget } from '@/lib/librarian/budget'
import { settleUrl } from '@/lib/librarian/findCopy'
import { joinProse, listedWorks, sameWork } from '@/lib/librarian/readingList'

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

/**
 * One line of the progress stream, when the caller asked for one.
 *
 * ── WHY THIS ROUTE STREAMS AT ALL ─────────────────────────────────────────
 *
 * A turn here is not a chat turn. "Pull together a reading sequence on X"
 * reaches for two searches at about twenty seconds each, four model rounds and
 * a possible correction pass, and the reader watched all of it behind a 12px
 * spinner with no way to tell a slow answer from a dead one. The answer is
 * worth the wait; the silence is not.
 *
 * NDJSON rather than SSE, because every consumer is `fetch` in this app's own
 * code and none of them wants `EventSource`'s reconnection, its event names or
 * its `data:` framing. One JSON object per line is the whole protocol, and a
 * client that cannot parse a line can skip it.
 *
 * `addition` duplicates what `done` carries, deliberately. A card drawn the
 * moment the librarian commits to it is the strongest possible signal that the
 * wait is going somewhere, and a client that ignores the event still gets the
 * full list at the end. The two are built from the SAME array, so they cannot
 * disagree.
 *
 * THE STREAM IS OPT-IN. A caller that sends no `stream` flag gets exactly the
 * single JSON body this route has always returned — see the end of POST. Three
 * surfaces call this route and they do not all have to move at once.
 */
type TurnEvent =
  | { type: 'status'; text: string }
  | { type: 'addition'; proposal: ProposedAddition }
  | { type: 'done'; content: string; additions: ProposedAddition[]; offers: Offer[] }
  | { type: 'error'; error: string }

/** What a turn comes back with, before it is either streamed or serialised. */
type TurnResult =
  | { ok: true; content: string; additions: ProposedAddition[]; offers: Offer[] }
  | { ok: false; error: string; status: number }

export async function POST(req: NextRequest) {
  const {
    messages, books, concepts, personaPrompt,
    model: requestModel, provider: requestProvider,
    contextScope, gameId, pathname, surface, reading, canAdd, canOffer, stream,
  }: {
    messages: ChatMessage[]
    books: BookContext[]
    concepts: ConceptContext[]
    personaPrompt?: string
    model?: string
    provider?: 'openai' | 'openrouter'
    /**
     * Which of the reader's things may be loaded, as they chose it beside the
     * chat (lib/librarian/scope.ts). Omitted means the default: the library,
     * and the rest when the page or the conversation is about it.
     */
    contextScope?: unknown
    /** The game open on /play. Looked up among the reader's own, never trusted. */
    gameId?: unknown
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
    /**
     * Whether this surface draws the flashcard and feed cards. Its own flag, so
     * a page loaded before they existed is not promised buttons it cannot draw.
     */
    canOffer?: boolean
    /**
     * Whether to answer as a progress stream instead of one JSON body.
     *
     * Opt-in per request and not per deployment, which is what lets the three
     * surfaces move independently and what makes the fallback in
     * lib/librarian/stream.ts a real fallback rather than a dead branch: a
     * client that asks for a stream and reaches a worker that predates this
     * still gets a usable answer.
     */
    stream?: boolean
  } = await req.json()

  if (!messages?.length) return NextResponse.json({ error: 'messages required' }, { status: 400 })

  const scope = contextScope === undefined ? DEFAULT_SCOPE : parseScope(contextScope)
  if (!scope) return NextResponse.json({ error: 'That is not something the librarian can look at.' }, { status: 400 })

  const userId = await getUserFromToken(req.headers.get('authorization'))
  const long = tooLong(messages, books, concepts, personaPrompt, reading)
  if (long) return NextResponse.json({ error: long }, { status: 413 })
  const refused = await refuseSpending(userId)
  if (refused) return NextResponse.json({ error: refused.error }, { status: refused.status })

  /*
   * ── FROM HERE DOWN IS ONE TURN, AND IT IS A FUNCTION SO IT CAN BE EITHER
   *    AWAITED OR STREAMED ───────────────────────────────────────────────
   *
   * Everything above is validation that belongs in an HTTP status code: a
   * missing message is a 400 and an exhausted quota is a 429, and neither is
   * improved by being delivered as the first line of a 200 stream. Everything
   * below can only fail in ways the reader reads as prose, so it is wrapped
   * once here rather than returned from twenty places twice.
   *
   * `emit` is a no-op on the non-streaming path. The turn does not know or
   * care which it is on, which is the property that keeps the two from
   * drifting — there is one implementation of the loop, not two.
   */
  /**
   * Has the reader walked away?
   *
   * ── THIS IS ABOUT MONEY, NOT TIDINESS ─────────────────────────────────
   *
   * Aborting the fetch closes the socket, and without this check the turn
   * carries on regardless: a second `s.jina.ai` query at about twenty seconds
   * and real money, two more model calls, and a correction pass — all of it
   * billed to the reader, all of it written to a connection nobody is reading.
   * The stream made the waiting visible; this is what makes stopping mean
   * something.
   *
   * Checked at the two places where the next thing is expensive — the top of
   * a round, and immediately before a search — rather than continuously. A
   * call already in flight is already paid for, so interrupting it would save
   * nothing and lose the result.
   *
   * `req.signal` is aborted on client disconnect by the Workers runtime. If it
   * ever is not, this reads false forever and the behaviour is exactly what it
   * was before — the turn completes and nobody sees it, which is todays's
   * behaviour and not a new failure.
   */
  const abandoned = () => req.signal?.aborted === true
  const STOPPED: TurnResult = {
    ok: false,
    // 499 is nginx's "client closed request". Nothing reads this status — the
    // caller has gone — but a status that says what happened is what makes a
    // log line legible six months later.
    status: 499,
    error: 'The reader stopped this turn.',
  }

  const runTurn = async (emit: (e: TurnEvent) => void): Promise<TurnResult> => {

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
  /**
   * The page the dock is standing on, and what it is owed.
   *
   * Being on /suggest is reason enough to load the feed, because "why this
   * one?" is the commonest question anybody standing there has and it contains
   * none of the vocabulary `sectionsNeeded` looks for. A part the reader turned
   * off stays off whatever the page or the question.
   */
  const page = pathname ? pageContext(pathname, surface ?? 'dock') : null
  const looks = resolveScope(scope, pathname ?? '/', surface ?? 'dock', { ...sectionsNeeded(messages), game: gameNeeded(messages) })
  // Named for what it is doing, not for the module doing it. This can be two
  // rounds of database reads over the feed and the practice state, and it is
  // the first thing that takes any real time.
  emit({ type: 'status', text: looks.library ? 'Looking over your library…' : 'Thinking…' })
  const mapRead = userId && looks.library
    ? readerKnowledge(userId, messages.slice(-4).map(m => m.content).join('\n'), reading?.bookId ?? null)
    : Promise.resolve('')
  const passagesRead = userId && looks.library
    ? readerPassages(userId, messages.filter(m => m.role === 'user').at(-1)?.content ?? '') : Promise.resolve('')
  const gamesRead = userId && looks.game ? gameContext(userId, gameId) : Promise.resolve('')
  const sectionContext = userId ? await librarianContext(userId, looks, scope.mode === 'smart').catch(() => '') : ''
  const extraContext = [sectionContext, await gamesRead].filter(Boolean).join('\n\n')
  const map = [await mapRead, await passagesRead].filter(Boolean).join('\n\n')

  /*
   * The shelf as the database has it. Loaded before the prompt is written
   * because the dock sends no books: it told readers with a library that they
   * had "0 texts", and would not make flashcards for them.
   */
  const shelf = (canAdd || canOffer) && userId
    ? await loadShelf(userId) : { urls: [], titles: [], books: [] }
  const unlisted = shelf.books.filter(s => !books.some(b => b.id === s.id))
  const total = books.length + unlisted.length

  const bookList = [...books.map(b =>
    `- "${b.title}"${b.content_type ? ` (${b.content_type.replace(/_/g, ' ')})` : ''}${b.summary ? `: ${b.summary.slice(0, 200)}` : ''}`
  ), ...unlisted.slice(0, 150).map(b => `- "${b.title}"`)].join('\n')

  const conceptList = looks.library && concepts?.length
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

  const systemPrompt = `You are a reading assistant helping a user explore and connect ideas across their personal library.${personaLine}

${looks.library ? `Their library (${total} text${total !== 1 ? 's' : ''}${unlisted.length > 150 ? ', not all listed' : ''}):
${bookList}` : 'THEIR LIBRARY IS NOT LOADED, because they chose what you look at and left it out. You do not know what is in it, and it is not empty.'}
${scope.mode === 'smart' ? '' : `\nTHEY CHOSE WHAT YOU LOOK AT: ${SECTIONS.filter(s => looks[s]).map(s => SECTION_LABELS[s]).join(', ') || 'none of their things'}. If a question needs something else of theirs, tell them to change "Looks at" above this chat. Asking again will not load it.\n`}

${conceptList ? `Relevant concepts from their library:\n${conceptList}\n` : ''}${map ? `\n${map}\n` : ''}${extraContext ? `\n${extraContext}\n` : ''}${readingLine ? `\n${readingLine}\n` : ''}${page ? `\n${describePage(page)}\n` : ''}
${describeSurfaces()}
${describeExercises(PLAYABLE_GAMES)}
${describeAcquisition({ canSearch, canAdd: !!canAdd })}
${canOffer && userId ? `\n${describeOffers()}\n\n${describePlay(PLAYABLE_GAMES)}\n` : ''}${userId ? '' : '\nTHEY ARE NOT SIGNED IN. You cannot see their library, search the web, or offer flashcards, feeds, games or practice in this message, and there will be no buttons for those. Asked for one, say they need to sign in first. Do not call their library empty: you cannot see it.\n'}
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

  if (!apiKey) return { ok: false, error: 'No AI API key configured', status: 500 }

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
  // Doubled again on 2026-12-27: ten proposals in one round are ten tool calls
  // sharing this budget, and a truncated call is a button that never appears.
  const MAX_ANSWER_TOKENS = 4096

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
      // Unreachable counts as a failed attempt too. It used to throw past the
      // fallback below, which exists for exactly that.
      const res = await send(a.url, a.key, a.model, a.or, a.withTools).catch(e => {
        console.error('[library-chat] model unreachable:', e)
        return null
      })
      if (!res) { lastBody = { error: { message: 'The AI service could not be reached. Try again in a moment.' } }; continue }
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
  /*
   * ── THE SHELF, NOT THE LIST THE CLIENT HAPPENED TO SEND ────────────────
   *
   * Both sources, merged. The client's list is what that surface has rendered
   * and is free; the server read is the actual library and is one indexed
   * query. Neither is redundant: the drawer's list can be capped or filtered,
   * and the DOCK SENDS NONE AT ALL — which meant the dedupe did not run there,
   * so the librarian would offer a reader a book already on their shelf and
   * the only thing stopping it was them recognising the title.
   *
   * Read only when this surface can actually add something, because that is
   * the only thing the result is used for. A turn that cannot offer anything
   * has nothing to deduplicate and should not pay for the query.
   */
  const have = [
    ...(books?.map(b => b.sourceUrl).filter((u): u is string => !!u) ?? []),
    ...shelf.urls,
  ]
  const haveTitles = [
    ...(books?.map(b => b.title).filter(Boolean) ?? []),
    ...shelf.titles,
  ]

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
  const offers: Offer[] = []
  let searches = 0
  let feedMisses = 0
  const budget: Budget = { left: LOOKUPS_PER_TURN }
  let content = ''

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
    const available = round < MAX_TOOL_ROUNDS
      ? [
          ...(acquisitionTools({
            canSearch: canSearch && searches < MAX_SEARCHES_PER_TURN,
            canAdd: !!canAdd && additions.length < MAX_PROPOSALS,
          }) ?? []),
          ...(canOffer && userId && offers.length < MAX_OFFERS
            ? [...offerTools(), ...playTools(PLAYABLE_GAMES)] : []),
        ]
      : []
    const roundTools = available.length ? available : undefined

    /*
     * Two words, chosen so the reader can tell the rounds apart without being
     * told how this loop works. The first round is the librarian reading the
     * question; every round after it is the librarian reading something that
     * came back, which is the part that takes the time and the part a person
     * watching a spinner has no way to guess at.
     */
    if (abandoned()) return STOPPED

    emit({ type: 'status', text: round === 0 ? 'Thinking…' : 'Thinking it over…' })

    const turn = await callModel(convo, roundTools)
    if ('error' in turn) return { ok: false, error: turn.error, status: 500 }

    const calls: any[] = turn.message?.tool_calls ?? []
    // Kept whenever it is there, not only on the last round: a model that
    // explains itself and then calls a tool has already said the useful part,
    // and dropping it left the reader with buttons and no sentence.
    if (typeof turn.message?.content === 'string' && turn.message.content.trim()) {
      content = joinProse(content, turn.message.content)
    }
    /*
     * `!roundTools` ends it as surely as an empty call list. A model can emit a
     * tool call in a round where none were offered, and running one would spend
     * a paid search whose result nothing would ever read — this loop is over,
     * so there is no further call to feed it to.
     */
    if (!calls.length || !roundTools) break

    convo.push(turn.message)

    /*
     * Every offer's address is settled before any is judged, all at once: a
     * list of eight is eight lookups, and one at a time would be a minute.
     */
    const parse = (call: any) => {
      try { return JSON.parse(call?.function?.arguments ?? '{}') ?? {} } catch { return {} }
    }
    const proposed = calls.filter(c => c?.function?.name === PROPOSE_TOOL && canAdd).slice(0, MAX_PROPOSALS)
    const settled = new Map<any, string>()
    if (proposed.length) {
      emit({ type: 'status', text: proposed.length === 1 ? 'Finding a copy…' : `Finding copies of ${proposed.length} texts…` })
      await Promise.all(proposed.map(async call => {
        const a = parse(call)
        settled.set(call, await settleUrl({
          url: typeof a.url === 'string' ? a.url : undefined,
          title: typeof a.title === 'string' ? a.title : '',
          author: typeof a.author === 'string' ? a.author : undefined,
        }, budget))
      }))
    }

    for (const call of calls) {
      const name = call?.function?.name
      const args: any = parse(call)
      if (settled.has(call)) args.url = settled.get(call)

      let result: string
      // The expensive one, and the one most worth not starting. A reader who
      // has just read the FIRST query off the screen and decided it is wrong
      // is stopping precisely here.
      if (abandoned()) return STOPPED

      if (name === SEARCH_TOOL && canSearch && searches < MAX_SEARCHES_PER_TURN) {
        searches++
        const query = String(args?.query ?? '')
        /*
         * The QUERY is shown, not "searching the web".
         *
         * This is the longest single wait in the turn — twenty-three seconds
         * and nine seconds, measured — and it is also the step most likely to
         * be going somewhere the reader did not intend. Seeing the words the
         * librarian chose is what lets them stop it and ask differently
         * instead of waiting out a search for the wrong thing.
         */
        emit({ type: 'status', text: query ? `Searching the web for “${query}”…` : 'Searching the web…' })
        result = await runSearch(userId!, query, n => emit({
          type: 'status',
          // The count comes from the same call that produced the results, so
          // this cannot claim a number the model was not given. Zero is said
          // plainly rather than hidden — see the "the search cannot fail"
          // argument in lib/librarian/acquisition.ts for why a reader seeing
          // the count matters more here than it would elsewhere.
          text: n === 1 ? 'Reading 1 result…' : `Reading ${n} results…`,
        }))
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
          /*
           * The card is streamed the moment the proposal is ACCEPTED, which is
           * this line and not the end of the turn.
           *
           * It is pushed from inside the same `if` that pushes to `additions`,
           * so a proposal the validator rejected cannot be drawn and an
           * accepted one cannot be missed. That matters more than it looks:
           * "I have offered you four texts" with three cards underneath is the
           * same class of lie as the button that was never drawn, and the two
           * would be produced by exactly the same mistake — a second list,
           * built somewhere else, out of step with this one.
           */
          for (const p of ok) emit({ type: 'addition', proposal: p })
          emit({ type: 'status', text: `Offering “${ok[0].title}”…` })
          result = (ok[0].url
            ? `Offered to the reader as a button for "${ok[0].title}", from ${ok[0].url}. It is `
              + 'NOT in their library yet. Mention that you can add it, not that you have.'
            : `"${ok[0].title}" has a card, but no free copy was found. The card says so and `
              + 'offers to search for one or to upload their own. Do not say you can add it.')
            + ' Anything you already wrote this turn is on their screen, so do not repeat it.'
        } else {
          result = 'Not offered: a url, if given, must be http(s), the title '
            + 'must not be empty, the type must be one of the listed ones, and it must not '
            + 'already be on their shelf. Do not tell them you offered it. Say what you found '
            + 'and give them the link in your answer instead.'
        }
      } else if (name === CARDS_TOOL && canOffer && userId && offers.length < MAX_OFFERS) {
        emit({ type: 'status', text: 'Writing flashcards…' })
        // The book they have open is what they mean when no title is given.
        const book = resolveBook(String(args?.book ?? ''), shelf.books)
          ?? (!args?.book && reading ? shelf.books.find(b => b.id === reading.bookId) : undefined)
        const cards = cleanCards(args?.cards)
        if (!book) {
          result = 'Not offered: that is not one book on their shelf. '
            + (shelf.books.length
              ? `Their books include: ${shelf.books.slice(0, 80).map(b => `"${b.title}"`).join(', ')}. `
                + 'Call again with one of these if it is clearly the one they mean, or ask them which.'
              : 'Their library is empty, and a flashcard has to belong to a book. Say so.')
        } else if (!cards.length) {
          result = 'Not offered: every card needs a front and a back.'
        } else {
          offers.push({ kind: 'flashcards', bookId: book.id, bookTitle: book.title, cards })
          result = `${cards.length} cards for "${book.title}" are on screen with a button to save `
            + 'them. They are NOT saved yet. Do not repeat the cards in your answer.'
        }
      } else if (name === FEED_TOOL && canOffer && userId && offers.length < MAX_OFFERS) {
        const label = String(args?.label ?? '').trim().slice(0, 80)
        emit({ type: 'status', text: label ? `Checking the feed for “${label}”…` : 'Checking that feed…' })
        const feed = await findFeed(String(args?.url ?? ''), label, budget)
        if (!feed) {
          // One retry, for a better address. Told only to try again, the model
          // spent every round doing it and had none left to answer in.
          feedMisses++
          result = /reddit/i.test(String(args?.url ?? ''))
            ? 'Not offered: Reddit feeds do not work in this app at the moment, and no other address '
              + 'will help. Do not call this again for it. Tell them so in a sentence.'
            : feedMisses > 1
              ? 'Not offered, and do not try again. Tell them you could not find a working feed there.'
              : 'Not offered: no working feed was found at that address. If you know the site\'s own '
                + 'feed address, try that once. Otherwise tell them you could not find one.'
        } else if (offers.some(o => o.kind === 'feed' && o.url === feed.url)) {
          result = 'That feed is already on screen.'
        } else {
          offers.push(feed)
          result = `"${feed.label}" is on screen with a button that adds it to My Feeds. It is NOT `
            + 'added yet.'
        }
      } else if (name === GAME_TOOL && canOffer && userId && offers.length < MAX_OFFERS) {
        const game = gameOffer(String(args?.game ?? ''), PLAYABLE_GAMES)
        if (!game) {
          result = `Not offered: there is no such game. There are: ${PLAYABLE_GAMES.map(g => g.id).join(', ')}.`
        } else if (offers.some(o => o.kind === 'game' && o.id === game.id)) {
          result = 'That game is already on screen.'
        } else {
          offers.push(game)
          result = `${game.name} is on screen with a button that starts it. It has NOT started.`
        }
      } else if (name === PRACTICE_TOOL && canOffer && userId && offers.length < MAX_OFFERS) {
        const found = practiceOffer(String(args?.topic ?? ''), practiceTopics())
        if ('near' in found) {
          result = found.near.length
            ? `Not offered: no one topic matches that. The nearest with problems are: ${found.near.join(', ')}. `
              + 'Call again with one of these if it is clearly what they mean, or ask them which.'
            : 'Not offered: there are no practice problems on that. Say so. Practice here is mathematics only.'
        } else if (offers.some(o => o.kind === 'practice' && o.href === found.offer.href)) {
          result = 'That practice is already on screen.'
        } else {
          offers.push(found.offer)
          result = `Practice on "${found.offer.name}" is on screen with a button that opens it. It has NOT `
            + 'started. If they have not met what it rests on, the page says so and lets them open it anyway.'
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
   * A LIST WITHOUT BUTTONS GETS THEM HERE.
   *
   * The prompt asks for one tool call per text and a model does not always
   * oblige: live on 2026-12-27 it linked three texts and offered none. So the
   * list is read off the answer itself. A linked item is taken at its word; an
   * unlinked one only if a catalogue has it under the author named, because a
   * bold phrase on a numbered line is not always a book.
   */
  if (canAdd && !abandoned()) {
    const missing = listedWorks(content)
      .filter(w => !additions.some(a => sameWork(w, a) || sameWork(a, w) || (!!w.url && a.url === w.url)))
      .filter(w => w.url || w.author)
      .slice(0, MAX_PROPOSALS - additions.length)
    if (missing.length) {
      emit({ type: 'status', text: 'Adding buttons to the list…' })
      const urls = await Promise.all(missing.map(w => settleUrl(w, budget)))
      // Once most of a list has proved to be real books, the rest are taken to
      // be too, and get the card that offers other ways to find them.
      const books = urls.filter(Boolean).length * 2 >= missing.length
      missing.forEach((w, i) => {
        const url = urls[i]
        if (!url && !(books && w.author)) return
        const { additions: ok } = collectProposals([{
          title: w.title, author: w.author, url, why: '',
          contentType: /\bwikipedia\.org\//.test(url) ? 'wikipedia_article'
            : /\barxiv\.org\//.test(url) ? 'academic_paper' : 'essay',
        }], {
          have: [...have, ...additions.map(a => a.url)],
          haveTitles: [...haveTitles, ...additions.map(a => a.title)],
        })
        additions.push(...ok)
        for (const p of ok) emit({ type: 'addition', proposal: p })
      })
    }
  }

  if (canOffer && userId && !offers.length && !additions.length) {
    offers.push(...namedOffers(
      messages.filter(m => m.role === 'user').at(-1)?.content ?? '', content, PLAYABLE_GAMES, practiceTopics()))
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
   * Fires whether or not a tool was used. It used to need one, and an answer
   * that called nothing said "I've put a card on your screen" unchallenged. `claimsAButton` lives in the
   * acquisition module, above its pure marker, so the pattern is under test —
   * a trigger nobody checks is one that silently stops triggering.
   */
  if ((canAdd || canOffer) && !additions.length && !offers.length && claimsAButton(content)) {
    // Said in the reader's terms rather than the mechanism's. "Checking what
    // it actually offered" is true and is the only honest way to explain why
    // an answer that looked finished is taking another few seconds.
    emit({ type: 'status', text: 'Checking what it actually offered…' })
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
  return { ok: true, content, additions, offers }

  } // end runTurn

  /*
   * ── THE OLD CONTRACT, UNCHANGED, FOR ANYBODY WHO DID NOT ASK ─────────────
   *
   * One JSON body with `content` and `additions`, which is what this route has
   * always answered and what the reader's sidebar still expects. `() => {}` is
   * the whole of the difference: the turn emits into nothing.
   */
  if (!stream) {
    const result = await runTurn(() => {})
    return result.ok
      ? NextResponse.json({ content: result.content, additions: result.additions, offers: result.offers })
      : NextResponse.json({ error: result.error }, { status: result.status })
  }

  /*
   * ── THE PROGRESS STREAM ──────────────────────────────────────────────────
   *
   * Always HTTP 200, including when the turn fails. A failure arrives as the
   * last line of the stream instead, because the status code is written when
   * the headers go out — which is before the first model call, let alone
   * before a search — and there is no way to take it back afterwards. The
   * client reads `{type:'error'}` and throws, so the two paths produce the
   * same thing where it is read.
   *
   * Everything is inside the try, and `close()` is in the `finally`. A stream
   * that is never closed is the one failure mode that cannot be recovered from
   * the client: the reader watches a spinner until the platform times the
   * connection out, which is strictly worse than the single spinner this
   * whole change exists to replace.
   */
  const encoder = new TextEncoder()
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      // A reader who navigated away has already closed the socket; the enqueue
      // throws and there is nothing useful to do about it. The turn itself is
      // allowed to run to the end regardless, because its paid calls have been
      // made and billed either way.
      const send = (e: TurnEvent) => {
        try { controller.enqueue(encoder.encode(JSON.stringify(e) + '\n')) } catch {}
      }
      try {
        const result = await runTurn(send)
        send(result.ok
          ? { type: 'done', content: result.content, additions: result.additions, offers: result.offers }
          : { type: 'error', error: result.error })
      } catch (e) {
        console.error('[library-chat] turn threw:', e)
        send({ type: 'error', error: 'The librarian stopped before it finished answering.' })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(body, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      // Against a proxy that would otherwise hold the whole body back and
      // deliver it in one piece at the end — which would leave the reader with
      // today's silence and this route paying for a stream nobody sees.
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
    },
  })
}
