import { supabase } from '@/lib/supabase'
import { authedFetch } from '@/lib/authedFetch'
import type { Ingestion, Operation, Proposal, ProposalPayload, Stance } from '@/lib/knowledge/types'

/** Reviewing what was found in a chapter. RLS scopes every call to its reader. */

const INGESTION = 'id, section_title, start_page, end_page, start_offset, status, observation, note, updated_at'
const PROPOSAL = 'id, position, section, operation, payload, evidence, rationale, confidence, subject_key, status, reject_reason, result_entity'

const fail = (what: string, error: { message: string } | null) => {
  if (error) throw new Error(error.message || what)
}

export const knowledgeQueries = {
  /** The latest reading of the stretch starting here, if there has been one. */
  async latest(bookId: number, startOffset: number): Promise<{ ingestion: Ingestion; proposals: Proposal[]; stances: Record<string, Stance> } | null> {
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
    const held = proposals.map(p => p.result_entity).filter((x): x is string => !!x)
    const stances: Record<string, Stance> = {}
    if (held.length) {
      const { data: es } = await supabase.from('knowledge_entities').select('id, stance').in('id', held)
      for (const e of (es ?? []) as { id: string; stance: Stance }[]) stances[e.id] = e.stance
    }
    return { ingestion, proposals, stances }
  },

  async accept(ids: string[]) {
    const { error } = await supabase.rpc('knowledge_accept', { p_ids: ids })
    fail('Could not add that', error)
  },
  async undo(ids: string[]) {
    const { error } = await supabase.rpc('knowledge_undo', { p_ids: ids })
    fail('Could not take that back', error)
  },
  async reject(ids: string[], reason: string | null) {
    const { error } = await supabase.from('knowledge_proposals')
      .update({ status: 'rejected', reject_reason: reason, reviewed_at: new Date().toISOString() })
      .in('id', ids).neq('status', 'accepted')
    fail('Could not save that', error)
  },
  async restore(ids: string[]) {
    const { error } = await supabase.from('knowledge_proposals')
      .update({ status: 'pending', reject_reason: null, reviewed_at: null }).in('id', ids).eq('status', 'rejected')
    fail('Could not save that', error)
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
  /** Things already on the map, to say "this is the same as". */
  async find(text: string): Promise<{ id: string; title: string; kind: string }[]> {
    const q = text.trim().replace(/[%_\\]/g, '\\$&')
    const { data } = await supabase.from('knowledge_entities').select('id, title, kind')
      .neq('kind', 'work').ilike('title', `%${q}%`).order('created_at', { ascending: false }).limit(8)
    return (data ?? []) as { id: string; title: string; kind: string }[]
  },

  /** Read a chapter. Resolves when it is ready to review. */
  async analyze(body: { bookId: number; page: number; again?: boolean }, onStatus: (text: string) => void): Promise<void> {
    const res = await authedFetch('/api/knowledge/analyze', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    })
    if (!res.ok || !res.body) {
      const data = await res.json().catch(() => ({})) as { error?: string }
      throw new Error(data.error || 'Could not start reading. Try again.')
    }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    for (;;) {
      const { done, value } = await reader.read()
      buffer += decoder.decode(value, { stream: !done })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        if (!line.trim()) continue
        const e = JSON.parse(line) as { type: string; text?: string; error?: string }
        if (e.type === 'status' && e.text) onStatus(e.text)
        if (e.type === 'error') throw new Error(e.error || 'Something went wrong while reading.')
        if (e.type === 'done') return
      }
      if (done) throw new Error('The connection dropped while reading. Try again: what was done is kept.')
    }
  },
}
