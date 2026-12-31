import { authedFetch } from './authedFetch'
import { ensureSession } from './anonAuth'

/**
 * Fetch something that may cost money.
 *
 * Those routes answer 401 to a caller with no account, because every account
 * has a limit and "nobody" cannot have one. So a visitor becomes a guest here,
 * the first time it matters, and the request goes again. Use this for a person
 * asking for something; a page loading by itself should not make accounts.
 */
export async function aiFetch(url: string, init?: RequestInit): Promise<Response> {
  const res = await authedFetch(url, init)
  if (res.status !== 401 || !await ensureSession()) return res
  return authedFetch(url, init)
}
