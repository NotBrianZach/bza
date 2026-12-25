/** Scope controls fresh personal context, not the chat transcript or app guide. */
export const SCOPE_MODES = ['current', 'smart', 'library', 'feed', 'practice', 'game', 'all', 'app', 'custom'] as const
export type ScopeMode = typeof SCOPE_MODES[number]
export const SECTIONS = ['library', 'feed', 'practice', 'game'] as const
export type Section = typeof SECTIONS[number]
export type Sections = Record<Section, boolean>
export interface ContextScope { mode: ScopeMode; sections: Sections }

export const SECTION_LABELS: Record<Section, string> = {
  library: 'Library', feed: 'Suggested feed', practice: 'Maths practice', game: 'Play (games)',
}
export const SCOPE_LABELS: Record<ScopeMode, string> = {
  current: 'Current page', smart: 'Smart (page + relevant sections)',
  library: 'Library only', feed: 'Feed only', practice: 'Practice only',
  game: 'Play only', all: 'Everything', app: 'App guide only', custom: 'Custom',
}
const none = (): Sections => ({ library: false, feed: false, practice: false, game: false })
export const DEFAULT_SCOPE: ContextScope = {
  mode: 'current', sections: { library: true, feed: false, practice: false, game: false },
}

/** JSON boundary: reject malformed/unknown modes rather than silently widening access. */
export function parseScope(value: unknown): ContextScope | null {
  if (!value || typeof value !== 'object') return null
  const v = value as Partial<ContextScope>
  if (!SCOPE_MODES.includes(v.mode as ScopeMode)) return null
  if (v.mode === 'custom') {
    if (!v.sections || SECTIONS.some(k => typeof v.sections?.[k] !== 'boolean')) return null
    return { mode: 'custom', sections: {
      library: v.sections.library, feed: v.sections.feed, practice: v.sections.practice, game: v.sections.game,
    } }
  }
  return { mode: v.mode as ScopeMode, sections: v.sections && SECTIONS.every(k => typeof v.sections?.[k] === 'boolean')
    ? { library: v.sections.library, feed: v.sections.feed, practice: v.sections.practice, game: v.sections.game }
    : { ...DEFAULT_SCOPE.sections } }
}

/** Only supported, server-resolved page sections are included automatically. */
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
  scope: ContextScope, pathname: string, surface: 'dock' | 'reader',
  needed: { feed: boolean; practice: boolean; game?: boolean },
): Sections {
  const current = currentSections(pathname, surface)
  switch (scope.mode) {
    case 'current': return current
    case 'smart': return { library: true, feed: current.feed || needed.feed, practice: current.practice || needed.practice, game: current.game || !!needed.game }
    case 'all': return { library: true, feed: true, practice: true, game: true }
    case 'custom': return { ...scope.sections }
    case 'app': return none()
    default: return { ...none(), [scope.mode]: true }
  }
}

/** Deliberately avoid generic "game" and "play" (e.g. game theory in a textbook). */
export function gameNeeded(messages: { content: string }[]): boolean {
  return /\b(correlation (game|chain)s?|tag game|AI Play Along|my saved games|my last game|my offerings)\b/i
    .test(messages.slice(-6).map(m => m.content).join('\n'))
}

export function sectionNames(sections: Sections): string {
  return SECTIONS.filter(k => sections[k]).map(k => SECTION_LABELS[k]).join(' + ') || 'App guide only'
}

/** The reader's existing Page/Chapter selector owns passage context. */
export function beyondBookDefault(scope: ContextScope): ContextScope {
  return scope.mode === 'current' ? { ...scope, mode: 'library' } : scope
}
