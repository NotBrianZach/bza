#!/usr/bin/env node
/**
 * Unit checks for the librarian's context gating.
 *
 * Only the PURE half of lib/librarian/context.ts is covered — `sectionsNeeded`
 * and `notLoadedNotice`. `feedContext` and `practiceContext` read the database
 * and are integration concerns; a test that faked those reads would be
 * asserting the fake, which is the same line tests/concepts-logic.mjs draws
 * around the equivalence worker.
 *
 * WHY THIS FILE EXISTS AT ALL: the gating decides whether the librarian can
 * see anything, and it fails in two directions with very different costs. A
 * missed trigger is recoverable — it says it has not looked. A trigger that
 * fires on everything silently restores the per-message cost the gate was
 * added to remove. Both directions are asserted here.
 *
 * The harness compiles the module with the project's own tsc, same as the
 * other suites. It works because context.ts's only runtime imports are from
 * lib/suggest and lib/concepts — so those are compiled alongside it, and the
 * `@/lib/...` specifiers are rewritten by nothing: they are never reached,
 * because nothing here calls a function that touches them.
 *
 * Run: node tests/librarian-logic.mjs      (from frontend/)
 */

import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const FRONTEND = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const outDir = mkdtempSync(join(tmpdir(), 'librarian-logic-'))

/**
 * The gating functions, extracted and compiled in isolation.
 *
 * context.ts imports the suggest and concepts stores at module scope, and
 * those import `@supabase/supabase-js` and `@/lib/supabaseSchema` — neither of
 * which this harness maps. So rather than map them, the two pure functions are
 * compiled from a slice of the file. The slice is taken by MARKER, not by line
 * number, so it cannot silently drift: if the markers move or vanish the build
 * fails loudly instead of testing a stale copy.
 */
function build() {
  const src = readFileSync(join(FRONTEND, 'lib', 'librarian', 'context.ts'), 'utf8')
  const start = src.indexOf('const FEED_TRIGGERS')
  const end = src.indexOf('export async function librarianContext')
  if (start < 0 || end < 0 || end <= start) {
    console.error(
      'FATAL: could not find the gating section in lib/librarian/context.ts.\n' +
      'Expected `const FEED_TRIGGERS` followed by `export async function librarianContext`.\n' +
      'If those were renamed, update this harness — do not delete the check.',
    )
    process.exit(1)
  }
  const slice = src.slice(start, end)
  const file = join(outDir, 'gating.ts')
  writeFileSync(file, slice)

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
  const require = createRequire(import.meta.url)
  return require(join(outDir, 'gating.js'))
}

/**
 * lib/librarian/page.ts, compiled whole.
 *
 * No slice and no markers, because that module imports nothing at all — which
 * is itself the design and worth noticing if it ever stops being true. The day
 * page.ts needs a store, this build breaks loudly and the right fix is to ask
 * why a module whose entire input is a pathname grew a dependency.
 */
function buildPage() {
  const src = readFileSync(join(FRONTEND, 'lib', 'librarian', 'page.ts'), 'utf8')
  if (/^\s*import\s/m.test(src)) {
    console.error(
      'FATAL: lib/librarian/page.ts has grown an import.\n' +
      'It resolved a pathname and nothing else, which is why this harness could ' +
      'compile it whole. Map the import here, or ask why it is there.',
    )
    process.exit(1)
  }
  const file = join(outDir, 'page.ts')
  writeFileSync(file, src)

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
  const require = createRequire(import.meta.url)
  return require(join(outDir, 'page.js'))
}

/** surfaces.ts imports nothing, so it compiles whole rather than in a slice. */
function buildSurfaces() {
  const src = readFileSync(join(FRONTEND, 'lib', 'librarian', 'surfaces.ts'), 'utf8')
  const file = join(outDir, 'surfaces.ts')
  writeFileSync(file, src)
  const tsc = join(FRONTEND, 'node_modules', 'typescript', 'bin', 'tsc')
  try {
    execFileSync(process.execPath, [tsc, file, '--outDir', outDir, '--module', 'commonjs',
      '--target', 'es2020', '--moduleResolution', 'node', '--esModuleInterop', '--skipLibCheck'],
      { cwd: FRONTEND, stdio: 'pipe' })
  } catch (e) {
    const out = `${e.stdout ?? ''}${e.stderr ?? ''}`
    if (out.trim()) console.error(out.trim())
  }
  const require = createRequire(import.meta.url)
  return require(join(outDir, 'surfaces.js'))
}

/**
 * lib/librarian/acquisition.ts, in a slice — the pure half, above `runSearch`.
 *
 * Same technique and same reason as `build()`: the module imports
 * `lib/plans/websearch`, which reaches `s.jina.ai`, and a test that had to make
 * a real query would cost 23 seconds and real money and would therefore be
 * skipped — leaving the warnings this feature's safety rests on unguarded.
 *
 * The slice is taken by MARKER so it cannot drift silently. `ADDABLE_TYPES` is
 * annotated against a type that lives in another module, so the slice is given
 * a local stand-in for it; the point of that annotation is to break the BUILD
 * when a content type is removed, which `npm run test:types` is what checks.
 */
