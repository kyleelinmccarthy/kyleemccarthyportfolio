import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act, fireEvent } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { ThemeProvider } from '@/components/hud/ThemeProvider'
import { classic } from '@/content/classic'
import { importsOf } from '../importGraph'

let pathname = '/classic'
vi.mock('next/navigation', () => ({ usePathname: () => pathname }))

const config = vi.hoisted(() => ({ enabled: true, reversed: false }))
vi.mock('@/content/classic', async (orig) => {
  const mod = await orig<typeof import('@/content/classic')>()
  return {
    ...mod,
    classic: {
      ...mod.classic,
      get returnPopup() {
        return { ...mod.classic.returnPopup, enabled: config.enabled }
      },
      // Reordering the pages is a normal edit to the config: nothing may depend on where a page sits.
      get pages() {
        return config.reversed ? [...mod.classic.pages].reverse() : mod.classic.pages
      },
    },
  }
})

import { ReturnPopup } from '@/components/classic/ReturnPopup'
import { ClassicNav } from '@/components/classic/ClassicNav'
import { ClassicFooter } from '@/components/classic/ClassicFooter'
import { ClassicShell } from '@/components/classic/ClassicShell'
import { Reveal } from '@/components/classic/Reveal'

const KEY = classic.returnPopup.storageKey
const DELAY = classic.returnPopup.delayMs

beforeEach(() => {
  vi.useFakeTimers()
  pathname = '/classic'
  config.enabled = true
  config.reversed = false
  sessionStorage.clear()
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms))

describe('ReturnPopup', () => {
  it('is absent before the delay and present after', () => {
    render(<ReturnPopup />)
    wait(DELAY - 1)
    expect(screen.queryByRole('complementary')).toBeNull()
    wait(1)
    expect(screen.getByRole('complementary', { name: classic.returnPopup.text })).toBeInTheDocument()
  })

  it('links to the same content on the planet, as a plain anchor', () => {
    pathname = '/classic/projects/beacon'
    render(<ReturnPopup />)
    wait(DELAY)
    const link = screen.getByRole('link', { name: classic.returnPopup.link })
    expect(link).toHaveAttribute('href', '/places/beacon')
    expect(link).not.toHaveAttribute('data-next-link')
  })

  it('closes, remembers it, and stays closed on a re-render', () => {
    const { rerender } = render(<ReturnPopup />)
    wait(DELAY)
    fireEvent.click(screen.getByRole('button', { name: classic.returnPopup.close }))
    expect(screen.queryByRole('complementary')).toBeNull()
    expect(sessionStorage.getItem(KEY)).toBe('1')
    rerender(<ReturnPopup />)
    wait(DELAY * 2)
    expect(screen.queryByRole('complementary')).toBeNull()
  })

  it('does not show once closed earlier in the visit', () => {
    sessionStorage.setItem(KEY, '1')
    render(<ReturnPopup />)
    wait(DELAY * 2)
    expect(screen.queryByRole('complementary')).toBeNull()
  })

  it('still shows and closes when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    render(<ReturnPopup />)
    wait(DELAY)
    expect(screen.getByRole('complementary')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: classic.returnPopup.close }))
    expect(screen.queryByRole('complementary')).toBeNull()
  })

  it('never renders when switched off', () => {
    config.enabled = false
    const { container } = render(<ReturnPopup />)
    wait(DELAY * 3)
    expect(container).toBeEmptyDOMElement()
  })

  it('does not take focus', () => {
    render(<ReturnPopup />)
    wait(DELAY)
    expect(document.body).toHaveFocus()
  })
})

describe('ClassicNav', () => {
  const renderNav = () =>
    render(
      <ThemeProvider>
        <ClassicNav />
      </ThemeProvider>,
    )

  it('marks Projects current on a project page, and only Projects', () => {
    pathname = '/classic/projects/aura'
    renderNav()
    const current = screen.getAllByRole('link', { current: 'page' })
    expect(current.length).toBeGreaterThan(0)
    expect(current.every((a) => a.textContent === 'Projects')).toBe(true)
  })

  it('still marks Projects current on a project page when the pages are reordered', () => {
    config.reversed = true
    pathname = '/classic/projects/aura'
    renderNav()
    const current = screen.getAllByRole('link', { current: 'page' })
    expect(current.length).toBeGreaterThan(0)
    expect(current.every((a) => a.textContent === 'Projects')).toBe(true)
  })

  it('is labelled from the classic copy', () => {
    renderNav()
    expect(screen.getByRole('navigation', { name: classic.copy.mainNav })).toBeInTheDocument()
  })

  it('marks Home current at the root, and ignores a trailing slash', () => {
    pathname = '/classic/about/'
    renderNav()
    expect(screen.getAllByRole('link', { current: 'page' }).every((a) => a.textContent === 'About')).toBe(true)
  })

  it('links the signature to /classic', () => {
    renderNav()
    expect(screen.getAllByRole('link', { name: /Kylee McCarthy/ })[0]).toHaveAttribute('href', '/classic')
  })

  it('has a plain anchor to the planet, and next/link is not used for it', () => {
    pathname = '/classic/projects/aura'
    renderNav()
    for (const link of screen.getAllByRole('link', { name: classic.copy.interactive })) {
      expect(link).toBeInstanceOf(HTMLAnchorElement)
      expect(link.getAttribute('href')).toMatch(/\/places\/aura$/)
      expect(link).not.toHaveAttribute('data-next-link')
    }
  })

  it('folds into a native details menu', () => {
    renderNav()
    const summary = screen.getByText(classic.copy.menu)
    expect(summary.tagName).toBe('SUMMARY')
    expect(summary.closest('details')).not.toBeNull()
  })
})

