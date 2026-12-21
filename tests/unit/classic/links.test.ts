import { describe, expect, it } from 'vitest'
import { projects } from '@/content/projects'
import { classic } from '@/content/classic'
import { classicProjectPath } from '@/lib/classic/paths'
import { classicHrefFor, planetHrefFor } from '@/lib/classic/links'

describe('classicHrefFor', () => {
  it('maps the planet root and profile pages', () => {
    expect(classicHrefFor('/')).toBe('/classic')
    expect(classicHrefFor('/experience')).toBe('/classic/experience')
    expect(classicHrefFor('/about')).toBe('/classic/about')
    expect(classicHrefFor('/contact')).toBe('/classic/contact')
  })

  it('maps places by kind', () => {
    expect(classicHrefFor('/places/beacon')).toBe('/classic/projects/beacon')
    expect(classicHrefFor('/places/on-the-go')).toBe('/classic/projects#on-the-go')
    expect(classicHrefFor('/places/home')).toBe('/classic/about')
    expect(classicHrefFor('/places/work-philosophy')).toBe('/classic/about#work-philosophy')
    expect(classicHrefFor('/places/off-the-clock')).toBe('/classic/about#off-the-clock')
    expect(classicHrefFor('/places/art')).toBe('/classic/art#art')
    expect(classicHrefFor('/places/tattoo-designs')).toBe('/classic/art#tattoo-designs')
    expect(classicHrefFor('/places/post')).toBe('/classic/contact')
  })

  it('normalises a trailing slash and a query', () => {
    expect(classicHrefFor('/places/beacon/?district=works')).toBe('/classic/projects/beacon')
    expect(classicHrefFor('/?district=works')).toBe('/classic')
  })

  it('falls back to the classic home', () => {
    expect(classicHrefFor('/places/nope')).toBe('/classic')
    expect(classicHrefFor('/whatever')).toBe('/classic')
  })
})

describe('planetHrefFor', () => {
  it('maps classic pages to their planet address', () => {
    for (const page of classic.pages) expect(planetHrefFor(page.path)).toBe(page.planetHref)
    expect(planetHrefFor('/classic/art')).toBe('/places/art')
  })

  it('maps a project page, tolerating a trailing slash', () => {
    expect(planetHrefFor('/classic/projects/beacon/')).toBe('/places/beacon')
    expect(planetHrefFor('/classic/projects/paragon')).toBe('/places/on-the-go')
  })

  it('falls back to the planet root', () => {
    expect(planetHrefFor('/classic/projects/nope')).toBe('/')
    expect(planetHrefFor('/elsewhere')).toBe('/')
  })

  it('round-trips every project', () => {
    for (const { slug } of projects) {
      const planet = planetHrefFor(classicProjectPath(slug))
      expect(planet).toMatch(/^\/places\//)
      const back = classicHrefFor(planet)
      expect([classicProjectPath(slug), '/classic/projects#on-the-go']).toContain(back)
    }
  })
})