function buildAcquisition() {
  const src = readFileSync(join(FRONTEND, 'lib', 'librarian', 'acquisition.ts'), 'utf8')
  const start = src.indexOf('export const ADDABLE_TYPES')
  const end = src.indexOf('export async function runSearch')
  if (start < 0 || end < 0 || end <= start) {
    console.error(
      'FATAL: could not find the pure section of lib/librarian/acquisition.ts.\n' +
      'Expected `export const ADDABLE_TYPES` above `export async function runSearch`.\n' +
      'Everything pure lives above that marker on purpose — see the comment there.\n' +
      'If the layout changed, update this harness; do not delete the checks.',
    )
    process.exit(1)
  }
  const file = join(outDir, 'acquisition.ts')
  // Stand-ins for the two types the slice refers to and cannot see. Both are
  // structural-only here; their real job is to break `npm run test:types` when
  // the shapes they name change, which is a different check from this one.
  const prelude = 'type ContentType = string\n'
    + 'interface SearchResult { title: string; url: string; snippet: string }\n'
  writeFileSync(file, prelude + src.slice(start, end))

  const tsc = join(FRONTEND, 'node_modules', 'typescript', 'bin', 'tsc')
  try {
    execFileSync(process.execPath, [tsc, file, '--outDir', outDir, '--module', 'commonjs',
      '--target', 'es2020', '--moduleResolution', 'node', '--esModuleInterop', '--skipLibCheck'],
      { cwd: FRONTEND, stdio: 'pipe' })
  } catch (e) {
    const out = `${e.stdout ?? ''}${e.stderr ?? ''}`
    if (out.trim()) console.error(out.trim())
  }
  const require = createRequire(import.meta.url)
  return require(join(outDir, 'acquisition.js'))
}

const M = build()
const P = buildPage()
const S = buildSurfaces()
const A = buildAcquisition()

/** readingList.ts imports nothing, so it compiles whole. */
function buildReadingList() {
  const tsc = join(FRONTEND, 'node_modules', 'typescript', 'bin', 'tsc')
  execFileSync(process.execPath, [tsc, join(FRONTEND, 'lib', 'librarian', 'readingList.ts'),
    '--outDir', outDir, '--module', 'commonjs', '--target', 'es2020',
    '--moduleResolution', 'node', '--skipLibCheck'], { cwd: FRONTEND, stdio: 'pipe' })
  return createRequire(import.meta.url)(join(outDir, 'readingList.js'))
}
function buildOffers() {
  const tsc = join(FRONTEND, 'node_modules', 'typescript', 'bin', 'tsc')
  execFileSync(process.execPath, [tsc, join(FRONTEND, 'lib', 'librarian', 'offers.ts'),
    '--outDir', outDir, '--module', 'commonjs', '--target', 'es2020',
    '--moduleResolution', 'node', '--skipLibCheck'], { cwd: FRONTEND, stdio: 'pipe' })
  return createRequire(import.meta.url)(join(outDir, 'offers.js'))
}
const O = buildOffers()
const R = buildReadingList()

// ── harness ──────────────────────────────────────────────────────────────────

let passed = 0
const failures = []
let current = ''

function test(name, fn) {
  current = name
  try { fn(); passed++ } catch (e) { failures.push(`${name}: ${e.message}`) }
}
function assert(cond, msg) { if (!cond) throw new Error(msg ?? 'assertion failed') }
function eq(a, b, msg) {
  if (a !== b) throw new Error(`${msg ?? current} — expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`)
}

const user = content => ({ role: 'user', content })
const bot = content => ({ role: 'assistant', content })

// ═══════════════════════════════════════════════════════════════════════════
// sectionsNeeded — it must fire
// ═══════════════════════════════════════════════════════════════════════════

test('a direct feed question loads the feed and not practice', () => {
  const r = M.sectionsNeeded([user('why is this article in my feed?')])
  eq(r.feed, true)
  eq(r.practice, false, 'a feed question should not pay for the practice reads')
})

test('a direct practice question loads practice and not the feed', () => {
  const r = M.sectionsNeeded([user('what maths should I work on next?')])
  eq(r.practice, true)
  eq(r.feed, false)
})

test('a question about both loads both', () => {
  const r = M.sectionsNeeded([user('anything in my feed that connects to the algebra I am practising?')])
  eq(r.feed, true)
  eq(r.practice, true)
})

test('the phrasings a person actually uses all fire', () => {
  const feedy = [
    'what should I read today?',
    'why did you suggest that one?',
    'any good headlines?',
    'what news do I have',
    'why is this showing up',
    'can you recommend something',
    'what are my sources',
    'add an rss subscription',
    'what is in my digest',
  ]
  for (const q of feedy) {
    assert(M.sectionsNeeded([user(q)]).feed, `feed trigger missed: "${q}"`)
  }
  const mathy = [
    'what am I blocked on',
    'how is my practice going',
    'quiz me on logarithms',
    'I keep getting polynomials wrong',
    'what concepts have I mastered',
    'what should I study',
    'show me my review queue',
    'help with this problem set',
  ]
  for (const q of mathy) {
    assert(M.sectionsNeeded([user(q)]).practice, `practice trigger missed: "${q}"`)
  }
})

// ═══════════════════════════════════════════════════════════════════════════
// sectionsNeeded — it must NOT fire on everything
// ═══════════════════════════════════════════════════════════════════════════

