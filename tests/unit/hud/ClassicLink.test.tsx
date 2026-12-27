import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { classic } from '@/content/classic'
import { importsOf } from '../importGraph'

let pathname = '/places/beacon'
vi.mock('next/navigation', () => ({ usePathname: () => pathname }))

import { ClassicLink } from '@/components/hud/ClassicLink'

const LINE = 'Prefer a more traditional website? View that here.'

beforeEach(() => {
  pathname = '/places/beacon'
})

describe('ClassicLink', () => {
  it('reads the entry line word for word, with only "here" linked to the matching classic page', () => {
    render(<ClassicLink variant="header" />)
    const link = screen.getByRole('link')
    expect(link).toHaveTextContent(/^here$/)
    expect(link).toHaveAttribute('href', '/classic/projects/beacon')
    expect(link.closest('p')).toHaveTextContent(new RegExp(`^${LINE.replace(/[.?]/g, '\\$&')}$`))
    expect(`${classic.entry.before}${classic.entry.link}${classic.entry.after}`).toBe(LINE)
  })

  it('the header line stays on a phone, kept to the proof row\'s width there', () => {
    pathname = '/'
    render(<ClassicLink variant="header" />)
    const line = screen.getByRole('link').closest('p')!
    expect(line.className).not.toMatch(/max-\[820px\]:hidden/)
    expect(line).toHaveClass('max-[820px]:w-[min(calc(100vw-52px),270px)]')
  })

  it('while her greeting is open, on any screen, the line moves from under the headline into the greeting', () => {
    pathname = '/'
    render(<ClassicLink variant="header" />)
    expect(screen.getByRole('link').closest('p')).toHaveClass('hud-classic')
    const css = readFileSync('app/globals.css', 'utf8')
    // Not inside a media query: a wide screen too.
    expect(css).toMatch(/\n  body:has\(\.guide-bubble\[data-greeting\]\) \.hud-classic \{\s*display: none;/)
  })

  it('on a phone the numbers step aside too while her greeting is open, to make the bubble room', () => {
    const css = readFileSync('app/globals.css', 'utf8')
    expect(css).toMatch(/@media \(max-width: 820px\) \{\s*body:has\(\.guide-bubble\[data-greeting\]\) \[data-proof\] \{\s*display: none;/)
  })

  it('the greeting line is the entry line with only "here" linked, shown on every screen', () => {
    pathname = '/'
    render(<ClassicLink variant="greeting" />)
    const link = screen.getByRole('link')
    expect(link).toHaveTextContent(/^here$/)
    expect(link).toHaveAttribute('href', '/classic')
    const line = link.closest('p')!
    expect(line).toHaveTextContent(LINE)
    expect(line).toHaveClass('guide-classic')
    expect(line.className).not.toMatch(/hidden/)
  })

  it('the corner line points at the classic twin of the page it is on', () => {
    pathname = '/about'
    render(<ClassicLink variant="corner" />)
    expect(screen.getByRole('link', { name: 'here' })).toHaveAttribute('href', '/classic/about')
  })

  it('the corner line renders nothing on the home page, which has the header one', () => {
    pathname = '/'
    const { container } = render(<ClassicLink variant="corner" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('the corner line is hidden on a phone, where the menu carries it', () => {
    render(<ClassicLink variant="corner" />)
    expect(screen.getByRole('link').closest('p')!.className).toMatch(/max-\[820px\]:hidden/)
  })

  it('the menu item is the whole line as one link, styled as a menu link', () => {
    render(<ClassicLink variant="menu" />)
    const link = screen.getByRole('link', { name: LINE })
    expect(link).toHaveAttribute('href', '/classic/projects/beacon')
    expect(link).toHaveClass('profile-menu-link')
  })

  it('the poster card carries the same line, with only "here" linked', () => {
    pathname = '/'
    render(<ClassicLink variant="poster" />)
    const link = screen.getByRole('link', { name: 'here' })
    expect(link).toHaveAttribute('href', '/classic')
    expect(link.closest('p')).toHaveTextContent(LINE)
  })

  it.each(['header', 'corner', 'menu', 'poster'] as const)('the %s variant is a plain anchor', (variant) => {
    render(<ClassicLink variant={variant} />)
    expect(screen.getByRole('link')).toBeInstanceOf(HTMLAnchorElement)
  })

  it('does not use next/link: every way in is a full page load', () => {
    expect(importsOf(readFileSync('components/hud/ClassicLink.tsx', 'utf8'))).not.toContain('next/link')
  })
})
