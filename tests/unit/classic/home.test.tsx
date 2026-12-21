import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ClassicHome, { metadata } from '@/app/(classic)/classic/page'
import { classic } from '@/content/classic'
import { site } from '@/content/site'
import { hero, proof } from '@/content/about'

describe('classic home', () => {
  it('has one h1 that holds the name', () => {
    render(<ClassicHome />)
    const h1s = screen.getAllByRole('heading', { level: 1 })
    expect(h1s).toHaveLength(1)
    expect(h1s[0]!.textContent).toContain(site.name)
    expect(screen.getByText(hero.headline)).toBeTruthy()
  })

  it('shows every proof figure', () => {
    render(<ClassicHome />)
    for (const f of proof) expect(screen.getAllByText(f.value).length).toBeGreaterThan(0)
  })

  it('lists one card per featured project, in config order', () => {
    render(<ClassicHome />)
    const links = screen
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'))
      .filter((h) => h?.startsWith('/classic/projects/'))
    expect(links).toEqual(classic.featured.map((s) => `/classic/projects/${s}`))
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