test('an ordinary book question loads nothing', () => {
  // The entire point of the gate. If this regresses, every library chat
  // message pays for two rounds of database reads again.
  const r = M.sectionsNeeded([user('what did Tolstoy say about family in Anna Karenina?')])
  eq(r.feed, false)
  eq(r.practice, false)
})

test('book questions in general load nothing', () => {
  const booky = [
    'summarise chapter three',
    'who is the narrator',
    'what else have I read by her',
    'find me a quote about grief',
    'how long is this',
    'translate this passage',
  ]
  for (const q of booky) {
    const r = M.sectionsNeeded([user(q)])
    assert(!r.feed && !r.practice, `gate leaked on a book question: "${q}" → ${JSON.stringify(r)}`)
  }
})

// ═══════════════════════════════════════════════════════════════════════════
// sectionsNeeded — follow-ups
// ═══════════════════════════════════════════════════════════════════════════

test('a keyword-free follow-up keeps the context loaded', () => {
  // "Why that one?" is the commonest second message there is and contains no
  // trigger. Gating on the latest message alone would drop the context exactly
  // when it was most needed.
  const r = M.sectionsNeeded([
    user('what is in my feed today?'),
    bot('Four items — the MBTI paper is there because it bridges machine learning.'),
    user('why that one?'),
  ])
  eq(r.feed, true)
})

test('an assistant turn alone is enough of a signal', () => {
  const r = M.sectionsNeeded([
    bot('Your practice shows you are blocked on adding and multiplying polynomials.'),
    user('ok, and then?'),
  ])
  eq(r.practice, true)
})

test('the window is bounded, so an old topic stops counting', () => {
  // Otherwise a single feed question at the top of a long chat would make
  // every subsequent message pay for the reads forever.
  const messages = [
    user('what is in my feed?'),
    bot('Four items.'),
  ]
  for (let i = 0; i < 8; i++) {
    messages.push(user(`tell me more about chapter ${i}`), bot(`Chapter ${i} concerns the family.`))
  }
  const r = M.sectionsNeeded(messages)
  eq(r.feed, false, 'a feed question 16 messages ago must not still be loading the feed')
})

test('windowSize is honoured', () => {
  const messages = [user('my feed'), bot('ok'), user('a'), bot('b'), user('c')]
  eq(M.sectionsNeeded(messages, 10).feed, true)
  eq(M.sectionsNeeded(messages, 2).feed, false)
})

test('an empty or malformed message list is safe', () => {
  eq(M.sectionsNeeded([]).feed, false)
  eq(M.sectionsNeeded([{ role: 'user' }]).feed, false, 'a message with no content must not throw')
})

// ═══════════════════════════════════════════════════════════════════════════
// notLoadedNotice
// ═══════════════════════════════════════════════════════════════════════════

test('the notice says you know nothing, NOT that nothing is there', () => {
  // The whole reason the notice exists. An absent feed section reads to a
  // model as "there is nothing to say about the feed", and it will then answer
  // from imagination.
  const n = M.notLoadedNotice({ feed: true, practice: false })
  assert(/NOT LOADED/.test(n), n)
  assert(/know NOTHING/i.test(n), n)
  assert(/not that it is empty/i.test(n), `must rule out the empty reading: ${n}`)
  assert(/do not guess/i.test(n), n)
  assert(!/practice/i.test(n), 'should not mention a section that WAS loaded')
})

test('the notice is empty when both sections were loaded', () => {
  // No notice, so nothing dilutes the real context.
  eq(M.notLoadedNotice({ feed: false, practice: false }), '')
})

test('the notice names both when both are missing, and reads as plural', () => {
  const n = M.notLoadedNotice({ feed: true, practice: true })
  assert(/suggested feed/.test(n) && /practice state/.test(n), n)
  assert(/them/.test(n), `plural phrasing expected: ${n}`)
})

// ═══════════════════════════════════════════════════════════════════════════
// pageContext — the surface, and the circle it exists to prevent
// ═══════════════════════════════════════════════════════════════════════════

test('the dock inside a book is told it cannot see the page, and where to go', () => {
  const r = P.pageContext('/books/41')
  assert(/cannot see which book/.test(r.blind), r.blind)
  assert(/chat inside the reader/.test(r.blind), 'the dock must redirect: ' + r.blind)
})

test("the reader's own chat is NOT sent to the reader's own chat", () => {
  // The regression this file exists to catch. Library scope lives INSIDE the
  // panel the dock's notice points at, so inheriting that notice would have
  // the librarian telling someone to go and use the chat they are typing into.
  // It reads as competent advice, which is what makes it expensive.
  const r = P.pageContext('/books/41', 'reader')
  assert(!/chat inside the reader/.test(r.blind), `circular redirect: ${r.blind}`)
  assert(/this is the one/i.test(r.blind), `must claim the redirect: ${r.blind}`)
  assert(/switch/i.test(r.blind), `must name the remedy that exists: ${r.blind}`)
})

test('the reader surface still refuses the page text', () => {
  // The scope is narrower, not more trusting. Nothing here sends page text,
  // so an answer about the passage would be invented either way.
  const r = P.pageContext('/books/41', 'reader')
  assert(r.blind.length > 0, 'a scope with no page text must still say so')
  assert(/never guess/i.test(r.blind), r.blind)
})

