/**
 * A site telling us no, as opposed to a page that failed to load.
 *
 * Imports nothing, so tests/fetch-url-extract.mjs compiles it whole.
 *
 * The difference matters twice. A ban notice is a page of ordinary prose, so
 * it passed every length check and was saved as an article: on 2026-12-27
 * adding a Hacker News story shelved "Your IP address has been blocked" from
 * eprint.iacr.org. And a page that failed is worth trying another way, while a
 * site that has refused should not be asked again through somebody else.
 */
export class SiteRefused extends Error {
  constructor(url: string) {
    let host = 'That site'
    try { host = new URL(url).hostname.replace(/^www\./, '') } catch { /* keep the general name */ }
    super(`${host} does not allow apps like this one to download that page. Open the link in your `
      + 'browser, save the page or PDF, and add the file on the Upload page.')
    this.name = 'SiteRefused'
  }
}

/** Sites that have asked us, in words, to stop. Not fetched at all. */
const REFUSED_HOSTS = ['eprint.iacr.org']

export function hostHasRefused(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase()
    return REFUSED_HOSTS.some(h => host === h || host.endsWith(`.${h}`))
  } catch { return false }
}

const NOTICES = [
  /\byour ip(?: address)?(?: of \S+| \(?[\da-f.:]+\)?)? (?:has been|is|was) (?:\w+ )?(?:blocked|banned)\b/i,
  /\b(?:crawler|automated (?:fetches|access|requests|queries))\b[^.]{0,80}\bviolation of\b/i,
]

/**
 * Is this text a ban notice?
 *
 * In a short text, anywhere. In a long one, only as the opening words: the
 * notice that was shelved runs to ten thousand characters and starts with its
 * verdict, while an article about being blocked quotes one further down.
 */
export function isBanNotice(text: string): boolean {
  const plain = text.replace(/\s+/g, ' ').replace(/^[\s#*]+/, '')
  return NOTICES.some(n => n.test(text.length < 4000 ? plain : ''))
    || (NOTICES[0].exec(plain)?.index === 0)
}
