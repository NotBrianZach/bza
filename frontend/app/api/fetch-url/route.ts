import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'
import { logUnitCall } from '@/lib/apiCost'
import { checkQuota } from '@/lib/apiQuota'
import { isSupadataUrl } from '@/lib/supadata'
// `schemaHeaders` went with the raw `get_user_quota` RPC that billableUser used
// to make — this file no longer talks to PostgREST by hand at all.
import { serverData } from '@/lib/supabaseSchema'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'

async function fetchViaSupadata(url: string): Promise<{
  title: string; channelName?: string; markdown: string; requestType: string
}> {
  const apiKey = process.env.SUPADATA_API_KEY
  if (!apiKey) throw new Error('Supadata API not configured — contact support.')

  const videoId = url.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/)?.[1]

  if (videoId) {
    // oEmbed: title + channel
    const oembed = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
    ).then(r => r.ok ? r.json() as Promise<{ title?: string; author_name?: string }> : {}).catch(() => ({}))
    const title = decodeEntities((oembed as any).title ?? 'YouTube Video')
    const channelName = decodeEntities((oembed as any).author_name ?? '')

    // Supadata transcript
    const res = await fetch(
      `https://api.supadata.ai/v1/youtube/transcript?videoId=${videoId}&text=true`,
      { headers: { 'x-api-key': apiKey } }
    )
    if (!res.ok) {
      // Fallback to direct timedtext
      const fallback = await fetchTimedText(videoId)
      if (fallback) {
        return { title, channelName, markdown: `# ${title}\n\n*${channelName}*\n\n${fallback}`, requestType: 'youtube_transcript' }
      }
      throw new Error(`Transcript not available for this video (${res.status})`)
    }
    const data = await res.json() as { content?: string }
    const transcript = data.content?.trim()
    if (!transcript) throw new Error('No transcript available for this video')
    return { title, channelName, markdown: `# ${title}\n\n*${channelName}*\n\n${transcript}`, requestType: 'youtube_transcript' }
  }

  // Other social media — Supadata web content
  const res = await fetch(
    `https://api.supadata.ai/v1/web/scrape?url=${encodeURIComponent(url)}`,
    { headers: { 'x-api-key': apiKey } }
  )
  if (!res.ok) throw new Error(`Could not fetch content from this URL (Supadata ${res.status})`)
  const data = await res.json() as { content?: string; title?: string }
  if (!data.content || data.content.length < 50) throw new Error('No readable content found at this URL')
  return { title: data.title ?? 'Post', markdown: data.content, requestType: 'social_transcript' }
}

// ─── HTML helpers ─────────────────────────────────────────────────────────────

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n)))
}

/**
 * The page furniture, removed before anything looks at the page.
 *
 * Pulled out of `htmlToMarkdown` so that `extractArticleBody` can strip it
 * FIRST and then measure what is left. Measuring a candidate container that
 * still contains its own navigation rewards the wrapper that holds the whole
 * page, which is the opposite of what the scoring there is for.
 */
function stripChrome(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<nav[\s\S]*?<\/nav>/gi, '')
    .replace(/<header[\s\S]*?<\/header>/gi, '')
    .replace(/<footer[\s\S]*?<\/footer>/gi, '')
    .replace(/<aside[\s\S]*?<\/aside>/gi, '')
    .replace(/<form[\s\S]*?<\/form>/gi, '')
}

/**
 * One HTML table as a markdown table, or null when it is not one.
 *
 * Only a table with header cells, at least two columns and no block content
 * qualifies. Older sites lay whole pages out in `<table>`, and turning one of
 * those into a grid would be worse than the run-together text it gets today.
 */
function tableToMarkdown(table: string): string | null {
  if (!/<th[\s>]/i.test(table) || /<(?:p|div|ul|ol|table|h[1-6])[\s>]/i.test(table.replace(/^<table/i, ''))) return null
  const rows = [...table.matchAll(/<tr(?:\s[^>]*)?>([\s\S]*?)<\/tr>/gi)].map(row =>
    [...row[1].matchAll(/<t[hd](?:\s[^>]*)?>([\s\S]*?)<\/t[hd]>/gi)]
      .map(cell => cell[1].replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim()))
    .filter(cells => cells.length > 0)
  const width = Math.max(0, ...rows.map(cells => cells.length))
  if (rows.length < 2 || width < 2) return null
  const line = (cells: string[]) =>
    `| ${Array.from({ length: width }, (_, i) => cells[i] ?? '').join(' | ')} |`
  return [line(rows[0]), line(Array(width).fill('---')), ...rows.slice(1).map(line)].join('\n')
}

function htmlToMarkdown(html: string, baseUrl?: string): string {
  let h = stripChrome(html).replace(/<head[\s>][\s\S]*?<\/head>/i, '')

  /**
   * ── PREFORMATTED TEXT IS SET ASIDE AND PUT BACK AT THE END ───────────────
   *
   * Because the very last step of this function strips the leading whitespace
   * off every line, and inside a <pre> that whitespace IS the content. There
   * was no <pre> handling at all before, so a code listing arrived as its text
   * with the indentation intact — which markdown then read as an indented code
   * block, by accident and only sometimes. Fencing it makes that deliberate,
   * and the placeholder is what keeps the dedent below from undoing it.
   *
   * The placeholder carries no markdown characters and no whitespace, so
   * nothing between here and the restore can split or reinterpret it.
   */
  const pres: string[] = []
  h = h.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, (_, inner: string) => {
    const code = decodeEntities(String(inner).replace(/<[^>]+>/g, '')).replace(/^\n+|\s+$/g, '')
    if (!code) return ''
    pres.push(code)
    return `\n\nPREBLOCK${pres.length - 1}ENDPRE\n\n`
  })

  /**
   * ── TeX IS SET ASIDE TOO ─────────────────────────────────────────────────
   *
   * A formula is not HTML or markdown, and every rule below would edit it as
   * though it were: `a < b` and a later `>` read as one long tag and vanish,
   * and a `|` splits a table cell. The delimiters are the ones MathJax acts on
   * by default. Inline `<code>` is skipped, as MathJax skips it.
   */
  const maths: string[] = []
  h = h.replace(
    /<code[\s>][\s\S]*?<\/code>|\$\$([\s\S]{1,6000}?)\$\$|(?<!\\)\\\[([\s\S]{1,6000}?)\\\]|(?<!\\)\\\(([\s\S]{1,2000}?)\\\)|(\\begin\{(equation|align|gather|multline|eqnarray)(\*?)\}[\s\S]{1,6000}?\\end\{\5\6\})/g,
    (whole, dollars?: string, brackets?: string, inline?: string, env?: string) => {
      const display = dollars ?? brackets ?? env
      const raw = display ?? inline
      // A paragraph boundary inside means these were two unrelated delimiters.
      if (raw === undefined || /<\/?(?:p|div|li|td|th|tr|h[1-6])[\s>]/i.test(raw)) return whole
      const tex = decodeEntities(raw.replace(/<\/?[a-zA-Z][^>]*>/g, ''))
      maths.push(display === undefined
        ? `\\(${tex.replace(/\s+/g, ' ')}\\)`
        : `$$\n${tex.split('\n').map(l => l.trim()).filter(Boolean).join('\n')}\n$$`)
      const token = `MATHSPAN${maths.length - 1}ENDMATH`
      return display === undefined ? token : `\n${token}\n`
    })

  h = h.replace(/<table(?:\s[^>]*)?>(?:(?!<table[\s>])[\s\S])*?<\/table>/gi, table => {
    const markdown = tableToMarkdown(table)
    if (!markdown) return table
    // A bar inside a formula would still end the cell once it is put back.
    for (const [, i] of markdown.matchAll(/MATHSPAN(\d+)ENDMATH/g)) {
      maths[Number(i)] = maths[Number(i)]
        .replace(/\\\|/g, '\\Vert ').replace(/\|/g, '\\vert ')
        .replace(/^\$\$\n([\s\S]*)\n\$\$$/, (_, tex: string) => `\\(${tex.replace(/\n/g, ' ')}\\)`)
    }
    return `\n\n${markdown}\n\n`
  })

  /*
   * Tag names below end in `(?:\s[^>]*)?>` rather than `[^>]*>`. With the
   * loose form `<i` matched `<img>`, `<b` matched `<br>` and `<li` matched
   * `<link>`, which left stray asterisks and italics that ran on for pages.
   */
  h = h
    .replace(/<img\s[^>]*>/gi, tag => {
      const attr = (name: string) =>
        decodeEntities(tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))?.slice(1).find(v => v !== undefined) ?? '')
      const alt = attr('alt').replace(/[[\]\n]/g, ' ').trim()
      const src = attr('src').trim()
      // A picture the author described. Icons, avatars and trackers mostly are
      // not, and a small declared size catches most of the rest.
      const small = ['width', 'height'].some(n => { const v = parseInt(attr(n)); return v > 0 && v < 100 })
      if (!alt || small || !baseUrl) return ''
      try {
        const url = new URL(src, baseUrl)
        if (!src || !/^https?:$/.test(url.protocol)) return ''
        return `\n\n![${alt}](${url.href.replace(/\(/g, '%28').replace(/\)/g, '%29')})\n\n`
      } catch { return '' }
    })
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n\n# $1\n\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n\n## $1\n\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n\n### $1\n\n')
    .replace(/<h[4-6][^>]*>([\s\S]*?)<\/h[4-6]>/gi, '\n\n#### $1\n\n')
    .replace(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi, '\n\n$1\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li(?:\s[^>]*)?>([\s\S]*?)<\/li>/gi, (_, item: string) => `\n- ${item.trim()}`)
    .replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, '\n> $1\n')
    .replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, '**$1**')
    .replace(/<b(?:\s[^>]*)?>([\s\S]*?)<\/b>/gi, '**$1**')
    .replace(/<em(?:\s[^>]*)?>([\s\S]*?)<\/em>/gi, '*$1*')
    .replace(/<i(?:\s[^>]*)?>([\s\S]*?)<\/i>/gi, '*$1*')
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_, c: string) =>
      // Only inline code reaches this — the block kind was set aside above.
      // A backtick inside the text would close the span early, so it goes.
      '`' + String(c).replace(/<[^>]+>/g, '').replace(/`/g, '') + '`')
    .replace(/<[^>]+>/g, '')

  h = decodeEntities(h)

  /**
   * ── THE DEDENT, WHICH IS THE WHOLE REASON THIS FUNCTION WAS TOUCHED ──────
   *
   * Every converter above captures a tag's inner HTML verbatim, and in real
   * source that inner HTML is indented:
   *
   *     <p class="fc-medium">
   *         <b>MathOverflow</b> is part of Stack Overflow's open communities…
   *     </p>
   *
   * becomes a line starting with eight spaces. Four or more is an INDENTED
   * CODE BLOCK in markdown, so the reader rendered that paragraph in a
   * monospace box, horizontally scrollable, with the `**` printed as literal
   * asterisks. Measured on book 697 (a MathOverflow import, 2026-12-16) — the
   * text was fine and the only thing wrong with it was the whitespace in front.
   *
   * It is a whole-line strip rather than a count-the-minimum dedent because
   * nothing this function emits is meaningfully indented: the list markers and
   * the blockquote arrows are written at column zero above, and the one
   * construct where leading space carries meaning is held in `pres` until
   * after this line runs.
   */
  // The non-breaking space is spelled as an escape on purpose: it is
  // invisible in this source and is exactly what an `&nbsp;`-padded line
  // decodes to, so a literal one here would read as a typo and be tidied away.
  h = h.split('\n')
    .map(line => line.replace(/^[ \t\u00a0]+/, '').replace(/[ \t\u00a0]+$/, ''))
    .join('\n')

  h = h.replace(/\n{3,}/g, '\n\n').trim()
    .replace(/MATHSPAN(\d+)ENDMATH/g, (whole, i: string) => maths[Number(i)] ?? whole)

  return h.replace(/PREBLOCK(\d+)ENDPRE/g, (whole, i: string) => {
    const code = pres[Number(i)]
    return code === undefined ? whole : '```\n' + code + '\n```'
  })
}

