import { describe, it, expect } from 'vitest'
import { SIGNAL, signalAge, signalBand, signalFade, signalMesh, signalStrength } from '@/lib/world/kit'

/** The kit parts added for The Works: rings of light sent out from a mast. */

describe('rings of light (a signal)', () => {
  it('is one square a ring, standing flat round its origin, `radius` out each way, facing +Z', () => {
    const mesh = signalMesh(1.1, 3)
    expect(mesh.positions.length / 3).toBe(12)
    expect(mesh.index!.length).toBe(18)
    for (let i = 0; i < 12; i++) {
      expect(Math.abs(mesh.positions[i * 3])).toBeCloseTo(1.1, 6)
      expect(Math.abs(mesh.positions[i * 3 + 1])).toBeCloseTo(1.1, 6)
      expect(mesh.positions[i * 3 + 2]).toBe(0)
      expect([mesh.normals[i * 3], mesh.normals[i * 3 + 1], mesh.normals[i * 3 + 2]]).toEqual([0, 0, 1])
      // Each corner says where it is across its square, -1 to 1, for the shader to draw the ring from.
      expect(Math.abs(mesh.corner[i * 2])).toBe(1)
      expect(Math.abs(mesh.corner[i * 2 + 1])).toBe(1)
    }
    // The rings are spread evenly through one period: each square starts a third of the way after the last.
    expect([mesh.ring[0], mesh.ring[4], mesh.ring[8]]).toEqual([0, 1 / 3, 2 / 3].map((x) => Math.fround(x)))
    expect(Array.from(mesh.bevel).every((b) => b === 0)).toBe(true)
  })

  it('draws nothing with no radius, and keeps its ring count between one and its most', () => {
    expect(signalMesh(0, 3).positions.length).toBe(0)
    expect(signalMesh(NaN, 3).positions.length).toBe(0)
    expect(signalMesh(-1, 3).positions.length).toBe(0)
    expect(signalMesh(1, 0).positions.length / 12).toBe(1)
    expect(signalMesh(1, 1e9).positions.length / 12).toBe(SIGNAL.most)
    expect(signalMesh(1, NaN).positions.length / 12).toBe(SIGNAL.rings)
    expect(signalMesh(1, 2.6).positions.length / 12).toBe(3)
  })

  it('sends each ring out from the mast to its full size once a period, steadily, wrapping without a jump', () => {
    const period = SIGNAL.period
    expect(signalAge(0, period, 0)).toBe(0)
    expect(signalAge(period / 2, period, 0)).toBeCloseTo(0.5, 9)
    expect(signalAge(period / 2, period, 0.25)).toBeCloseTo(0.75, 9)
    // A clock days old gives the same age as one wrapped (the shader's clock is wrapped to the period).
    expect(signalAge(86_400 * 3 + 1.5, period, 0.5)).toBeCloseTo(signalAge((86_400 * 3 + 1.5) % period, period, 0.5), 6)
    for (const t of [NaN, Infinity]) expect(signalAge(t, period, 0)).toBe(0)
    expect(signalAge(3, 0, 0.5)).toBe(0.5)
  })

  it('fades each ring in as it leaves the mast and out to nothing as it reaches its full size, so its wrap never pops', () => {
    expect(signalFade(0)).toBe(0)
    expect(signalFade(1)).toBe(0)
    let most = 0
    let steepest = 0
    for (let k = 0; k <= 1; k += 0.001) {
      const f = signalFade(k)
      expect(f).toBeGreaterThanOrEqual(0)
      expect(f).toBeLessThanOrEqual(1)
      most = Math.max(most, f)
      steepest = Math.max(steepest, Math.abs(signalFade(k + 0.001) - f) / 0.001)
    }
    expect(most).toBeGreaterThan(0.9)
    // Never a flash (WCAG 2.3.1): at its quickest a ring brightens or dims by less than its full strength a second.
    expect(steepest / SIGNAL.period).toBeLessThan(1)
    // Slow: a new ring leaves the mast no more than once every two seconds.
    expect(SIGNAL.period / SIGNAL.rings).toBeGreaterThanOrEqual(2)
    for (const k of [NaN, -1, 2]) expect(signalFade(k)).toBe(0)
  })

  it('draws a ring as a soft line at its front with a fainter glow trailing in behind it, with no hard edge', () => {
    expect(signalBand(0.5, 0.5)).toBe(1)
    expect(signalBand(0.5 + SIGNAL.width, 0.5)).toBe(0)
    expect(signalBand(0.5 - SIGNAL.trail, 0.5)).toBe(0)
    // The trail is wider than the front.
    expect(signalBand(0.5 - SIGNAL.width * 1.5, 0.5)).toBeGreaterThan(0.1)
    expect(signalBand(0.5 + SIGNAL.width * 1.5, 0.5)).toBe(0)
    expect(SIGNAL.trailK).toBeLessThan(0.5)
    for (let d = 0; d <= 1; d += 0.0005) expect(Math.abs(signalBand(d + 0.0005, 0.5) - signalBand(d, 0.5))).toBeLessThan(0.05)
    for (const d of [NaN, Infinity]) expect(signalBand(d, 0.5)).toBe(0)
  })

  it('is a soft pale light by day and a little brighter at night, never strong enough to wash the frame', () => {
    const day = signalStrength(1)
    const night = signalStrength(2)
    expect(day).toEqual({ alpha: SIGNAL.day.alpha, gain: SIGNAL.day.gain })
    expect(night).toEqual({ alpha: SIGNAL.night.alpha, gain: SIGNAL.night.gain })
    expect(night.gain).toBeGreaterThan(day.gain)
    // Its brightest pixel at night, over black: past the bloom's threshold of 1 only a little.
    expect(night.alpha * night.gain).toBeLessThan(1.2)
    expect(day.alpha * day.gain).toBeLessThanOrEqual(1)
    expect(signalStrength(NaN)).toEqual(day)
  })
})
