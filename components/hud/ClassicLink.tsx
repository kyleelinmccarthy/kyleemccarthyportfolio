'use client'

import { usePathname } from 'next/navigation'
import { classic } from '@/content/classic'
import { classicHrefFor } from '@/lib/classic/links'

type Variant = 'button' | 'header' | 'greeting' | 'menu' | 'poster'

/** The word "here", underlined in the accent: the only part of the line that is a link. */
const HERE = 'text-ink underline decoration-accent decoration-2 underline-offset-[3px] hover:decoration-[3px]'

/**
 * The planet's way into the classic site, always to the page there that shows
 * what this one does (a place's project lands on that project's page). It is a
 * button on every page, and on the home page also a sentence: "Prefer a more
 * traditional website? View that here.", with only "here" a link.
 *
 * - `button`: a control in the header, on every page of a wide screen.
 * - `menu`: the same control as an item in the phone menu, on every page.
 * - `header`: on the home page, under the proof figures, on a phone too (smaller there, and no
 *   wider than the proof row); it gives way with the headline. It steps aside while the guide's
 *   greeting is open (`.hud-classic`, globals.css; on a phone the proof figures do too), and the
 *   greeting carries it.
 * - `greeting`: the last line of the guide's greeting, on every screen (`.guide-classic`), so a
 *   first-time visitor sees it where they look first, at the moment they choose how to look around.
 * - `poster`: a card over the stand-in picture when the world cannot be drawn, for the
 *   visitor who gets the least from the planet.
 *
 * Always a plain anchor, never next/link: a full page load resolves the theme
 * afresh and lets go of the planet's graphics memory.
 */
export function ClassicLink({ variant }: { variant: Variant }) {
  const pathname = usePathname() ?? '/'
  const href = classicHrefFor(pathname)
  const { button, before, link, after } = classic.entry

  if (variant === 'button' || variant === 'menu') {
    return (
      <a href={href} className={variant === 'menu' ? 'profile-menu-link' : 'hud-btn glass max-[820px]:hidden'}>
        {button}
      </a>
    )
  }

  const line = (
    <>
      {before}
      <a href={href} className={HERE}>
        {link}
      </a>
      {after}
    </>
  )

  if (variant === 'poster') {
    return (
      <div className="classic-poster pointer-events-none fixed inset-0 z-[3] grid place-items-center p-6">
        <p className="glass pointer-events-auto m-0 max-w-[340px] rounded-2xl px-7 py-6 text-center font-display text-[20px] font-medium leading-[1.35] text-ink">
          {line}
        </p>
      </div>
    )
  }

  if (variant === 'greeting') {
    return <p className="guide-classic mb-0 mt-3 text-[13px] leading-[1.45] text-muted">{line}</p>
  }

  return (
    <p className="hud-classic mb-0 mt-3 text-[13px] leading-[1.45] text-muted max-[820px]:w-[min(calc(100vw-52px),270px)] max-[820px]:text-[12px]">
      {line}
    </p>
  )
}
