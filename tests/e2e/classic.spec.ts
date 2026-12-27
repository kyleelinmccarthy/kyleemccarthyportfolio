import { test, expect, type Page } from './canvas'
// Relative imports: Playwright does not know the `@/` alias.
import { classic } from '../../content/classic'
import { PHONE_WIDTH } from '../../lib/world/quality'

/** Every page of the classic site, then project pages: one with everything, one with a long name, one with no hero. */
const PAGES = classic.pages.map((p) => p.path)
const PROJECTS = ['/classic/projects/beacon', '/classic/projects/jimothy-and-pidge', '/classic/projects/onboarding']

/** The entry line, as the phone menu's one link reads it. */
const LINE = `${classic.entry.before}${classic.entry.link}${classic.entry.after}`

const isPhone = (page: Page) => (page.viewportSize()?.width ?? Infinity) <= PHONE_WIDTH

/**
 * The planet's way into the classic site from a page other than home: the corner line's "here" on a wide screen,
 * the item in the phone menu on a phone (the menu is opened first).
 */
async function entryLink(page: Page) {
  if (!isPhone(page)) return page.getByRole('link', { name: classic.entry.link, exact: true })
  const nav = page.getByRole('navigation', { name: 'Main' })
  await nav.locator('summary').click()
  return nav.locator('.profile-menu-phone').getByRole('link', { name: LINE, exact: true })
}

/** The way back to the planet, in the pop-up. */
const explore = (page: Page) => page.getByRole('link', { name: classic.returnPopup.link, exact: true })

/** On a local production build the /_vercel/... scripts 404; that is expected off Vercel (see security.spec.ts). */
const offVercel = (text: string) => text.includes('/_vercel/')

test.describe('the classic pages', () => {
  test('each renders with one h1, and never loads the planet', async ({ page }) => {
    test.slow()
    const requested: string[] = []
    const threeChunks: string[] = []
    page.on('request', (request) => requested.push(request.url()))
    page.on('response', async (response) => {
      if (!response.url().includes('/_next/static/chunks/')) return
      const body = await response.text().catch(() => '')
      if (body.includes('WebGLRenderer')) threeChunks.push(response.url())
    })

    for (const path of [...PAGES, ...PROJECTS]) {
      const response = await page.goto(path)
      expect(response?.status(), path).toBe(200)
      await expect(page.locator('h1'), path).toHaveCount(1)
      await expect(page.locator('canvas'), path).toHaveCount(0)
    }

    expect(requested.filter((url) => /three|react-three|WorldCanvas/.test(url))).toEqual([])
    expect(threeChunks).toEqual([])
  })

  test('with nothing stored, the classic site starts at night while the planet follows the clock', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-11-10T12:00:00'))
    await page.goto('/classic')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'night')
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'day')
  })

  test('unknown classic addresses get the classic 404, and the planet keeps its own', async ({ page }) => {
    for (const path of ['/classic/projects/nope', '/classic/nope']) {
      const response = await page.goto(path)
      expect(response?.status(), path).toBe(404)
      await expect(page.getByRole('heading', { level: 1 }), path).toHaveText(classic.copy.notFoundTitle)
      await expect(page.locator('[data-site="classic"]'), path).toHaveCount(1)
    }
    const response = await page.goto('/places/nope')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nowhere on this planet')
    await expect(page.locator('[data-site="classic"]')).toHaveCount(0)
  })

  test('the contact form sends, and says so', async ({ page }) => {
    // Turnstile's widget is stubbed and the send answered here, as contact.spec.ts does: no third-party script, no real email.
    await page.addInitScript(() => {
      Object.assign(window, {
        turnstile: {
          render: (_el: HTMLElement, opts: { callback: (token: string) => void }) => {
            opts.callback('test-token')
            return 'widget-1'
          },
          reset: () => {},
          remove: () => {},
        },
      })
    })
    let sent: Record<string, unknown> | null = null
    await page.route('**/api/contact', async (route) => {
      sent = route.request().postDataJSON()
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, message: 'Sent.' }) })
    })

    await page.goto('/classic/contact')
    await page.getByLabel('Name').fill('Jane Founder')
    await page.getByLabel('Email').fill('jane@acme.com')
    await page.getByLabel('Message').fill('I would love to talk about an advisory engagement soon.')
    await page.getByRole('button', { name: 'Send' }).click()

    await expect(page.getByText(classic.copy.formSent)).toBeVisible()
    expect(sent).toMatchObject({ name: 'Jane Founder', email: 'jane@acme.com', turnstileToken: 'test-token' })
  })

  for (const path of ['/classic', '/classic/contact']) {
    test(`nothing on ${path} is blocked by the content security policy`, async ({ page }) => {
      const blocked: string[] = []
      await page.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (event) => {
          console.error(`CSP violation: ${event.violatedDirective} blocked ${event.blockedURI}`)
        })
      })
      page.on('console', (message) => {
        const text = message.text()
        if (/Content Security Policy|CSP violation/i.test(text) && !offVercel(text)) blocked.push(text)
      })
      await page.goto(path)
      // Past the pop-up's arrival, so its script has run too.
      await expect(explore(page)).toBeVisible()
      await page.waitForTimeout(1000)
      expect(blocked).toEqual([])
    })
  }
})

