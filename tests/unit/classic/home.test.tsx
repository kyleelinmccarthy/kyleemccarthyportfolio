import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import ClassicHome, { metadata } from '@/app/(classic)/classic/page'
import { classic } from '@/content/classic'
import { site } from '@/content/site'
import { hero, lead } from '@/content/about'
import { projectBySlug } from '@/lib/classic/projects'

const featured = classic.featured.map((slug) => projectBySlug(slug)!)

describe('classic home', () => {
  it('has one h1 that holds the name', () => {
    render(<ClassicHome />)
    const h1s = screen.getAllByRole('heading', { level: 1 })
    expect(h1s).toHaveLength(1)
    expect(h1s[0]!.textContent).toContain(site.name)
    expect(screen.getByText(hero.headline)).toBeTruthy()
  })

  it('opens with the work: the first section after the intro is the selected work', () => {
    render(<ClassicHome />)
    expect(screen.getAllByRole('heading', { level: 2 })[0]).toHaveTextContent(classic.copy.featured)
  })

  it('gives every featured project a case study, in config order', () => {
    render(<ClassicHome />)
    const names = screen.getAllByRole('article').map((a) => within(a).getByRole('heading', { level: 3 }).textContent)
    expect(names).toEqual(featured.map((p) => p.name))
  })

  it('each case study says what the project is, the problem and the result, and links to its page', () => {
    render(<ClassicHome />)
    for (const project of featured) {
      const study = screen.getByRole('article', { name: project.name })
      expect(study).toHaveTextContent(project.headline)
      if (project.problem) expect(study).toHaveTextContent(project.problem)
      if (project.outcome) expect(study).toHaveTextContent(project.outcome)
      const hrefs = within(study)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href'))
      expect(new Set(hrefs)).toEqual(new Set([`/classic/projects/${project.slug}`]))
    }
  })

  it('shows no bare numbers: every figure on the page has its full label', () => {
    render(<ClassicHome />)
    for (const f of lead.figures) {
      expect(screen.getByText(f.label)).toBeTruthy()
      expect(screen.getAllByText(f.value).length).toBeGreaterThan(0)
    }
  })

  it('offers the résumé as a download', () => {
    render(<ClassicHome />)
    const link = screen.getByRole('link', { name: /résumé/i })
    expect(link.getAttribute('href')).toBe(site.resumePath)
    expect(link.hasAttribute('download')).toBe(true)
  })

  it('shows the current role and exports its metadata', () => {
    render(<ClassicHome />)
    expect(screen.getByText(classic.copy.fullHistory)).toBeTruthy()
    expect(metadata.alternates?.canonical).toBe('/classic')
  })
})
