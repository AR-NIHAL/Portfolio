import { expect, test, type Locator } from '@playwright/test'

test.setTimeout(40_000)
test.beforeEach(async ({ page }) => {
  await page.goto('/#/desktop')
  await expect(page.locator('main.desktop:not([inert])')).toBeVisible({ timeout: 20_000 })
})

// Sample only the normally flat part of the trace, well left of the ambient wave.
// Events use CSS coordinates. Measurements use the backing store and are normalized
// to its height, so neither the screen density nor a specific palette is required.
async function observeBeam(canvas: Locator) {
  const beam = await canvas.evaluateHandle((node: HTMLCanvasElement) => {
    const ctx = node.getContext('2d')!
    const { width, height } = node
    const x = Math.floor(width * 0.47)
    const y = Math.floor(height * 0.49)
    const w = Math.ceil(width * 0.1)
    const h = Math.ceil(height * 0.26)
    const samples: number[] = []
    let frame = 0
    function read() {
      const { data } = ctx.getImageData(x, y, w, h)
      let peakGreen = 0
      for (let i = 1; i < data.length; i += 4) peakGreen = Math.max(peakGreen, data[i])
      const offsets: number[] = []
      for (let col = 0; col < w; col++) {
        let weight = 0
        let center = 0
        for (let row = 0; row < h; row++) {
          const i = 4 * (row * w + col)
          const green = data[i + 1]
          const excess = green - Math.max(data[i], data[i + 2])
          if (green < peakGreen * 0.85 || excess <= 0) continue
          center += (row + y) * excess
          weight += excess
        }
        if (weight) offsets.push(Math.abs(center / weight / height - 0.62))
      }
      // Ignore isolated dither dots outside the continuous green beam.
      if (offsets.length > w * 0.65) {
        offsets.sort((a, b) => a - b)
        samples.push(offsets[Math.floor(offsets.length * 0.8)])
      }
      frame = requestAnimationFrame(read)
    }
    read()
    return {
      samples,
      tolerance: Math.max(1.25 / height, 0.003),
      stop: () => cancelAnimationFrame(frame),
    }
  })
  await expect
    .poll(
      () =>
        beam.evaluate(
          ({ samples, tolerance }) => samples.length >= 3 && samples.slice(-3).every((d) => d < tolerance),
        ),
      { message: 'Expected a continuous idle green beam near 62% of desktop height' },
    )
    .toBe(true)
  return beam
}

async function checkRipple(canvas: Locator, gesture: () => Promise<void>, leave?: () => Promise<void>) {
  const beam = await observeBeam(canvas)
  try {
    await beam.evaluate(({ samples }) => {
      samples.length = 0
    })
    await gesture()
    await expect
      .poll(() => beam.evaluate(({ samples, tolerance }) => Math.max(...samples) / tolerance), {
        message: 'Green beam should move away from its idle height',
        intervals: [40, 80],
        timeout: 2000,
      })
      .toBeGreaterThan(2)

    if (leave) await leave()
    // A single crossing of the baseline is not evidence that the ripple has settled.
    const result = await beam.evaluate(async ({ samples, tolerance }) => {
      const from = samples.length
      const start = performance.now()
      while (performance.now() - start < 2200) {
        await new Promise(requestAnimationFrame)
      }
      const peak = Math.max(...samples)
      const decay = samples.slice(Math.max(from - 1, samples.indexOf(peak)))
      const settled = decay.slice(-4)
      return {
        gradual: decay.some((d) => d > tolerance && d < peak * 0.85),
        settled: settled.length === 4 && settled.every((d) => d < tolerance),
      }
    })
    expect(result).toEqual({ gradual: true, settled: true })
  } finally {
    await beam.evaluate((probe) => probe.stop())
    await beam.dispose()
  }
}

test('moving the mouse bends the green beam, which settles after leaving the desktop', async ({ page }) => {
  const canvas = page.locator('main.desktop > canvas')
  const box = (await canvas.boundingBox())!
  await checkRipple(
    canvas,
    async () => {
      await page.mouse.move(box.x + box.width * 0.44, box.y + box.height * 0.52)
      await page.mouse.move(box.x + box.width * 0.52, box.y + box.height * 0.62, { steps: 8 })
    },
    () => page.mouse.move(box.x + box.width * 0.52, box.y + box.height + 10),
  )
})

test.describe('touch interaction', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 })

  test('a mobile tap starts a ripple that fades without more input', async ({ page }) => {
    const canvas = page.locator('main.desktop > canvas')
    const box = (await canvas.boundingBox())!
    await checkRipple(canvas, () => page.touchscreen.tap(box.x + box.width * 0.52, box.y + box.height * 0.62))
  })

  test('a mobile swipe bends the beam as it moves into the trace', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Continuous touch input uses Chromium CDP Input.dispatchTouchEvent')
    const canvas = page.locator('main.desktop > canvas')
    const box = (await canvas.boundingBox())!
    const session = await page.context().newCDPSession(page)
    try {
      await checkRipple(canvas, async () => {
        for (let i = 0; i <= 8; i++) {
          await session.send('Input.dispatchTouchEvent', {
            type: i === 0 ? 'touchStart' : 'touchMove',
            touchPoints: [
              {
                x: box.x + box.width * (0.92 - 0.05 * i),
                y: box.y + box.height * (0.46 + 0.02 * i),
              },
            ],
          })
        }
        await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      })
    } finally {
      await session.detach()
    }
  })
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce', hasTouch: true })
  test('the rendered wallpaper stays static during mouse and touch input', async ({ page }) => {
    const canvas = page.locator('main.desktop > canvas')
    const box = (await canvas.boundingBox())!
    const beam = await observeBeam(canvas)
    await beam.evaluate((probe) => probe.stop())
    await beam.dispose()
    const unchanged = await canvas.evaluateHandle((node: HTMLCanvasElement) => {
      const capture = () => node.getContext('2d')!.getImageData(0, 0, node.width, node.height).data
      const initial = capture()
      return async () => {
        for (let i = 0; i < 8; i++) await new Promise(requestAnimationFrame)
        return capture().every((value, i) => value === initial[i])
      }
    })
    await page.mouse.move(box.x + box.width * 0.52, box.y + box.height * 0.62, { steps: 8 })
    expect(await unchanged.evaluate((check) => check())).toBe(true)
    await page.touchscreen.tap(box.x + box.width * 0.52, box.y + box.height * 0.62)
    expect(await unchanged.evaluate((check) => check())).toBe(true)
    await unchanged.dispose()
  })
})
