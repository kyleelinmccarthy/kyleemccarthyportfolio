import { describe, it, expect } from 'vitest'
import { isLastStop, TOUR_DWELL, tourDwellMs, tourIndex, tourStep } from '@/lib/world/tour'
import { guide } from '@/content/guide'
import { tourOrder } from '@/content/world'

describe('tour', () => {
  it('knows where each stop sits', () => {
    expect(tourIndex('home')).toBe(0)
    expect(tourIndex('work-philosophy')).toBe(1)
    expect(tourIndex('post')).toBe(tourOrder.length - 1)
    expect(tourIndex('nope')).toBe(-1)
  })

  it('steps and wraps', () => {
    expect(tourStep(null, 1)).toBe('home')
    expect(tourStep('home', 1)).toBe('work-philosophy')
    expect(tourStep('home', -1)).toBe('post')
    expect(tourStep('tattoo-designs', 1)).toBe('post')
    expect(tourStep('post', 1)).toBe('home')
    expect(tourStep('nope', 1)).toBe('home')
  })

  it('starts at the first stop from anywhere off the tour, whichever way it steps', () => {
    expect(tourStep(null, -1)).toBe('home')
    expect(tourStep('nope', -1)).toBe('home')
    expect(tourStep('', 1)).toBe('home')
  })

  it('visits every stop once going forward, and back the same way', () => {
    const seen: string[] = []
    let id: string | null = null
    for (let i = 0; i < tourOrder.length; i++) seen.push((id = tourStep(id, 1)))
    expect(seen).toEqual(tourOrder)
    for (let i = tourOrder.length - 1; i > 0; i--) expect(tourStep(tourOrder[i]!, -1)).toBe(tourOrder[i - 1])
  })

  it('knows the last stop', () => {
    expect(isLastStop('post')).toBe(true)
    expect(isLastStop('home')).toBe(false)
    expect(isLastStop('nope')).toBe(false)
  })

  it('leaves time for a slow read of every line: no faster than 150 words a minute once the camera is there', () => {
    for (const id of tourOrder) {
      const words = guide.places[id]!.split(/\s+/).length
      expect(tourDwellMs(id) - TOUR_DWELL.arriveMs, id).toBeGreaterThanOrEqual((words / 150) * 60_000)
    }
  })

  it('stays longer where there is more to read, between the floor and the ceiling', () => {
    const lines = { short: 'Hi.', mid: 'x'.repeat(100), long: 'x'.repeat(1000) }
    expect(tourDwellMs('short', lines)).toBe(TOUR_DWELL.minMs)
    expect(tourDwellMs('mid', lines)).toBe(TOUR_DWELL.arriveMs + 100 * TOUR_DWELL.perCharMs)
    expect(tourDwellMs('long', lines)).toBe(TOUR_DWELL.maxMs)
    expect(tourDwellMs('nowhere', lines)).toBe(TOUR_DWELL.minMs)
    for (const id of tourOrder) {
      expect(tourDwellMs(id)).toBeGreaterThanOrEqual(TOUR_DWELL.minMs)
      expect(tourDwellMs(id)).toBeLessThanOrEqual(TOUR_DWELL.maxMs)
    }
  })
})
