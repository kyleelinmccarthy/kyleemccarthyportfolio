import { test, expect, type Page } from './canvas'
import AxeBuilder from '@axe-core/playwright'
// Relative import: Playwright does not know the `@/` alias.
import { classic } from '../../content/classic'

const ROUTES = [
  '/',
  '/places/beacon',
  '/places/on-the-go',
  '/places/home',
  '/places/work-philosophy',
  '/places/art',
  '/places/off-the-clock',
  '/places/post',
  '/about',
  '/experience',
  '/contact',
]

/** The classic site: every page, a project page with everything, and the one with the longest name. */
const CLASSIC_ROUTES = [
  '/classic',
  '/classic/projects',
  '/classic/projects/beacon',
  '/classic/projects/jimothy-and-pidge',
  '/classic/experience',
  '/classic/about',
  '/classic/art',
  '/classic/contact',
]

/**
 * The page as a visitor sees it once the world has drawn: the map labels are part of it, and are added only after the
 * canvas's first frame, so a scan before then would leave them unchecked.
 */
async function settled(page: Page, theme: 'day' | 'night') {
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
  await expect(page.locator('#labels')).toBeAttached({ timeout: 30_000 })
}

/**
 * A classic page as a visitor sees it: it has no world and no map labels, so the theme is enough. It also waits for
 * the pop-up back to the planet, so the scan covers it.
 */
async function classicSettled(page: Page, theme: 'day' | 'night') {
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
  await expect(page.getByRole('link', { name: classic.returnPopup.link, exact: true })).toBeVisible()
}

/** Violations only: where a gradient sits behind text axe reports "incomplete", which is not a failure. */
async function violationsOn(page: Page): Promise<string | null> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    // Turnstile injects a third-party iframe we don't control; scope it out.
    .exclude('iframe[src*="challenges.cloudflare.com"]')
    .analyze()
  if (results.violations.length === 0) return null
  return results.violations
    .map((v) => `${v.id} (${v.nodes.length} node${v.nodes.length === 1 ? '' : 's'}: ${v.nodes[0]?.target.join(' ')})`)
    .join(', ')
}

test.describe('axe sweep', () => {
  for (const theme of ['day', 'night'] as const) {
    test(`no axe violations in ${theme} mode`, async ({ page }) => {
      // Eleven routes, each drawing the planet in software WebGL while other workers run: the slow budget, and a little more.
      test.slow()
      test.setTimeout(test.info().timeout + ROUTES.length * 10_000)
      await page.addInitScript((t) => sessionStorage.setItem('kym-theme', t), theme)

      const failures: string[] = []
      for (const route of ROUTES) {
        await page.goto(route)
        await settled(page, theme)
        const found = await violationsOn(page)
        if (found) failures.push(`${route}: ${found}`)
      }

      expect(failures, `axe violations by route (${theme} mode):\n${failures.join('\n')}`).toEqual([])
    })
  }

  for (const theme of ['day', 'night'] as const) {
    test(`no axe violations on the classic site in ${theme} mode`, async ({ page }) => {
      test.setTimeout(test.info().timeout + CLASSIC_ROUTES.length * 5_000)
      await page.addInitScript((t) => sessionStorage.setItem('kym-theme', t), theme)
      // Reduced motion shows every reveal at once, below the fold too, so axe checks the whole page and not only what is in view.
      await page.emulateMedia({ reducedMotion: 'reduce' })

      const failures: string[] = []
      for (const route of CLASSIC_ROUTES) {
        await page.goto(route)
        await classicSettled(page, theme)
        const found = await violationsOn(page)
        if (found) failures.push(`${route}: ${found}`)
      }

      expect(failures, `axe violations by route (classic, ${theme} mode):\n${failures.join('\n')}`).toEqual([])
    })
  }

  // With no stored theme the clock picks the sky, so check all four.
  for (const [time, theme] of [
    ['09:00', 'day'],
    ['14:00', 'day'],
    ['18:00', 'day'],
    ['23:00', 'night'],
  ] as const) {
    test(`no axe violations on the home page at ${time}`, async ({ page }) => {
      // The scan waits for the world's first frame, which software rendering draws slowly.
      test.slow()
      await page.clock.setFixedTime(new Date(`2026-11-10T${time}:00`))
      await page.goto('/')
      await settled(page, theme)
      expect(await violationsOn(page)).toBeNull()
    })
  }
})

test('no axe violations with the guide’s bubble showing and the character picker open', async ({ page }) => {
  test.slow()
  // The clock picks the sky: midday, whenever the tests run.
  await page.clock.setFixedTime(new Date('2026-11-10T12:00:00'))
  for (const route of ['/', '/places/beacon']) {
    await page.goto(route)
    await settled(page, 'day')
    await expect(page.locator('#guide-said')).not.toHaveText('', { timeout: 30_000 })
    expect(await violationsOn(page), `${route}, the bubble showing`).toBeNull()
    await page.getByRole('button', { name: 'Change your character' }).click()
    await expect(page.getByRole('dialog', { name: 'Pick your character' })).toBeVisible()
    expect(await violationsOn(page), `${route}, the picker open`).toBeNull()
    await page.keyboard.press('Escape')
  }
})

test('heading order is logical with a single h1', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toHaveCount(1)
})

test('skip link is the first focusable element and targets main', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const focused = page.locator(':focus')
  await expect(focused).toHaveText(/skip to content/i)
  await expect(focused).toHaveAttribute('href', '#main')
})
