import { supabase } from '@/lib/supabase'
import { MOST_TURNS, type Turn, type Voice } from '@/lib/knowledge/opener'

/** Past conversations with the librarian, the tutor and the buddy, wherever each one is kept. */

export interface Said { who: 'reader' | 'other'; text: string }
export interface Talk {
  key: string
  title: string
  /** Where it took place. */
  place: string
  at: string
  href?: { to: string; label: string }
  /** What was said. Null until read. */
  said: Said[] | null
  /** The conversation the messages are under, when they are read separately. */
  conversation?: number
  /** A question of theirs that can still be answered. */
  opener?: string
}

export const MOST_TALKS = 200

interface Row { id: number; book_id: number | null; title: string | null; conversation_type: string; updated_at: string; book: { title: string; deleted_at: string | null } | null; chat_messages: { count: number }[] }
interface Asked { id: string; voice: Voice; question: string; turns: Turn[]; concept_id: string | null; updated_at: string; book: { id: number; title: string; deleted_at: string | null } | null }
interface Chapter { id: string; book_id: number | null; book_title: string; section_title: string; start_page: number; reader_take: string; shared: string | null; difference: string | null; question: string | null; recall: string | null; updated_at: string }

const tutorLink = (concept: string) => ({ to: `/learn?tab=tutor&concept=${encodeURIComponent(concept)}`, label: 'Work on this with your tutor' })

export function fromConversation(c: Row): Talk {
  return {
    key: `c${c.id}`, conversation: c.id, said: null, at: c.updated_at,
    title: c.book?.title ?? c.title ?? 'Conversation',
    place: c.book_id !== null ? 'Reading' : c.conversation_type === 'discussion' ? 'Maths' : 'Your library',
    href: c.book_id !== null && c.book && !c.book.deleted_at ? { to: `/books/${c.book_id}`, label: 'Open the book' } : undefined,
  }
}

export function fromOpener(o: Asked): Talk {
  return {
    key: `o${o.id}`, title: o.question, place: 'A question for you', at: o.updated_at,
    said: [{ who: 'other', text: o.question }, ...o.turns.map((t): Said => ({ who: t.who === 'reader' ? 'reader' : 'other', text: t.text }))],
    opener: o.turns.length < MOST_TURNS ? o.id : undefined,
    href: o.concept_id ? tutorLink(o.concept_id) : o.book && !o.book.deleted_at ? { to: `/books/${o.book.id}`, label: `Open ${o.book.title}` } : undefined,
  }
}

export function fromChapter(m: Chapter): Talk {
  return {
    key: `m${m.id}`, title: `${m.book_title}: ${m.section_title}`, place: 'Read together', at: m.updated_at,
    said: [{ who: 'reader', text: m.reader_take }, ...[m.shared, m.difference, m.recall, m.question].filter((t): t is string => !!t).map((text): Said => ({ who: 'other', text }))],
    href: m.book_id !== null ? { to: `/books/${m.book_id}?page=${m.start_page}`, label: 'Open the chapter' } : undefined,
  }
}

const latest = (all: Talk[]) => all.sort((a, b) => Date.parse(b.at) - Date.parse(a.at))

async function conversations(of: 'librarian' | 'tutor'): Promise<Talk[]> {
  const q = supabase.from('conversations').select('id, book_id, title, conversation_type, updated_at, book:books(title, deleted_at), chat_messages(count)')
  const { data, error } = await (of === 'librarian' ? q.is('book_id', null).eq('conversation_type', 'chat') : q.or('book_id.not.is.null,conversation_type.eq.discussion'))
    .order('updated_at', { ascending: false }).limit(MOST_TALKS)
  if (error) throw new Error(error.message)
  // Opening a book starts a conversation, so many have nothing in them.
  return (data as unknown as Row[]).filter(c => c.chat_messages[0]?.count).map(fromConversation)
}

/** Those the reader answered. One left unanswered was not a conversation. */
async function openers(voice: Voice): Promise<Talk[]> {
  const { data, error } = await supabase.from('buddy_openers').select('id, voice, question, turns, concept_id, updated_at, book:books(id, title, deleted_at)')
    .eq('voice', voice).neq('turns', '[]').order('updated_at', { ascending: false }).limit(MOST_TALKS)
  if (error) throw new Error(error.message)
  return (data as unknown as Asked[]).map(fromOpener)
}

async function chapters(): Promise<Talk[]> {
  const { data, error } = await supabase.from('companion_moments').select('id, book_id, book_title, section_title, start_page, reader_take, shared, difference, question, recall, updated_at')
    .eq('status', 'ready').order('updated_at', { ascending: false }).limit(MOST_TALKS)
  if (error) throw new Error(error.message)
  return (data as Chapter[]).map(fromChapter)
}

export type Who = 'librarian' | 'tutor' | 'buddy'
export async function talksWith(who: Who): Promise<Talk[]> {
  const all = await Promise.all(who === 'buddy' ? [openers('companion'), chapters()] : [conversations(who), openers(who)])
  return latest(all.flat())
}

/** RLS keeps this to the reader's own. The latest 200, in order. */
export async function readTalk(conversation: number): Promise<{ said: Said[]; concept: string | null }> {
  const { data, error } = await supabase.from('chat_messages').select('role, content, metadata')
    .eq('conversation_id', conversation).neq('role', 'system').order('created_at', { ascending: false }).order('id', { ascending: false }).limit(200)
  if (error) throw new Error(error.message)
  const rows = (data as { role: string; content: string; metadata: { concept?: string } | null }[]).reverse()
  return {
    said: rows.map(m => ({ who: m.role === 'user' ? 'reader' : 'other', text: m.content })),
    concept: rows.find(m => m.metadata?.concept)?.metadata?.concept ?? null,
  }
}
export const linkToConcept = tutorLink

/**
 * Add to a conversation that belongs to no book, starting it if there is none.
 * Answers its id, or null for somebody with no account to keep it in.
 */
export async function keepSaid(id: number | null, about: { type: 'chat' | 'discussion'; title: string; concept?: string }, said: Said[]): Promise<number | null> {
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user
  if (!user?.email || !said.length) return null
  if (id === null) {
    const { data, error } = await supabase.from('conversations')
      .insert({ user_id: user.id, book_id: null, title: about.title.slice(0, 200), conversation_type: about.type }).select('id').single()
    if (error) throw new Error(error.message)
    id = data.id as number
  }
  // Rows sent together would share one time, and be read back in any order.
  const now = Date.now()
  const { error } = await supabase.from('chat_messages').insert(said.map((s, i) => ({
    user_id: user.id, conversation_id: id, role: s.who === 'reader' ? 'user' : 'assistant', content: s.text,
    metadata: about.concept ? { concept: about.concept } : null, created_at: new Date(now + i).toISOString(),
  })))
  if (error) throw new Error(error.message)
  await supabase.from('conversations').update({ updated_at: new Date(now).toISOString() }).eq('id', id)
  return id
}
