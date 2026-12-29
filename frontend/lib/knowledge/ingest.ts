import { createHash, randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { computePageBreaks, DEFAULT_CHAR_PAGE_LENGTH, parseToc } from '@/components/reader/textPipeline'
import { logProviderCall } from '@/lib/apiCost'
import { MATHEMATICS } from '@/lib/concepts/atlas'
import { conceptHref } from '@/lib/concepts/offerings'
import { practisableConcepts } from '@/lib/concepts/tasks'
import { serverData } from '@/lib/supabaseSchema'
import { splitPassages, type Passage } from './passages'
import {
  draft, fingerprint, parseReply, readItems, settle, shortlist, type AtlasEntry, type Held, type Item, type Turned,
} from './proposals'
import { criticPrompt, extractPrompt, PROMPT_VERSION, reconcilePrompt } from './prompts'
import { readingSections, sectionAt } from './sections'

/**
 * Reading one chapter: find, place, doubt, and write down what is left.
 *
 * A Worker is stopped at 50 outside requests, database reads and model calls
 * included. This makes about 20, and 30 if every model call has to be retried.
 * Work after the response is not safe either, so the caller holds a stream open
 * for the whole of it, and pass 1 is saved in case it is cut off.
 */

export const KNOWLEDGE_MODEL = process.env.KNOWLEDGE_MODEL || 'anthropic/claude-haiku-5.5'
const CHUNK = 10_000
/** A run nobody has touched for this long was cut off, not slow. */
export const STALE_MS = 3 * 60_000

export const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 32)

function db() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { ...serverData, auth: { persistSession: false, autoRefreshToken: false } },
  )
}

/** Something to tell the reader, as opposed to something that broke. */
export class IngestError extends Error {
  constructor(message: string, readonly status = 400) { super(message) }
}

async function ask(
  userId: string, step: string, prompt: { system: string; user: string },
): Promise<Record<string, unknown>> {
  const key = process.env.OPENROUTER_API_KEY
  if (!key) throw new IngestError('No AI service is set up.', 500)
  let last = 'no answer'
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
      await logProviderCall(userId, data, { model: KNOWLEDGE_MODEL, endpoint: `knowledge-${step}` })
      const reply = parseReply(data?.choices?.[0]?.message?.content ?? '')
      if (reply) return reply
      last = 'the answer could not be read'
    } catch (e) {
      last = (e as Error)?.name === 'TimeoutError' ? 'the AI service took too long' : 'the AI service could not be reached'
    }
  }
  throw new IngestError(`Stopped while ${step === 'extract' ? 'reading' : step === 'reconcile' ? 'comparing' : 'checking'}: ${last}. Try again in a moment.`, 502)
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

