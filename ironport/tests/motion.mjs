import { launch } from './chromium.mjs'
import { preview } from 'vite'
import { strict as assert } from 'node:assert'

// Use real frame callbacks rather than the capture clock in scripts/film.mjs.
// Timing is diagnostic. Only behavior is asserted because GPUs and hosts vary.
const server = await preview({ preview: { port: 4195, strictPort: false } })
const browser = await launch()
try {
  const page = await browser.newPage({ viewport:{width:1440,height:900}, reducedMotion:'no-preference' })
  const failures = []
  page.on('pageerror', error => failures.push(error.message))
  await page.goto(server.resolvedUrls.local[0], {waitUntil:'networkidle'})
  await page.waitForSelector('.site[data-graphics]')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(900)
  const result = await page.evaluate(async () => {
    const site = document.querySelector('.site')
    const stage = document.querySelector('.stage')
    const canvas = document.querySelector('.pilot-layer')
    const step = document.querySelector('.step').getBoundingClientRect().height
    let idleMutations = 0
    const monitor = new MutationObserver(items => { idleMutations += items.length })
    monitor.observe(stage,{ subtree:true, attributes:true })
    await new Promise(resolve => setTimeout(resolve, 750))
    monitor.disconnect()
    const gl = site.dataset.graphics === '3d' && canvas.getContext('webgl2')
    const duration = 5000
    const frames = []
    const seen = new Set()
    const now = () => new Promise(resolve => requestAnimationFrame(resolve))
    let prev = await now()
    const start = prev
    while (prev-start < 2*duration) {
      const t = (prev-start) / duration
      const chapter = t <= 1 ? t * 3 : (2-t) * 3
      window.scrollTo({top:chapter*step,behavior:'instant'})
      const time = await now()
      frames.push([time-prev,chapter,t<1?'forward':'reverse'])
      seen.add(site.dataset.active)
      prev = time
    }
    window.scrollTo({top:0,behavior:'instant'})
    await new Promise(resolve => setTimeout(resolve,850))
    const times = frames.map(f=>f[0]).sort((a,b)=>a-b)
    return {
      mode: site.dataset.graphics, fps: Math.round(frames.length * 1000 / (prev-start)),
      medianMs: Math.round(times[Math.floor(times.length/2)]),
      p95Ms: Math.round(times[Math.floor(times.length*0.95)]),
      over100ms: frames.filter(frame=>frame[0]>100.1).length,
      slowest: frames.sort((a,b)=>b[0]-a[0]).slice(0,5).map(([ms,p,dir])=>[Math.round(ms),p.toFixed(2),dir]),
      steps: [...seen], returnedTo:site.dataset.active, canvasWidth:canvas.width,
      idleMutations, glError: gl ? gl.getError() : null,
    }
  })
  console.log(result)
  assert.deepEqual(failures,[])
  assert.deepEqual(result.steps,['0','1','2','3'])
  assert.equal(result.returnedTo,'0')
  assert.equal(result.idleMutations,0)
  if (result.mode === '3d') assert.equal(result.glError,0)
} finally {
  await browser.close()
  await server.close()
}
