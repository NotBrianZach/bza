import type { ContentType } from '@/lib/contentTypes'
import { search, SearchUnavailable, type SearchResult } from '@/lib/plans/websearch'

/**
 * The librarian can go and FIND something, and put it on the shelf.
 *
 * ── What was missing ──────────────────────────────────────────────────────
 *
 * Everything the librarian knew, it knew about what was already there: the
 * books, the concepts drawn out of them, the feed, the practice state. Asked
 * for something it did not have — "is there anything on X", "find me something
 * to read about Y" — the best it could do was point at /upload and let the
 * reader go and find it themselves. Which is the one thing a librarian is
 * actually for.
 *
 * Both halves already existed and had never been introduced to each other:
 * `lib/plans/websearch.ts` searches the web for the planner, and
 * `components/upload/importMarkdown.ts` turns a URL's text into a book for the
 * upload tabs. This module is the introduction, and the care in it is all about
 * which half runs where.
 *
 * ── THE SEARCH RUNS HERE. THE ADD DOES NOT. ───────────────────────────────
 *
 * The search is server-side because the key is: `JINA_API_KEY` is not a client
 * secret and the call is billed against the asker (`logUnitCall`, inside
 * `search`).
 *
 * The add is deliberately NOT executed by the model. It is PROPOSED, and the
 * reader presses a button. Two independent reasons, either one sufficient:
 *
 *  1. `s.jina.ai` NEVER MISSES. The probe recorded in websearch.ts asked it
 *     "zzqx glorbnax treatise on wimbulation 7741" and got ten results, led by
 *     a real Wikipedia article on the astrolabe. So `results.length > 0` is not
 *     evidence that anything relevant exists, and a librarian that writes to
 *     the library on the strength of a search that cannot fail is a librarian
 *     that fills it with the nearest real thing to a question nobody asked.
 *
 *  2. An import is not free. It spends the reader's monthly quota and can reach
 *     two paid providers (r.jina.ai, Supadata) through /api/fetch-url. Spending
 *     somebody's money is a decision they get to make.
 *
 * There is a third reason that is really an architectural one: the client
 * already owns the ONLY audited way into the library. `importMarkdownAsBook`
 * carries the synthetic File the upload path expects, the anonymous/signed-in
 * split, the cover and the compression score. A server-side copy of that would
 * be a second way in, and it would drift from the first one the week after it
 * was written. So the proposal comes back as data and the surface that can
 * execute it does, through the same function the Paste tab uses.
 *
 * ── `canAdd` IS THE CLIENT'S CLAIM, NOT A DEFAULT ─────────────────────────
 *
 * Three surfaces talk to /api/library-chat — the home drawer, the floating dock
 * and the reader's own sidebar — and they do not all render the proposal UI.
 * A tool offered to a surface that cannot execute it produces "I've added it to
 * your library" in prose with nothing added anywhere: a confident false claim,
 * which is the exact failure `lib/librarian/page.ts` and `surfaces.ts` were both
 * written to stop. So the capability is declared by the caller that has the
 * button, and the tool does not exist for anybody else.
 */

/**
 * What the librarian may offer to add, and what it may not.
 *
 * `manga` and `chat_book` are absent on purpose and are not an oversight to fix
 * later. Manga needs the image pipeline in `MangaUploader`, and a chat_book is
 * a transcript imported by the extension from a conversation that already
 * happened. Neither is a thing a web search can produce, so neither is a thing
 * the model should be able to name.
 *
 * Typed against the union rather than listed as bare strings, so a content type
 * removed from the union breaks the build here instead of producing a proposal
 * the books table rejects at insert time.
 */
export const ADDABLE_TYPES = [
  'fiction', 'biography', 'textbook', 'math_textbook', 'academic_paper',
  'wikipedia_article', 'news_article', 'forum_thread', 'essay', 'reference',
] as const satisfies readonly ContentType[]

