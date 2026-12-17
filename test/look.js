import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--no-sandbox'],
})
const page = await browser.newPage({
  viewport: { width: +process.argv[2] || 1000, height: +process.argv[3] || 750 },
})
page.on('console', async (m) => console.log(m.type(), m.text().slice(0, 250)))
page.on('pageerror', (e) => console.log(e.stack?.slice(0, 500)))
console.time('ready')
await page.goto('file://' + resolve('index.html') + (process.argv[4] || ''))
console.timeEnd('ready')
await page.waitForTimeout(500)
await page.screenshot({ path: '/tmp/class' + (process.argv[4] || '') + '.png', timeout: 30000 })
await browser.close()
