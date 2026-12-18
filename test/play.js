import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox'],
})
const errors = []
async function play(touch = false) {
  const page = await browser.newPage({
    viewport: touch ? { width: 844, height: 390 } : { width: 1000, height: 750 },
    hasTouch: touch,
  })
  page.on('pageerror', (e) => {
    console.log('error', e.stack?.slice(0, 450))
    errors.push(e)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 200))
  })
  page.setDefaultTimeout(7000)
  await page.goto('file://' + resolve('index.html'))
  const shot = async (a) => {
    await page.waitForTimeout(350)
    await page.screenshot({ path: '/tmp/game-' + a + '.png' })
  }
  const click = (k) => page.locator('[data-id="' + k + '"],[data-do="' + k + '"]')[touch ? 'tap' : 'click']()
  try {
    if (touch) {
      await click('switch')
      await click('interact')
      await page.waitForTimeout(800)
      await shot('touch')
      await click('item0')
      await shot('burger')
      await click('back')
      await click('space')
      const cdp = await page.context().newCDPSession(page)
      await page.locator('#stick').waitFor({ state: 'visible' })
      const b = await page.locator('#stick').boundingBox()
      const send = (type, x, y) =>
        cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y }] : [] })
      await send('touchStart', b.x + 10, b.y + 25)
      await send('touchMove', b.x + 18, b.y + 5)
      await page.waitForTimeout(430)
      await send('touchEnd')
      await shot('stood')
      await click('menu')
      await shot('menum')
    } else {
      await click('switch')
      await shot('student')
      await click('interact')
      await page.waitForTimeout(600)
      await shot('tray')
      await click('item1')
      await shot('phone')
      const b = await page.locator('[data-id="use"]').boundingBox()
      await page.mouse.move(b.x + 22, b.y + 30)
      await page.mouse.down()
      await page.waitForTimeout(2050)
      await page.mouse.up()
      await shot('score')
      assert.doesNotMatch(await page.locator('#points').textContent(), /捣蛋 0\//)
      // The teacher can stun the player before the score screenshot completes.
      if (await page.locator('[data-id="back"]').isVisible()) await page.keyboard.press('q')
      else assert.match(await page.locator('#hint').textContent(), /眩晕|抓住|罚站/)
      await click('menu')
      await shot('menu')
      await click('map2')
      await click('new')
      await shot('field')
      await click('menu')
      await click('map1')
      await click('role0')
      await click('new')
      await shot('night')
      await click('menu')
      await click('map0')
      await click('new')
      await page.waitForTimeout(550)
      await page.mouse.click(922, 316)
      await page.waitForTimeout(300)
      await shot('hit')
      await page.keyboard.press('e')
      await shot('caught')
      assert.match(await page.locator('#hint').textContent(), /罚站柱/)
    }
  } catch (err) {
    await shot('error')
    console.error(err)
    throw err
  } finally {
    await page.close()
  }
}
try {
  await play()
  await play(true)
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
