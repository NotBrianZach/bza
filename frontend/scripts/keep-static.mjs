#!/usr/bin/env node
/**
 * Carry the files of earlier releases into this build.
 *
 * Every release has scripts with new names, and Cloudflare serves only the
 * files of the release it is running. A tab opened before a release then asks
 * for scripts that are gone. So each build's files are kept on this computer,
 * and the last few builds' go up with every new one. The names hold a hash of
 * what is inside, so nothing here can replace a file of the new build.
 *
 * It also tells browsers to keep these files, for the same reason. That is
 * written here because TempleDB does not track a file called _headers.
 *
 * Run by build:cf, after the build. It never fails one: without the earlier
 * files a release is what it always was.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const KEEP = 8
const DAYS = 30
const STATIC = '.open-next/assets/_next/static'
const KEPT = process.env.BZA_STATIC_ARCHIVE || join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'bza-static')
const DONE = '.whole'
const RULES = '.open-next/assets/_headers'

const files = (dir, under = '') => readdirSync(join(dir, under), { withFileTypes: true })
  .flatMap(e => (e.isDirectory() ? files(dir, join(under, e.name)) : e.name === DONE ? [] : [join(under, e.name)]))

try {
  if (!existsSync(RULES)) writeFileSync(RULES, '/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable\n')
  const id = readFileSync('.next/BUILD_ID', 'utf8').trim()
  if (!/^[\w-]+$/.test(id)) throw new Error(`odd build id: ${id}`)
  mkdirSync(KEPT, { recursive: true })
  // This build's own first, before any others are mixed in.
  const mine = join(KEPT, id)
  if (!existsSync(join(mine, DONE))) {
    const half = `${mine}.part`
    rmSync(half, { recursive: true, force: true })
    cpSync(STATIC, half, { recursive: true })
    writeFileSync(join(half, DONE), new Date().toISOString())
    rmSync(mine, { recursive: true, force: true })
    renameSync(half, mine)
  }
  const builds = readdirSync(KEPT).filter(n => existsSync(join(KEPT, n, DONE)))
    .map(n => ({ n, at: Date.parse(readFileSync(join(KEPT, n, DONE), 'utf8')) })).sort((a, b) => b.at - a.at)
  const others = builds.filter(b => b.n !== id)
  let added = 0, used = 0
  for (const [i, b] of others.entries()) {
    if (i >= KEEP || Date.now() - b.at > DAYS * 86_400_000) { rmSync(join(KEPT, b.n), { recursive: true, force: true }); continue }
    used++
    for (const f of files(join(KEPT, b.n))) {
      if (existsSync(join(STATIC, f))) continue
      cpSync(join(KEPT, b.n, f), join(STATIC, f)); added++
    }
  }
  console.log(`keep-static: ${added} file(s) from ${used} earlier build(s) go up with this one`)
} catch (e) {
  console.error(`keep-static: WARNING, earlier files were not carried over, so open tabs may break: ${e.message}`)
}
