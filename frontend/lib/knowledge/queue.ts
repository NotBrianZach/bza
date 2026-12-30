import { createHash, randomBytes } from 'node:crypto'
import { RESERVE_RATE, MAX_BUDGET, suggestedBudget } from './estimate'
import {
  db, IngestError, KNOWLEDGE_MODEL, Lapsed, LEASE_SECONDS, online, openBook, readStretch, sectionsOf, sha, Waiting,
  type Answer,
} from './ingest'
import { pickChapter } from './library'
import { parseReply } from './proposals'
import { PROMPT_VERSION } from './prompts'
import type { Batch, BatchItem, BookQueueState } from './types'

/**
 * Reading the rest of a book, one chapter at a time.
 *
 * Only a reader pressing the button starts this. Each chapter is its own reading,
 * ready to review as soon as it is done. The rules are in
 * supabase/setup/93_knowledge_queue.sql; this calls them.
 */

const fail = (what: string, error: { message: string } | null) => { if (error) throw new Error(`${what}: ${error.message}`) }

// ── What the reader asks for ────────────────────────────────────────────────

/** Chapters with words in them that have not been read as they now stand. */
async function remaining(userId: string, bookId: number, from = 1, to = Infinity) {
  const book = await openBook(userId, bookId)
  const { data, error } = await db().from('knowledge_ingestions').select('start_offset, content_hash')
    .eq('user_id', userId).eq('book_id', bookId).eq('status', 'ready').eq('prompt_version', PROMPT_VERSION)
  fail('could not look for earlier readings', error)
  const read = new Set((data ?? []).map(r => `${r.start_offset} ${r.content_hash}`))
  const left = sectionsOf(book)
    .filter(s => s.endPage >= from && s.startPage <= to && book.text.slice(s.start, s.end).replace(/[^\p{L}]/gu, '').length >= 200)
    .map(s => ({ title: s.title.slice(0, 300), page: s.startPage, endPage: s.endPage, start: s.start, end: s.end, hash: sha(book.text.slice(s.start, s.end)) }))
    .filter(s => !read.has(`${s.start} ${s.hash}`))
  return { left, sourceHash: sha(book.text) }
}

export async function bookQueue(userId: string, bookId: number, withPlan: boolean): Promise<BookQueueState> {
  const supabase = db()
  const [batches, worker, plan] = await Promise.all([
    supabase.from('knowledge_batches').select('id, provider, budget, state, note, updated_at')
      .eq('user_id', userId).eq('book_id', bookId).order('created_at', { ascending: false }).limit(1),
    supabase.from('knowledge_workers').select('model, last_seen_at').eq('user_id', userId).maybeSingle(),
    withPlan ? remaining(userId, bookId) : null,
  ])
  fail('could not load the queue', batches.error ?? worker.error)
  const batch = (batches.data?.[0] ?? null) as Batch | null
  let items: BatchItem[] = []
  if (batch) {
    const { data, error } = await supabase.from('knowledge_batch_items')
      .select('id, section_title, start_page, state, attempt, next_try_at, spent, error').eq('batch_id', batch.id).order('position')
    fail('could not load the queue', error)
    items = (data ?? []) as BatchItem[]
  }
  return {
    batch, items, worker: worker.data as BookQueueState['worker'],
    ...(plan ? { left: { chapters: plan.left.length, characters: plan.left.reduce((n, s) => n + s.end - s.start, 0) } } : {}),
  }
}

export async function queueBook(userId: string, ask: { bookId: number; provider: 'cloud' | 'local'; budget: number; fromPage?: number; toPage?: number; only?: number }) {
  if (ask.provider === 'cloud' && !(ask.budget > 0 && ask.budget <= MAX_BUDGET)) {
    throw new IngestError(`Set a limit between $0.01 and $${MAX_BUDGET}.`)
  }
  const { left: all, sourceHash } = await remaining(userId, ask.bookId, ask.fromPage, ask.toPage)
  const left = ask.only === undefined ? all : all.filter(s => s.start === ask.only)
  if (!left.length) throw new IngestError('There is nothing left to read here.')
  const { data, error } = await db().rpc('knowledge_batch_create', {
    p_user: userId, p_book: ask.bookId, p_source_hash: sourceHash, p_provider: ask.provider, p_prompt_version: PROMPT_VERSION,
    p_budget: ask.provider === 'cloud' ? ask.budget : null, p_items: left.map(({ endPage: _, ...s }, position) => ({ position, ...s })),
  })
  if (error?.code === '23505') throw new IngestError('This book is already being read.', 409)
  fail('could not queue the book', error)
  return data as string
}

