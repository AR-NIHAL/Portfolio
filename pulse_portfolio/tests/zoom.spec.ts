import { expect, test } from '@playwright/test'

for (const [name, width, height, hasTouch] of [
  ['desktop', 1536, 730, false],
  ['phone', 390, 844, true],
] as const) {
  test.describe(name, () => {
    test.use({ viewport: { width, height }, hasTouch, reducedMotion: 'no-preference' })

    test('the CRT zoom fills the viewport and hands its beam to the desktop', async ({ page }) => {
      await page.goto('/#/desktop', { waitUntil: 'domcontentloaded' })
      const monitor = page.locator('.pulse-boot .pulse-boot__set')
      const result = await monitor.evaluate(async (set) => {
        const nextPaint = () => new Promise(requestAnimationFrame)
        let heldAtFull = false
        while (set.isConnected && !set.getAnimations().length) {
          if (set.parentElement?.dataset.progress === '100') heldAtFull = true
          await nextPaint()
        }
        const atZoom = set.parentElement!.dataset.progress
        const [zoom] = set.getAnimations()
        const [fade] = set.parentElement!.getAnimations()
        const glass = set.querySelector('canvas')!
        const wallpaper = document.querySelector<HTMLCanvasElement>('main.desktop > canvas')!
        const { delay = 0, duration } = zoom.effect!.getComputedTiming()

        // Seek the real animation and measure its rendered geometry, even when
        // the browser would normally skip frames during a slow test run.
        fade.pause()
        zoom.pause()
        const sizes = [0, 0.5, 1].map((progress) => {
          zoom.currentTime = delay + Number(duration) * progress
          return glass.getBoundingClientRect().width
        })
        await nextPaint()
        const box = glass.getBoundingClientRect()
        const desk = wallpaper.getBoundingClientRect()
        const style = getComputedStyle(set)
        const [x, y] = style.transformOrigin.split(' ').map(parseFloat)
        const origin = [x / parseFloat(style.width), y / parseFloat(style.height)]
        const [r, g, b] = glass.getContext('2d')!.getImageData(glass.width / 2, glass.height * 0.62, 1, 1).data
        const beamOffset = box.top + box.height * 0.62 - (desk.top + desk.height * 0.62)

        // Hit testing catches a rounded or tilted corner exposing the bezel
        // even if the canvas bounding rectangle covers the entire viewport.
        const covered = [1, innerWidth - 2].every((x) =>
          [1, innerHeight - 2].every((y) => document.elementFromPoint(x, y) === glass),
        )
        fade.currentTime = zoom.currentTime
        fade.play()
        return { heldAtFull, atZoom, sizes, origin, beamOffset, green: g > 200 && g > r && g > b, covered }
      })

      expect(result.heldAtFull).toBe(false)
      expect(result.atZoom).toBe('100')
      const [initial, middle, end] = result.sizes
      expect(middle).toBeGreaterThan(initial * 1.2)
      expect(end).toBeGreaterThan(middle * 1.2)
      expect(result.origin[0]).toBeCloseTo(0.5, 2)
      expect(result.origin[1]).toBeCloseTo(0.62, 2)
      expect(result.green).toBe(true)
      expect(Math.abs(result.beamOffset)).toBeLessThan(2)
      expect(result.covered).toBe(true)

      await expect(monitor).toHaveCount(0)
      await expect(page.locator('main.desktop:not([inert])')).toBeVisible()
      const start = page.locator('.taskbar .start')
      if (hasTouch) await start.tap()
      else await start.click()
      await expect(page.locator('.startMenu')).toBeVisible()
    })
  })
}
