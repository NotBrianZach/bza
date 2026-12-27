#!/usr/bin/env node
/**
 * Unit checks for the HTML→markdown half of /api/fetch-url.
 *
 * ── WHY THIS SUITE EXISTS ─────────────────────────────────────────────────
 *
 * Because the import that created book 697 was green by every check this repo
 * had. tsc passed, lint passed, the route answered 200, the client created a
 * book, and what the reader opened was a hidden navigation panel from the top
 * of a MathOverflow page rendered as a code listing. Nothing in the pipeline
 * asks whether the text is the text.
 *
 * These functions are pure — html in, markdown out — so that question is
 * answerable offline and cheaply, and the three failures that combined to
 * produce 697 are each asserted on their own below. The fixtures are synthetic
 * and deliberately small: a test that fetched mathoverflow.net would assert
 * today's HTML and start failing for reasons that have nothing to do with this
 * file, which is the shape of test that gets deleted rather than fixed.
 *
 * ── HOW IT REACHES THEM ───────────────────────────────────────────────────
 *
 * A slice of the route compiled on its own, the same trick
 * tests/librarian-logic.mjs plays on context.ts. The route imports
 * `@supabase/ssr` and three `@/lib` modules at module scope and none of them
 * are reachable from these functions, so slicing is cheaper than mapping them.
 *
 * The slice is taken BY MARKER. If the markers move or are renamed this exits
 * loudly instead of testing a stale copy.
 *
 * Run: node tests/fetch-url-extract.mjs      (from frontend/)
 */

import { buildExtractors } from './_extractSlice.mjs'

/*
 * The slice, the markers and the tsc invocation live in ./_extractSlice.mjs,
 * because tests/reader-render.mjs needs exactly the same compiled functions to
 * ask a different question of them. Two copies would be two places for the
 * marker to go stale, and only one of them would be noticed.
 */
const {
  htmlToMarkdown, extractArticleBody, classifyContainer, closeTagIndex, parseJinaReader,
} = buildExtractors()

let failures = 0
function check(name, cond, detail) {
  if (cond) { console.log(`  ok   ${name}`); return }
  failures++
  console.log(`  FAIL ${name}${detail ? `\n       ${detail}` : ''}`)
}

/** Lines markdown would render as an indented code block. */
const indentedLines = md => md.split('\n').filter(l => /^(?: {4,}|\t)/.test(l)).length

const md = html => htmlToMarkdown(extractArticleBody(html).body)

// ───────────────────────────────────────────────────────────────────────────
console.log('\nthe book-697 page shape')
// ───────────────────────────────────────────────────────────────────────────

/**
 * The failing page, reduced to the three features that mattered.
 *
 * A `dialog-content` div appears FIRST and holds just over 200 characters of
 * menu; the question itself is further down in a `post-text` div and is
 * wrapped in a child div, so the old non-greedy `</div>` scan could not have
 * reached its end even if it had chosen it. Both are indented the way real
 * HTML is.
 */
const SE_PAGE = `<!DOCTYPE html><html><head><title>A question</title></head><body>
  <div class="topbar">
    <div class="dialog-content">
      <h4 class="bold">184 communities for the curious</h4>
      <p class="fc-medium">
        <b>MathOverflow</b> is part of Stack Overflow's open communities: specialist
        spaces where curiosity is welcome, knowledge is shared freely, and the best
        answers rise to the top and are preserved for everybody who comes later.
      </p>
      <p>Find your community</p>
    </div>
  </div>
  <div id="mainbar">
    <div class="post-text">
      <p>
        Last week, in brief: on December 7th a resolution of a number of important
        conjectures in number theory was announced, most notably the abc conjecture.
      </p>
      <div class="inner-wrapper">
        <p>
          <b>Question:</b> how does the one theory compare to the other, and how close
          are the notions introduced in each of them to one another in practice?
        </p>
      </div>
    </div>
  </div>
</body></html>`

const se = extractArticleBody(SE_PAGE)
const seMd = htmlToMarkdown(se.body)

