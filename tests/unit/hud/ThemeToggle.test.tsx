import { afterEach, describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from '@/components/hud/ThemeProvider'
import { ThemeToggle } from '@/components/hud/ThemeToggle'
import { THEME_STORAGE_KEY } from '@/lib/theme'

function renderToggle(initial: 'day' | 'night') {
  // The init script has already run by the time React mounts; mimic that.
  document.documentElement.setAttribute('data-theme', initial)
  return render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>,
  )
}

/** The picture the button shows: it has no words of its own. */
const icon = (button: HTMLElement) => button.querySelector('svg')?.getAttribute('data-icon')

afterEach(() => {
  window.sessionStorage.clear()
  document.documentElement.removeAttribute('data-theme')
})

describe('ThemeToggle', () => {
  it('shows a moon, not words, and is named "Switch to night" in the day', () => {
    renderToggle('day')
    const button = screen.getByRole('button', { name: 'Switch to night' })
    expect(icon(button)).toBe('night')
    expect(button).toHaveTextContent(/^$/)
    expect(button).toHaveAttribute('title', 'Switch to night')
  })

  it('shows a sun and is named "Switch to day" at night', () => {
    renderToggle('night')
    const button = screen.getByRole('button', { name: 'Switch to day' })
    expect(icon(button)).toBe('day')
  })

  it('switches to night when clicked in the day, and remembers it for the visit', async () => {
    renderToggle('day')
    await userEvent.click(screen.getByRole('button', { name: 'Switch to night' }))
    expect(document.documentElement.getAttribute('data-theme')).toBe('night')
    expect(window.sessionStorage.getItem(THEME_STORAGE_KEY)).toBe('night')
    expect(icon(screen.getByRole('button', { name: 'Switch to day' }))).toBe('day')
  })

  it('switches to day when clicked at night', async () => {
    renderToggle('night')
    await userEvent.click(screen.getByRole('button', { name: 'Switch to day' }))
    expect(document.documentElement.getAttribute('data-theme')).toBe('day')
    expect(window.sessionStorage.getItem(THEME_STORAGE_KEY)).toBe('day')
    expect(icon(screen.getByRole('button', { name: 'Switch to night' }))).toBe('night')
  })
})
