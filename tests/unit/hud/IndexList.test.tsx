import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { IndexList } from '@/components/hud/IndexList'
import { places, tourDistricts as districts, tourOrder } from '@/content/world'

describe('IndexList', () => {
  it('links every place under its district, numbered in tour order', () => {
    render(<IndexList districts={districts} places={places} tourOrder={tourOrder} />)
    expect(screen.getAllByRole('link')).toHaveLength(places.length)
    expect(screen.getByRole('link', { name: /04\s*Beacon/ })).toHaveAttribute('href', '/places/beacon')
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'About Me',
      'Professional Projects',
      'Personal Projects',
      'Indie Game Dev',
      'Art & Design',
    ])
    // Read top to bottom, the numbers count up, but for the letterbox: it stays with Home, and is the tour's last stop.
    const numbers = screen.getAllByRole('link').map((a) => Number(a.textContent!.slice(0, 2)))
    expect(screen.getByRole('link', { name: new RegExp(`${places.length}\\s*Send me a letter`) })).toHaveAttribute('href', '/places/post')
    expect(numbers.filter((n) => n !== places.length)).toEqual(Array.from({ length: places.length - 1 }, (_, i) => i + 1))
    expect(numbers.indexOf(places.length)).toBe(3)
  })

  it('is the navigation landmark named "Every place", with the id the Index control points at', () => {
    render(<IndexList districts={districts} places={places} tourOrder={tourOrder} />)
    const nav = screen.getByRole('navigation', { name: 'Every place' })
    expect(nav).toHaveAttribute('id', 'index')
  })

  it('lists each district’s places under its own heading, in tour order', () => {
    render(<IndexList districts={districts} places={places} tourOrder={tourOrder} />)
    const works = screen.getByRole('heading', { level: 2, name: 'Professional Projects' }).closest('section')!
    expect(within(works).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '/places/beacon',
      '/places/403hq',
      '/places/aura',
      '/places/ruckus',
      '/places/nbs-website',
      '/places/syncbridge',
      '/places/on-the-go',
    ])
  })
})
