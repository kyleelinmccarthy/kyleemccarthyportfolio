import Link from 'next/link'
import type { ReactNode } from 'react'
import { resumeLabel } from '@/content/about'
import { site } from '@/content/site'
import type { DistrictId } from '@/content/types'
import { classicProjectPath, isClassicPath } from '@/lib/classic/paths'
import { projectBySlug } from '@/lib/classic/projects'
import { profileCopy } from '@/content/profile'
import { EXTERNAL_LINK } from '@/lib/profile'

/*
 * The small shared pieces of the classic site's look. Presentational only:
 * no state, no effects, so pages (server components) use them freely.
 * Links inside the classic site use next/link; anything else is a plain <a>.
 */

const TINT: Record<DistrictId, string> = {
  works: 'var(--c-tint-works)',
  frenzy: 'var(--c-tint-frenzy)',
  hours: 'var(--c-tint-hours)',
  studio: 'var(--c-tint-studio)',
  home: 'var(--c-tint-home)',
}

/** A district's colour as a CSS value; gold with none. */
export function tintOf(tint?: DistrictId): string {
  return tint ? TINT[tint] : 'var(--c-gold)'
}

/** The small tracked mono label above a heading, in the section's tint. */
export function Eyebrow({ children, tint }: { children: ReactNode; tint?: DistrictId }) {
  return (
    <p className="mb-3 font-mono text-[12px] uppercase tracking-[0.18em]" style={{ color: tintOf(tint) }}>
      {children}
    </p>
  )
}

/** A hairline with a ✦ in the middle. */
export function Divider() {
  return (
    <div aria-hidden className="mx-auto my-4 flex max-w-[1200px] items-center gap-4 px-5 text-c-gold sm:px-8">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-c-ink/25" />
      <span className="text-sm">✦</span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-c-ink/25" />
    </div>
  )
}

/** A block of the page: an optional eyebrow, a heading (an h2, or the page's h1 with `level={1}`), then the content. */
export function Section({
  id,
  tint,
  eyebrow,
  title,
  level = 2,
  children,
}: {
  id?: string
  tint?: DistrictId
  eyebrow?: string
  title: string
  level?: 1 | 2
  children?: ReactNode
}) {
  const Heading = level === 1 ? 'h1' : 'h2'
  const size = level === 1 ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl'
  return (
    <section id={id} className="mx-auto w-full max-w-[1200px] scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16">
      {eyebrow && <Eyebrow tint={tint}>{eyebrow}</Eyebrow>}
      <Heading className={`font-display font-semibold leading-[1.08] tracking-tight text-c-ink [text-wrap:balance] ${size}`}>{title}</Heading>
      {children && <div className="mt-8">{children}</div>}
    </section>
  )
}

/**
 * A rounded card, a link when it has an `href`. Its top edge carries the
 * tint. Wrap it in a Reveal; never put data-reveal on the card itself.
 */
export function Card({ href, tint, children, className = '' }: { href?: string; tint?: DistrictId; children: ReactNode; className?: string }) {
  const classes = `c-card relative block h-full overflow-hidden rounded-2xl border border-c-ink/15 bg-c-surface p-5 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_10px_30px_-12px_rgba(0,0,0,0.45)] hover:shadow-[0_1px_2px_rgba(0,0,0,0.2),0_16px_40px_-10px_rgba(0,0,0,0.5),0_0_28px_-8px_var(--c-gold)] ${className}`
  const edge = <span aria-hidden className="absolute inset-x-0 top-0 h-[3px]" style={{ background: tintOf(tint) }} />
  if (!href) {
    return (
      <div className={classes}>
        {edge}
        {children}
      </div>
    )
  }
  const Anchor = isClassicPath(href) ? Link : 'a'
  return (
    <Anchor href={href} className={classes}>
      {edge}
      {children}
    </Anchor>
  )
}

const BUTTON = {
  // Gold as a fill, with the dark text made for it.
  primary: 'bg-c-gold text-c-on-gold shadow-[0_6px_20px_-6px_var(--c-gold)] hover:brightness-110',
  ghost: 'border border-c-ink/35 bg-transparent text-c-ink hover:bg-c-raised',
} as const

/** A pill button or link. External ones open a new tab and say so to a screen reader. */
export function Button({
  href,
  variant,
  external = false,
  download = false,
  children,
}: {
  href: string
  variant: 'primary' | 'ghost'
  external?: boolean
  download?: boolean
  children: ReactNode
}) {
  const className = `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[15px] font-semibold transition-[filter,background-color] ${BUTTON[variant]}`
  if (external) {
    return (
      <a href={href} className={className} {...EXTERNAL_LINK}>
        {children}
        <span className="sr-only"> ({profileCopy.contact.newTab})</span>
      </a>
    )
  }
  if (!download && isClassicPath(href)) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    )
  }
  return (
    <a href={href} className={className} {...(download ? { download: '' } : {})}>
      {children}
    </a>
  )
}

/** The résumé download. */
export function ResumeButton() {
  return (
    <Button href={site.resumePath} variant="ghost" download>
      {resumeLabel}
    </Button>
  )
}

/** A figure: its value, the words that say what it counts, and the project it is about, if one. */
export type Figure = { value: string; label: string; project?: string }

/**
 * A row of big numbers, each with the words that say what it counts. A figure
 * about one project links to that project's page, so no number stands alone.
 */
export function Figures({ figures }: { figures: readonly Figure[] }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
      {figures.map((f) => {
        const project = f.project ? projectBySlug(f.project) : undefined
        return (
          <div key={f.label} className="flex flex-col rounded-2xl border border-c-ink/15 bg-c-surface p-5">
            <dt className="mt-1 text-sm leading-snug text-c-muted [order:2]">{f.label}</dt>
            <dd className="m-0 font-display text-4xl font-semibold text-c-ink [order:1]">{f.value}</dd>
            {project && (
              <dd className="m-0 mt-3 text-sm [order:3]">
                <Link href={classicProjectPath(project.slug)} className="font-semibold text-c-ink underline decoration-c-gold decoration-2 underline-offset-4">
                  {project.name}
                  <span aria-hidden> →</span>
                </Link>
              </dd>
            )}
          </div>
        )
      })}
    </dl>
  )
}
