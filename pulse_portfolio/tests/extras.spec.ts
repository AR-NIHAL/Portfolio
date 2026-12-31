import { visit } from './helpers'
import { expect, test, type Locator, type Page } from '@playwright/test'

test('Winamp plays generated audio, seeks, switches tracks and shares desktop volume', async ({ page }) => {
  await visit(page, '/#/winamp')
  const player = page.getByRole('dialog', { name: 'Winamp' })
  const seek = player.getByRole('slider', { name: 'Seek' })
  const volume = player.getByRole('slider', { name: 'Player volume' })
  const button = (name: string) => player.getByRole('button', { name, exact: true })
  const canPlay = await page.evaluate(() => typeof AudioContext === 'function')
  await button('Play').click()
  if (!canPlay) {
    // Windows Playwright WebKit ships without the Web Audio API. Require a
    // visible fallback and no simulated playback in unsupported engines.
    test
      .info()
      .annotations.push({ type: 'audio', description: 'No Web Audio API, checked unavailable state' })
    await expect(player.locator('.amp-info')).toContainText('Audio unavailable')
    await expect(seek).toHaveValue('0')
    await button('Close').click()
    await expect(player).toHaveCount(0)
    return
  }
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(0.15)
  // The spectrum reads the live Web Audio analyser, independently of the timer.
  await expect
    .poll(() =>
      player.locator('canvas').evaluate((node: HTMLCanvasElement) =>
        node
          .getContext('2d')!
          .getImageData(0, 0, node.width, node.height)
          .data.some((v) => v > 0),
      ),
    )
    .toBe(true)
  await button('Pause').click()
  await seek.fill('7')
  await expect(player.locator('.amp-meter')).toHaveText('00:07')
  await button('Repeat').click()
  await expect(button('Repeat')).toHaveAttribute('aria-pressed', 'true')
  await button('Next track').click()
  await expect(player.locator('.amp-info')).toContainText('Jump drive')
  await button('Previous track').click()
  await expect(player.locator('.amp-info')).toContainText('Night bus')
  await player.getByRole('button', { name: /Sleep mode/ }).click()
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(0)
  await volume.fill('34')
  await page.getByRole('button', { name: 'Volume', exact: true }).click()
  await expect(page.getByRole('slider', { name: 'Set volume' })).toHaveValue('34')
  await page.getByRole('checkbox', { name: 'Mute' }).check()
  await expect(volume).toHaveValue('0')
  await button('Stop').click()
  await expect(seek).toHaveValue('0')
  await button('Close').click()
  await expect(player).toHaveCount(0)
})

async function openSaver(page: Page) {
  await page.getByRole('button', { name: 'start', exact: true }).click()
  await page.getByRole('button', { name: /Accessories/ }).click()
  await page.getByRole('button', { name: 'Screen Saver XP' }).click()
  const screen = page.locator('canvas.xp-stars')
  await expect(screen).toBeVisible()
  await expect
    .poll(() =>
      screen.evaluate((node: HTMLCanvasElement) => node.width === innerWidth && node.height === innerHeight),
    )
    .toBe(true)
}

test('screensaver exits on a key or mouse movement without losing the active window', async ({ page }) => {
  await visit(page, '/#/winamp')
  const player = page.getByRole('dialog', { name: 'Winamp' })
  await openSaver(page)
  await page.keyboard.press('Escape')
  await expect(page.locator('.xp-stars')).toHaveCount(0)
  await expect(player).toBeFocused()
  await openSaver(page)
  await page.mouse.move(15, 15)
  await expect(page.locator('.xp-stars')).toHaveCount(0)
  await expect(player).toBeFocused()
  await expect(page).toHaveURL(/#\/winamp$/)
})

// Check the rendered ship position instead of modifying the game state.
function shipPosition(screen: Locator) {
  return screen.evaluate((canvas: HTMLCanvasElement) => {
    const { width, height } = canvas
    const row = canvas.getContext('2d')!.getImageData(0, height - 32, width, 1).data
    for (let i = 0; i < row.length; i += 4) {
      if (row[i] < 160 && row[i + 1] > 220 && row[i + 2] > 210) return i / 4 / width
    }
    return 1
  })
}

test('Boss Rush accepts keyboard movement and pauses on minimize', async ({ page }) => {
  await visit(page, '/#/arcade')
  const game = page.getByRole('dialog', { name: 'Boss Rush XP' })
  await game.getByRole('button', { name: 'Start game' }).click()
  await page.keyboard.down('ArrowLeft')
  await expect.poll(() => shipPosition(game.locator('canvas'))).toBeLessThan(0.3)
  await page.keyboard.up('ArrowLeft')
  await game.getByRole('button', { name: 'Minimize' }).click()
  await expect(game).toBeHidden()
  await page.getByRole('button', { name: 'Boss Rush XP' }).click()
  await expect(game.getByText('Paused', { exact: true })).toBeVisible()
  await game.getByRole('button', { name: 'Resume' }).click()
  await expect(game.getByRole('button', { name: 'Pause' })).toBeVisible()
  await page.keyboard.press('Space')
  await expect(game.getByRole('button', { name: 'Resume' })).toBeVisible()
})

test.describe('touch controls', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('tapping the game steers the ship on a phone', async ({ page }) => {
    await visit(page, '/#/arcade')
    const game = page.getByRole('dialog', { name: 'Boss Rush XP' })
    await game.getByRole('button', { name: 'Start game' }).tap()
    const screen = game.locator('canvas')
    await screen.tap({ position: { x: 64, y: 280 } })
    await expect.poll(() => shipPosition(screen)).toBeLessThan(0.3)
    await game.getByRole('button', { name: 'Pause' }).tap()
    await expect(game.getByRole('button', { name: 'Resume' })).toBeVisible()
  })
})
