/**
 * Shared by the browser tests that sign in: the project's test account, on
 * staging unless BZA_URL says otherwise. Reads its settings from TempleDB.
 */
import puppeteer from 'puppeteer-core'
import { execFileSync } from 'node:child_process'

export const BASE = process.env.BZA_URL || 'https://staging-aireadalong.poinkcompany.workers.dev'
const templedb = process.env.TEMPLEDB || `${process.env.HOME}/.nix-profile/bin/templedb`
export const setting = k => process.env[k] || execFileSync(templedb, ['env', 'secret', 'get', 'bza', k], {
  env: { ...process.env, SOPS_AGE_KEY_FILE: `${process.env.HOME}/.age/key.txt` }, stdio: ['ignore', 'pipe', 'ignore'],
}).toString().trim().split('\n').pop()

export const sleep = ms => new Promise(r => setTimeout(r, ms))
export async function until(f, ms = 15000) {
  const start = Date.now()
  let v
  do { v = await f().catch(() => null); if (v) return v; await sleep(500) } while (Date.now() - start < ms)
  return v
}

/** A browser of its own, signed in. */
export async function device(viewport = { width: 1280, height: 900 }) {
  const env = { ...process.env, LD_LIBRARY_PATH: '' }
  const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || `${process.env.HOME}/.nix-profile/bin/chromium`, headless: 'new', env, args: ['--no-sandbox', '--disable-dev-shm-usage'] })
  const p = await b.newPage()
  await p.setViewport(viewport)
  p.on('pageerror', e => console.log('  PAGE ERROR', e.message.slice(0, 300)))
  await p.goto(`${BASE}/auth/login`, { waitUntil: 'networkidle2', timeout: 60000 })
  await p.waitForSelector('input[type=email]')
  await p.type('input[type=email]', setting('BZA_TEST_EMAIL'))
  await p.type('input[type=password]', setting('BZA_TEST_PASSWORD'))
  await Promise.all([p.waitForNavigation({ timeout: 30000 }).catch(() => {}), p.click('button[type=submit]')])
  await sleep(2500)
  return { b, p }
}

/** A read through the API as the test account, so its access rules apply. */
let token
export async function read(path) {
  const url = setting('SUPABASE_URL'), apikey = setting('NEXT_PUBLIC_SUPABASE_ANON_KEY')
  token ??= (await (await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: 'POST', headers: { apikey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: setting('BZA_TEST_EMAIL'), password: setting('BZA_TEST_PASSWORD') }),
  })).json()).access_token
  const r = await fetch(`${url}/rest/v1/${path}`, { headers: { apikey, Authorization: `Bearer ${token}`, 'Accept-Profile': 'bza_public' } })
  if (!r.ok) throw new Error(`${path}: ${r.status} ${await r.text()}`)
  return r.json()
}

let bad = 0
export const ok = (name, pass, saw = '') => { if (!pass) bad++; console.log(`${pass ? '  ok   ' : '  FAIL '}${name}${pass ? '' : ' ' + JSON.stringify(saw)}`) }
export const done = () => { console.log(bad ? `${bad} failed` : 'all passed'); process.exitCode = bad ? 1 : 0 }
