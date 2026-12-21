import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PlacePanelBody } from '@/components/panels/registry'
import { principles } from '@/content/principles'
import { placeById } from '@/content/world'

describe('principles panel', () => {
  it('shows the three principles with their text', () => {
    render(<PlacePanelBody place={placeById('work-philosophy')!} />)
    expect(principles.items).toHaveLength(3)
    for (const p of principles.items) {
      expect(screen.getByRole('heading', { name: p.title })).toBeInTheDocument()
      expect(screen.getByText(p.body)).toBeInTheDocument()
    }
  })
})
