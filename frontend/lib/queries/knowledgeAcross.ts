import { supabase } from '@/lib/supabase'
import { authedFetch } from '@/lib/authedFetch'
import type { AcrossCard } from '@/lib/knowledge/across'
import { follow } from './knowledge'

/** Connections between books. RLS scopes every call to its reader. */

export interface KeptBook { id: number; title: string; ideas: number }
const check = (error: { message: string } | null) => { if (error) throw new Error(error.message) }

export const acrossQueries = {
  /** Books the reader has kept something from, the most kept first. */
  async books(): Promise<KeptBook[]> {
    const { data, error } = await supabase.from('knowledge_entities')
      .select('book_id, book:books!inner(title, deleted_at), kept:knowledge_assertions!knowledge_assertions_subject_id_fkey(count)')
      .eq('kind', 'work').is('book.deleted_at', null)
    check(error)
    return ((data ?? []) as unknown as { book_id: number; book: { title: string }; kept: { count: number }[] }[])
      .map(w => ({ id: w.book_id, title: w.book.title, ideas: w.kept[0]?.count ?? 0 }))
      .filter(b => b.ideas > 0).sort((a, b) => b.ideas - a.ideas || a.title.localeCompare(b.title))
  },
  /** All of them, or those one idea is part of. */
  async cards(idea?: string): Promise<AcrossCard[]> {
    let q = supabase.from('knowledge_across_view').select('*').order('created_at', { ascending: false }).order('id').limit(200)
    if (idea) q = q.eq('status', 'kept').or(`from_entity.eq.${idea},to_entity.eq.${idea}`)
    const { data, error } = await q
    check(error)
    return (data ?? []) as unknown as AcrossCard[]
  },
  async review(id: string, action: 'keep' | 'own' | 'reject' | 'undo', ask = false) {
    const { error } = await supabase.rpc('knowledge_across_review', { p_id: id, p_action: action, p_ask: ask })
    check(error)
  },
  async comment(id: string, comment: string) {
    const { error } = await supabase.from('knowledge_across').update({ comment: comment.trim() || null }).eq('id', id)
    check(error)
  },
  /** How many were found. */
  async find(books: number[], onStatus: (text: string) => void): Promise<number> {
    const res = await authedFetch('/api/knowledge/across', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ books }),
    })
    if (!res.ok || !res.body) {
      throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error || 'Could not start. Try again.')
    }
    return Number((await follow(res.body, onStatus)).found ?? 0)
  },
}
