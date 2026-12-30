import { guide } from '@/content/guide'
import { tourOrder } from '@/content/world'

/** Position of a place on the tour, or -1 if it is not a stop. */
export function tourIndex(id: string): number {
  return tourOrder.indexOf(id)
}

/** The next (1) or previous (-1) stop, wrapping round. From nowhere, or off the tour, it starts at the first stop. */
export function tourStep(id: string | null, delta: 1 | -1): string {
  const i = id === null ? -1 : tourIndex(id)
  if (i < 0) return tourOrder[0]!
  const n = tourOrder.length
  return tourOrder[(i + delta + n) % n]!
}

/** Whether a place is the tour's last stop, where playing stops. */
export function isLastStop(id: string): boolean {
  return tourIndex(id) === tourOrder.length - 1
}

/**
 * How long the playing tour stays at each stop: time for the camera to arrive,
 * then time to read the guide's line at a slow reading pace, held between a
 * floor and a ceiling. A visitor who wants longer pauses it.
 */
export const TOUR_DWELL = {
  /** The camera's flight in, and a moment to take the place in before reading. */
  arriveMs: 5000,
  /** Per character of the guide's line (about 125 words a minute: a slow read, with a look at the place). */
  perCharMs: 90,
  minMs: 11000,
  maxMs: 20000,
} as const

/** How long the playing tour stays at a place, in milliseconds. */
export function tourDwellMs(id: string, lines: Record<string, string> = guide.places): number {
  const reading = (lines[id]?.length ?? 0) * TOUR_DWELL.perCharMs
  return Math.round(Math.min(TOUR_DWELL.maxMs, Math.max(TOUR_DWELL.minMs, TOUR_DWELL.arriveMs + reading)))
}
