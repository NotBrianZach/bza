import { skeleton, splitPassages, type Passage } from './passages'
import type { Section } from './sections'

/**
 * Finding a kept passage in the text as it is now.
 *
 * The same page number can hold different words after a book is converted again.
 * So the passage is found by its hash, moved only if there is exactly one place
 * it could have moved to, and otherwise reported gone. It never guesses.
 */
export interface Kept { offset: number; hash: string; excerpt: string }
export type Found = { page: number; moved: boolean } | null

export async function findPassage(
  text: string, sections: Section[], breaks: number[], kept: Kept, hash: (s: string) => Promise<string>,
): Promise<Found> {
  const all: Passage[] = sections.flatMap(s => splitPassages(text, s.start, s.end, breaks))
  for (const p of all) if (p.offset === kept.offset && await hash(p.raw) === kept.hash) return { page: p.page, moved: false }

  const hashes = await Promise.all(all.map(p => hash(p.raw)))
  const same = all.filter((_, i) => hashes[i] === kept.hash)
  if (same.length) return same.length === 1 ? { page: same[0].page, moved: true } : null

  // Cut differently, perhaps, with the same words.
  const words = skeleton(kept.excerpt).key
  if (words.length < 24) return null
  const holds = all.filter(p => skeleton(p.text).key.includes(words))
  return holds.length === 1 ? { page: holds[0].page, moved: true } : null
}

/** The same digest the server stores: see `sha` in ingest.ts. */
export async function browserSha(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32)
}