function extractMeta(html: string): { title: string; description: string } {
  const title = decodeEntities(
    html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i)?.[1] ||
    html.match(/<meta[^>]+content="([^"]+)"[^>]+property="og:title"/i)?.[1] ||
    html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] ||
    'Article'
  ).trim()
  const description = decodeEntities(
    html.match(/<meta[^>]+property="og:description"[^>]+content="([^"]+)"/i)?.[1] ||
    html.match(/<meta[^>]+content="([^"]+)"[^>]+property="og:description"/i)?.[1] ||
    html.match(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i)?.[1] ||
    ''
  ).trim()
  return { title, description }
}

/**
 * Where the matching close tag is, counting nesting.
 *
 * `openEnd` is the index just past the opening tag. Returns -1 when the
 * element is never closed, which real pages do often enough that the callers
 * all treat it as "no candidate here" rather than as an error.
 *
 * This is the piece the old extractor did not have, and the absence of it is
 * most of why it failed: `([\s\S]*?)</div>` stops at the FIRST close tag, which
 * for any container holding a single child element is the child's.
 */
function closeTagIndex(html: string, tag: string, openEnd: number): number {
  const re = new RegExp(`<${tag}\\b[^>]*>|</${tag}\\s*>`, 'gi')
  re.lastIndex = openEnd
  let depth = 1
  let m: RegExpExecArray | null
  while ((m = re.exec(html)) !== null) {
    if (m[0][1] === '/') {
      if (--depth === 0) return m.index
    } else if (!/\/>$/.test(m[0])) {
      depth++
    }
  }
  return -1
}

/** Roughly how much of a fragment a person would actually read. */
function visibleTextLength(fragment: string): number {
  return stripChrome(fragment).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().length
}

/**
 * Class and id words that mean "this holds the text" and "this is furniture".
 *
 * Matched as WORDS rather than as substrings, which is the second half of the
 * MathOverflow failure: the old pattern asked whether `content` appeared
 * anywhere in the class attribute, and `dialog-content` contains it. Splitting
 * on non-alphanumerics and comparing whole tokens is what tells
 * `dialog-content` (a hidden topbar menu) from `post-content` (the answer).
 *
 * The negative list wins over the positive one wherever both match, because a
 * container is named for what it is and the furniture words are the specific
 * ones — `article-nav` is navigation about an article, not an article.
 *
 * `comment` and `answer` are deliberately NOT furniture. On a forum thread —
 * a content type this app imports and renders — the replies are the text.
 */
const BODY_WORDS = new Set([
  'article', 'articlebody', 'content', 'contents', 'post', 'posts', 'postbody',
  'entry', 'story', 'storybody', 'body', 'main', 'question', 'answer', 'answers',
  'text', 'markdown', 'prose', 'richtext', 'blogpost', 'page',
])
const CHROME_WORDS = new Set([
  'nav', 'navbar', 'navigation', 'menu', 'submenu', 'dropdown', 'modal', 'dialog',
  'popup', 'overlay', 'lightbox', 'banner', 'cookie', 'consent', 'gdpr',
  'sidebar', 'aside', 'footer', 'header', 'masthead', 'topbar', 'toolbar',
  'breadcrumb', 'breadcrumbs', 'pagination', 'paging', 'share', 'sharing',
  'social', 'subscribe', 'newsletter', 'signup', 'signin', 'login', 'promo',
  'ad', 'ads', 'advert', 'advertisement', 'sponsor', 'sponsored', 'widget',
  'tooltip', 'skip', 'hidden', 'offscreen', 'sr', 'related', 'recommended',
  'recirc', 'trending', 'paywall', 'search', 'searchbar', 'filter', 'tagmenu',
])

function classifyContainer(attrs: string): 'body' | 'chrome' | 'neutral' {
  const names = [
    ...attrs.matchAll(/\b(?:class|id)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi),
  ].map(m => m[1] ?? m[2] ?? m[3] ?? '').join(' ')
  const words = names.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  if (words.some(w => CHROME_WORDS.has(w))) return 'chrome'
  if (words.some(w => BODY_WORDS.has(w))) return 'body'
  return 'neutral'
}

/**
 * Which rule found the body, so the caller can decide how much to trust it.
 *
 * NOT exported. Next validates the export list of a route file and rejects
 * anything that is not a handler or a known config key, so a type exported
 * from here fails the build rather than being erased quietly.
 */
type BodySource = 'article' | 'main' | 'div' | 'page'

/**
 * The part of the page that is the text, and how confidently.
 *
 * ── WHAT THIS REPLACED, AND THE IMPORT THAT PAID FOR IT ───────────────────
 *
 * Four alternatives tried in order, the third of which was
 *
 *     <div ... (?:class|id)="[^"]*(?:article|content|post|entry|story|body)[^"]*"
 *     ...>([\s\S]{200,}?)</div>
 *
 * — first match wins, substring match on the class, and a non-greedy run to
 * the first `</div>`. Every one of those three is wrong on its own, and on
 * mathoverflow.net all three went wrong together. The first container whose
 * class contained `content` was `<div class="dialog-content">`, a hidden menu
 * in the top bar; the non-greedy run stopped at the first inner `</div>`; and
 * the 257 characters that came back ("184 communities for the curious…") were
 * over the 200-character floor below, so the Jina fallback never ran and the
 * reader got a book whose entire text was a navigation panel. Book 697,
 * imported 2026-12-16 and reproduced from the live page.
 *
 * So: candidates are collected rather than raced, closed by a BALANCED scan
 * rather than at the first close tag, filtered on whole class WORDS rather
 * than substrings, and the one with the most readable text wins. Largest-wins
 * is safe here only because chrome is stripped before measuring — otherwise
 * the outermost wrapper, which contains everything including the navigation,
 * would win every time.
 */