test('the surface defaults to the dock', () => {
  // Every caller written before the parameter existed keeps its behaviour.
  eq(P.pageContext('/books/41').blind, P.pageContext('/books/41', 'dock').blind)
})

test('the surface changes nothing anywhere else', () => {
  // Only /books/ is ambiguous — it is the one path two chat surfaces share.
  for (const p of ['/', '/suggest', '/learn', '/play', '/settings', '/billing', '/upload', '/nowhere']) {
    const a = P.pageContext(p)
    const b = P.pageContext(p, 'reader')
    eq(b.label, a.label, `surface leaked into ${p}`)
    eq(b.blind, a.blind, `surface leaked into ${p}`)
  }
})

test('a book id is never passed through to the prompt', () => {
  // A number the model cannot resolve is an invitation to pretend it did. The
  // title reaches the librarian through the route's `reading` lookup against
  // the book list, which can fail closed; this string cannot.
  for (const surface of ['dock', 'reader']) {
    const r = P.pageContext('/books/41?page=7', surface)
    const all = `${r.label} ${r.doing} ${r.blind}`
    assert(!/41/.test(all), `book id leaked (${surface}): ${all}`)
    assert(!/\bpage 7\b/.test(all), `page number leaked (${surface}): ${all}`)
  }
})

test('describePage carries the blind notice into the prompt', () => {
  // The field being right is worth nothing if the prompt builder drops it.
  const r = P.pageContext('/books/41', 'reader')
  const prompt = P.describePage(r)
  assert(prompt.includes(r.blind), 'blind notice missing from the prompt text')
  assert(/WHAT YOU CANNOT SEE FROM HERE/.test(prompt), prompt)
})

// ── surfaces — what the app contains ─────────────────────────────────────────

/*
 * Written after a reader asked the librarian how to start RPG mode and was
 * told to look for "introductory quests", a "Getting Started section" and
 * community forums. None exist. Asked for a link it said it could not link to
 * pages of this app, which is both untrue and the most useful thing it could
 * have done.
 *
 * Nothing here can stop a model inventing; what it can do is make sure the
 * instruction NOT to, and the facts to answer from, are both present and
 * stay that way.
 */

test('the features list names the sections a reader would ask about', () => {
  const text = S.describeSurfaces()
  for (const expected of ['RPG mode', 'AI Play Along', 'Practice', 'Flashcards', 'Concept map']) {
    assert(text.includes(expected), `missing from the features list: ${expected}`)
  }
})

test('it forbids the specific things it was caught inventing', () => {
  const text = S.describeSurfaces()
  assert(/do not invent quests, tutorials, onboarding flows, achievements or community/i.test(text))
  assert(/None of those exist here/.test(text))
})

test('it is told it can link, and told never to deny it', () => {
  const text = S.describeSurfaces()
  assert(/Never\s+say you are unable to link/i.test(text), 'the denial is not forbidden')
  assert(text.includes('[RPG mode](/games/rpg)'), 'no worked link example')
})

test('knowing a feature is still not seeing the reader in it', () => {
  // The list is exactly the context that tempts a model into "you'll see your
  // journey on the left", so the boundary is restated after it.
  assert(/not the same as seeing what the reader has done in it/i.test(S.describeSurfaces()))
})

test('RPG mode says how to actually start, since that was the question', () => {
  const rpg = S.SURFACES.find(s => s.name === 'RPG mode')
  assert(rpg, 'RPG mode is not in SURFACES')
  assert(/landfall/i.test(rpg.is), 'does not say how to begin')
  assert(/no quests and no tutorial/i.test(rpg.is), 'does not head off the invented version')
  assert(rpg.path === '/games/rpg', rpg.path)
})

test('every surface carries a path that looks like a route of this app', () => {
  for (const s of S.SURFACES) {
    assert(s.path.startsWith('/'), `${s.name}: path is not absolute (${s.path})`)
    assert(!/^https?:/.test(s.path), `${s.name}: external URL, not an app route`)
    assert(s.is.length > 30, `${s.name}: description too thin to be useful`)
  }
})

test('paths point at routes that exist in the app', () => {
  // A stale path is a confident wrong answer, which is the failure this whole
  // module exists to stop. Checked against the filesystem rather than a list,
  // so deleting a route breaks this rather than breaking a reader's click.
  for (const s of S.SURFACES) {
    const route = s.path.split('?')[0].replace(/\/$/, '')
    if (route === '') continue                        // the home page
    const dir = join(FRONTEND, 'app', route.slice(1))
    assert(
      existsSync(join(dir, 'page.tsx')) || existsSync(dir),
      `${s.name}: no route at ${route} — app/${route.slice(1)} does not exist`,
    )
  }
})

test('asking about the learn pages loads the practice state', () => {
  // The conversation that prompted all this: "trying to test out the new rpg
  // mode in learn" matched no practice trigger, so the librarian answered
  // about practice without having looked.
  for (const phrase of [
    'trying to test out the new rpg mode in learn but it seems confusing',
    'how do I start rpg mode',
    'what is the tutor tab',
    'where are my flashcards',
  ]) {
    assert(M.sectionsNeeded([user(phrase)]).practice, `did not trigger practice: "${phrase}"`)
  }
})

