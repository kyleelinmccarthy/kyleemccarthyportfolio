import { Reveal } from '@/components/classic/Reveal'
import { Card, Divider, Eyebrow, Section } from '@/components/classic/ui'
import { ContactForm } from '@/components/sections/ContactForm'
import { classic } from '@/content/classic'
import { contact } from '@/content/contact'
import { profileCopy } from '@/content/profile'
import { site } from '@/content/site'
import { classicMetadata } from '@/lib/classic/metadata'
import { classicPage } from '@/lib/classic/paths'
import { contactLinks, EXTERNAL_LINK } from '@/lib/profile'

export const metadata = classicMetadata('contact')

/** Contact: every way to reach her, then the message form. */
export default function ClassicContact() {
  return (
    <>
      <header className="mx-auto w-full max-w-[1200px] px-5 pb-2 pt-12 sm:px-8 sm:pt-16">
        <Eyebrow>{`${profileCopy.contact.location} ${site.location}`}</Eyebrow>
        <h1 className="font-display text-5xl font-semibold leading-[1.05] text-c-ink sm:text-6xl">{classicPage('contact').title}</h1>
      </header>

      <section aria-label={classicPage('contact').title} className="mx-auto w-full max-w-[1200px] px-5 py-8 sm:px-8">
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
          {contactLinks(site).map((link, i) => (
            <Reveal as="li" key={link.id} delay={i * 0.06}>
              <Card>
                <span className="block font-mono text-[12px] uppercase tracking-[0.18em] text-c-muted">{link.label}</span>
                <a
                  href={link.href}
                  {...(link.external ? EXTERNAL_LINK : {})}
                  {...(link.download ? { download: true } : {})}
                  className="mt-2 block break-words text-lg text-c-ink after:absolute after:inset-0 after:content-['']"
                >
                  {link.text}
                  {link.external ? <span className="sr-only"> ({profileCopy.contact.newTab})</span> : null}
                </a>
              </Card>
            </Reveal>
          ))}
        </ul>
      </section>

      <Divider />
      <Section title={classic.copy.formHeading}>
        <p className="mb-6 max-w-[60ch] text-lg leading-relaxed text-c-muted">{contact.mailbox.hint}</p>
        <div className="max-w-[640px]">
          <ContactForm sentText={classic.copy.formSent} />
        </div>
      </Section>
    </>
  )
}
