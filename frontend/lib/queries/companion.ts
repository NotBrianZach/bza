import { supabase } from '@/lib/supabase'
import { authedFetch } from '@/lib/authedFetch'
import { follow } from './knowledge'

/** What the companion wrote, and what the reader made of it. RLS scopes every call to its reader. */

export interface Moment {
  id: string; book_id: number | null; book_title: string; section_title: string; start_page: number; reader_take: string
  status: 'running' | 'ready' | 'failed'; shared: string | null; difference: string | null; question: string | null; recall: string | null; updated_at: string
}
export interface Belief {
  id: string; moment_id: string; statement: string; because: string; doubt: string; page: number; excerpt: string
  state: 'held' | 'revised' | 'withdrawn'; replaces: string | null; credit: 'reader' | 'text' | null; credit_words: string | null
  response: 'agree' | 'dispute' | null; reader_words: string | null; reply: string | null; entity_id: string | null
  moment: Pick<Moment, 'book_id' | 'book_title' | 'section_title'>
}
/** What it thinks now, and what it thought before, latest first. */
export interface Line { now: Belief; before: Belief[] }

const MOMENT = 'id, book_id, book_title, section_title, start_page, reader_take, status, shared, difference, question, recall, updated_at'
const BELIEF = 'id, moment_id, statement, because, doubt, page, excerpt, state, replaces, credit, credit_words, response, reader_words, reply, entity_id, moment:companion_moments!inner(book_id, book_title, section_title)'

export function lines(all: Belief[]): Line[] {
  const byId = new Map(all.map(b => [b.id, b]))
  const replaced = new Set(all.map(b => b.replaces))
  return all.filter(b => !replaced.has(b.id)).map(now => {
    const before: Belief[] = []
    for (let b = now.replaces && byId.get(now.replaces); b; b = b.replaces && byId.get(b.replaces)) before.push(b)
    return { now, before }
  })
}

async function beliefs(): Promise<Line[]> {
  const { data, error } = await supabase.from('companion_beliefs').select(BELIEF).order('created_at', { ascending: false }).limit(500)
  if (error) throw new Error(error.message)
  return lines((data ?? []) as unknown as Belief[])
}

async function post(body: object, onStatus: (text: string) => void) {
  const res = await authedFetch('/api/knowledge/companion', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })
  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => ({})) as { error?: string }
    throw new Error(data.error || 'Your companion could not be reached. Try again.')
  }
  await follow(res.body, onStatus)
}

export const companionQueries = {
  beliefs,
  /** The chapter starting here, if it has been read together, with the notes it wrote or changed. */
  async moment(bookId: number, start: number): Promise<{ moment: Moment; notes: Line[] } | null> {
    const { data, error } = await supabase.from('companion_moments').select(MOMENT)
      .eq('book_id', bookId).eq('start_offset', start).order('created_at', { ascending: false }).limit(1)
    if (error) throw new Error(error.message)
    const moment = data?.[0] as unknown as Moment | undefined
    if (!moment) return null
    if (moment.status !== 'ready') return { moment, notes: [] }
    return { moment, notes: (await beliefs()).filter(l => [l.now, ...l.before].some(b => b.moment_id === moment.id)) }
  },
  readTogether: (body: { bookId: number; page: number; take: string }, onStatus: (text: string) => void) => post(body, onStatus),
  disagree: (belief: string, words: string) => post({ belief, words }, () => {}),
  async review(id: string, action: 'agree' | 'keep' | 'undo') {
    const { error } = await supabase.rpc('companion_review', { p_id: id, p_action: action })
    if (error) throw new Error(error.message)
  },
}
