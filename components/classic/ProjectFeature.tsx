import Image from 'next/image'
import Link from 'next/link'
import { projectCopy, projectStatusLabel } from '@/content/projects'
import { classic } from '@/content/classic'
import type { DistrictId, Project } from '@/content/types'
import { classicProjectPath } from '@/lib/classic/paths'
import { StackChips } from '@/components/primitives/StackChips'
import { tintOf } from './ui'

/**
 * A project as a case study on the home page: its screenshot beside what it
 * is, the problem it solved and the result, its stack, and a link to the full
 * story. `flip` puts the picture on the right on a wide screen, so a run of
 * them alternates; on a phone the picture is always on top. Wrap it in a Reveal.
 *
 * The picture links to the same page as the text link, out of the tab order
 * and hidden from screen readers, so each study is one stop for them.
 */
export function ProjectFeature({ project, tint, flip = false }: { project: Project; tint?: DistrictId; flip?: boolean }) {
  const href = classicProjectPath(project.slug)
  const hero = project.media?.hero
  const titleId = `study-${project.slug}`
  return (
    <article aria-labelledby={titleId} className="grid items-center gap-6 lg:grid-cols-2 lg:gap-12">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className={`group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-c-ink/15 bg-c-raised shadow-[0_20px_50px_-24px_rgba(0,0,0,0.6)] ${flip ? 'lg:order-2' : ''}`}
      >
        {hero ? (
          <Image
            src={hero.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <span
            className="flex h-full w-full items-center justify-center font-display text-7xl font-semibold"
            style={{ color: tintOf(tint), background: `color-mix(in srgb, ${tintOf(tint)} 14%, var(--c-surface))` }}
          >
            {project.name.charAt(0)}
          </span>
        )}
      </Link>
      <div>
        <p className="font-mono text-[12px] uppercase tracking-[0.14em]" style={{ color: tintOf(tint) }}>
          {projectStatusLabel(project)}
        </p>
        <h3 id={titleId} className="mt-2 font-display text-3xl font-semibold leading-tight text-c-ink">
          {project.name}
        </h3>
        <p className="mt-1 text-sm text-c-muted">{project.descriptor}</p>
        <p className="mt-4 text-lg leading-relaxed text-c-ink">{project.headline}</p>
        {(project.problem || project.outcome) && (
          <dl className="mt-5 grid gap-4">
            {project.problem && (
              <div>
                <dt className="font-mono text-[12px] uppercase tracking-[0.14em] text-c-muted">{projectCopy.problem}</dt>
                <dd className="m-0 mt-1 leading-relaxed text-c-muted">{project.problem}</dd>
              </div>
            )}
            {project.outcome && (
              <div>
                <dt className="font-mono text-[12px] uppercase tracking-[0.14em] text-c-muted">{projectCopy.outcome}</dt>
                <dd className="m-0 mt-1 leading-relaxed text-c-muted">{project.outcome}</dd>
              </div>
            )}
          </dl>
        )}
        <StackChips stack={project.stack} className="mt-5" />
        <p className="mt-6">
          <Link href={href} className="font-semibold text-c-ink underline decoration-c-gold decoration-2 underline-offset-4 hover:decoration-[3px]">
            {`${classic.copy.readProject} ${project.name}`}
            <span aria-hidden> →</span>
          </Link>
        </p>
      </div>
    </article>
  )
}
