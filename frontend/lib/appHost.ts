/**
 * Which copy of the site this is.
 *
 * Staging is the production build at another address, so the build cannot say
 * which one it is and the address has to.
 */
export type Site = 'production' | 'preview' | 'development'

const LIVE = /^(www\.)?aireadalong\.com$/i

export function siteFor(host: string | null | undefined, build = process.env.NEXT_PUBLIC_APP_ENV): Site {
  if (build !== 'production') return 'development'
  // No address to go by means no visitor either: a page being built ahead of time.
  if (!host) return 'production'
  return LIVE.test(host.replace(/:\d+$/, '')) ? 'production' : 'preview'
}
