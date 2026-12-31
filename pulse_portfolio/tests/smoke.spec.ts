import { test, expect } from '@playwright/test'
import { profile, projects } from '../src/data'
import { visit } from './helpers'

for (const [label, width, height, touch] of [
  ['desktop', 1440, 850, false],
  ['phone', 390, 844, true],
] as const) {
  test.describe(label, () => {
    test.use({
      viewport: { width, height },
      hasTouch: touch,
      deviceScaleFactor: touch ? 2 : 1,
      isMobile: touch && process.env.BROWSER_CHANNEL !== 'firefox',
      reducedMotion: 'reduce',
    })

    test('Home photos, TV, project and browser history work together', async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('response', response => {
        if (response.status() >= 400) errors.push(response.status() + ' ' + response.url())
      })
      await visit(page, '/')
      const home = page.locator('#frame-home')
      await expect(home.getByRole('heading', { level: 1 })).toHaveText(profile.name)
      const tv = home.locator('.tvGlass img')
      await expect(tv).toHaveAttribute('src', profile.tvPhoto)
      await tv.evaluate((image: HTMLImageElement) => image.decode())
      const avatar = home.locator('.byline .avatar')
      await expect(avatar).toHaveCSS('background-image', /url\(/)
      const portrait = await avatar.evaluate(async el => {
        const image = new Image()
        image.src = getComputedStyle(el).backgroundImage.split('"')[1]
        await image.decode()
        return new URL(image.src).pathname
      })
      expect(portrait).toBe(profile.portrait)
      const press = async (name: string) => {
        const button = home.getByRole('button', { name, exact: true })
        if (touch) await button.tap()
        else await button.click()
      }
      await press('Next channel')
      await expect(tv).toHaveAttribute('src', projects[0].image)
      await press('First channel')
      await expect(tv).toHaveAttribute('src', profile.tvPhoto)

      await press('View the work')
      await expect(page.locator('#frame-work.active')).toBeVisible()
      await page.goBack()
      await expect(page.locator('#frame-home.active')).toBeVisible()
      await page.goForward()
      await expect(page.locator('#frame-work.active')).toBeVisible()
      const tile = page.locator('.folder-item').first()
      if (touch) await tile.tap()
      else await tile.dblclick()
      await expect(page).toHaveURL('/#/project/' + projects[0].id)
      await expect(page.locator('#frame-project h1')).toHaveText(projects[0].title)
      await page.goBack()
      await expect(page.locator('#frame-work.active')).toBeVisible()
      await page.goForward()
      await expect(page.locator('#frame-project.active')).toBeVisible()
      await expect(page.locator('#frame-project')).toHaveCount(1)
      expect(errors).toEqual([])
    })

    test('blocking storage still allows Home, preferences and language controls', async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      await page.addInitScript(() => {
        Object.defineProperty(window, 'localStorage', {
          get() { throw new DOMException('Storage blocked', 'SecurityError') },
        })
      })
      await visit(page, '/')
      const check = page.getByRole('checkbox', { name: /Show Home/ })
      await expect(check).toBeChecked()
      await check.uncheck()
      await expect(check).not.toBeChecked()
      await page.getByLabel('Desktop language').click()
      await page.getByText(/বাংলা/).click()
      await expect(page.locator('.shortcuts')).toContainText('পোর্টফোলিও')
      expect(errors).toEqual([])
    })
  })
}

test('saved preferences survive a reload and explicit links take priority', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit(page, '/')
  await page.getByRole('checkbox', { name: /Show Home/ }).uncheck()
  await page.getByLabel('Desktop language').click()
  await page.getByText(/বাংলা/).click()
  await page.reload()
  await expect(page.locator('main:not([inert])')).toBeVisible()
  await expect(page.locator('.frame')).toHaveCount(0)
  await expect(page.locator('.shortcuts')).toContainText('পোর্টফোলিও')
  await page.goto('/#/home')
  await expect(page.locator('#frame-home.active')).toBeVisible()
  await page.goBack()
  await expect(page.locator('.frame:visible')).toHaveCount(0)
  await page.goForward()
  await expect(page.locator('#frame-home.active')).toBeVisible()
})
