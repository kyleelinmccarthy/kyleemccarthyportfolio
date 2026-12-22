import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ProjectCard } from '@/components/classic/ProjectCard'
import { projectBySlug } from '@/lib/classic/projects'

describe('ProjectCard', () => {
  it('links to the project with name, descriptor and at most 4 chips', () => {
    const beacon = projectBySlug('beacon')!
    const { container } = render(<ProjectCard project={beacon} tint="works" />)
    expect(screen.getByRole('link').getAttribute('href')).toBe('/classic/projects/beacon')
    expect(screen.getByText(beacon.name)).toBeTruthy()
    expect(screen.getByText(beacon.headline)).toBeTruthy()
    expect(container.querySelectorAll('li').length).toBeLessThanOrEqual(4)
  })

  it('shows an initial panel and no image when there is no hero', () => {
    const beacon = { ...projectBySlug('beacon')!, media: undefined }
    const { container } = render(<ProjectCard project={beacon} tint="works" />)
    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText(beacon.name[0]!)).toBeTruthy()
  })
})
