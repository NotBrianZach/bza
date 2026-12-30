/**
 * The pure half of /api/fetch-url, compiled on its own.
 *
 * Shared by tests/fetch-url-extract.mjs (does the markdown come out right?)
 * and tests/reader-render.mjs (does that markdown RENDER right?). Those two
 * ask different questions about the same functions, and before this was a
 * module they would each have carried their own copy of the slice — which is
 * two places for the marker to go stale and one of them to start testing
 * something else.
 *
 * The route imports `@supabase/ssr` and three `@/lib` modules at module scope.
 * None of them is reachable from these functions, so slicing is cheaper than
 * mapping them.
 *
 * The slice is taken BY MARKER and the markers are load-bearing: if they move
 * or are renamed, this exits loudly rather than testing a stale copy.
 */

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const FRONTEND = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')

const START_MARKER = 'function extractMeta'
/*
 * Ends at the first function that touches the network. `parseJinaReader` and
 * its helpers sit just above it on purpose, so the only part of the Jina path
 * that can be checked without spending a paid r.jina.ai read lands on this
 * side of the line.
 */
const END_MARKER = 'async function fetchViaJina'

const EXPORTS = [
  'decodeEntities', 'htmlToMarkdown', 'extractArticleBody',
  'classifyContainer', 'closeTagIndex', 'parseJinaReader',
]

export function buildExtractors() {
  const path = join(FRONTEND, 'app', 'api', 'fetch-url', 'route.ts')
  const src = readFileSync(path, 'utf8')
  const start = src.indexOf(START_MARKER)
  const end = src.indexOf(END_MARKER)
  if (start < 0 || end < 0 || end <= start) {
    console.error(
      `FATAL: could not find the pure section in ${path}.\n` +
      `Expected \`${START_MARKER}\` followed by \`${END_MARKER}\`.\n` +
      'If those were renamed, update this harness — do not delete the checks.\n' +
      'They cover the defects that produced book 697: a navigation menu imported\n' +
      'as a whole book, and prose rendered as a code listing.',
    )
    process.exit(1)
  }

  const outDir = mkdtempSync(join(tmpdir(), 'extract-slice-'))
  const file = join(outDir, 'extract.ts')
  // The converter and Jina's header are modules of their own; put back in front of
  // the slice, whose imports of them fall outside the markers.
  const converter = ['htmlToMarkdown.ts', 'jinaReader.ts']
    .map(f => readFileSync(join(FRONTEND, 'lib', f), 'utf8').replace(/^export (?=function|interface)/gm, '')).join('\n')
  writeFileSync(file, converter + src.slice(start, end) + `\nexport { ${EXPORTS.join(', ')} }\n`)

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