/** One chapter, for a first map from a whole library. Its limit is only what one chapter could cost. */
export async function queueOne(userId: string, bookId: number) {
  const [{ left }, { data: at, error }] = await Promise.all([
    remaining(userId, bookId), db().from('reading_progress').select('current_page').eq('user_id', userId).eq('book_id', bookId).maybeSingle(),
  ])
  fail('could not look for your place', error)
  const c = pickChapter(left, (at?.current_page as number | undefined) ?? null)
  if (!c) throw new IngestError('There is nothing left to read here.')
  return queueBook(userId, { bookId, provider: 'cloud', budget: suggestedBudget(c.end - c.start), only: c.start })
}

export async function changeQueue(userId: string, batch: string, action: 'pause' | 'resume' | 'retry' | 'cancel', budget?: number) {
  if (budget !== undefined && !(budget > 0 && budget <= MAX_BUDGET)) throw new IngestError(`Set a limit between $0.01 and $${MAX_BUDGET}.`)
  const { data, error } = await db().rpc('knowledge_batch_act', { p_user: userId, p_batch: batch, p_action: action, p_budget: budget ?? null })
  fail('could not change the queue', error)
  if (!data) throw new IngestError('That queue is not yours.', 404)
  return data as Batch['state']
}

// ── Reading one ─────────────────────────────────────────────────────────────

interface Claim { item: string; lease: string; user_id: string; book_id: number; start_offset: number; end_offset: number; section_hash: string; section_title: string }

async function claim(provider: 'cloud' | 'local', userId: string | null): Promise<Claim | null> {
  const { data, error } = await db().rpc('knowledge_batch_claim', {
    p_provider: provider, p_rate: provider === 'cloud' ? RESERVE_RATE : 0, p_seconds: LEASE_SECONDS, p_user: userId,
  })
  fail('could not take a chapter', error)
  return (data as Claim[] | null)?.[0] ?? null
}

type Outcome = { state: 'ready' | 'queued' | 'failed' | 'lapsed' } | { state: 'waiting'; prompts: Waiting['prompts'] }

/** Never throws for anything that is about this chapter. */
async function read(c: Claim, model: string, answer: Answer): Promise<Outcome> {
  const supabase = db()
  const held = { p_item: c.item, p_lease: c.lease }
  try {
    const { ingestionId } = await readStretch({
      userId: c.user_id, bookId: c.book_id, model, token: c.lease, item: c.item, answer,
      // By offset and digest, never by page: how long a page is, is a setting.
      find: ({ text }) => {
        if (sha(text.slice(c.start_offset, c.end_offset)) !== c.section_hash) {
          throw new IngestError('The text has changed since this was queued. Queue the book again to read it as it is now.')
        }
        return { title: c.section_title, start: c.start_offset, end: c.end_offset }
      },
    })
    // Already done if it was published just now. Not if it had been read before.
    const { error } = await supabase.rpc('knowledge_batch_done', { ...held, p_ingestion: ingestionId })
    fail('could not finish', error)
    return { state: 'ready' }
  } catch (e) {
    if (e instanceof Waiting) return { state: 'waiting', prompts: e.prompts }
    if (e instanceof Lapsed) return { state: 'lapsed' }
    const known = e instanceof IngestError
    if (!known) console.error('[knowledge queue]', (e as Error)?.message)
    if (known && e.status === 409) {
      await supabase.rpc('knowledge_batch_release', { ...held, p_minutes: 2 })
      return { state: 'queued' }
    }
    const { data } = await supabase.rpc('knowledge_batch_fail', {
      ...held, p_error: known ? e.message : 'Something went wrong while reading.', p_retry: !known || e.status >= 500,
    })
    return { state: data === 'queued' ? 'queued' : data === 'failed' ? 'failed' : 'lapsed' }
  }
}

