import { randomUUID } from 'node:crypto'
import {
  blindPrompt, COMPANION_VERSION, comparePrompt, readBlind, readCompared, readReconsidered, reconsiderPrompt,
  type Blind, type Idea, type Note,
} from './companion'
import { db, IngestError, KNOWLEDGE_MODEL, online, openBook, sectionsOf, sha, STALE_MS, type Answer } from './ingest'
import { splitPassages } from './passages'
import { sectionAt } from './sections'

/**
 * Reading a chapter together, and arguing about it afterwards.
 * The rules for what may be written are in supabase/setup/95_knowledge_companion.sql.
 */

const NOTE = 'id, statement, doubt, response, reader_words, moment:companion_moments!inner(book_title, section_title)'

/** What it still thinks, newest first. */
export async function heldNotes(userId: string, max: number): Promise<Note[]> {
  const { data, error } = await db().from('companion_beliefs').select(NOTE)
    .eq('user_id', userId).eq('state', 'held').order('created_at', { ascending: false }).limit(max)
  if (error) throw new Error(`could not read the notebook: ${error.message}`)
  return ((data ?? []) as unknown as (Omit<Note, 'book_title' | 'section_title'> & { moment: Pick<Note, 'book_title' | 'section_title'> })[])
    .map(({ moment, ...n }) => ({ ...n, ...moment }))
}

export async function readTogether(opts: {
  userId: string; bookId: number; page: number; take: string; onStatus: (text: string) => void; answer?: Answer
}): Promise<{ momentId: string }> {
  const { userId, bookId, onStatus } = opts
  const answer = opts.answer ?? online(userId)
  const supabase = db()
  onStatus('Opening the chapter…')
  const book = await openBook(userId, bookId)
  const section = sectionAt(sectionsOf(book), opts.page)
  const passages = section ? splitPassages(book.text, section.start, section.end, book.breaks) : []
  if (!section || !passages.length) throw new IngestError('There is no text on these pages to read together.')

  // ── What the reader wrote is saved first, and stands ─────────────────────
  const token = randomUUID()
  const row = {
    user_id: userId, book_id: bookId, book_title: book.title.slice(0, 300), section_title: (section.kind === 'whole' ? book.title : section.title).slice(0, 300),
    start_offset: section.start, start_page: section.startPage, content_hash: sha(book.text.slice(section.start, section.end)),
    reader_take: opts.take, run_token: token, model: KNOWLEDGE_MODEL, prompt_version: COMPANION_VERSION,
  }
  const FIELDS = 'id, status, reader_take, blind, updated_at'
  let { data: moment, error } = await supabase.from('companion_moments').insert(row).select(FIELDS).single()
  if (error?.code === '23505') {
    const { data: prior, error: unread } = await supabase.from('companion_moments').select(FIELDS)
      .eq('user_id', userId).eq('book_id', bookId).eq('start_offset', row.start_offset).eq('content_hash', row.content_hash).single()
    if (unread || !prior) throw new Error(`could not read what you wrote: ${unread?.message}`)
    if (prior.status === 'ready') return { momentId: prior.id }
    if (prior.status === 'running' && Date.now() - Date.parse(prior.updated_at) < STALE_MS) {
      throw new IngestError('Your companion is already reading this.', 409)
    }
    // Only if nobody has touched it since it was looked at, so one of two wins.
    const { data: taken, error: lost } = await supabase.from('companion_moments')
      .update({ status: 'running', run_token: token, updated_at: new Date().toISOString() })
      .eq('id', prior.id).eq('updated_at', prior.updated_at).select(FIELDS)
    if (lost) throw new Error(`could not start: ${lost.message}`)
    if (!taken?.length) throw new IngestError('Your companion is already reading this.', 409)
    moment = taken[0]
    error = null
  }
  if (error || !moment) throw new Error(`could not save what you wrote: ${error?.message}`)
  const id = moment.id as string

  try {
    // ── 1. Its own side, without the reader's ──────────────────────────────
    let blind = moment.blind as Blind | null
    if (!blind) {
      onStatus('Your companion is reading it too…')
      const [notes, { data: ideas, error: unmapped }] = await Promise.all([
        heldNotes(userId, 24),
        supabase.rpc('knowledge_candidates', { p_user: userId, p_text: passages.map(p => p.text).join('\n'), p_book: bookId, p_max: 40 }),
      ])
      if (unmapped) throw new Error(`could not read your map: ${unmapped.message}`)
      const { reply } = await answer('companion', blindPrompt(book.title, section.title, passages, notes, (ideas ?? []) as Idea[]), 'companion')
      blind = readBlind(reply, passages, notes, sha)
      if (!blind.thoughts.length) throw new IngestError('Your companion could not find anything to say about this. Try again.', 502)
      const { data: saved, error: unsaved } = await supabase.from('companion_moments')
        .update({ blind, updated_at: new Date().toISOString() }).eq('id', id).eq('run_token', token).select('id')
      if (unsaved) throw new Error(`could not save: ${unsaved.message}`)
      if (!saved?.length) throw new IngestError('This took too long. Try again.', 409)
    }

    // ── 2. Side by side ────────────────────────────────────────────────────
    onStatus('Comparing what you each wrote…')
    const take = moment.reader_take as string
    const compared = readCompared((await answer('compare', comparePrompt(book.title, section.title, blind, take), 'compare')).reply, blind, take)
    const thoughts = blind.thoughts.map(t => ({ id: randomUUID(), ...t }))
    const { revisions, ...said } = compared
    const publish = () => supabase.rpc('companion_publish', {
      p_moment: id, p_token: token, p_thoughts: thoughts, p_said: { ...said, recall: blind!.recall },
      p_revisions: [...blind!.revisions, ...revisions.map(({ ref, ...r }) => ({ ...r, old: thoughts[Number(ref.slice(1)) - 1].id }))],
    })
    let { data: done, error: failed } = await publish()
    // The answer may have been lost and not the work. Asking again is safe.
    if (failed) ({ data: done, error: failed } = await publish())
    if (failed) throw new Error(`could not save the notes: ${failed.message}`)
    if (!done) throw new IngestError('This took too long. Try again.', 409)
    return { momentId: id }
  } catch (e) {
    await supabase.from('companion_moments').update({ status: 'failed', updated_at: new Date().toISOString() })
      .eq('id', id).eq('run_token', token).eq('status', 'running')
    throw e
  }
}

