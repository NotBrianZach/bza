#!/usr/bin/env node
/**
 * Checks for the hosted-games registry.
 *
 * Same transpile harness as tests/concepts-logic.mjs and for the same reason:
 * the modules are TypeScript, so they go through the project's own `typescript`
 * into a temp dir as CommonJS. lib/games/registry.ts imports only `import type`
 * from lib/concepts, which is erased, so it needs no path mapping.
 *
 * WHY THIS EXISTS AT ALL: every concept id in the registry is a hand-authored
 * claim that a game exercises that concept, and a wrong one is SILENT. The
 * resolver drops an id it cannot find, so a typo renders one fewer row and
 * nothing anywhere says so. These assertions are the only thing standing
 * between "this game teaches modular arithmetic" and a string nobody checked.
 *
 * A failure here is a wrong claim about a game, not a broken test. Fix the id
 * or drop it; do not loosen the assertion.
 *
 * Run: node tests/games-logic.mjs        (from frontend/)
 */

import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const FRONTEND = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const outDir = mkdtempSync(join(tmpdir(), 'games-logic-'))

function build() {
  const tsc = join(FRONTEND, 'node_modules', 'typescript', 'bin', 'tsc')
  const entries = [
    join('lib', 'games', 'registry.ts'),
    join('lib', 'concepts', 'ontology.ts'),
    join('lib', 'concepts', 'registry.ts'),
    join('lib', 'concepts', 'tasks.ts'),
    join('lib', 'concepts', 'offerings.ts'),
  ]
  try {
    execFileSync(process.execPath, [
      tsc, ...entries,
      '--outDir', outDir,
      '--module', 'commonjs',
      '--target', 'es2020',
      '--moduleResolution', 'node',
      '--esModuleInterop',
      '--skipLibCheck',
      '--rootDir', join(FRONTEND, 'lib'),
    ], { cwd: FRONTEND, stdio: 'pipe' })
  } catch (e) {
    // tsc exits non-zero on the unresolved `@/lib/...` type-only imports but
    // still emits; only a missing emit is fatal.
    const out = `${e.stdout ?? ''}${e.stderr ?? ''}`
    if (out.trim() && !/Cannot find module '@\//.test(out)) console.error(out.trim())
  }
  const require = createRequire(import.meta.url)
  return {
    games: require(join(outDir, 'games', 'registry.js')),
    ontology: require(join(outDir, 'concepts', 'ontology.js')),
    conceptsRegistry: require(join(outDir, 'concepts', 'registry.js')),
    tasks: require(join(outDir, 'concepts', 'tasks.js')),
    offerings: require(join(outDir, 'concepts', 'offerings.js')),
  }
}

const M = build()
const { HOSTED_GAMES, gameBySlug, gamesForConcept, resolveGameConcepts, gameHref, playHref } = M.games
const { ONTOLOGIES } = M.ontology
const { isPractisable } = M.tasks
const { conceptHref } = M.offerings

let pass = 0
let fail = 0
function test(name, fn) {
  try {
    fn()
    pass++
    console.log(`  ok  ${name}`)
  } catch (e) {
    fail++
    console.log(`  FAIL ${name}\n       ${e.message}`)
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

/** Every concept in the atlas, flattened with the ontology it came from. */
const ALL = ONTOLOGIES.flatMap(o => o.concepts.map(c => ({ c, o })))
const findConcept = id => ALL.find(x => x.c.id === id) ?? null

console.log('hosted-games registry')

test('there are games, and each has the fields the UI prints', () => {
  assert(HOSTED_GAMES.length > 0, 'registry is empty')
  for (const g of HOSTED_GAMES) {
    assert(typeof g.slug === 'string' && /^[a-z0-9-]+$/.test(g.slug), `bad slug: ${g.slug}`)
    assert(g.name?.length > 0, `${g.slug}: no name`)
    assert(g.tagline?.length > 0, `${g.slug}: no tagline`)
    assert(g.exercises?.length > 0, `${g.slug}: no exercises sentence`)
    assert(Array.isArray(g.conceptIds) && g.conceptIds.length > 0, `${g.slug}: no concepts`)
  }
})

test('slugs are unique', () => {
  const seen = new Set()
  for (const g of HOSTED_GAMES) {
    assert(!seen.has(g.slug), `duplicate slug ${g.slug}`)
    seen.add(g.slug)
  }
})

// ── The assertion this file is mostly for ────────────────────────────────
test('every authored concept id exists in the atlas', () => {
  const missing = []
  for (const g of HOSTED_GAMES) {
    for (const id of g.conceptIds) {
      if (!findConcept(id)) missing.push(`${g.slug} → ${id}`)
    }
  }
  assert(missing.length === 0, `unknown concept id(s): ${missing.join(', ')}`)
})

test('every authored concept is `checked` fidelity, never guided', () => {
  const guided = []
  for (const g of HOSTED_GAMES) {
    for (const id of g.conceptIds) {
      const found = findConcept(id)
      if (found && found.c.fidelity !== 'checked') guided.push(`${g.slug} → ${id} (${found.c.fidelity})`)
    }
  }
  assert(guided.length === 0, `non-checked concept(s): ${guided.join(', ')}`)
})

test('a game lists no concept twice', () => {
  for (const g of HOSTED_GAMES) {
    const seen = new Set()
    for (const id of g.conceptIds) {
      assert(!seen.has(id), `${g.slug} lists ${id} twice`)
      seen.add(id)
    }
  }
})

test('resolveGameConcepts returns one row per authored id', () => {
  for (const g of HOSTED_GAMES) {
    const rows = resolveGameConcepts(g, ONTOLOGIES, isPractisable)
    assert(
      rows.length === g.conceptIds.length,
      `${g.slug}: resolved ${rows.length} of ${g.conceptIds.length} — an id was silently dropped`
    )
    for (const r of rows) {
      assert(r.name?.length > 0, `${g.slug}: ${r.id} resolved without a name`)
      assert(typeof r.practisable === 'boolean', `${g.slug}: ${r.id} practisable is not a boolean`)
    }
  }
})

test('resolveGameConcepts drops an unknown id rather than throwing', () => {
  const rows = resolveGameConcepts(
    { slug: 'x', name: 'x', tagline: 'x', exercises: 'x', conceptIds: ['no-such-concept-xyz'] },
    ONTOLOGIES,
    isPractisable
  )
  assert(rows.length === 0, 'expected an unknown id to resolve to nothing')
})

test('the practice link only promises practice where a problem can be served', () => {
  for (const g of HOSTED_GAMES) {
    for (const r of resolveGameConcepts(g, ONTOLOGIES, isPractisable)) {
      const href = conceptHref(r)
      const tab = r.practisable ? 'practice' : 'concepts'
      assert(
        href.includes(`tab=${tab}`),
        `${g.slug}: ${r.id} practisable=${r.practisable} but href is ${href}`
      )
    }
  }
})

// ── The environment trap, pinned ─────────────────────────────────────────
test('playHref ends in index.html for every game', () => {
  for (const g of HOSTED_GAMES) {
    const h = playHref(g.slug)
    assert(
      h.endsWith('/play/index.html'),
      `${g.slug}: playHref is ${h} — a bare /play 404s under next dev even though Workers Assets resolves it`
    )
    assert(h.startsWith(`/games/${g.slug}/`), `${g.slug}: playHref outside its own directory: ${h}`)
  }
})

test('every Play link opens the page that brings the saves in first', () => {
  for (const g of HOSTED_GAMES) assert(M.games.openHref(g.slug) === `/games/${g.slug}/open`, `${g.slug}: ${M.games.openHref(g.slug)}`)
  assert(existsSync(join(FRONTEND, 'app/games/[slug]/open/page.tsx')), 'openHref has no page')
  for (const f of ['app/games/page.tsx', 'app/games/sequencebreaker/page.tsx', 'app/games/the-manifold/page.tsx', 'components/games/HostedGamesRow.tsx', 'components/concepts/ConceptGraph.tsx']) {
    const s = readFileSync(join(FRONTEND, f), 'utf8')
    assert(/openHref\(/.test(s) && !/playHref/.test(s), `${f} links past the saves`)
  }
})

test('gameHref points at the landing route, not the bundle', () => {
  for (const g of HOSTED_GAMES) {
    assert(gameHref(g.slug) === `/games/${g.slug}`, `${g.slug}: unexpected gameHref ${gameHref(g.slug)}`)
    assert(!gameHref(g.slug).includes('.html'), `${g.slug}: landing href points into the bundle`)
  }
})

test('gameBySlug round-trips, and misses return null', () => {
  for (const g of HOSTED_GAMES) {
    assert(gameBySlug(g.slug)?.slug === g.slug, `${g.slug}: did not round-trip`)
  }
  assert(gameBySlug('definitely-not-a-game') === null, 'a miss should be null')
})

test('gamesForConcept is the exact inverse of conceptIds', () => {
  for (const g of HOSTED_GAMES) {
    for (const id of g.conceptIds) {
      assert(
        gamesForConcept(id).some(x => x.slug === g.slug),
        `${id} should list ${g.slug}`
      )
    }
  }
  assert(gamesForConcept('no-such-concept-xyz').length === 0, 'unknown concept should match no games')
})

test('RPG mode is listed beside the hosted games and has a route', () => {
  const { RPG_MODE } = M.games
  // It has no static bundle, so an entry in HOSTED_GAMES would render a dead
  // Play link.
  assert(!HOSTED_GAMES.some(g => gameHref(g.slug) === RPG_MODE.href), 'RPG mode is in HOSTED_GAMES')
  for (const href of [RPG_MODE.href, RPG_MODE.aboutHref]) {
    assert(existsSync(join(FRONTEND, 'app', href.slice(1), 'page.tsx')), `no page at ${href}`)
  }
})

test('gamesForConcept does not walk prerequisites', () => {
  // The registry's claim is "the game makes you do this". A transitive step
  // would spray one authored edge across half of arithmetic.
  const g = gameBySlug('sequencebreaker')
  if (g) {
    const direct = new Set(g.conceptIds)
    for (const { c } of ALL) {
      if (direct.has(c.id)) continue
      assert(
        !gamesForConcept(c.id).some(x => x.slug === 'sequencebreaker'),
        `sequencebreaker leaked onto ${c.id}, which it does not declare`
      )
    }
  }
})

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail === 0 ? 0 : 1)
