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

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const FRONTEND = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const outDir = mkdtempSync(join(tmpdir(), 'fetch-url-extract-'))

const START_MARKER = 'function decodeEntities'
/*
 * Ends at the first function that touches the network, which is the line
 * everything above is pure on. `parseJinaReader` sits just inside the Jina
 * section and just above `fetchViaJina` precisely so it lands on this side of
 * it — it is the only part of that path that can be checked without spending a
 * paid r.jina.ai read.
 */
const END_MARKER = 'async function fetchViaJina'

function build() {
  const path = join(FRONTEND, 'app', 'api', 'fetch-url', 'route.ts')
  const src = readFileSync(path, 'utf8')
  const start = src.indexOf(START_MARKER)
  const end = src.indexOf(END_MARKER)
  if (start < 0 || end < 0 || end <= start) {
    console.error(
      `FATAL: could not find the HTML-helper section in ${path}.\n` +
      `Expected \`${START_MARKER}\` followed by \`${END_MARKER}\`.\n` +
      'If those were renamed, update this harness — do not delete the checks.\n' +
      'They cover the three defects that produced book 697 (a MathOverflow\n' +
      'import whose entire text was a hidden top-bar menu).',
    )
    process.exit(1)
  }

  const slice = src.slice(start, end)
  const file = join(outDir, 'extract.ts')
  writeFileSync(
    file,
    slice + '\nexport { htmlToMarkdown, extractArticleBody, classifyContainer, closeTagIndex, parseJinaReader }\n',
  )

  const tsc = join(FRONTEND, 'node_modules', 'typescript', 'bin', 'tsc')
  try {
    execFileSync(process.execPath, [
      tsc, file,
      '--outDir', outDir,
      '--module', 'commonjs',
      '--target', 'es2020',
      '--moduleResolution', 'node',
      '--esModuleInterop',
      '--skipLibCheck',
    ], { cwd: FRONTEND, stdio: 'pipe' })
  } catch (e) {
    const out = `${e.stdout ?? ''}${e.stderr ?? ''}`
    if (out.trim()) console.error(out.trim())
  }
  return createRequire(import.meta.url)(join(outDir, 'extract.js'))
}

const {
  htmlToMarkdown, extractArticleBody, classifyContainer, closeTagIndex, parseJinaReader,
} = build()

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

check(
  'with no stated title, the first heading that has words in it is used',
  parseJinaReader('Markdown Content:\n# ![logo](a.png)\n\n## Real Heading\n\nBody text here.').title === 'Real Heading',
  `got ${JSON.stringify(parseJinaReader('Markdown Content:\n# ![logo](a.png)\n\n## Real Heading\n\nBody text here.').title)}`,
)

console.log(failures === 0 ? '\nall checks passed\n' : `\n${failures} check(s) failed\n`)
process.exit(failures === 0 ? 0 : 1)
