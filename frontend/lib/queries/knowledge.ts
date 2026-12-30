import { supabase } from '@/lib/supabase'
import { authedFetch } from '@/lib/authedFetch'
import type { BookChapter, Connections } from '@/lib/knowledge/connections'
import type { Kept } from '@/lib/knowledge/locate'
import { titleKey, type Batch, type BookQueueState, type Ingestion, type Operation, type Proposal, type ProposalPayload, type Stance } from '@/lib/knowledge/types'

/** Reviewing what was found in a chapter. RLS scopes every call to its reader. */

const INGESTION = 'id, section_title, start_page, end_page, start_offset, status, observation, note, updated_at'
const PROPOSAL = 'id, position, section, operation, payload, evidence, rationale, confidence, subject_key, status, reject_reason, result_entity'

const fail = (what: string, error: { message: string } | null) => {
  if (error) throw new Error(error.message || what)
}

/** The ids go in the address, which has a longest length. */
const hundreds = (ids: string[]) => Array.from({ length: Math.ceil(ids.length / 100) }, (_, i) => ids.slice(i * 100, i * 100 + 100))

async function call<T>(url: string, method = 'GET', body?: object): Promise<T> {
  const res = await authedFetch(url, {
    method, ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
  })
  const data = await res.json().catch(() => ({})) as T & { error?: string }
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.')
  return data
}

/** Follow an answer that comes a line at a time, to its end. */
export async function follow(body: ReadableStream<Uint8Array>, onStatus: (text: string) => void): Promise<Record<string, unknown>> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  for (;;) {
    const { done, value } = await reader.read()
    buffer += decoder.decode(value, { stream: !done })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      if (!line.trim()) continue
      const e = JSON.parse(line) as { type: string; text?: string; error?: string } & Record<string, unknown>
      if (e.type === 'status' && e.text) onStatus(e.text)
      if (e.type === 'error') throw new Error(e.error || 'Something went wrong while reading.')
      if (e.type === 'done') return e
    }
    if (done) throw new Error('The connection dropped while reading. Try again: what was done is kept.')
  }
}

export interface Namesake { title: string; description: string | null }

