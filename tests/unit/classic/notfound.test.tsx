import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { classic } from '@/content/classic'

let pathname = '/classic/projects/nope'
vi.mock('next/navigation', () => ({ usePathname: () => pathname }))

import { NotFoundSwitch } from '@/components/NotFoundSwitch'
import { ClassicNotFound } from '@/components/classic/ClassicNotFound'

beforeEach(() => {
  pathname = '/classic/projects/nope'
})

describe('NotFoundSwitch', () => {
  const planet = <p>planet 404</p>
  const classicNode = <p>classic 404</p>

  it('shows the classic 404 under /classic', () => {
    render(<NotFoundSwitch planet={planet} classic={classicNode} />)
    expect(screen.getByText('classic 404')).toBeTruthy()
    expect(screen.queryByText('planet 404')).toBeNull()
  })

  it('shows the planet 404 anywhere else', () => {
    pathname = '/places/nope'
    render(<NotFoundSwitch planet={planet} classic={classicNode} />)
    expect(screen.getByText('planet 404')).toBeTruthy()
    expect(screen.queryByText('classic 404')).toBeNull()
  })
})

describe('ClassicNotFound', () => {
  it('has one h1, the body copy and a link to the projects page', () => {
    render(<ClassicNotFound />)
    const h1s = screen.getAllByRole('heading', { level: 1 })
    expect(h1s).toHaveLength(1)
    expect(h1s[0].textContent).toBe(classic.copy.notFoundTitle)
    // A colour the classic palette has (an unknown class would leave the body in the inherited colour).
    expect(screen.getByText(classic.copy.notFoundBody)).toHaveClass('text-c-muted')
    const link = screen.getByRole('link', { name: classic.copy.allProjects })
    expect(link.getAttribute('href')).toBe('/classic/projects')
  })
})
