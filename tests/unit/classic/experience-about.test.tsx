import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ExperiencePage from '@/app/(classic)/classic/experience/page'
import AboutPage from '@/app/(classic)/classic/about/page'
import { about } from '@/content/about'
import { classic } from '@/content/classic'
import { skills } from '@/content/profile'
import { education } from '@/content/timeline'

function headingLevels(root: HTMLElement): number[] {
  return [...root.querySelectorAll('h1,h2,h3,h4')].map((h) => Number(h.tagName[1]))
}

describe('classic experience page', () => {
  it('lists the current role first, with its dates', () => {
    const { container } = render(<ExperiencePage />)
    const first = container.querySelector('ol > li')!
    expect(first.querySelector('h3')!.textContent).toBe('Director of Technology Operations')
    expect(first.textContent).toContain('Nov 2022 – Present')
    expect(first.hasAttribute('data-current')).toBe(true)
  })

  it('shows every skill group and every degree', () => {
    render(<ExperiencePage />)
    for (const g of skills) expect(screen.getByRole('heading', { name: g.group })).toBeTruthy()
    for (const d of education) expect(screen.getByText(d.degree)).toBeTruthy()
  })

  it('has one h1 and no skipped heading levels', () => {
    const { container } = render(<ExperiencePage />)
    const levels = headingLevels(container)
    expect(levels.filter((l) => l === 1).length).toBe(1)
    levels.forEach((l, i) => expect(i === 0 || l <= levels[i - 1]! + 1).toBe(true))
  })
})

describe('classic about page', () => {
  it('has the two anchors the planet links to', () => {
    const { container } = render(<AboutPage />)
    expect(container.querySelector('section#work-philosophy')).toBeTruthy()
    expect(container.querySelector('section#off-the-clock')).toBeTruthy()
  })

  it('uses the classic lede and never the planet one', () => {
    const { container } = render(<AboutPage />)
    expect(screen.getByText(classic.copyOverrides.aboutLede)).toBeTruthy()
    expect(container.textContent).not.toContain(about.lede)
  })

  it('has one h1 and no skipped heading levels', () => {
    const { container } = render(<AboutPage />)
    const levels = headingLevels(container)
    expect(levels.filter((l) => l === 1).length).toBe(1)
    levels.forEach((l, i) => expect(i === 0 || l <= levels[i - 1]! + 1).toBe(true))
  })
})
