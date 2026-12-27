import { authedFetch } from '@/lib/authedFetch'
import type { Offer } from '@/lib/librarian/offers'
import type { Proposal } from '@/components/librarian/AddProposal'

/**
 * One librarian turn, read as it happens.
 *
 * ── WHAT THIS IS FOR ──────────────────────────────────────────────────────
 *
 * A turn that searches is not a chat turn. It can be four model rounds, two
 * `s.jina.ai` queries at about twenty seconds each and a correction pass, and
 * until this existed all three surfaces showed the same thing throughout: a
 * spinner. "Pull together a reading sequence on X" is the request the feature
 * was built for and the request that waits longest, and a minute of unexplained
 * spinner reads as a hang — people reload, and a reload costs the whole turn,
 * including the paid searches.
 *
 * So the route streams what it is doing (`stream: true`, NDJSON) and this reads
 * it. `onStatus` gets a short sentence; `onProposal` gets each card the moment
 * the librarian commits to it, so the answer starts arriving before the prose
 * is written.
 *
 * ── IT LIVES HERE BECAUSE THREE SURFACES NEEDED IT ────────────────────────
 *
 * `MetaDrawer`, `LibrarianDock` and `PageSidebar` all post to this route, and
 * before this they each had their own copy of request-then-read-the-json. Three
 * copies of a loop that has to get stream framing, the non-streaming fallback
 * and the error shape right is three chances to get one of them wrong — and the
 * one that went wrong would do so silently, since a dropped status line looks
 * exactly like a turn that had nothing to report.
 *
 * ── THE FALLBACK IS NOT DECORATION ────────────────────────────────────────
 *
 * A deployed worker and a deployed client are two artefacts and they are not
 * swapped at the same instant. A client that asks for a stream can reach a
 * route that has never heard of one, and that route answers a perfectly good
 * JSON body. So the content type decides how to read the answer, not the flag
 * that was sent — and a reader on the old worker gets the librarian they had
 * yesterday rather than an error. The same reasoning as the tool-less retry
 * inside the route itself.
 */

export interface LibrarianAnswer {
  content: string
  additions: Proposal[]
  /** Flashcards and feeds, each waiting on its button. */
  offers: Offer[]
}

export interface LibrarianStreamOptions {
  /** A short sentence about what is happening right now. Replaces the last. */
  onStatus?: (text: string) => void
  /** A card, the moment the librarian commits to it rather than at the end. */
  onProposal?: (proposal: Proposal) => void
  /**
   * Abort the turn.
   *
   * Aborting closes the connection, and the route checks `req.signal` between
   * rounds and before each search — so this stops the SPENDING, not just the
   * waiting. A turn that has been told to stop does not make its second
   * twenty-second search.
   */
  signal?: AbortSignal
}

/**
 * The turn was stopped by the reader, not by anything going wrong.
 *
 * A distinct type because the two want opposite treatment in the UI: a failure
 * is an error message, and a cancellation is the absence of one. Callers that
 * do not care can still read `.message`.
 */
export class LibrarianCancelled extends Error {
  constructor() {
    super('Stopped.')
    this.name = 'LibrarianCancelled'
  }
}

/** One line of the route's progress stream. See `TurnEvent` there. */
type TurnEvent =
  | { type: 'status'; text?: string }
  | { type: 'addition'; proposal?: Proposal }
  | { type: 'done'; content?: string; additions?: Proposal[]; offers?: Offer[] }
  | { type: 'error'; error?: string }

const ENDPOINT = '/api/library-chat'

/**
 * Ask the librarian, reporting progress as it goes.
 *
 * Resolves with the finished answer. Throws on an error from either the
 * transport or the turn — callers already have an error surface and a message
 * in the chat log reads better than a fake assistant turn saying it failed.
 *
 * `body` is passed through verbatim apart from `stream`, so every field the
 * route takes (`books`, `concepts`, `canAdd`, `pathname`, `surface`, `reading`,
 * the model override) stays the caller's business. Typed loosely on purpose:
 * the three surfaces genuinely send different subsets, and a union of them
 * here would be a second copy of the route's own parameter list.
 */
