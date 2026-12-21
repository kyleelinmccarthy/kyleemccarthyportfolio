'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { classic } from '@/content/classic'
import { readStored, writeStored } from '@/lib/deviceStorage'
import { planetHrefFor } from '@/lib/classic/links'

/**
 * The way back to the planet: a small card, bottom right, that slides in a
 * moment after the page loads. It is not a modal and never takes focus; the
 * live region announces it politely. Closing it hides it for the rest of the
 * visit (blocked storage only means it is not remembered). The nav and footer
 * keep their own link, so nothing depends on this.
 *
 * The link is a plain anchor on purpose: a full page load resolves the theme
 * afresh and lets the planet start clean.
 */
export function ReturnPopup() {
  const { returnPopup } = classic
  const pathname = usePathname() ?? ''
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (!returnPopup.enabled) return
    const timer = setTimeout(() => {
      if (readStored('session', returnPopup.storageKey) !== '1') setShown(true)
    }, returnPopup.delayMs)
    return () => clearTimeout(timer)
  }, [returnPopup.enabled, returnPopup.delayMs, returnPopup.storageKey])

  if (!returnPopup.enabled) return null

  const close = () => {
    writeStored('session', returnPopup.storageKey, '1')
    setShown(false)
  }

  return (
    // z-30: above the page, below the nav's phone menu (z-40).
    <div aria-live="polite" className="fixed bottom-4 right-4 z-30 max-w-[calc(100vw-2rem)]">
      {shown && (
        <aside
          aria-label={returnPopup.text}
          className="c-popup flex items-center gap-3 rounded-2xl border border-c-ink/20 bg-c-surface py-3 pl-5 pr-3 shadow-[0_12px_40px_-8px_rgba(0,0,0,0.5),0_0_24px_-6px_var(--c-gold)]"
        >
          <p className="text-sm leading-snug text-c-ink">
            {returnPopup.text}{' '}
            <a
              href={planetHrefFor(pathname)}
              className="whitespace-nowrap font-semibold text-c-ink underline decoration-c-gold decoration-2 underline-offset-4 hover:decoration-4"
            >
              {returnPopup.link}
            </a>
          </p>
          <button
            type="button"
            onClick={close}
            aria-label={returnPopup.close}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg leading-none text-c-muted hover:bg-c-raised hover:text-c-ink"
          >
            <span aria-hidden>×</span>
          </button>
        </aside>
      )}
    </div>
  )
}
