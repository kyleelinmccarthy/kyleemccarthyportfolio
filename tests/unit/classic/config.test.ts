import { describe, it, expect } from 'vitest'
import { classic } from '@/content/classic'
import { projects } from '@/content/projects'
import { CLASSIC_BASE, classicPage, classicProjectPath, isClassicPath, normalisePath } from '@/lib/classic/paths'

const DISTRICTS = ['works', 'frenzy', 'hours', 'studio', 'home']

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return []
}

describe('classic configuration', () => {
  it('every page path is the base path or under it, and ids and paths are unique', () => {
    expect(classic.pages.every((p) => p.path === CLASSIC_BASE || p.path.startsWith(CLASSIC_BASE + '/'))).toBe(true)
    expect(new Set(classic.pages.map((p) => p.id)).size).toBe(classic.pages.length)
    expect(new Set(classic.pages.map((p) => p.path)).size).toBe(classic.pages.length)
  })

  it('featured slugs all exist in projects', () => {
    const slugs = new Set(projects.map((p) => p.slug))
    for (const slug of classic.featured) expect(slugs.has(slug), slug).toBe(true)
  })

  it('projectGroups are real district ids, each once', () => {
    for (const id of classic.projectGroups) expect(DISTRICTS).toContain(id)
    expect(new Set(classic.projectGroups).size).toBe(classic.projectGroups.length)
  })

  it('the copy has no em-dash and never says "matters"', () => {
    const all = [
      ...strings(classic.copy),
      ...strings(classic.copyOverrides),
      ...strings(classic.entry),
      ...strings(classic.returnPopup),
      ...classic.pages.flatMap((p) => [p.title, p.description]),
    ]
    for (const text of all) {
      expect(text).not.toContain('—')
      expect(text).not.toMatch(/\bmatters\b/i)
    }
  })
})

describe('classic paths', () => {
  it('isClassicPath', () => {
    for (const p of ['/classic', '/classic/', '/classic/art', '/classic/projects/beacon?x=1']) expect(isClassicPath(p), p).toBe(true)
    for (const p of ['/', '/classical', '/places/art', null, undefined]) expect(isClassicPath(p), String(p)).toBe(false)
  })

  it('normalisePath strips query, hash and trailing slash, and keeps the root', () => {
    expect(normalisePath('/classic/projects/beacon/?a=1#b')).toBe('/classic/projects/beacon')
    expect(normalisePath('/')).toBe('/')
  })

  it('classicPage and classicProjectPath', () => {
    expect(classicPage('art').path).toBe('/classic/art')
    expect(classicProjectPath('beacon')).toBe('/classic/projects/beacon')
  })
})