function extractArticleBody(html: string): { body: string; source: BodySource } {
  const clean = stripChrome(html)

  /** The biggest `<article>`/`<main>`, which on a feed page is the post. */
  const biggestOf = (tag: string): string | null => {
    const open = new RegExp(`<${tag}\\b[^>]*>`, 'gi')
    let best: string | null = null
    let bestLen = 0
    let m: RegExpExecArray | null
    while ((m = open.exec(clean)) !== null) {
      const start = m.index + m[0].length
      const end = closeTagIndex(clean, tag, start)
      if (end < 0) continue
      const fragment = clean.slice(start, end)
      const len = visibleTextLength(fragment)
      if (len > bestLen) { best = fragment; bestLen = len }
      // Nested same-tag elements are inside this one and already considered by
      // the scan below; skipping past avoids re-measuring each of them.
      open.lastIndex = end
    }
    return bestLen >= 200 ? best : null
  }

  const article = biggestOf('article')
  if (article) return { body: article, source: 'article' }
  const main = biggestOf('main')
  if (main) return { body: main, source: 'main' }

  let best: string | null = null
  let bestLen = 0
  const divOpen = /<div\b([^>]*)>/gi
  let m: RegExpExecArray | null
  while ((m = divOpen.exec(clean)) !== null) {
    if (classifyContainer(m[1]) !== 'body') continue
    const start = m.index + m[0].length
    const end = closeTagIndex(clean, 'div', start)
    if (end < 0) continue
    const fragment = clean.slice(start, end)
    const len = visibleTextLength(fragment)
    if (len > bestLen) { best = fragment; bestLen = len }
    // Deliberately NOT skipping to `end` here, unlike the tag scan above: a
    // `content` div very often wraps a `post` div that is the better answer,
    // and that inner one is only reachable by continuing through.
  }
  if (best && bestLen >= 200) return { body: best, source: 'div' }

  return { body: clean, source: 'page' }
}

// ─── Jina Reader fallback ─────────────────────────────────────────────────────
// r.jina.ai renders pages headlessly and returns clean markdown.
// Handles paywalls, JS-heavy sites, and bot-blocked domains.

/**
 * The first heading with words in it, for when Jina sends no `Title:`.
 *
 * Images are dropped and links are reduced to their text before measuring,
 * because the heading that fails here fails by being made entirely of
 * furniture: `# ![Image 1: site logo](…/icon-48.png)` is a heading in the
 * markdown sense and is not a title in any sense a reader would accept.
 */
