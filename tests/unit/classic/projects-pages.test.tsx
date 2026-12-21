import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { classic } from '@/content/classic'
import { projects, projectCopy } from '@/content/projects'
import { ProjectDetail } from '@/components/classic/ProjectDetail'
import ProjectsIndex from '@/app/(classic)/classic/projects/page'
import { generateStaticParams, dynamicParams } from '@/app/(classic)/classic/projects/[slug]/page'
import { projectBySlug, projectGroups } from '@/lib/classic/projects'

describe('projects index', () => {
  it('renders one section per group, keyed by district, with every project once', () => {
    const { container } = render(<ProjectsIndex />)
    for (const g of projectGroups()) {
      expect(container.querySelector(`section#${g.district.id}`)).toBeTruthy()
      for (const s of g.sections) for (const p of s.projects) expect(screen.getAllByText(p.name).length).toBe(1)
    }
    expect(container.querySelectorAll('section[id]').length).toBe(classic.projectGroups.length)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Projects')
  })
})

describe('ProjectDetail', () => {
  it('shows beacon headline, passages and new-tab links', () => {
    const beacon = projectBySlug('beacon')!
    const { container } = render(<ProjectDetail project={beacon} />)
    expect(screen.getByText(beacon.headline)).toBeTruthy()
    expect(screen.getByText(beacon.built)).toBeTruthy()
    expect(screen.getByText(projectCopy.built)).toBeTruthy()
    for (const l of beacon.links ?? []) {
      const a = container.querySelector(`a[href="${l.url}"]`)!
      expect(a.getAttribute('rel')).toContain('noopener')
      expect(a.textContent).toContain('opens in a new tab')
    }
  })

  it('leaves no empty boxes or dangling labels for a bare project', () => {
    const bare = { ...projectBySlug('onboarding')!, media: undefined, links: undefined, facts: undefined, problem: undefined, outcome: undefined, sinceLaunch: undefined }
    const { container } = render(<ProjectDetail project={bare} />)
    expect(container.querySelector('article > :not(nav) img, article img:not(nav img)')).toBeNull()
    expect(container.querySelector('dl:empty')).toBeNull()
    expect(container.querySelector('details')).toBeNull()
    for (const label of [projectCopy.problem, projectCopy.outcome, projectCopy.sinceLaunch]) expect(screen.queryByText(label)).toBeNull()
  })
})

describe('generateStaticParams', () => {
  it('covers every project and disallows others', () => {
    expect(generateStaticParams()).toEqual(projects.map((p) => ({ slug: p.slug })))
    expect(dynamicParams).toBe(false)
  })
})