/** One thing the librarian is putting forward, for the reader to accept. */
export interface ProposedAddition {
  /**
   * Where the text will be fetched from. http(s) only — see `normaliseProposal`.
   * EMPTY when no free copy was found: the card then offers to look for one or
   * to upload, rather than the work being listed with nothing to press.
   */
  url: string
  /** What the book will be called. The reader can still rename it afterwards. */
  title: string
  /** Who wrote it, when that was said. Needed to look a work up safely. */
  author?: string
  /** Why this one. Shown beside the button, because a bare URL is not an answer. */
  why: string
  /** How the reader will be offered to read it. Narrowed to `ADDABLE_TYPES`. */
  contentType: ContentType
}

/** How many searches one chat turn may make. See the latency note below. */
export const MAX_SEARCHES_PER_TURN = 2

/** How many proposals one chat turn may put forward. */
export const MAX_PROPOSALS = 10

export const SEARCH_TOOL = 'search_for_material'
export const PROPOSE_TOOL = 'propose_addition'

/**
 * The tools, built per request from what this caller can actually do.
 *
 * Returns `undefined` rather than an empty array when neither is available:
 * `tools: []` is accepted by one provider and rejected by the other, and this
 * route has already been broken in production once by a request field that only
 * one of them would take (the `usage: { include: true }` incident recorded in
 * lib/apiCost.ts). The absent key is the shape both have always accepted.
 */
export function acquisitionTools(opts: { canSearch: boolean; canAdd: boolean }) {
  const tools: unknown[] = []

  if (opts.canSearch) {
    tools.push({
      type: 'function',
      function: {
        name: SEARCH_TOOL,
        description:
          'Search the public web for reading material. Use when the reader asks for something '
          + 'that is not already in their library. Returns candidates that have NOT been judged '
          + 'for relevance — read the snippets and discard the ones that do not match. '
          + `At most ${MAX_SEARCHES_PER_TURN} searches per message, and each one takes about `
          + '20 seconds, so make the query count rather than guessing twice.',
        parameters: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description:
                'What to look for, as you would type it into a search engine. Include the '
                + 'author, the form (essay, paper, chapter) or the words "full text" when those '
                + 'are what distinguishes a readable source from a page about it.',
            },
          },
          required: ['query'],
          additionalProperties: false,
        },
      },
    })
  }

  if (opts.canAdd) {
    tools.push({
      type: 'function',
      function: {
        name: PROPOSE_TOOL,
        description:
          'Offer the reader a text to add to their library. This does NOT add it: it draws a '
          + 'button they can press. Say so when you mention it — never tell them it is already '
          + 'there. Call it once for EVERY text you list or recommend, so each has its button. '
          + 'Only give a URL that leads to the text ITSELF, not a review of it, a bookshop '
          + 'listing or a search results page. Without one, leave url out and give the author: '
          + 'a free copy is looked up for you.',
        parameters: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: 'The http(s) address of the text itself. Leave out if you do not have one; never guess.',
            },
            author: { type: 'string', description: 'Who wrote it, or the site it is from. A copy cannot be looked up without this.' },
            title: { type: 'string', description: 'What the book should be called in the library.' },
            why: {
              type: 'string',
              description:
                'One sentence on why this one, for the reader to judge. Say what it is and how '
                + 'it bears on what they asked or on what they already have.',
            },
            contentType: {
              type: 'string',
              enum: [...ADDABLE_TYPES],
              description: 'How it should be read. Governs which reader tools are offered.',
            },
          },
          required: ['title', 'author', 'why', 'contentType'],
          additionalProperties: false,
        },
      },
    })
  }

  return tools.length ? tools : undefined
}

/**
 * The section of the system prompt that governs both tools.
 *
 * Written as a boundary rather than an advertisement, for the same reason
 * `describeSurfaces` ends with its rule: a model that has just been handed a
 * search tool and a library write will use both on a question that wanted
 * neither.
 */
