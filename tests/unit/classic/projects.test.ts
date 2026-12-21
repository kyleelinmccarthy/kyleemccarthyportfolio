import { describe, expect, it } from 'vitest'
import { projects } from '@/content/projects'
import { classic } from '@/content/classic'
import { neighbours, projectBySlug, projectGroup, projectGroups } from '@/lib/classic/projects'

describe('projectGroups', () => {
  it('follows the configured district order', () => {
    expect(projectGroups().map((g) => g.district.id)).toEqual([...classic.projectGroups])
  })

  it('every project appears in exactly one group section', () => {
    const slugs = projectGroups().flatMap((g) => g.sections.flatMap((s) => s.projects.map((p) => p.slug)))
    expect(slugs).toHaveLength(projects.length)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect([...slugs].sort()).toEqual(projects.map((p) => p.slug).sort())
  })

  it('the first section of a group has the district id and no heading', () => {
    for (const g of projectGroups()) {
      expect(g.sections[0]?.id).toBe(g.district.id)
      expect(g.sections[0]?.heading).toBeUndefined()
    }
  })

  it('works ends with the Currently building section', () => {
    const works = projectGroups().find((g) => g.district.id === 'works')!
    const last = works.sections[works.sections.length - 1]!
    expect(last.id).toBe('on-the-go')
    expect(last.heading).toBe('Currently building')
    expect(last.projects.map((p) => p.slug)).toEqual(expect.arrayContaining(['paragon', 'onboarding', 'arc-modules']))
    expect(last.notes.map((n) => n.name)).toContain('Tech Processes')
  })
})

describe('lookups', () => {
  it('finds a project and its group', () => {
    expect(projectBySlug('beacon')?.name).toBe('Beacon')
    expect(projectBySlug('nope')).toBeUndefined()
    expect(projectGroup('beacon')).toBe('works')
    expect(projectGroup('eliminated')).toBe('frenzy')
    expect(projectGroup('nope')).toBeUndefined()
  })

  it('walks neighbours in group order', () => {
    expect(neighbours('beacon').previous).toBeUndefined()
    expect(neighbours('beacon').next?.slug).toBe('403hq')
    expect(neighbours('403hq').previous?.slug).toBe('beacon')
    expect(neighbours('nope')).toEqual({})
  })
})
