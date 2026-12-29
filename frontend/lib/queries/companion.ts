import { supabase } from '@/lib/supabase'
import { authedFetch } from '@/lib/authedFetch'
import { compareMaps, type DrawnLink, type SideBySide, type YourLink } from '@/lib/knowledge/companionMap'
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

/** The latest map it drew, beside the reader's. */
export interface TwoMaps { drawn: string | null; shown: number; total: number; titles: Map<string, string>; compared: SideBySide<YourLink> }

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
  draw: (onStatus: (text: string) => void) => post({ draw: true }, onStatus),
  async sideBySide(): Promise<TwoMaps> {
    const ok = <T,>({ data, error }: { data: T | null; error: { message: string } | null }) => { if (error) throw new Error(error.message); return data }
    const [latest, count] = await Promise.all([
      supabase.from('companion_maps').select('ideas, links, created_at').order('created_at', { ascending: false }).limit(1),
      supabase.from('knowledge_ideas').select('id', { count: 'exact', head: true }),
    ])
    ok(count)
    const map = ok(latest)?.[0] as { ideas: string[]; links: DrawnLink[]; created_at: string } | undefined
    const ids = map?.ideas ?? []
    if (!map || !ids.length) return { drawn: null, shown: 0, total: count.count ?? 0, titles: new Map(), compared: compareMaps([], [], []) }
    const [ideas, links, across, first] = await Promise.all([
      supabase.from('knowledge_ideas').select('id, title').in('id', ids),
      supabase.from('knowledge_assertions').select('from:subject_id, to:object_id, predicate, proposed_by, created_at').in('subject_id', ids).in('object_id', ids).limit(1000),
      supabase.from('knowledge_across').select('from:from_entity, to:to_entity, predicate').eq('status', 'kept').in('from_entity', ids).in('to_entity', ids).limit(200),
      supabase.from('companion_maps').select('created_at').order('created_at').limit(1),
    ])
    // One they have removed since is not on either map.
    const titles = new Map((ok(ideas) as unknown as { id: string; title: string }[]).map(i => [i.id, i.title]))
    const began = Date.parse((ok(first) as { created_at: string }[])[0].created_at)
    const yours = [
      ...(ok(links) as unknown as (YourLink & { proposed_by: string; created_at: string })[])
        .map(({ from, to, predicate, proposed_by, created_at }) => ({ from, to, predicate, own: proposed_by === 'reader', alone: proposed_by === 'reader' && Date.parse(created_at) < began })),
      ...(ok(across) as unknown as YourLink[]).map(l => ({ ...l, own: false, alone: false })),
    ]
    return { drawn: map.created_at, shown: titles.size, total: count.count ?? 0, titles, compared: compareMaps([...titles.keys()], yours, map.links) }
  },
  disagree: (belief: string, words: string) => post({ belief, words }, () => {}),
  async review(id: string, action: 'agree' | 'keep' | 'undo') {
    const { error } = await supabase.rpc('companion_review', { p_id: id, p_action: action })
    if (error) throw new Error(error.message)
  },
}