check(
  'the hidden top-bar dialog is not mistaken for the article',
  !/184 communities/.test(seMd),
  `got: ${JSON.stringify(seMd.slice(0, 120))}`,
)
check(
  'the question body is what comes back',
  /abc conjecture/.test(seMd) && /how does the one theory compare/.test(seMd),
  `got: ${JSON.stringify(seMd.slice(0, 160))}`,
)
check(
  'the container is closed by a balanced scan, so a nested div does not end it',
  /notions introduced in each of them/.test(seMd),
  'the text after the inner <div> was dropped — closeTagIndex stopped early',
)
check(
  'nothing in it reads as an indented code block',
  indentedLines(seMd) === 0,
  `${indentedLines(seMd)} indented line(s): ${JSON.stringify(seMd.split('\n').filter(l => /^(?: {4,}|\t)/.test(l))[0])}`,
)
check(
  'bold survives as bold rather than as literal asterisks in a code box',
  seMd.includes('**Question:**'),
  `got: ${JSON.stringify(seMd.slice(0, 200))}`,
)

// ───────────────────────────────────────────────────────────────────────────
console.log('\nclass and id words')
// ───────────────────────────────────────────────────────────────────────────

/*
 * Whole words, not substrings. `dialog-content` containing `content` is the
 * single judgement that let a menu become a book, so it is asserted directly
 * rather than only through the page above.
 */
check('dialog-content is furniture', classifyContainer(' class="dialog-content"') === 'chrome')
check('post-content is the body', classifyContainer(' class="post-content"') === 'body')
check('article-nav is furniture, not an article', classifyContainer(' class="article-nav"') === 'chrome')
check('a bare wrapper is neutral', classifyContainer(' class="wrap-outer"') === 'neutral')
check('id works as well as class', classifyContainer(' id="content" data-x="1"') === 'body')
/*
 * The cost of whole-word matching, stated rather than discovered later:
 * `mainbar` is Stack Exchange's name for the column that holds the question,
 * and it is NOT `main`. It reads as neutral, the scan skips it, and the inner
 * `post-text` div is what wins instead — which is the right answer anyway.
 * Adding `mainbar` here would be one site's vocabulary in a general rule, and
 * the substring matching that would have caught it is the defect this fixes.
 */
check('a compound like mainbar is neutral, deliberately', classifyContainer(' id="mainbar"') === 'neutral')
check('single-quoted attributes are read', classifyContainer(" class='entry-body'") === 'body')
check(
  'a comment thread is content, because a forum thread is a content type here',
  classifyContainer(' class="comment-body"') === 'body',
)

// ───────────────────────────────────────────────────────────────────────────
console.log('\nbalanced close scanning')
// ───────────────────────────────────────────────────────────────────────────

{
  const h = '<div class="a">one<div>two</div>three</div>tail'
  const open = h.indexOf('>') + 1
  const end = closeTagIndex(h, 'div', open)
  check('the outer div closes after the inner one', h.slice(open, end) === 'one<div>two</div>three',
    `got ${JSON.stringify(h.slice(open, end))}`)
}
check('an unclosed element reports -1 rather than guessing',
  closeTagIndex('<div class="a">forever', 'div', 15) === -1)

// ───────────────────────────────────────────────────────────────────────────
console.log('\nwhitespace, which is the whole of the rendering bug')
// ───────────────────────────────────────────────────────────────────────────

check(
  'a tab-indented paragraph does not become a code block',
  indentedLines(htmlToMarkdown('<main><p>\n\t\t\t\tPlain prose that happens to sit inside indented source.\n\t\t\t</p></main>')) === 0,
)
check(
  'an &nbsp;-padded line does not become a code block either',
  indentedLines(htmlToMarkdown('<main><p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Prose padded with non-breaking spaces.</p></main>')) === 0,
)
check(
  'a real <pre> keeps its indentation, fenced',
  (() => {
    const out = htmlToMarkdown('<main><pre><code>def f():\n    return 1\n</code></pre></main>')
    return out.includes('```') && out.includes('    return 1')
  })(),
  `got: ${JSON.stringify(htmlToMarkdown('<main><pre><code>def f():\n    return 1\n</code></pre></main>'))}`,
)
check(
  'an HTML comment does not leak into the text',
  !htmlToMarkdown('<main><p>Visible prose.</p><!-- How to Do Great Work --></main>').includes('How to Do Great Work'),
)

// ───────────────────────────────────────────────────────────────────────────
console.log('\nwhich rule found the body')
// ───────────────────────────────────────────────────────────────────────────

