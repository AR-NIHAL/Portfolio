import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { preview } from 'vite'
import { firefox, webkit } from 'playwright'
import axe from 'axe-core'
import { launch } from './chromium.mjs'

const engine = process.env.TEST_ENGINE || 'chromium'
const server = process.env.PORTFOLIO_URL ? null : await preview({ preview: { port: 4193, strictPort: false } })
const root = process.env.PORTFOLIO_URL || server.resolvedUrls.local[0]
const browser = await (engine === 'webkit' ? webkit.launch() : engine === 'firefox' ? firefox.launch() : launch())
const ids = ['home', 'about', 'projects', 'contact']
const problems = []
const audits = []
const tag = (name) => '.qa/' + engine + '-' + name + '.png'
await mkdir('.qa', { recursive: true })

let page
const caption = name => console.log('✓ ' + name)
const shot = name => page.screenshot({ path: tag(name) })
const button = name => page.getByRole('button', { name, exact: true })
const check = async (fn, arg) => page.waitForFunction(fn, arg, { timeout: 10000 })
const active = async i => check(i => {
  const panel = document.querySelector('[data-chapter="' + i + '"]')
  return panel && !panel.inert && Number(panel.style.opacity) > 0.99 &&
    document.querySelector('.site').dataset.active === String(i)
}, i)
const seek = async p => page.evaluate(p => {
  const height = document.querySelector('.step').getBoundingClientRect().height
  window.scrollTo({ top: p * height, behavior: 'instant' })
}, p)
const visit = async (hash = '') => {
  await page.goto(root + hash, { waitUntil: 'load' })
  await page.waitForSelector('#heading-0', { state: 'attached' })
  await page.evaluate(() => document.fonts.ready)
  await active(hash ? ids.indexOf(hash.slice(1)) : 0)
}
const nav = async i => {
  await page.locator('.main-nav a').nth(i).click()
  await active(i)
  await check(i => Math.abs(scrollY / document.querySelector('.step').getBoundingClientRect().height - i) < .004, i)
}
async function audit(name) {
  if (engine !== 'chromium') return
  if (!await page.evaluate(() => !!window.axe)) await page.addScriptTag({ content: axe.source })
  const list = await page.evaluate(async () => {
    const r = await window.axe.run({ runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] } })
    return r.violations.map(v => [v.id, v.impact, v.nodes.slice(0,5).map(n => [n.target,n.failureSummary])])
  })
  if (list.length) console.log('Accessibility', name, JSON.stringify(list))
  audits.push({ name, list })
}
async function setup(width, height, options = {}) {
  if (page) await page.close()
  page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, ...options })
  page.setDefaultTimeout(10000)
  page.on('pageerror', e => problems.push(e.message))
  page.on('console', m => {
    if (m.type() === 'error') problems.push([m.text().slice(0,400),m.location().url.slice(0,160)])
  })
  page.on('response', r => { if (r.status() >= 400) problems.push([r.status(), r.url()]) })
  page.on('requestfailed', r => {
    const detail = r.failure()?.errorText
    if (detail?.includes('DISCONNECTED')) console.log('Offline request',r.url().slice(0,180),detail)
  })
  page.on('request', r => {
    const url = r.url()
    if (/^https?:/.test(url) && !url.startsWith(root)) problems.push('runtime request outside the site: ' + url)
  })
  await page.addInitScript(() => {
    // Exercise Clipboard API success and failure without altering the visitor's clipboard.
    window.lastCopied = ''
    window.denyCopy = false
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      async writeText(value) { if (window.denyCopy) throw Error('blocked'); window.lastCopied = value },
    } })
    window.audioSessions = []
    if (window.AudioContext) {
      const Audio = window.AudioContext
      window.AudioContext = class TestAudio extends Audio {
        constructor(...args) { super(...args); window.audioSessions.push(this) }
      }
    }
    window.perfSample = { longTasks: [], paints: [] }
    for (const [type, collection] of [['longtask','longTasks'],['paint','paints']]) {
      if (PerformanceObserver.supportedEntryTypes.includes(type)) {
        new PerformanceObserver(list => {
          for (const it of list.getEntries()) window.perfSample[collection].push([it.name,Math.round(it.startTime),Math.round(it.duration)])
        }).observe({ type, buffered:true })
      }
    }
  })
}

