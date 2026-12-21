import { Gallery } from '@/components/media/Gallery'
import { artIntro, tattooIntro } from '@/content/art'
import type { Place, PlaceContent } from '@/content/types'
import { artMedia, tattooMedia } from '@/lib/artGroups'
import { Kind, Prose, SectionHeading } from './parts'

// Grouped by medium from the filename prefix scripts/import-art.ts bakes into
// every slug (see lib/artGroups.ts).
const artGroups = artMedia()
const tattooItems = tattooMedia()

/** The art, a section per medium, or the tattoo designs as one set. Both open the lightbox. */
export function GalleryPanel({
  place,
  content,
}: {
  place: Place
  content: Extract<PlaceContent, { kind: 'gallery' }>
}) {
  if (content.set === 'tattoo') {
    return (
      <>
        <Kind>{place.descriptor}</Kind>
        <Prose>{tattooIntro.lede}</Prose>
        <Gallery items={tattooItems} label={tattooIntro.heading} />
      </>
    )
  }
  return (
    <>
      <Kind>{place.descriptor}</Kind>
      <Prose>{artIntro.lede}</Prose>
      {artGroups.map((group) => (
        <section key={group.label} className="mt-5 border-t border-line pt-4">
          <SectionHeading>{group.label}</SectionHeading>
          <Gallery items={group.items} label={group.label} />
        </section>
      ))}
    </>
  )
}
