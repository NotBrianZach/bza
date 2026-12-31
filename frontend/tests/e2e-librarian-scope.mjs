#!/usr/bin/env node
/**
 * What the librarian looks at, on the running site: the choice in Settings, in
 * the dock and on a phone, and that a part left out is really left out. Asks
 * the librarian two short questions as the test account.
 *
 * Run: node tests/e2e-librarian-scope.mjs      (from frontend/)
 */
import { BASE, device, done, ok, read, setting, sleep, until } from './e2e-lib.mjs'

console.log(BASE)
const [books, games] = await Promise.all([
  read('books?select=title&deleted_at=is.null&limit=500'),
  read('listen_sessions?select=id,title,mode&deleted_at=is.null&mode=eq.tag&turn_count=gt.0&limit=1'),
])
const settings = await (await fetch(`${setting('SUPABASE_URL')}/rest/v1/app_config?select=key`, {
  headers: { apikey: setting('NEXT_PUBLIC_SUPABASE_ANON_KEY'), 'Accept-Profile': 'bza_public' },
})).json()
ok('anybody can read the settings and nobody’s library', settings.length > 5 && !settings.some(s => /^ontology/.test(s.key)), settings.length)

const { b, p } = await device()
const sent = []
p.on('request', r => { if (r.url().endsWith('/api/library-chat') && r.method() === 'POST') sent.push(JSON.parse(r.postData())) })
const go = async path => { await p.goto(BASE + path, { waitUntil: 'networkidle2', timeout: 60000 }); await sleep(1500) }
const pick = '[role=dialog] select'
const openDock = async () => {
  if (await p.$(pick)) return
  await (await until(() => p.$('button[aria-label^="Open "]'))).click()
  await until(() => p.$(pick))
}
const ask = async q => {
  const n = sent.length
  await p.type('[role=dialog] input:not([type=checkbox])', q)
  await p.keyboard.press('Enter')
  await until(async () => sent.length > n)
  await until(async () => !await p.$('[role=dialog] button[aria-label=Stop]'), 120000)
  return p.$$eval('[role=dialog] .items-start', all => all.at(-1)?.innerText ?? '')
}

try {
  await go('/billing'); await openDock()
  ok('it starts with whatever fits the question', await p.$eval(pick, e => e.value) === 'smart')
  await p.select(pick, 'app')
  const none = await ask('Name one book from my library, or say in one sentence why you cannot.')
  ok('the choice is sent', sent.at(-1)?.contextScope?.mode === 'app', sent.at(-1)?.contextScope)
  ok('left out, the library is not told', none.length > 10 && !books.some(x => x.title.length > 5 && none.includes(x.title)), none)
  await p.select(pick, 'custom')
  ok('choosing shows the four parts', (await p.$$('[role=dialog] input[type=checkbox]')).length === 4)

  if (games[0]) {
    await go(`/play?game=${games[0].id}`); await openDock()
    const said = await ask('In one sentence, name one thing that was offered in this game.')
    const turns = await read(`listen_turns?select=move_offering,reply_offering&session_id=eq.${games[0].id}`)
    const names = turns.flatMap(t => [t.move_offering?.title, t.reply_offering?.title]).filter(Boolean)
      .map(t => t.toLowerCase().split(/[(:—]/)[0].trim().slice(0, 18))
    ok('it knows the game that is open', names.some(n => said.toLowerCase().includes(n)), { said, names })
  } else console.log('  skip  the test account has no saved tag game')

  await go('/settings')
  const own = await until(async () => (await p.evaluateHandle(() =>
    [...document.querySelectorAll('label')].find(l => l.textContent === 'A new chat looks at')?.nextElementSibling ?? null)).asElement())
  ok('settings has the starting choice', !!own)
  await own?.select('feed')
  await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true })
  await go('/billing'); await openDock()
  ok('and a new chat starts from it, on a phone too', await p.$eval(pick, e => e.value === 'feed' && e.getBoundingClientRect().right <= innerWidth))
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/scope-phone.png` })
} catch (e) { ok('ran to the end', false, e.stack) } finally { await b.close() }
done()
