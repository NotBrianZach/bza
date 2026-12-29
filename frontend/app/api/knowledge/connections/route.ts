import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getUserFromToken } from '@/lib/apiQuota'
import { atlasConcepts } from '@/lib/knowledge/atlasConcepts'
import { chaptersOf, connectionsForMany, MAX_CONCEPTS, type LibraryState, type ReadingRow } from '@/lib/knowledge/connections'
import { serverData } from '@/lib/supabaseSchema'

/**
 * GET ?concepts=a,b[&all=1]  games, practice and this reader's passages for each
 * GET ?served=1              ids of every concept with practice. The same for everyone.
 * GET ?book=12               what one book's kept passages lead to, by chapter
 *
 * Works signed out, with games and practice only. The rows are read as the
 * reader, so RLS decides what they are, and nothing in the request says who.
 */
export const dynamic = 'force-dynamic'

const COLUMNS = 'concept_id, book_id, book_title, assertion_id, evidence_id, predicate, section, section_start, page, char_offset, excerpt'
const reply = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store', Vary: 'Authorization' } })

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams
  const atlas = atlasConcepts()
  if (query.get('served') === '1') return reply({ served: [...atlas.values()].filter(c => c.practiceHref).map(c => c.id) })
  const asked = [...new Set((query.get('concepts') ?? '').split(',').filter(Boolean))]
  const book = query.has('book') ? Number(query.get('book')) : null
  if (book === null ? !asked.length : !Number.isSafeInteger(book) || book < 1) return reply({ error: 'concepts or book is required' }, 400)
  if (asked.length > MAX_CONCEPTS) return reply({ error: `At most ${MAX_CONCEPTS} concepts at a time` }, 400)
  const concepts = asked.flatMap(id => atlas.get(id) ?? [])

  let state: LibraryState = 'signed-out'
  let rows: ReadingRow[] = []
  const authorization = req.headers.get('authorization')
  const userId = await getUserFromToken(authorization)
  if (userId) {
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      ...serverData,
      global: { ...serverData.global, headers: { Authorization: authorization! } },
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const mine = supabase.from('knowledge_readings').select(COLUMNS).eq('user_id', userId)
    const { data, error } = await (book === null ? mine.in('concept_id', concepts.map(c => c.id)) : mine.eq('book_id', book))
      .order('char_offset').order('evidence_id').limit(1000)
    if (error) console.error('[knowledge] readings not read:', error.message)
    state = error ? 'unavailable' : 'loaded'
    rows = (data ?? []) as unknown as ReadingRow[]
  }
  return book === null
    ? reply({ connections: connectionsForMany(concepts, rows, state, query.get('all') === '1') })
    : reply({ libraryState: state, chapters: chaptersOf(rows, id => atlas.get(id) ?? null) })
}
