import { Reveal } from '@/components/classic/Reveal'
import { Card, Divider, Figures, Section } from '@/components/classic/ui'
import { about, build, lead } from '@/content/about'
import { classic } from '@/content/classic'
import { offTheClock } from '@/content/interests'
import { principles } from '@/content/principles'
import { classicMetadata } from '@/lib/classic/metadata'
import { classicPage } from '@/lib/classic/paths'

export const metadata = classicMetadata('about')

/**
 * About. The lede is the classic site's own: `about.lede` points at the
 * planet's other pages, and `about.eyebrow` runs into her name on the planet
 * ("Hello, I'm" / "Kylee McCarthy"), so neither is used here.
 */
export default function ClassicAbout() {
  return (
    <>
      <section className="mx-auto w-full max-w-[1200px] px-5 pb-2 pt-12 sm:px-8 sm:pt-16">
        <h1 className="font-display text-5xl font-semibold leading-[1.05] text-c-ink sm:text-6xl">{classicPage('about').title}</h1>
        <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-c-muted">{classic.copyOverrides.aboutLede}</p>
      </section>

      <Section title={about.arc.heading}>
        <p className="max-w-[70ch] text-lg leading-relaxed text-c-muted">{about.arc.lede}</p>
      </Section>

      <Divider />
      <Section eyebrow={lead.eyebrow} title={lead.statement}>
        <p className="max-w-[70ch] text-lg leading-relaxed text-c-muted">{lead.context}</p>
      </Section>

      <Section eyebrow={build.eyebrow} title={build.statement}>
        <p className="max-w-[70ch] text-lg leading-relaxed text-c-muted">{build.context}</p>
        <div className="mt-8">
          <Reveal>
            <Figures figures={build.figures} />
          </Reveal>
        </div>
      </Section>

      <Divider />
      <Section id="work-philosophy" eyebrow={principles.eyebrow} title={principles.heading}>
        <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-3">
          {principles.items.map((item, i) => (
            <Reveal as="li" key={item.title} delay={i * 0.08}>
              <Card>
                <h3 className="font-display text-xl font-semibold text-c-ink">{item.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-c-muted">{item.body}</p>
              </Card>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Divider />
      <Section id="off-the-clock" title={offTheClock.heading}>
        <ul className="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {offTheClock.items.map((item, i) => (
            <Reveal as="li" key={item.title} delay={(i % 3) * 0.08}>
              <Card tint="home">
                <h3 className="font-display text-xl font-semibold text-c-ink">{item.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-c-muted">{item.body}</p>
              </Card>
            </Reveal>
          ))}
        </ul>
      </Section>
    </>
  )
}