export async function askLibrarian(
  body: Record<string, unknown>,
  opts: LibrarianStreamOptions = {},
): Promise<LibrarianAnswer> {
  let res: Response
  try {
    res = await authedFetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, stream: true }),
      signal: opts.signal,
    })
  } catch (e) {
    // An abort before the headers arrive surfaces here rather than in the read
    // loop below, and `fetch` reports it as a DOMException named AbortError
    // rather than as anything this module controls.
    if (opts.signal?.aborted || (e as Error)?.name === 'AbortError') throw new LibrarianCancelled()
    throw e
  }

  /*
   * A non-2xx is JSON on both paths — the route answers 400/429/500 as a plain
   * body and keeps the stream for the 200 case, precisely so this branch does
   * not have to parse a stream to find out it failed.
   */
  if (!res.ok) {
    const data = await res.json().catch(() => ({})) as { error?: string }
    throw new Error(data.error || `The librarian returned ${res.status}.`)
  }

  const isStream = (res.headers.get('content-type') ?? '').includes('ndjson')
  if (!isStream || !res.body) {
    const data = await res.json().catch(() => ({})) as { content?: string; additions?: Proposal[]; offers?: Offer[]; error?: string }
    if (data.error) throw new Error(data.error)
    return { content: data.content ?? '', additions: data.additions ?? [], offers: data.offers ?? [] }
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let answer: LibrarianAnswer | null = null
  let failure: string | null = null

  /**
   * One line, if it parses.
   *
   * A line that does not parse is skipped rather than thrown on. The framing
   * is one object per line and nothing in this app writes a partial one, but
   * the cost of being wrong about that runs entirely one way: skipping a line
   * loses a status update nobody will miss, while throwing loses an answer
   * that has already been paid for.
   */
  const handle = (line: string) => {
    const trimmed = line.trim()
    if (!trimmed) return
    let event: TurnEvent
    try { event = JSON.parse(trimmed) } catch { return }
    if (event.type === 'status') {
      if (event.text) opts.onStatus?.(event.text)
    } else if (event.type === 'addition') {
      if (event.proposal?.title) opts.onProposal?.(event.proposal)
    } else if (event.type === 'done') {
      answer = { content: event.content ?? '', additions: event.additions ?? [], offers: event.offers ?? [] }
    } else if (event.type === 'error') {
      failure = event.error || 'The librarian could not answer.'
    }
  }

  for (;;) {
    let chunk: ReadableStreamReadResult<Uint8Array>
    try {
      chunk = await reader.read()
    } catch (e) {
      // The ordinary place an abort lands: mid-stream, with the socket closed
      // under us. Anything else is a real transport failure and is re-thrown.
      if (opts.signal?.aborted || (e as Error)?.name === 'AbortError') throw new LibrarianCancelled()
      throw e
    }
    const { done, value } = chunk
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    /*
     * The trailing fragment stays in the buffer. A chunk boundary falls in the
     * middle of a line often enough that parsing the tail as if it were whole
     * would drop roughly one event per chunk — and the event most likely to be
     * cut in half is `done`, because it is the longest.
     */
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) handle(line)
  }
  handle(buffer)

  if (failure) throw new Error(failure)
  /*
   * A stream that ended because the reader stopped it is a cancellation, not
   * the cut-off below. The distinction matters: one of them deserves an error
   * message in the thread and the other deserves silence.
   */
  if (opts.signal?.aborted && !answer) throw new LibrarianCancelled()
  if (!answer) {
    /*
     * The stream ended without saying how it went. The honest reading is that
     * the connection went away mid-turn, and an empty answer presented as a
     * successful one would be the worst of the available outcomes: the reader
     * would conclude the librarian had nothing to say.
     */
    throw new Error('The answer was cut off before it finished.')
  }
  return answer
}