async function testDemos() {
  await page.locator('.project-row').first().click()
  await page.locator('[data-demo="orbit"]').waitFor()
  await check(() => document.activeElement?.getAttribute('aria-label') === 'Close')
  const initial = await page.locator('.nd-reading strong').innerText()
  await shot('orbit')
  await audit('Orbit')
  await page.getByRole('slider', { name: 'Launch speed' }).press('ArrowRight')
  assert.notEqual(await page.locator('.nd-reading strong').innerText(), initial)
  await button('Reset orbit').click()
  assert.equal(await page.locator('.nd-reading strong').innerText(), initial)
  const transport = page.locator('.nd-transport')
  const prior = await transport.innerText()
  await transport.click()
  assert.notEqual(await transport.innerText(), prior)
  await button('Next project').click()
  await page.locator('[data-demo="pulse"]').waitFor()
  await shot('pulse')
  await audit('Pulse')
  await button('Clear').click()
  assert.equal(await page.locator('.nd-sequence button[aria-pressed="true"]').count(), 0)
  const first = button('Kick, step 1')
  await first.press('Space')
  assert.equal(await first.getAttribute('aria-pressed'), 'true')
  await first.press('ArrowRight')
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Kick, step 2')
  await page.getByRole('slider', { name: 'Tempo' }).press('ArrowRight')
  await button('Play').click()
  if (await page.evaluate(() => !!window.AudioContext)) {
    await button('Stop').waitFor()
    await page.waitForSelector('.nd-track [data-now=true]')
  } else {
    await page.getByRole('alert').waitFor()
    assert.match(await page.getByRole('alert').textContent(), /unavailable/)
  }
  await button('Next project').click()
  await page.locator('[data-demo="atlas"]').waitFor()
  await check(() => window.audioSessions.every(a => a.state === 'closed'))
  await shot('atlas')
  await audit('Atlas')
  assert.equal(await page.locator('.nd-reading strong').innerText(), '15 steps')
  await button('Clear').click()
  assert.equal(await page.locator('.nd-reading strong').innerText(), '9 steps')
  await button('Move A').click()
  await page.locator('.nd-map button[data-cell="41"]').click()
  assert.equal(await page.locator('.nd-reading strong').innerText(), '1 step')
  await button('Reset map').click()
  assert.equal(await page.locator('.nd-reading strong').innerText(), '15 steps')
  await page.keyboard.press('Escape')
  await page.locator('dialog').waitFor({ state: 'detached' })
  assert.equal(await page.evaluate(() => document.activeElement === document.querySelector('.project-row')),true)
  await active(2)
  caption('All demos, reset, keyboard controls, audio teardown, focus return')
}

async function testViewer() {
  await page.locator('.inspect').click()
  await page.waitForSelector('.suit-model[tabindex="0"], .suit-image')
  const live = await page.locator('.suit-model[tabindex="0"]').count() === 1
  await page.waitForTimeout(350)
  await shot(live ? 'suit' : 'gallery')
  await audit('Viewer')
  await button('Helmet').click()
  if (live) {
    const canvas = page.locator('.suit-model')
    await canvas.press('ArrowRight')
    await canvas.press('-')
    const box = await canvas.boundingBox()
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width * 0.70, box.y + box.height * 0.47, { steps: 8 })
    await page.mouse.up()
    await button('Zoom in').click()
    await button('Zoom out').click()
    await button('Reset view').click()
    await page.waitForTimeout(330)
    await shot('helmet')
  } else assert.match(await page.locator('.suit-image').getAttribute('src'), /hero\.webp|^data:image/)
  await button('Armor').click()
  await button('Full suit').click()
  await button('Close').click()
  await page.locator('dialog').waitFor({ state: 'detached' })
  caption(live ? 'Interactive 3D viewer, camera presets, keys, drag and zoom' : 'Suit gallery without GPU')
}

