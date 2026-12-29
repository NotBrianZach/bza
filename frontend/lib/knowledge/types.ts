/** Shapes shared by the server that proposes and the reader that reviews. */

export type EntityKind =
  | 'concept' | 'claim' | 'argument' | 'definition' | 'example'
  | 'procedure' | 'question' | 'activity' | 'work'

export type Stance = 'undecided' | 'agree' | 'disagree'

export type ReviewSection = 'known' | 'new' | 'connection' | 'question' | 'practice'

export type Operation =
  | 'LINK' | 'CREATE' | 'ALIAS' | 'RELATE' | 'REFINE' | 'GENERALIZE'
  | 'DISTINGUISH' | 'CONTRADICT' | 'ANALOGIZE' | 'SPLIT' | 'MERGE'

export interface Evidence { page: number; offset: number; hash: string; excerpt: string }

/** One end of a connection: something already held, or another proposal. */
export type EndRef = { entity: string; title: string } | { proposal: string; title: string }

export interface ProposalPayload {
  predicate: string
  /** Ideas. */
  kind?: EntityKind
  title?: string
  description?: string
  target?: { entity?: string; canonical?: string; title: string }
  /** Whether it is the idea already held under this title, once the reader has said. */
  sense?: 'same' | 'separate'
  /** Where to practise it, when the atlas has problems on it. */
  href?: string
  /** Connections. */
  from?: EndRef
  to?: EndRef
}

export interface Proposal {
  id: string
  position: number
  section: ReviewSection
  operation: Operation
  payload: ProposalPayload
  evidence: Evidence[]
  rationale: string | null
  confidence: number | null
  subject_key: string
  status: 'pending' | 'accepted' | 'rejected'
  reject_reason: string | null
  result_entity: string | null
}

export interface Ingestion {
  id: string
  section_title: string
  start_page: number
  end_page: number
  start_offset: number
  status: 'running' | 'ready' | 'failed'
  observation: string | null
  note: string | null
  updated_at: string
}

/** How each relation reads between two titles. */
export const PREDICATE_WORDS: Record<string, string> = {
  mentions: 'mentions', assumes: 'depends on', introduces: 'introduces', explains: 'explains',
  demonstrates: 'demonstrates', applies: 'applies', exercises: 'gives practice in', assesses: 'tests',
  proves: 'proves', claims: 'claims', raises: 'asks', supports: 'supports', refines: 'refines',
  generalizes: 'generalizes', distinguished_from: 'is not the same as', contradicts: 'contradicts',
  analogous_to: 'is analogous to',
}

export const titleKey = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase()

/** A book being read chapter by chapter. Money is what the reader is charged, in dollars. */
export interface Batch {
  id: string
  provider: 'cloud' | 'local'
  budget: number | null
  state: 'active' | 'paused' | 'cancelled' | 'done'
  note: string | null
  updated_at: string
}
export interface BatchItem {
  id: string
  section_title: string
  start_page: number
  state: 'queued' | 'running' | 'ready' | 'failed' | 'cancelled'
  attempt: number
  next_try_at: string
  spent: number
  error: string | null
}
export interface BookQueueState {
  batch: Batch | null
  items: BatchItem[]
  /** The reader's own computer, if it has been set up. */
  worker: { model: string | null; last_seen_at: string | null } | null
  /** What has not been read. Only when asked for, as the whole text has to be opened. */
  left?: { chapters: number; characters: number }
}