/*
 * `source` is not cosmetic: the route sets the thin-content floor from it —
 * 200 when the page DECLARED where its text is, 500 when this file guessed.
 * A 257-character guess clearing a 200 floor is exactly what stopped the Jina
 * fallback from running on the page that produced book 697.
 */
const LONG = 'The declared body of this page, long enough to clear every floor. '.repeat(8)
check('<article> is reported as declared', extractArticleBody(`<body><article><p>${LONG}</p></article></body>`).source === 'article')
check('<main> is reported as declared', extractArticleBody(`<body><main><p>${LONG}</p></main></body>`).source === 'main')
check('a class guess is reported as a guess', extractArticleBody(`<body><div class="post"><p>${LONG}</p></div></body>`).source === 'div')
check('nothing recognisable falls back to the page', extractArticleBody(`<body><p>${LONG}</p></body>`).source === 'page')
check(
  'a page whose only candidate is a short menu is NOT reported as a div find',
  extractArticleBody('<body><div class="content"><p>Short menu.</p></div></body>').source === 'page',
  'a sub-200 candidate must not be returned as a confident find',
)

/*
 * The biggest declared element wins, not the first. A blog index is a column
 * of <article> teasers; taking the first one imports the teaser.
 */
check(
  'the largest <article> wins, not the first',
  md(`<body><article><p>A teaser.</p></article><article><p>${LONG}</p></article></body>`).includes('clear every floor'),
)

// ───────────────────────────────────────────────────────────────────────────
console.log('\nthe Jina fallback\'s header block')
// ───────────────────────────────────────────────────────────────────────────

/*
 * The real response, trimmed. Captured from r.jina.ai on 2026-12-16 for the
 * same MathOverflow URL — Stack Exchange answers the Cloudflare egress IP
 * inconsistently, so this page reaches BOTH extraction paths in production and
 * both have to produce a readable book.
 */
const JINA = `Title: How are the two recent AI-developed approaches to diophantine problems related?

URL Source: https://mathoverflow.net/questions/519718/how-are-the-two-recent-ai-developed-approaches

Markdown Content:
# ![Image 1: site logo](https://mathoverflow.net/Content/Sites/mathoverflow/Img/icon-48.png?v=6c00)**Join MathOverflow**

By clicking “Sign up”, you agree to our terms of service.

# How are the two recent AI-developed approaches to diophantine problems related?

Last week, in brief: a resolution of the abc conjecture was announced.`

{
  const { title, markdown } = parseJinaReader(JINA)
  check(
    'the stated title wins over the first heading',
    title === 'How are the two recent AI-developed approaches to diophantine problems related?',
    `got ${JSON.stringify(title)}`,
  )
  check(
    'a book is never named after a logo image',
    !title.includes('![') && !title.includes('icon-48'),
    `got ${JSON.stringify(title)}`,
  )
  check(
    'the header block does not become page one',
    !markdown.startsWith('Title:') && !markdown.includes('Markdown Content:'),
    `got ${JSON.stringify(markdown.slice(0, 60))}`,
  )
  check('the document itself survives intact', markdown.includes('abc conjecture'))
}

/*
 * No `Markdown Content:` means the framing was never there, so nothing is
 * stripped and nothing is believed. A page that genuinely opens with a line
 * reading "Title: …" keeps it.
 */
{
  const plain = 'Title: Of Mice and Men\n\nTwo men walked in single file down the path.'
  const { title, markdown } = parseJinaReader(plain)
  check('an unframed response is left exactly as it is', markdown === plain, `got ${JSON.stringify(markdown)}`)
  check('and its title is not taken from that line', title === 'Article', `got ${JSON.stringify(title)}`)
}

// ───────────────────────────────────────────────────────────────────────────
console.log('\ntrimming Jina\'s chrome to the article\'s own heading')
// ───────────────────────────────────────────────────────────────────────────

