'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { CSSProperties } from 'react'
import { guide } from '@/content/guide'
import { districts, placeById, tourOrder } from '@/content/world'
import { keyIsThePages } from '@/lib/keys'
import { placeHref } from '@/lib/world/route'
import { isLastStop, tourDwellMs, tourIndex, tourStep } from '@/lib/world/tour'
import { tourPlayer, useTourPlaying } from './tourPlayer'

/** Set on the bar, to the place's id, once its keys are listened for: what a test waits on before pressing one. */
export const KEYS_READY = 'data-keys-for'

/** The id of the place's content, where a press or a scroll means the visitor is reading: the playing tour pauses. */
const READING_IN = 'main'

/** The keys the bar answers to (see below). */
const TOUR_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'Escape'])

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * The stops the arrow keys have asked for and not yet reached, in order. A
 * hammered key presses again before the next page arrives, so each press steps
 * on from the last stop asked for rather than from the page still showing. It
 * lives outside the bar because the bar is mounted afresh with each place.
 */
let requested: string[] = []

/** Whether the page is hidden (another tab, a locked phone): the playing tour holds its place until it shows again. */
function usePageHidden(): boolean {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const read = () => setHidden(document.hidden)
    read()
    document.addEventListener('visibilitychange', read)
    return () => document.removeEventListener('visibilitychange', read)
  }, [])
  return hidden
}

/**
 * Previous / play-pause / "04 / 21 · Beacon" / next. On a place page the arrow
 * keys step along the tour and Escape returns to the planet.
 *
 * Playing (`tourPlayer`), it steps on by itself after `tourDwellMs` at each
 * stop, and the current stop's dash fills as the time runs. It pauses when the
 * visitor presses, scrolls or types in the place's panel (they are reading),
 * holds while the page is hidden, and stops at the last stop. On a phone it
 * stands just above the place's sheet (`--sheet-top`, set by `PlaceSheet`).
 */
export function TourBar({ placeId }: { placeId: string }) {
  const router = useRouter()
  const bar = useRef<HTMLElement>(null)
  const playing = useTourPlaying()
  const hidden = usePageHidden()
  const last = isLastStop(placeId)
  const dwell = tourDwellMs(placeId)
  // What is left of the time at this stop, carried across a pause; and whether it has started running here.
  const remaining = useRef(dwell)
  const [begun, setBegun] = useState(false)
  const running = playing && !hidden && !last

  // Arriving at the last stop asked for, or somewhere else entirely, ends the run of presses.
  useEffect(() => {
    if (!requested.includes(placeId) || requested[requested.length - 1] === placeId) requested = []
  }, [placeId])

  const step = useCallback(
    (delta: 1 | -1) => {
      const to = tourStep(requested[requested.length - 1] ?? placeId, delta)
      requested.push(to)
      router.push(placeHref(to))
    },
    [router, placeId],
  )

  // Each stop starts with its full time, and its dash empty until the clock first runs there.
  useEffect(() => {
    remaining.current = dwell
    setBegun(false)
  }, [placeId, dwell])

  // The clock: on to the next stop when this one's time is up. A pause keeps what is left.
  useEffect(() => {
    if (!running) return
    setBegun(true)
    const started = performance.now()
    const timer = window.setTimeout(() => step(1), remaining.current)
    return () => {
      window.clearTimeout(timer)
      remaining.current = Math.max(0, remaining.current - (performance.now() - started))
    }
  }, [running, step])

  // The tour's end: playing stops there.
  useEffect(() => {
    if (last) tourPlayer.pause()
  }, [last])

  // A press, a scroll or a key in the panel means the visitor is reading: pause, and let them.
  useEffect(() => {
    if (!playing) return
    const panel = document.getElementById(READING_IN)
    if (!panel) return
    // The tour's own keys step along it; they are not reading.
    const pause = (e: Event) => {
      if (e instanceof KeyboardEvent && TOUR_KEYS.has(e.key)) return
      tourPlayer.pause()
    }
    const events = ['pointerdown', 'wheel', 'keydown'] as const
    for (const type of events) panel.addEventListener(type, pause, { passive: true })
    return () => {
      for (const type of events) panel.removeEventListener(type, pause)
    }
  }, [playing])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Not while typing, and not while the character picker is open: its Escape closes it and nothing more.
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !keyIsThePages(e.target)) return
      if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
      else if (e.key === 'Escape') {
        requested = []
        tourPlayer.pause()
        router.push('/')
      }
    }
    window.addEventListener('keydown', onKey)
    const el = bar.current
    el?.setAttribute(KEYS_READY, placeId)
    return () => {
      window.removeEventListener('keydown', onKey)
      el?.removeAttribute(KEYS_READY)
    }
  }, [router, placeId, step])

  const here = tourIndex(placeId)
  const place = placeById(placeId)
  if (!place || here < 0) return null

  const toggle = () => {
    if (playing) return tourPlayer.pause()
    // Play from the last stop starts the tour over.
    if (last) step(1)
    tourPlayer.play()
  }

  return (
    <nav ref={bar} aria-label="Tour" data-covers-labels className="tour-bar hud-enter">
      <Link href={placeHref(tourStep(placeId, -1))} aria-label="Previous place" className="hud-btn glass tour-step">
        <span aria-hidden>←</span>
      </Link>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? guide.tour.pause : guide.tour.play}
        title={playing ? guide.tour.pause : guide.tour.play}
        className="hud-btn glass tour-step"
      >
        <span aria-hidden>{playing ? '❚❚' : '▶'}</span>
      </button>
      <div className="glass tour-where">
        <div className="tour-label">{`${pad(here + 1)} / ${tourOrder.length} · ${place.name}`}</div>
        <div aria-hidden className="tour-dashes">
          {tourOrder.map((id, i) => {
            const district = districts.find((d) => d.id === placeById(id)?.district)
            const filling = i === here && begun && !last
            return (
              <i
                key={id}
                style={{ '--c': district?.color, '--dwell': `${dwell}ms` } as CSSProperties}
                className={`tour-dash${i < here || (i === here && !filling) ? ' tour-dash-done' : ''}`}
              >
                {filling && <span className="tour-fill" data-running={running ? '' : undefined} />}
              </i>
            )
          })}
        </div>
      </div>
      <Link href={placeHref(tourStep(placeId, 1))} aria-label="Next place" className="hud-btn glass tour-step">
        <span aria-hidden>→</span>
      </Link>
    </nav>
  )
}
