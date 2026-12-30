/**
 * Client-side analytics — thin wrapper around POST /api/analytics/event.
 *
 * Fire-and-forget. Never throws. Never blocks user actions.
 *
 * See supabase/setup/49_analytics_events.sql for the DB schema and
 * frontend/app/api/analytics/event/route.ts for the server side.
 */

const SESSION_KEY = 'bza-analytics-session'

/** Whether this browser had been here before this page was opened. */
const before = (() => { try { return typeof window !== 'undefined' && !!localStorage.getItem(SESSION_KEY) } catch { return false } })()
export const hasVisitedBefore = () => before

/** An address on /auth can hold a one-use sign-in code. */
const whereNow = () => window.location.pathname + (window.location.pathname.startsWith('/auth') ? '' : window.location.search)

function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'ssr'
  try {
    let sid = localStorage.getItem(SESSION_KEY)
    if (!sid) {
      sid = crypto.randomUUID?.() ?? `anon-${Date.now()}-${Math.random().toString(36).slice(2)}`
      localStorage.setItem(SESSION_KEY, sid)
    }
    return sid
  } catch {
    return `session-${Date.now()}`
  }
}

export type AnalyticsEvent =
  | 'visit'
  | 'demo_idea_opened'
  | 'demo_answered'
  | 'demo_finished'
  | 'demo_keep_clicked'
  | 'learn_answered'
  | 'tutor_answered'
  | 'signup_opened'
  | 'signup_google'
  | 'account_ready'
  | 'account_book'
  | 'book_upload'
  | 'book_open'
  | 'chat_message_sent'
  | 'problem_workspace_opened'
  | 'flashcard_reviewed'
  | 'translate_page'
  | 'tts_played'
  | 'signup_completed'
  | 'upgrade_clicked'
  | 'listen_game_started'
  | 'listen_turn_played'

export function track(name: AnalyticsEvent | string, props?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return
  const body = JSON.stringify({
    name,
    props: props ?? {},
    session_id: getOrCreateSessionId(),
    url: whereNow(),
  })
  try {
    // Prefer sendBeacon so navigation-triggered events survive page unload.
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' })
      navigator.sendBeacon('/api/analytics/event', blob)
      return
    }
  } catch { /* fall through */ }
  // Fallback: keepalive fetch.
  try {
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {})
  } catch { /* silent */ }
}
