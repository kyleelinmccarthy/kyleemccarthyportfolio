import { describe, expect, it, vi } from 'vitest'
import { projects } from '@/content/projects'
import { classic } from '@/content/classic'
import { profileSections } from '@/content/profile'
import { places } from '@/content/world'
import { placeHref } from '@/lib/world/route'
import { classicProjectPath } from '@/lib/classic/paths'
import { classicHrefFor, planetHrefFor } from '@/lib/classic/links'

/** A profile section the classic site has no page for, as a new one would be until it gets one. */
const UNTWINNED = vi.hoisted(() => ({
  id: 'untwinned',
  label: 'Untwinned',
  href: '/untwinned',
  title: 'Untwinned',
  description: 'A section with no classic page.',
}))
vi.mock('@/content/profile', async (orig) => {
  const mod = await orig<typeof import('@/content/profile')>()
  return { ...mod, profileSections: [...mod.profileSections, UNTWINNED] }
})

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

  it('falls back to the classic home for a profile section with no classic page, instead of throwing', () => {
    expect(classicHrefFor(UNTWINNED.href)).toBe('/classic')
  })

  it('answers for every profile section and every place', () => {
    for (const section of profileSections) expect(classicHrefFor(section.href), section.href).toMatch(/^\/classic/)
    for (const place of places) expect(classicHrefFor(placeHref(place.id)), place.id).toMatch(/^\/classic/)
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
