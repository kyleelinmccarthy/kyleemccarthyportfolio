import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, it, expect } from 'vitest'
import { classicTokens } from '@/lib/classic/tokens'
import { districts } from '@/content/world'
import { contrastRatio } from '@/lib/world/contrast'

const css = readFileSync(resolve(process.cwd(), 'components/classic/classic.css'), 'utf8')
const selectors = { day: "[data-site='classic']", night: "[data-theme='night'] [data-site='classic']" } as const
const themes = ['day', 'night'] as const

/** The declarations of the rule whose selector is exactly `selector`. */
function block(selector: string): string {
  const start = css.indexOf(`\n${selector} {`)
  expect(start, `${selector} block`).toBeGreaterThanOrEqual(0)
  return css.slice(start, css.indexOf('}', start))
}

function declared(rule: string, property: string): string | undefined {
  return new RegExp(String.raw`${property}:\s*(#[0-9A-Fa-f]{6})\s*;`).exec(rule)?.[1]
}

describe('classic tokens reach WCAG AA contrast', () => {
  for (const theme of themes) {
    const t = classicTokens[theme]
    for (const text of ['ink', 'muted'] as const) {
      for (const ground of ['bg', 'surface', 'raised'] as const) {
        it(`${theme}: ${text} on ${ground}`, () => {
          expect(contrastRatio(t[text], t[ground])).toBeGreaterThanOrEqual(4.5)
        })
      }
    }
    it(`${theme}: gold on bg`, () => {
      expect(contrastRatio(t.gold, t.bg)).toBeGreaterThanOrEqual(4.5)
    })
    it(`${theme}: onGold on gold`, () => {
      expect(contrastRatio(t.onGold, t.gold)).toBeGreaterThanOrEqual(4.5)
    })
    for (const district of districts) {
      for (const ground of ['bg', 'surface'] as const) {
        it(`${theme}: ${district.id} tint on ${ground}`, () => {
          expect(contrastRatio(t.tints[district.id], t[ground])).toBeGreaterThanOrEqual(4.5)
        })
      }
    }
  }
})

describe('the night tints are the planet district colours', () => {
  for (const d of districts) {
    it(d.id, () => expect(classicTokens.night.tints[d.id].toUpperCase()).toBe(d.color.toUpperCase()))
  }
})

describe('classic.css declares the same values as lib/classic/tokens.ts', () => {
  const names = { bg: 'bg', surface: 'surface', raised: 'raised', ink: 'ink', muted: 'muted', gold: 'gold', onGold: 'on-gold' } as const
  for (const theme of themes) {
    const rule = () => block(selectors[theme])
    for (const [key, name] of Object.entries(names)) {
      it(`${theme} --c-${name}`, () => {
        expect(declared(rule(), `--c-${name}`)?.toUpperCase()).toBe(classicTokens[theme][key as keyof typeof names].toUpperCase())
      })
    }
    for (const d of districts) {
      it(`${theme} --c-tint-${d.id}`, () => {
        expect(declared(rule(), `--c-tint-${d.id}`)?.toUpperCase()).toBe(classicTokens[theme].tints[d.id].toUpperCase())
      })
    }
  }
})
