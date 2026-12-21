'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { isClassicPath } from '@/lib/classic/paths'

/**
 * The root not-found renders every unmatched address, outside any route
 * group's layout. This picks which site's 404 to show from the address. Both
 * versions arrive as props, so the planet's stays server-rendered.
 */
export function NotFoundSwitch({ planet, classic }: { planet: ReactNode; classic: ReactNode }) {
  return <>{isClassicPath(usePathname()) ? classic : planet}</>
}
