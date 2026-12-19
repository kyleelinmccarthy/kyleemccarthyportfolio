import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PlacePanelBody } from '@/components/panels/registry'
import { onTheGo } from '@/content/onTheGo'
import { projects } from '@/content/projects'
import { placeById } from '@/content/world'

describe('collection panel', () => {
  it('lists exactly four items in order, and the fourth shows its summary', () => {
    render(<PlacePanelBody place={placeById('on-the-go')!} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Paragon',
      'Onboarding',
      'Arc Modules',
      'Tech Processes',
    ])
    const summary = onTheGo.find((item): item is { name: string; summary: string } => 'summary' in item)!.summary
    expect(screen.getAllByRole('listitem')[3]).toHaveTextContent(summary)
  })

  it('shows a project item by its headline', () => {
    render(<PlacePanelBody place={placeById('on-the-go')!} />)
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent(projects.find((p) => p.slug === 'paragon')!.headline)
  })
})
