import { createHash, randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { computePageBreaks, DEFAULT_CHAR_PAGE_LENGTH, parseToc } from '@/components/reader/textPipeline'
import { logProviderCall } from '@/lib/apiCost'
import { MARKUP } from '@/lib/apiQuota'
import { MATHEMATICS } from '@/lib/concepts/atlas'
import { conceptHref } from '@/lib/concepts/offerings'
import { practisableConcepts } from '@/lib/concepts/tasks'
import { serverData } from '@/lib/supabaseSchema'
import { splitPassages, type Passage } from './passages'
import {
  draft, fingerprint, parseReply, parseWords, readItems, settle, shortlist, type AtlasEntry, type Held, type Item, type Turned,
} from './proposals'
import { criticPrompt, extractPrompt, PROMPT_VERSION, reconcilePrompt } from './prompts'
import { readingSections, sectionAt } from './sections'

/**
 * Reading one chapter: find, place, doubt, and write down what is left.
 *
 * A Worker is stopped at 50 outside requests, database reads and model calls
 * included. This makes about 25, and 40 if every model call has to be retried.
 * Work after the response is not safe either, so the caller holds the request
 * open for the whole of it.
 *
 * Every model reply is saved under a digest of its prompt. A reading that was cut
 * off is simply run again from the top: what is saved is not asked for twice, and
 * a prompt that has changed, because the reader's map has, is a different digest.
 * supabase/setup/93_knowledge_queue.sql has the rules for who may write.
 */

export const KNOWLEDGE_MODEL = process.env.KNOWLEDGE_MODEL || 'anthropic/claude-haiku-5.5'
const CHUNK = 10_000
/** A run nobody has touched for this long was cut off, not slow. */
export const STALE_MS = 3 * 60_000

export const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 32)

export function db() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { ...serverData, auth: { persistSession: false, autoRefreshToken: false } },
  )
}

/** Something to tell the reader, as opposed to something that broke. */
export class IngestError extends Error {
  constructor(message: string, readonly status = 400, readonly charged = 0) { super(message) }
}
/** Someone else has this reading now, or it was called off. Nothing to tell anyone. */
export class Lapsed extends Error {}

export type Step = 'extract' | 'reconcile' | 'check' | 'connect' | 'doubt' | 'companion' | 'compare' | 'reconsider' | 'map' | 'opener' | 'answer'
const DOING: Record<Step, string> = { extract: 'reading', reconcile: 'comparing', check: 'checking', connect: 'looking for connections', doubt: 'checking them',
  companion: 'your companion was reading', compare: 'comparing what you wrote', reconsider: 'your companion was thinking', map: 'your companion was drawing its map', opener: 'thinking of a question', answer: 'answering you' }
export interface Prompt { system: string; user: string }
type Reply = Record<string, unknown>
/** Whoever answers: the online model, or the reader's own computer. `charged` is in dollars, to them. */
export type Answer = (step: Step, prompt: Prompt, key: string) => Promise<{ reply: Reply; charged: number }>

/** The answers have to come from elsewhere. These are the questions. */
export class Waiting extends Error {
  constructor(readonly prompts: ({ key: string; step: Step } & Prompt)[]) { super('waiting for answers') }
}

export const online = (userId: string): Answer => async (step, prompt) => {
  const key = process.env.OPENROUTER_API_KEY
  if (!key) throw new IngestError('No AI service is set up.', 500)
  let last = 'no answer'
  let charged = 0
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: KNOWLEDGE_MODEL, max_tokens: 6_000, temperature: 0.2, usage: { include: true },
          messages: [{ role: 'system', content: prompt.system }, { role: 'user', content: prompt.user }],
        }),
        signal: AbortSignal.timeout(90_000),
      })
      if (!res.ok) { last = `the AI service answered ${res.status}`; continue }
      const data = await res.json()
      const { usd } = await logProviderCall(userId, data, { model: KNOWLEDGE_MODEL, endpoint: `knowledge-${step}` })
      charged += usd * MARKUP
      const said = data?.choices?.[0]
      // Words that stop half way read as an answer. JSON that does is caught by the parser.
      if (step === 'answer' && said?.finish_reason === 'length') { last = 'the answer was cut off'; continue }
      const reply = (step === 'answer' ? parseWords : parseReply)(said?.message?.content ?? '')
      if (reply) return { reply, charged }
      last = 'the answer could not be read'
    } catch (e) {
      last = (e as Error)?.name === 'TimeoutError' ? 'the AI service took too long' : 'the AI service could not be reached'
    }
  }
  throw new IngestError(`Stopped while ${DOING[step]}: ${last}. Try again in a moment.`, 502, charged)
}

