import { Reveal } from '@/components/classic/Reveal'
import { Timeline } from '@/components/classic/Timeline'
import { Card, Divider, Figures, ResumeButton, Section } from '@/components/classic/ui'
import { StackChips } from '@/components/primitives/StackChips'
import { build, lead } from '@/content/about'
import { profileCopy, skills, summary } from '@/content/profile'
import { education, employer, growth, milestones } from '@/content/timeline'
import { classicMetadata } from '@/lib/classic/metadata'
import { classicPage } from '@/lib/classic/paths'
import { newestFirst, roleDates } from '@/lib/profile'

export const metadata = classicMetadata('experience')

/** The résumé as a page: summary, every role newest first, the numbers, education and skills. */
export default function ClassicExperience() {
  const entries = newestFirst(milestones).map((role, i) => ({
    key: role.from,
    dates: roleDates(role),
    title: role.title,
    points: role.points,
    current: i === 0 && !role.to,
  }))
  return (
    <>
      <section className="mx-auto w-full max-w-[1200px] px-5 pb-2 pt-12 sm:px-8 sm:pt-16">
        <h1 className="font-display text-5xl font-semibold leading-[1.05] text-c-ink sm:text-6xl">{classicPage('experience').title}</h1>
        <p className="mt-5 max-w-[70ch] text-lg leading-relaxed text-c-muted">{summary}</p>
        <div className="mt-6">
          <ResumeButton />
        </div>
      </section>

      <Section title={employer.name} eyebrow={`${employer.where} · ${employer.tenure}`}>
        <Timeline entries={entries} />
      </Section>

      <Divider />
      <Section title={profileCopy.figures}>
        <Reveal>
          <Figures figures={lead.figures} />
        </Reveal>
        <div className="mt-4">
          <Reveal>
            <Figures figures={build.figures} />
          </Reveal>
        </div>
        <h3 className="mt-12 font-display text-2xl font-semibold text-c-ink">{growth.label}</h3>
        <div className="mt-5">
          <Figures figures={growth.series.map((s) => ({ value: String(s.value), label: s.period }))} />
        </div>
        <p className="mt-5 max-w-[70ch] text-[15px] leading-relaxed text-c-muted">{growth.note}</p>
      </Section>

      <Divider />
      <Section title={profileCopy.education}>
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
          {education.map((d) => (
            <li key={d.degree}>
              <Card>
                <h3 className="font-display text-xl font-semibold text-c-ink">{d.degree}</h3>
                <p className="mt-2 text-sm text-c-muted">{`${d.school} · ${d.year}`}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Divider />
      <Section title={profileCopy.skills}>
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
          {skills.map((group) => (
            <li key={group.group}>
              <Card>
                <h3 className="font-display text-xl font-semibold text-c-ink">{group.group}</h3>
                <StackChips stack={[...group.items]} className="mt-3" />
                {group.note && <p className="mt-3 text-[13px] leading-snug text-c-muted">{group.note}</p>}
              </Card>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
