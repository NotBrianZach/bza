#!/usr/bin/env node
/**
 * Staging, and the step from staging to production.
 *
 *   bash scripts/deploy.sh staging     build the published commit, put it on the staging address
 *   bash scripts/deploy.sh promote     give production exactly what staging is running
 *   bash scripts/deploy.sh rollback    give production what it had before the last promote
 *   bash scripts/deploy.sh status      what each address is running
 *
 * Staging is an unreleased VERSION of the same Worker, on an address of its own,
 * and not a second Worker. So promoting builds nothing: the bytes that were tried
 * are the bytes that ship, and it takes seconds.
 *
 * Staging has the REAL database, accounts and payments. Two things follow. A
 * migration must keep the old code working, since production runs it until the
 * promote. And whatever you do to your books on staging is done to your books.
 *
 * It does not go through `templedb deploy project`: that ignores --target when it
 * picks the command, so `--target staging` there releases to production.
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const DEPLOYS = join(homedir(), '.local/share/templedb/fhs-deployments/bza')
const STAGE = join(DEPLOYS, 'staging/frontend')
const WORKER = 'aireadalong'
const LIVE = 'https://aireadalong.com'
const STAGING = 'https://staging-aireadalong.poinkcompany.workers.dev'

const [command, ...flags] = process.argv.slice(2)
const has = f => flags.includes(f)
const die = m => { console.error(`ERROR: ${m}`); process.exit(1) }
const say = m => console.log(`→ ${m}`)
const read = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 256e6, stdio: ['ignore', 'pipe', 'inherit'], ...opts })
const run = (cmd, args, opts = {}) => {
  if (spawnSync(cmd, args, { stdio: 'inherit', ...opts }).status !== 0) die(`${cmd} ${args.slice(0, 4).join(' ')} failed`)
}

/** Every commit, newest first. --all-sessions, or commits by other sessions are missing. */
const commits = () =>
  [...read('templedb', ['vcs', 'log', 'bza', '--all-sessions', '-n', '200']).matchAll(/^commit (\S+)/gm)].map(m => m[1])

const exported = (kind, slug) => {
  try {
    return JSON.parse(read('templedb', [...kind, 'export', slug, '--format', 'json'], { stdio: ['ignore', 'pipe', 'ignore'] }))
  } catch { return {} }
}

/** The environment the production build gets, plus which names came out of TempleDB. */
function environment(sha) {
  const config = JSON.parse(read('templedb', ['deploy', 'project-config', 'bza']))
  const stored = {}
  for (const slug of ['bza', ...config.env_projects]) {
    for (const kind of [['var'], ['env', 'secret']]) {
      for (const [k, v] of Object.entries(exported(kind, slug))) {
        if (!/[:.]/.test(k) && typeof v === 'string') stored[k] = v
      }
    }
  }
  if (!stored.CLOUDFLARE_API_TOKEN) die('no CLOUDFLARE_API_TOKEN from TempleDB. Is SOPS_AGE_KEY_FILE set?')
  if (!stored.NEXT_PUBLIC_SUPABASE_URL) die('no NEXT_PUBLIC_SUPABASE_URL from TempleDB: the build would have no database')
  return { config, stored, env: { ...process.env, ...stored, ...config.static_env, BUILD_SHA: sha } }
}

