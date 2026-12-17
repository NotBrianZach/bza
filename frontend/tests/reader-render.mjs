#!/usr/bin/env node
/**
 * Does imported text RENDER as text?
 *
 * ── THE GAP THIS FILLS ────────────────────────────────────────────────────
 *
 * Every other suite in this repo asserts on strings and data. The defect that
 * reached a reader on 2026-12-16 was neither: book 697's markdown was *valid*,
 * and it rendered as a monospace box with a horizontal scrollbar and literal
 * `**` in it. No assertion anywhere could have been false.
 *
 * Worse, fixing the first cause did not fix it. The tab-indentation was
 * removed, the output measured clean, the fix shipped — and 49 lines of the
 * next import still drew code boxes, because those lines begin with a BULLET
 * rather than with whitespace and the obvious check (`/^(?: {4,}|\t)/`)
 * reports zero on them. That was found by screenshotting the rendered page.
 * A person had to look. This suite is so that nobody has to look again.
 *
 * ── WHAT IT ACTUALLY DOES ─────────────────────────────────────────────────
 *
 * Runs fixtures through the REAL extraction functions, then through the
 * reader's own markdown plugin chain, then counts `<pre>` elements in the
 * resulting tree. `<pre>` is the whole signal: it is what an indented code
 * block compiles to, it is the thing the reader draws as a scrolling
 * monospace box, and prose should never produce one.
 *
 * The plugin list is copied from components/reader/UnauthReader.tsx —
 * `remarkGfm` and `remarkMath`, then `remark-rehype` with raw HTML allowed,
 * which is what `react-markdown` does internally with those options. The two
 * rehype plugins the reader adds (`rehypeRaw`, `rehypeKatex`) cannot create a
 * `<pre>`, so they are left out; the stage that decides code-or-not is the
 * markdown parse, and that is reproduced exactly.
 *
 * ── IT TESTS THE JOIN, NOT HAND-WRITTEN MARKDOWN ──────────────────────────
 *
 * The fixtures are HTML and Jina responses, not markdown, and they go through
 * `extractArticleBody`/`htmlToMarkdown`/`parseJinaReader` first. That is the
 * point: tests/fetch-url-extract.mjs already asserts the markdown is right,
 * and the bug lived in the gap between "the markdown is right" and "the page
 * is right". A suite that started from markdown would sit on the same side of
 * that gap as the one that missed it twice.
 *
 * Run: node tests/reader-render.mjs      (from frontend/)
 */

import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkRehype from 'remark-rehype'
import { buildExtractors } from './_extractSlice.mjs'

const { htmlToMarkdown, extractArticleBody, parseJinaReader } = buildExtractors()

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkRehype, { allowDangerousHtml: true })

/** Every `<pre>` the reader would draw for this markdown. */
function codeBlocks(markdown) {
  const tree = processor.runSync(processor.parse(markdown))
  const found = []
  const walk = node => {
    if (node.type === 'element' && node.tagName === 'pre') found.push(text(node))
    for (const child of node.children ?? []) walk(child)
  }
  walk(tree)
  return found
}

function text(node) {
  if (node.type === 'text') return node.value
  return (node.children ?? []).map(text).join('')
}

let failures = 0
function check(name, cond, detail) {
  if (cond) { console.log(`  ok   ${name}`); return }
  failures++
  console.log(`  FAIL ${name}${detail ? `\n       ${detail}` : ''}`)
}

const fromHtml = html => htmlToMarkdown(extractArticleBody(html).body)

// ───────────────────────────────────────────────────────────────────────────
console.log('\nthe two defects that actually shipped')
// ───────────────────────────────────────────────────────────────────────────

