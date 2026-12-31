/**
 * What of the reader's own things the librarian may load for a question.
 *
 * The choice is made here and obeyed by the server: a part that is off is never
 * read, not read and hidden. It covers fresh reads only. Earlier messages in
 * the same chat still go along.
 */
export const SECTIONS = ['library', 'feed', 'practice', 'game'] as const
export type Section = typeof SECTIONS[number]
export type Sections = Record<Section, boolean>
export const SECTION_LABELS: Record<Section, string> = { library: 'Library', feed: 'Feed', practice: 'Practice', game: 'Games' }

export const SCOPE_LABELS = {
  smart: 'Whatever fits the question',
  current: 'This page only',
  library: 'Library only',
  feed: 'Feed only',
  practice: 'Practice only',
  game: 'Games only',
  all: 'Everything',
  app: 'None of my things',
  custom: 'Let me choose',
} as const
export type ScopeMode = keyof typeof SCOPE_LABELS
export const SCOPE_MODES = Object.keys(SCOPE_LABELS) as ScopeMode[]
export interface ContextScope { mode: ScopeMode; sections: Sections }

const only = (...on: Section[]): Sections =>
  Object.fromEntries(SECTIONS.map(s => [s, on.includes(s)])) as Sections

/** The library always, and the rest when the page or the question is about it. */
export const DEFAULT_SCOPE: ContextScope = { mode: 'smart', sections: only('library') }

/** Null for anything malformed: a choice nobody made must not widen what is read. */
export function parseScope(value: unknown): ContextScope | null {
  const v = value as Partial<ContextScope> | null
  if (!v || typeof v !== 'object' || !SCOPE_MODES.includes(v.mode as ScopeMode)) return null
  const whole = SECTIONS.every(s => typeof v.sections?.[s] === 'boolean')
  if (v.mode === 'custom' && !whole) return null
  return { mode: v.mode as ScopeMode, sections: whole ? only(...SECTIONS.filter(s => v.sections![s])) : DEFAULT_SCOPE.sections }
}

/** What the page they are on is about. */
export function currentSections(pathname: string, surface: 'dock' | 'reader' = 'dock'): Sections {
  const path = pathname.split(/[?#]/)[0].replace(/\/+$/, '') || '/'
  const under = (root: string) => path === root || path.startsWith(root + '/')
  return {
    library: path === '/' || path === '/dashboard' || (surface === 'reader' && under('/books')),
    feed: under('/suggest'),
    practice: under('/learn') || under('/quiz'),
    game: under('/play'),
  }
}

export function resolveScope(
  scope: ContextScope, pathname: string, surface: 'dock' | 'reader', asked: Omit<Sections, 'library'>,
): Sections {
  const here = currentSections(pathname, surface)
  switch (scope.mode) {
    case 'smart': return { library: true, feed: here.feed || asked.feed, practice: here.practice || asked.practice, game: here.game || asked.game }
    // Inside a book the page itself belongs to the reader's Page and Book chats.
    case 'current': return here
    case 'all': return only(...SECTIONS)
    case 'app': return only()
    case 'custom': return scope.sections
    default: return only(scope.mode)
  }
}

/** Their own games, and not the word "game" or "play" in a question about a book. */
export function gameNeeded(messages: { content: string }[]): boolean {
  return /\b(connection (game|chain)s?|play along|my (saved|last|latest|recent) (connection )?games?|my offerings?)\b/i
    .test(messages.slice(-6).map(m => m.content ?? '').join('\n'))
}
