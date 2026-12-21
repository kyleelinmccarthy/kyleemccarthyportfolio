import { classic } from '@/content/classic'
import { ProjectCard } from '@/components/classic/ProjectCard'
import { Reveal } from '@/components/classic/Reveal'
import { Card, Divider, Section } from '@/components/classic/ui'
import { classicMetadata } from '@/lib/classic/metadata'
import { classicPage } from '@/lib/classic/paths'
import { projectGroups } from '@/lib/classic/projects'

export const metadata = classicMetadata('projects')

/** Every project, grouped by district as the planet groups them. */
export default function ClassicProjects() {
  const groups = projectGroups()
  return (
    <>
      <section className="mx-auto w-full max-w-[1200px] px-5 pb-2 pt-12 sm:px-8 sm:pt-16">
        <h1 className="font-display text-5xl font-semibold leading-[1.05] text-c-ink sm:text-6xl">{classicPage('projects').title}</h1>
        <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-c-muted">{classic.copy.projectsLede}</p>
      </section>
      {groups.map(({ district, sections }, gi) => (
        <div key={district.id}>
          {gi > 0 && <Divider />}
          <Section id={district.id} tint={district.id} eyebrow={district.name} title={district.blurb}>
            {sections.map((section) => (
              <div key={section.id} className="mt-10 first:mt-0">
                {section.heading && (
                  <h3 id={section.id} className="mb-6 scroll-mt-24 font-display text-2xl font-semibold text-c-ink">
                    {section.heading}
                  </h3>
                )}
                <ul className="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
                  {section.projects.map((project, i) => (
                    <Reveal as="li" key={project.slug} delay={(i % 3) * 0.08}>
                      <ProjectCard project={project} tint={district.id} />
                    </Reveal>
                  ))}
                  {section.notes.map((note) => (
                    <li key={note.name}>
                      <Card tint={district.id}>
                        <h4 className="font-display text-xl font-semibold text-c-ink [overflow-wrap:anywhere]">{note.name}</h4>
                        <p className="mt-2 text-sm leading-relaxed text-c-muted">{note.summary}</p>
                      </Card>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Section>
        </div>
      ))}
    </>
  )
}
