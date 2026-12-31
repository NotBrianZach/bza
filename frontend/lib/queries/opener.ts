import { supabase } from '@/lib/supabase'
import { authedFetch } from '@/lib/authedFetch'
import type { Turn, Voice } from '@/lib/knowledge/opener'

/** Questions put to the reader, and what was said. RLS scopes every call to its reader. */

export interface Opener {
  id: string; voice: Voice; question: string; turns: Turn[]; concept_id: string | null; created_at: string
  book: { id: number; title: string; deleted_at: string | null } | null
  link: { id: string; note: string | null; proposed_by: string; subject_id: string } | null
}
const OPENER = 'id, voice, question, turns, concept_id, created_at, book:books(id, title, deleted_at), link:knowledge_assertions(id, note, proposed_by, subject_id)'

async function post(body: object): Promise<string | null> {
  const res = await authedFetch('/api/knowledge/opener', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const data = await res.json().catch(() => ({})) as { id?: string | null; error?: string }
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.')
  return data.id ?? null
}

export const openerQueries = {
  /** The latest, or the latest about one connection or from one of them. */
  async latest(link?: string, voice?: Voice): Promise<Opener | null> {
    let q = supabase.from('buddy_openers').select(OPENER)
    if (link) q = q.eq('assertion_id', link)
    if (voice) q = q.eq('voice', voice)
    const { data, error } = await q.order('created_at', { ascending: false }).limit(1)
    if (error) throw new Error(error.message)
    return (data?.[0] ?? null) as unknown as Opener | null
  },
  async mapEmpty(): Promise<boolean> {
    const { count, error } = await supabase.from('knowledge_ideas').select('id', { count: 'exact', head: true })
    return !error && count === 0
  },
  ask: (about: { link?: string; another?: boolean; voice?: Voice } = {}) => post(about),
  answer: (id: string, words: string) => post({ id, words }),
  /** The reader's own words become why they drew it. */
  async keepWhy(link: string, words: string) {
    const { error } = await supabase.from('knowledge_assertions').update({ note: words.slice(0, 1000) }).eq('id', link).eq('proposed_by', 'reader')
    if (error) throw new Error(error.message)
  },
}