export function describeAcquisition(opts: { canSearch: boolean; canAdd: boolean }): string {
  if (!opts.canSearch && !opts.canAdd) return ''

  const lines: string[] = ['FINDING NEW MATERIAL.']

  if (opts.canSearch) {
    lines.push(
      `You can search the public web with ${SEARCH_TOOL}. Do it when they ask for something `
      + 'their library does not have, or when answering honestly needs a text neither of you '
      + 'has. Do not search to check something you already know, and do not search their own '
      + 'books — those are in the context above.',
      '',
      'THE SEARCH CANNOT FAIL, WHICH IS ITS PROBLEM. It returns ten results for a query made of '
      + 'nonsense words, so getting results back is not evidence that the thing exists. Read '
      + 'each snippet and say plainly when nothing it returned is what they asked for. "I '
      + 'searched and found nothing that is really about this" is a good answer. Describing a '
      + 'near-miss as though it were a hit is not.',
    )
  }

  if (opts.canAdd) {
    lines.push(
      '',
      `You can offer to put a text in their library with ${PROPOSE_TOOL}. It draws a button; `
      + 'pressing it is theirs. So write "I can add this if you want it" and never "I have '
      + 'added it" — the second is false at the moment you say it.',
      '',
      'EVERY TEXT YOU LIST GETS A BUTTON. Whenever you list or recommend things to read that are '
      + `not already on their shelf, call ${PROPOSE_TOOL} for each one, including those you have `
      + 'no link for: leave the url out, give the author, and a free copy is looked up. You do '
      + 'not need to search first for a well-known book. If none is found the card says so and '
      + 'offers other ways to get it, so in-copyright books belong in the list too.',
      '',
      'Only give a URL that leads to the text itself: a Gutenberg or archive copy, a paper, '
      + 'an article, a wiki page. Not a bookshop, not a review, not a search page, not a '
      + 'paywall you cannot see behind. If the best you can find is a page ABOUT the text, say '
      + 'that and leave the url out.',
      '',
      'ASKED FOR A SEQUENCE, GIVE A SEQUENCE. "Pull together a reading sequence on X" wants '
      + 'several texts in an ORDER, not a pile: call the tool once per text in reading order, '
      + 'and in your answer say what each one needs you to have read first and what it adds. '
      + 'Use what is already in their library as the starting point where it belongs there — a '
      + 'sequence that begins with a book they have read is a better sequence, and you can see '
      + 'which those are. For anything else, one or two is a recommendation and six is a dump.',
      '',
      `You can offer at most ${MAX_PROPOSALS} per message, so do not promise a longer list than `
      + 'that — the ones past the limit are refused and the reader sees no button for them. '
      + 'If the sequence is genuinely longer, give the first few and say what comes after.',
    )
  } else if (opts.canSearch) {
    lines.push(
      '',
      'You cannot add anything from here. When something is worth having, give them the link '
      + 'and point at [Upload](/upload), which takes a URL.',
    )
  }

  return lines.join('\n')
}

/**
 * The tool result, as the model sees it.
 *
 * Split out from `runSearch` so the wording can be asserted without a network
 * call — the warning is the part that does the work, and a test that could only
 * reach it through `s.jina.ai` would never run.
 */
export function renderResults(query: string, results: SearchResult[]): string {
  if (!results.length) {
    return `Searched for "${query}". The provider returned nothing at all, which is rare `
      + 'enough to be worth saying to them plainly.'
  }

  const body = results.map((r, i) =>
    `${i + 1}. ${r.title}\n   ${r.url}\n   ${r.snippet || '(no snippet)'}`
  ).join('\n')

  return [
    `Searched for "${query}". ${results.length} candidate${results.length === 1 ? '' : 's'}, `
    + 'UNJUDGED — this provider returns a full page of results for a query made of invented '
    + 'words, so treat every one of these as a claim to check against the snippet rather than '
    + 'as a find. Discard the ones that are about the subject rather than being a text to read.',
    '',
    body,
  ].join('\n')
}

