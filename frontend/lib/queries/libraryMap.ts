import { supabase } from '@/lib/supabase'
import { authedFetch } from '@/lib/authedFetch'
import { chooseDrawn, toKeep, type DrawnEdge, type DrawnNode, type Found } from '@/lib/knowledge/library'
import { titleKey } from '@/lib/knowledge/types'
import { knowledgeQueries } from './knowledge'

/** A first map from a whole library, and the map as a picture. RLS scopes every call to its reader. */

export interface ShelfBook { id: number; title: string; characters: number }
export interface Reading { batch: string; bookId: number; book: string; state: 'active' | 'paused'; note: string | null; done: number; total: number }
export interface FoundBook { id: number; title: string; found: (Found & { joins: boolean })[] }

const ok = <T,>({ data, error }: { data: T | null; error: { message: string } | null }): T => { if (error) throw new Error(error.message); return data as T }

export const libraryQueries = {
  /** What has words in it and has not been looked at, latest read first. */
  async shelf(): Promise<ShelfBook[]> {
    const [books, seen] = await Promise.all([
      supabase.from('books').select('id, title, content_type, total_pages, char_page_length').is('deleted_at', null)
        .order('last_read_at', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false }).limit(500),
      supabase.from('knowledge_ingestions').select('book_id').in('status', ['ready', 'running']).limit(1000),
    ])
    const read = new Set((ok(seen) as { book_id: number }[]).map(r => r.book_id))
    return (ok(books) as { id: number; title: string; content_type: string | null; total_pages: number | null; char_page_length: number }[])
      .filter(b => b.content_type !== 'manga' && !read.has(b.id))
      .map(b => ({ id: b.id, title: b.title, characters: (b.total_pages || 1) * b.char_page_length }))
  },

  /** Queue one chapter of a book. */
  async read(bookId: number): Promise<void> {
    const res = await authedFetch('/api/knowledge/batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bookId, sample: true }) })
    // Already being read is what was asked for.
    if (res.ok || res.status === 409) return
    const data = await res.json().catch(() => ({})) as { error?: string }
    throw new Error(data.error || 'Could not start on this one.')
  },

  async reading(): Promise<Reading[]> {
    const rows = ok(await supabase.from('knowledge_batches').select('id, book_id, state, note, book:books(title), items:knowledge_batch_items(state)').in('state', ['active', 'paused']).limit(500)) as unknown as
      { id: string; book_id: number; state: Reading['state']; note: string | null; book: { title: string } | null; items: { state: string }[] }[]
    return rows.map(r => ({
      batch: r.id, bookId: r.book_id, book: r.book?.title ?? 'A book', state: r.state, note: r.note,
      done: r.items.filter(i => i.state !== 'queued' && i.state !== 'running').length, total: r.items.length,
    }))
  },
  stop: (batch: string) => knowledgeQueries.changeQueue(batch, 'cancel'),

  /** Everything waiting to be decided, by book. `joins`: the reader has an idea by that name, so it will be added to it. */
  async waiting(): Promise<{ books: FoundBook[]; held: Set<string>; more: boolean }> {
    const rows = ok(await supabase.from('knowledge_proposals')
      .select('id, section, payload, ingestion:knowledge_ingestions!inner(id, status, book_id, book:books!inner(title, deleted_at))')
      .eq('status', 'pending').neq('section', 'practice').eq('ingestion.status', 'ready').is('ingestion.book.deleted_at', null).order('ingestion_id').order('position').limit(1000)) as unknown as
      { id: string; section: Found['section']; payload: Found['payload']; ingestion: { id: string; book_id: number; book: { title: string } } }[]
    const here = new Set(rows.map(r => r.id))
    const ends = [...new Set(rows.flatMap(r => [r.payload.from, r.payload.to]).flatMap(e => (e && 'proposal' in e && !here.has(e.proposal) ? [e.proposal] : [])))]
    const held = new Set<string>()
    for (let i = 0; i < ends.length; i += 100) {
      for (const p of ok(await supabase.from('knowledge_proposals').select('id').in('id', ends.slice(i, i + 100)).eq('status', 'accepted')) as { id: string }[]) held.add(p.id)
    }
    const keyOf = (r: { section: string; payload: Found['payload'] }) => (r.section !== 'connection' && r.payload.title && !r.payload.target?.entity ? titleKey(r.payload.title) : null)
    const keys = [...new Set(rows.map(keyOf).filter((k): k is string => !!k))]
    const taken = new Set<string>()
    for (let i = 0; i < keys.length; i += 100) {
      for (const e of ok(await supabase.from('knowledge_entities').select('title_key').neq('kind', 'work').in('title_key', keys.slice(i, i + 100))) as { title_key: string }[]) taken.add(e.title_key)
    }
    const books = new Map<number, FoundBook>()
    for (const r of rows) {
      const key = keyOf(r)
      const b = books.get(r.ingestion.book_id) ?? { id: r.ingestion.book_id, title: r.ingestion.book.title, found: [] }
      b.found.push({ id: r.id, section: r.section, payload: r.payload, ingestion: r.ingestion.id, joins: !!key && taken.has(key) })
      if (key) taken.add(key)
      books.set(b.id, b)
    }
    return { books: [...books.values()], held, more: rows.length === 1000 }
  },

  /** Chapter by chapter, so one that fails does not take the rest with it. Returns what was kept. */
  async keep(books: FoundBook[], off: Set<string>, held: Set<string>): Promise<{ kept: string[]; failed: string[] }> {
    const kept: string[] = [], failed: string[] = []
    for (const b of books) {
      const byReading = new Map<string, string[]>()
      for (const f of toKeep(b.found, off, held)) byReading.set(f.ingestion, [...(byReading.get(f.ingestion) ?? []), f.id])
      for (const ids of byReading.values()) {
        try { await knowledgeQueries.accept(ids); kept.push(...ids) } catch { if (!failed.includes(b.title)) failed.push(b.title) }
      }
    }
    return { kept, failed }
  },

  /** The map as a picture: ideas, the books they came from, and what joins them. */
  async drawing() {
    const END = 'id, title, kind'
    const rows = ok(await supabase.from('knowledge_assertions')
      .select(`id, predicate, proposed_by, subject:knowledge_entities!knowledge_assertions_subject_id_fkey(${END}), object:knowledge_entities!knowledge_assertions_object_id_fkey(${END})`)
      .order('created_at', { ascending: false }).limit(1000)) as unknown as
      { id: string; predicate: string; proposed_by: string; subject: { id: string; title: string; kind: string }; object: { id: string; title: string; kind: string } }[]
    const nodes = new Map<string, DrawnNode>()
    const edges: DrawnEdge[] = []
    for (const r of rows) {
      if (r.object.kind === 'activity' || r.subject.kind === 'activity') continue
      for (const e of [r.subject, r.object]) nodes.set(e.id, { id: e.id, title: e.title, book: e.kind === 'work' })
      edges.push({ id: r.id, from: r.subject.id, to: r.object.id, predicate: r.predicate, own: r.proposed_by === 'reader' })
    }
    return { ...chooseDrawn(edges, nodes), all: { nodes: [...nodes.values()], edges } }
  },
}
