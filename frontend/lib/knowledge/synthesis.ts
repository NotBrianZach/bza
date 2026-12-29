import {
  ACROSS_VERSION, connectPrompt, doubtPrompt, label, MOST_BOOKS, readConnections, settleAcross, type Source,
} from './across'
import { db, IngestError, KNOWLEDGE_MODEL, online, sha, STALE_MS, type Answer } from './ingest'

/**
 * Looking for connections between books, when a reader asks for it.
 *
 * Works only from what they have kept, never from the books. It proposes at most
 * three. The rules are in supabase/setup/94_knowledge_across.sql.
 */
export async function findConnections(opts: {
  userId: string; books: number[]; onStatus: (text: string) => void; answer?: Answer
}): Promise<{ found: number }> {
  const { userId, onStatus } = opts
  const books = [...new Set(opts.books)]
  if (books.length < 2) throw new IngestError('Pick at least two books.')
  if (books.length > MOST_BOOKS) throw new IngestError(`Pick at most ${MOST_BOOKS} books.`)
  const answer = opts.answer ?? online(userId)
  const supabase = db()

  const [kept, before] = await Promise.all([
    supabase.rpc('knowledge_across_sources', { p_user: userId, p_books: books }),
    supabase.from('knowledge_across').select('predicate, from_title, to_title, fingerprint').eq('user_id', userId).order('created_at', { ascending: false }).limit(500),
  ])
  if (kept.error || before.error) throw new Error(`could not read your map: ${(kept.error ?? before.error)!.message}`)
  const sources = (kept.data ?? []) as Source[]
  if (new Set(sources.map(s => s.book_id)).size < 2) {
    throw new IngestError('Keep some ideas from at least two of these first. Connections are made between things you have kept.')
  }

  // One at a time for each reader. One nobody finished is out of the way.
  await supabase.from('knowledge_across_runs').update({ state: 'failed' }).eq('user_id', userId).eq('state', 'running')
    .lt('created_at', new Date(Date.now() - 2 * STALE_MS).toISOString())
  const { data: run, error } = await supabase.from('knowledge_across_runs')
    .insert({ user_id: userId, books, model: KNOWLEDGE_MODEL, prompt_version: ACROSS_VERSION }).select('id').single()
  if (error?.code === '23505') throw new IngestError('This is already being looked into.', 409)
  if (error || !run) throw new Error(`could not start: ${error?.message}`)

  try {
    const labelled = label(sources)
    const earlier = before.data ?? []
    onStatus(`Looking across ${sources.length} ideas…`)
    const { reply } = await answer('connect', connectPrompt(labelled, earlier.slice(0, 60)), 'connect')
    const drafts = readConnections(reply, labelled, new Set(earlier.map(e => e.fingerprint as string)), sha)
    onStatus('Trying to knock them down…')
    const rows = drafts.length ? settleAcross(drafts, (await answer('doubt', doubtPrompt(drafts), 'doubt')).reply, sha) : []
    const publish = () => supabase.rpc('knowledge_across_publish', { p_run: run.id, p_rows: rows })
    let { data, error: failed } = await publish()
    // The answer may have been lost and not the work. Asking again is safe.
    if (failed) ({ data, error: failed } = await publish())
    if (failed) throw new Error(`could not save them: ${failed.message}`)
    if (data === null) throw new IngestError('This took too long. Try again.', 409)
    return { found: data as number }
  } catch (e) {
    await supabase.from('knowledge_across_runs').update({ state: 'failed' }).eq('id', run.id).eq('state', 'running')
    throw e
  }
}
