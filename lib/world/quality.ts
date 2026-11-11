/**
 * How much the canvas draws. `high` has bloom and the full pixel ratio; `low`
 * drops bloom and draws fewer pixels, for phones, weak devices and data savers.
 */
export type Quality = 'high' | 'low'

/** The site's phone layout ends here (the `max-[820px]` breakpoint). */
const PHONE_WIDTH = 820
/** Fewer gigabytes of memory, or fewer cores, than this is a weak device. */
const ENOUGH_MEMORY = 4
const ENOUGH_CORES = 4

/** Frames to judge before dropping quality: about two seconds at 60 fps. */
export const DOWNGRADE_SAMPLES = 120
/** A mean frame longer than this (about 35 fps) is too slow to keep bloom. */
const SLOW_FRAME_MS = 28

/** Chosen once, up front. `deviceMemory` and `cores` are left out where the browser does not report them. */
export function pickQuality(env: { saveData: boolean; deviceMemory?: number; cores?: number; width: number }): Quality {
  if (env.saveData) return 'low'
  if (env.deviceMemory !== undefined && env.deviceMemory < ENOUGH_MEMORY) return 'low'
  if (env.cores !== undefined && env.cores < ENOUGH_CORES) return 'low'
  if (env.width <= PHONE_WIDTH) return 'low'
  return 'high'
}

/** True when the mean of at least 120 frame times exceeds 28 ms. */
export function shouldDowngrade(frameMs: number[]): boolean {
  if (frameMs.length < DOWNGRADE_SAMPLES) return false
  const mean = frameMs.reduce((sum, ms) => sum + ms, 0) / frameMs.length
  return mean > SLOW_FRAME_MS
}

declare global {
  interface Window {
    /** A test hook: scales the canvas's pixel ratio. See `renderScale`. Never set in production. */
    __worldRenderScale?: number
  }
}

/** The smallest and largest scale the canvas's pixel ratio takes from the test hook. */
const RENDER_SCALE = { min: 0.25, max: 1 }

/** The scale handed in through `window.__worldRenderScale`, kept within 0.25 to 1. Anything that is not a number counts as 1. */
export function renderScale(value: unknown): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return RENDER_SCALE.max
  return Math.min(RENDER_SCALE.max, Math.max(RENDER_SCALE.min, value))
}
