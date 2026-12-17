import { chromium } from 'playwright-core'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
const port = 23571
const server = spawn(process.execPath, ['server.js'], {
  env: { ...process.env, PORT: port, HOST: '127.0.0.1' },
})
await once(server.stdout, 'data')
const browser = await chromium.launch({
  channel: 'chrome',
  args: [
    '--enable-unsafe-swiftshader',
    '--use-fake-device-for-media-stream',
    '--use-fake-ui-for-media-stream',
    '--no-sandbox',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
  ],
})
const errors = []
async function client() {
  const page = await browser.newPage({ viewport: { width: 860, height: 645 } })
  let packets = 0
  page.on('websocket', (ws) => ws.on('framereceived', ({ payload }) => {
    if (typeof payload !== 'string' && payload.length > 0) packets++
  }))
  page.on('pageerror', (e) => {
    errors.push(e)
    console.log(e)
  })
  page.setDefaultTimeout(15000)
  await page.goto('http://127.0.0.1:' + port)
  return {
    page,
    packets: () => packets,
    click: (k) => page.locator('[data-id="' + k + '"],[data-do="' + k + '"]').click(),
    wait: (t) => page.getByText(t, { exact: false }).first().waitFor({ state: 'visible' }),
  }
}
try {
  const host = await client(),
    student = await client()
  await host.click('menu')
  await host.page.locator('select[name="count"]').selectOption('1')
  await host.page.locator('select[name="goal"]').selectOption('10')
  await host.click('rooms')
  await host.click('create')
  await host.wait('房间号')
  const room = (await host.page.locator('.summary').innerText()).match(/\d{5}/)[0]
  await student.click('menu')
  await student.click('rooms')
  await student.page.locator('#roomCode').fill(room)
  await student.click('join')
  await host.wait('已加入 2')
  await host.click('onlineStart')
  await host.click('mic')
  await host.page.locator('[data-id="mic"].live').waitFor()
  await student.click('interact')
  await student.page.waitForTimeout(670)
  await student.click('item1')
  await student.page.locator('[data-id="use"]').waitFor()
  await student.page.keyboard.down('j')
  await Promise.all([host.wait('学生获胜'), student.wait('学生获胜')])
  await student.page.keyboard.up('j')
  assert.ok(student.packets() > 0)
  assert.equal(await host.page.locator('[data-id="mic"].live').count(), 0)
  assert.equal(
    await host.page
      .locator('#panel')
      .innerText()
      .then((t) => t.includes('1 / 1')),
    true,
  )
  await host.page.screenshot({ path: '/tmp/game-finish.png' })
  await host.click('lobby')
  await Promise.all([host.wait('已加入 2'), student.wait('已加入 2')])
  await host.click('onlineStart')
  await student.page.locator('[data-id="interact"]').waitFor()
  await student.wait('捣蛋 0/1')
  assert.equal(errors.length, 0)
  console.log('Two clients completed a round, agreed on victory and started the next round')
} finally {
  await browser.close()
  server.kill()
}
