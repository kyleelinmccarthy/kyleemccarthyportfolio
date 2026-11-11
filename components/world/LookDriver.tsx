'use client'

import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { looks } from '@/content/sky'
import type { LookKey } from '@/content/types'
import { easeAmount, easeLook, keyLight, lookColorKeys, lookNumberKeys, toLookState } from '@/lib/world/look'
import { lookUniforms } from './lookUniforms'

/** The phone layout ends here; wider, an open panel covers the right of the view. */
export const PHONE_WIDTH = 820
/** The sun's place across the screen: clear of the panel when one is open on a wide screen. */
const SUN_X = { open: 0.56, clear: 0.8 }
/** A long frame (a hidden tab, a hitch) eases no further than this many seconds would. */
const MAX_STEP = 0.05

/**
 * Eases every shared uniform toward the look for the hour, so a change of
 * theme washes across the world rather than cutting. The first frame, and
 * every frame under reduced motion, arrives at once.
 */
export function LookDriver({ look, placeOpen, reducedMotion }: { look: LookKey; placeOpen: boolean; reducedMotion: boolean }) {
  const goal = useMemo(() => toLookState(looks[look]), [look])
  const current = useRef(toLookState(looks[look]))
  const first = useRef(true)
  const width = useThree((state) => state.size.width)

  useFrame((_, delta) => {
    const step = Math.min(delta, MAX_STEP)
    const k = first.current || reducedMotion ? 1 : easeAmount(step)
    first.current = false

    const now = current.current
    easeLook(now, goal, k)
    for (const key of lookColorKeys) lookUniforms.colors[key].value.copy(now.colors[key])
    for (const key of lookNumberKeys) lookUniforms.numbers[key].value = now.numbers[key]
    keyLight(now.colors.lit, now.colors.shade, lookUniforms.key.value)

    const sun = lookUniforms.sun.value
    const sunX = placeOpen && width > PHONE_WIDTH ? SUN_X.open : SUN_X.clear
    sun.set(sun.x + (sunX - sun.x) * k, now.numbers.sunY)

    if (!reducedMotion) lookUniforms.time.value += step
  })

  return null
}
