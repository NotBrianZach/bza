import { IMPORTER_UA, mayFetch } from '../robots'
import { hostHasRefused, isBanNotice } from '../siteRefusal'

/**
 * The web tool of a scheduled task, deliberately thin.
 *
 * Text only, size-capped, and it returns the body rather than interpreting it:
 * the model reads an API response better than any parser this could contain.
 *
 * No credentials are ever attached. A task runs unattended on the user's
 * behalf and must not be able to reach anything that trusts this server.
 *
 * robots.txt is asked before every request, redirects included. The errors are
 * written for the model, which is handed them and has few steps left: they say
 * whether to retry and what to do instead.
 */
const FETCH_BUDGET = 60_000
const MAX_HOPS = 5

async function assertMayFetch(url: URL): Promise<void> {
  const permission = hostHasRefused(url.href) ? 'no' : await mayFetch(url.href)
  if (permission === 'no') {
    throw new Error(`${url.hostname} does not allow programs to fetch ${url.pathname}. Do not ask for it `
      + 'again. Use another source, or say that this one could not be read.')
  }
  if (permission === 'unknown') {
    throw new Error(`could not check whether ${url.hostname} allows programs to fetch its pages, so nothing `
      + 'was fetched. Use another source, or say that this one could not be read.')
  }
}

export async function fetchForTask(raw: string): Promise<string> {
  let url: URL
  try { url = new URL(raw) } catch { throw new Error(`not a url: ${raw}`) }

  for (let hop = 0; hop <= MAX_HOPS; hop++) {
    if (url.protocol !== 'https:') throw new Error('only https urls can be fetched')
    await assertMayFetch(url)
    const res = await fetch(url.href, {
      headers: { 'User-Agent': IMPORTER_UA, Accept: '*/*' },
      cache: 'no-store',
      // By hand, because the page a redirect leads to has its own rules.
      redirect: 'manual',
      signal: AbortSignal.timeout(20_000),
    })
    const next = res.status >= 300 && res.status < 400 ? res.headers.get('location') : null
    if (next) {
      await res.body?.cancel()
      try { url = new URL(next, url) } catch { throw new Error(`${url.hostname} redirected to something that is not a url`) }
      continue
    }
    const body = await res.text()
    if (isBanNotice(body.replace(/<[^>]*>/g, ' '))) {
      throw new Error(`${url.hostname} has blocked this app. Do not ask it again. Use another source, or say `
        + 'that this one could not be read.')
    }
    return `HTTP ${res.status}\n\n${body.slice(0, FETCH_BUDGET)}`
  }
  throw new Error(`${url.hostname} redirected too many times`)
}