/** Split between passages, so nothing is quoted across a cut. */
function chunks(passages: Passage[]): Passage[][] {
  const total = passages.reduce((n, p) => n + p.text.length, 0)
  const each = total / Math.max(1, Math.ceil(total / CHUNK))
  const out: Passage[][] = [[]]
  let n = 0
  for (const p of passages) {
    if (n > 0 && n + p.text.length / 2 > each * out.length) out.push([])
    out[out.length - 1].push(p)
    n += p.text.length
  }
  return out.filter(c => c.length)
}

function atlasEntries(): AtlasEntry[] {
  const ready = new Set(practisableConcepts(MATHEMATICS))
  return MATHEMATICS.concepts.map(c => ({
    id: c.id, name: c.name, summary: c.objectives[0]?.statement,
    href: ready.has(c.id) ? conceptHref({ id: c.id, practisable: true }) : undefined,
  }))
}

export async function openBook(userId: string, bookId: number) {
  const supabase = db()
  const { data: book } = await supabase.from('books')
    .select('id, title, file_path, char_page_length, content_type')
    .eq('id', bookId).eq('user_id', userId).is('deleted_at', null).maybeSingle()
  if (!book?.file_path) throw new IngestError('That book is not in your library.', 404)
  const { data: blob } = await supabase.storage.from('books').download(book.file_path)
  if (!blob) throw new IngestError('The text of this book could not be opened.', 502)
  const text = await blob.text()
  return {
    title: book.title as string, chat: book.content_type === 'chat_book', filePath: book.file_path as string, text,
    breaks: computePageBreaks(text, book.char_page_length ?? DEFAULT_CHAR_PAGE_LENGTH),
  }
}
export type OpenBook = Awaited<ReturnType<typeof openBook>>
export const sectionsOf = (b: OpenBook) => readingSections(parseToc(b.text, b.breaks), b.breaks, b.text.length)

export interface Stretch { title: string; start: number; end: number }

/** Reading the chapter a page is in, now, while the reader waits. */
export function analyzeSection(opts: {
  userId: string; bookId: number; page: number; again?: boolean | 'links'
  onStatus: (text: string) => void
}): Promise<{ ingestionId: string }> {
  return readStretch({
    ...opts, model: KNOWLEDGE_MODEL, token: randomUUID(), answer: online(opts.userId),
    find: book => sectionAt(sectionsOf(book), opts.page),
  })
}

/** How long a queued chapter is held for: longer than any one model call can take, tried twice. */
export const LEASE_SECONDS = 300

