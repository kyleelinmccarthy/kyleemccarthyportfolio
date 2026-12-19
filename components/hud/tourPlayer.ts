'use client'

import { useSyncExternalStore } from 'react'

/**
 * Whether the tour is playing: stepping on to the next stop by itself after a
 * while at each (`tourDwellMs`). It lives outside React's tree because the
 * tour bar is mounted afresh at every place, and it lasts for the page only:
 * a reload or a fresh visit starts paused.
 *
 * Starting the tour ("Take the tour", the guide's "Show me around") plays it,
 * unless the visitor asks for reduced motion: then it waits for them to press
 * play or step along themselves.
 */
let playing = false
const listeners = new Set<() => void>()

function set(next: boolean) {
  if (next === playing) return
  playing = next
  for (const listener of listeners) listener()
}

const reducedMotion = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const tourPlayer = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  get: () => playing,
  play: () => set(true),
  pause: () => set(false),
  /** The tour is starting: play it, unless motion is reduced. */
  start: () => set(!reducedMotion()),
}

/** Whether the tour is playing, followed as it changes. Paused on the server. */
export function useTourPlaying(): boolean {
  return useSyncExternalStore(tourPlayer.subscribe, tourPlayer.get, () => false)
}
