import { supabase } from '@/lib/supabase'
import { booksQueries } from '@/lib/queries'
import { chatQueries } from '@/lib/queries/chat'
import { knowledgeQueries } from '@/lib/queries/knowledge'
import { computePageBreaks, parseToc } from '@/components/reader/textPipeline'
import { browserSha } from '@/lib/knowledge/locate'
import { locateQuote, splitPassages } from '@/lib/knowledge/passages'
import { readingSections } from '@/lib/knowledge/sections'
import { IDEAS, LINKS, QUESTION, WORK, type Said } from './clifford'

const PAGE = 1200

/**
 * Put what a visitor did in the demo into the account they have now made: the
 * whole essay, its ideas on their map with the words each came from, and what they
 * said to the tutor as the book's first chat.
 *
 * The ideas go in the way any others do, as suggestions that are then accepted, so
 * they can be opened, followed to the page, or taken off again like any others.
 */
export async function keepDemo(said: Said[]): Promise<{ id: number; missed: string[] }> {
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user
  if (!user?.email) throw new Error('Not signed in')

  const { data: had, error } = await supabase.from('books').select('id').eq('source_url', WORK.source).is('deleted_at', null).limit(1)
  if (error) throw error
  if (had?.length) return { id: (had[0] as { id: number }).id, missed: [] }

  const res = await fetch(WORK.file)
  const text = res.ok ? await res.text() : ''
  if (text.length < 10_000) throw new Error('The essay could not be loaded')
  const book = await booksQueries.upload(new File([text], 'ethics-of-belief.md', { type: 'text/markdown' }),
    { title: WORK.title, articleType: 'essay', charPageLength: PAGE, sourceUrl: WORK.source })

  // The book is in the library now. What follows adds to it, and one part failing
  // must not make the next visit add the book again.
  const missed: string[] = []
  const page = await addIdeas(user.id, book.id, text).catch(e => { console.error('Demo ideas:', e); missed.push('its ideas'); return 1 })
  if (said.length) await addChat(user.id, book.id, said, page).catch(e => { console.error('Demo chat:', e); missed.push('your answer') })
  return { id: book.id, missed }
}

async function addIdeas(userId: string, bookId: number, text: string): Promise<number> {
  const breaks = computePageBreaks(text, PAGE)
  const sections = readingSections(parseToc(text, breaks), breaks, text.length)
  const at = text.indexOf(IDEAS[0].quote)
  const section = sections.find(s => at >= s.start && at < s.end)
  if (!section) throw new Error('The passage is not in the essay')
  const passages = splitPassages(text, section.start, section.end, breaks)
  const evidence = async (quote: string) => {
    const found = locateQuote(quote, passages)
    if (!found) throw new Error(`Not in the essay: ${quote}`)
    return { page: found.passage.page, offset: found.passage.offset, hash: await browserSha(found.passage.raw), excerpt: found.excerpt }
  }

  const { data, error } = await supabase.from('knowledge_ingestions').insert({
    user_id: userId, book_id: bookId, section_title: section.title, start_page: section.startPage, end_page: section.endPage,
    start_offset: section.start, content_hash: await browserSha(text.slice(section.start, section.end)),
    model: 'written by hand', prompt_version: 'demo', status: 'ready',
  }).select('id').single()
  if (error) throw error
  const ingestion = (data as { id: string }).id

  const ids = new Map(IDEAS.map(i => [i.id, crypto.randomUUID()]))
  const idea = new Map(IDEAS.map(i => [i.id, i]))
  const base = { user_id: userId, ingestion_id: ingestion, confidence: 1 }
  const rows = await Promise.all([
    ...IDEAS.map(async (i, position) => ({
      ...base, id: ids.get(i.id)!, position, section: i.kind === 'question' ? 'question' : 'new', operation: 'CREATE',
      payload: { predicate: i.predicate, kind: i.kind, title: i.title, description: i.about },
      evidence: [await evidence(i.quote)], rationale: null, subject_key: `demo:${i.id}`,
    })),
    ...LINKS.map(async (l, n) => ({
      ...base, id: crypto.randomUUID(), position: IDEAS.length + n, section: 'connection', operation: 'RELATE',
      payload: {
        predicate: l.predicate,
        from: { proposal: ids.get(l.from)!, title: idea.get(l.from)!.title },
        to: { proposal: ids.get(l.to)!, title: idea.get(l.to)!.title },
      },
      evidence: [await evidence(idea.get(l.from)!.quote)], rationale: l.why, subject_key: `demo:${l.from}:${l.to}`,
    })),
  ])
  const { error: e2 } = await supabase.from('knowledge_proposals').insert(rows)
  if (e2) throw e2
  await knowledgeQueries.accept(rows.map(r => r.id))
  return rows[0].evidence[0].page
}

async function addChat(userId: string, bookId: number, said: Said[], page: number) {
  const chat = await chatQueries.createConversation(bookId, 'The shipowner')
  const start = Date.now()
  const { error } = await supabase.from('chat_messages').insert([{ who: 'tutor', text: QUESTION } as Said, ...said].map((t, i) => ({
    user_id: userId, conversation_id: chat.id, role: t.who === 'you' ? 'user' : 'assistant', content: t.text, page_num: page,
    // In order: rows put in together would otherwise share one time.
    created_at: new Date(start + i * 1000).toISOString(),
  })))
  if (error) throw error
}
