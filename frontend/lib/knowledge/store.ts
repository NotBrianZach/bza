import { createClient } from '@supabase/supabase-js'
import { serverData } from '@/lib/supabaseSchema'
import { atlasConcepts } from './atlasConcepts'
import { connectionsForMany, describeConnections, namedConcepts, type ReadingRow } from './connections'
import { renderKnowledge, type MapRow } from './context'

const ENTITY = 'id, kind, title, description, stance, book_id'

const db = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { ...serverData, auth: { persistSession: false, autoRefreshToken: false } },
)

/** Passages kept on the atlas concepts a message names. No request if it names none. Never throws. */
export async function readerPassages(userId: string, message: string): Promise<string> {
  const named = namedConcepts(message, [...atlasConcepts().values()])
  if (!named.length) return ''
  try {
    // The service role sees every reader's rows, so this filter is the scope.
    const { data, error } = await db().from('knowledge_readings')
      .select('concept_id, book_id, book_title, assertion_id, evidence_id, predicate, section, section_start, page, char_offset, excerpt')
      .eq('user_id', userId).in('concept_id', named.map(c => c.id)).order('char_offset').limit(200)
    if (error) throw new Error(error.message)
    return describeConnections(connectionsForMany(named, (data ?? []) as unknown as ReadingRow[], 'loaded'))
  } catch (e) {
    console.error('[knowledge] passages not read:', e)
    return ''
  }
}

/** The reader's own map, as the librarian is told it. One request. Never throws. */
export async function readerKnowledge(userId: string, message: string, bookId: number | null): Promise<string> {
  try {
    const supabase = db()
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
