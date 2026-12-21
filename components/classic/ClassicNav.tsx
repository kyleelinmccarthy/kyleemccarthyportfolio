'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NameLogo } from '@/components/hud/NameLogo'
import { ThemeToggle } from '@/components/hud/ThemeToggle'
import { classic } from '@/content/classic'
import { planetHrefFor } from '@/lib/classic/links'
import { classicPage, normalisePath } from '@/lib/classic/paths'

const LINK = 'rounded-full px-4 py-2 text-[15px] text-c-muted hover:bg-c-raised hover:text-c-ink aria-[current=page]:bg-c-raised aria-[current=page]:font-semibold aria-[current=page]:text-c-ink'
const PLATE = 'rounded-full border border-c-ink/35 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.13em] text-c-ink hover:bg-c-raised'

/** Which page the path belongs to: a project page belongs to Projects. */
function currentId(pathname: string): string | null {
  const path = normalisePath(pathname)
  const exact = classic.pages.find((p) => p.path === path)
  if (exact) return exact.id
  return path.startsWith(`${classicPage('projects').path}/`) ? 'projects' : null
}

/** The page links, the theme toggle and the way to the planet: one set, shown inline or inside the phone menu. */
function Items({ pathname }: { pathname: string }) {
  const current = currentId(pathname)
  return (
    <>
      {classic.pages.map((page) => (
        <Link key={page.id} href={page.path} aria-current={page.id === current ? 'page' : undefined} className={LINK}>
          {page.label}
        </Link>
      ))}
      <ThemeToggle bare className={PLATE} />
      {/* A plain anchor: a full page load into the planet, never a client-side move. */}
      <a href={planetHrefFor(pathname)} className={PLATE}>
        {classic.copy.interactive}
      </a>
    </>
  )
}

/**
 * The sticky top bar: the signature, the pages, the theme toggle and the
 * interactive version. At 820px and below everything but the signature folds
 * into a native <details> menu, which works without JavaScript too.
 */
export function ClassicNav() {
  const pathname = usePathname() ?? ''
  const menu = useRef<HTMLDetailsElement>(null)

  // Moving to another page closes the menu.
  useEffect(() => {
    menu.current?.removeAttribute('open')
  }, [pathname])

  return (
    <header className="sticky top-0 z-40 border-b border-c-ink/15 bg-c-bg/85 backdrop-blur-md">
      <nav aria-label={classic.copy.mainNav} className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link href={classicPage('home').path} className="whitespace-nowrap text-[30px] leading-none text-c-ink">
          <NameLogo />
        </Link>

        <div className="flex items-center gap-1 max-[820px]:hidden">
          <Items pathname={pathname} />
        </div>

        <details ref={menu} className="group relative min-[821px]:hidden">
          <summary className="flex min-h-[44px] cursor-pointer list-none items-center rounded-full border border-c-ink/35 px-5 font-mono text-[11px] uppercase tracking-[0.13em] text-c-ink marker:hidden [&::-webkit-details-marker]:hidden">
            {classic.copy.menu}
          </summary>
          <div className="absolute right-0 top-[calc(100%+0.75rem)] flex w-[min(18rem,calc(100vw-2.5rem))] flex-col items-stretch gap-1 rounded-2xl border border-c-ink/20 bg-c-surface p-3 shadow-[0_16px_48px_-8px_rgba(0,0,0,0.6)] [&>*]:text-center">
            <Items pathname={pathname} />
          </div>
        </details>
      </nav>
    </header>
  )
}