/*
 * The measured shape of the failure: the question began at 25% of the
 * response, which at 420 characters to a page is page ELEVEN of the book. A
 * reader opens on page one, so what they got was a sign-up form.
 */
{
  const CHROME = `Title: How are the two recent AI-developed approaches to diophantine problems related?

Markdown Content:
# ![Image 1: site logo](https://mathoverflow.net/Img/icon-48.png)**Join MathOverflow**

By clicking “Sign up”, you agree to our terms of service.

Sign up with Google

# OR

Email Password Sign up

#### 184 communities for the curious

*   [Tour Start here for a quick overview](https://mathoverflow.net/tour)
*   [Help Center Detailed answers](https://mathoverflow.net/help)

# How are the two recent AI-developed approaches to diophantine problems related?

Last week, in brief: a resolution of the abc conjecture was announced, generated
with help from an assistant. The Lean files were published without commentary,
which is why the question of how the two frameworks relate is still open and is
the thing this thread is actually about. ${'Further discussion follows. '.repeat(12)}`

  const { markdown } = parseJinaReader(CHROME)
  check('the sign-up modal is gone', !markdown.includes('Sign up with Google'),
    `got ${JSON.stringify(markdown.slice(0, 80))}`)
  check('the community menu is gone', !markdown.includes('184 communities'))
  check('the book opens on the article\'s own heading',
    markdown.startsWith('# How are the two recent'), `got ${JSON.stringify(markdown.slice(0, 80))}`)
  check('and the article is all still there', markdown.includes('abc conjecture'))
}

/*
 * ── THE GUARD THAT MATTERS MOST ──────────────────────────────────────────
 *
 * A title echoed near the FOOT of a page — a colophon, a see-also, a "related"
 * list — would otherwise cut the whole document away and leave a stub. That is
 * a worse failure than the chrome this removes and a far quieter one: the
 * import succeeds, the book exists, and it is empty.
 */
{
  const body = `Markdown Content:
${'The article itself, at length, saying a great many things. '.repeat(40)}

### An Article About Something Particular

See also the discussion elsewhere.`
  const withTitle = 'Title: An Article About Something Particular\n\n' + body
  const { markdown } = parseJinaReader(withTitle)
  check(
    'a title echoed at the foot does not throw the document away',
    markdown.includes('at length, saying a great many things'),
    `kept only ${markdown.length} chars: ${JSON.stringify(markdown.slice(0, 80))}`,
  )
}

{
  const short = parseJinaReader('Title: News\n\nMarkdown Content:\nLead paragraph here.\n\n# News\n\nSecond part.')
  check('a short title is too undistinctive to cut on (so nothing is cut)',
    short.markdown.startsWith('Lead paragraph here.'), `got ${JSON.stringify(short.markdown.slice(0, 60))}`)
}

{
  const dup = `Title: A Distinctive Long Article Title

Markdown Content:
Chrome at the top.

# A Distinctive Long Article Title

${'First body, which is the real one. '.repeat(20)}

# A Distinctive Long Article Title

Second echo near the end.`
  const { markdown } = parseJinaReader(dup)
  check('the FIRST matching heading wins, not a later echo',
    markdown.includes('First body, which is the real one'), `got ${JSON.stringify(markdown.slice(0, 80))}`)
  check('and the chrome above it is still gone', !markdown.includes('Chrome at the top'))
}

// ───────────────────────────────────────────────────────────────────────────
console.log('\nlist markers followed by a run of spaces')
// ───────────────────────────────────────────────────────────────────────────

/*
 * The screenshot's defect arriving by the other door, found by LOOKING at the
 * re-imported book rather than by measuring its markdown. The obvious check —
 * does any line start with four spaces — reports zero on this input, because
 * every offending line starts with `*`. A list item's content is measured from
 * after its marker, so five spaces there is an indented code block, and the
 * reader drew a monospace box with a horizontal scrollbar.
 */
{
  const LIST = `Title: An Article With A Long Enough Title

Markdown Content:
# An Article With A Long Enough Title

${'Body prose to clear the one-third guard. '.repeat(20)}

*     [We've made an update to our Privacy Policy](https://meta.stackexchange.com/q/1)
*     [Developer Story update: more sources](https://meta.stackexchange.com/q/2)
*   [Privacy Policy](https://stackoverflow.com/legal/privacy-policy)
  -     a nested item, indented by its own leading space
1.     an ordered item`

  const { markdown } = parseJinaReader(LIST)
  const offenders = markdown.split('\n').filter(l => /^[ \t]*(?:[*+-]|\d+[.)])[ \t]{2,}\S/.test(l))
  check('no list marker is left with a run of spaces after it', offenders.length === 0,
    `still offending: ${JSON.stringify(offenders[0] ?? '')}`)
  check('the bullet and its link survive', markdown.includes('* [We’ve made an update to our Privacy Policy]')
    || markdown.includes("* [We've made an update to our Privacy Policy]"),
    `got ${JSON.stringify(markdown.split('\n').find(l => l.includes('Privacy Policy')) ?? '')}`)
  // Three spaces was already legal and rendered fine; it is normalised anyway.
  // Collapsing every run rather than only the illegal ones keeps the rule one
  // sentence long — "a marker is followed by one space" — instead of a
  // threshold somebody has to remember is four.
  check('a legal three-space run is collapsed too, for one rule rather than two',
    markdown.includes('* [Privacy Policy](https://stackoverflow.com/legal/privacy-policy)'))
  check('nesting is expressed by LEADING whitespace and is preserved',
    markdown.includes('  - a nested item'), `got ${JSON.stringify(markdown.split('\n').find(l => l.includes('nested')) ?? '')}`)
  check('ordered markers are normalised too', markdown.includes('1. an ordered item'))
}

