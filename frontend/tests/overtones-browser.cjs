const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined })
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } })
    p.setDefaultTimeout(3500)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto('file://' + process.cwd() + '/public/overtones.html')
    const click = (a) =>
        p
          .locator('[data-a="' + a + '"]:visible')
          .first()
          .click(),
      ev = (s) => p.evaluate(s)
    const check = async () => assert(await ev('document.documentElement.scrollWidth<=innerWidth'))
    await check()
    await p.locator('button.listen').first().click()
    assert.equal(await ev('ac.state'), 'running')
    async function solve() {
      for (const exp of ['game.odd', 'game.axis', 'game.targets.indexOf(game.source)']) {
        await click('pick:' + (await ev(exp)))
        await click('commit')
        await check()
      }
      assert.equal(await ev('game.score'), 3)
      await p.getByText('Bonus · Complete the lattice interval').click()
      await click('complete:' + (await ev('interval(game.board,game.odd).missing')))
      assert.match(await p.innerText('#feedback'), /Exactly/)
      await click('challenge')
      await click('xor:3')
      await check()
    }
    await solve()
    await click('branch:2')
    await click('pick:1')
    await click('commit')
    await solve()
    for (let n of [2, 3]) {
      await click('setup')
      await click('players:' + n)
      await click('restart')
      for (let i = 1; i < n; i++) {
        await click('reveal')
        await check()
        await click('pick:0')
        await click('commit')
      }
      await click('reveal')
      await solve()
    }
    await click('lattice')
    await click('hint')
    await check()
    for (let { op, b } of await ev('L.path')) {
      await click('op:' + op)
      await click('tile:' + b)
    }
    await click('next')
    await click('studio')
    await click('share')
    await click('close')
    await p.fill('#code', '0111')
    await click('load')
    assert.equal(await ev('game.source'), 6)
    await click('privacy')
    await click('opt')
    await click('close')
    await click('help')
    await click('close')
    await check()
    assert.deepEqual(errors, [])
    console.log(
      'Browser passed: audio, mobile layout, all seat counts, branch, counterexample, interval, lattice, studio, storage, help.',
    )
  } finally {
    await b.close()
  }
})()
