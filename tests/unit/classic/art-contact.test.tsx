import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ArtPage from '@/app/(classic)/classic/art/page'
import ContactPage from '@/app/(classic)/classic/contact/page'
import { classic } from '@/content/classic'
import { site } from '@/content/site'
import { artMedia, tattooMedia } from '@/lib/artGroups'
import { artIntro } from '@/content/art'
import { classicPage } from '@/lib/classic/paths'

function headingLevels(root: HTMLElement): number[] {
  return [...root.querySelectorAll('h1,h2,h3,h4')].map((h) => Number(h.tagName[1]))
}

describe('classic art page', () => {
  it('has both anchors and shows every picture', () => {
    const { container } = render(<ArtPage />)
    expect(container.querySelector('section#art')).toBeTruthy()
    expect(container.querySelector('section#tattoo-designs')).toBeTruthy()
    const expected = artMedia().reduce((n, g) => n + g.items.length, 0) + tattooMedia().length
    expect(container.querySelectorAll('img:not(dialog img)').length).toBe(expected)
  })

  it('has one h1 and no skipped heading levels', () => {
    const { container } = render(<ArtPage />)
    const levels = headingLevels(container)
    expect(levels.filter((l) => l === 1).length).toBe(1)
    levels.forEach((l, i) => expect(i === 0 || l <= levels[i - 1]! + 1).toBe(true))
  })

  it('says "Art" once, as the section heading, with no eyebrow repeating it over the h1', () => {
    render(<ArtPage />)
    expect(screen.getAllByText(artIntro.heading, { exact: true })).toHaveLength(1)
    expect(screen.getByText(artIntro.heading, { exact: true }).tagName).toBe('H2')
  })
})

describe('classic contact page', () => {
  it('gives the links section no label that repeats the h1', () => {
    const { container } = render(<ContactPage />)
    const title = classicPage('contact').title
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(title)
    expect(container.querySelectorAll(`[aria-label="${title}"]`)).toHaveLength(0)
  })

  it('links the email, opens other sites safely, and has the form', () => {
    const { container } = render(<ContactPage />)
    expect(container.querySelector(`a[href="mailto:${site.email}"]`)).toBeTruthy()
    const external = container.querySelector<HTMLAnchorElement>(`a[href="${site.linkedin}"]`)!
    expect(external.getAttribute('rel')).toBe('noopener noreferrer')
    expect(external.textContent).toContain('opens in a new tab')
    expect(screen.getByRole('heading', { name: classic.copy.formHeading })).toBeTruthy()
    expect(container.querySelector('form')).toBeTruthy()
  })

  it('has no planet-only wording, one h1 and ordered headings', () => {
    const { container } = render(<ContactPage />)
    expect(container.textContent).not.toMatch(/send me a letter|letter box/i)
    const levels = headingLevels(container)
    expect(levels.filter((l) => l === 1).length).toBe(1)
    levels.forEach((l, i) => expect(i === 0 || l <= levels[i - 1]! + 1).toBe(true))
  })
})