// ───────────────────────────────────────────────────────────────────────────
console.log('\na page of formulas (book 715)')
// ───────────────────────────────────────────────────────────────────────────

{
  const page = String.raw`<html><head><link rel="stylesheet" href="s.css"><title>T</title></head><body>
    <h1>Tensors</h1><br><br>
    <p>See the diagram:</p>
    <img src="media/d.png" alt="A diagram" style="width: 50%;">
    <p>A bound \(a < b\) and \(c > d\), and an <i>italic</i> word.</p>
    <p>The sum is:

        $$
        \begin{aligned}
        x &amp;= 1 \\

        y &lt; 2
        \end{aligned}
        $$
    </p>
    <ul>
      <li>
        First \(x\)
      </li>
    </ul>
    <table><tr><th>Set</th><th>Size</th></tr><tr><td>\(S\)</td><td>\(|S|\)</td></tr></table>
  </body></html>`
  const out = htmlToMarkdown(extractArticleBody(page).body, { baseUrl: 'https://example.com/w/post.html' })
  const has = (name, text) => check(name, out.includes(text), JSON.stringify(out))
  has('a "<" in a formula does not start a tag', String.raw`\(a < b\) and \(c > d\)`)
  has('a display block has its own lines and no blank ones', '$$\n\\begin{aligned}\nx &= 1 \\\\\ny < 2\n\\end{aligned}\n$$')
  has('<img> is a picture, not the start of italics', '![A diagram](https://example.com/w/media/d.png)')
  has('and the real italics are intact', 'an *italic* word')
  has('a list item starts on its marker line', '- First \\(x\\)')
  has('a table with headers is a table, with no bar left in a formula',
    '| Set | Size |\n| --- | --- |\n| \\(S\\) | \\(\\vert S\\vert \\)')
  check('<br> and <link> leave no stray marks', !/^(?:-|\*+)$/m.test(out), JSON.stringify(out))
}

// ───────────────────────────────────────────────────────────────────────────
console.log('\na newsletter with formulas')
// ───────────────────────────────────────────────────────────────────────────

{
  const mail = String.raw`<html><head><title>Hidden</title></head><body>
    <header><h1>Weekly Maths</h1></header>
    <table><tr><td>
      <p>A bound \(a < b\) and \(c > d\), <img src="https://s0.wp.com/latex.php?latex=x" class="latex" alt="x &lt; 2|y|" width="40"> too.<br>Next.</p>
      <p>Read <a href="https://example.com/a?x=1&amp;y=(2)">the <b>post</b></a>.</p>
      <a href="https://example.com/b"><h2>A linked heading</h2></a>
      <a href="https://example.com/c"><img src="https://example.com/p.png" alt="A plot"></a>
      <img src="https://t.example.com/open.gif" width="1" height="1" alt="x"><img src="cid:logo" alt="Logo">
      $$
        \int_0^1 f
      $$
    </td></tr></table><footer>You get this weekly.</footer></body></html>`
  const out = htmlToMarkdown(mail, { email: true })
  const has = (name, text) => check(name, out.includes(text), JSON.stringify(out))
  has('typed formulas survive', String.raw`\(a < b\) and \(c > d\)`)
  has('a formula sent as a picture becomes a formula', String.raw`\(x < 2|y|\) too.`)
  has('a display formula has its own lines', '$$\n\\int_0^1 f\n$$')
  has('links are kept', '[the **post**](https://example.com/a?x=1&y=%282%29)')
  has('a linked heading is a heading', '## [A linked heading](https://example.com/b)')
  has('a described picture is kept', '![A plot](https://example.com/p.png)')
  has('and so are its header and footer', '# Weekly Maths')
  has('(footer)', 'You get this weekly.')
  check('nothing hidden, tracking or unreachable gets in', !/Hidden|open\.gif|cid:/.test(out), JSON.stringify(out))
  check('nothing reads as a code block', indentedLines(out) === 0)
  check('a web page still drops its links and menus',
    htmlToMarkdown('<nav>Menu</nav><p>See <a href="https://x.test">this</a>.</p>') === 'See this.')
}

