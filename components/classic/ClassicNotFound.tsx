import { classic } from '@/content/classic'
import { classicPage } from '@/lib/classic/paths'
import { Button, Section } from './ui'

/** The traditional site's 404 body. The root not-found wraps it in ClassicShell. */
export function ClassicNotFound() {
  return (
    <Section title={classic.copy.notFoundTitle} level={1}>
      <p className="max-w-[60ch] text-lg text-c-ink-soft">{classic.copy.notFoundBody}</p>
      <div className="mt-8">
        <Button href={classicPage('projects').path} variant="primary">
          {classic.copy.allProjects}
        </Button>
      </div>
    </Section>
  )
}