function headingTitle(markdown: string): string | null {
  for (const m of markdown.matchAll(/^#{1,2}\s+(.+)$/gm)) {
    const text = m[1]
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_`]/g, '')
      .trim()
    if (text.length >= 3) return text
  }
  return null
}

/**
 * r.jina.ai's answer, split into the title it states and the text it fetched.
 *
 * ── THE BUG THIS FIXES, FOUND BY CALLING PRODUCTION ───────────────────────
 *
 * Jina does not return bare markdown. It returns a short header block —
 * `Title:`, `URL Source:`, sometimes `Published Time:` — then `Markdown
 * Content:` and the document. This file ignored all of it and took the title
 * from the first `# ` heading in the whole response.
 *
 * On mathoverflow.net that first heading is the site logo and a sign-up modal,
 * so the proposed book was called
 * `![Image 1: site logo](https://…/icon-48.png)**Join MathOverflow**` — while
 * three lines above it Jina had written the real title out in full. The header
 * block also became page one of every Jina-imported book, which is how
 * `Markdown Content:` came to be the first thing a reader saw.
 *
 * Measured against the live endpoint on 2026-12-16, after the floor change
 * below started routing this page to Jina at all: Stack Exchange answers
 * Cloudflare's egress IP inconsistently, so the same URL takes the direct path
 * one minute and this one the next. Both have to produce a readable book.
 *
 * ── THE STRIP ONLY HAPPENS WHEN THE MARKER IS FOUND ───────────────────────
 *
 * `Markdown Content:` is what proves the leading `Key: value` lines were
 * Jina's framing rather than the document's own first paragraph. Without it
 * nothing is removed and nothing is believed — a page that genuinely opens
 * "Title: Of Mice and Men" keeps its first line and gets its title from a
 * heading, which is the behaviour this route has always had.
 */
/**
 * Everything above the article's own heading is furniture. Drop it.
 *
 * ── THE SECOND HALF OF THE SAME COMPLAINT ─────────────────────────────────
 *
 * Fixing the title above left the BODY still wrong. Measured against the live
 * route on 2026-12-16, the MathOverflow import on this path opened like this:
 *
 *     # ![Image 1: site logo](…/icon-48.png)**Join MathOverflow**
 *     By clicking "Sign up", you agree to our terms of service…
 *     Sign up with Google
 *     # OR
 *     Email   Password   Sign up
 *
 * — a sign-up modal, then a navigation list, then "184 communities for the
 * curious" at character 1028. The question itself began at character 4502 of
 * 18110: twenty-five per cent in, which at 420 characters to a page is page
 * ELEVEN. The reader opens a book on page one, so what they would have got is
 * a form.
 *
 * `extractArticleBody` cannot help here. Jina returns MARKDOWN, so by the time
 * this route sees it there is no `<div>` left to pick.
 *
 * ── WHY THE TITLE IS THE RIGHT KNIFE ──────────────────────────────────────
 *
 * Because Jina has just told us what the page is called, and a page's own
 * heading for itself is where its text begins. That is one general fact about
 * documents rather than a list of selectors for sites somebody has to keep up
 * to date — and the alternative, a boilerplate-phrase blocklist, would be
 * exactly such a list, wrong for every site nobody thought of.
 *
 * ── THREE GUARDS, EACH FOR A WAY IT COULD CUT TOO MUCH ────────────────────
 *
 * A short title is not distinctive: "OR" is a heading on the page above, and
 * on a page titled "News" every nav link would match. Twelve characters is the
 * floor.
 *
 * The FIRST match wins, so a "related questions" list repeating the title near
 * the foot cannot be chosen over the real one.
 *
 * And the remainder has to be at least a third of what came in. A title
 * echoed near the end — a colophon, a see-also — would otherwise throw the
 * document away and leave a stub, which is a worse failure than the chrome
 * this removes and a much quieter one.
 */
function trimToTitleHeading(markdown: string, title: string): string {
  const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  const want = key(title)
  if (want.length < 12) return markdown

  for (const m of markdown.matchAll(/^#{1,3}\s+(.+)$/gm)) {
    const text = m[1]
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_`]/g, '')
      .trim()
    if (key(text) !== want) continue
    const rest = markdown.slice(m.index ?? 0)
    return rest.length * 3 >= markdown.length ? rest : markdown
  }
  return markdown
}

/**
 * A list marker followed by a RUN of spaces, which markdown reads as code.
 *
 * ── THE SAME BUG AS THE SCREENSHOT, ARRIVING BY THE OTHER DOOR ────────────
 *
 * `htmlToMarkdown`'s dedent cannot catch this one, because these lines do not
 * begin with whitespace — they begin with a bullet:
 *
 *     *     [We've made an update to our Privacy Policy…](https://meta…)
 *
 * A list item's content is measured from after its marker, so `*` plus five
 * spaces puts the content five columns past where it belongs, and four is the
 * threshold for an indented code block. The reader drew it as a monospace box
 * with a horizontal scrollbar — the exact shape that was reported, two pages
 * into the re-imported book, after the original cause had been fixed.
 *
 * Found by screenshotting the re-import rather than by reading the markdown:
 * the obvious check, `/^(?: {4,}|\t)/`, reports ZERO indented lines on this
 * document because every one of them starts with `*`.
 *
 * Only the run after the marker is collapsed. Leading whitespace BEFORE a
 * marker is how nesting is expressed and is left exactly as it is.
 *
 * Jina-path only. `htmlToMarkdown` writes its own markers with a single space,
 * so there is nothing there to normalise and no reason to run this over output
 * this file produced itself.
 */
function normaliseListIndent(markdown: string): string {
  return markdown.replace(/^([ \t]*)([*+-]|\d{1,9}[.)])[ \t]{2,}(?=\S)/gm, '$1$2 ')
}

function parseJinaReader(raw: string): { title: string; markdown: string } {
  const lines = raw.split('\n')
  const header: Record<string, string> = {}
  let i = 0
  let framed = false

  // Capped rather than open-ended: a document made entirely of `Key: value`
  // lines is a document, not a header, and walking all of it to decide that
  // would be the slowest possible way to learn nothing.
  for (; i < lines.length && i < 12; i++) {
    if (!lines[i].trim()) continue
    const m = lines[i].match(/^([A-Z][A-Za-z ]{1,24}):\s*(.*)$/)
    if (!m) break
    const key = m[1].toLowerCase()
    header[key] = m[2].trim()
    if (key === 'markdown content') { i++; framed = true; break }
  }

  const body = (framed ? lines.slice(i).join('\n') : raw).trim()
  const title = (framed && header['title']) || headingTitle(body) || 'Article'
  /*
   * Only trimmed when Jina framed the response. An unframed body is not
   * necessarily from Jina at all — see the note on `framed` above — and the
   * title there was guessed from a heading, so cutting to that same heading
   * would be reasoning in a circle.
   */
  return {
    title,
    markdown: framed ? normaliseListIndent(trimToTitleHeading(body, title)) : body,
  }
}

/**
 * `userId` is required — pass null explicitly for an anonymous caller.
 *
 * ── BILLED HERE, NOT AT THE CALL SITES ────────────────────────────────────
 *
 * This is the function that makes the paid request, so it is the only place
 * that cannot forget to record one. r.jina.ai reads were the last unbilled paid
 * call in the app and the highest-volume one — every URL import makes at least
 * one — and they went unrecorded for as long as they did precisely because the
 * recording lived at call sites instead of here. A fourth branch added later
 * has to supply a user to compile, which is the property worth having.
 *
 * Billed after the status check and BEFORE the short-content check: a 200 that
 * returns a thin page was still a read Jina served and charged for, so throwing
 * on it must not also throw the cost away. A 429 or 503 is a refusal and bills
 * nothing.
 */
async function fetchViaJina(
  url: string,
  userId: string | null,
): Promise<{ title: string; markdown: string }> {
  const headers: Record<string, string> = {
    'User-Agent': UA,
    'Accept': 'text/plain',
    'X-Return-Format': 'markdown',
    'X-No-Cache': 'true',
  }
  if (process.env.JINA_API_KEY) headers['Authorization'] = `Bearer ${process.env.JINA_API_KEY}`
  const res = await fetch(`https://r.jina.ai/${url}`, { headers })
  if (!res.ok) throw new Error(res.status === 429 || res.status === 503 ? `jina:${res.status}` : `Jina Reader failed (${res.status}) — site may be inaccessible`)
  await logUnitCall(userId, 'jinaRead', 1, {
    model: 'jina-reader', endpoint: 'webpage', provider: 'jina',
  })
  /**
   * Is there a document here?
   *
   * The check moved BELOW the parse, because Jina's header block is about 200
   * characters of framing that would answer yes on its own.
   *
   * The floor was 100, which is not a number that can distinguish a page from
   * a cookie notice. Jina renders the WHOLE page and returns all of it — this
   * same MathOverflow URL comes back at ~14,000 characters — so a response
   * under a few hundred is a failure however it is spelled, and 100 only ever
   * let one through. 400 is still generous: it is about two paragraphs, and a
   * page with less than that to say is not one anybody wanted on their shelf.
   *
   * The error is deliberately the same sentence as before. It is true for both
   * floors and it is what the caller shows the reader.
   */
  const { title, markdown } = parseJinaReader(await res.text())
  if (markdown.length < 400) throw new Error('Jina Reader returned no content for this URL')
  return { title, markdown }
}

async function fetchViaWayback(url: string): Promise<{ title: string; markdown: string }> {
  const checkRes = await fetch(
    `https://archive.org/wayback/available?url=${encodeURIComponent(url)}`,
    { headers: { 'User-Agent': UA } }
  )
  if (!checkRes.ok) throw new Error('Wayback Machine unavailable')
  const checkData = await checkRes.json() as { archived_snapshots?: { closest?: { url: string; available: boolean } } }
  const snapshotUrl = checkData?.archived_snapshots?.closest?.url
  if (!snapshotUrl || !checkData?.archived_snapshots?.closest?.available) {
    throw new Error('No Wayback Machine snapshot available for this URL')
  }
  const res = await fetch(snapshotUrl, { headers: { 'User-Agent': UA } })
  if (!res.ok) throw new Error(`Wayback Machine fetch failed: ${res.status}`)
  const body = await res.text()
  const meta = extractMeta(body)
  const markdown = htmlToMarkdown(extractArticleBody(body).body, url)
  if (markdown.length < 100) throw new Error('Insufficient content from Wayback Machine snapshot')
  return { title: meta.title || 'Article', markdown }
}

// ─── YouTube channels as feeds ────────────────────────────────────────────────

/** True for a single video, which belongs to the transcript path, not here. */
function isYouTubeVideoUrl(u: URL): boolean {
  if (u.hostname.replace(/^www\./, '') === 'youtu.be') return true
  return u.searchParams.has('v')
    || /^\/(shorts|live|embed)\//.test(u.pathname)
}

/**
 * The Atom feed for a YouTube channel, or null if this is not a channel URL.
 *
 * Every channel exposes one at /feeds/videos.xml?channel_id=UC..., which needs
 * no API key and so costs none of the 100/day search quota the full-playback
 * path spends. Two cases:
 *
 *   /channel/UC...  — the id is in the path, so no network call.
 *   /@handle, /c/x, /user/x — the id is not derivable from the URL. The
 *     channel page carries a <link type="application/rss+xml"> pointing at
 *     the feed, so one fetch gets it. Preferred over resolving the handle
 *     through the Data API because that would spend quota on something the
 *     page gives away.
 */
async function youtubeChannelFeedUrl(raw: string): Promise<string | null> {
  let u: URL
  try { u = new URL(raw) } catch { return null }
  const host = u.hostname.replace(/^www\./, '')
  if (host !== 'youtube.com' && host !== 'm.youtube.com') return null
  if (isYouTubeVideoUrl(u)) return null

  const byId = u.pathname.match(/^\/channel\/(UC[\w-]{20,})/)
  if (byId) {
    return `https://www.youtube.com/feeds/videos.xml?channel_id=${byId[1]}`
  }
  if (!/^\/(@[^/]+|c\/[^/]+|user\/[^/]+)\/?/.test(u.pathname)) return null

  const controller = new AbortController()
  const t = setTimeout(() => controller.abort(), 15000)
  try {
    const res = await fetch(u.toString(), {
      signal: controller.signal,
      headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' },
    })
    if (!res.ok) return null
    const html = await res.text()
    const href = html.match(
      /<link[^>]+type="application\/rss\+xml"[^>]*href="([^"]+)"/i
    )?.[1]
      ?? html.match(/"channelId":"(UC[\w-]{20,})"/)?.[1]
    if (!href) return null
    return href.startsWith('http')
      ? decodeEntities(href)
      : `https://www.youtube.com/feeds/videos.xml?channel_id=${href}`
  } catch {
    return null
  } finally {
    clearTimeout(t)
  }
}

// ─── RSS / Atom ───────────────────────────────────────────────────────────────

export interface FeedItem {
  title: string
  content: string
  url: string
  date: string
}

/** How long a cached feed is served without re-asking the upstream. */
const FEED_FRESH_MS = 5 * 60 * 1000
/** How long a cached feed survives to be served when the upstream refuses. */
const FEED_STALE_S = 6 * 60 * 60

function cdata(s: string): string {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim()
}

/**
 * A feed item's body is HTML, but feeds disagree on how they wrap it: CDATA
 * keeps the tags literal, while a bare <description> has to entity-encode
 * them, so the same markup arrives as `&lt;p&gt;` instead of `<p>`.
 *
 * htmlToMarkdown strips tags and only *then* decodes entities, so the encoded
 * form walked straight through it untouched — nothing matched its tag regexes,
 * and the final decode handed back the markup as visible text. Google News'
 * <description> is an entity-encoded <ol> of related links, which is why every
 * item on the home page previewed as the literal string
 * `<ol><li><a href="https://news.google.com/rss/articles/C...`.
 *
 * Decode first only when the body carries no real tags of its own. A CDATA
 * body already has them, and decoding it again would unwrap a second layer
 * (`&amp;lt;` → `<`) in feeds that render correctly today.
 */
function feedBodyToMarkdown(raw: string): string {
  const body = cdata(raw)
  const hasRealTags = /<[a-z!/][^>]*>/i.test(body)
  const hasEncodedTags = /&lt;[a-z!/]/i.test(body)
  return htmlToMarkdown(hasRealTags || !hasEncodedTags ? body : decodeEntities(body))
}

function parseRSSFeed(xml: string): { feedTitle: string; items: FeedItem[] } {
  const isAtom = /<feed/i.test(xml)
  if (isAtom) {
    const feedTitle = decodeEntities(cdata(xml.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? 'Feed'))
    const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/gi)]
    return {
      feedTitle,
      items: entries.slice(0, 30).map(e => ({
        title: decodeEntities(cdata(e[1].match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? '')),
        // media:description last: YouTube channel feeds are Atom but carry
        // neither <content> nor <summary>, so without this every entry came
        // back with an empty body. The description is inside <media:group>,
        // which is Media RSS rather than Atom proper.
        content: feedBodyToMarkdown(
          e[1].match(/<content[^>]*>([\s\S]*?)<\/content>/)?.[1] ??
          e[1].match(/<summary[^>]*>([\s\S]*?)<\/summary>/)?.[1] ??
          e[1].match(/<media:description[^>]*>([\s\S]*?)<\/media:description>/)?.[1] ?? ''
        ),
        url: e[1].match(/<link[^>]+href="([^"]+)"/)?.[1] ?? cdata(e[1].match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? ''),
        date: cdata(e[1].match(/<published>([\s\S]*?)<\/published>/)?.[1] ?? e[1].match(/<updated>([\s\S]*?)<\/updated>/)?.[1] ?? ''),
      }))
    }
  } else {
    const feedTitle = decodeEntities(cdata(xml.match(/<channel>[\s\S]*?<title>([\s\S]*?)<\/title>/)?.[1] ?? 'Feed'))
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)]
    return {
      feedTitle,
      items: items.slice(0, 30).map(item => ({
        title: decodeEntities(cdata(item[1].match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '')),
        content: feedBodyToMarkdown(
          item[1].match(/<content:encoded>([\s\S]*?)<\/content:encoded>/)?.[1] ??
          item[1].match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? ''
        ),
        url: cdata(item[1].match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? item[1].match(/<guid[^>]*>([\s\S]*?)<\/guid>/)?.[1] ?? ''),
        date: cdata(item[1].match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? ''),
      }))
    }
  }
}

