/**
 * HTML in, markdown out: the one converter for imported pages, feeds and
 * emailed newsletters. The newsletter route used to carry its own copy, which
 * missed every fix made to this one.
 */

export function decodeEntities(s: string): string {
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
export function stripChrome(html: string): string {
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

export interface HtmlToMarkdownOptions {
  /** Where the page came from. Relative pictures need it; without it a page's are left out. */
  baseUrl?: string
  /**
   * An email, not a page. Its links are kept, because they are often the point
   * of a newsletter, and so are `<header>` and `<footer>`, which hold its text
   * and not a site's menus. Its pictures already have whole addresses.
   */
  email?: boolean
}

/** What a mail program would not show either. */
function stripHidden(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
}

/** One attribute of an opening tag, decoded, or ''. */
function attribute(tag: string, name: string): string {
  const found = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))
  return decodeEntities(found?.[1] ?? found?.[2] ?? '')
}

/** A link in an email, on one line, with a heading's marks kept outside it. */
function emailLink(tag: string, inner: string): string {
  const href = attribute(tag, 'href').trim()
  if (/!\[/.test(inner)) return inner
  const text = inner.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
  if (!text || !/^(?:https?|mailto):/i.test(href)) return text
  const [, marks, words] = text.match(/^(#{1,4} )?([\s\S]*)$/)!
  const link = `[${words.replace(/[[\]]/g, '\\$&')}](${href.replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/\s/g, '%20')})`
  return marks ? `\n\n${marks}${link}\n\n` : link
}

export function htmlToMarkdown(html: string, { baseUrl, email = false }: HtmlToMarkdownOptions = {}): string {
  let h = (email ? stripHidden(html) : stripChrome(html)).replace(/<head[\s>][\s\S]*?<\/head>/i, '')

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
  // A formula sent as a picture carries its TeX as the description. WordPress
  // does this on the page and in email: <img class="latex" alt="x^2">.
  h = h.replace(/<img\s[^>]*>/gi, tag => {
    const tex = attribute(tag, 'alt').trim()
    return tex && /(?:^|[\s_-])(?:latex|tex|math|equation)(?:$|[\s_-])/i.test(attribute(tag, 'class'))
      ? `\\(${tex.replace(/</g, '&lt;').replace(/>/g, '&gt;')}\\)` : tag
  })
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
      const attr = (name: string) => attribute(tag, name)
      const alt = attr('alt').replace(/[[\]\n]/g, ' ').trim()
      const src = attr('src').trim()
      // A picture the author described. Icons, avatars and trackers mostly are
      // not, and a small declared size catches most of the rest.
      const small = ['width', 'height'].some(n => { const v = parseInt(attr(n)); return v > 0 && v < 100 })
      if (!alt || small || !(baseUrl || email)) return ''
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
    .replace(/<a\s[^>]*>([\s\S]*?)<\/a>/gi, (tag, inner: string) => (email ? emailLink(tag.slice(0, tag.indexOf('>') + 1), inner) : inner))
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
