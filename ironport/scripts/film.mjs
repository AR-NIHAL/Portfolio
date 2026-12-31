// Record the actual Chromium viewport as the visitor scrolls forward and back.
// Pace the animation clock explicitly so recording speed cannot drop a frame.
import { preview } from 'vite'
import { launch } from '../tests/chromium.mjs'
import { mkdir, rename, writeFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { strict as assert } from 'node:assert'

const fps = 30
const duration = 20
const stops = [[0,0],[1.4,0],[3.6,1],[5,1],[7.4,2],[9,2],[12.5,3],[14.4,3],[19,0],[20,0]]
const marks = { 18: 'home', 127: 'about', 249: 'projects', 409: 'contact' }
function position(t) {
  for (let i = 1; i < stops.length; i++) {
    const [a,x] = stops[i-1], [b,y] = stops[i]
    if (t <= b) return x + (y-x) * (1 - Math.cos(Math.PI * (t-a)/(b-a))) / 2
  }
  return 0
}

await mkdir('delivery', { recursive: true })
await mkdir('docs/preview', { recursive: true })
await mkdir('.qa', { recursive: true })
const server = await preview({ preview: { port: 4186, strictPort: false } })
const browser = await launch()
const encoder = spawn(process.env.PORTFOLIO_FFMPEG || 'ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-r', String(fps),
  '-c:v', 'mjpeg', '-i', 'pipe:0', '-an', '-c:v', 'libvpx-vp9', '-deadline', 'good',
  '-cpu-used', '4', '-threads', '4', '-b:v', '0', '-crf', '24', '-pix_fmt', 'yuv420p',
  '.qa/scroll.webm',
], { windowsHide: true, stdio: ['pipe','ignore','inherit'] })
let error
encoder.on('error', e => { error = e })
encoder.stdin.on('error', e => { error = e })
const final = new Promise(resolve => encoder.once('close', resolve))

try {
  const page = await browser.newPage({ viewport: { width:1440, height:900 }, reducedMotion:'no-preference' })
  const failures = []
  page.on('pageerror', e => failures.push(e.message))
  await page.goto(server.resolvedUrls.local[0], { waitUntil:'networkidle' })
  await page.waitForSelector('.site[data-graphics="3d"]')
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map(img => img.decode()))
    const queued = new Map()
    let tickId = 0
    const originalCancel = window.cancelAnimationFrame.bind(window)
    window.requestAnimationFrame = fn => {
      const id = ++tickId + 200000
      queued.set(id,fn)
      return id
    }
    window.cancelAnimationFrame = id => {
      if (!queued.delete(id)) originalCancel(id)
    }
    const t0 = performance.now() + 100
    const stride = document.querySelector('.step').getBoundingClientRect().height
    window.advance = ([ms,p]) => {
      window.scrollTo({ top:p*stride, behavior:'instant' })
      window.dispatchEvent(new Event('scroll'))
      for (const anim of document.getAnimations()) {
        if (anim instanceof CSSAnimation) {
          anim.pause()
          anim.currentTime = ms
        }
      }
      const current = [...queued.values()]
      queued.clear()
      for (const fn of current) fn(t0+ms)
    }
  })
  await page.waitForTimeout(160)
  for (let frame=0; frame<duration*fps; frame++) {
    if (error) throw error
    if (encoder.exitCode !== null) throw Error('Encoder exited early')
    const t = frame/fps
    await page.evaluate(args => window.advance(args), [t*1000,position(t)])
    const jpeg = await page.screenshot({ type:'jpeg', quality:95 })
    if (!encoder.stdin.write(jpeg)) await once(encoder.stdin,'drain')
    if (marks[frame]) await writeFile('docs/preview/' + marks[frame] + '.jpg', jpeg)
    if (frame % 60 === 0) console.log('Captured',frame,'of',duration*fps)
  }
  assert.deepEqual(failures,[])
  encoder.stdin.end()
  assert.equal(await final, 0)
  await rename('.qa/scroll.webm','delivery/Nihal-Portfolio.webm')
  console.log('Saved delivery/Nihal-Portfolio.webm')
} finally {
  if (encoder.exitCode === null) encoder.stdin.end()
  await browser.close()
  await server.close()
}
