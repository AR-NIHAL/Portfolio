import { visit } from './helpers'
import { readFile } from 'node:fs/promises'
import { expect, test, type Locator } from '@playwright/test'

// Keep these expectations independent of the app's profile data so a
// placeholder or a mismatched contact target cannot pass by definition.
const name = 'Ashikur Rahman Nihal'
const role = 'Software Implementation Engineer'

async function checkSocials(frame: Locator) {
  const links = frame.locator('.socials')
  await expect(links.getByRole('link')).toHaveCount(2)
  await expect(links.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/arnihal/',
  )
  await expect(links.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/AR-NIHAL')
}

test.use({ reducedMotion: 'reduce' })

test('Home, About Me and the PDF prompt lead to the same professional profile', async ({ page }) => {
  await visit(page, '/#/home')
  const home = page.locator('#frame-home')
  await expect(home.locator('h1')).toHaveText(name)
  await expect(home.locator('.heroRole')).toHaveText(role)
  await checkSocials(home)
  await home.locator('.byline').click()

  const about = page.locator('#frame-about')
  await expect(about.locator('h1')).toHaveText(name)
  await expect(about.locator('.identity')).toContainText(role)
  await expect(about.locator('.facts')).toContainText('Khilkhet, Dhaka')
  await expect(about.locator('.organization')).toHaveText([
    'SpaGreen Creative',
    'Bondstein Technologies Limited',
    'Green University of Bangladesh',
    'Uttara High School & College',
  ])
  await expect(about).toContainText('Mobile Application Developer Intern')
  await expect(about).toContainText('B.Sc. in Computer Science & Engineering')
  await expect(about).toContainText('Kotlin')
  await checkSocials(about)

  const download = about.getByRole('link', { name: 'Download resume' })
  await expect(download).toHaveAttribute('download', 'Ashikur-Rahman-Nihal-Resume.pdf')
  await expect(download).toHaveAttribute('href', '/resume.pdf')
  const url = await download.evaluate((link: HTMLAnchorElement) => link.href)
  const response = await page.request.get(url)
  await expect(response).toBeOK()
  expect(response.headers()['content-type']).toContain('application/pdf')
  expect((await response.body()).equals(await readFile('public/resume.pdf'))).toBe(true)

  await page.locator('.shortcut[data-id="resume"]').click()
  const prompt = page.locator('#frame-resume')
  await expect(prompt.getByLabel('Open PDF')).toBeChecked()
  const open = prompt.getByRole('link', { name: 'OK' })
  await expect(open).toHaveAttribute('target', '_blank')
  expect(await open.evaluate((link: HTMLAnchorElement) => link.href)).toBe(url)
})

test.describe('phone', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test('Contact and Network show the CV contact details with actionable links', async ({ page }) => {
    await visit(page, '/#/desktop')
    for (const id of ['contact', 'network']) {
      await page.locator(`.shortcut[data-id="${id}"]`).tap()
      const frame = page.locator('#frame-' + id)
      await expect(frame).toBeVisible()
      const email = frame.getByRole('link', { name: 'arnihal.cs@gmail.com' })
      const phone = frame.getByRole('link', { name: '01715329376' })
      await expect(email).toBeInViewport()
      await expect(email).toHaveAttribute('href', 'mailto:arnihal.cs@gmail.com')
      await expect(phone).toBeInViewport()
      await expect(phone).toHaveAttribute('href', 'tel:+8801715329376')
      await checkSocials(frame)
      await frame.getByRole('button', { name: 'Minimize' }).tap()
    }
  })
})
