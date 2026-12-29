import { supabase } from '@/lib/supabase'
import { authedFetch } from '@/lib/authedFetch'
import { HOSTED_GAMES } from '@/lib/games/registry'
import { readingHref, teaches, unmarked } from '@/lib/knowledge/connections'
import type { EntityKind, Stance } from '@/lib/knowledge/types'

/** The reader's whole map, for /knowledge. RLS scopes every call to its reader. */

export const PAGE = 50
export type MapFilter = 'all' | 'disputed' | 'unanswered' | 'no-practice' | 'games'

export interface Idea {
  id: string; kind: EntityKind; title: string; description: string | null; aliases: string[]
  canonical_concept_id: string | null; stance: Stance; disputed: boolean; unanswered: boolean
}
export interface PassageRef {
  id: string; proposalId: string | null; page: number | null; excerpt: string; stale: boolean
  /** Null when the book is gone: the words stay, the link does not. */
  href: string | null
  source: string | null
}
export interface Link {
  id: string; predicate: string; note: string | null
  /** Whether the idea in the middle is the one the sentence starts with. */
  outward: boolean
  /** Drawn by the reader, and not accepted from a suggestion. */
  own: boolean
  other: { id: string; title: string; kind: EntityKind }
  passages: PassageRef[]
}
export interface PendingGroup { ingestionId: string; bookId: number; book: string; section: string; page: number; count: number }

const IDEA = 'id, kind, title, description, aliases, canonical_concept_id, stance, disputed, unanswered'
const END = 'id, title, kind'
const check = (error: { message: string } | null) => { if (error) throw new Error(error.message) }
let served: Promise<string[]> | null = null

export const mapQueries = {
  async ideas(search: string, filter: MapFilter, from: number): Promise<{ ideas: Idea[]; total: number }> {
    let q = supabase.from('knowledge_ideas').select(IDEA, { count: 'exact' })
    // Every word, in any order, anywhere in the name, other names or description.
    for (const w of search.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8)) q = q.ilike('search', `%${w.replace(/[%_\\]/g, '\\$&')}%`)
    if (filter === 'disputed') q = q.eq('disputed', true)
    if (filter === 'unanswered') q = q.eq('unanswered', true)
    if (filter === 'games') q = q.in('canonical_concept_id', [...new Set(HOSTED_GAMES.flatMap(g => g.conceptIds))])
    if (filter === 'no-practice') {
      served ??= authedFetch('/api/knowledge/connections?served=1').then(async r => {
        if (!r.ok) throw new Error('Could not load')
        return (await r.json() as { served: string[] }).served
      }).catch(e => { served = null; throw e })
      q = q.in('kind', ['concept', 'definition', 'procedure'])
        .or(`canonical_concept_id.is.null,canonical_concept_id.not.in.(${(await served).join(',')})`)
    }
    const { data, error, count } = await q.order('created_at', { ascending: false }).order('id').range(from, from + PAGE - 1)
    check(error)
    return { ideas: (data ?? []) as unknown as Idea[], total: count ?? 0 }
  },

  async idea(id: string): Promise<Idea | null> {
    const { data, error } = await supabase.from('knowledge_ideas').select(IDEA).eq('id', id).maybeSingle()
    check(error)
    return data as unknown as Idea | null
  },

  /** Everything one step from an idea, and which of its passages count as reading on its concept. */
  async around(idea: Idea): Promise<{ links: Link[]; more: boolean; unconfirmed: PassageRef[]; alike: { id: string; title: string }[] }> {
    const concept = idea.canonical_concept_id
    const [edges, counted, alike] = await Promise.all([
      supabase.from('knowledge_assertions')
        .select(`id, predicate, note, proposed_by, subject:knowledge_entities!knowledge_assertions_subject_id_fkey(${END}), object:knowledge_entities!knowledge_assertions_object_id_fkey(${END}), evidence:knowledge_evidence(id, proposal_id, book_id, page, excerpt, stale_at, book:books(title, deleted_at))`)
        .or(`subject_id.eq.${idea.id},object_id.eq.${idea.id}`).order('created_at', { ascending: false }).limit(201),
      concept ? supabase.from('knowledge_readings').select('evidence_id').eq('concept_id', concept).limit(1000) : null,
      concept ? supabase.from('knowledge_ideas').select('id, title').eq('canonical_concept_id', concept).neq('id', idea.id).limit(20) : null,
    ])
    check(edges.error); check(counted?.error ?? null); check(alike?.error ?? null)
    type End = Link['other']
    type Row = { id: string; predicate: string; note: string | null; proposed_by: string; subject: End; object: End; evidence: {
      id: string; proposal_id: string | null; book_id: number | null; page: number | null; excerpt: string; stale_at: string | null
      book: { title: string; deleted_at: string | null } | null }[] }
    const rows = (edges.data ?? []) as unknown as Row[]
    const links = rows.slice(0, 200).map((r): Link => {
      const outward = r.subject.id === idea.id
      return {
        id: r.id, predicate: r.predicate, note: r.note, own: r.proposed_by === 'reader', outward, other: outward ? r.object : r.subject,
        passages: r.evidence.map(e => ({
          id: e.id, proposalId: e.proposal_id, page: e.page, excerpt: unmarked(e.excerpt), stale: !!e.stale_at,
          source: e.book?.title ?? null,
          href: e.book_id && e.book && !e.book.deleted_at ? readingHref(e.book_id, e.page, e.id) : null,
        })),
      }
    })
    const yes = new Set(((counted?.data ?? []) as { evidence_id: string }[]).map(r => r.evidence_id))
    return {
      links, more: rows.length > 200, alike: (alike?.data ?? []) as { id: string; title: string }[],
      unconfirmed: concept ? links.filter(l => l.other.kind === 'work' && teaches(l.predicate))
        .flatMap(l => l.passages).filter(p => p.href && p.proposalId && !p.stale && !yes.has(p.id)) : [],
    }
  },

  /** Chapters with suggestions waiting. Not part of the map until they are accepted. */
  async pending(): Promise<PendingGroup[]> {
    const { data, error } = await supabase.from('knowledge_proposals')
      .select('ingestion:knowledge_ingestions!inner(id, book_id, section_title, start_page, book:books!inner(title, deleted_at))')
      .eq('status', 'pending').is('ingestion.book.deleted_at', null).limit(1000)
    check(error)
    const groups = new Map<string, PendingGroup>()
    for (const { ingestion: i } of (data ?? []) as unknown as { ingestion: { id: string; book_id: number; section_title: string; start_page: number; book: { title: string } } }[]) {
      const g = groups.get(i.id) ?? { ingestionId: i.id, bookId: i.book_id, book: i.book.title, section: i.section_title, page: i.start_page, count: 0 }
      g.count++
      groups.set(i.id, g)
    }
    return [...groups.values()]
  },

  async confirm(proposalIds: string[], concept: string) {
    for (const p of new Set(proposalIds)) {
      const { error } = await supabase.rpc('knowledge_confirm_anchor', { p_proposal: p, p_concept: concept })
      check(error)
    }
  },
  async connect(from: string, to: string, predicate: string, note: string) {
    const { error } = await supabase.rpc('knowledge_connect', { p_from: from, p_to: to, p_predicate: predicate, p_note: note })
    check(error)
  },
  async disconnect(id: string) {
    const { error } = await supabase.rpc('knowledge_disconnect', { p_id: id })
    check(error)
  },
  async unlink(ideaId: string) {
    const { error } = await supabase.from('knowledge_entities').update({ canonical_concept_id: null }).eq('id', ideaId)
    check(error)
  },
}