// ─── YouTube ──────────────────────────────────────────────────────────────────

async function fetchTimedText(videoId: string): Promise<string | null> {
  const endpoints = [
    `https://www.youtube.com/api/timedtext?v=${videoId}&lang=en&kind=asr&fmt=json3`,
    `https://www.youtube.com/api/timedtext?v=${videoId}&lang=en&fmt=json3`,
    `https://www.youtube.com/api/timedtext?v=${videoId}&lang=en-US&kind=asr&fmt=json3`,
    `https://www.youtube.com/api/timedtext?v=${videoId}&lang=en&kind=asr`,
    `https://www.youtube.com/api/timedtext?v=${videoId}&lang=en`,
  ]

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, { headers: { 'User-Agent': UA } })
      if (!res.ok) continue
      const body = await res.text()
      if (!body || body.length < 50) continue

      let lines: string[]
      if (body.trimStart().startsWith('{')) {
        const json = JSON.parse(body) as { events?: { segs?: { utf8?: string }[] }[] }
        lines = (json.events ?? [])
          .flatMap(e => (e.segs ?? []).map(s => s.utf8 ?? ''))
          .map(s => s.replace(/\n/g, ' ').trim())
          .filter(Boolean)
      } else {
        lines = [...body.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/gi)]
          .map(m => decodeEntities(m[1].replace(/<[^>]+>/g, '')).trim())
          .filter(Boolean)
      }

      if (lines.length < 5) continue

      const paragraphs: string[] = []
      let current = ''
      for (const word of lines.join(' ').split(' ')) {
        current += (current ? ' ' : '') + word
        if (current.length >= 300 && /[.!?]$/.test(word)) {
          paragraphs.push(current)
          current = ''
        }
      }
      if (current) paragraphs.push(current)
      return paragraphs.join('\n\n')
    } catch { continue }
  }
  return null
}

async function fetchYouTubeTranscript(url: string): Promise<{ title: string; channelName: string; markdown: string }> {
  const videoId = url.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/)?.[1]
  if (!videoId) throw new Error('Invalid YouTube URL')

  // oEmbed: reliable public API for title/author
  const oembedRes = await fetch(
    `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
  )
  if (!oembedRes.ok) throw new Error(`Could not fetch YouTube metadata (${oembedRes.status})`)
  const oembed = await oembedRes.json() as { title?: string; author_name?: string }
  const title = decodeEntities(oembed.title ?? 'YouTube Video')
  const channelName = decodeEntities(oembed.author_name ?? '')

  // Try direct timedtext first, fall back to Jina Reader
  let transcript = await fetchTimedText(videoId)
  if (!transcript) {
    try {
      // `null`: this whole function is unreachable — nothing calls
      // fetchYouTubeTranscript (the live YouTube path is fetchViaSupadata), so
      // there is no user to thread in and no read to bill. Left rather than
      // deleted, because removing dead code is its own decision.
      const jina = await fetchViaJina(url, null)
      // Strip the Jina-generated title line since we have a better one from oEmbed
      transcript = jina.markdown.replace(/^#[^\n]+\n+/, '').trim()
    } catch { /* ignore */ }
  }

  if (!transcript) {
    throw new Error('No transcript or captions available for this video.')
  }

  const markdown = `# ${title}\n\n*${channelName}*\n\n${transcript}`
  return { title, channelName, markdown }
}

// ─── Wikipedia ────────────────────────────────────────────────────────────────

function wikiHtmlToMarkdown(html: string, headingLevel: number): string {
  // Pre-pass: collect ALL images from HTML before any stripping
  // Replace <img> tags in-place with markdown image syntax so they survive tag stripping
  let h = html
    .replace(/<img[^>]*\bsrc="([^"]+)"[^>]*>/gi, (full, src: string) => {
      const resolved = src.startsWith('//') ? `https:${src}` : src
      if (/\.(webm|ogv|ogg|mp4|mp3|wav|flac)(\?|$)/i.test(resolved)) return ''
      if (/^data:/.test(resolved)) return ''
      // Skip tiny icons/arrows (typically < 30px)
      const widthMatch = full.match(/\bwidth="(\d+)"/)
      if (widthMatch && parseInt(widthMatch[1]) < 30) return ''
      const alt = full.match(/\balt="([^"]*)"/)
      return `\n![${alt?.[1] || ''}](${resolved})\n`
    })

  h = h
    // Strip reference/citation markers like [1], [note 1], etc. (superscripts)
    .replace(/<sup[^>]*class="[^"]*reference[^"]*"[^>]*>[\s\S]*?<\/sup>/gi, '')
    // Strip edit section links — two-pass: inner bracket spans first, then outer mw-editsection span
    // Structure: <span class="mw-editsection"><span class="mw-editsection-bracket">[</span><a>edit</a><span class="mw-editsection-bracket">]</span></span>
    .replace(/<span[^>]*class="[^"]*mw-editsection-bracket[^"]*"[^>]*>[\s\S]*?<\/span>/gi, '')
    .replace(/<span[^>]*class="[^"]*mw-editsection[^"]*"[^>]*>[\s\S]*?<\/span>/gi, '')
    // Keep math: prefer alttext attribute on <math> (already TeX), fall back to <annotation>
    // Respect display="block" → $$...$$ vs inline → $...$
    .replace(/<math([^>]*)>([\s\S]*?)<\/math>/gi, (_, attrs: string, inner: string) => {
      const alttext = attrs.match(/\balttext="([^"]*)"/)?.[1]
      const annotation = inner.match(/<annotation[^>]*encoding="application\/x-tex"[^>]*>([\s\S]*?)<\/annotation>/i)?.[1]
      const raw = (alttext ?? annotation ?? '').trim()
      if (!raw) return ''
      // Decode HTML entities that Wikipedia puts in alttext
      const tex = raw
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      const isBlock = /\bdisplay="block"/.test(attrs)
      return isBlock ? `\n\n$$${tex}$$\n\n` : ` $${tex}$ `
    })
    // Strip any remaining MathML markup (mrow, msub, mn, etc.) that would leak as garbage
    .replace(/<\/?(math|mrow|msup|msub|mfrac|mn|mi|mo|mspace|mtext|munder|mover|mtable|mtr|mtd|msqrt|mroot|mpadded|merror|mstyle|mfenced|mmultiscripts)[^>]*>/gi, '')
    // Headings — offset by headingLevel
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, `\n\n${'#'.repeat(headingLevel + 1)} $1\n\n`)
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, `\n\n${'#'.repeat(headingLevel + 2)} $1\n\n`)
    .replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, `\n\n${'#'.repeat(headingLevel + 3)} $1\n\n`)
    // Paragraphs
    .replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '\n\n$1\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    // Lists
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '\n- $1')
    // Definition lists (common in Wikipedia infoboxes — skip them)
    .replace(/<d[lt][^>]*>[\s\S]*?<\/d[lt]>/gi, '')
    // Blockquotes
    .replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, '\n> $1\n')
    // Bold / italic
    .replace(/<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, '**$1**')
    .replace(/<(?:em|i)[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, '*$1*')
    // Tables — strip (images already extracted in pre-pass)
    .replace(/<table[\s\S]*?<\/table>/gi, '')
    // Figures — images become markdown, videos become <video> HTML
    .replace(/<figure[\s\S]*?<\/figure>/gi, (fig) => {
      const captionMatch = fig.match(/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/i)
      const caption = captionMatch ? captionMatch[1].replace(/<[^>]+>/g, '').trim() : ''

      // Video figure: extract poster + sources
      if (/<video[\s\S]*?>/.test(fig)) {
        const posterMatch = fig.match(/\bposter="([^"]+)"/)
        const sources = [...fig.matchAll(/\bsrc="([^"]+\.(?:webm|ogv|ogg|mp4))"[^>]*type="([^"]+)"/gi)]
        if (sources.length === 0) return ''
        const poster = posterMatch ? (posterMatch[1].startsWith('//') ? `https:${posterMatch[1]}` : posterMatch[1]) : ''
        const srcTags = sources.map(m => {
          const src = m[1].startsWith('//') ? `https:${m[1]}` : m[1]
          return `<source src="${src}" type="${m[2]}">`
        }).join('')
        return `\n\n<video controls${poster ? ` poster="${poster}"` : ''} style="max-width:100%;border-radius:8px">${srcTags}</video>${caption ? `\n\n*${caption}*` : ''}\n\n`
      }

      // Image figure
      if (/<audio[\s\S]*?>/.test(fig)) return ''
      const srcMatch = fig.match(/\bsrc="([^"]+)"/)
      if (!srcMatch) return ''
      const src = srcMatch[1].startsWith('//') ? `https:${srcMatch[1]}` : srcMatch[1]
      if (/\.(webm|ogv|ogg|mp4|mp3|wav|flac)(\?|$)/i.test(src)) return ''
      return `\n\n![${caption}](${src})\n\n`
    })
    // All remaining tags
    .replace(/<[^>]+>/g, '')
  return decodeEntities(h).replace(/\n{3,}/g, '\n\n').trim()
}