/** The secrets the server code names, by the rule production's deploy uses. */
function workerSecrets({ config, stored }) {
  const names = new Set([...config.worker_secrets, ...config.worker_secrets_extra])
  const skip = new Set(['node_modules', '.next', '.open-next', '.wrangler', 'public', 'tests'])
  const walk = d => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (skip.has(e.name)) continue
      const p = join(d, e.name)
      if (e.isDirectory()) walk(p)
      else if (/\.(ts|tsx|js|mjs)$/.test(e.name)) {
        for (const m of readFileSync(p, 'utf8').matchAll(/\benv(?:\.([A-Z][A-Z0-9_]+)|\[['"]([A-Z][A-Z0-9_]+)['"]\])/g)) names.add(m[1] ?? m[2])
      }
    }
  }
  walk(STAGE)
  const inlined = n => n.startsWith('NEXT_PUBLIC_') || n in config.static_env || n === 'BUILD_SHA'
  return Object.fromEntries([...names].filter(n => stored[n] && !inlined(n)).map(n => [n, stored[n]]))
}

const wrangler = (args, env) => read('npx', ['wrangler', ...args], { env, cwd: STAGE })
const asJson = s => JSON.parse(s.slice(s.search(/^[[{]/m)))
const deployed = env => asJson(wrangler(['deployments', 'status', '--name', WORKER, '--json'], env))

async function running(origin) {
  try {
    const res = await fetch(`${origin}/api/version`, { signal: AbortSignal.timeout(15_000), cache: 'no-store' })
    return res.ok ? (await res.json()).sha ?? null : null
  } catch { return null }
}

/** An address takes a moment to change over, and must hold the answer, not flash it. */
async function settled(origin, sha) {
  for (let i = 0, good = 0; i < 40; i++) {
    good = (await running(origin)) === sha ? good + 1 : 0
    if (good === 3) return true
    await new Promise(r => setTimeout(r, 2000))
  }
  return false
}

async function pagesAnswer(origin) {
  const bad = []
  await Promise.all(['/', '/learn', '/knowledge', '/play', '/upload', '/auth/login'].map(async path => {
    const status = await fetch(origin + path, { signal: AbortSignal.timeout(30_000) }).then(r => r.status, () => 0)
    if (status !== 200) bad.push(`${path} (${status || 'no answer'})`)
  }))
  return bad
}

async function staging() {
  const sha = commits()[0]
  if (!sha) die('could not read the newest commit')

  // The verdict is the last line. See the note in deploy_bza_web.sh.
  const verdict = read('templedb', ['project', 'checkout-diff', 'bza', ROOT]).trim().split('\n').at(-1).trim()
  if (verdict !== 'No differences between checkout and the database.') {
    die(`${ROOT} is not the published tree: ${verdict}\n       Publish first: templedb publish run bza`)
  }

  say('Checks: billing, game bundle')
  run('node', [join(ROOT, 'frontend/tests/billing-no-estimates.mjs')])
  run('node', ['tests/game-bundle.mjs'], { cwd: join(ROOT, 'frontend') })

  say(`Copying ${sha} to ${STAGE}`)
  mkdirSync(STAGE, { recursive: true })
  run('rsync', ['-a', '--delete', ...['node_modules', '.next', '.open-next', '.wrangler'].flatMap(x => ['--exclude', x]),
    `${ROOT}/frontend/`, `${STAGE}/`])
  // The packages production is built with. A copy, so this build cannot disturb that one.
  run('rsync', ['-a', '--delete', `${DEPLOYS}/working/frontend/node_modules/`, `${STAGE}/node_modules/`])

  const built = environment(sha)
  say('Building')
  run('npm', ['run', 'build:cf'], { cwd: STAGE, env: built.env })

  const secrets = workerSecrets(built)
  const dir = mkdtempSync(join(tmpdir(), 'bza-staging-'))
  const file = join(dir, 'secrets.json')
  const upload = ['wrangler', 'versions', 'upload', '--name', WORKER, '--preview-alias', 'staging',
    '--tag', sha, '--message', `staging ${sha}`, '--secrets-file', file]
  let ok
  try {
    writeFileSync(file, JSON.stringify(secrets), { mode: 0o600 })
    say(`Uploading as an unreleased version, with ${Object.keys(secrets).length} secrets`)
    if (has('--dry-run')) upload.push('--dry-run')
    ok = spawnSync('npx', upload, { stdio: 'inherit', cwd: STAGE, env: built.env }).status === 0
  } finally { rmSync(dir, { recursive: true, force: true }) }
  if (!ok) die('the upload failed. Production has not changed.')
  if (has('--dry-run')) return say('Dry run: nothing was uploaded')

  if (!await settled(STAGING, sha)) die(`${STAGING} is not running ${sha}. Production has not changed.`)
  const bad = await pagesAnswer(STAGING)
  if (bad.length) die(`staging is up, but these pages fail: ${bad.join(', ')}. Production has not changed.`)
  console.log(`\nStaging is running ${sha}\n  ${STAGING}\n  Try it, then:  bash scripts/deploy.sh promote`)
}

/** Send all of production's traffic to one version, and note the one it had. */
async function release(env, id, sha, why) {
  const before = deployed(env).versions
  if (before.length !== 1) die('production is split between versions. Finish that by hand first.')
  if (before[0].version_id === id) return say(`Production already has ${sha}`)
  run('npx', ['wrangler', 'versions', 'deploy', `${id}@100`, '--name', WORKER, '--yes',
    '--message', `${why} ${sha} was:${before[0].version_id}`], { cwd: STAGE, env })
  if (sha !== 'unknown' && !await settled(LIVE, sha)) die(`${LIVE} is not answering with ${sha}. Undo with: bash scripts/deploy.sh rollback`)
  const bad = await pagesAnswer(LIVE)
  if (bad.length) die(`production has ${sha}, but these pages fail: ${bad.join(', ')}. Undo with: bash scripts/deploy.sh rollback`)
  console.log(`\nProduction is running ${sha}\n  Undo:  bash scripts/deploy.sh rollback`)
}

async function promote() {
  const [staged, live] = await Promise.all([running(STAGING), running(LIVE)])
  if (!staged) die('staging is not answering. Run: bash scripts/deploy.sh staging')
  if (staged === live) return say(`Production already has ${staged}`)
  const log = commits()
  const [s, l] = [log.indexOf(staged), log.indexOf(live)]
  if (!has('--force') && (s < 0 || l < 0 || s > l)) {
    die(`staging (${staged}) is not newer than production (${live}), so promoting would take work away.\n`
      + '       Stage the newest commit, or pass --force if that is what you want.')
  }
  if (s > 0) say(`Note: ${s} commit(s) newer than staging will not ship`)
  const { env } = environment(staged)
  const mine = asJson(wrangler(['versions', 'list', '--name', WORKER, '--json'], env))
    .filter(v => v.annotations?.['workers/tag'] === staged)
    .sort((a, b) => a.metadata.created_on < b.metadata.created_on ? 1 : -1)
  if (!mine.length) die(`no uploaded version is tagged ${staged}. Stage it again.`)
  await release(env, mine[0].id, staged, 'promote')
}

async function rollback() {
  const { env } = environment('unknown')
  const was = /was:([0-9a-f-]{36})/.exec(deployed(env).annotations?.['workers/message'] ?? '')?.[1]
  if (!was) die('the last release was not a promote, so there is no version noted to go back to.\n'
    + `       See: npx wrangler versions list --name ${WORKER}`)
  await release(env, was, 'unknown', 'rollback')
  say(`Now live: ${await running(LIVE)}`)
}

async function status() {
  const log = commits()
  for (const [name, origin] of [['production', LIVE], ['staging', STAGING]]) {
    const sha = await running(origin)
    const n = log.indexOf(sha)
    console.log(`${name.padEnd(11)} ${sha ?? 'not answering'}${n < 0 ? '' : n === 0 ? '  newest commit' : `  ${n} behind`}  ${origin}`)
  }
}

const commandFor = { staging, promote, rollback, status }[command]
if (!commandFor) die('usage: staging.mjs staging [--dry-run] | promote [--force] | rollback | status')
if ((command === 'promote' || command === 'rollback') && !existsSync(join(STAGE, 'node_modules'))) {
  die('nothing has been staged from this machine yet. Run: bash scripts/deploy.sh staging')
}
await commandFor()
