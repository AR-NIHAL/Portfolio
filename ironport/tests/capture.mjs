// Screenshot a reversible scroll sequence on the local development or preview server.
import { mkdir } from 'node:fs/promises'
import { launch } from './chromium.mjs'

const url = process.env.PORTFOLIO_URL || 'http://127.0.0.1:5173/'
const cases = process.argv.slice(2)
await mkdir('.qa', { recursive: true })
const browser = await launch()
try {
  for (const spec of cases.length ? cases : ['1440x900','390x844']) {
    const [size, list, mode] = spec.split(':')
    const [width, height] = size.split('x').map(Number)
    const page = await browser.newPage({
      viewport: { width, height }, reducedMotion: mode === 'static' ? 'reduce' : 'no-preference',
      deviceScaleFactor: 1, hasTouch: width < 700,
    })
    page.on('pageerror', e => console.log('PAGE ERROR', e))
    page.on('console', msg => {
      if (['warning', 'error'].includes(msg.type())) console.log(msg.text().slice(0,250))
    })
    page.on('response', r => { if (r.status() >= 400) console.log('RESPONSE',r.status(),r.url()) })
    await page.goto(url, { waitUntil: 'networkidle' })
    await page.waitForSelector('.chapter-home', { timeout: 10000 })
    if (mode !== 'static') await page.waitForSelector('.site[data-graphics]', { timeout: 15000 })
    console.log(size, await page.locator('.site').getAttribute('data-graphics'))
    await page.evaluate(() => document.fonts.ready)
    for (const p of list ? list.split(',').map(Number) : [0, 1, 2, 3]) {
      await page.evaluate(p => window.scrollTo(0, document.querySelector('.step').getBoundingClientRect().height * p), p)
      await page.waitForTimeout(mode === 'static' ? 100 : 750)
      const name = '.qa/' + size + '-' + p + (mode || '') + '.png'
      await page.screenshot({ path: name, timeout: 30000 })
      console.log(name, await page.evaluate(() => [document.querySelector('.site').dataset.active, document.querySelector('.pilot-layer').style.opacity]))
    }
    await page.close()
  }
} finally {
  await browser.close()
}
