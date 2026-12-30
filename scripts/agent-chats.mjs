#!/usr/bin/env node
/**
 * Your TempleDB agent conversations as chat books, to add to your library.
 *
 *   node scripts/agent-chats.mjs                       what there is
 *   node scripts/agent-chats.mjs --out DIR [filters]   write one file per project and month
 *     --project SLUG   only this one (may be repeated; "none" for no project)
 *     --since 2026-11  only from this month on
 *
 * Reads the local database and writes files; sends nothing. Add them to the
 * library under Add text, Chat, "Bring in saved conversations". Run again later
 * and add them again: a book you have not written in since is brought up to date.
 *
 * Left out: scheduled tasks, sessions you spoke in only once, and what the agent
 * ran or read (the database's messages hold only what each side said). Things
 * that look like keys, passwords and email addresses are blanked. That is a net
 * and not a promise, so read a file before you add it if it matters.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SECRETS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[^]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g,
  /\bAGE-SECRET-KEY-[A-Z0-9-]+/gi,
  /\beyJ[\w-]{8,}\.[\w-]{8,}(?:\.[\w-]*)?/g,
  /\b(?:sk|rk|pk|whsec|sbp|sb_secret|bzk|xox[abpr]|gh[pousr]|github_pat|glpat)[-_][\w-]{12,}/g,
  /\bAKIA[A-Z0-9]{16}\b/g,
  /\bAIza[\w-]{30,}/g,
  /(?<=:\/\/[^/\s:@]*:)[^@\s/]{3,}(?=@)/g,
  /(?<=\bBearer\s+)[\w.~+/-]{16,}=*/gi,
  /(?<=\b[\w-]*(?:password|passwd|secret|token|api[_-]?key|credential)[\w-]*["'`]?\s*[=:]\s*["'`]?)(?=[^\s"'`]*[\d_+/-])[^\s"'`,;)$<{[]{10,}/gi,
  // Said in passing: "here is the api token for the mail one 9f2c…", "the password is hunter-22".
  /(?<=\b(?:token|secret|password|passwd|credential|key)s?\b[^\n]{0,80}[\s:"'`(])(?=[\w+=-]*\d)(?=[\w+=-]*[a-z])[\w+=-]{24,}/gi,
  /(?<=\b(?:password|passwd|passphrase)\s+(?:is|was|to)\s+["'`]?)(?=\S*[\d!@#$%^&*])[^\s"'`]{6,}/gi,
]
/** Whatever it is called: long, mixed, and with no word in it. A path or an identifier has words. */
const looksRandom = s => /[a-z]/.test(s) && /[A-Z]/.test(s) && /\d/.test(s) && !/[a-z]{5}/.test(s) && (s.match(/\//g) ?? []).length < 3
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/gi

export function redact(text) {
  let hidden = 0
  const blank = word => () => { hidden++; return word }
  let out = text
  for (const s of SECRETS) out = out.replace(s, blank('[hidden]'))
  out = out.replace(/[A-Za-z0-9_+/=-]{24,}/g, s => (looksRandom(s) ? blank('[hidden]')() : s))
  return { text: out.replace(EMAIL, blank('[email]')), hidden }
}

/** One message, so that nothing in it reads as a chapter or as somebody else's turn. */
export function plain(text) {
  let fenced = false
  return text.trim().split('\n').map(line => {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; return line }
    if (fenced) return line.replace(/^#/, ' #')
    return line.replace(/^#{1,6}\s+(.+?)\s*#*$/, (_, h) => `**${h.replace(/\*\*/g, '')}**`).replace(/^\*\*(You|Assistant):\*\*/, '**$1**:')
  }).join('\n')
}

const month = m => new Date(`${m}-15T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
export const END = '*End of import.*'

/** sessions: [{id, title, project, started, messages: [{role, text}]}] → [{file, title, markdown, chats, hidden}] */
export function books(sessions) {
  const by = new Map()
  for (const s of [...sessions].sort((a, b) => a.started.localeCompare(b.started) || a.id - b.id)) {
    const key = `${s.project ?? 'none'} ${s.started.slice(0, 7)}`
    by.set(key, [...(by.get(key) ?? []), s])
  }
  return [...by].map(([key, list]) => {
    const [project, when] = key.split(' ')
    const title = `Agent chats: ${project === 'none' ? 'no project' : project}, ${month(when)}`
    let hidden = 0
    const clean = t => { const r = redact(t); hidden += r.hidden; return r.text }
    const chats = list.map(s => {
      const name = clean(s.title || s.messages[0].text).replace(/[#*`_\s]+/g, ' ').trim()
      const turns = s.messages.map(m => (m.role === 'user' ? `\n\n**You:** ${plain(clean(m.text))}\n\n` : `**Assistant:** ${plain(clean(m.text))}\n\n---\n`)).join('')
      return `\n\n## ${name.length > 80 ? `${name.slice(0, 79).trimEnd()}…` : name || 'Untitled'} (${s.started.slice(0, 10)})\n${turns}`
    })
    return { file: `agent-chats-${project}-${when}.md`, title, chats: list.length, hidden, markdown: `# ${title}\n\n*From TempleDB*\n\n---\n${chats.join('')}\n\n${END}\n` }
  })
}

async function main() {
  const args = process.argv.slice(2)
  const all = name => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []))
  const known = ['--out', '--project', '--since', '--db']
  const wrong = args.find((a, i) => (i % 2 === 0 ? !known.includes(a) : a.startsWith('--'))) ?? (args.length % 2 ? args.at(-1) : undefined)
  if (wrong) { console.error(`Do not know what to do with "${wrong}". Options: ${known.join(', ')}, each followed by a value.`); process.exit(2) }
  const [projects, since, out] = [all('--project'), all('--since')[0], all('--out')[0]]
  process.removeAllListeners('warning') // node:sqlite says it is experimental
  const { DatabaseSync } = await import('node:sqlite')
  const db = new DatabaseSync(all('--db')[0] ?? join(homedir(), '.local/share/templedb/templedb.sqlite'), { readOnly: true })
  const sessions = db.prepare(`select s.id, s.title, s.created_at started, p.slug project from agent_sessions s left join projects p on p.id = s.project_id
    where coalesce(s.title, '') not like 'task:%'
      and (select count(*) from agent_messages m where m.session_id = s.id and m.role = 'user' and trim(m.content_text) not in ('', 'Tool loaded.')) >= 2`).all()
    .filter(s => (!projects.length || projects.includes(s.project ?? 'none')) && (!since || s.started >= since))
  const read = db.prepare(`select role, content_text text from agent_messages where session_id = ? and role in ('user', 'assistant') and trim(content_text) not in ('', 'Tool loaded.') order by sequence_number`)
  const made = books(sessions.map(s => ({ ...s, messages: read.all(s.id) })))
  if (!made.length) { console.log('No conversations match.'); return }
  if (out) mkdirSync(out, { recursive: true, mode: 0o700 })
  for (const b of made) {
    if (out) writeFileSync(join(out, b.file), b.markdown, { mode: 0o600 })
    console.log(`${b.title}: ${b.chats} conversation${b.chats === 1 ? '' : 's'}, ${Math.ceil(b.markdown.length / 2000)} pages${b.hidden ? `, ${b.hidden} hidden` : ''}`)
  }
  console.log(out ? `\nWritten to ${resolve(out)}. Nothing has been sent anywhere.` : '\nAdd --out DIR to write these.')
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()