/**
 * A model's proposal, checked before it can reach the reader as a button.
 *
 * Returns null for anything that cannot be honoured. Every rejection here is a
 * thing that was observed somewhere in this codebase or follows directly from
 * one:
 *
 *  - A non-http(s) URL cannot be fetched by /api/fetch-url, so the button would
 *    fail on press. `websearch.ts` drops these at the source for the same
 *    reason; this is the second half of that, because a model can invent a URL
 *    that was never in any search result.
 *  - An untitled book is a row the library renders as a blank card.
 *  - A content type outside `ADDABLE_TYPES` is one the books table or the
 *    reader cannot honour.
 *  - A URL or a title already in the library is a duplicate the reader would
 *    have to delete. The dedupe is against what the CLIENT sent, which is the
 *    shelf it is looking at — the same list the prompt was built from.
 *
 * Both url and title are checked, because neither catches what the other does.
 * The same public-domain text is served from a dozen addresses, so a url match
 * misses the copy somebody already has; and a reader can rename a book to
 * anything, so a title match misses the one they renamed. Each is cheap and
 * they fail in opposite directions.
 */
export function normaliseProposal(
  raw: unknown,
  opts: { have?: string[]; haveTitles?: string[] } = {},
): ProposedAddition | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>

  const url = typeof r.url === 'string' ? r.url.trim() : ''
  if (url && !/^https?:\/\/\S+$/i.test(url)) return null

  const title = typeof r.title === 'string' ? r.title.trim().slice(0, 200) : ''
  if (!title) return null

  const type = typeof r.contentType === 'string' ? r.contentType : ''
  if (!(ADDABLE_TYPES as readonly string[]).includes(type)) return null

  if ((opts.have ?? []).some(h => sameUrl(h, url))) return null
  if ((opts.haveTitles ?? []).some(h => sameTitle(h, title))) return null

  return {
    url,
    title,
    ...(typeof r.author === 'string' && r.author.trim()
      ? { author: r.author.trim().slice(0, 120) } : {}),
    why: typeof r.why === 'string' ? r.why.trim().slice(0, 400) : '',
    contentType: type as ContentType,
  }
}

/**
 * Two URLs that mean the same page.
 *
 * Deliberately shallow — scheme, `www.`, a trailing slash and the fragment,
 * which are the four ways the same article comes back from a search engine
 * spelled differently. It is NOT the canonicaliser in lib/suggest/normalize.ts:
 * that one strips tracking parameters and is right for a feed item, whereas a
 * query string here is as likely to BE the document (`?id=`, `?v=`) as to be
 * noise. Over-matching would silently refuse to offer a text the reader does
 * not have, which is worse than offering a near-duplicate they can decline.
 */
function sameUrl(a: string, b: string): boolean {
  const key = (u: string) => u.trim().toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/#.*$/, '')
    .replace(/\/+$/, '')
  return key(a) === key(b) && !!key(a)
}

/**
 * Two titles for the same book.
 *
 * Case, punctuation and a leading article, which is the whole of what differs
 * between "The Iliad" and "Iliad, The" as two sources spell it. Nothing
 * cleverer: a fuzzy match here would refuse to offer a different book by the
 * same author, and being unable to offer something is the failure the reader
 * cannot see or correct.
 */
function sameTitle(a: string, b: string): boolean {
  const key = (t: string) => t.trim().toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/^(the|a|an) +/, '')
    .replace(/ +/g, ' ')
    .trim()
  return key(a) === key(b) && !!key(a)
}

/**
 * Everything the model proposed this turn, cleaned and capped.
 *
 * The cap is a cap and not a silent truncation: the count that was dropped is
 * returned so the route can tell the model, which is the only way the prose it
 * writes can agree with the buttons the reader sees.
 */
