export interface PinnedFeed {
  id: string
  label: string
  url: string
  expanded?: boolean // start expanded on home page
}

const KEY = 'bza-pinned-feeds'

/*
 * No Reddit here. Reddit stopped serving feeds anonymously, so
 * `feed://reddit/programming` is a guaranteed 503 from /api/feed until
 * REDDIT_CLIENT_ID / REDDIT_CLIENT_SECRET are set — a first-time visitor's
 * home page opened with one panel already in an error state. Reddit is still
 * in FeedBrowser's presets, where picking it is a choice and the 503 carries
 * the remedy; what it cannot be is a default.
 */
const DEFAULT_FEEDS: PinnedFeed[] = [
  { id: 'aeon-default', label: 'Aeon essays', url: 'https://aeon.co/feed.rss' },
  { id: 'quanta-default', label: 'Quanta Magazine', url: 'https://www.quantamagazine.org/feed/' },
  { id: 'bbc-default', label: 'BBC World News', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
]

/** Put there for everybody, so not something this reader chose. */
export const isDefaultFeed = (id: string) => DEFAULT_FEEDS.some(f => f.id === id)

/**
 * Drop defaults we have since retired from feeds that were seeded before the
 * retirement. Dropping the default out of DEFAULT_FEEDS only helps a browser
 * with no stored key; everyone who has ever loaded the home page has the dead
 * Reddit panel written to localStorage and would keep it forever.
 *
 * Matched on the seeded id, not the url, so a Reddit feed the reader pinned
 * themselves (id is a `Date.now()` string) is left alone.
 */
const RETIRED_DEFAULT_IDS = ['reddit-programming']

export function getPinnedFeeds(): PinnedFeed[] {
  if (typeof window === 'undefined') return DEFAULT_FEEDS
  try {
    const stored = localStorage.getItem(KEY)
    if (stored === null) return DEFAULT_FEEDS
    const feeds: PinnedFeed[] = JSON.parse(stored)
    if (!Array.isArray(feeds)) return DEFAULT_FEEDS
    const kept = feeds.filter(f => !RETIRED_DEFAULT_IDS.includes(f?.id))
    if (kept.length !== feeds.length) localStorage.setItem(KEY, JSON.stringify(kept))
    return kept
  } catch { return DEFAULT_FEEDS }
}

export function savePinnedFeeds(feeds: PinnedFeed[]): void {
  localStorage.setItem(KEY, JSON.stringify(feeds))
}

export function pinFeed(label: string, url: string): PinnedFeed {
  const feeds = getPinnedFeeds()
  const existing = feeds.find(f => f.url === url)
  if (existing) return existing
  const feed: PinnedFeed = { id: Date.now().toString(), label, url }
  savePinnedFeeds([...feeds, feed])
  return feed
}

export function unpinFeed(id: string): void {
  savePinnedFeeds(getPinnedFeeds().filter(f => f.id !== id))
}

export function isFeedPinned(url: string): boolean {
  return getPinnedFeeds().some(f => f.url === url)
}

export function setFeedExpanded(id: string, expanded: boolean): void {
  savePinnedFeeds(getPinnedFeeds().map(f => f.id === id ? { ...f, expanded } : f))
}

export function reorderFeeds(feeds: PinnedFeed[]): void {
  savePinnedFeeds(feeds)
}

export function renameFeed(id: string, label: string): void {
  savePinnedFeeds(getPinnedFeeds().map(f => f.id === id ? { ...f, label } : f))
}

