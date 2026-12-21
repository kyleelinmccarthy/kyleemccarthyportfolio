import { afterEach, describe, it, expect, vi } from 'vitest'
import { act, render, screen, fireEvent } from '@testing-library/react'
import { TourBar } from '@/components/hud/TourBar'
import { tourPlayer } from '@/components/hud/tourPlayer'
import { guide } from '@/content/guide'
import { places } from '@/content/world'
import { tourDwellMs } from '@/lib/world/tour'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))

afterEach(() => {
  push.mockClear()
  act(() => tourPlayer.pause())
  vi.useRealTimers()
})

describe('TourBar', () => {
  it('shows where you are and links both ways, wrapping at the ends', () => {
    render(<TourBar placeId="home" />)
    expect(screen.getByText(`01 / ${places.length} · Home`)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Next place' })).toHaveAttribute('href', '/places/work-philosophy')
    expect(screen.getByRole('link', { name: 'Previous place' })).toHaveAttribute('href', '/places/post')
  })

  it('numbers a later stop and names it', () => {
    render(<TourBar placeId="beacon" />)
    expect(screen.getByText(`04 / ${places.length} · Beacon`)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Next place' })).toHaveAttribute('href', '/places/403hq')
    expect(screen.getByRole('link', { name: 'Previous place' })).toHaveAttribute('href', '/places/off-the-clock')
  })

  it('steps with the arrow keys and leaves with Escape', () => {
    render(<TourBar placeId="beacon" />)
    fireEvent.keyDown(document.body, { key: 'ArrowRight' })
    expect(push).toHaveBeenLastCalledWith('/places/403hq')
    // 403hq has not arrived yet, so back is back from 403hq.
    fireEvent.keyDown(document.body, { key: 'ArrowLeft' })
    expect(push).toHaveBeenLastCalledWith('/places/beacon')
    fireEvent.keyDown(document.body, { key: 'ArrowLeft' })
    expect(push).toHaveBeenLastCalledWith('/places/off-the-clock')
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(push).toHaveBeenLastCalledWith('/')
    expect(push).toHaveBeenCalledTimes(4)
  })

  it('steps on from the last stop asked for when the keys come faster than the pages', () => {
    const { rerender } = render(<TourBar placeId="home" />)
    for (let i = 0; i < 3; i++) fireEvent.keyDown(document.body, { key: 'ArrowRight' })
    expect(push.mock.calls.map(([href]) => href)).toEqual(['/places/work-philosophy', '/places/off-the-clock', '/places/beacon'])
    // A stop on the way arrives: the run carries on from the last one asked for.
    rerender(<TourBar placeId="work-philosophy" />)
    fireEvent.keyDown(document.body, { key: 'ArrowRight' })
    expect(push).toHaveBeenLastCalledWith('/places/403hq')
    // The last one arrives: the next press steps from where the page now is.
    rerender(<TourBar placeId="beacon" />)
    fireEvent.keyDown(document.body, { key: 'ArrowRight' })
    expect(push).toHaveBeenLastCalledWith('/places/aura')
    // Somewhere else arrives (a link, the back button): that is where the next press steps from.
    rerender(<TourBar placeId="art" />)
    fireEvent.keyDown(document.body, { key: 'ArrowRight' })
    expect(push).toHaveBeenLastCalledWith('/places/tattoo-designs')
    fireEvent.keyDown(document.body, { key: 'Escape' })
  })

  it.each(['input', 'textarea', 'select'])('ignores the keys while focus is in a %s', (tag) => {
    render(
      <>
        <TourBar placeId="beacon" />
        {tag === 'input' ? <input aria-label="x" /> : tag === 'textarea' ? <textarea aria-label="x" /> : <select aria-label="x" />}
      </>,
    )
    const field = screen.getByLabelText('x')
    field.focus()
    fireEvent.keyDown(field, { key: 'ArrowRight' })
    fireEvent.keyDown(field, { key: 'Escape' })
    expect(push).not.toHaveBeenCalled()
  })

  it('ignores the keys while focus is in editable content', () => {
    render(
      <>
        <TourBar placeId="beacon" />
        <div data-testid="rich" contentEditable suppressContentEditableWarning />
      </>,
    )
    const rich = screen.getByTestId('rich')
    // jsdom does not compute isContentEditable, so state it the way a browser would.
    Object.defineProperty(rich, 'isContentEditable', { value: true })
    fireEvent.keyDown(rich, { key: 'ArrowLeft' })
    expect(push).not.toHaveBeenCalled()
  })

  it('leaves browser shortcuts alone', () => {
    render(<TourBar placeId="beacon" />)
    fireEvent.keyDown(document.body, { key: 'ArrowLeft', altKey: true })
    fireEvent.keyDown(document.body, { key: 'ArrowRight', metaKey: true })
    expect(push).not.toHaveBeenCalled()
  })

  describe('playing', () => {
    // The clock measures a pause with performance.now(), so the fake clock must move it too.
    const fakeClock = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance', 'Date'] })

    it('steps on by itself once its time at the stop is up', () => {
      fakeClock()
      render(<TourBar placeId="beacon" />)
      act(() => tourPlayer.play())
      expect(screen.getByRole('button', { name: guide.tour.pause })).toBeInTheDocument()
      act(() => vi.advanceTimersByTime(tourDwellMs('beacon') - 1))
      expect(push).not.toHaveBeenCalled()
      act(() => vi.advanceTimersByTime(1))
      expect(push).toHaveBeenLastCalledWith('/places/403hq')
    })

    it('keeps what is left of the time across a pause', () => {
      fakeClock()
      render(<TourBar placeId="beacon" />)
      act(() => tourPlayer.play())
      act(() => vi.advanceTimersByTime(2000))
      fireEvent.click(screen.getByRole('button', { name: guide.tour.pause }))
      act(() => vi.advanceTimersByTime(60_000))
      expect(push).not.toHaveBeenCalled()
      fireEvent.click(screen.getByRole('button', { name: guide.tour.play }))
      act(() => vi.advanceTimersByTime(tourDwellMs('beacon') - 2001))
      expect(push).not.toHaveBeenCalled()
      act(() => vi.advanceTimersByTime(1))
      expect(push).toHaveBeenLastCalledWith('/places/403hq')
    })

    it('pauses when the visitor starts reading the panel, but not for the tour’s own keys', () => {
      render(
        <>
          <main id="main">
            <p>Panel</p>
          </main>
          <TourBar placeId="beacon" />
        </>,
      )
      act(() => tourPlayer.play())
      fireEvent.keyDown(screen.getByText('Panel'), { key: 'ArrowRight' })
      expect(tourPlayer.get()).toBe(true)
      fireEvent.pointerDown(screen.getByText('Panel'))
      expect(tourPlayer.get()).toBe(false)
    })

    it('stops at the last stop, and playing from there starts the tour over', () => {
      const { rerender } = render(<TourBar placeId="tattoo-designs" />)
      act(() => tourPlayer.play())
      rerender(<TourBar placeId="post" />)
      expect(tourPlayer.get()).toBe(false)
      fireEvent.click(screen.getByRole('button', { name: guide.tour.play }))
      expect(push).toHaveBeenLastCalledWith('/places/home')
      expect(tourPlayer.get()).toBe(true)
    })

    it('starts playing from the tour’s start, unless motion is reduced', () => {
      const matchMedia = window.matchMedia
      for (const reduce of [false, true]) {
        window.matchMedia = ((q: string) => ({ matches: reduce && q.includes('reduce'), media: q })) as typeof window.matchMedia
        act(() => tourPlayer.pause())
        act(() => tourPlayer.start())
        expect(tourPlayer.get()).toBe(!reduce)
      }
      window.matchMedia = matchMedia
    })
  })
})
