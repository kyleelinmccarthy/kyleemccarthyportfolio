'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import { tourPlayer } from './tourPlayer'

/** A link to the tour's first stop that starts the tour playing as it is followed (`tourPlayer.start`). */
export function StartTourLink({ onClick, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        tourPlayer.start()
        onClick?.(e)
      }}
    />
  )
}
