/**
 * Captures screenshots of the public project sites into
 * public/media/<slug>/<capture>.jpg, for every link that names a `capture`,
 * plus the extra targets in RECIPES below.
 *
 * Encoding goes through scripts/lib/imageLadder.ts, the same ladder the two
 * import scripts use, so a captured hero gets the 250KB budget check and the
 * per-file step-down fallback rather than a hardcoded copy of STEPS[0] with no
 * budget enforced at all.
 *
 *   npx playwright install chromium
 *   npm run capture:screenshots            # every project with a capture
 *   npm run capture:screenshots -- the-organizer tiny-frenzy-games   # only these
 */
import { chromium, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { projects } from '../content/projects'
import type { Project } from '../content/types'
import { openCapturePage, shoot, VIEWPORT, type ColorScheme } from './lib/capture'
import { LadderReport } from './lib/imageLadder'

/**
 * What a capture needs beyond what content/projects.ts says about it, keyed
 * by `<slug>/<capture>`.
 */
interface Recipe {
  /**
   * The page to shoot, for a project with no site of its own to link to (an
   * embedded widget is shot on a site it runs on). Content links win otherwise.
   */
  url?: string
  /** The site's theme to show. Overrides the project's `captureScheme`. */
  scheme?: ColorScheme
  /** See PageOptions.zoom in lib/capture.ts. */
  zoom?: number
  /** See PageOptions.openShadowRoots in lib/capture.ts. */
  openShadowRoots?: boolean
  /** Runs once the page is loaded (and past `captureClick`), to set up the view. */
  prepare?: (page: Page) => Promise<void>
}

/** The AURA profile switched on for its picture: it changes the page's fonts, titles and links visibly. */
const AURA_PROFILE = 'Cognitive Disability Profile'

/**
 * Opens the AURA panel on the host site and switches a profile on, then
 * removes the dim AURA lays over the page while its panel is open, so the
 * profile's effect on the page shows.
 */
async function openAuraWithProfile(page: Page) {
  await page.locator('[data-aura=fab]').click()
  await page.locator('[data-aura=panel]').waitFor({ state: 'visible' })
  await page.getByRole('group', { name: AURA_PROFILE }).getByRole('button', { name: 'ON', exact: true }).click()
  await page.waitForTimeout(1500)
  await page.locator('[data-aura=shell]').evaluate((shell) => {
    shell.shadowRoot?.querySelectorAll('.aura-overlay').forEach((overlay) => overlay.remove())
  })
}

/** Opens one of The Organizer's pages from its sidebar, in the demo it is already signed in to. */
const openOrganizer = (link: string, path: RegExp) => async (page: Page) => {
  await page.getByRole('link', { name: link, exact: true }).click()
  await page.waitForURL(path)
  await page.waitForLoadState('networkidle')
}

/** Opens the budget on its pay-period view: one column per paycheck with the expenses it covers. */
async function openPayPeriods(page: Page) {
  await openOrganizer('The Budget', /\/budget/)(page)
  await page.getByText('Expenses by Paycheck', { exact: true }).click()
  await page.getByText('Combined Timeline', { exact: true }).waitFor()
}

/** The Organizer's public demo, and how much larger than life its narrow pages are shot, so they fill the picture (the budget's timeline is wide, and is not). */
const ORGANIZER = projects.find((p) => p.slug === 'the-organizer')!.links![0]!.url
const ORGANIZER_ZOOM = 4 / 3

const RECIPES: Record<string, Recipe> = {
  'aura/hero': { url: 'https://www.nbsbenefits.com', openShadowRoots: true, prepare: openAuraWithProfile },
  'the-organizer/hero': { prepare: openPayPeriods },
  'the-organizer/chores': { url: ORGANIZER, zoom: ORGANIZER_ZOOM, prepare: openOrganizer('Chores', /\/chores/) },
  'the-organizer/garden': { url: ORGANIZER, zoom: ORGANIZER_ZOOM, prepare: openOrganizer('Garden', /\/garden/) },
  'the-organizer/meals': { url: ORGANIZER, zoom: ORGANIZER_ZOOM, prepare: openOrganizer('Meals', /\/meals/) },
}

interface Target {
  p: Project
  url: string
  capture: string
  recipe: Recipe
}

/** Every capture: the content links that name one, then the recipes that bring their own URL. */
function allTargets(): Target[] {
  const fromLinks = projects.flatMap((p) =>
    (p.links ?? []).flatMap(({ url, capture }) =>
      capture ? [{ p, url, capture, recipe: RECIPES[`${p.slug}/${capture}`] ?? {} }] : []
    )
  )
  const fromRecipes = Object.entries(RECIPES).flatMap(([key, recipe]) => {
    const [slug, capture] = key.split('/')
    const p = projects.find((project) => project.slug === slug)
    if (!p) console.warn(`  recipe ${key}: no project with slug "${slug}"`)
    const covered = fromLinks.some((t) => t.p.slug === slug && t.capture === capture)
    return p && recipe.url && !covered ? [{ p, url: recipe.url, capture, recipe }] : []
  })
  return [...fromLinks, ...fromRecipes]
}

async function main() {
  // Optional slugs on the command line limit the run; none means every target.
  const only = process.argv.slice(2)
  const targets = allTargets().filter(({ p }) => only.length === 0 || only.includes(p.slug))
  const unknown = only.filter((slug) => !targets.some(({ p }) => p.slug === slug))
  if (unknown.length > 0) console.warn(`  not capturable, ignored: ${unknown.join(', ')}`)
  const report = new LadderReport()
  const browser = await chromium.launch()

  for (const { p, url, capture, recipe } of targets) {
    // A site that follows the system's theme is shown in the one its project asks for.
    const { context, page } = await openCapturePage(browser, {
      scheme: recipe.scheme ?? p.captureScheme ?? 'light',
      openShadowRoots: recipe.openShadowRoots,
      zoom: recipe.zoom,
    })
    try {
      console.log(`Capturing ${p.name} -> ${url}`)
      await page.goto(url, { waitUntil: 'networkidle', timeout: 45_000 })
      if (p.captureClick) {
        await page.getByRole('button', { name: p.captureClick, exact: true }).click()
        await page.waitForLoadState('networkidle')
        // A demo entered from a login screen loads its data client-side after the
        // click settles, so give it longer than a static page to leave its spinner.
        await page.waitForTimeout(5000)
      }
      if (recipe.prepare) await recipe.prepare(page)
      // After a click, take the pointer off whatever it left in a hover state.
      const { width, height } = page.viewportSize() ?? VIEWPORT
      if (p.captureClick || recipe.prepare) await page.mouse.move(width / 2, height - 5)
      await page.waitForTimeout(1500)

      const outDir = resolve(process.cwd(), 'public/media', p.slug)
      mkdirSync(outDir, { recursive: true })
      await shoot(page, outDir, capture, report, `${p.slug}/${capture}`)
    } catch (e) {
      console.warn(`  skipped ${p.name}:`, (e as Error).message)
    } finally {
      await context.close()
    }
  }

  await browser.close()
  report.print()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
