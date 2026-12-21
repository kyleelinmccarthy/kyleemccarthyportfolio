'use client'

import { createElement, useEffect, useRef, useState } from 'react'
import type { ElementType, ReactNode } from 'react'

/**
 * Fades its content up the first time it scrolls into view. The hiding rule
 * lives in classic.css and applies only once the page's script has run
 * (`html[data-js]`), so without JavaScript everything is simply visible.
 *
 * Reveal wraps content; never put `data-reveal` and the `.c-card` class on the
 * same element, because both animate `transform` and `transition`, and the
 * later rule would cancel the earlier one. Wrap the card in a Reveal instead.
 *
 * Where there is no IntersectionObserver the content shows at once.
 */
export function Reveal({
  as = 'div',
  children,
  delay = 0,
  className,
}: {
  as?: ElementType
  children: ReactNode
  /** Seconds to wait once it is in view, to stagger a row of reveals. */
  delay?: number
  className?: string
}) {
  const ref = useRef<HTMLElement | null>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return createElement(
    as,
    {
      ref,
      className,
      style: delay ? { transitionDelay: `${delay}s` } : undefined,
      'data-reveal': '',
      'data-shown': shown ? '' : undefined,
    },
    children,
  )
}
