import { visit } from './helpers'
import { expect, test } from '@playwright/test'
import { projects } from '../src/data'

test.use({ reducedMotion: 'reduce', viewport: { width: 1440, height: 860 } })

test('Portfolio selects projects, sorts Details and opens the selected project by keyboard', async ({
  page,
}) => {
  await visit(page, '/#/work')
  const folder = page.getByRole('dialog', { name: 'Portfolio', exact: true })
  const listing = folder.getByRole('group', { name: 'Projects' })
  const controls = folder.getByRole('group', { name: 'Portfolio view' })
  const tiles = listing.getByRole('button')
  await expect(tiles).toHaveCount(projects.length)
  await tiles.first().click()
  await page.keyboard.press('ArrowRight')
  await expect(tiles.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await expect(folder.getByText(projects[1].description)).toBeVisible()

  await controls.getByRole('button', { name: 'Details' }).click()
  const sortName = listing.getByRole('button', { name: /^Name/ })
  const rows = listing.locator('button[aria-pressed]')
  const sorted = [...projects].sort((a, b) => a.title.localeCompare(b.title))
  await expect(rows.nth(2)).toContainText(projects[2].type)
  await sortName.click()
  await expect(rows.first()).toContainText(sorted[0].title)
  await sortName.click()
  await expect(rows.first()).toContainText(sorted[sorted.length - 1].title)
  await listing.getByRole('button', { pressed: true }).press('Enter')
  await expect(page).toHaveURL('/#/project/' + projects[1].id)
  await expect(page.getByRole('heading', { name: projects[1].title })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/#\/work$/)
  await expect(controls.getByRole('button', { name: 'Details' })).toHaveAttribute('aria-pressed', 'true')
})

test('Project reader navigates sections, loads the next project and opens Contact', async ({ page }) => {
  await visit(page, '/#/work')
  const exam = projects.find(p => p.id === 1)!
  await page.getByRole('group', { name: 'Projects' }).getByRole('button', { name: exam.title }).dblclick()
  await expect(page).toHaveURL(/#\/project\/1$/)
  const source = page.getByRole('link', { name: 'View on GitHub' })
  await expect(source).toHaveAttribute('href', 'https://github.com/AR-NIHAL/Online-Exam-Evaluator')
  const sections = page.getByRole('navigation', { name: 'Project sections' })
  const chapter = sections.getByRole('button', { name: 'Workflow' })
  await chapter.click()
  await expect(chapter).toHaveAttribute('aria-current', 'location')
  await expect(page.getByRole('figure')).toBeInViewport()
  await sections.getByRole('button', { name: 'Tools' }).click()
  await expect(page.getByRole('heading', { name: 'Technologies' })).toBeInViewport()
  await expect(page.getByText('MySQL', { exact: true })).toBeVisible()
  const next = projects[(projects.findIndex(p => p.id === 1) + 1) % projects.length]
  await page.getByRole('button', { name: /^Next ·/ }).click()
  await expect(page).toHaveURL('/#/project/' + next.id)
  await expect(page.getByRole('heading', { name: next.title })).toBeInViewport()
  await expect(sections.getByRole('button', { name: 'Intro' })).toHaveAttribute('aria-current', 'location')
  // The BMI project keeps this public link even after the editor reorders entries.
  await visit(page, '/#/project/2')
  await expect(source).toHaveAttribute('href', 'https://github.com/AR-NIHAL/BmiCalculator')
  await expect(page.getByText('Jetpack Compose', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Get in touch' }).click()
  await expect(page.getByRole('dialog', { name: 'Contact' })).toBeVisible()
})

test('SpaGreen entries show implementation work without a source repository', async ({ page }) => {
  const reader = page.locator('#frame-project')
  const implemented = [[3, 'WhatsApp Marketing Automation'], [4, 'Social Media Marketing'], [5, 'Point of Sale']] as const
  for (const [id, title] of implemented) {
    await visit(page, '/#/project/' + id)
    await expect(reader.getByRole('heading', { name: title, exact: true })).toBeVisible()
    await expect(reader.getByText('My role at SpaGreen Creative')).toBeVisible()
    await expect(reader.getByRole('link', { name: 'View on GitHub' })).toHaveCount(0)
    const next = projects[(projects.findIndex(p => p.id === id) + 1) % projects.length]
    await reader.getByRole('button', { name: /^Next ·/ }).click()
    await expect(page).toHaveURL('/#/project/' + next.id)
  }
})

test.describe('Touch navigation', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('a single tap opens a project and its section links work on a phone', async ({ page }) => {
    await visit(page, '/#/work')
    const projectsList = page.getByRole('group', { name: 'Projects' })
    await projectsList.getByRole('button').last().tap()
    await expect(page).toHaveURL('/#/project/' + projects[projects.length - 1].id)
    const sections = page.getByRole('navigation', { name: 'Project sections' })
    for (const name of ['Workflow', 'Tools', 'Intro']) {
      const button = sections.getByRole('button', { name })
      await button.tap()
      await expect(button).toHaveAttribute('aria-current', 'location')
    }
    await expect(page.getByRole('heading', { name: projects[projects.length - 1].title })).toBeInViewport()
  })
})