export async function readStretch(opts: {
  userId: string; bookId: number; model: string
  /** Names this run. The one that last took the reading is the only one that can write to it. */
  token: string
  answer: Answer
  find: (book: OpenBook) => Stretch | null
  /** true: read it afresh. 'links': keep the ideas found before, and only place them again. */
  again?: boolean | 'links'
  /** The place in a queue this is for. */
  item?: string
  onStatus?: (text: string) => void
}): Promise<{ ingestionId: string }> {
  const { userId, bookId, model, token, item } = opts
  const onStatus = opts.onStatus ?? (() => {})
  const supabase = db()

  onStatus('Opening the text…')
  const book = await openBook(userId, bookId)
  const { text, breaks } = book
  const section = opts.find(book)
  if (!section) throw new IngestError('There is no text here to read.')
  const passages = splitPassages(text, section.start, section.end, breaks)
  if (!passages.length) throw new IngestError('There is no text on these pages, only pictures or blanks.')
  const pageOf = (offset: number) => Math.max(1, breaks.filter(b => b <= offset).length)
  const [startPage, endPage] = [pageOf(section.start), pageOf(section.end - 1)]
  const contentHash = sha(text.slice(section.start, section.end))

  // ── One row per reading of this text by this model with these prompts ───
  const { data: runs, error: unread } = await supabase.from('knowledge_ingestions')
    .select('id, run, status, extraction, replies, run_token, updated_at')
    .eq('user_id', userId).eq('book_id', bookId).eq('start_offset', section.start)
    .eq('content_hash', contentHash).eq('model', model).eq('prompt_version', PROMPT_VERSION)
    .order('run', { ascending: false }).limit(1)
  if (unread) throw new Error(`could not look for earlier readings: ${unread.message}`)
  const prior = runs?.[0]
  const mine = prior?.status === 'running' && prior.run_token === token
  if (prior?.status === 'running' && !mine && Date.now() - Date.parse(prior.updated_at) < STALE_MS) {
    throw new IngestError('This is already being read.', 409)
  }
  if (prior?.status === 'ready' && !opts.again) return { ingestionId: prior.id }
  const resumed = prior && prior.status !== 'ready' ? prior : null

  let id: string
  if (mine) {
    id = prior!.id
  } else if (resumed) {
    // Only if nobody has touched it since it was looked at, so one of two wins.
    const { data, error } = await supabase.from('knowledge_ingestions')
      .update({ status: 'running', note: null, run_token: token, updated_at: new Date().toISOString() })
      .eq('id', resumed.id).eq('user_id', userId).eq('updated_at', resumed.updated_at).select('id')
    if (error) throw new Error(`could not start: ${error.message}`)
    if (!data?.length) throw new IngestError('This is already being read.', 409)
    id = resumed.id
  } else {
    const { data, error } = await supabase.from('knowledge_ingestions').insert({
      user_id: userId, book_id: bookId, section_title: section.title.slice(0, 300),
      start_page: startPage, end_page: endPage, start_offset: section.start,
      content_hash: contentHash, model, prompt_version: PROMPT_VERSION, run: (prior?.run ?? 0) + 1, run_token: token,
      ...(opts.again === 'links' && Array.isArray(prior?.extraction) ? { extraction: prior!.extraction } : {}),
    }).select('id').single()
    if (error?.code === '23505') throw new IngestError('This is already being read.', 409)
    if (error || !data) throw new Error(`could not start: ${error?.message}`)
    id = data.id
  }

  const saved = (resumed?.replies ?? {}) as Record<string, Reply>
  const ask = async (step: Step, prompt: Prompt): Promise<Reply> => {
    const key = sha(`${step}\n${prompt.system}\n${prompt.user}`)
    if (saved[key]) return saved[key]
    try {
      const { reply, charged } = await opts.answer(step, prompt, key)
      const save = () => supabase.rpc('knowledge_checkpoint', {
        p_ingestion: id, p_token: token, p_key: key, p_reply: reply,
        p_item: item ?? null, p_seconds: LEASE_SECONDS, p_spent: charged,
      })
      let { data: ours, error } = await save()
      // It has been paid for, so one failure to save it is not the end of it.
      if (error) ({ data: ours, error } = await save())
      if (error) throw new Error(`could not save an answer: ${error.message}`)
      if (!ours) throw new Lapsed()
      return reply
    } catch (e) {
      // It cost something and gave nothing. The queue's budget still has to know.
      if (item && e instanceof IngestError && e.charged > 0) {
        await supabase.rpc('knowledge_batch_beat', { p_item: item, p_lease: token, p_seconds: LEASE_SECONDS, p_spent: e.charged })
      }
      throw e
    }
  }
  /** All of them, even if one fails, so that every answer paid for is saved. */
  const askAll = async (step: Step, prompts: Prompt[]): Promise<Reply[]> => {
    const done = await Promise.allSettled(prompts.map(p => ask(step, p)))
    const wrong = done.flatMap(d => (d.status === 'rejected' ? [d.reason] : []))
    const waiting = wrong.filter((e): e is Waiting => e instanceof Waiting)
    if (wrong.length) throw wrong.find(e => !(e instanceof Waiting)) ?? new Waiting(waiting.flatMap(w => w.prompts))
    return done.map(d => (d as PromiseFulfilledResult<Reply>).value)
  }
  const publish = async (rows: object[], observation: string | null) => {
    const call = () => supabase.rpc('knowledge_publish', {
      p_ingestion: id, p_token: token, p_file_path: book.filePath, p_rows: rows, p_observation: observation,
      p_note: rows.length ? null : 'There is nothing here that seemed worth keeping.', p_item: item ?? null,
    })
    let { data, error } = await call()
    // The answer may have been lost and not the work. Asking again is safe.
    if (error) ({ data, error } = await call())
    if (error) throw new Error(`could not save the ideas: ${error.message}`)
    if (data === 'book gone') throw new IngestError('That book is not in your library.', 404)
    if (data !== 'ready') throw new Lapsed()
    return { ingestionId: id }
  }

  try {
    // ── 1. What is in it. Told nothing about the reader's map. ────────────
    let items = Array.isArray(resumed?.extraction) ? resumed!.extraction as Item[]
      : opts.again === 'links' && Array.isArray(prior?.extraction) ? prior!.extraction as Item[] : null
    if (!items) {
      const parts = chunks(passages)
      onStatus(startPage === endPage ? `Reading page ${startPage}…` : `Reading pages ${startPage}–${endPage}…`)
      const replies = await askAll('extract', parts.map(p => extractPrompt(book.title, section.title, p, parts.length > 1 ? 9 : 14, book.chat)))
      items = readItems(replies, passages, sha)
      const { error } = await supabase.from('knowledge_ingestions')
        .update({ extraction: items, updated_at: new Date().toISOString() }).eq('id', id).eq('run_token', token)
      if (error) throw new Error(`could not save: ${error.message}`)
    }
    if (!items.length) return await publish([], null)

    // ── 2. How it fits. ───────────────────────────────────────────────────
    onStatus(`Found ${items.length} ideas. Comparing them with what you know…`)
    const atlas = shortlist(items, atlasEntries(), a => a.name, 25)
    // Ranked over the whole map before it is cut. A small one is shown whole, so
    // an idea under a different name is caught.
    const [{ data: entities, error }, { data: rejected, error: unknown }] = await Promise.all([
      supabase.rpc('knowledge_candidates', {
        p_user: userId, p_text: items.map(i => `${i.title}. ${i.description}`).join('\n'),
        p_concepts: atlas.map(a => a.id), p_book: bookId, p_max: 120,
      }),
      supabase.from('knowledge_proposals').select('subject_key, reject_reason, fingerprint')
        .eq('user_id', userId).eq('status', 'rejected').order('reviewed_at', { ascending: false }).limit(500),
    ])
    if (error || unknown) throw new Error(`could not read your map: ${(error ?? unknown)!.message}`)
    const held = (entities ?? []) as Held[]
    const turned = (rejected ?? []) as Turned[]
    const near = shortlist(items, turned, t => t.subject_key, 20)
    const [placed] = await askAll('reconcile', [reconcilePrompt(book.title, items, held, atlas, near, passages)])
    const { drafts: found, ids } = draft({ items, reply: placed, held, atlas, turned, passages, hash: sha, newId: randomUUID })
    // Asked by fingerprint and not read from the list above, which stops at 500.
    const marks = new Map(found.map(d => [ids.get(d.ref)!, fingerprint(d, sha)]))
    const { data: before, error: failed } = found.length
      ? await supabase.from('knowledge_proposals').select('fingerprint')
        .eq('user_id', userId).eq('status', 'rejected').in('fingerprint', [...new Set(marks.values())])
      : { data: [], error: null }
    if (failed) throw new Error(`could not read what was turned down: ${failed.message}`)
    const no = new Set((before ?? []).map(b => b.fingerprint as string))
    const drafts = found.filter(d => !no.has(marks.get(ids.get(d.ref)!)!))

    // ── 3. Whether to believe it. ─────────────────────────────────────────
    onStatus('Checking each one against the text…')
    const [judged] = drafts.length ? await askAll('check', [criticPrompt(book.title, drafts, passages, held)]) : [null]
    const rows = settle(drafts, ids, judged).map(r => ({ ...r, fingerprint: marks.get(r.id) }))
    return await publish(rows, typeof judged?.observation === 'string' ? judged.observation.slice(0, 600) : null)
  } catch (e) {
    if (e instanceof Waiting || e instanceof Lapsed) throw e
    const note = e instanceof IngestError ? e.message : 'Something went wrong while reading. Try again.'
    if (!(e instanceof IngestError)) console.error('[knowledge]', (e as Error)?.message)
    await supabase.from('knowledge_ingestions').update({ status: 'failed', note, updated_at: new Date().toISOString() })
      .eq('id', id).eq('run_token', token).eq('status', 'running')
    throw e
  }
}
