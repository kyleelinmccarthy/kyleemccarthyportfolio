import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PlacePanelBody } from '@/components/panels/registry'
import { ContactForm } from '@/components/sections/ContactForm'
import { placeById } from '@/content/world'

// The widget is not under test: verify on mount so a submit can go through.
vi.mock('@/components/primitives/Turnstile', async () => {
  const { useEffect } = await import('react')
  return {
    Turnstile: ({ onVerify }: { onVerify: (t: string) => void }) => {
      useEffect(() => onVerify('token'), [onVerify])
      return null
    },
  }
})

afterEach(() => vi.unstubAllGlobals())

async function submit() {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true, message: 'Got it.' }) })
  )
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Name'), 'Ada Lovelace')
  await user.type(screen.getByLabelText('Email'), 'ada@example.com')
  await user.type(screen.getByLabelText('Message'), 'Hello there, this is a real message.')
  await user.click(screen.getByRole('button', { name: 'Send' }))
}

describe('contact panel', () => {
  it('has a form with name, email and message fields, and the hint', () => {
    const { container } = render(<PlacePanelBody place={placeById('post')!} />)
    expect(container.querySelector('form')).not.toBeNull()
    expect(screen.getByLabelText('Name')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Message')).toBeInTheDocument()
    expect(screen.getByText('I read every message, and I’ll write back.')).toBeInTheDocument()
  })
})

describe('ContactForm sent line', () => {
  it('shows the mailbox line by default after a successful send', async () => {
    render(<ContactForm />)
    await submit()
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('In the post. I’ll write back.'))
  })

  it('shows sentText instead when given', async () => {
    render(<ContactForm sentText="Message sent." />)
    await submit()
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Message sent.'))
    expect(screen.queryByText('In the post. I’ll write back.')).toBeNull()
  })
})
