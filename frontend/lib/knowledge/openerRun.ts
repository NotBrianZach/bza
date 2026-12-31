import { MATHEMATICS } from '@/lib/concepts/atlas'
import { conceptStrength, MASTERY_FLOOR } from '@/lib/concepts/scheduling'
import { loadStrengths } from '@/lib/concepts/store'
import { heldNotes } from './companionRun'
import { db, IngestError, KNOWLEDGE_MODEL, online, openBook, type Answer } from './ingest'
import {
  answerPrompt, describeLink, FRESH_MS, MOST_TURNS, openerPrompt, readAnswer, readOpener, whoAsks,
  type Material, type OwnLink, type Turn, type Voice,
} from './opener'

/** Asking the reader something, and answering what they say. */

const LINK = 'id, predicate, note, from:knowledge_entities!knowledge_assertions_subject_id_fkey(title), to:knowledge_entities!knowledge_assertions_object_id_fkey(title)'
type LinkRow = { id: string; predicate: string; note: string | null; from: { title: string }; to: { title: string } }
const asLink = ({ from, to, ...l }: LinkRow): OwnLink => ({ ...l, from: from.title, to: to.title })
const LAST_READ = 2_500

async function ownLink(userId: string, id: string): Promise<OwnLink | null> {
  const { data, error } = await db().from('knowledge_assertions').select(LINK)
    .eq('id', id).eq('user_id', userId).eq('proposed_by', 'reader').maybeSingle()
  if (error) throw new Error(`could not read the connection: ${error.message}`)
  return data && asLink(data as unknown as LinkRow)
}

async function gather(userId: string, voice?: Voice): Promise<{ material: Material; last: { voice: Voice; created_at: string } | null }> {
  const supabase = db()
  const [books, progress, ideas, links, asked, notes, strengths] = await Promise.all([
    supabase.from('books').select('id, title, content_type, total_pages').eq('user_id', userId).is('deleted_at', null)
      .order('last_read_at', { ascending: false, nullsFirst: false }).limit(25),
    supabase.from('reading_progress').select('book_id, current_page').eq('user_id', userId).limit(1000),
    supabase.from('knowledge_ideas').select('title, description').eq('user_id', userId).order('created_at', { ascending: false }).limit(15),
    supabase.from('knowledge_assertions').select(LINK).eq('user_id', userId).eq('proposed_by', 'reader').order('created_at', { ascending: false }).limit(30),
    supabase.from('buddy_openers').select('voice, question, assertion_id, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
    heldNotes(userId, 6),
    // The other two can still ask without it.
    loadStrengths(userId).catch(e => { console.error('[opener] strengths not read:', e); return {} }),
  ])
  const failed = books.error ?? progress.error ?? ideas.error ?? links.error ?? asked.error
  if (failed) throw new Error(`could not read the shelves: ${failed.message}`)
  const page = new Map((progress.data ?? []).map(p => [p.book_id as number, p.current_page as number]))
  const shelf = (books.data ?? []).map(b => ({ id: b.id as number, title: b.title as string, type: (b.content_type ?? 'text') as string, page: page.get(b.id) ?? null, pages: b.total_pages as number | null }))

  let reading: Material['reading'] = null
  const open = shelf.find(b => (b.page ?? 0) > 1 && b.type !== 'manga')
  if (open) {
    try {
      const { text, breaks } = await openBook(userId, open.id)
      const end = breaks[open.page!] ?? text.length
      reading = { book: open.title, text: text.slice(Math.max(0, end - LAST_READ), end) }
    } catch (e) { if (!(e instanceof IngestError)) throw e }
  }
  const now = Date.now()
  const done = new Set((asked.data ?? []).map(a => a.assertion_id))
  return {
    last: (asked.data?.find(a => !voice || a.voice === voice) ?? null) as { voice: Voice; created_at: string } | null,
    material: {
      books: shelf, reading, notes: notes.map(n => n.statement),
      ideas: (ideas.data ?? []) as Material['ideas'],
      links: ((links.data ?? []) as unknown as LinkRow[]).filter(l => !done.has(l.id)).map(asLink),
      practised: MATHEMATICS.concepts.filter(c => (c.knowledgePoints ?? []).some(p => p.id in strengths))
        .map(c => ({ id: c.id, name: c.name, solid: conceptStrength(MATHEMATICS, strengths, c.id, now) >= MASTERY_FLOOR }))
        .sort((a, b) => Number(a.solid) - Number(b.solid)).slice(0, 12).map(({ id, name }) => ({ id, name })),
      before: (asked.data ?? []).slice(0, 8).map(a => a.question as string),
    },
  }
}

/** `link`: about that one. `another`: even if there is one from today. `voice`: from that one. */
export async function ask(opts: { userId: string; link?: string; another?: boolean; voice?: Voice; answer?: Answer }): Promise<string | null> {
  const { userId } = opts
  const { material, last } = await gather(userId, opts.voice)
  if (!opts.link && !opts.another && last && Date.now() - Date.parse(last.created_at) < FRESH_MS) return null
  const chosen = opts.link ? await ownLink(userId, opts.link) : null
  if (opts.link && !chosen) throw new IngestError('That connection is not one you drew.', 404)
  const voice = chosen ? 'companion' : whoAsks(material, last?.voice ?? null, opts.voice)
  if (!voice) return null
  const link = chosen ?? (voice === 'companion' ? material.links[0] ?? null : null)
  const answer = opts.answer ?? online(userId)
  const said = readOpener((await answer('opener', openerPrompt(voice, material, link), 'opener')).reply, material)
  if (!said) throw new IngestError('No question came. Try again.', 502)
  const { data, error } = await db().from('buddy_openers').insert({
    user_id: userId, voice, question: said.question, model: KNOWLEDGE_MODEL,
    book_id: link ? null : said.book, concept_id: link ? null : said.concept, assertion_id: link?.id ?? null,
  }).select('id').single()
  if (error) throw new Error(`could not save the question: ${error.message}`)
  return data.id as string
}

export async function answerBack(opts: { userId: string; id: string; words: string; answer?: Answer }): Promise<void> {
  const supabase = db()
  const { data, error } = await supabase.from('buddy_openers').select('voice, question, turns, assertion_id, updated_at')
    .eq('id', opts.id).eq('user_id', opts.userId).maybeSingle()
  if (error) throw new Error(`could not read the question: ${error.message}`)
  if (!data) throw new IngestError('That question is not there any more.', 404)
  const turns = data.turns as Turn[]
  if (turns.length >= MOST_TURNS) throw new IngestError('This one has run its course. Ask for another question.')
  const link = data.assertion_id ? await ownLink(opts.userId, data.assertion_id) : null
  const { reply } = await (opts.answer ?? online(opts.userId))('answer', answerPrompt(data.voice as Voice, data.question, turns, opts.words, link ? describeLink(link) : ''), 'answer')
  const said = readAnswer(reply)
  if (!said) throw new IngestError('No answer came. Try again.', 502)
  // Only onto what was read, so two at once cannot drop one another.
  const { data: saved, error: failed } = await supabase.from('buddy_openers')
    .update({ turns: [...turns, { who: 'reader', text: opts.words }, { who: 'buddy', text: said }], updated_at: new Date().toISOString() })
    .eq('id', opts.id).eq('updated_at', data.updated_at).select('id')
  if (failed) throw new Error(`could not save the answer: ${failed.message}`)
  if (!saved?.length) throw new IngestError('You answered this somewhere else just now. Reload to see it.', 409)
}