/** The reader disagrees with a note. It answers, and may change its mind. */
export async function reconsider(opts: { userId: string; belief: string; words: string; answer?: Answer }): Promise<void> {
  const supabase = db()
  const { data, error } = await supabase.from('companion_beliefs')
    .select('statement, because, doubt, excerpt, state, moment:companion_moments!inner(book_title)')
    .eq('id', opts.belief).eq('user_id', opts.userId).maybeSingle()
  if (error) throw new Error(`could not read the note: ${error.message}`)
  if (data?.state !== 'held') throw new IngestError('Your companion no longer thinks this.', 409)
  const b = data as unknown as { statement: string; because: string; doubt: string; excerpt: string; moment: { book_title: string } }
  const { reply } = await (opts.answer ?? online(opts.userId))('reconsider', reconsiderPrompt({ ...b, book_title: b.moment.book_title }, opts.words), 'reconsider')
  const said = readReconsidered(reply, opts.words)
  if (!said) throw new IngestError('Your companion did not give a clear answer. Try again.', 502)
  const { data: ok, error: failed } = await supabase.rpc('companion_answer', {
    p_user: opts.userId, p_belief: opts.belief, p_words: opts.words, p_verdict: said.verdict, p_reply: said.reply, p_new: said.next,
  })
  if (failed) throw new Error(`could not save the answer: ${failed.message}`)
  if (!ok) throw new IngestError('Your companion no longer thinks this.', 409)
}
