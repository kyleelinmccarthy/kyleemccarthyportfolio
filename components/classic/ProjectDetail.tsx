import Image from 'next/image'
import Link from 'next/link'
import { Gallery } from '@/components/media/Gallery'
import { StackChips } from '@/components/primitives/StackChips'
import { caseStudies, placardCopy } from '@/content/caseStudies'
import { classic } from '@/content/classic'
import { projectCopy, projectStatusLabel } from '@/content/projects'
import type { Project } from '@/content/types'
import { classicPage } from '@/lib/classic/paths'
import { neighbours, projectGroup } from '@/lib/classic/projects'
import { districts } from '@/content/world'
import { ProjectCard } from './ProjectCard'
import { Reveal } from './Reveal'
import { Button, Eyebrow, tintOf } from './ui'

/** One labelled passage (problem, what was built, ...). */
function Passage({ label, children }: { label: string; children: string }) {
  return (
    <div className="mt-8 max-w-[70ch]">
      <dt className="mb-2 font-mono text-[12px] uppercase tracking-[0.16em] text-c-muted">{label}</dt>
      <dd className="m-0 text-lg leading-relaxed text-c-ink">{children}</dd>
    </div>
  )
}

/**
 * A project's whole page body on the classic site: back link, heading block,
 * links, hero, headline, passages, facts, placard, gallery, stack and the
 * neighbouring projects. Every optional part leaves nothing behind when absent.
 */
export function ProjectDetail({ project }: { project: Project }) {
  const tint = projectGroup(project.slug)
  const districtName = districts.find((d) => d.id === tint)?.name
  const hero = project.media?.hero
  const gallery = project.media?.gallery
  const placard = caseStudies.find((c) => c.slug === project.slug)?.placard
  const { previous, next } = neighbours(project.slug)
  const { copy } = classic
  const facts = project.facts ?? []
  const lines = placard
    ? ([
        [placardCopy.hard, placard.hard],
        [placardCopy.threwAway, placard.threwAway],
        [placardCopy.differently, placard.differently],
        [placardCopy.builtFor, placard.builtFor],
      ] as const)
    : []

  return (
    <article className="mx-auto w-full max-w-[1000px] px-5 py-12 sm:px-8 sm:py-16">
      <Link href={classicPage('projects').path} className="inline-flex min-h-[44px] items-center font-semibold text-c-ink underline underline-offset-4">
        <span aria-hidden>←</span> {copy.backToProjects}
      </Link>
      <header className="mt-6">
        {districtName && <Eyebrow tint={tint}>{districtName}</Eyebrow>}
        <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-c-ink [overflow-wrap:anywhere] [text-wrap:balance] sm:text-5xl">{project.name}</h1>
        <p className="mt-3 text-lg text-c-muted">{project.descriptor}</p>
        <p className="mt-4">
          <span
            className="inline-block rounded-full border px-3 py-1 font-mono text-[12px] uppercase tracking-[0.14em] text-c-ink"
            style={{ borderColor: tintOf(tint) }}
          >
            {projectStatusLabel(project)}
          </span>
        </p>
        {project.links && project.links.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {project.links.map((link, i) => (
              <Button key={link.url} href={link.url} variant={i === 0 ? 'primary' : 'ghost'} external>
                {link.label ?? projectCopy.visit}
              </Button>
            ))}
          </div>
        )}
      </header>

      {hero && (
        <div
          className="relative mt-8 aspect-[16/10] overflow-hidden rounded-2xl border border-c-ink/15 bg-c-raised"
          style={hero.size ? { aspectRatio: `${hero.size[0]} / ${hero.size[1]}` } : undefined}
        >
          <Image src={hero.src} alt={hero.alt} fill priority sizes="(min-width: 1000px) 936px, 100vw" className="object-cover object-top" />
        </div>
      )}

      <p className="mt-8 max-w-[60ch] font-display text-2xl font-semibold leading-snug text-c-ink [text-wrap:balance]">{project.headline}</p>

      <dl className="m-0">
        {project.problem && <Passage label={projectCopy.problem}>{project.problem}</Passage>}
        <Passage label={projectCopy.built}>{project.built}</Passage>
        {project.outcome && <Passage label={projectCopy.outcome}>{project.outcome}</Passage>}
        {project.sinceLaunch && <Passage label={projectCopy.sinceLaunch}>{project.sinceLaunch}</Passage>}
      </dl>

      {facts.length > 0 && (
        <dl className="m-0 mt-10 border-t border-c-ink/15">
          {facts.map((fact) => (
            <div key={fact.label} className="grid gap-1 border-b border-c-ink/15 py-3 sm:grid-cols-[200px_1fr] sm:gap-6">
              <dt className="font-mono text-sm text-c-muted">{fact.label}</dt>
              <dd className="m-0 text-c-ink [overflow-wrap:anywhere]">{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {placard && (
        <details className="mt-10 rounded-2xl border border-c-ink/15 bg-c-surface px-5 py-4">
          <summary className="cursor-pointer font-semibold text-c-ink">{placardCopy.hint}</summary>
          <dl className="m-0 pb-2">
            {lines.map(([label, text]) => (
              <Passage key={label} label={label}>
                {text}
              </Passage>
            ))}
          </dl>
        </details>
      )}

      {gallery && gallery.length > 0 && (
        <div className="mt-10">
          <Gallery items={gallery} label={project.name} />
        </div>
      )}

      <StackChips stack={project.stack} className="mt-10" />

      {(previous || next) && (
        <nav aria-label={copy.moreProjects} className="mt-16 grid gap-6 sm:grid-cols-2">
          {/* Unseen: it puts the cards' h3s under an h2 for a screen reader's outline. */}
          <h2 className="sr-only">{copy.moreProjects}</h2>
          {previous ? (
            <Reveal>
              <p className="mb-2 font-mono text-[12px] uppercase tracking-[0.16em] text-c-muted">{copy.previous}</p>
              <ProjectCard project={previous} tint={tint} />
            </Reveal>
          ) : (
            <span />
          )}
          {next && (
            <Reveal delay={0.08}>
              <p className="mb-2 font-mono text-[12px] uppercase tracking-[0.16em] text-c-muted sm:text-right">{copy.next}</p>
              <ProjectCard project={next} tint={tint} />
            </Reveal>
          )}
        </nav>
      )}
    </article>
  )
}
