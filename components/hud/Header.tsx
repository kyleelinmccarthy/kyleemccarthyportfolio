import Link from 'next/link'
import { hero } from '@/content/about'
import { site } from '@/content/site'
import { tourOrder } from '@/content/world'
import { placeHref } from '@/lib/world/route'
import { ClassicLink } from './ClassicLink'
import { Greeting } from './Greeting'
import { IndexButton } from './IndexDrawer'
import { NameLogo } from './NameLogo'
import { ProfileNav } from './ProfileNav'
import { StartTourLink } from './StartTourLink'
import { Proof } from './Proof'
import { ThemeToggle } from './ThemeToggle'

/**
 * The name, the role line and the controls. On a phone the controls fold into
 * the one menu (`ProfileNav`), but for the tour's start on the home page. On the home page the name is
 * the page's <h1> and the headline and greeting sit under it; on a place page
 * the place is the <h1> and the name is a link home. The Navigation control (`site.indexLabel`) is a
 * button on the home page (it opens the drawer) and a link to /#index elsewhere.
 */
export function Header({ home }: { home: boolean }) {
  // The signature's hands run small for their size, so it is set larger than the print it replaced.
  const wordmark = `m-0 block text-ink no-underline text-[46px] min-[821px]:max-[1000px]:text-[30px] ${home ? 'max-[820px]:text-[34px]' : 'max-[820px]:text-[22px]'}`
  // A place page's row is cramped on a phone, so its control shrinks.
  const compact = home ? '' : 'max-[820px]:px-2.5 max-[820px]:py-2.5 max-[820px]:text-[10px] max-[820px]:tracking-[0.08em]'
  // On a phone these live in the menu instead.
  const inMenuOnPhone = 'max-[820px]:hidden'

  return (
    <header>
      <div
        className={`fixed left-10 top-9 z-[5] max-w-[440px] max-[820px]:max-w-[250px] ${
          home ? 'max-[820px]:left-[26px] max-[820px]:top-[26px]' : 'max-[820px]:left-3.5 max-[820px]:top-3.5'
        }`}
      >
        {/*
          The name stays put, on a plate while the planet is behind it (`.hud-name`, globals.css); no map label shows
          under it. The role line, headline and greeting give way to the planet when the camera comes in close (R31).
        */}
        <div data-covers-labels className="hud-name">
          {home ? (
            <h1 className={wordmark}>
              <NameLogo />
            </h1>
          ) : (
            <p className="m-0">
              <Link href="/" className={wordmark}>
                <NameLogo />
              </Link>
            </p>
          )}
        </div>
        <div data-covers-labels data-gives-way>
          <p
            className={`mt-[9px] font-mono text-[10.5px] uppercase tracking-[0.13em] text-muted ${
              home ? '' : 'max-[820px]:hidden'
            }`}
          >
            {site.roleLine}
          </p>
          {home ? (
            <>
              <p className="mb-2.5 mt-6 font-display text-[21px] font-medium leading-[1.24] text-ink max-[820px]:mt-3 max-[820px]:text-base">
                {hero.headline}
              </p>
              <Proof />
              {/* The way into the classic site, on a phone too (where the menu also carries it). */}
              <ClassicLink variant="header" />
              <Greeting className="hud-hello" />
            </>
          ) : null}
        </div>
      </div>

      <nav
        aria-label="Main"
        data-covers-labels
        className={`fixed right-10 top-9 z-[5] flex gap-2 max-[820px]:flex-wrap max-[820px]:justify-end ${
          home
            ? 'hud-nav-home max-[820px]:bottom-[26px] max-[820px]:right-[26px] max-[820px]:top-auto'
            : 'hud-nav-place max-[820px]:right-3.5 max-[820px]:top-3.5'
        }`}
      >
        <StartTourLink href={placeHref(tourOrder[0]!)} className={`hud-btn hud-btn-primary glass ${home ? '' : inMenuOnPhone}`}>
          {site.tourLabel} <span aria-hidden>→</span>
        </StartTourLink>
        {home ? (
          <IndexButton className={`hud-btn glass ${inMenuOnPhone}`} />
        ) : (
          <Link href="/#index" className={`hud-btn glass ${inMenuOnPhone}`}>
            {site.indexLabel}
          </Link>
        )}
        {/* About, Experience and Contact: the profile, one press from every page. On a phone, the whole menu. */}
        <ProfileNav home={home} compact={compact} />
        <ClassicLink variant="button" />
        <ThemeToggle className={inMenuOnPhone} />
      </nav>
    </header>
  )
}