test.describe('between the planet and the classic site', () => {
  test('from a place, "here" lands on its classic page, and the pop-up leads back to the place', async ({ page }) => {
    await page.goto('/places/beacon')
    const here = await entryLink(page)
    await expect(here).toHaveAttribute('href', '/classic/projects/beacon')
    await here.click()
    await expect(page).toHaveURL('/classic/projects/beacon')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Beacon')

    // The pop-up waits its moment before it shows.
    await expect(explore(page)).toHaveCount(0)
    await expect(explore(page)).toBeVisible({ timeout: classic.returnPopup.delayMs + 5000 })
    await explore(page).click()
    await expect(page).toHaveURL('/places/beacon')
  })

  test('closing the pop-up keeps it closed for the visit', async ({ page }) => {
    await page.goto('/classic')
    await expect(explore(page)).toBeVisible()
    await page.getByRole('button', { name: classic.returnPopup.close, exact: true }).click()
    await expect(explore(page)).toHaveCount(0)
    await page.reload()
    await page.waitForTimeout(classic.returnPopup.delayMs + 1000)
    await expect(explore(page)).toHaveCount(0)
    // The way back never depends on the pop-up: the nav and footer keep theirs.
    await expect(page.getByRole('link', { name: classic.copy.interactive }).first()).toBeAttached()
  })

  test('on the home page a first-time visitor finds the line in her greeting, then under the headline once it closes', async ({ page }) => {
    await page.goto('/')
    const bubble = page.locator('#guide-bubble[data-greeting]')
    await expect(bubble).toBeVisible()
    const here = page.getByRole('link', { name: classic.entry.link, exact: true })
    // One at a time, and the home page has no corner line.
    await expect(here).toHaveCount(1)
    await expect(bubble.getByRole('link', { name: classic.entry.link, exact: true })).toBeInViewport({ ratio: 1 })
    await expect(here.locator('xpath=..')).toHaveText(LINE)
    await expect(here).toHaveAttribute('href', '/classic')
    await page.getByRole('button', { name: /explore/i }).click()
    await expect(page.locator('.hud-classic')).toBeVisible()
    await expect(here).toHaveCount(1)
    await expect(page.locator('.hud-classic').getByRole('link', { name: classic.entry.link, exact: true })).toHaveAttribute('href', '/classic')
  })

  test('on a phone a first-time visitor finds the line in her greeting, then under the headline once it closes', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'The phone layout.')
    // The device's own size, then a short phone like most phone browsers.
    for (const size of [null, { width: 390, height: 700 }]) {
      if (size) await page.setViewportSize(size)
      await page.goto('/')
      await page.evaluate(() => sessionStorage.clear())
      await page.reload()
      const where = size ? `${size.width}×${size.height}` : 'device size'
      const bubble = page.locator('#guide-bubble[data-greeting]')
      await expect(bubble, where).toBeVisible()
      const here = page.getByRole('link', { name: classic.entry.link, exact: true })
      await expect(here, where).toHaveCount(1)
      await expect(bubble.getByRole('link', { name: classic.entry.link, exact: true }), where).toBeInViewport({ ratio: 1 })
      await expect(here).toHaveAttribute('href', '/classic')
      await page.getByRole('button', { name: /explore/i }).click()
      await expect(page.locator('.hud-classic'), where).toBeVisible()
      await expect(page.locator('.hud-classic').getByRole('link', { name: classic.entry.link, exact: true })).toHaveAttribute('href', '/classic')
    }
  })

  test('on a phone the home line shows too, clear of the controls and the greeting', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'The phone layout.')
    // Already greeted this visit: on a phone the line rides in her greeting while it is open (the test above).
    await page.addInitScript(() => sessionStorage.setItem('kym-guide-greeted', '1'))
    // The device's own size, then the narrowest phone the site is laid out for.
    for (const size of [null, { width: 360, height: 780 }]) {
      if (size) await page.setViewportSize(size)
      await page.goto('/')
      const here = page.getByRole('link', { name: classic.entry.link, exact: true })
      await expect(here).toBeVisible()
      const line = here.locator('xpath=..')
      await expect(line).toHaveText(LINE)
      await expect(here).toHaveAttribute('href', '/classic')

      const where = size ? `${size.width}px wide` : 'device size'
      const problems = await line.evaluate((el) => {
        const mine = el.getBoundingClientRect()
        const found: string[] = []
        if (mine.left < 0 || mine.right > window.innerWidth) found.push('off the screen')
        for (const selector of ['nav[aria-label="Main"]', '.hud-hello']) {
          for (const other of document.querySelectorAll(selector)) {
            const r = other.getBoundingClientRect()
            if (r.width === 0 || r.height === 0) continue
            if (r.left < mine.right && mine.left < r.right && r.top < mine.bottom && mine.top < r.bottom) found.push(selector)
          }
        }
        return found
      })
      expect(problems, where).toEqual([])
    }
  })

  test('without WebGL the line is offered over the picture', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null
    })
    await page.goto('/')
    await expect(page.getByTestId('world-poster')).toBeVisible()
    const card = page.locator('.classic-poster')
    await expect(card).toBeVisible()
    await expect(card.getByRole('link', { name: classic.entry.link, exact: true })).toHaveAttribute('href', '/classic')
    await expect(card).toHaveText(LINE)
  })

  test('with the world drawing, the picture carries no card', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('[data-quality] canvas')).toBeVisible({ timeout: 15000 })
    await expect(page.locator('.classic-poster')).toHaveCount(0)
  })
})