check(
  'with no stated title, the first heading that has words in it is used',
  parseJinaReader('Markdown Content:\n# ![logo](a.png)\n\n## Real Heading\n\nBody text here.').title === 'Real Heading',
  `got ${JSON.stringify(parseJinaReader('Markdown Content:\n# ![logo](a.png)\n\n## Real Heading\n\nBody text here.').title)}`,
)

let fetchForTask, taskAgent
console.log('\na site that has refused is not an article')
{
  const { execFileSync } = await import('node:child_process')
  const { mkdtempSync, rmSync } = await import('node:fs')
  const { createRequire } = await import('node:module')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const { fileURLToPath } = await import('node:url')
  const root = fileURLToPath(new URL('..', import.meta.url))
  const out = mkdtempSync(join(tmpdir(), 'site-refusal-'))
  execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), join(root, 'lib/siteRefusal.ts'), join(root, 'lib/robots.ts'),
    join(root, 'lib/librarian/taskFetch.ts'),
    '--outDir', out, '--module', 'commonjs', '--target', 'es2020', '--skipLibCheck'], { cwd: root, stdio: 'pipe' })
  const { isBanNotice, hostHasRefused } = createRequire(import.meta.url)(join(out, 'siteRefusal.js'))
  const { rulesFor, allowedBy, IMPORTER_UA } = createRequire(import.meta.url)(join(out, 'robots.js'))
  fetchForTask = createRequire(import.meta.url)(join(out, 'librarian/taskFetch.js')).fetchForTask
  taskAgent = IMPORTER_UA
  rmSync(out, { recursive: true, force: true })

  const ok = (robots, path) => allowedBy(rulesFor(robots), 'https://x.test' + path)
  check('the importer says who it is', /AIReadAlong/.test(IMPORTER_UA) && !/Mozilla|Chrome/.test(IMPORTER_UA))
  check('no rules means yes', ok('', '/a') && ok('User-agent: *\nDisallow:', '/a'))
  check('a closed site is closed', !ok('User-agent: *\nDisallow: /', '/a'))
  check('rules for other agents are not ours', ok('User-agent: GPTBot\nDisallow: /', '/a'))
  check('rules that name us replace the general ones',
    ok('User-agent: *\nDisallow: /\n\nUser-agent: AIReadAlong\nDisallow: /private', '/a')
    && !ok('User-agent: *\nAllow: /\n\nUser-agent: airEADalong/2\nDisallow: /', '/a'))
  check('agents listed together share their rules', !ok('User-agent: Foo\nUser-agent: *\nDisallow: /a', '/a'))
  check('the longest rule wins, and Allow wins a tie',
    ok('User-agent: *\nDisallow: /a\nAllow: /a/b', '/a/b/c') && !ok('User-agent: *\nAllow: /a\nDisallow: /a/b', '/a/b')
    && ok('User-agent: *\nDisallow: /a\nAllow: /a', '/a'))
  check('wildcards and endings are honoured',
    !ok('User-agent: *\nDisallow: /*.pdf$', '/x/y.pdf') && ok('User-agent: *\nDisallow: /*.pdf$', '/x/y.pdf?z')
    && !ok('User-agent: *\nDisallow: /*?q=', '/s?q=1'))
  check('CRLF files and comments are read', !ok('User-agent: * # all\r\nDisallow: /a # no\r\n', '/a'))

  // Verbatim from the book it became, 2026-12-27.
  const notice = 'Your IP address of 2a06:98c0:3600::103 has been blocked\nYou have been redirected to this page '
    + 'because you (or someone who uses the same IP address) have been operating a crawler or automated fetches '
    + 'in violation of robots.txt. This ban is permanent unless you can convince us that it\'s a mistake.'
  check('the notice that was shelved as a book is caught', isBanNotice(notice))
  check('and so is a plainer one', isBanNotice('Sorry. Your IP has been banned.'))
  check('at its real length too', isBanNotice('# ' + notice + ' word'.repeat(2000)))
  check('a long article quoting one is still an article', !isBanNotice('It began on a Tuesday. ' + notice + ' word'.repeat(1000)))
  check('ordinary prose about blocking is left alone',
    !isBanNotice('The road was blocked. Crawlers should read robots.txt before they fetch a page.'))
  check('the site that asked us to stop is not fetched', hostHasRefused('https://eprint.iacr.org/2026/3595'))
  check('its namesakes are', !hostHasRefused('https://example.com/eprint.iacr.org') && !hostHasRefused('https://iacr.org/'))
}

