import { test, type Page } from '@playwright/test'

/**
 * For a test that drives the canvas or waits on the rig. Headless Chromium renders in software at 3–5 frames a second,
 * so these timings measure the test machine; real-device frame rate is measured separately.
 */
export const drivesTheCanvas = () => test.slow()

/** The canvas's wrapper, which reports what the camera rig is doing. */
export const rig = (page: Page) => page.locator('[data-rig-mode]')
