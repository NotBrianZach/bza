import { createClient } from '@supabase/supabase-js'
import { serverData } from '@/lib/supabaseSchema'
import { renderKnowledge, type MapRow } from './context'

const ENTITY = 'id, kind, title, description, stance, book_id'

/** The reader's own map, as the librarian is told it. One request. Never throws. */
export async function readerKnowledge(userId: string, message: string, bookId: number | null): Promise<string> {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { ...serverData, auth: { persistSession: false, autoRefreshToken: false } },
    )
    const { data, error } = await supabase.from('knowledge_assertions')
      .select(`predicate, note, subject:knowledge_entities!knowledge_assertions_subject_id_fkey(${ENTITY}), object:knowledge_entities!knowledge_assertions_object_id_fkey(${ENTITY}), evidence:knowledge_evidence(excerpt, page)`)
      .eq('user_id', userId).order('created_at', { ascending: false }).limit(500)
    if (error) throw new Error(error.message)
    return renderKnowledge((data ?? []) as unknown as MapRow[], message, bookId)
  } catch (e) {
    console.error('[knowledge] map not read:', e)
    return ''
  }
}
