import { describe, it, expect } from 'vitest'
import { Color } from 'three'
import { looks } from '@/content/sky'
import { easeAmount, easeLook, keyLight, lookColorKeys, lookNumberKeys, toLookState } from '@/lib/world/look'

describe('toLookState', () => {
  it('carries every colour and number of the look', () => {
    const state = toLookState(looks.evening)
    for (const key of lookColorKeys) expect(state.colors[key].getHexString(), key).toBe(new Color(looks.evening[key]).getHexString())
    for (const key of lookNumberKeys) expect(state.numbers[key], key).toBe(looks.evening[key])
  })

  it('keeps the hex values it was given once converted back for display', () => {
    expect(`#${toLookState(looks.morning).colors.top.getHexString().toUpperCase()}`).toBe(looks.morning.top)
  })

  it('gives each state its own colours, so easing one never moves another', () => {
    const a = toLookState(looks.afternoon)
    const b = toLookState(looks.afternoon)
    a.colors.top.set('#000000')
    expect(b.colors.top.getHex()).toBe(new Color(looks.afternoon.top).getHex())
  })
})

describe('easeLook', () => {
  it('eases every colour and number toward the goal', () => {
    const a = toLookState(looks.afternoon), b = toLookState(looks.night), before = a.colors.top.getHex()
    easeLook(a, b, 0)
    expect(a.colors.top.getHex()).toBe(before)
    easeLook(a, b, 1)
    expect(a.colors.top.getHex()).toBe(b.colors.top.getHex())
    expect(a.numbers.star).toBe(1)
  })

  it('arrives exactly on every key at k = 1', () => {
    const a = toLookState(looks.morning), b = toLookState(looks.evening)
    easeLook(a, b, 1)
    for (const key of lookColorKeys) expect(a.colors[key].equals(b.colors[key]), key).toBe(true)
    for (const key of lookNumberKeys) expect(a.numbers[key], key).toBe(b.numbers[key])
  })

  it('moves part of the way for a fraction', () => {
    const a = toLookState(looks.afternoon), b = toLookState(looks.night)
    const start = a.colors.mid.r
    easeLook(a, b, 0.5)
    expect(a.colors.mid.r).toBeCloseTo((start + b.colors.mid.r) / 2, 6)
    expect(a.numbers.glow).toBeCloseTo((looks.afternoon.glow + looks.night.glow) / 2, 6)
  })

  it('leaves the goal alone', () => {
    const a = toLookState(looks.afternoon), b = toLookState(looks.night)
    easeLook(a, b, 0.5)
    expect(b.colors.top.getHex()).toBe(new Color(looks.night.top).getHex())
    expect(b.numbers.star).toBe(looks.night.star)
  })
})

describe('easeAmount', () => {
  it('is nothing for no time and approaches all of it over a few seconds', () => {
    expect(easeAmount(0)).toBe(0)
    expect(easeAmount(1 / 60)).toBeGreaterThan(0)
    expect(easeAmount(1 / 60)).toBeLessThan(0.1)
    expect(easeAmount(3)).toBeGreaterThan(0.99)
    expect(easeAmount(3)).toBeLessThanOrEqual(1)
  })
})

describe('keyLight', () => {
  it('is what lifts the shade up to full light, so shade plus key is lit', () => {
    const { colors } = toLookState(looks.afternoon)
    const key = keyLight(colors.lit, colors.shade, new Color())
    expect(key.r + colors.shade.r).toBeCloseTo(colors.lit.r, 6)
    expect(key.g + colors.shade.g).toBeCloseTo(colors.lit.g, 6)
    expect(key.b + colors.shade.b).toBeCloseTo(colors.lit.b, 6)
  })

  it('never goes below black where the shade is brighter than the light', () => {
    const key = keyLight(new Color(0.2, 0.8, 0.5), new Color(0.6, 0.3, 0.5), new Color())
    expect(key.r).toBe(0)
    expect(key.g).toBeCloseTo(0.5, 6)
    expect(key.b).toBe(0)
  })
})
