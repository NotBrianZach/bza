import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getUserFromToken } from '@/lib/apiQuota'
import { MATHEMATICS } from '@/lib/concepts/atlas'
import { allPrerequisitesOf } from '@/lib/concepts/registry'
import { claimsEverywhere, loadStrengths } from '@/lib/concepts/store'
import { atlasConcepts } from '@/lib/knowledge/atlasConcepts'
import { readingHref, TEACHES, unmarked, type ReadingRow } from '@/lib/knowledge/connections'
import { mathsPlan, ownPlan, ownWalk, type Lean, type OwnIdea, type Passage } from '@/lib/knowledge/curriculum'
import { serverData } from '@/lib/supabaseSchema'

/**
 * GET               what there is a maths plan for: [{ id, name }]
 * GET ?concept=id   the way to an atlas concept
 * GET ?idea=uuid    the way to something on the reader's own map
 *
 * Nothing is written and no model is asked. The map is read as the reader, so RLS
 * decides what it is.
 */
export const dynamic = 'force-dynamic'

const reply = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store', Vary: 'Authorization' } })
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const READING = 'concept_id, book_id, book_title, assertion_id, evidence_id, predicate, section, section_start, page, char_offset, excerpt'
const END = 'id, title, canonical_concept_id'
/** Where an idea of the reader's own can be read about. A claim or a question is read where it is made. */
const READ_IN = [...TEACHES, 'claims', 'raises']
/** How many of the reader's own ideas one plan looks for passages on. */
const MOST_IDEAS = 60

type Book = { title: string; deleted_at: string | null } | null
type Evidence = { id: string; book_id: number | null; page: number | null; char_offset: number | null; excerpt: string; stale_at: string | null; book: Book }
type End = { id: string; title: string; canonical_concept_id: string | null }
const stands = (e: Evidence) => !e.stale_at && !!e.book && !e.book.deleted_at

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams
  const concept = query.get('concept'), idea = query.get('idea')
  const known = atlasConcepts()
  if (!concept && !idea) return reply({ goals: [...known.values()].map(({ id, name }) => ({ id, name })) })

  const authorization = req.headers.get('authorization')
  const userId = await getUserFromToken(authorization)
  if (!userId) return reply({ error: 'Sign in to make a plan' }, 401)
  if (concept ? !known.has(concept) : !UUID.test(idea!)) return reply({ error: 'There is nothing by that name to plan for' }, 404)

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    ...serverData,
    global: { ...serverData.global, headers: { Authorization: authorization! } },
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const evidence = 'evidence:knowledge_evidence(id, book_id, page, char_offset, excerpt, stale_at, book:books(title, deleted_at))'
  try {
    const links = await supabase.from('knowledge_assertions')
      .select(`id, proposed_by, subject:knowledge_entities!knowledge_assertions_subject_id_fkey(${END}, kind), object:knowledge_entities!knowledge_assertions_object_id_fkey(${END}), ${evidence}`)
      .eq('user_id', userId).eq('predicate', 'assumes').order('created_at').order('id').limit(1000)
    if (links.error) throw new Error(links.error.message)
    // A book that assumes something is not an idea that depends on it. One the reader drew needs no passage.
    const leans = ((links.data ?? []) as unknown as { proposed_by: string; subject: End & { kind: string }; object: End; evidence: Evidence[] }[])
      .filter(l => l.subject.kind !== 'work' && (l.proposed_by === 'reader' || l.evidence.some(stands)))
      .map((l): Lean => ({
        from: l.subject.id, to: l.object.id, toTitle: l.object.title,
        fromConcept: l.subject.canonical_concept_id, toConcept: l.object.canonical_concept_id,
      }))

    if (concept) {
      const [strengths, claims, read] = await Promise.all([
        loadStrengths(userId), claimsEverywhere(userId),
        supabase.from('knowledge_readings').select(READING).eq('user_id', userId)
          .in('concept_id', [concept, ...allPrerequisitesOf(MATHEMATICS, concept)]).order('char_offset').order('evidence_id').limit(1000),
      ])
      if (read.error) throw new Error(read.error.message)
      return reply({ plan: mathsPlan(MATHEMATICS, concept, {
        strengths, claimed: new Set(claims.filter(c => !c.revokedAt && !c.verifiedAt).map(c => c.conceptId)),
        rows: (read.data ?? []) as unknown as ReadingRow[], leans, known, now: new Date(),
      }) })
    }

    const found = await supabase.from('knowledge_ideas').select(END).eq('user_id', userId).eq('id', idea!).maybeSingle()
    if (found.error) throw new Error(found.error.message)
    if (!found.data) return reply({ error: 'This idea is not on your map any more' }, 404)
    const mine = found.data as unknown as End
    const goal: OwnIdea = { id: mine.id, title: mine.title, concept: mine.canonical_concept_id }
    // Nearest the goal first, if there are too many to ask about.
    const wanted = ownWalk(goal, leans, known).order.slice(-MOST_IDEAS)
    const taught = await supabase.from('knowledge_assertions')
      .select(`id, predicate, object_id, subject:knowledge_entities!knowledge_assertions_subject_id_fkey!inner(kind), ${evidence}`)
      .eq('user_id', userId).eq('subject.kind', 'work').in('object_id', wanted).in('predicate', READ_IN).limit(1000)
    if (taught.error) throw new Error(taught.error.message)
    const passages = new Map<string, Passage>()
    const rows = (taught.data ?? []) as unknown as { predicate: string; object_id: string; evidence: Evidence[] }[]
    for (const r of rows.sort((a, b) => READ_IN.indexOf(a.predicate) - READ_IN.indexOf(b.predicate))) {
      const e = r.evidence.filter(stands).sort((a, b) => (a.char_offset ?? 0) - (b.char_offset ?? 0))[0]
      if (e && !passages.has(r.object_id)) {
        passages.set(r.object_id, {
          href: readingHref(e.book_id!, e.page, e.id), book: e.book!.title, section: '', page: e.page, excerpt: unmarked(e.excerpt), predicate: r.predicate,
        })
      }
    }
    return reply({ plan: ownPlan(goal, leans, passages, known) })
  } catch (e) {
    console.error('[knowledge] plan not made:', (e as Error).message)
    return reply({ error: 'Your plan could not be made. Try again.' }, 500)
  }
}
