import { expect, type Page } from '@playwright/test'

// The HTML can finish loading before React's dynamic import. Test app controls
// only once the desktop is interactive. Startup tests deliberately bypass this.
export async function visit(page: Page, url: string) {
  await page.goto(url)
  await expect(page.locator('main.desktop:not([inert])')).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('pulse-loader')).toHaveCount(0)
}