console.log('\na scheduled task asks before it fetches')
{
  const real = globalThis.fetch
  let asked = []
  const site = pages => {
    asked = []
    globalThis.fetch = async (url, init) => {
      asked.push([String(url), init?.headers?.['User-Agent']])
      const page = pages[String(url)]
      if (page === undefined) return new Response('', { status: 404 })
      return new Response(page.body ?? null, { status: page.status ?? 200, headers: page.to ? { location: page.to } : {} })
    }
  }
  const failure = async url => { try { return void await fetchForTask(url) } catch (e) { return e.message } }
  const asks = url => asked.some(([u]) => u === url)
  try {
    site({ 'https://a.test/robots.txt': { body: 'User-agent: *\nDisallow: /api/' }, 'https://a.test/page': { body: 'hello' } })
    check('an allowed page is returned', await fetchForTask('https://a.test/page') === 'HTTP 200\n\nhello')
    check('robots.txt was asked first, and by name', asked[0][0] === 'https://a.test/robots.txt'
      && asked.length === 2 && asked.every(([, ua]) => ua === taskAgent))
    const refused = await failure('https://a.test/api/x')
    check('a forbidden one is not fetched, and the model is told not to retry',
      !asks('https://a.test/api/x') && /does not allow/.test(refused) && /another source/.test(refused), refused)

    site({ 'https://b.test/robots.txt': { status: 503 }, 'https://b.test/x': { body: 'x' } })
    check('no answer is not a yes', /could not check/.test(await failure('https://b.test/x')) && !asks('https://b.test/x'))

    site({ 'https://c.test/go': { status: 302, to: 'https://d.test/closed' }, 'https://c.test/near': { status: 301, to: '/end' },
      'https://c.test/end': { body: 'arrived' }, 'https://d.test/robots.txt': { body: 'User-agent: *\nDisallow: /' }, 'https://d.test/closed': { body: 'x' } })
    check('a redirect is followed', /arrived/.test(await fetchForTask('https://c.test/near')))
    check('but not onto a site that says no', /d\.test does not allow/.test(await failure('https://c.test/go')) && !asks('https://d.test/closed'))

    site({ 'https://e.test/loop': { status: 302, to: '/loop' }, 'https://e.test/down': { status: 302, to: 'http://e.test/x' } })
    check('a loop of redirects ends', /too many/.test(await failure('https://e.test/loop')))
    check('nor off https', /only https/.test(await failure('https://e.test/down')) && !asks('http://e.test/x'))

    site({ 'https://f.test/x': { status: 403, body: '<h1>Your IP has been banned</h1>' } })
    check('a ban notice is not handed over as the page', /has blocked this app/.test(await failure('https://f.test/x')))
    site({})
    check('a site that asked us to stop is not contacted at all',
      /does not allow/.test(await failure('https://eprint.iacr.org/2026/1')) && asked.length === 0)
  } finally { globalThis.fetch = real }
}

console.log(failures === 0 ? '\nall checks passed\n' : `\n${failures} check(s) failed\n`)
process.exit(failures === 0 ? 0 : 1)
