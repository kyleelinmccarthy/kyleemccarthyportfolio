import { describe, it, expect } from 'vitest'
import { looks } from '@/content/sky'
import type { LookKey } from '@/content/types'
import { textColors } from '@/lib/tokens'
import { contrastRatio } from '@/lib/world/contrast'

const AA = 4.5

describe('contrastRatio', () => {
  it('is 21 for black on white and 1 for a colour on itself', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5)
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 5)
    expect(contrastRatio('#3A92FA', '#3A92FA')).toBe(1)
  })

  it('matches a known pair', () => {
    // #767676 on white is the classic 4.54:1 grey.
    expect(contrastRatio('#767676', '#FFFFFF')).toBeCloseTo(4.54, 2)
  })

  it('rejects anything that is not #RRGGBB', () => {
    expect(() => contrastRatio('red', '#FFFFFF')).toThrow()
  })
})

describe('text on the bare sky', () => {
  const cases: Array<[theme: 'day' | 'night', look: LookKey]> = [
    ['day', 'morning'],
    ['day', 'afternoon'],
    ['day', 'evening'],
    ['night', 'night'],
  ]

  for (const [theme, lookKey] of cases) {
    for (const token of ['ink', 'muted'] as const) {
      for (const stop of ['top', 'mid', 'bot'] as const) {
        it(`${theme} ${token} against the ${lookKey} sky (${stop}) is at least ${AA}:1`, () => {
          const ratio = contrastRatio(textColors[theme][token], looks[lookKey][stop])
          expect(ratio, `${textColors[theme][token]} on ${looks[lookKey][stop]}`).toBeGreaterThanOrEqual(AA)
        })
      }
    }
  }
})