describe('ClassicFooter', () => {
  it('has the contact links, the résumé, the interactive link, the year and the note', () => {
    pathname = '/classic/art'
    render(<ClassicFooter />)
    expect(document.querySelector('a[href^="mailto:"]')).not.toBeNull()
    expect(document.querySelector('a[href$=".pdf"][download]')).not.toBeNull()
    expect(screen.getByRole('link', { name: classic.copy.interactive })).toHaveAttribute('href', '/places/art')
    expect(screen.getByText(new RegExp(`© ${new Date().getFullYear()} Kylee McCarthy`))).toBeInTheDocument()
    expect(screen.getByText(classic.copy.footerNote)).toBeInTheDocument()
  })

  it('opens external links in a new tab, with the words for a screen reader', () => {
    render(<ClassicFooter />)
    const github = document.querySelector('a[href*="github.com"]') as HTMLAnchorElement
    expect(github.target).toBe('_blank')
    expect(github.rel).toContain('noopener')
  })
})

describe('ClassicShell', () => {
  it('carries data-site on its own root, with a skip link, main and the footer', () => {
    const { container } = render(
      <ThemeProvider>
        <ClassicShell>
          <p>Body</p>
        </ClassicShell>
      </ThemeProvider>,
    )
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveAttribute('data-site', 'classic')
    expect(screen.getByRole('link', { name: classic.copy.skipToContent })).toHaveAttribute('href', '#main')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main')
    expect(screen.getByRole('main')).toHaveTextContent('Body')
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })
})

describe('Reveal', () => {
  it('shows at once when there is no IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    render(<Reveal>hi</Reveal>)
    expect(screen.getByText('hi')).toHaveAttribute('data-shown')
    vi.unstubAllGlobals()
  })

  it('shows once it intersects, then disconnects', () => {
    let callback: IntersectionObserverCallback = () => {}
    const disconnect = vi.fn()
    class FakeObserver {
      constructor(cb: IntersectionObserverCallback, public options?: IntersectionObserverInit) {
        callback = cb
        observed.options = options
      }
      observe() {}
      unobserve() {}
      disconnect = disconnect
    }
    const observed: { options?: IntersectionObserverInit } = {}
    vi.stubGlobal('IntersectionObserver', FakeObserver)
    render(<Reveal>hi</Reveal>)
    const el = screen.getByText('hi')
    expect(el).toHaveAttribute('data-reveal')
    expect(el).not.toHaveAttribute('data-shown')
    expect(observed.options?.threshold).toBe(0.1)
    act(() => callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver))
    expect(el).toHaveAttribute('data-shown')
    expect(disconnect).toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})

describe('plain anchors to the planet', () => {
  it.each(['ClassicFooter', 'ReturnPopup'])('%s does not import next/link', (name) => {
    expect(importsOf(readFileSync(`components/classic/${name}.tsx`, 'utf8'))).not.toContain('next/link')
  })
})

describe('reduced motion', () => {
  const css = readFileSync('components/classic/classic.css', 'utf8')
  const block = css.slice(css.indexOf('@media (prefers-reduced-motion'))

  it('does not blanket-cancel transforms, which layout relies on', () => {
    const wildcard = block.split('}').filter((rule) => /\[data-site='classic'\] \*[\s,{]/.test(rule + ' '))
    expect(wildcard.length).toBeGreaterThan(0)
    expect(wildcard.some((rule) => /transform/.test(rule))).toBe(false)
  })

  it('still turns off the transforms the site adds for motion', () => {
    expect(block).toMatch(/\.c-card:hover[^}]*transform: none/)
    expect(block).toMatch(/\.c-popup[^}]*transform: none/)
    expect(block).toMatch(/\[data-reveal\]:not\(\[data-shown\]\)[^}]*transform: none/)
  })

  it('hides the skip link without a transform', () => {
    const source = readFileSync('components/classic/ClassicShell.tsx', 'utf8')
    expect(source).not.toMatch(/translate/)
  })
})
