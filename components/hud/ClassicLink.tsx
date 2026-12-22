'use client'

import { usePathname } from 'next/navigation'
import { classic } from '@/content/classic'
import { classicHrefFor } from '@/lib/classic/links'
import { normalisePath } from '@/lib/classic/paths'

type Variant = 'header' | 'greeting' | 'corner' | 'menu' | 'poster'

/** The word "here", underlined in the accent: the only part of the line that is a link. */
const HERE = 'text-ink underline decoration-accent decoration-2 underline-offset-[3px] hover:decoration-[3px]'

/**
 * The planet's way into the classic site: "Prefer a more traditional website?
 * View that here.", with "here" pointing at the classic page that shows what
 * this one does (a place's project lands on that project's page).
 *
 * - `header`: on the home page, under the proof figures, on a phone too (smaller there, and no
 *   wider than the proof row); it gives way with the headline. On a phone it steps aside, with the
 *   proof figures, while the guide's greeting is open (`.hud-classic`, globals.css), and the
 *   greeting carries it.
 * - `greeting`: the last line of the guide's greeting, on a phone only (`.guide-classic`), so
 *   a first-time visitor on a phone sees it at the moment they choose how to look around.
 * - `corner`: a quiet line low in the frame's bottom right, on every other page: under the
 *   view readout, and below the tour bar, which it shares the foot of the screen with on a
 *   narrow window (so its line box is kept to 14px). The home page has the header one, and
 *   on a phone the menu carries it.
 * - `menu`: an item in the phone menu, the whole line as one link, on every page.
 * - `poster`: a card over the stand-in picture when the world cannot be drawn, for the
 *   visitor who gets the least from the planet.
 *
 * Always a plain anchor, never next/link: a full page load resolves the theme
 * afresh and lets go of the planet's graphics memory.
 */
export function ClassicLink({ variant }: { variant: Variant }) {
  const pathname = usePathname() ?? '/'
  const href = classicHrefFor(pathname)
  const { before, link, after } = classic.entry

  if (variant === 'menu') {
    return (
      <a href={href} className="profile-menu-link w-60 whitespace-normal py-2.5 leading-[1.4]">
        {`${before}${link}${after}`}
      </a>
    )
  }

  if (variant === 'corner' && normalisePath(pathname) === '/') return null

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
    return <p className="guide-classic mb-0 mt-3 text-[13px] leading-[1.45] text-muted min-[821px]:hidden">{line}</p>
  }

  if (variant === 'corner') {
    return (
      <p
        data-covers-labels
        className="fixed bottom-4 right-10 z-[5] m-0 text-[12px] leading-[14px] text-muted max-[820px]:hidden"
      >
        {line}
      </p>
    )
  }

  return (
    <p className="hud-classic mb-0 mt-3 text-[13px] leading-[1.45] text-muted max-[820px]:w-[min(calc(100vw-52px),270px)] max-[820px]:text-[12px]">
      {line}
    </p>
  )
}