async function fetchWikipediaArticle(url: string): Promise<{
  title: string; summary: string; revid: number; lang: string; articleKey: string; markdown: string
}> {
  const match = url.match(/(?:https?:\/\/)?([a-z]+)\.wikipedia\.org\/wiki\/(.+?)(?:\?.*)?$/)
  if (!match) throw new Error('Invalid Wikipedia URL')
  const lang = match[1]
  const articleKey = decodeURIComponent(match[2])

  const headers = { 'User-Agent': UA, 'Api-User-Agent': UA }

  // Summary endpoint: gives extract + revision ID
  const summaryRes = await fetch(
    `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(articleKey)}`,
    { headers }
  )
  if (!summaryRes.ok) throw new Error(`Wikipedia article not found (${summaryRes.status})`)
  const summaryData = await summaryRes.json() as {
    title: string; extract: string; revision?: number
  }

  // Action API parse endpoint — stable, returns full rendered HTML + revid
  const parseUrl = `https://${lang}.wikipedia.org/w/api.php?` +
    `action=parse&page=${encodeURIComponent(articleKey)}&prop=text&formatversion=2&format=json`
  const parseRes = await fetch(parseUrl, { headers })
  if (!parseRes.ok) throw new Error(`Wikipedia parse API error (${parseRes.status})`)
  const parseData = await parseRes.json() as {
    parse?: { title: string; pageid: number; revid: number; text: string }
    error?: { code: string; info: string }
  }
  if (parseData.error) throw new Error(`Wikipedia API error: ${parseData.error.info}`)
  if (!parseData.parse) throw new Error('Empty response from Wikipedia parse API')

  const revid = parseData.parse.revid ?? summaryData.revision ?? 0

  // Strip TOC div, navboxes, infoboxes, reference lists, hatnotes, inline styles before converting
  let html = parseData.parse.text
    // Inline <style> blocks emitted by templates (contain .mw-parser-output CSS)
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    // Hatnotes: "X redirects here", "For other uses, see ..."
    .replace(/<div[^>]*\bclass="[^"]*hatnote[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')
    // Disambiguation/short-description banners
    .replace(/<div[^>]*\bclass="[^"]*(?:shortdescription|mw-empty-elt)[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/<div[^>]*\bid="toc"[^>]*>[\s\S]*?<\/div>\s*<\/div>/gi, '')
    // Tables: convert to markdown tables preserving images and text
    .replace(/<table[^>]*\bclass="[^"]*(?:infobox|navbox|wikitable)[^"]*"[^>]*>[\s\S]*?<\/table>/gi, (table) => {
      // Skip navboxes (navigation, not content)
      if (/\bnavbox\b/.test(table)) return ''
      // Extract rows
      const rows: string[][] = []
      const rowRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi
      let rm: RegExpExecArray | null
      while ((rm = rowRe.exec(table)) !== null) {
        const cells: string[] = []
        const cellRe = /<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi
        let cm: RegExpExecArray | null
        while ((cm = cellRe.exec(rm[1])) !== null) {
          let cell = cm[1]
          // Convert images to markdown
          cell = cell.replace(/<img[^>]*\bsrc="([^"]+)"[^>]*>/gi, (imgTag, src: string) => {
            const resolved = src.startsWith('//') ? `https:${src}` : src
            if (/\.(webm|ogv|ogg|mp4|mp3|wav|flac)(\?|$)/i.test(resolved)) return ''
            if (/^data:/.test(resolved)) return ''
            const w = imgTag.match(/\bwidth="(\d+)"/)
            if (w && parseInt(w[1]) < 30) return ''
            const a = imgTag.match(/\balt="([^"]*)"/)
            return `![${a?.[1] || ''}](${resolved})`
          })
          // Strip remaining HTML tags, decode entities, clean up
          cell = cell.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\n+/g, ' ').trim()
          cells.push(cell)
        }
        if (cells.length > 0) rows.push(cells)
      }
      if (rows.length === 0) return ''
      // Build markdown table
      const maxCols = Math.max(...rows.map(r => r.length))
      const mdRows = rows.map(r => {
        while (r.length < maxCols) r.push('')
        return `| ${r.join(' | ')} |`
      })
      // Insert separator after first row (header)
      if (mdRows.length > 1) {
        mdRows.splice(1, 0, `|${' --- |'.repeat(maxCols)}`)
      }
      return `\n\n${mdRows.join('\n')}\n\n`
    })
    .replace(/<div[^>]*\bclass="[^"]*(?:reflist|references|mw-references)[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')

  let markdown = `# ${summaryData.title}\n\n${summaryData.extract}\n\n` +
    wikiHtmlToMarkdown(html, 1)

  // Trim back-matter sections
  const backMatterRe = /\n#{1,3}\s+(?:References|Notes|Citations?|External links?|Further reading|Bibliography|See also|Footnotes)\b/im
  const trimIdx = markdown.search(backMatterRe)
  if (trimIdx > 0) markdown = markdown.slice(0, trimIdx)

  markdown = markdown.replace(/\n{4,}/g, '\n\n\n').trim()
  return { title: summaryData.title, summary: summaryData.extract, revid, lang, articleKey, markdown }
}

// ─── Domains that require JS rendering — always use Jina, skip direct fetch ───

const JINA_FIRST_DOMAINS = [
  'lesswrong.com',
  'forum.effectivealtruism.org',
  'astralcodexten.com',
  'substack.com',
  'medium.com',
  'bloomberg.com',
  'ft.com',
  'wsj.com',
  'nytimes.com',
  'theatlantic.com',
  'wired.com',
]

function needsJina(url: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    return JINA_FIRST_DOMAINS.some(d => host === d || host.endsWith('.' + d))
  } catch { return false }
}

// Google News links redirect to the real article — resolve the final URL first
async function resolveGoogleNews(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA },
    redirect: 'follow',
  })
  // After following redirects, the final URL is the real article
  return res.url !== url ? res.url : url
}

// ─── Route ────────────────────────────────────────────────────────────────────

/**
 * Who is asking, from the session cookie, or null when nobody is.
 *
 * ── THIS REPLACED `checkProTier`, AND THE TIER CHECK IS GONE ──────────────
 *
 * The old version resolved the user and then spent a `get_user_quota` RPC to
 * answer "is this a Pro account", returning null for free-tier readers. The
 * only thing that answer was used for was whether to RECORD the Supadata cost
 * — so a free reader's transcript was fetched, paid for upstream, and booked
 * nowhere. That was never a policy, just the shape the billing happened to have.
 *
 * Every paid call here is now billed and quota-gated for whoever is signed in,
 * so the tier is not interesting at this point: `checkQuota` already encodes
 * the rule (pro passes, free is checked against its limit) in ONE place, and
 * re-deriving it from a tier string here is how the two drift. Dropping the RPC
 * also takes a whole round trip off the Supadata path, which is the slowest one
 * in this route.
 *
 * ── SIGNED-OUT CALLERS STILL PASS, AND THAT IS NOT AN OVERSIGHT ───────────
 *
 * This route serves the public home page — HomeFeedSection, ClassicLibrary and
 * FeedBrowser all call it before anyone signs in. There is no quota to check
 * against an anonymous caller and nobody to bill, so returning null here means
 * "fetch it, record nothing", exactly as before. `logUnitCall` drops the row on
 * a null user by design rather than inventing an owner.
 *
 * Whether URL import should REQUIRE a session is a live product question — the
 * same one open against /api/transform, score-book and typst-ai — and it is not
 * settled by "all paid calls should be quota gated", because a 401 here would
 * delete the signed-out home page rather than gate it.
 */
