import { supabase } from './supabase'
import { authedFetch } from './authedFetch'

const KEY = 'bza-guest-ticket'

/** Before signing in or up: remember which guest this browser is, if it is one. */
export async function rememberGuest(): Promise<void> {
  try {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user || session.user.email) return
    const res = await authedFetch('/api/guest', { method: 'POST', body: '{}' })
    const { ticket } = await res.json() as { ticket?: string }
    if (ticket) localStorage.setItem(KEY, ticket)
  } catch { /* they can still sign up; only what they did as a guest stays behind */ }
}

/** After: bring the guest's practice and connection games over. How many of each came. */
export async function claimGuest(): Promise<{ moved: number; games: number }> {
  const none = { moved: 0, games: 0 }
  const ticket = localStorage.getItem(KEY)
  if (!ticket) return none
  const res = await authedFetch('/api/guest', { method: 'POST', body: JSON.stringify({ ticket }) })
  // Asked and answered. Kept only when the server could not finish.
  if (res.status < 500) localStorage.removeItem(KEY)
  return res.ok ? { ...none, ...(await res.json()) as Partial<typeof none> } : none
}
