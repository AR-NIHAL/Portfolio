import { expect, test, type Page, type Route } from '@playwright/test'

const bios = '.pulse-boot canvas.pulse-boot__bios'
type ObservedWindow = typeof window & {
  firstFrameProbe: { advanced: boolean; reset: boolean; replaced: boolean; sameAtMount: boolean }
}

// Deliver only the HTML until the loader has painted. This covers Vite and
// built assets without depending on filenames or the order of requests.
async function beforeModules(page: Page, url: string, check: () => Promise<void>) {
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  let held = 0
  const intercept = async (route: Route) => {
    if (route.request().resourceType() !== 'document') {
      held++
      await gate
    }
    await route.continue()
  }
  await page.route('**/*', intercept)
  try {
    await page.goto(url, { waitUntil: 'commit' })
    await expect.poll(() => held).toBeGreaterThan(0)
    await expect(page.locator(bios)).toBeVisible()
    await expect(page.locator(bios)).toBeInViewport()
    await expect(page.locator('main.desktop')).toHaveCount(0)
    await check()
  } finally {
    release()
    // Wait for the continuations before releasing the handlers themselves.
    await page.unrouteAll({ behavior: 'wait' })
  }
}

test.use({ reducedMotion: 'no-preference' })

test('the first BIOS canvas advances before modules arrive and survives React startup', async ({ page }) => {
  // Observe from document creation so even the first few increments count
  // when the browser runs ahead of the Playwright process.
  await page.addInitScript((selector) => {
    let original: HTMLCanvasElement | null = null
    let previous = -1
    const probe = { advanced: false, reset: false, replaced: false, sameAtMount: false }
    const target = window as ObservedWindow
    target.firstFrameProbe = probe
    const observer = new MutationObserver(() => {
      const canvas = document.querySelector<HTMLCanvasElement>(selector)
      if (canvas) {
        original ??= canvas
        if (canvas !== original) probe.replaced = true
        const value = Number(canvas.closest<HTMLElement>('.pulse-boot')?.dataset.progress)
        if (Number.isFinite(value)) {
          if (previous >= 0 && value > previous) probe.advanced = true
          if (value < previous) probe.reset = true
          previous = value
        }
        if (canvas === original && document.querySelector('main.desktop')) probe.sameAtMount = true
      }
    })
    observer.observe(document, { subtree: true, childList: true, attributeFilter: ['data-progress'] })
  }, bios)

  await beforeModules(page, '/#/desktop', async () => {
    await expect.poll(() => page.evaluate(() => (window as ObservedWindow).firstFrameProbe.advanced)).toBe(true)
    // Check the actual lit meter, not only a changing progress attribute.
    const lit = () => page.locator(bios).evaluate((node: HTMLCanvasElement) => {
      const { width, height } = node
      const pixels = node.getContext('2d')!.getImageData(0, height * 0.55, width * 0.7, height * 0.4).data
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 1] > 160 && pixels[i + 1] > Math.max(pixels[i], pixels[i + 2]) + 50) return true
      }
      return false
    })
    await expect.poll(lit).toBe(true)

    // Seek the fill itself through a long network wait. A loop or a 90%
    // plateau would leave the green edge stationary or moving backwards.
    const values = await page.locator('.pulse-boot__meter i').evaluate((fill) => {
      const [meter] = fill.getAnimations()
      const start = Number(meter.currentTime)
      return [0, 500, 1500, 3000, 5000].map((offset) => {
        meter.currentTime = start + offset
        return new DOMMatrix(getComputedStyle(fill).transform).a
      })
    })
    values.forEach((width, index) => {
      expect(width).toBeGreaterThan(values[index - 1] ?? 0)
      expect(width).toBeLessThan(1)
    })
  })

  await expect(page.locator('main.desktop:not([inert])')).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('.pulse-boot')).toHaveCount(0)
  expect(await page.evaluate(() => (window as ObservedWindow).firstFrameProbe)).toEqual({
    advanced: true,
    reset: false,
    replaced: false,
    sameAtMount: true,
  })
})

test.describe('phone', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test('a tap before modules arrive skips startup without losing the requested project', async ({ page }) => {
    await beforeModules(page, '/#/project/3', async () => {
      await page.touchscreen.tap(195, 422)
      await expect(page.locator('.pulse-boot')).toHaveAttribute('data-skip')
      await expect(page.locator(bios)).toBeVisible()
      await expect(page.locator('main.desktop')).toHaveCount(0)
    })
    await expect(page.locator('main.desktop:not([inert])')).toBeVisible({ timeout: 15_000 })
    await expect(page.locator('.pulse-boot')).toHaveCount(0)
    await expect(page.locator('#frame-project')).toBeVisible()
    await expect(page).toHaveURL(/#\/project\/3$/)
  })
})

test('a rounded browser clock still starts the zoom when the meter finishes', async ({ page }) => {
  await page.addInitScript(() => {
    // Model a browser that stores a shorter fractional duration. Waiting
    // for the unrounded time would leave the visitor at 99% until timeout.
    const animate = Element.prototype.animate
    Element.prototype.animate = function (frames, options) {
      const animation = animate.call(this, frames, options)
      if (this.matches('.pulse-boot__meter i')) {
        const duration = Number(animation.effect!.getTiming().duration)
        animation.effect!.updateTiming({ duration: duration - 0.001 })
      }
      return animation
    }
  })
  await page.goto('/#/home', { waitUntil: 'commit' })
  await expect(page.locator('.pulse-boot.entering')).toHaveAttribute('data-progress', '100', { timeout: 7000 })
  await expect(page.locator('main:not([inert])')).toBeVisible()
})
