/**
 * From what the models said to what the reader is shown.
 *
 * Pure, so the rules are testable without a model:
 *   - nothing without a passage that says it
 *   - nothing the reader has already turned down
 *   - nothing already on their map under the same name
 *   - fewer and better: hard caps, strongest first
 */

import { locateQuote, type Passage } from './passages'
import {
  titleKey, type EndRef, type EntityKind, type Evidence, type Operation, type Proposal,
  type ProposalPayload, type ReviewSection,
} from './types'

export interface Item {
  id: string
  kind: EntityKind
  title: string
  description: string
  predicate: string
  evidence: Evidence
  passage: number
}

export interface Held { id: string; kind: EntityKind; title: string; description?: string | null; aliases?: string[] }
export interface AtlasEntry { id: string; name: string; summary?: string; href?: string }
/** `fingerprint` is null on rows older than it, which are matched on their subject. */
export interface Turned { subject_key: string; reject_reason: string | null; fingerprint?: string | null }

export const CAPS: Record<ReviewSection, number> = { known: 10, new: 8, connection: 8, question: 4, practice: 4 }
/** Below this the critic was not persuaded. */
export const KEEP_AT = 0.5

const ITEM_KINDS = new Set<EntityKind>(['concept', 'claim', 'argument', 'definition', 'example', 'procedure', 'question'])
const TREATMENTS = new Set(['mentions', 'introduces', 'explains', 'demonstrates', 'applies', 'proves', 'assumes'])
const RELATIONS: Record<string, Operation> = {
  assumes: 'RELATE', applies: 'RELATE', supports: 'RELATE', demonstrates: 'RELATE', proves: 'RELATE',
  refines: 'REFINE', generalizes: 'GENERALIZE', distinguished_from: 'DISTINGUISH',
  contradicts: 'CONTRADICT', analogous_to: 'ANALOGIZE',
}
export const RELATION_NAMES = Object.keys(RELATIONS)

/**
 * What may be the same as what. One text's concept is another's claim ("machines
 * beyond arithmetic"), so those may match and the critic decides, seeing both.
 * An example or a question is never the same thing as a concept, and an atlas
 * node is only ever a concept.
 */
const SORT: Partial<Record<EntityKind, string>> = { concept: 'idea', definition: 'idea', claim: 'claim', argument: 'claim' }
const mayBe = (a: EntityKind, b: EntityKind) => a === b || (!!SORT[a] && !!SORT[b])
const inAtlas = (k: EntityKind) => SORT[k] === 'idea' || k === 'procedure'

const text = (v: unknown, max: number) =>
  (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')
const list = (v: unknown): Record<string, unknown>[] =>
  (Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === 'object') : [])
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)