export const knowledgeQueries = {
  /** The latest reading of the stretch starting here, if there has been one. */
  async latest(bookId: number, startOffset: number): Promise<{ ingestion: Ingestion; proposals: Proposal[]; stances: Record<string, Stance>; anchors: Record<string, string>; namesakes: Record<string, Namesake> } | null> {
    const { data, error } = await supabase.from('knowledge_ingestions').select(INGESTION)
      .eq('book_id', bookId).eq('start_offset', startOffset)
      .order('created_at', { ascending: false }).limit(1)
    fail('Could not load', error)
    const ingestion = data?.[0] as unknown as Ingestion | undefined
    if (!ingestion) return null
    const { data: rows, error: e2 } = await supabase.from('knowledge_proposals').select(PROPOSAL)
      .eq('ingestion_id', ingestion.id).order('position')
    fail('Could not load', e2)
    const proposals = (rows ?? []) as unknown as Proposal[]
    const held = [...new Set(proposals.flatMap(p => [p.result_entity, p.payload.target?.entity]).filter((x): x is string => !!x))]
    const stances: Record<string, Stance> = {}
    /** Ideas already on the map → the atlas concept each is linked to. */
    const anchors: Record<string, string> = {}
    if (held.length) {
      const { data: es } = await supabase.from('knowledge_entities').select('id, stance, canonical_concept_id').in('id', held)
      for (const e of (es ?? []) as { id: string; stance: Stance; canonical_concept_id: string | null }[]) {
        stances[e.id] = e.stance
        if (e.canonical_concept_id) anchors[e.id] = e.canonical_concept_id
      }
    }
    /** New ideas whose title is already on the map → the one that has it. */
    const namesakes: Record<string, Namesake> = {}
    const fresh = proposals.filter(p => p.status === 'pending' && p.section !== 'connection' && p.section !== 'practice' && p.payload.title && !p.payload.target?.entity && !p.payload.sense)
    if (fresh.length) {
      const { data: es } = await supabase.from('knowledge_entities').select('kind, title, title_key, description, canonical_concept_id')
        .in('title_key', [...new Set(fresh.map(p => titleKey(p.payload.title!)))])
      for (const p of fresh) {
        const e = ((es ?? []) as (Namesake & { kind: string; title_key: string; canonical_concept_id: string | null })[])
          .find(x => x.kind === (p.payload.kind ?? 'concept') && x.title_key === titleKey(p.payload.title!))
        // Linked to the same concept, it is the same idea. To another, it is kept apart anyway.
        const mine = p.payload.target?.canonical
        if (e && !(mine && e.canonical_concept_id)) namesakes[p.id] = { title: e.title, description: e.description }
      }
    }
    return { ingestion, proposals, stances, anchors, namesakes }
  },

  /** `shown`: atlas concepts the reader was shown on ideas they already hold. */
  async accept(ids: string[], shown: { proposal: string; concept: string }[] = []) {
    const { error } = shown.length
      ? await supabase.rpc('knowledge_accept_linked', { p_ids: ids, p_anchors: shown })
      : await supabase.rpc('knowledge_accept', { p_ids: ids })
    fail('Could not add that', error)
  },
  async undo(ids: string[]) {
    const { error } = await supabase.rpc('knowledge_undo', { p_ids: ids })
    fail('Could not take that back', error)
  },
  async reject(ids: string[], reason: string | null) {
    for (const some of hundreds(ids)) {
      const { error } = await supabase.from('knowledge_proposals')
        .update({ status: 'rejected', reject_reason: reason, reviewed_at: new Date().toISOString() })
        .in('id', some).neq('status', 'accepted')
      fail('Could not save that', error)
    }
  },
  async restore(ids: string[]) {
    for (const some of hundreds(ids)) {
      const { error } = await supabase.from('knowledge_proposals')
        .update({ status: 'pending', reject_reason: null, reviewed_at: null }).in('id', some).eq('status', 'rejected')
      fail('Could not save that', error)
    }
  },
  async edit(id: string, payload: ProposalPayload, operation: Operation) {
    const { error } = await supabase.from('knowledge_proposals')
      .update({ payload, operation }).eq('id', id).eq('status', 'pending')
    fail('Could not save that', error)
  },
  async setStance(entityId: string, stance: Stance) {
    const { error } = await supabase.from('knowledge_entities').update({ stance }).eq('id', entityId)
    fail('Could not save that', error)
  },
  /** Games, practice and kept passages for some atlas concepts. Works signed out. */
  async connections(ids: string[], all = false): Promise<Connections[]> {
    const res = await authedFetch(`/api/knowledge/connections?concepts=${ids.map(encodeURIComponent).join(',')}${all ? '&all=1' : ''}`)
    if (!res.ok) throw new Error('Could not load')
    return ((await res.json()) as { connections: Connections[] }).connections
  },
  /** What one book's kept passages lead to. */
  async chapters(bookId: number): Promise<BookChapter[]> {
    const res = await authedFetch(`/api/knowledge/connections?book=${bookId}`)
    const data = res.ok ? await res.json() as { libraryState: string; chapters: BookChapter[] } : null
    if (!data || data.libraryState === 'unavailable') throw new Error('Could not load')
    return data.chapters
  },
  /** A kept passage, to find it again. Null once it is off the map. */
  async passage(evidenceId: string, bookId: number): Promise<(Kept & { stale: boolean }) | null> {
    const { data, error } = await supabase.from('knowledge_evidence').select('char_offset, content_hash, excerpt, stale_at')
      .eq('id', evidenceId).eq('book_id', bookId).maybeSingle()
    fail('Could not load', error)
    const e = data as { char_offset: number | null; content_hash: string; excerpt: string; stale_at: string | null } | null
    return e && { offset: e.char_offset ?? -1, hash: e.content_hash, excerpt: e.excerpt, stale: !!e.stale_at }
  },
  async markPassage(evidenceId: string, stale: boolean) {
    const { error } = await supabase.from('knowledge_evidence')
      .update({ stale_at: stale ? new Date().toISOString() : null }).eq('id', evidenceId)
    fail('Could not save that', error)
  },
  /** Things already on the map, to say "this is the same as". */
  async find(text: string): Promise<{ id: string; title: string; kind: string }[]> {
    const q = text.trim().replace(/[%_\\]/g, '\\$&')
    const { data } = await supabase.from('knowledge_entities').select('id, title, kind')
      .neq('kind', 'work').ilike('title', `%${q}%`).order('created_at', { ascending: false }).limit(8)
    return (data ?? []) as { id: string; title: string; kind: string }[]
  },

  // ── The rest of a book ────────────────────────────────────────────────────
  queue: (bookId: number, plan = false) => call<BookQueueState>(`/api/knowledge/batches?book=${bookId}${plan ? '&plan=1' : ''}`),
  startQueue: (body: { bookId: number; provider: Batch['provider']; budget?: number }) => call('/api/knowledge/batches', 'POST', body),
  changeQueue: (batch: string, action: 'pause' | 'resume' | 'retry' | 'cancel', budget?: number) =>
    call('/api/knowledge/batches', 'PATCH', { batch, action, budget }),
  /** A key for the reader's own computer. Shown once. */
  workerKey: async () => (await call<{ token: string }>('/api/knowledge/worker', 'PUT')).token,
  forgetWorker: () => call('/api/knowledge/worker', 'DELETE'),

  /** Read a chapter. Resolves when it is ready to review. */
  async analyze(body: { bookId: number; page: number; again?: boolean | 'links' }, onStatus: (text: string) => void): Promise<void> {
    const res = await authedFetch('/api/knowledge/analyze', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    })
    if (!res.ok || !res.body) {
      const data = await res.json().catch(() => ({})) as { error?: string }
      throw new Error(data.error || 'Could not start reading. Try again.')
    }
    await follow(res.body, onStatus)
  },
}