async function billableUser(req: NextRequest): Promise<string | null> {
  let res = NextResponse.next()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      ...serverData,
      cookies: {
        getAll() { return req.cookies.getAll() },
        setAll(cs) { cs.forEach(({ name, value, options }) => res.cookies.set(name, value, options)) },
      },
    }
  )
  const { data: { user } } = await supabase.auth.getUser()
  return user?.id ?? null
}

/**
 * One Supadata request, recorded as one unit.
 *
 * ── WHAT THIS REPLACED ────────────────────────────────────────────────────
 *
 * A raw PostgREST POST straight at the api_usage table, carrying
 * `base_cost: 0.01` and `markup_multiplier: 2.0` written out by hand. (The URL
 * path is deliberately not spelled out here — tests/supabase-schema.mjs greps
 * for it and does not strip comments.) Two problems, and the second is the one
 * that lasted:
 *
 *   * 0.01 was a number typed into this file about somebody else's price list.
 *     `charged_cost` is a GENERATED column over `base_cost`, so it reached real
 *     invoices without ever being checked against one.
 *   * Because it went round `lib/apiCost.ts` and never called `logUsage`,
 *     `tests/billing-no-estimates.mjs` could not see it. lib/apiCost.ts's
 *     header listed this very file as the example of that shape while the suite
 *     printed "every other call site bills from a measured source". The guard
 *     now matches writes to the table — by builder chain and by raw REST — so
 *     this cannot come back quietly.
 *
 * Supadata returns no cost with its response, so there is nothing to derive;
 * the price belongs in SUPADATA_REQUEST_USD. Unset books `unmetered` at zero
 * with the request counted, which is what makes a later invoice applicable
 * retroactively.
 *
 * The fetched URL is no longer recorded with the row. `logUsage` builds
 * `request_metadata` itself and takes no per-call passthrough, and the url was
 * only ever debugging detail — provider, endpoint, user and timestamp are what
 * attribute a cost. Worth a passthrough argument if anything else ends up
 * wanting one; not worth widening the accounting module for this alone.
 */
async function logSupadataUsage(userId: string, requestType: string) {
  await logUnitCall(userId, 'supadataRequest', 1, {
    model: 'transcript', endpoint: requestType, provider: 'supadata',
  }).catch(() => {}) // non-fatal, as before
}

