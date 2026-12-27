/**
 * Who the importer says it is, and whether a site lets it in.
 *
 * It used to call itself Chrome and ask nobody. On 2026-12-27 a site banned
 * the address it shares with every other Cloudflare Worker, and said why.
 *
 * The rules are RFC 9309. They cover PAGES a reader points at. Feeds are not
 * checked: a feed is published to be polled by programs, and feed readers do
 * not consult robots.txt for one somebody subscribed to.
 */

export const AGENT = 'AIReadAlong'
export const IMPORTER_UA = `${AGENT}/1.0 (reading companion; +https://aireadalong.com)`

interface Rule { allow: boolean; path: string }

/** The rules that apply to us: those naming us, or else those for everyone. */
export function rulesFor(robots: string, agent = AGENT): Rule[] {
  const named: Rule[] = []
  const everyone: Rule[] = []
  let isNamed = false
  let agents: string[] = []
  let open = false
  for (const raw of robots.split(/\r\n|\r|\n/)) {
    const m = /^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i.exec(raw.replace(/#.*$/, ''))
    if (!m) continue
    const key = m[1].toLowerCase()
    if (key === 'user-agent') {
      // Agent lines in a row share the rules that follow them.
      if (!open) agents = []
      open = true
      agents.push(m[2].split('/')[0].trim().toLowerCase())
      if (agents.includes(agent.toLowerCase())) isNamed = true
    } else if (key === 'allow' || key === 'disallow') {
      open = false
      if (!m[2]) continue // "Disallow:" with nothing after it forbids nothing
      const rule = { allow: key === 'allow', path: m[2] }
      if (agents.includes(agent.toLowerCase())) named.push(rule)
      if (agents.includes('*')) everyone.push(rule)
    }
  }
  return isNamed ? named : everyone
}

/** Longest matching rule wins, and a tie goes to Allow. */
export function allowedBy(rules: Rule[], url: string): boolean {
  const u = new URL(url)
  const path = u.pathname + u.search
  if (u.pathname === '/robots.txt') return true
  let best: Rule | null = null
  for (const rule of rules) {
    const anchored = rule.path.endsWith('$')
    const body = (anchored ? rule.path.slice(0, -1) : rule.path)
      .split(/\*+/).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*')
    let hit = false
    try { hit = new RegExp(`^${body}${anchored ? '$' : ''}`).test(path) } catch { /* not a rule we can read */ }
    if (!hit) continue
    if (!best || rule.path.length > best.path.length
      || (rule.path.length === best.path.length && rule.allow)) best = rule
  }
  return best?.allow ?? true
}

const FRESH_MS = 60 * 60 * 1000
const seen = new Map<string, { at: number; rules: Rule[] }>()

export type Permission = 'yes' | 'no' | 'unknown'

/**
 * May the importer fetch this page?
 *
 * A missing file means yes. A server error or no answer is 'unknown', which
 * callers must not read as a yes: the site may be saying no and failing to.
 */
export async function mayFetch(url: string): Promise<Permission> {
  let origin: string
  try { origin = new URL(url).origin } catch { return 'yes' /* the fetch itself will say what is wrong */ }
  const known = seen.get(origin)
  if (known && Date.now() - known.at < FRESH_MS) return allowedBy(known.rules, url) ? 'yes' : 'no'

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(`${origin}/robots.txt`, {
        headers: { 'User-Agent': IMPORTER_UA },
        signal: AbortSignal.timeout(6_000),
      })
      if (res.status >= 500) continue
      // 500 KB is the most the standard asks anybody to read.
      const rules = res.ok ? rulesFor((await res.text()).slice(0, 500_000)) : []
      if (seen.size > 500) seen.clear()
      seen.set(origin, { at: Date.now(), rules })
      return allowedBy(rules, url) ? 'yes' : 'no'
    } catch { /* once more, then unknown */ }
  }
  return 'unknown'
}
