import { canonicalFeedUrl, labelForFeedUrl, parseFeedUrl } from '@/lib/feedSources'
import { fetchPseudoFeed } from '@/lib/feedSources'
import { IMPORTER_UA, mayFetch } from '@/lib/robots'
import { parseFeed } from '@/lib/suggest/parse'
import { spend, type Budget } from './budget'
import type { Offer } from './offers'

type FeedOffer = Extract<Offer, { kind: 'feed' }>

async function read(url: string, budget: Budget): Promise<string | null> {
  if (!spend(budget)) return null
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': IMPORTER_UA,
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.8',
      },
      signal: AbortSignal.timeout(8_000),
    })
    return res.ok ? (await res.text()).slice(0, 3_000_000) : null
  } catch { return null }
}

/**
 * A feed that has been read and is one, or null.
 *
 * Given a website it looks for the feed the page itself declares, and does not
 * guess at addresses. A button for a feed that will not load is an error panel
 * on somebody's home page.
 */
export async function findFeed(
  address: string, label: string, budget: Budget,
): Promise<FeedOffer | null> {
  const given = address.trim()
  if (parseFeedUrl(given)) {
    // Read as well as parsed: Reddit refuses without credentials, and a button
    // for it would add a panel that can only show an error.
    const url = canonicalFeedUrl(given)
    if (!spend(budget, 2)) return null
    const posts = await fetchPseudoFeed(url, 30).catch(() => [])
    if (!posts.length) return null
    return { kind: 'feed', url, label: label || labelForFeedUrl(url) || url, entries: posts.length }
  }
  if (!/^https?:\/\/\S+$/i.test(given)) return null

  const asFeed = (url: string, body: string): FeedOffer | null => {
    const doc = parseFeed(body)
    if (!doc.isFeedDocument || !doc.entries.length) return null
    return { kind: 'feed', url, label: label || doc.feedTitle || new URL(url).hostname, entries: doc.entries.length }
  }

  const body = await read(given, budget)
  if (!body) return null
  const direct = asFeed(given, body)
  if (direct) return direct
  // robots.txt is tried twice when a site is slow to answer.
  if (!spend(budget, 2) || (await mayFetch(given)) !== 'yes') return null

  const hrefs = (body.match(/<link\b[^>]*>/gi) ?? [])
    .filter(t => /application\/(?:rss|atom)\+xml/i.test(t) && !/comments/i.test(t))
    .map(t => /\bhref\s*=\s*["']?([^"'\s>]+)/i.exec(t)?.[1]?.replace(/&amp;/g, '&'))
    .filter((h): h is string => !!h).slice(0, 3)
  // A site may declare several, and the fullest is the one people mean.
  const found = await Promise.all(hrefs.map(async href => {
    try {
      const url = new URL(href, given).href
      const text = await read(url, budget)
      return text ? asFeed(url, text) : null
    } catch { return null }
  }))
  return found.filter((f): f is FeedOffer => !!f)
    .sort((a, b) => (b.entries ?? 0) - (a.entries ?? 0))[0] ?? null
}