export async function POST(req: NextRequest) {
  try {
    let { url, method } = await req.json() as { url: string; method?: string }
    if (!url || typeof url !== 'string') return NextResponse.json({ error: 'url required' }, { status: 400 })

    /*
     * Resolved ONCE, and gated once, for every paid branch below.
     *
     * This route can reach two paid providers — r.jina.ai on three branches and
     * Supadata on one — and until now it checked nothing and billed only the
     * Supadata one, for Pro accounts only. So a free-tier reader who was over
     * their monthly limit could keep importing URLs indefinitely, which is the
     * one thing the limit exists to stop.
     *
     * Resolved at the top rather than per branch because the branches do not
     * know whether they are the paid one: a direct fetch can fall through to
     * Jina several screens further down, and a per-branch check would have to be
     * repeated in each place that fall-through can land. One auth call here
     * replaces the auth-plus-RPC the Supadata path used to make, so the hot path
     * gets cheaper rather than more expensive.
     *
     * Anonymous callers pass — see billableUser. The gate applies to whoever
     * can be identified and billed.
     */
    const userId = await billableUser(req)
    if (userId) {
      const blocked = await checkQuota(userId)
      if (blocked) return NextResponse.json({ error: blocked }, { status: 429 })
    }

    /*
     * Google News — resolve redirect to real article URL first.
     *
     * Scoped to *article* paths. The old test was the bare host, which also
     * claimed Google News' own feed endpoints — `/rss?hl=…` (the pinned home
     * page default) and `/rss/search?q=…`. Those are feeds, not redirects, so
     * `resolveGoogleNews` downloaded 130KB of XML, threw it away, and when
     * Google answered the datacenter IP with a redirect to an HTML page it
     * handed that page's URL back as `url`. The feed then parsed as
     * `type: 'webpage'` and the client's "URL did not return an RSS feed"
     * surfaced on the landing page.
     *
     * It presented as flaky rather than broken because the redirect is not
     * deterministic: when Google served the feed with no redirect, `res.url`
     * equalled `url`, the resolver was a no-op, and the feed loaded.
     */
    if (/news\.google\.com\/(?:rss\/)?(?:articles?|read)\//i.test(url)) {
      try { url = await resolveGoogleNews(url) } catch { /* use original */ }
    }

    // A YouTube *channel* is a feed, not a transcript.
    //
    // This has to sit above the Supadata branch, not below it: isSupadataUrl
    // matches on host, so youtube.com was claimed there and a channel URL
    // never reached the feed path -- it came back as type 'webpage'. Fixing
    // the same host check on the client was not enough, because the server
    // keeps its own independent copy of that decision.
    //
    // `method === 'supadata'` still wins, so explicitly choosing the
    // transcript parser for a channel URL does what it says. Single videos
    // are not channels and fall through to Supadata as before.
    if (method !== 'supadata') {
      const ytFeed = await youtubeChannelFeedUrl(url)
      if (ytFeed) {
        const res = await fetch(ytFeed, { headers: { 'User-Agent': UA } })
        if (res.ok) {
          const { feedTitle, items } = parseRSSFeed(await res.text())
          return NextResponse.json({ type: 'rss', feedTitle, items, feedUrl: ytFeed })
        }
        return NextResponse.json(
          { error: `Found the channel feed at ${ytFeed} but it returned HTTP ${res.status}` },
          { status: 502 },
        )
      }
    }

    // Explicit Supadata method OR auto-detect social media URLs
    if (method === 'supadata' || isSupadataUrl(url)) {
      const result = await fetchViaSupadata(url)
      // Every signed-in caller now, not Pro only. A free reader's transcript was
      // always fetched and paid for upstream; the old pro-only condition just
      // meant nobody wrote the cost down.
      if (userId) await logSupadataUsage(userId, result.requestType)
      if (result.requestType === 'youtube_transcript') {
        return NextResponse.json({ type: 'youtube', title: result.title, channelName: result.channelName ?? '', markdown: result.markdown })
      }
      return NextResponse.json({ type: 'webpage', title: result.title, description: '', markdown: result.markdown })
    }

    // Wikipedia (kept before Supadata path so it doesn't accidentally match)
    if (/\.wikipedia\.org\/wiki\//.test(url)) {
      const result = await fetchWikipediaArticle(url)
      return NextResponse.json({ type: 'wikipedia', ...result })
    }

    // Feed URLs: always try direct fetch first regardless of domain
    // (e.g. lesswrong.com/feed.xml is in JINA_FIRST_DOMAINS but is perfectly fetchable directly)
    const looksLikeFeed = /\/(feed|rss|atom)(\.xml)?(\/|$|\?)|\.xml(\?|$)|(feed|rss|atom)\.xml/i.test(url)

    // JS-heavy sites — go straight to Jina, no wasted direct fetch (unless it looks like a feed)
    if (needsJina(url) && !looksLikeFeed) {
      const jina = await fetchViaJina(url, userId)
      return NextResponse.json({ type: 'webpage', title: jina.title, description: '', markdown: jina.markdown })
    }

    /*
     * A feed is fetched at most once per FEED_FRESH_MS per colo, and the last
     * good copy outlives the upstream.
     *
     * Retrying was tried here first and made things measurably worse: three
     * attempts per request turned a 3-in-8 failure rate into 8-in-12, and
     * after ~36 requests in a burst Google refused the Cloudflare egress IP
     * outright (0 of 6, even spaced 25s apart, and unaffected by a
     * cache-busting query param — while the same URL served this host a 200
     * throughout). The upstream is rate-limiting a shared datacenter IP, so
     * *more* requests is the one lever guaranteed to hurt. Retries are gone.
     *
     * Two things actually help, and both are about asking less:
     *
     *   1. Dedup. Every reader loading the home page triggered a fresh fetch
     *      of a feed whose contents are identical for all of them. One fetch
     *      per five minutes per colo is a large constant-factor cut.
     *   2. Serve stale on failure. A feed that answered ten minutes ago is
     *      overwhelmingly better than the error the reader gets today, and it
     *      is what every real feed reader does.
     *
     * caches.default needs no binding, but it is a Workers global and is
     * absent under `next dev` on Node — hence the feature test. When it is
     * missing this degrades to exactly the old single-fetch behaviour.
     */
    if (looksLikeFeed) {
      const cache = typeof caches !== 'undefined' ? await caches.open('feeds').catch(() => null) : null
      /*
       * Keyed on this worker's own origin. The Cache API will not store a
       * response for a URL outside the zone, so a synthetic key like
       * `https://feed-cache.invalid/…` silently never persists — the reads
       * all miss and the cache looks like it is simply not working.
       */
      const cacheKey = new Request(`${new URL(req.url).origin}/__feed-cache/${encodeURIComponent(url)}`)

      let stale: { feedTitle: string; items: FeedItem[]; at: number } | null = null
      if (cache) {
        try {
          const hit = await cache.match(cacheKey)
          if (hit) {
            const cached = await hit.json() as { feedTitle: string; items: FeedItem[]; at: number }
            if (Date.now() - cached.at < FEED_FRESH_MS) {
              return NextResponse.json({ type: 'rss', feedTitle: cached.feedTitle, items: cached.items })
            }
            stale = cached
          }
        } catch { /* a corrupt entry is just a miss */ }
      }

      try {
        const controller = new AbortController()
        const t = setTimeout(() => controller.abort(), 15000)
        const res = await fetch(url, {
          signal: controller.signal,
          headers: {
            'User-Agent': UA,
            'Accept': 'application/rss+xml,application/atom+xml,application/xml;q=0.9,text/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
          },
        }).finally(() => clearTimeout(t))
        if (res.ok) {
          const body = await res.text()
          const contentType = res.headers.get('content-type') ?? ''
          const looksXml = /^\s*(<\?xml|<rss|<feed)/i.test(body)
          if (
            contentType.includes('rss') || contentType.includes('atom') ||
            (contentType.includes('xml') && looksXml) ||
            (looksXml && /<rss|<feed/i.test(body.slice(0, 1000)))
          ) {
            const { feedTitle, items } = parseRSSFeed(body)
            if (cache && items.length) {
              await cache.put(cacheKey, new Response(
                JSON.stringify({ feedTitle, items, at: Date.now() }),
                { headers: { 'Content-Type': 'application/json', 'Cache-Control': `max-age=${FEED_STALE_S}` } },
              )).catch(() => {})
            }
            return NextResponse.json({ type: 'rss', feedTitle, items })
          }
        }
      } catch { /* fall through to stale, then to the HTML path */ }

      // Upstream refused or returned something that is not a feed. A copy from
      // within FEED_STALE_S beats the "URL did not return an RSS feed" error.
      if (stale) {
        return NextResponse.json({ type: 'rss', feedTitle: stale.feedTitle, items: stale.items, stale: true })
      }
    }

    // Try direct fetch first
    let title = 'Article'
    let description = ''
    let markdown = ''
    let feedLinks: { url: string; title: string }[] = []

    try {
      const controller = new AbortController()
      const fetchTimeout = setTimeout(() => controller.abort(), 15000)
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': UA,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Accept-Encoding': 'gzip, deflate, br',
          'Cache-Control': 'no-cache',
          'Referer': 'https://www.google.com/',
          'Sec-Fetch-Dest': 'document',
          'Sec-Fetch-Mode': 'navigate',
          'Sec-Fetch-Site': 'cross-site',
        },
      }).finally(() => clearTimeout(fetchTimeout))

      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const contentType = res.headers.get('content-type') ?? ''

      // PDF detection — handle before text() consumes the body
      const looksLikePdf = contentType.includes('application/pdf') || /\.pdf(\?|#|$)/i.test(url)
      if (looksLikePdf) {
        const buffer = await res.arrayBuffer()
        // Extract filename from Content-Disposition or URL path
        const cd = res.headers.get('content-disposition') ?? ''
        const cdName = cd.match(/filename[^;=\n]*=\s*((['"]).*?\2|[^;\n]*)/i)?.[1]?.replace(/^['"]|['"]$/g, '').trim()
        const urlName = url.split('/').pop()?.split('?')[0]?.replace(/%20/g, ' ') ?? 'document.pdf'
        const filename = cdName || (urlName.toLowerCase().endsWith('.pdf') ? urlName : urlName + '.pdf')
        const inferredTitle = filename.replace(/\.pdf$/i, '').replace(/[-_+]/g, ' ').trim() || 'Document'
        // Encode as base64 for client-side File construction
        const bytes = new Uint8Array(buffer)
        let binary = ''
        for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i])
        const base64 = btoa(binary)
        return NextResponse.json({ type: 'pdf', data: base64, filename, title: inferredTitle })
      }

      const body = await res.text()

      // RSS / Atom detection
      const looksXml = body.trimStart().startsWith('<?xml') || body.trimStart().startsWith('<rss') || body.trimStart().startsWith('<feed')
      const isRSS =
        contentType.includes('rss') || contentType.includes('atom') ||
        (contentType.includes('xml') && looksXml) ||
        (looksXml && /<rss|<feed/i.test(body.slice(0, 1000)))

      if (isRSS) {
        const { feedTitle, items } = parseRSSFeed(body)
        return NextResponse.json({ type: 'rss', feedTitle, items })
      }

      // Extract RSS/Atom autodiscovery links from HTML
      feedLinks = [...body.matchAll(/<link[^>]+type="application\/(?:rss|atom)\+xml"[^>]*>/gi)]
        .map(m => {
          const href = m[0].match(/href="([^"]+)"/)?.[1]
          const linkTitle = m[0].match(/title="([^"]+)"/)?.[1]
          if (!href) return null
          // Resolve relative URLs
          let resolved = href
          try { resolved = new URL(href, url).href } catch {}
          return { url: resolved, title: linkTitle ? decodeEntities(linkTitle) : resolved }
        })
        .filter(Boolean) as { url: string; title: string }[]

      // If no autodiscovery tags, probe common feed paths
      if (feedLinks.length === 0) {
        const COMMON_FEED_PATHS = ['/rss', '/feed', '/rss.xml', '/feed.xml', '/atom.xml', '/index.xml', '/feed/rss', '/feeds/posts/default']
        let origin: string
        try { origin = new URL(url).origin } catch { origin = '' }
        if (origin) {
          const probes = await Promise.all(
            COMMON_FEED_PATHS.map(async (path) => {
              try {
                const probeUrl = origin + path
                const r = await fetch(probeUrl, {
                  headers: { 'User-Agent': UA, 'Accept': 'application/rss+xml,application/atom+xml,application/xml,text/xml' },
                  redirect: 'follow',
                  signal: AbortSignal.timeout(5000),
                })
                if (!r.ok) return null
                const snippet = await r.text().then(t => t.slice(0, 500))
                if (/<rss|<feed|<\?xml/i.test(snippet)) {
                  return { url: probeUrl, title: path.slice(1) }
                }
              } catch {}
              return null
            })
          )
          feedLinks = probes.filter(Boolean) as { url: string; title: string }[]
        }
      }

      const meta = extractMeta(body)
      title = meta.title
      description = meta.description
      const extracted = extractArticleBody(body)
      markdown = htmlToMarkdown(extracted.body, url)

      /**
       * ── THE FLOOR IS HIGHER WHEN THE CONTAINER WAS A GUESS ───────────────
       *
       * A flat 200 was the last thing standing between the MathOverflow import
       * and a Jina read that would have been correct: 257 characters of a
       * navigation panel cleared it, so the fallback never ran and a book was
       * created out of page furniture.
       *
       * `<article>` and `<main>` are DECLARATIONS by the page about where its
       * text is, and a page that declares a short article usually has one — a
       * link post, a note — so those keep the old floor and stay cheap. The div
       * rule and the whole-page fallback are this file GUESSING, and a guess
       * that produced only a few hundred characters out of a page of HTML has
       * almost certainly found a caption or a menu. Those are held to 500,
       * which the dialog panel would have failed by half.
       *
       * The cost of being wrong in the new direction is one r.jina.ai read on a
       * genuinely short page — metered, and it returns the whole page anyway.
       * The cost of being wrong in the old direction is a book nobody can read.
       */
      const floor = extracted.source === 'article' || extracted.source === 'main' ? 200 : 500
      if (markdown.length < floor) throw new Error('Insufficient content from direct fetch')
    } catch {
      // Fallback 1: Jina Reader — handles paywalls, JS rendering, bot blocks
      try {
        const jina = await fetchViaJina(url, userId)
        title = jina.title
        markdown = jina.markdown
      } catch (jinaErr: any) {
        // Fallback 2: Wayback Machine — when Jina is rate-limited (429)
        if (jinaErr.message?.includes('jina:429') || jinaErr.message?.includes('jina:503')) {
          const wb = await fetchViaWayback(url)
          title = wb.title
          markdown = wb.markdown
        } else {
          throw jinaErr
        }
      }
    }

    return NextResponse.json({ type: 'webpage', title, description, markdown, ...(feedLinks.length ? { feedLinks } : {}) })
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'Unknown error' }, { status: 500 })
  }
}
