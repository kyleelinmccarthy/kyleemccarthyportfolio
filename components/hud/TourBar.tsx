'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { CSSProperties } from 'react'
import { districts, placeById, tourOrder } from '@/content/world'
import { placeHref } from '@/lib/world/route'
import { tourIndex, tourStep } from '@/lib/world/tour'

const pad = (n: number) => String(n).padStart(2, '0')

function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  )
}

/**
 * Previous / "03 / 19 · Beacon" / next, as links. On a place page the arrow
 * keys step along the tour and Escape returns to the planet.
 */
export function TourBar({ placeId }: { placeId: string }) {
  const router = useRouter()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || isEditable(e.target)) return
      if (e.key === 'ArrowRight') router.push(placeHref(tourStep(placeId, 1)))
      else if (e.key === 'ArrowLeft') router.push(placeHref(tourStep(placeId, -1)))
      else if (e.key === 'Escape') router.push('/')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [router, placeId])

  const here = tourIndex(placeId)
  const place = placeById(placeId)
  if (!place || here < 0) return null

  return (
    <nav
      aria-label="Tour"
      className="fixed bottom-8 left-1/2 z-[8] flex -translate-x-1/2 items-center gap-2 max-[820px]:bottom-auto max-[820px]:left-3.5 max-[820px]:right-3.5 max-[820px]:top-3.5 max-[820px]:translate-x-0"
    >
      <Link href={placeHref(tourStep(placeId, -1))} aria-label="Previous place" className="hud-btn glass">
        <span aria-hidden>←</span>
      </Link>
      <div className="glass min-w-[236px] px-[13px] py-[9px] text-center max-[820px]:min-w-0 max-[820px]:flex-1">
        <div className="font-mono text-[10.5px] uppercase tracking-[0.13em] text-ink">
          {`${pad(here + 1)} / ${tourOrder.length} · ${place.name}`}
        </div>
        <div aria-hidden className="mt-1.5 flex justify-center gap-[3px]">
          {tourOrder.map((id, i) => {
            const district = districts.find((d) => d.id === placeById(id)?.district)
            return (
              <i
                key={id}
                style={{ '--c': district?.color } as CSSProperties}
                className={`h-[3px] w-[9px] min-w-[3px] rounded-sm ${i <= here ? 'bg-[var(--c)]' : 'bg-line'}`}
              />
            )
          })}
        </div>
      </div>
      <Link href={placeHref(tourStep(placeId, 1))} aria-label="Next place" className="hud-btn glass">
        <span aria-hidden>→</span>
      </Link>
    </nav>
  )
}
