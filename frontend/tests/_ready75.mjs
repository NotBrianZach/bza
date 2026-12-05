#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const FRONTEND = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const outDir = mkdtempSync(join(tmpdir(), 'ready-'))
const tsc = join(FRONTEND, 'node_modules', 'typescript', 'bin', 'tsc')
const entries = ['atlas.ts', 'ontology.ts', 'registry.ts', 'journeys.ts', 'armature.ts']
  .map(f => join('lib', 'concepts', f))
try {
  execFileSync(process.execPath, [tsc, ...entries,
    '--outDir', outDir, '--module', 'commonjs', '--target', 'es2020',
    '--moduleResolution', 'node', '--esModuleInterop', '--skipLibCheck',
    '--rootDir', join(FRONTEND, 'lib')], { cwd: FRONTEND, stdio: 'pipe' })
} catch (e) { /* TS2307 expected */ }
const req = createRequire(import.meta.url)
writeFileSync(join(outDir, 'package.json'), JSON.stringify({ type: 'commonjs' }))
const atlas = req(join(outDir, 'concepts', 'atlas.js'))
const registry = req(join(outDir, 'concepts', 'registry.js'))
const ontology = req(join(outDir, 'concepts', 'ontology.js'))
const armature = req(join(outDir, 'concepts', 'armature.js'))

const { AREAS, MATHEMATICS } = atlas
const { isTeachable, conceptById } = registry
const { ONTOLOGIES } = ontology

const nodeById = new Map()
for (const a of AREAS) for (const n of a.nodes) nodeById.set(n.id, { node: n, area: a })

const subjectOfConcept = new Map()
for (const o of ONTOLOGIES) for (const c of o.concepts) subjectOfConcept.set(c.id, o.subject.id)

const anchors = new Set()
for (const r of (armature.REGIONS ?? [])) for (const a of (r.anchors ?? [])) anchors.add(a)

const deps = new Map()
for (const e of MATHEMATICS.edges) {
  if (e.kind !== 'prerequisite') continue
  if (!deps.has(e.to)) deps.set(e.to, [])
  deps.get(e.to).push(e.from)
}

console.log(`=== totals: ${AREAS.length} areas, ${nodeById.size} map nodes, ` +
  `${MATHEMATICS.concepts.length} concepts, ${ONTOLOGIES.length} subjects`)

console.log('\n=== areas: nodes / departed / territory / headroom')
for (const a of AREAS.slice().sort((x, y) => x.nodes.length - y.nodes.length)) {
  const dep = a.departed?.length ?? 0
  const terr = a.nodes.length + dep
  console.log(`  ${String(a.nodes.length).padStart(3)}n ${String(dep).padStart(2)}d ` +
    `terr ${String(terr).padStart(3)} headroom ${String(terr - 5).padStart(3)}  ` +
    `${a.id}  links=${(a.links ?? []).length}`)
}

const ready = []
for (const [id, { node, area }] of nodeById) {
  const needs = node.needs ?? []
  if (!needs.every(n => isTeachable(MATHEMATICS, n))) continue
  const dep = area.departed?.length ?? 0
  ready.push({ id, node, area, needs, headroom: area.nodes.length + dep - 5 })
}

console.log(`\n=== READY: ${ready.length}`)
for (const r of ready.sort((a, b) => a.id.localeCompare(b.id))) {
  // best host = subject holding most of the needs
  const counts = new Map()
  for (const n of r.needs) {
    const s = subjectOfConcept.get(n)
    if (s) counts.set(s, (counts.get(s) ?? 0) + 1)
  }
  let best = null, bestN = 0
  for (const [s, c] of counts) if (c > bestN) { best = s; bestN = c }
  const strand = r.needs.length - bestN
  const d = deps.get(r.id) ?? []
  const flags = []
  if (r.headroom <= 0) flags.push('FLOOR-BLOCKED')
  if (anchors.has(r.id)) flags.push('ANCHOR')
  console.log(`\n  ${r.id}   [${r.area.id}, headroom ${r.headroom}] ${flags.join(' ') || 'GUARD-CLEAR'}`)
  console.log(`    needs: ${r.needs.map(n => `${n}(${subjectOfConcept.get(n) ?? '?MAP'})`).join(', ') || '(none)'}`)
  console.log(`    best host: ${best ?? '(none)'} holds ${bestN}, strands ${strand}`)
  console.log(`    dependents: ${d.length}${d.length ? ' = ' + d.join(', ') : ''}`)
  if (r.node.confusedWith?.length) console.log(`    confusedWith: ${r.node.confusedWith.join(', ')}`)
  if (r.node.exercises?.length) console.log(`    exercises: ${r.node.exercises.join(', ')}`)
  if (r.node.encompasses?.length) console.log(`    encompasses: ${r.node.encompasses.join(', ')}`)
}

console.log('\n=== anchors (armature REGIONS)')
for (const r of (armature.REGIONS ?? [])) {
  console.log(`  ${r.id ?? r.name}  area=${r.area}  anchors=${(r.anchors ?? []).join(', ')}` +
    `  authored=${(r.authored ?? []).join(', ') || '(none)'}`)
}
