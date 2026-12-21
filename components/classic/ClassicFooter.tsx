'use client'

import { usePathname } from 'next/navigation'
import { classic } from '@/content/classic'
import { site } from '@/content/site'
import { planetHrefFor } from '@/lib/classic/links'
import { profileCopy } from '@/content/profile'
import { contactLinks, EXTERNAL_LINK } from '@/lib/profile'
import { ResumeButton } from './ui'

const LINK = 'text-c-ink underline decoration-c-ink/35 decoration-1 underline-offset-4 hover:decoration-c-gold hover:decoration-2'

/**
 * The foot of every classic page: her links, the résumé, the way back to the
 * planet, the year and a line of credit. A client component only because the
 * way back depends on the page it is on.
 */
export function ClassicFooter() {
  const pathname = usePathname() ?? ''
  // The résumé has its own button.
  const links = contactLinks(site).filter((l) => l.id !== 'resume')

  return (
    <footer className="mt-12 border-t border-c-ink/15 bg-c-surface/60">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-start md:justify-between">
        <ul className="flex flex-col gap-3 text-[15px]">
          {links.map((l) => (
            <li key={l.id}>
              <span className="mr-3 inline-block w-20 font-mono text-[11px] uppercase tracking-[0.13em] text-c-muted">{l.label}</span>
              <a href={l.href} className={LINK} {...(l.external ? EXTERNAL_LINK : {})}>
                {l.text}
                {l.external && <span className="sr-only"> ({profileCopy.contact.newTab})</span>}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <ResumeButton />
          {/* A plain anchor: a full page load into the planet. */}
          <a
            href={planetHrefFor(pathname)}
            className="inline-flex min-h-[44px] items-center rounded-full border border-c-ink/35 px-6 text-[15px] font-semibold text-c-ink hover:bg-c-raised"
          >
            {classic.copy.interactive}
          </a>
        </div>
      </div>
      <p className="mx-auto max-w-[1200px] px-5 pb-10 text-sm text-c-muted sm:px-8">
        <span>
          © {new Date().getFullYear()} {site.name}
        </span>
        <span aria-hidden> · </span>
        <span>{classic.copy.footerNote}</span>
      </p>
    </footer>
  )
}
