import Image from 'next/image'
import { artIntro } from '@/content/art'
import { hero, lead, proof } from '@/content/about'
import { classic } from '@/content/classic'
import { site } from '@/content/site'
import { employer, milestones } from '@/content/timeline'
import { NameLogo } from '@/components/hud/NameLogo'
import { ProjectCard } from '@/components/classic/ProjectCard'
import { Reveal } from '@/components/classic/Reveal'
import { Button, Card, Divider, Eyebrow, Figures, ResumeButton, Section } from '@/components/classic/ui'
import { artMedia } from '@/lib/artGroups'
import { classicMetadata } from '@/lib/classic/metadata'
import { classicPage } from '@/lib/classic/paths'
import { projectBySlug, projectGroup } from '@/lib/classic/projects'
import { newestFirst, roleDates } from '@/lib/profile'

export const metadata = classicMetadata('home')

const featured = classic.featured.flatMap((slug) => {
  const project = projectBySlug(slug)
  return project ? [{ project, tint: projectGroup(slug) }] : []
})

/** The traditional site's front page: who she is, her best work, her current role, and a taste of the rest. */
export default function ClassicHome() {
  const current = newestFirst(milestones)[0]
  const artImage = artMedia()[0]?.items[0]
  const { copy } = classic

  return (
    <>
      <section className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <Eyebrow>{site.roleLine}</Eyebrow>
          {/* NameLogo already carries the name as screen-reader text. */}
          <h1 className="font-display text-5xl font-semibold leading-[1.05] text-c-gold sm:text-7xl">
            <NameLogo />
          </h1>
          <p className="mt-6 font-display text-2xl font-semibold leading-snug text-c-ink [text-wrap:balance] sm:text-3xl">{hero.headline}</p>
          <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-c-muted">{hero.why}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ResumeButton />
            <Button href={classicPage('contact').path} variant="primary">
              {classicPage('contact').label}
            </Button>
          </div>
        </div>
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[360px] overflow-hidden rounded-3xl border border-c-ink/15 bg-c-surface shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6)]">
          <Image src="/kylee-portrait-2026.webp" alt={site.portraitAlt} fill priority sizes="(min-width: 1024px) 360px, 80vw" className="object-cover" />
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <Reveal>
          <Figures figures={proof} />
        </Reveal>
      </div>

      <Divider />

      <Section title={copy.featured}>
        <ul className="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map(({ project, tint }, i) => (
            <Reveal as="li" key={project.slug} delay={(i % 3) * 0.08}>
              <ProjectCard project={project} tint={tint} />
            </Reveal>
          ))}
        </ul>
        <p className="mt-8">
          <Button href={classicPage('projects').path} variant="ghost">
            {copy.allProjects}
          </Button>
        </p>
      </Section>

      <Divider />

      <Section title={copy.experience}>
        {current && (
          <Reveal>
            <Card>
              <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-c-muted">{roleDates(current)}</p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-c-ink">{current.title}</h3>
              <p className="mt-1 text-c-muted">{employer.name}</p>
              <p className="mt-4 max-w-[70ch] leading-relaxed text-c-ink">{current.detail}</p>
            </Card>
          </Reveal>
        )}
        <p className="mt-8">
          <Button href={classicPage('experience').path} variant="ghost">
            {copy.fullHistory}
          </Button>
        </p>
      </Section>

      <Divider />

      <section className="mx-auto grid w-full max-w-[1200px] gap-6 px-5 py-12 sm:px-8 sm:py-16 md:grid-cols-2">
        <Reveal>
          <Card href={classicPage('about').path} tint="home">
            <h2 className="font-display text-2xl font-semibold text-c-ink">{copy.aboutTeaser}</h2>
            <p className="mt-3 leading-relaxed text-c-muted">{lead.statement}</p>
            <p className="mt-4 font-semibold text-c-ink">{copy.moreAbout} →</p>
          </Card>
        </Reveal>
        <Reveal delay={0.08}>
          <Card href={classicPage('art').path} tint="studio">
            {artImage && (
              <div className="relative -mx-5 -mt-5 mb-4 aspect-[16/10] overflow-hidden bg-c-raised">
                <Image src={artImage.src} alt={artImage.alt} fill sizes="(min-width: 768px) 560px, 100vw" className="object-cover" />
              </div>
            )}
            <h2 className="font-display text-2xl font-semibold text-c-ink">{copy.artTeaser}</h2>
            <p className="mt-3 leading-relaxed text-c-muted">{artIntro.lede}</p>
            <p className="mt-4 font-semibold text-c-ink">{copy.seeArt} →</p>
          </Card>
        </Reveal>
      </section>
    </>
  )
}