test('and ordinary talk about books still does not', () => {
  // `learn` is bounded on both sides for this reason: unbounded it matches
  // "learned" and "learning", which is most of how people talk about reading.
  for (const phrase of [
    'what did I learn from Middlemarch',
    'I am learning a lot from this chapter',
    'unlearn the habit',
  ]) {
    assert(!M.sectionsNeeded([user(phrase)]).practice, `wrongly triggered practice: "${phrase}"`)
  }
})

// ═══════════════════════════════════════════════════════════════════════════
// acquisition — finding material, and offering to shelve it
// ═══════════════════════════════════════════════════════════════════════════

test('no tools at all is undefined, never an empty array', () => {
  // `tools: []` is accepted by one provider and rejected by the other. This
  // route has already been taken down in production once by a request field
  // only OpenRouter would take (`usage: { include: true }`, 2026-12-09), with
  // tsc, lint and the guard suite all green. The absent key is the shape both
  // have always accepted, so an anonymous caller must get `undefined`.
  eq(A.acquisitionTools({ canSearch: false, canAdd: false }), undefined)
})

test('each capability brings exactly its own tool', () => {
  const search = A.acquisitionTools({ canSearch: true, canAdd: false })
  eq(search.length, 1)
  eq(search[0].function.name, A.SEARCH_TOOL)

  const add = A.acquisitionTools({ canSearch: false, canAdd: true })
  eq(add.length, 1)
  eq(add[0].function.name, A.PROPOSE_TOOL)

  eq(A.acquisitionTools({ canSearch: true, canAdd: true }).length, 2)
})

test('the proposal tool can only name content types the library accepts', () => {
  const [tool] = A.acquisitionTools({ canSearch: false, canAdd: true })
  const named = tool.function.parameters.properties.contentType.enum
  for (const t of named) {
    assert(A.ADDABLE_TYPES.includes(t), `${t} is offered to the model but is not addable`)
  }
  // Neither is reachable from a web search: manga needs the image pipeline and
  // a chat_book is a transcript the extension imports. A model that can name
  // them will, and the insert is where that would surface.
  assert(!named.includes('manga'), 'manga must not be proposable')
  assert(!named.includes('chat_book'), 'chat_book must not be proposable')
})

test('the prompt carries the warning that the search cannot miss', () => {
  const said = A.describeAcquisition({ canSearch: true, canAdd: false })
  // Not a substring check on one sentence: what matters is that the text says
  // results are not evidence AND tells it to say so. Both halves, because the
  // first alone reads as a caveat and the second is the instruction.
  assert(/cannot fail|not evidence|nonsense/i.test(said), 'the never-misses warning is gone')
  assert(/found nothing|say plainly|discard/i.test(said), 'it is not told to report a miss')
})