export function collectProposals(
  raws: unknown[],
  opts: { have?: string[]; haveTitles?: string[] } = {},
): { additions: ProposedAddition[]; dropped: number } {
  const additions: ProposedAddition[] = []
  let dropped = 0

  for (const raw of raws) {
    const ok = normaliseProposal(raw, {
      // Grown as the loop accepts, so two spellings of one text inside a single
      // message are caught. The same bug the suggest adopt route had, where a
      // map seeded once and never updated reported the second spelling as new.
      have: [...(opts.have ?? []), ...additions.map(a => a.url)],
      haveTitles: [...(opts.haveTitles ?? []), ...additions.map(a => a.title)],
    })
    if (!ok) { dropped++; continue }
    if (additions.length >= MAX_PROPOSALS) { dropped++; continue }
    additions.push(ok)
  }

  return { additions, dropped }
}

/**
 * Does this answer tell the reader to press something?
 *
 * Used by the route to decide whether an answer that offered NOTHING needs
 * saying again — see the correction pass there for the live turn that made it
 * necessary, where the librarian wrote "buttons below" having never called the
 * tool.
 *
 * A bare `click` is deliberately absent. "Click the Wikipedia link" is ordinary
 * prose about a link in the answer itself, and matching it would spend a
 * correction call on a turn that said nothing untrue. The same goes for "add" on
 * its own, which appears in every sentence about adding things to a library in
 * general.
 *
 * This is a TRIGGER and not a guard, which is the only reason a pattern match is
 * acceptable here at all: a false positive costs one short model call that
 * restates a true answer, and a false negative leaves today's behaviour. What
 * enforces the invariant is the correction itself, which is handed the fact.
 */
export function claimsAButton(text: string): boolean {
  return /\bbuttons?\b|\bpress (?:it|them|that)\b|\bcards?\b[^.\n]{0,40}\bon (?:your |the )?screen\b|\bclick (?:it|them|below|to add)|\badd (?:it|them|these|those)\b/i
    .test(text ?? '')
}

/*
 * ── EVERYTHING ABOVE THIS LINE IS PURE ───────────────────────────────────
 *
 * And it is arranged that way on purpose: tests/librarian-logic.mjs compiles
 * the slice from `const ADDABLE_TYPES` down to `export async function
 * runSearch` and exercises it directly, the same trick the gating tests play on
 * context.ts. The warnings in `describeAcquisition` and `renderResults` are the
 * whole safety argument of this feature, and a test that could only reach them
 * through a live `s.jina.ai` query — 23 seconds and real money — would never be
 * run and so would never catch their deletion.
 *
 * So anything below needs the network, and the marker is load-bearing. Moving
 * `runSearch` makes the harness fail loudly rather than test a stale copy.
 */

/**
 * Run one search and render it for the model.
 *
 * Returns prose rather than JSON because that is what goes back as the tool
 * result, and because the warning has to travel WITH the results. A bare array
 * of ten plausible-looking titles is the input that produces a confident
 * recommendation; the same array under a sentence saying it is unjudged is not.
 *
 * A provider failure comes back as a sentence, not an exception. The librarian
 * saying "the search did not answer" is a true and useful turn; a 500 on the
 * chat message is neither, and the rest of the context — their books, their
 * feed, their practice — is still there to answer from.
 */
