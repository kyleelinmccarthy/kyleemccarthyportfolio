/**
 * The parts every Playwright capture script shares: one viewport, a fresh
 * browser context per shot in the colour scheme that shot asks for, and the
 * screenshot-to-JPEG step through imageLadder.ts so each picture gets the
 * same 250KB budget check.
 */
import type { Browser, BrowserContext, Page } from '@playwright/test'
import { generateWithFallback, type LadderReport } from './imageLadder'

export const VIEWPORT = { width: 1600, height: 1000 }

export type ColorScheme = 'light' | 'dark'

export interface PageOptions {
  /** The `prefers-color-scheme` the page sees. Sites that follow the system theme render in it. */
  scheme?: ColorScheme
  /**
   * Turns every shadow root the page attaches into an open one, so Playwright
   * locators can reach inside. Needed for widgets such as AURA that mount
   * their UI in a closed shadow root.
   */
  openShadowRoots?: boolean
  /** How much larger the page is drawn (1 unless said): the picture keeps its size and shows less of the page, bigger and as sharp. */
  zoom?: number
}

/**
 * Opens a page in its own context: no cookies or storage carried over from
 * another shot, so a demo login or a widget's saved settings cannot leak.
 * Close the returned context when done.
 */
export async function openCapturePage(
  browser: Browser,
  { scheme = 'light', openShadowRoots = false, zoom = 1 }: PageOptions = {}
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({
    viewport: { width: Math.round(VIEWPORT.width / zoom), height: Math.round(VIEWPORT.height / zoom) },
    deviceScaleFactor: zoom,
    colorScheme: scheme,
  })
  if (openShadowRoots) {
    await context.addInitScript(() => {
      const attach = Element.prototype.attachShadow
      Element.prototype.attachShadow = function (init: ShadowRootInit) {
        return attach.call(this, { ...init, mode: 'open' })
      }
    })
  }
  return { context, page: await context.newPage() }
}

/** Screenshots the viewport and writes `<outDir>/<name>.jpg` through the size ladder. */
export async function shoot(page: Page, outDir: string, name: string, report: LadderReport, label: string) {
  const raw = await page.screenshot()
  const result = await generateWithFallback(raw, outDir, name)
  report.record(label, result)
  console.log(`  saved ${label}`)
}
