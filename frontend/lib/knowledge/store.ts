import { createClient } from '@supabase/supabase-js'
import { serverData } from '@/lib/supabaseSchema'
import { describeAcross, type AcrossCard } from './across'
import { describeCompanion, type Note } from './companion'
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

/**
 * The reader's own map, as the librarian is told it. Never throws.
 *
 * What the message is about, however long ago it was kept, and then the latest.
 */
export async function readerKnowledge(userId: string, message: string, bookId: number | null): Promise<string> {
  try {
    const supabase = db()
    const { data: near, error: unfound } = await supabase.rpc('knowledge_candidates', { p_user: userId, p_text: message, p_book: bookId, p_max: 40 })
    if (unfound) console.error('[knowledge] map not searched:', unfound.message)
    const ids = ((near ?? []) as { id: string; tier: number }[]).filter(n => n.tier <= 2).map(n => n.id)
    const read = () => supabase.from('knowledge_assertions')
      .select(`id, predicate, note, proposed_by, subject:knowledge_entities!knowledge_assertions_subject_id_fkey(${ENTITY}), object:knowledge_entities!knowledge_assertions_object_id_fkey(${ENTITY}), evidence:knowledge_evidence(excerpt, page)`)
      .eq('user_id', userId).order('created_at', { ascending: false })
    // Connections the reader made between books, nearest ideas first. Without them the map still stands.
    const across = supabase.from('knowledge_across_view').select('*').eq('user_id', userId).eq('status', 'kept').eq('supported', true)
      .order('created_at', { ascending: false }).limit(60).then(({ data, error }) => {
        if (error) { console.error('[knowledge] connections not read:', error.message); return [] }
        const cards = (data ?? []) as unknown as AcrossCard[]
        const near = (c: AcrossCard) => ids.includes(c.from_entity ?? '') || ids.includes(c.to_entity ?? '')
        return [...cards.filter(near), ...cards.filter(c => !near(c))].slice(0, 6)
      })
    // What the reading companion thinks. Its own, and said to be. Without it the map still stands.
    const companion = supabase.from('companion_beliefs')
      .select('id, statement, doubt, response, reader_words, moment:companion_moments!inner(book_title, section_title)')
      .eq('user_id', userId).eq('state', 'held').order('created_at', { ascending: false }).limit(8).then(({ data, error }) => {
        if (error) { console.error('[knowledge] companion not read:', error.message); return '' }
        return describeCompanion(((data ?? []) as unknown as (Note & { moment: Pick<Note, 'book_title' | 'section_title'> })[]).map(({ moment, ...n }) => ({ ...n, ...moment })))
      })
    const parts = await Promise.all([
      read().limit(200),
      ...(ids.length ? [read().or(`subject_id.in.(${ids.join(',')}),object_id.in.(${ids.join(',')})`).limit(300)] : []),
    ])
    const rows = new Map<string, MapRow>()
    for (const { data, error } of parts) {
      if (error) throw new Error(error.message)
      for (const r of (data ?? []) as unknown as (MapRow & { id: string })[]) rows.set(r.id, r)
    }
    return [renderKnowledge([...rows.values()], message, bookId), describeAcross(await across), await companion].filter(Boolean).join('\n\n')
  } catch (e) {
    console.error('[knowledge] map not read:', e)
    return ''
  }
}