test.describe('the corner line on a wide screen', () => {
  for (const path of ['/places/beacon', '/about']) {
    test(`on ${path} it overlaps nothing else in the frame`, async ({ page }, info) => {
      test.skip(info.project.name !== 'chromium', 'A wide-screen layout check.')
      // The size the brief names, and a narrow window, where the tour bar reaches under the line.
      for (const width of [1280, 900]) {
        await page.setViewportSize({ width, height: 800 })
        await page.goto(path)
        // The readout is filled in once the world is up; until then it has no size to collide with.
        await expect(page.locator('#view-readout')).not.toBeEmpty({ timeout: 30_000 })
        const corner = page.getByRole('link', { name: classic.entry.link, exact: true }).locator('xpath=..')
        await expect(corner).toBeVisible()
        await expect(corner).toHaveText(LINE)

        const overlaps = await corner.evaluate((line) => {
          const mine = line.getBoundingClientRect()
          const others = ['nav[aria-label="Main"]', '#view-readout', '.tour-bar', '.legend', '.place-sheet', '.profile-panel', '.guide-dock > *']
          const hits: string[] = []
          for (const selector of others) {
            for (const el of document.querySelectorAll(selector)) {
              const r = el.getBoundingClientRect()
              if (r.width === 0 || r.height === 0) continue
              if (r.left < mine.right && mine.left < r.right && r.top < mine.bottom && mine.top < r.bottom) hits.push(selector)
            }
          }
          return hits
        })
        expect(overlaps, `${width}px wide`).toEqual([])
      }
    })
  }
})

test.describe('on a phone', () => {
  test('the menu opens and reaches Contact', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'The phone menu.')
    await page.goto('/classic')
    const menu = page.getByRole('navigation', { name: 'Main' }).locator('details')
    await menu.locator('summary').click()
    await menu.getByRole('link', { name: 'Contact', exact: true }).click()
    await expect(page).toHaveURL('/classic/contact')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('nothing scrolls sideways on a 360px-wide phone', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'The phone layout.')
    test.slow()
    await page.setViewportSize({ width: 360, height: 780 })
    const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    for (const path of [...PAGES, ...PROJECTS]) {
      await page.goto(path)
      // With the pop-up in, so its slide is part of the check.
      await expect(explore(page)).toBeVisible()
      expect(await sideways(), path).toBeLessThanOrEqual(0)
    }
    // And with the menu open.
    await page.goto('/classic/projects/jimothy-and-pidge')
    await page.getByRole('navigation', { name: 'Main' }).locator('summary').click()
    expect(await sideways(), 'menu open').toBeLessThanOrEqual(0)
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('every page is whole: no reveal is left hidden', async ({ page }) => {
    await page.goto('/classic/projects')
    const firstCard = page.locator('main a[href^="/classic/projects/"]').first()
    await expect(firstCard).toBeVisible()
    expect(await firstCard.evaluate((el) => getComputedStyle(el.closest('[data-reveal]') ?? el).opacity)).toBe('1')

    test.slow()
    for (const path of [...PAGES, ...PROJECTS]) {
      // The markup is all this checks: the art page's many pictures need not finish loading.
      await page.goto(path, { waitUntil: 'domcontentloaded' })
      await expect(page.locator('h1'), path).toBeVisible()
      const hidden = await page.locator('[data-reveal]').evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== '1').length)
      expect(hidden, path).toBe(0)
    }
  })

  test('the phone menu still opens', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'The phone menu.')
    await page.goto('/classic')
    const menu = page.getByRole('navigation', { name: 'Main' }).locator('details')
    await menu.locator('summary').click()
    await expect(menu.getByRole('link', { name: 'Contact', exact: true })).toBeVisible()
  })
})
