import { test, expect } from '@playwright/test'
import { profile } from '../src/data'

// The browser loads a small entry, then a separate desktop chunk. Block each
// individually on both Vite's development server and the generated site.
for (const [stage, request, destination, frame] of [
  ['entry', /\/(?:src\/main\.tsx|assets\/index-[\w-]+\.js)(?:\?.*)?$/, 'project/2', 'project'],
  ['desktop', /\/(?:src\/mount\.tsx|assets\/mount-[\w-]+\.js)(?:\?.*)?$/, 'work', 'work'],
] as const) {
  test('a missing ' + stage + ' module offers the résumé and retries the original link', async ({ page }) => {
    let interrupted = false
    await page.route(request, route => {
      interrupted = true
      return route.abort('failed')
    })
    const url = '/#/' + destination
    await page.goto(url)
    const message = page.locator('#load-error')
    await expect(message).toBeVisible({ timeout: 15_000 })
    expect(interrupted).toBe(true)
    await expect(page.locator('pulse-loader')).toHaveCount(0)
    await expect(message.getByText('open the résumé')).toHaveAttribute('href', profile.resume)
    await page.unroute(request)
    await message.getByText('Try again').click()
    await expect(page.locator('main:not([inert]) #frame-' + frame + '.active')).toBeVisible({ timeout: 15_000 })
    await expect(page).toHaveURL(url)
  })
}

test.describe('JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false })
  test('initial HTML has the right identity and a direct résumé link', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(profile.name + ' — ' + profile.role)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content', profile.name + ', ' + profile.role + ' in ' + profile.city + '. ' + profile.summary,
    )
    const link = page.getByRole('link', { name: 'Open the résumé PDF' })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', profile.resume)
  })
})