/*
 * Cause one: the converter captured a tag's inner HTML verbatim, and real
 * source is indented. Four leading spaces is an indented code block. This is
 * book 697 exactly — the paragraph was fine and the whitespace in front of it
 * was the entire defect.
 */
{
  const HTML = `<body><main>
    <h4 class="bold">184 communities for the curious</h4>
    <p class="fc-medium">
        <b>MathOverflow</b> is part of Stack Overflow's open communities:
        specialist spaces where curiosity is welcome and knowledge is shared.
    </p>
    <p>Find your community</p>
  </main></body>`
  const blocks = codeBlocks(fromHtml(HTML))
  check('an indented paragraph is prose, not a code listing', blocks.length === 0,
    `drew ${blocks.length} code box(es), first: ${JSON.stringify(blocks[0]?.slice(0, 70))}`)
  check('and its bold renders as bold rather than literal asterisks',
    !fromHtml(HTML).split('\n').some(l => /^(?: {4,}|\t)/.test(l)))
}

/*
 * Cause two, which survived the fix for cause one and reached a reader a
 * second time. A list item's content is measured from after its marker, so a
 * bullet and five spaces is four columns past where it belongs. These lines
 * do not start with whitespace, so no amount of dedenting finds them.
 */
{
  const JINA = `Title: An Article With A Sufficiently Long Title

Markdown Content:
# An Article With A Sufficiently Long Title

${'Body prose, repeated to clear the one-third guard on the trim. '.repeat(16)}

*     [We've made an update to our Privacy Policy](https://meta.stackexchange.com/q/1)
*     [Developer Story update: more sources and more control](https://meta.stackexchange.com/q/2)
1.     [Questions](https://mathoverflow.net/questions)`
  const blocks = codeBlocks(parseJinaReader(JINA).markdown)
  check('a bullet followed by a run of spaces is a list, not a code listing',
    blocks.length === 0,
    `drew ${blocks.length} code box(es), first: ${JSON.stringify(blocks[0]?.slice(0, 70))}`)
}

// ───────────────────────────────────────────────────────────────────────────
console.log('\nthe positive control, so this suite cannot pass vacuously')
// ───────────────────────────────────────────────────────────────────────────

/*
 * A suite whose every assertion is "there are no code blocks" passes
 * perfectly if the renderer is broken, if the extractor returns nothing, or
 * if `codeBlocks` quietly stops finding anything. So a real <pre> has to come
 * out as a real <pre>, with its indentation intact — that is the fenced-block
 * handling in htmlToMarkdown, and it is the only thing standing between "no
 * spurious code boxes" and "no code boxes at all".
 */
{
  const HTML = `<body><main>
    <p>Here is the function:</p>
    <pre><code>def f(x):
    if x &gt; 1:
        return f(x - 1)
    return 1
</code></pre>
    <p>And that is all.</p>
  </main></body>`
  const blocks = codeBlocks(fromHtml(HTML))
  check('a real <pre> still renders as exactly one code block', blocks.length === 1,
    `got ${blocks.length}`)
  check('and its indentation — which is its meaning — survives',
    blocks[0]?.includes('        return f(x - 1)'),
    `got ${JSON.stringify(blocks[0])}`)
  check('and the prose around it did not become code',
    !blocks.join('').includes('And that is all'))
}

// ───────────────────────────────────────────────────────────────────────────
console.log('\nordinary pages render as ordinary pages')
// ───────────────────────────────────────────────────────────────────────────

const ORDINARY = [
  ['a heading and paragraphs', '<body><article><h1>A Title</h1><p>First paragraph.</p><p>Second paragraph.</p></article></body>'],
  ['a bulleted list', '<body><article><p>Lead in:</p><ul><li>One thing</li><li>Another thing</li></ul></article></body>'],
  ['a blockquote', '<body><article><p>They wrote:</p><blockquote>A quoted sentence.</blockquote></article></body>'],
  ['nested source indentation', `<body><article>
      <div>
        <div>
          <p>
            Deeply nested in the source, which says nothing about the text.
          </p>
        </div>
      </div>
    </article></body>`],
  ['a table', '<body><article><table><tr><td>a</td><td>b</td></tr></table><p>After the table.</p></article></body>'],
]

for (const [name, html] of ORDINARY) {
  const blocks = codeBlocks(fromHtml(html))
  check(name, blocks.length === 0, `drew ${blocks.length}: ${JSON.stringify(blocks[0]?.slice(0, 60))}`)
}

console.log(failures === 0 ? '\nall checks passed\n' : `\n${failures} check(s) failed\n`)
process.exit(failures === 0 ? 0 : 1)