/** Take the next chapter waiting for the online model, whoever's it is, and read it. */
export async function readNextQueued(): Promise<{ ran: number; state?: string }> {
  const c = await claim('cloud', null)
  return c ? { ran: 1, state: (await read(c, KNOWLEDGE_MODEL, online(c.user_id))).state } : { ran: 0 }
}

// ── A reader's own computer ─────────────────────────────────────────────────
//
// It is sent questions, each with the passages it needs, and sends back answers.
// It holds one token that can do only that. Quotations are looked up, and ideas
// saved, here.

const digest = (token: string) => createHash('sha256').update(token).digest('hex')

export async function newWorkerToken(userId: string): Promise<string> {
  const token = `bzk_${randomBytes(32).toString('base64url')}`
  const { error } = await db().from('knowledge_workers')
    .upsert({ user_id: userId, token_hash: digest(token), model: null, last_seen_at: null, created_at: new Date().toISOString() })
  fail('could not make a key', error)
  return token
}

export async function forgetWorker(userId: string) {
  const { error } = await db().from('knowledge_workers').delete().eq('user_id', userId)
  fail('could not remove the key', error)
}

/** Whose computer this is, noting that it called. */
export async function workerOwner(token: string, model: string): Promise<string | null> {
  if (!/^bzk_[\w-]{43}$/.test(token)) return null
  const { data } = await db().from('knowledge_workers').update({ last_seen_at: new Date().toISOString(), model })
    .eq('token_hash', digest(token)).select('user_id').maybeSingle()
  return (data?.user_id as string | undefined) ?? null
}

/** The next question for this chapter, if there is one. `answered` is the reply to an earlier one. */
async function local(c: Claim, model: string, answered?: { key: string; reply: Record<string, unknown> }) {
  // Only an answer to something actually asked is ever looked at.
  const answer: Answer = async (step, prompt, key) => {
    if (answered?.key === key) return { reply: answered.reply, charged: 0 }
    throw new Waiting([{ key, step, ...prompt }])
  }
  const out = await read(c, `local:${model}`, answer)
  return { item: c.item, lease: c.lease, title: c.section_title, ...out }
}

export async function localNext(userId: string, model: string) {
  const c = await claim('local', userId)
  return c && local(c, model)
}

export async function localAnswer(userId: string, model: string, a: { item: string; lease: string; key: string; text: string }) {
  const reply = parseReply(a.text)
  if (!reply) return { state: 'unreadable' as const }
  if (!await localBeat(userId, a.item, a.lease)) return { state: 'lapsed' as const }
  const { data } = await db().from('knowledge_batch_items')
    .select('start_offset, end_offset, section_hash, section_title, batch:knowledge_batches!inner(book_id)')
    .eq('id', a.item).eq('user_id', userId).single()
  if (!data) return { state: 'lapsed' as const }
  const { batch, ...rest } = data as unknown as Omit<Claim, 'item' | 'lease' | 'user_id' | 'book_id'> & { batch: { book_id: number } }
  return local({ ...rest, item: a.item, lease: a.lease, user_id: userId, book_id: batch.book_id }, model, { key: a.key, reply })
}

/** Is this chapter still theirs? If so, hold it a while longer. */
export async function localBeat(userId: string, item: string, lease: string): Promise<boolean> {
  const { data: own } = await db().from('knowledge_batch_items').select('id').eq('id', item).eq('user_id', userId).maybeSingle()
  if (!own) return false
  const { data } = await db().rpc('knowledge_batch_beat', { p_item: item, p_lease: lease, p_seconds: LEASE_SECONDS })
  return data === true
}

/** The model there went away, or cannot answer this. */
export async function localStop(userId: string, item: string, lease: string, why: 'offline' | 'unreadable') {
  if (!await localBeat(userId, item, lease)) return
  const { error } = why === 'offline'
    ? await db().rpc('knowledge_batch_release', { p_item: item, p_lease: lease, p_minutes: 0 })
    : await db().rpc('knowledge_batch_fail', { p_item: item, p_lease: lease, p_error: 'The model on your computer did not answer in a form that could be read.', p_retry: true })
  fail('could not put it back', error)
}
