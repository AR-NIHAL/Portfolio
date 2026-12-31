import { visit } from './helpers'
import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce', hasTouch: true })

for (const [width, height] of [
  [568, 320],
  [844, 390],
]) {
  test('Start keeps all Network actions accessible at ' + width + '×' + height, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await visit(page, '/#/desktop')
    await page.locator('.start').tap()
    const menu = page.locator('.startMenu')
    await menu.getByRole('button', { name: /^Network/ }).tap()
    const network = menu.locator('.nested')
    const launch = network.getByRole('button', { name: 'Network', exact: true })
    await expect(launch).toBeInViewport({ ratio: 1 })
    await expect(network.getByRole('link').last()).toBeInViewport({ ratio: 1 })
    await launch.tap()
    await expect(page.getByRole('heading', { name: 'Network connections' })).toBeInViewport()
  })
}

test('phone dialogs show their actions without scrolling before and after rotation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  for (const id of ['resume', 'info', 'shutdown']) {
    await visit(page, '/#/' + id)
    const dialog = page.locator('#frame-' + id + ' .systemDialog')
    for (const [width, height] of [
      [320, 568],
      [568, 320],
      [320, 568],
    ]) {
      await page.setViewportSize({ width, height })
      await expect(dialog.locator('footer .xpButton').first()).toBeInViewport({ ratio: 1 })
      await expect.poll(() => dialog.evaluate((node) => node.scrollHeight - node.clientHeight)).toBe(0)
    }
    await dialog.locator('footer .xpButton').last().tap()
    await expect(dialog).toBeHidden()
  }
})

test('phone status bars wrap long availability text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  for (const id of ['home', 'about']) {
    await visit(page, '/#/' + id)
    const message = page.locator('#frame-' + id + ' .status span').last()
    await expect(message).toBeInViewport({ ratio: 1 })
    await expect.poll(() => message.evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0)
  }
})

test('Home stays within its frame across phone and tablet rotations', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await visit(page, '/#/home')
  const home = page.locator('.homeScroll')
  await expect(home).toBeVisible()
  await page.evaluate(async () => { await document.fonts.ready })
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1024, 768], [390, 844]]) {
    await page.setViewportSize({ width, height })
    // A viewport change can arrive before React applies the resized frame.
    // Measure once layout has painted and report the exact failing size.
    await expect.poll(() => home.evaluate(async el => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return [innerWidth, innerHeight, el.scrollWidth - el.clientWidth]
    }), { message: 'Home must fit at ' + width + '×' + height, timeout: 15_000 }).toEqual([width, height, 0])
  }
})