export async function analyzeSection(opts: {
  userId: string; bookId: number; page: number; again?: boolean
  onStatus: (text: string) => void
}): Promise<{ ingestionId: string }> {
  const { userId, bookId, onStatus } = opts
  const supabase = db()

  const { data: book } = await supabase.from('books')
    .select('id, title, file_path, char_page_length')
    .eq('id', bookId).eq('user_id', userId).is('deleted_at', null).maybeSingle()
  if (!book?.file_path) throw new IngestError('That book is not in your library.', 404)
  onStatus('Opening the text…')
  const { data: blob } = await supabase.storage.from('books').download(book.file_path)
  if (!blob) throw new IngestError('The text of this book could not be opened.', 502)
  const text = await blob.text()

  const breaks = computePageBreaks(text, book.char_page_length ?? DEFAULT_CHAR_PAGE_LENGTH)
  const section = sectionAt(readingSections(parseToc(text, breaks), breaks, text.length), opts.page)
  if (!section) throw new IngestError('There is no text here to read.')
  const passages = splitPassages(text, section.start, section.end, breaks)
  if (!passages.length) throw new IngestError('There is no text on these pages, only pictures or blanks.')

  // ── One row per reading of this text by this model with these prompts ───
  const { data: runs } = await supabase.from('knowledge_ingestions')
    .select('id, run, status, extraction, updated_at')
    .eq('user_id', userId).eq('book_id', bookId).eq('start_offset', section.start)
    .eq('content_hash', sha(text.slice(section.start, section.end)))
    .eq('model', KNOWLEDGE_MODEL).eq('prompt_version', PROMPT_VERSION)
    .order('run', { ascending: false }).limit(1)
  const prior = runs?.[0]
  if (prior?.status === 'running' && Date.now() - Date.parse(prior.updated_at) < STALE_MS) {
    throw new IngestError('This is already being read.', 409)
  }
  if (prior?.status === 'ready' && !opts.again) return { ingestionId: prior.id }

  let id: string
  if (prior && prior.status !== 'ready') {
    id = prior.id
    await supabase.from('knowledge_ingestions')
      .update({ status: 'running', note: null, updated_at: new Date().toISOString() }).eq('id', id).eq('user_id', userId)
  } else {
    const { data, error } = await supabase.from('knowledge_ingestions').insert({
      user_id: userId, book_id: bookId, section_title: section.title.slice(0, 300),
      start_page: section.startPage, end_page: section.endPage, start_offset: section.start,
      content_hash: sha(text.slice(section.start, section.end)), model: KNOWLEDGE_MODEL,
      prompt_version: PROMPT_VERSION, run: (prior?.run ?? 0) + 1,
    }).select('id').single()
    if (error?.code === '23505') throw new IngestError('This is already being read.', 409)
    if (error || !data) throw new Error(`could not start: ${error?.message}`)
    id = data.id
  }
  const save = async (fields: Record<string, unknown>) => {
    const { error } = await supabase.from('knowledge_ingestions')
      .update({ ...fields, updated_at: new Date().toISOString() }).eq('id', id).eq('user_id', userId)
    if (error) throw new Error(`could not save: ${error.message}`)
  }

  try {
    // ── 1. What is in it. Told nothing about the reader's map. ────────────
    let items = Array.isArray(prior?.extraction) && prior?.status !== 'ready' ? prior!.extraction as Item[] : null
    if (!items) {
      const parts = chunks(passages)
      onStatus(section.startPage === section.endPage
        ? `Reading page ${section.startPage}…` : `Reading pages ${section.startPage}–${section.endPage}…`)
      const replies = await Promise.all(parts.map(p =>
        ask(userId, 'extract', extractPrompt(book.title, section.title, p, parts.length > 1 ? 9 : 14))))
      items = readItems(replies, passages, sha)
      await save({ extraction: items })
    }
    if (!items.length) {
      await save({ status: 'ready', note: 'There is nothing here that seemed worth keeping.' })
      return { ingestionId: id }
    }

    // ── 2. How it fits. ───────────────────────────────────────────────────
    onStatus(`Found ${items.length} ideas. Comparing them with what you know…`)
    const atlas = shortlist(items, atlasEntries(), a => a.name, 25)
    // Ranked over the whole map before it is cut. A small one is shown whole, so
    // an idea under a different name is caught.
    const [{ data: entities, error }, { data: rejected }] = await Promise.all([
      supabase.rpc('knowledge_candidates', {
        p_user: userId, p_text: items.map(i => `${i.title}. ${i.description}`).join('\n'),
        p_concepts: atlas.map(a => a.id), p_book: bookId, p_max: 120,
      }),
      supabase.from('knowledge_proposals').select('subject_key, reject_reason, fingerprint')
        .eq('user_id', userId).eq('status', 'rejected').order('reviewed_at', { ascending: false }).limit(500),
    ])
    if (error) throw new Error(`could not read your map: ${error.message}`)
    const held = (entities ?? []) as Held[]
    const turned = (rejected ?? []) as Turned[]
    const near = shortlist(items, turned, t => t.subject_key, 20)
    const placed = await ask(userId, 'reconcile', reconcilePrompt(book.title, items, held, atlas, near, passages))
    const { drafts: found, ids } = draft({ items, reply: placed, held, atlas, turned, passages, hash: sha, newId: randomUUID })
    // Asked by fingerprint and not read from the list above, which stops at 500.
    const marks = new Map(found.map(d => [ids.get(d.ref)!, fingerprint(d, sha)]))
    const { data: before, error: unread } = found.length
      ? await supabase.from('knowledge_proposals').select('fingerprint')
        .eq('user_id', userId).eq('status', 'rejected').in('fingerprint', [...new Set(marks.values())])
      : { data: [], error: null }
    if (unread) throw new Error(`could not read what was turned down: ${unread.message}`)
    const no = new Set((before ?? []).map(b => b.fingerprint as string))
    const drafts = found.filter(d => !no.has(marks.get(ids.get(d.ref)!)!))

    // ── 3. Whether to believe it. ─────────────────────────────────────────
    onStatus('Checking each one against the text…')
    const judged = drafts.length ? await ask(userId, 'check', criticPrompt(book.title, drafts, passages, held)) : null
    const rows = settle(drafts, ids, judged)
    if (rows.length) {
      const { error: failed } = await supabase.from('knowledge_proposals')
        .insert(rows.map(r => ({ ...r, fingerprint: marks.get(r.id), user_id: userId, ingestion_id: id })))
      if (failed) throw new Error(`could not save the ideas: ${failed.message}`)
    }
    await save({
      status: 'ready',
      observation: typeof judged?.observation === 'string' ? judged.observation.slice(0, 600) : null,
      note: rows.length ? null : 'There is nothing here that seemed worth keeping.',
    })
    return { ingestionId: id }
  } catch (e) {
    const note = e instanceof IngestError ? e.message : 'Something went wrong while reading. Try again.'
    if (!(e instanceof IngestError)) console.error('[knowledge]', e)
    await save({ status: 'failed', note }).catch(() => {})
    throw e
  }
}