export async function runSearch(
  userId: string,
  rawQuery: string,
  /**
   * How many candidates came back, for a caller showing the reader progress.
   *
   * Called from inside, after the provider answers and before the results are
   * rendered, so the number reported is the number the model is about to be
   * handed — there is no second count anywhere that could disagree with it.
   * Not called at all when the search did not run, which is why the route says
   * nothing rather than "0 results" in that case: no search and an empty
   * search are different facts and only one of them is about the web.
   */
  onResults?: (count: number) => void,
): Promise<string> {
  const query = (rawQuery ?? '').trim()
  if (!query) return 'No query was given, so no search was made.'

  let results: SearchResult[]
  try {
    results = await search(userId, query)
  } catch (e) {
    if (e instanceof SearchUnavailable) {
      /*
       * THE PROVIDER'S REASON GOES TO THE LOG, NOT INTO THE ANSWER.
       *
       * It used to be interpolated into the tool result, and a tool result is
       * reader-facing by one short hop — the model writes its answer from it.
       * Observed live on 2026-12-13, when the Jina account ran out of credit
       * mid-session: the librarian told the reader, accurately and uselessly,
       * that the search failed because of an "account balance". Whose? Theirs,
       * as far as anyone reading it can tell. It is the operator's, it is not
       * their problem, and it is not information they can act on.
       *
       * The model is still told the truth — that it could not look and must not
       * answer as though it had — which is the part that governs what it says.
       * The diagnosable half stays where the person who can fix it will look.
       */
      console.error('[librarian] web search unavailable:', e.message)
      return 'The web search did not run — it is unavailable right now. Tell them you could '
        + 'not look, plainly and without a reason they cannot act on, and answer from what you '
        + 'already have rather than as though you had searched.'
    }
    throw e
  }

  onResults?.(results.length)
  return renderResults(query, results)
}

/**
 * What is already on this reader's shelf, read from the server.
 *
 * ── THE HOLE THIS CLOSES ──────────────────────────────────────────────────
 *
 * The duplicate check has always run against the book list the CLIENT sent —
 * and `LibrarianDock` sends `books: []`, on purpose and for a good reason: it
 * is mounted by the root layout on every page, and fetching the whole library
 * so that a closed button could be opened would be a read per page view for a
 * feature most of them never use.
 *
 * The consequence was that from the dock the dedupe could not run at all. Not
 * "ran badly" — did not run. The librarian would cheerfully offer a reader a
 * text already sitting in their library, every time, and the only thing
 * stopping it was the reader recognising the title.
 *
 * The route already knows the user id. One indexed query answers the question
 * properly, and it answers it better than the client ever could: the drawer's
 * list is what it happened to have rendered, which may be capped or filtered,
 * while this is the shelf.
 *
 * ── TRASHED BOOKS ARE NOT ON THE SHELF ────────────────────────────────────
 *
 * `deleted_at` is excluded deliberately. Someone who threw a text away and is
 * now asking for something like it should be offered it again — refusing on
 * the grounds that they used to own it would be the dedupe second-guessing a
 * decision they already made.
 *
 * ── THE EXPLICIT user_id IS THE ACCESS CONTROL ────────────────────────────
 *
 * This runs under the service-role client, where RLS is off and `auth.uid()`
 * is null. The filter in the query is not an optimisation; it is the only
 * thing standing between this and every reader's library. Same rule, and the
 * same reason, as `match_books(match_user_id, …)` in lib/librarian/run.ts.
 */
export async function loadShelf(userId: string): Promise<{
  urls: string[]; titles: string[]; books: { id: number; title: string }[]
}> {
  const empty = { urls: [], titles: [], books: [] }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key || !userId) return empty

  try {
    const { createClient } = await import('@supabase/supabase-js')
    const { serverData } = await import('@/lib/supabaseSchema')
    const db = createClient(url, key, {
      ...serverData,
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { data, error } = await db
      .from('books')
      .select('id, title, source_url')
      .eq('user_id', userId)
      .is('deleted_at', null)
      // A cap so one enormous library cannot make a chat turn slow. Dedupe
      // degrades gracefully past it — the worst case is the behaviour that
      // existed before this function did.
      .limit(2000)
    if (error) throw error

    const rows = data ?? []
    return {
      urls: rows.map(r => r.source_url).filter((u): u is string => !!u),
      titles: rows.map(r => r.title).filter((t): t is string => !!t),
      books: rows.filter(r => !!r.title).map(r => ({ id: r.id as number, title: r.title as string })),
    }
  } catch (e) {
    /*
     * A failed shelf read must not fail the chat turn. The cost of returning
     * nothing is one duplicate offer the reader can decline; the cost of
     * throwing is a librarian that stops answering because a dedupe query
     * timed out.
     */
    console.error('[librarian] could not read the shelf for dedupe:', e)
    return empty
  }
}
