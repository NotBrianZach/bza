const { chromium } = require('playwright')
const assert = require('node:assert/strict')
async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined })
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(60000)
  const base = 'http://127.0.0.1:' + (process.env.PORT || 3000)
  const passage = 'The quadratic formula gives both roots of a quadratic equation.'
  const leaks = []
  const user = {
    id: crypto.randomUUID(),
    aud: 'authenticated',
    is_anonymous: true,
    app_metadata: {},
    user_metadata: {},
  }
  let game
  await page.route('http://127.0.0.1:54321/**', async (route) => {
    const req = route.request(),
      url = req.url()
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*',
      'access-control-allow-methods': 'GET, POST, OPTIONS, PATCH',
    }
    let json = []
    if (req.method() !== 'OPTIONS') {
      if (url.includes('/auth/v1/signup'))
        json = { user, access_token: 'test', refresh_token: 'test', token_type: 'bearer', expires_in: 3600 }
      if (url.includes('/auth/v1/user')) json = user
      if (url.includes('/listen_sessions')) {
        if (req.method() === 'POST') {
          game = {
            ...req.postDataJSON(),
            id: crypto.randomUUID(),
            turn_count: 0,
            status: 'active',
            updated_at: new Date().toISOString(),
          }
          json = game
        } else if (game) json = url.includes('deleted_at=not') ? [] : [game]
      }
    }
    await route.fulfill({ headers, json })
  })
  await page.route('**/api/offerings/media', (r) => r.fulfill({ json: { media: ['music', 'theorem'] } }))
  await page.route('**/api/offerings/search**', (r) => r.fulfill({ json: { offerings: [] } }))
  page.on('request', (r) => {
    if (decodeURIComponent(r.url()).includes(passage) || r.postData()?.includes(passage)) leaks.push(r.url())
  })
  try {
    await page.goto(base)
    await page.evaluate(
      (text) =>
        new Promise((resolve, reject) => {
          localStorage.setItem(
            'bza_books',
            JSON.stringify([
              {
                id: 12,
                title: 'Algebra',
                file_path: 'local',
                total_pages: 1,
                created_at: new Date().toISOString(),
              },
            ]),
          )
          const req = indexedDB.open('bza_books_db', 2)
          req.onupgradeneeded = () =>
            ['content', 'manga_pages'].forEach((k) => req.result.createObjectStore(k))
          req.onerror = reject
          req.onsuccess = () => {
            const tx = req.result.transaction('content', 'readwrite')
            tx.objectStore('content').put(text, 'book_12')
            tx.oncomplete = () => resolve(true)
          }
        }),
      passage,
    )
    await page.goto(base + '/books/12')
    const p = page.getByText(passage, { exact: true }).first()
    await p.waitFor()
    await p.evaluate((el) => {
      window.getSelection().selectAllChildren(el)
      el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
    })
    await page.getByText('Explore in notebook').click()
    await page.getByRole('button', { name: 'The quadratic formula', exact: true }).click()
    assert.match(await page.getByText('Practice this concept').getAttribute('href'), /tab=practice/)
    await page.getByLabel('My reflection').fill('Two branches')
    await page.getByText('Save note', { exact: true }).click()
    await page.getByText('Saved on this browser', { exact: true }).waitFor()
    await page.reload()
    await page.getByLabel('My reflection').waitFor()
    assert.equal(await page.getByLabel('My reflection').inputValue(), 'Two branches')
    const downloaded = page.waitForEvent('download')
    await page.getByText('Export Markdown').click()
    const file = await downloaded
    const md = require('node:fs').readFileSync(await file.path(), 'utf8')
    assert(md.includes(passage) && md.includes('Two branches') && md.includes('/books/12?page=1'))
    const search = page.waitForRequest((r) => r.url().includes('search?medium=theorem'))
    await page.getByText('Play this idea').click()
    assert.match(decodeURIComponent((await search).url()), /quadratic/i)
    assert.equal(game.share_token, null)
    await page.getByText('Reading note', { exact: false }).first().click()
    await page.getByText('Return to page 1').click()
    await p.waitFor()
    assert.deepEqual(leaks, [])
    console.log('Reader → notebook → concept → save → reload → Markdown → reader passed')
  } catch (e) {
    console.log(page.url(), (await page.locator('body').innerText()).slice(0, 600))
    throw e
  } finally {
    await browser.close()
  }
}
run()
