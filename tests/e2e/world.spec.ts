import { test, expect, type Page } from '@playwright/test'

/**
 * On a local production build the two /_vercel/... scripts 404 and log console
 * errors; that is expected off Vercel. Nothing else is excused.
 */
const offVercel = (text: string) => text.includes('/_vercel/')

function watchForErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && !offVercel(`${m.text()} ${m.location().url}`)) errors.push(`${m.text()} (${m.location().url})`)
  })
  return errors
}

test('the planet renders without errors', async ({ page }) => {
  const errors = watchForErrors(page)
  await page.goto('/')
  await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 })
  await page.waitForTimeout(3000)
  await page.goto('/places/beacon')
  await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 })
  await page.waitForTimeout(3000)
  expect(errors).toEqual([])
})

test('once the canvas runs it replaces the picture and is hidden from assistive technology', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 })
  await expect(page.getByTestId('world-poster')).toHaveCount(0)
  await expect(page.locator('canvas').locator('xpath=ancestor-or-self::*[@aria-hidden="true"]')).not.toHaveCount(0)
})

test('the canvas paints a sky, not a black screen', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-10T14:00:00'))
  await page.goto('/')
  await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 })
  await page.waitForTimeout(1500)
  // Sample the top and bottom of the drawn sky from a screenshot of the canvas alone.
  const shot = await page.locator('canvas').screenshot()
  const pixels = await page.evaluate(async (png) => {
    const image = new Image()
    image.src = `data:image/png;base64,${png}`
    await image.decode()
    const c = document.createElement('canvas')
    c.width = image.width
    c.height = image.height
    const ctx = c.getContext('2d')!
    ctx.drawImage(image, 0, 0)
    const at = (y: number) => Array.from(ctx.getImageData(Math.floor(image.width * 0.2), Math.floor(image.height * y), 1, 1).data)
    return { top: at(0.03), bottom: at(0.97) }
  }, shot.toString('base64'))
  // Afternoon: a blue zenith over a pale horizon.
  const [tr, tg, tb] = pixels.top
  const [br, bg, bb] = pixels.bottom
  expect(tb).toBeGreaterThan(200)
  expect(tr).toBeLessThan(tb)
  expect(br + bg + bb).toBeGreaterThan(tr + tg + tb)
})

test('clicks pass through empty sky to the canvas while the controls still work', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 })
  const viewport = page.viewportSize()!
  const hit = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)?.tagName ?? null,
    [Math.round(viewport.width / 2), Math.round(viewport.height / 2)],
  )
  expect(hit).toBe('CANVAS')
  await page.getByRole('button', { name: 'Index' }).click()
  await expect(page.locator('#index')).toBeVisible()
})

/** The canvas's wrapper, which reports what the camera rig is doing. */
const rig = (page: Page) => page.locator('[data-rig-mode]')

/** Records every mode the rig reports from the page's first moment, so a passing one is not missed. */
async function recordRigModes(page: Page) {
  await page.addInitScript(() => {
    const seen: string[] = ((window as unknown as { rigModes: string[] }).rigModes = [])
    new MutationObserver((records) => {
      for (const r of records) seen.push((r.target as Element).getAttribute('data-rig-mode') ?? '')
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-rig-mode'] })
  })
  return () => page.evaluate(() => (window as unknown as { rigModes: string[] }).rigModes)
}

test('an island link turns the planet to it and leaves it in orbit', async ({ page }) => {
  const errors = watchForErrors(page)
  const modes = await recordRigModes(page)
  await page.goto('/?district=frenzy')
  await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 })
  await expect.poll(async () => (await modes()).at(-1), { timeout: 10000 }).toBe('orbit')
  // It flew there, and never came down to a place.
  expect(await modes()).toContain('fly')
  expect(await modes()).not.toContain('focus')
  await expect(rig(page)).toHaveAttribute('data-rig-target', '')
  // Held still on the island for a while after landing.
  await expect(rig(page)).toHaveAttribute('data-rig-autorotate', 'false')
  expect(errors).toEqual([])
})

test('dragging the planet stops it turning and goes nowhere; clicking the sea does nothing', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 })
  await expect(rig(page)).toHaveAttribute('data-rig-mode', 'orbit')
  await expect(rig(page)).toHaveAttribute('data-rig-autorotate', 'true')
  const { width, height } = page.viewportSize()!
  await page.mouse.move(width * 0.5, height * 0.5)
  await page.mouse.down()
  await page.mouse.move(width * 0.5 + 120, height * 0.5 + 20, { steps: 8 })
  await page.mouse.up()
  await expect(rig(page)).toHaveAttribute('data-rig-autorotate', 'false')
  await page.mouse.click(width * 0.5, height * 0.5)
  await page.waitForTimeout(500)
  await expect(page).toHaveURL('/')
  await expect(rig(page)).toHaveAttribute('data-rig-mode', 'orbit')
})

test.describe('with reduced motion', () => {
  // `test.use({ reducedMotion })` does not reach matchMedia under these device presets; this does.
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
  })

  test('the planet holds still and the camera cuts to a place', async ({ page }) => {
    const modes = await recordRigModes(page)
    await page.goto('/')
    await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 })
    await expect(rig(page)).toHaveAttribute('data-rig-mode', 'orbit')
    await expect(rig(page)).toHaveAttribute('data-rig-autorotate', 'false')
    await page.goto('/places/beacon')
    await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 })
    await expect(rig(page)).toHaveAttribute('data-rig-mode', 'focus')
    await expect(rig(page)).toHaveAttribute('data-rig-target', 'beacon')
    // Straight to focus on arriving at the place: never a flight.
    expect(await modes()).not.toContain('fly')
    expect((await modes()).at(-1)).toBe('focus')
  })
})
