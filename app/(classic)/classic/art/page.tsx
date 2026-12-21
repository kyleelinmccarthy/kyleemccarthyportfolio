import { Reveal } from '@/components/classic/Reveal'
import { Divider, Eyebrow, Section } from '@/components/classic/ui'
import { Gallery } from '@/components/media/Gallery'
import { artIntro, tattooIntro } from '@/content/art'
import { artMedia, tattooMedia } from '@/lib/artGroups'
import { classicMetadata } from '@/lib/classic/metadata'
import { classicPage } from '@/lib/classic/paths'

export const metadata = classicMetadata('art')

/**
 * Art. The page title is the h1; the two anchors (`art`, `tattoo-designs`) are
 * the ones the planet links to. One wall per medium, then the tattoo designs.
 */
export default function ClassicArt() {
  const groups = artMedia()
  return (
    <>
      <header className="mx-auto w-full max-w-[1200px] px-5 pb-2 pt-12 sm:px-8 sm:pt-16">
        <Eyebrow tint="studio">{artIntro.heading}</Eyebrow>
        <h1 className="font-display text-5xl font-semibold leading-[1.05] text-c-ink sm:text-6xl">{classicPage('art').title}</h1>
      </header>

      <Section id="art" title={artIntro.heading}>
        <p className="max-w-[70ch] text-lg leading-relaxed text-c-muted">{artIntro.lede}</p>
        <div className="mt-8 space-y-10">
          {groups.map((group) => (
            <Reveal key={group.label}>
              <h3 className="mb-4 font-display text-xl font-semibold text-c-ink">{group.label}</h3>
              <Gallery items={group.items} label={`${group.label} art`} variant="wall" />
            </Reveal>
          ))}
        </div>
      </Section>

      <Divider />
      <Section id="tattoo-designs" title={tattooIntro.heading}>
        <p className="max-w-[70ch] text-lg leading-relaxed text-c-muted">{tattooIntro.lede}</p>
        <div className="mt-8">
          <Reveal>
            <Gallery items={tattooMedia()} label={tattooIntro.heading} variant="wall" />
          </Reveal>
        </div>
      </Section>
    </>
  )
}
