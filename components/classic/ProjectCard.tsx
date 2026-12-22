import Image from 'next/image'
import { projectStatusLabel } from '@/content/projects'
import type { DistrictId, Project } from '@/content/types'
import { classicProjectPath } from '@/lib/classic/paths'
import { StackChips } from '@/components/primitives/StackChips'
import { Card, tintOf } from './ui'

/**
 * A project as a card: its hero at 16:10 (or a tinted panel with its initial
 * when it has none), the name, what it is in a line and in a sentence or two,
 * its status and the first few tech chips. The whole card links to the project's page. Wrap it in a Reveal.
 */
export function ProjectCard({ project, tint }: { project: Project; tint?: DistrictId }) {
  const hero = project.media?.hero
  return (
    <Card href={classicProjectPath(project.slug)} tint={tint}>
      <div className="relative -mx-5 -mt-5 mb-4 aspect-[16/10] overflow-hidden bg-c-raised">
        {hero ? (
          <Image src={hero.src} alt={hero.alt} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        ) : (
          <div
            aria-hidden
            className="flex h-full w-full items-center justify-center font-display text-6xl font-semibold"
            style={{ color: tintOf(tint), background: `color-mix(in srgb, ${tintOf(tint)} 14%, var(--c-surface))` }}
          >
            {project.name.charAt(0)}
          </div>
        )}
      </div>
      <h3 className="font-display text-xl font-semibold leading-snug text-c-ink [overflow-wrap:anywhere]">{project.name}</h3>
      <p className="mt-1 text-sm text-c-muted">{project.descriptor}</p>
      <p className="mt-3 text-[15px] leading-relaxed text-c-ink">{project.headline}</p>
      <p className="mt-3 font-mono text-[12px] uppercase tracking-[0.14em]" style={{ color: tintOf(tint) }}>
        {projectStatusLabel(project)}
      </p>
      <StackChips stack={project.stack?.slice(0, 4)} />
    </Card>
  )
}