/** The object in a reply, whatever was written around it. Null if there is none. */
export function parseReply(reply: string): Record<string, unknown> | null {
  const a = reply.indexOf('{')
  const b = reply.lastIndexOf('}')
  if (a < 0 || b <= a) return null
  const body = reply.slice(a, b + 1)
  // TeX in a string is the usual way this fails: "\alpha" is not a JSON escape.
  for (const s of [body, body.replace(/\\(?!["\\/bfnrtu])/g, '\\\\')]) {
    try {
      const v = JSON.parse(s)
      if (v && typeof v === 'object' && !Array.isArray(v)) return v
    } catch { /* try the next */ }
  }
  return null
}

/**
 * A reply that is only words. Asked to talk, a model often leaves off any wrapping it
 * was told to use, so both are taken. Null if it is empty, or wrapped and broken.
 */
export function parseWords(reply: string): { reply: string } | null {
  const wrapped = parseReply(reply)?.reply
  const words = (typeof wrapped === 'string' ? wrapped : reply).trim()
  return words && !/^(?:```|\{)/.test(words) ? { reply: words } : null
}

export type Hash = (raw: string) => string

export function toEvidence(quote: unknown, hint: unknown, passages: Passage[], hash: Hash) {
  const found = locateQuote(text(quote, 2_000), passages, num(hint))
  return found && {
    passage: found.passage.n,
    evidence: { page: found.passage.page, offset: found.passage.offset, hash: hash(found.passage.raw), excerpt: found.excerpt },
  }
}

/** Pass 1's reply, kept only where the book really says it. */
export function readItems(replies: (Record<string, unknown> | null)[], passages: Passage[], hash: Hash): Item[] {
  const out: Item[] = []
  const seen = new Set<string>()
  for (const reply of replies) {
    for (const raw of list(reply?.items)) {
      const kind = raw.kind as EntityKind
      const title = text(raw.title, 160)
      if (!ITEM_KINDS.has(kind) || !title) continue
      const key = `${kind}:${titleKey(title)}`
      if (seen.has(key)) continue
      const at = toEvidence(raw.quote, raw.passage, passages, hash)
      if (!at) continue
      seen.add(key)
      const treatment = String(raw.treatment ?? '')
      out.push({
        id: `i${out.length + 1}`, kind, title, description: text(raw.description, 600),
        predicate: kind === 'question' ? 'raises' : kind === 'claim' || kind === 'argument' ? 'claims'
          : TREATMENTS.has(treatment) ? treatment : 'mentions',
        ...at,
      })
    }
  }
  return out
}

/** Words worth matching on, crudely singular. */
export function words(s: string): Set<string> {
  return new Set((s.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [])
    .filter(w => !STOP.has(w)).map(w => (w.length > 4 ? w.replace(/(?:ies|es|s)$/, m => (m === 'ies' ? 'y' : '')) : w)))
}
const STOP = new Set(('the and for with that this from are was were has have had not but its their they them which what when '
  + 'who how why can could will would should into than then there these those about over under between more most some any all one two').split(' '))

/** The candidates whose names share the most words with what was found. */
export function shortlist<T>(items: { title: string; description?: string }[], pool: T[], name: (t: T) => string, max: number): T[] {
  const titles = new Set<string>()
  const bodies = new Set<string>()
  for (const i of items) {
    words(i.title).forEach(w => titles.add(w))
    words(i.description ?? '').forEach(w => bodies.add(w))
  }
  return pool
    .map(t => {
      const w = [...words(name(t))]
      const hit = w.reduce((n, x) => n + (titles.has(x) ? 1 : bodies.has(x) ? 0.4 : 0), 0)
      return { t, score: w.length ? hit / Math.sqrt(w.length) : 0 }
    })
    .filter(x => x.score > 0.39)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map(x => x.t)
}

export interface Draft {
  /** What the critic calls it. */
  ref: string
  section: ReviewSection
  operation: Operation
  payload: ProposalPayload
  evidence: Evidence[]
  passage: number
  rationale: string
  subject_key: string
}

/** Passes 1 and 2 together: everything that could be proposed. */
export function draft(opts: {
  items: Item[]
  reply: Record<string, unknown> | null
  held: Held[]
  atlas: AtlasEntry[]
  turned: Turned[]
  passages: Passage[]
  hash: Hash
  newId: () => string
}): { drafts: Draft[]; ids: Map<string, string> } {
  const { items, reply, held, atlas, passages, hash } = opts
  const refused = new Set(opts.turned.filter(t => !t.fingerprint).map(t => t.subject_key))
  const byItem = new Map(items.map(i => [i.id, i]))
  /** draft ref → proposal id, given out now so connections can point at them. */
  const ids = new Map<string, string>()

  // Two names for one idea inside the chapter: the later is folded into the
  // earlier, whichever order the model wrote them in.
  const stand = new Map<string, string>()
  const root = (id: string): string => { const n = stand.get(id); return n ? root(n) : id }
  for (const d of list(reply?.duplicates)) {
    const [a, b] = [root(String(d.keep)), root(String(d.drop))]
    if (byItem.has(a) && byItem.has(b) && a !== b) stand.set(b, a)
  }

  // A name two kept ideas share says nothing about which is meant, so only the
  // model's own answer can pick one of them.
  const heldBy = new Map<string, Held | undefined>()
  for (const h of held) {
    for (const t of new Set([h.title, ...(h.aliases ?? [])].map(titleKey))) {
      const key = `${SORT[h.kind] ?? h.kind}:${t}`
      heldBy.set(key, heldBy.has(key) ? undefined : h)
    }
  }
  const atlasBy = new Map(atlas.map(a => [titleKey(a.name), a]))

  // Named by position in the lists the model was shown: K1 is held[0], A1 atlas[0].
  const target = (ref: unknown): { held?: Held; atlas?: AtlasEntry } => {
    const m = /^([KA])(\d+)$/.exec(String(ref ?? ''))
    if (!m) return {}
    return m[1] === 'K' ? { held: held[Number(m[2]) - 1] } : { atlas: atlas[Number(m[2]) - 1] }
  }
  const links = new Map<string, { held?: Held; atlas?: AtlasEntry; why: string }>()
  for (const l of list(reply?.same)) {
    const to = target(l.as)
    const id = root(String(l.item))
    const kind = byItem.get(id)?.kind
    if (!kind || links.has(id)) continue
    if ((to.held && mayBe(kind, to.held.kind)) || (to.atlas && inAtlas(kind))) links.set(id, { ...to, why: text(l.why, 300) })
  }

  // The models see short labels and sometimes write them into a sentence.
  const plain = (s: string) => s.replace(/\b(?:[KA]|i)\d+\b/g, ref => {
    const t = target(ref)
    const name = t.held?.title ?? t.atlas?.name ?? byItem.get(ref)?.title
    return name ? `“${name}”` : ref
  })

  const drafts: Draft[] = []
  const used = new Set<string>()
  for (const item of items) {
    if (root(item.id) !== item.id) continue
    // An identical name is the same thing whether or not the model said so.
    const link: { held?: Held; atlas?: AtlasEntry; why: string } = links.get(item.id)
      ?? {
        held: heldBy.get(`${SORT[item.kind] ?? item.kind}:${titleKey(item.title)}`),
        atlas: inAtlas(item.kind) ? atlasBy.get(titleKey(item.title)) : undefined, why: '',
      }
    const base = { ref: item.id, evidence: [item.evidence], passage: item.passage }
    let d: Draft
    if (link.held) {
      const renamed = titleKey(link.held.title) !== titleKey(item.title)
        && !(link.held.aliases ?? []).some(a => titleKey(a) === titleKey(item.title))
      d = {
        ...base, section: 'known', operation: renamed ? 'ALIAS' : 'LINK',
        payload: {
          predicate: item.predicate, kind: link.held.kind, title: item.title, description: item.description,
          target: { entity: link.held.id, title: link.held.title },
        },
        rationale: plain(link.why), subject_key: `known:${titleKey(link.held.title)}`,
      }
    } else if (link.atlas) {
      d = {
        ...base, section: 'known', operation: 'LINK',
        payload: {
          predicate: item.predicate, kind: 'concept', title: link.atlas.name, description: item.description,
          target: { canonical: link.atlas.id, title: link.atlas.name }, href: link.atlas.href,
        },
        rationale: plain(link.why), subject_key: `known:${titleKey(link.atlas.name)}`,
      }
    } else {
      d = {
        ...base, section: item.kind === 'question' ? 'question' : 'new', operation: 'CREATE',
        payload: { predicate: item.predicate, kind: item.kind, title: item.title, description: item.description },
        rationale: '', subject_key: `idea:${titleKey(item.title)}`,
      }
    }
    if (refused.has(d.subject_key) || used.has(d.subject_key)) continue
    used.add(d.subject_key)
    ids.set(item.id, opts.newId())
    drafts.push(d)
  }

  const end = (ref: unknown): EndRef | null => {
    const h = target(ref).held
    if (h) return { entity: h.id, title: h.title }
    const id = root(String(ref ?? ''))
    const d = drafts.find(x => x.ref === id)
    if (!d) return null
    // Linked to something they hold: the connection is to that, not to the link.
    if (d.payload.target?.entity) return { entity: d.payload.target.entity, title: d.payload.target.title }
    return { proposal: ids.get(id)!, title: d.payload.title! }
  }
  const same = (a: EndRef, b: EndRef) =>
    ('entity' in a ? a.entity : a.proposal) === ('entity' in b ? b.entity : b.proposal)

  let n = 0
  for (const r of list(reply?.relations)) {
    const predicate = String(r.relation ?? '')
    const operation = Object.prototype.hasOwnProperty.call(RELATIONS, predicate) ? RELATIONS[predicate] : null
    const from = end(r.from)
    const to = end(r.to)
    const at = toEvidence(r.quote, r.passage, passages, hash)
    const why = plain(text(r.why, 400))
    if (!operation || !from || !to || !at || !why || same(from, to)) continue
    const key = `link:${titleKey(from.title)}|${predicate}|${titleKey(to.title)}`
    if (refused.has(key) || used.has(key)) continue
    used.add(key)
    const ref = `r${++n}`
    ids.set(ref, opts.newId())
    drafts.push({
      ref, section: 'connection', operation, payload: { predicate, from, to },
      evidence: [at.evidence], passage: at.passage, rationale: why, subject_key: key,
    })
  }

  let p = 0
  for (const a of list(reply?.practice)) {
    const title = text(a.title, 160)
    const description = text(a.task, 800)
    const at = toEvidence(a.quote, a.passage, passages, hash)
    const key = `practice:${titleKey(title)}`
    if (!title || !description || !at || refused.has(key) || used.has(key)) continue
    used.add(key)
    const ref = `p${++p}`
    ids.set(ref, opts.newId())
    drafts.push({
      ref, section: 'practice', operation: 'CREATE',
      payload: { predicate: 'exercises', kind: 'activity', title, description },
      evidence: [at.evidence], passage: at.passage, rationale: '', subject_key: key,
    })
  }
  return { drafts, ids }
}

/**
 * What a suggestion is and which words it came from.
 *
 * A rejection is remembered by this, so exactly the same suggestion is never made
 * twice, and the same idea found in other words may be.
 */
export function fingerprint(d: Draft, hash: Hash): string {
  const p = d.payload
  const ends = p.from && p.to ? [p.from.title, p.to.title] : [p.target?.canonical ?? p.target?.title ?? p.title ?? '']
  return hash(JSON.stringify([d.evidence.map(e => e.hash).sort(), d.operation, p.predicate, ...ends.map(titleKey)]))
}

export type Row = Omit<Proposal, 'status' | 'reject_reason' | 'result_entity'>

/** Pass 3's reply decides what survives, and the caps decide how much. */
export function settle(
  drafts: Draft[], ids: Map<string, string>, reply: Record<string, unknown> | null,
): Row[] {
  const verdict = new Map(list(reply?.verdicts).map(v => [String(v.id), v]))
  const judged = drafts.map(d => {
    const v = verdict.get(d.ref)
    const score = Math.max(0, Math.min(1, num(v?.score) ?? 0))
    const title = text(v?.title, 160)
    const description = text(v?.description, 600)
    // The critic may put an idea better, but not rename what is already named.
    const payload = d.operation === 'CREATE'
      ? { ...d.payload, ...(title ? { title } : {}), ...(description ? { description } : {}) } : d.payload
    return { ...d, payload, score }
  }).filter(d => d.score >= KEEP_AT)

  const kept: typeof judged = []
  for (const section of ['known', 'new', 'question', 'practice'] as const) {
    kept.push(...judged.filter(d => d.section === section).sort((a, b) => b.score - a.score).slice(0, CAPS[section]))
  }
  // A connection cannot outlive the ideas it joins.
  const alive = new Map(kept.map(d => [ids.get(d.ref)!, d]))
  const live = (e: EndRef) => 'entity' in e || alive.has(e.proposal)
  const named = (e: EndRef): EndRef => ('proposal' in e ? { ...e, title: alive.get(e.proposal)!.payload.title! } : e)
  const links = judged
    .filter(d => d.section === 'connection' && live(d.payload.from!) && live(d.payload.to!))
    .sort((a, b) => b.score - a.score).slice(0, CAPS.connection)
    .map(d => ({ ...d, payload: { ...d.payload, from: named(d.payload.from!), to: named(d.payload.to!) } }))

  return [...kept, ...links].map((d, position) => ({
    id: ids.get(d.ref)!, position, section: d.section, operation: d.operation, payload: d.payload,
    evidence: d.evidence, rationale: d.rationale || null, confidence: d.score, subject_key: d.subject_key,
  }))
}
