import { expect, test } from '@playwright/test'

for (const [layout, width, height] of [
  ['desktop', 1536, 730],
  ['phone', 390, 844],
] as const) {
  test.describe(layout, () => {
    test.use({ viewport: { width, height }, hasTouch: layout === 'phone' })
    test.beforeEach(async ({ page }) => {
      // Stabilize the tray and TV clocks without freezing animation frames.
      await page.clock.setFixedTime(new Date('2026-12-22T12:34:00Z'))
    })

    for (const [name, route] of [
      ['home', 'home'], ['about', 'about'], ['portfolio', 'work'],
      ['project', 'project/1'], ['contact', 'contact'], ['start', 'desktop'],
    ]) {
      test(name, async ({ page }) => {
        await page.goto('/#/' + route)
        await page.locator('main:not([inert])').waitFor()
        if (name === 'start') await page.locator('.start').click()
        await page.mouse.move(0, 0)
        await page.evaluate(async () => {
          await document.fonts.ready
          await Promise.all(Array.from(document.images)
            .filter(image => image.loading !== 'lazy' && image.getBoundingClientRect().width)
            .map(image => image.decode()))
        })
        // Chrome can round the Start avatar's shadow by one color level.
        // This was reproduced on the original build. No changed pixels are
        // allowed beyond this tiny color tolerance on the Start screen.
        await expect(page).toHaveScreenshot(layout + '-' + name + '.png', {
          threshold: name === 'start' ? 0.005 : 0,
        })
        if (name === 'home') {
          await expect(page.locator('.tvPanel')).toHaveScreenshot(layout + '-tv.png')
          await expect(page.locator('.byline')).toHaveScreenshot(layout + '-profile.png')
        }
      })
    }
  })
}
