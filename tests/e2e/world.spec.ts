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