test('the prompt forbids claiming an addition that has not happened', () => {
  const said = A.describeAcquisition({ canSearch: true, canAdd: true })
  assert(/never ['"]?I have added/i.test(said) || /not ['"]?I have added/i.test(said),
    'nothing stops it saying it has already added the text')
  assert(/button/i.test(said), 'it is not told that the proposal is a button')
})

test('the cap on proposals is stated, not silently enforced', () => {
  // "Pull together a reading sequence" is a first-class ask and the one that
  // reaches the cap, so the model has to know the number. Unstated, it promises
  // six texts and the reader gets four buttons — prose and buttons disagreeing,
  // which is the single thing this feature is arranged to prevent.
  const said = A.describeAcquisition({ canSearch: true, canAdd: true })
  assert(said.includes(String(A.MAX_PROPOSALS)), 'the proposal cap is not in the prompt')
  assert(/sequence/i.test(said), 'nothing tells it that a sequence wants an order')
})

test('a surface that cannot add is told to hand over a link instead', () => {
  const said = A.describeAcquisition({ canSearch: true, canAdd: false })
  assert(/\/upload/.test(said), 'the reader-sidebar case must point somewhere real')
  assert(!/propose_addition/.test(said), 'a tool it does not have must not be named')
})

test('no capabilities, no prose', () => {
  // An anonymous caller gets neither tool, so a paragraph about searching would
  // be describing a thing that cannot happen — the exact shape surfaces.ts
  // exists to stop.
  eq(A.describeAcquisition({ canSearch: false, canAdd: false }), '')
})

test('rendered results always say they are unjudged', () => {
  const rendered = A.renderResults('wimbulation', [
    { title: 'A Treatise on the Astrolabe', url: 'https://en.wikipedia.org/wiki/Astrolabe', snippet: 'An astrolabe is…' },
  ])
  assert(/UNJUDGED|unjudged/.test(rendered), 'the warning did not travel with the results')
  assert(rendered.includes('https://en.wikipedia.org/wiki/Astrolabe'), 'the url must be there to be offered')
})

test('an empty result set is reported as the rarity it is', () => {
  const rendered = A.renderResults('wimbulation', [])
  assert(/nothing at all/i.test(rendered), 'an empty search must be distinguishable from a bad one')
})

test('a proposal must be http(s), titled, and of a known type', () => {
  const good = { url: 'https://standardebooks.org/x', title: 'Middlemarch', why: 'because', contentType: 'fiction' }
  assert(A.normaliseProposal(good), 'a good proposal was rejected')

  for (const bad of [
    { ...good, url: 'ftp://example.com/x' },
    { ...good, url: 'javascript:alert(1)' },
    { ...good, url: 'gutenberg.org/x' },          // no scheme — unfetchable
    { ...good, title: '   ' },
    { ...good, contentType: 'manga' },            // not addable
    { ...good, contentType: 'novel' },            // not a content type at all
    null,
    'https://example.com',
  ]) {
    eq(A.normaliseProposal(bad), null, `accepted a bad proposal: ${JSON.stringify(bad)}`)
  }
})

test('a text already on the shelf is not offered again', () => {
  const p = { url: 'https://Example.com/Middlemarch/', title: 'Middlemarch', why: '', contentType: 'fiction' }
  // Scheme, www., a trailing slash and the fragment are the four ways the same
  // page comes back spelled differently from a search engine.
  eq(A.normaliseProposal(p, { have: ['http://www.example.com/Middlemarch#part1'] }), null,
    'the url dedupe missed a respelling')
  // And the title, because the same public-domain text is served from a dozen
  // addresses no url match would connect.
  eq(A.normaliseProposal(p, { haveTitles: ['The Middlemarch'] }), null,
    'the title dedupe missed a leading article')
  // Neither may over-match: a different book by the same author is a different
  // book, and refusing to offer it is a failure the reader cannot see.
  assert(A.normaliseProposal(p, { haveTitles: ['Daniel Deronda'], have: ['https://example.com/other'] }),
    'the dedupe refused an unrelated text')
})

test('an answer that promises a button is spotted, and ordinary prose is not', () => {
  // The live turn this exists for: with the search account out of credit, the
  // librarian wrote a good four-step sequence, said "buttons below", and had
  // never called the proposal tool at all. The route re-asks when this fires
  // and nothing was offered.
  for (const said of [
    "I've put buttons on the two I'm confident about — buttons below.",
    'Press the button below to add it.',
    "I've put a card for r/Stoicism on your screen.",
    'Press it and it goes into My Feeds.',
    'I can add them to your library if you like.',
    'Click below to add this one.',
  ]) {
    assert(A.claimsAButton(said), `missed a promised button: "${said}"`)
  }

  // And must NOT fire on prose about a link in the answer itself, or about
  // adding in general — each false positive is a wasted model call.
  for (const said of [
    'Click the Wikipedia link above for the transmission history.',
    'You could add a book like this through Upload.',
    'Middlemarch connects to three things you have already read.',
    '',
  ]) {
    assert(!A.claimsAButton(said), `wrongly flagged ordinary prose: "${said}"`)
  }
})

test('a batch is capped and deduped against itself', () => {
  const many = Array.from({ length: A.MAX_PROPOSALS + 3 }, (_, i) => ({
    url: `https://example.com/${i}`, title: `Book ${i}`, why: '', contentType: 'essay',
  }))
  const capped = A.collectProposals(many)
  eq(capped.additions.length, A.MAX_PROPOSALS)
  // Reported, not silently truncated — the route tells the model, which is the
  // only way its prose can agree with the buttons the reader can see.
  eq(capped.dropped, 3)

  const twice = A.collectProposals([
    { url: 'https://example.com/a', title: 'A', why: '', contentType: 'essay' },
    { url: 'https://www.example.com/a/', title: 'A', why: '', contentType: 'essay' },
  ])
  eq(twice.additions.length, 1, 'the same text twice in one message was offered twice')
})

// reading lists — every listed work gets a card

test('a work with no address is still offered', () => {
  const p = A.normaliseProposal({ title: 'The Obstacle Is the Way', author: 'Ryan Holiday', contentType: 'essay' })
  assert(p, 'a text without a url was refused')
  eq(p.url, '')
  eq(p.author, 'Ryan Holiday')
})

test('the list the librarian wrote without calling its tool is read back', () => {
  // The first and third shapes are verbatim from the live turn of 2026-12-27.
  const got = R.listedWorks([
    "Here's a starting order.",
    '**1. [Problem of points](https://en.wikipedia.org/wiki/Problem_of_points)** — Wikipedia article.',
    '2. [Force](https://en.wikipedia.org/wiki/Force_(physics)) — short.',
    '3. **Typhoon** — Conrad, 1902. Short.',
    '- *Middlemarch* by George Eliot, for the marriages.',
    '- **Meditations** — Marcus Aurelius, on [Gutenberg](https://www.gutenberg.org/ebooks/2680)',
    '- read slowly',
    '**6. Lord Jim** — Conrad',
    '**7. *Enchiridion* — Epictetus (trans. Carter)**',
  ].join('\n'))
  eq(got.map(w => w.title).join('|'), 'Problem of points|Force|Typhoon|Middlemarch|Meditations|Lord Jim|Enchiridion')
  eq(got[5].author, 'Conrad')
  eq(got[6].author, 'Epictetus')
  eq(got[0].url, 'https://en.wikipedia.org/wiki/Problem_of_points')
  eq(got[1].url, 'https://en.wikipedia.org/wiki/Force_(physics)')
  eq(got[2].author, 'Conrad')
  eq(got[3].author, 'George Eliot')
  eq(got[4].url, 'https://www.gutenberg.org/ebooks/2680')
})

test('a catalogue hit must be the work that was named', () => {
  const same = (a, b) => R.sameWork(a, b)
  assert(same({ title: 'Moby-Dick', author: 'Melville' }, { title: 'Moby Dick; Or, The Whale', author: 'Herman Melville' }))
  assert(same({ title: 'Twenty Thousand Leagues Under the Seas', author: 'Jules Verne' },
    { title: 'Twenty Thousand Leagues under the Sea', author: 'Jules Verne' }))
  assert(!same({ title: 'Typhoon', author: 'Joseph Conrad' }, { title: 'Typhoon', author: 'Someone Else' }))
  assert(!same({ title: 'Lord Jim', author: 'Joseph Conrad' }, { title: 'Typhoon', author: 'Joseph Conrad' }))
  const disc = { title: 'Discourses', author: 'Epictetus' }
  assert(same(disc, { title: 'The Discourses of Epictetus, with the Encheiridion and Fragments', author: 'Epictetus' }))
  assert(!same(disc, { title: 'A Selection from the Discourses of Epictetus with the Encheiridion', author: 'Epictetus' }))
  assert(!same({ title: 'Emma', author: 'Jane Austen' }, { title: 'Emma' }), 'an unnamed author is not a match')
})

test('a Gutenberg link is recognised wherever it points, and a wrong one is caught', () => {
  for (const u of ['https://www.gutenberg.org/ebooks/120', 'https://gutenberg.org/files/120/120-h/120-h.htm',
    'https://www.gutenberg.org/cache/epub/120/pg120.txt']) eq(R.gutenbergId(u), '120')
  eq(R.gutenbergId('https://example.com/ebooks/120'), null)
  assert(!R.rightBook({ title: 'Lord Jim', author: 'Conrad' }, { title: 'Treasure Island', author: 'Robert Louis Stevenson' }))
  assert(R.rightBook({ title: 'Selections from the Discourses', author: 'Epictetus' },
    { title: 'A Selection from the Discourses of Epictetus with the Encheiridion', author: 'Epictetus' }))
  // Offered as Conrad's, 2026-12-27, when no author was given.
  const yellow = { title: 'The Yellow Typhoon', author: 'Harold MacGrath' }
  assert(!R.rightBook({ title: 'Typhoon' }, yellow))
  assert(!R.rightBook({ title: 'Typhoon', author: 'Joseph Conrad' }, yellow))
})

test('a list written before a tool call survives the remark after it', () => {
  const list = '1. **A** — X\n2. **B** — Y'
  assert(R.joinProse(list, 'Want me to look again?').startsWith(list), 'the list was thrown away')
  eq(R.joinProse('Let me look.', 'Here it is.'), 'Here it is.')
  eq(R.joinProse(list, '1. **A** — X\n2. **C** — Z'), '1. **A** — X\n2. **C** — Z')
})

// flashcards and feeds

test('flashcards land on the one book that was meant', () => {
  const shelf = [{ id: 1, title: 'The Shadow Line: A Confession' }, { id: 2, title: 'Meditations' },
    { id: 3, title: 'Calculus Volume 1' }, { id: 4, title: 'Calculus Volume 2' }]
  eq(O.resolveBook('meditations', shelf)?.id, 2)
  eq(O.resolveBook('The Shadow-Line', shelf)?.id, 1)
  eq(O.resolveBook('Calculus', shelf), null, 'two books match, so it must ask')
  eq(O.resolveBook('Dracula', shelf), null)
  eq(O.resolveBook('', shelf), null)
})

test('a card with a blank side, or asked twice, is not offered', () => {
  const got = O.cleanCards([{ front: 'Q', back: 'A' }, { front: 'q', back: 'B' }, { front: 'X', back: ' ' }, null, 'no'])
  eq(got.length, 1)
  eq(O.cleanCards('nope').length, 0)
  eq(O.cleanCards(Array.from({ length: 50 }, (_, i) => ({ front: 'Q' + i, back: 'A' }))).length, O.MAX_CARDS)
})

test('nothing is said to be saved or added before the button is pressed', () => {
  assert(/never say it has been/i.test(O.describeOffers()))
  for (const t of O.offerTools()) assert(/does NOT/.test(t.function.description), t.function.name)
})

// ── starting a game or practice ─────────────────────────────────────────────

{
  const tsc = join(FRONTEND, 'node_modules', 'typescript', 'bin', 'tsc')
  const dir = join(outDir, 'play')
  execFileSync(process.execPath, [tsc, join(FRONTEND, 'lib', 'librarian', 'play.ts'),
    '--outDir', dir, '--module', 'commonjs', '--target', 'es2020',
    '--moduleResolution', 'node', '--skipLibCheck'], { cwd: FRONTEND, stdio: 'pipe' })
  const L = createRequire(import.meta.url)(join(dir, 'play.js'))
  const games = [
    { id: 'tag', name: 'Tag', tagline: 't', href: null },
    { id: 'rpg', name: 'RPG mode', tagline: 'r', href: '/games/rpg' },
  ]
  const at = (id, name, subjectId, subjectName) => ({ id, name, subjectId, subjectName })
  const topics = [
    at('long-division', 'Long division', 'arithmetic', 'Arithmetic foundations'),
    at('polynomial-division', 'Polynomial long division', 'rational', 'Rational expressions'),
    at('adding-fractions', 'Adding fractions', 'arithmetic', 'Arithmetic foundations'),
    at('partial-fractions', 'Partial fractions', 'rational', 'Rational expressions'),
  ]
  test('a game is offered by id or name, and an unknown one is not', () => {
    eq(L.gameOffer('tag', games).href, null)
    eq(L.gameOffer('RPG Mode', games).href, '/games/rpg')
    eq(L.gameOffer('chess', games), null)
  })
  test('an exact topic wins over a longer one that contains it', () => {
    eq(L.practiceOffer('long division', topics).offer.href, '/learn?tab=practice&subject=arithmetic&concept=long-division')
  })
  test('plurals and case do not matter', () => {
    eq(L.practiceOffer('Partial Fraction', topics).offer.name, 'Partial fractions')
  })
  test('a subject opens the subject and names no concept', () => {
    eq(L.practiceOffer('rational expressions', topics).offer.href, '/learn?tab=practice&subject=rational')
  })
  test('an unclear topic is handed back, not guessed', () => {
    eq(L.practiceOffer('fractions', topics).near.join(), 'Adding fractions,Partial fractions')
    eq(L.practiceOffer('French verbs', topics).near.length, 0)
    eq(L.practiceOffer('', topics).near.length, 0)
  })
  test('a topic the answer only talked about gets its button', () => {
    const names = (asked, answer) => L.namedOffers(asked, answer, games, topics).map(o => o.name).join()
    eq(names('I want to practise division', 'That is **Long division**. Shall I open it?'), 'Long division')
    eq(names('can we play something', 'Try **Tag**, or [RPG mode](/games/rpg).'), 'Tag,RPG mode')
    eq(names('what is long division', '**Long division** is a method.'), '', 'they did not ask to practise')
    eq(names('practise with me', 'Long books are **hard**.'), '')
  })
  test('nothing in these tools claims to start anything', () => {
    for (const t of L.playTools(games)) assert(/does NOT/.test(t.function.description), t.function.name)
  })
}

// ── one turn may not outspend a Worker ───────────────────────────────────────
//
// Live on 2026-12-27 a reading list and 'make 4 flashcards' both ended in an
// error: too many requests in one invocation. Neither shows up under next dev.

{
  const tsc = join(FRONTEND, 'node_modules', 'typescript', 'bin', 'tsc')
  const dir = join(outDir, 'lookups')
  execFileSync(process.execPath, [tsc, join(FRONTEND, 'lib', 'librarian', 'findCopy.ts'),
    '--outDir', dir, '--module', 'commonjs', '--target', 'es2020', '--lib', 'es2023,dom,dom.iterable',
    '--moduleResolution', 'node', '--skipLibCheck'], { cwd: FRONTEND, stdio: 'pipe' })
  const load = createRequire(import.meta.url)
  const { settleUrl } = load(join(dir, 'librarian', 'findCopy.js'))
  const { LOOKUPS_PER_TURN } = load(join(dir, 'librarian', 'budget.js'))
  const real = globalThis.fetch
  let calls = 0
  // The worst case: a catalogue full of numbers, none of them the book.
  globalThis.fetch = async url => {
    calls++
    return String(url).includes('openlibrary')
      ? Response.json({ docs: [{ id_project_gutenberg: ['1', '2', '3', '4', '5', '6', '7'] }] })
      : new Response('Title: Something Else\nAuthor: Nobody\n')
  }
  const budget = { left: LOOKUPS_PER_TURN }
  const urls = await Promise.all(Array.from({ length: 10 }, (_, i) =>
    settleUrl({ title: `Lost Book ${i}`, author: 'A Writer' }, budget)))
  const before = calls
  const late = await settleUrl({ url: 'https://www.gutenberg.org/ebooks/120', title: 'Treasure Island', author: 'Stevenson' }, budget)
  globalThis.fetch = real
  test('ten lookups that all miss stay inside one turn', () => {
    assert(before <= LOOKUPS_PER_TURN, `${before} requests`)
    assert(LOOKUPS_PER_TURN <= 22, 'a turn took 23 of its own when measured, and is stopped at 50')
    assert(urls.every(u => u === ''), 'a miss is no button address')
  })
  test('an address that could not be checked is not offered', () => {
    eq(late, ''); eq(calls, before)
  })
}

test('practice state is read once, not once per subject', () => {
  const src = readFileSync(join(FRONTEND, 'lib', 'librarian', 'context.ts'), 'utf8')
  const loop = src.slice(src.indexOf('for (const ontology of subjects)'), src.indexOf('export const GROUNDING_RULES'))
  assert(loop.length > 500, 'loop not found')
  assert(!/\bawait\b/.test(loop), 'a read inside the loop is 21 reads')
})

// ── report ───────────────────────────────────────────────────────────────────

rmSync(outDir, { recursive: true, force: true })

console.log(`\n${passed} passed, ${failures.length} failed`)
if (failures.length) {
  for (const f of failures) console.error(`  ✗ ${f}`)
  process.exit(1)
}