try {
  await setup(1440, 900)
  await visit()
  await page.waitForSelector('.site[data-graphics]')
  console.log('Browser', engine, 'renderer', await page.locator('.site').getAttribute('data-graphics'))
  const opening = await page.evaluate(() => ({
    images: [...document.images].map(i => i.naturalWidth),
    sound: window.audioSessions.length, performance: window.perfSample,
  }))
  console.log('Opening', JSON.stringify(opening))
  assert.ok(opening.images.every(v => v > 0))
  assert.equal(opening.sound, 0)
  await shot('hero')
  await audit('Home')
  await testViewer()
  if (await page.evaluate(() => !!window.AudioContext)) {
    await page.locator('.sound').click()
    assert.equal(await page.locator('.sound').getAttribute('aria-pressed'), 'true')
    await page.locator('.sound').click()
  } else assert.ok(await page.locator('.sound').isDisabled())
  await check(() => window.audioSessions.every(a => a.state === 'closed'))
  await nav(1)
  await shot('about')
  await audit('About')
  await page.locator('.text-link').click()
  await active(2)
  await page.waitForTimeout(400)
  await shot('work')
  await audit('Projects')
  // The demos are part of the small initial bundle and survive a disconnect.
  if (root.startsWith('http')) await page.context().setOffline(true)
  try { await testDemos() } finally { await page.context().setOffline(false) }
  await nav(3)
  await page.waitForTimeout(250)
  await shot('contact')
  await audit('Contact')
  assert.equal(await page.locator('.contact-tools a').getAttribute('href'), 'mailto:arnihal.cs@gmail.com')
  assert.equal(await page.locator('.talk').getAttribute('href'), 'mailto:arnihal.cs@gmail.com')
  await button('Copy email address').click()
  assert.equal(await page.evaluate(() => window.lastCopied), 'arnihal.cs@gmail.com')
  await page.evaluate(() => { window.denyCopy = true })
  await button('Copy email address').click()
  assert.match(await page.locator('.copy-result').innerText(), /selected/)
  assert.equal(await page.evaluate(() => getSelection().toString()), 'arnihal.cs@gmail.com')
  await page.goBack()
  await active(2)
  await page.goForward()
  await active(3)
  await page.locator('.scroll-cue').click()
  await active(0)
  await check(() => scrollY < 1)
  await page.keyboard.press('PageDown')
  await active(1)
  await page.waitForURL(url => url.hash === '#about')
  assert.ok(page.url().endsWith('#about'))
  await page.reload()
  await active(1)
  await page.keyboard.press('PageUp')
  await active(0)
  await check(() => scrollY < 1)
  await page.locator('.skip-link').focus()
  await page.keyboard.press('Enter')
  await check(() => document.activeElement.id === 'heading-2')
  await page.keyboard.press('Tab')
  assert.ok(await page.evaluate(() => document.activeElement === document.querySelector('.project-row')))
  await active(2)
  await seek(1.5)
  await check(() => [...document.querySelectorAll('.chapter,.inspect')].every(x => x.inert))
  await seek(0)
  await active(0)
  await page.waitForURL(url => url.hash === '#home')
  await page.reload()
  await active(0)
  caption('Email actions, history, deep links, PageUp/Down, skip link, transition focus and reverse scroll')

  await setup(390, 844, { hasTouch: true })
  await visit('#about')
  await button('Open menu').tap()
  await check(() => document.activeElement.matches('.main-nav a[aria-current]'))
  await page.keyboard.press('Escape')
  await check(() => document.activeElement.matches('.menu-action'))
  await button('Open menu').tap()
  await page.locator('.main-nav a').nth(2).tap()
  await active(2)
  await page.waitForTimeout(350)
  await shot('phone-work')
  await page.locator('.project-row').last().tap()
  await page.locator('[data-demo="atlas"]').waitFor()
  await shot('phone-atlas')
  await button('Clear').tap()
  await button('Close').tap()
  await seek(1.1)
  await active(1)
  await page.waitForTimeout(440)
  await page.setViewportSize({ width: 844, height: 390 })
  await page.waitForTimeout(520)
  const position = await page.evaluate(() => scrollY / document.querySelector('.step').getBoundingClientRect().height)
  assert.ok(Math.abs(position - 1.1) < 0.02, 'Lost position on rotation: ' + position)
  await page.locator('.inspect').tap()
  await page.waitForSelector('.suit-model[tabindex="0"], .suit-image')
  await shot('landscape-viewer')
  const preset = await button('Armor').boundingBox()
  assert.ok(preset.y + preset.height < 390)
  await button('Close').tap()
  await page.setViewportSize({ width: 320, height: 568 })
  await page.waitForTimeout(370)
  await seek(0)
  await active(0)
  await shot('small')
  await audit('Small screen')
  caption('Touch, menu focus, rotation continuity, landscape viewer and 320px screen')

  await setup(1280, 720, { reducedMotion: 'reduce' })
  await visit('#projects')
  await page.waitForTimeout(450)
  assert.equal(await page.locator('.site').getAttribute('data-reduced'), 'true')
  assert.equal(await page.locator('.site').getAttribute('data-graphics'), null)
  await shot('reduced')
  await page.locator('.project-row').first().click()
  await button('Play').waitFor()
  await button('Close').click()
  await nav(1)
  await button('Enable motion').click()
  await page.waitForSelector('.site[data-graphics]')
  await button('Reduce motion').click()
  await nav(3)
  await page.locator('.scroll-cue').click()
  await active(0)
  caption('Reduced motion, playback controls and model lazy loading')

  await setup(1024, 768)
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(kind, ...args) {
      if (kind.includes('webgl')) return null
      return original.call(this, kind, ...args)
    }
  })
  await visit()
  await page.waitForSelector('.site[data-graphics="posters"]')
  await testViewer()
  await nav(2)
  await shot('posters')
  await nav(3)
  caption('No WebGL fallback')
  if (engine === 'chromium') {
    await setup(1280, 720)
    await visit('#projects')
    await page.waitForSelector('.site[data-graphics]')
    if (await page.locator('.site[data-graphics="3d"]').count()) {
      await check(() => document.querySelector('.pilot-layer').style.opacity === '1')
      await page.evaluate(() => {
        const canvas = document.querySelector('.pilot-layer')
        const ext = canvas.getContext('webgl2').getExtension('WEBGL_lose_context')
        if (ext) ext.loseContext()
        else canvas.dispatchEvent(new Event('webglcontextlost', { cancelable:true }))
      })
      await check(() => document.querySelector('.site').dataset.graphics === 'posters' &&
        document.querySelector('.pilot-layer').style.opacity === '0' &&
        document.querySelector('.side').style.opacity === '1')
      await nav(3)
      caption('Live context loss recovers to stills and contact remains usable')
    }
  }
  if (root.startsWith('http')) {
    await setup(800, 680, { reducedMotion: 'reduce' })
    await page.route('**/media/front.webp', route => route.fulfill({ status: 200, contentType: 'image/webp', body: 'invalid' }))
    await visit()
    await check(() => document.querySelector('.front').src.endsWith('hero.webp') && document.querySelector('.front').naturalWidth > 0)
    await nav(3)
    await button('Copy email address').click()
    assert.equal(await page.evaluate(() => window.lastCopied), 'arnihal.cs@gmail.com')
    caption('Damaged opening image recovery')
  }
  await setup(640, 720, { javaScriptEnabled:false })
  await page.goto(root)
  assert.equal(await page.locator('noscript h1').innerText(), 'Nihal')
  assert.equal(await page.locator('noscript a').getAttribute('href'), 'mailto:arnihal.cs@gmail.com')
  caption('No-JavaScript contact fallback')
  assert.deepEqual(problems, [])
  if (audits.length) {
    const failed = audits.filter(v => v.list.length)
    assert.deepEqual(failed, [])
    caption(audits.length + ' automated accessibility scans')
  }
  console.log('All browser checks passed')
} catch (error) {
  console.error('During failure:', problems)
  if (page && !page.isClosed()) {
    await shot('failure').catch(() => {})
    console.error('Current state', await page.evaluate(() => [location.hash,scrollY,document.activeElement?.tagName,document.querySelector('.site')?.dataset.active]).catch(() => 'closed'))
  }
  throw error
} finally {
  await browser.close()
  await server?.close()
}
