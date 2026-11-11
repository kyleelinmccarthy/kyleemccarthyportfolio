import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Header } from '@/components/hud/Header'
import { PanelShell } from '@/components/hud/PanelShell'
import { TourBar } from '@/components/hud/TourBar'
import { projects } from '@/content/projects'
import type { Place } from '@/content/types'
import { districts, placeById, places } from '@/content/world'
import { placeHref } from '@/lib/world/route'

export const dynamicParams = false

export function generateStaticParams() {
  return places.map((place) => ({ id: place.id }))
}

type Props = { params: Promise<{ id: string }> }

function projectOf(place: Place) {
  const { content } = place
  return content.kind === 'project' ? projects.find((project) => project.slug === content.slug) : undefined
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const place = placeById(id)
  if (!place) return {}
  const project = projectOf(place)
  const description = project?.headline ?? place.descriptor
  const hero = project?.media?.hero
  const url = placeHref(place.id)
  return {
    title: place.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title: place.name,
      description,
      images: hero ? [{ url: hero.src, alt: hero.alt }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: place.name,
      description,
      images: hero ? [hero.src] : undefined,
    },
  }
}

export default async function PlacePage({ params }: Props) {
  const { id } = await params
  const place = placeById(id)
  const district = districts.find((d) => d.id === place?.district)
  if (!place || !district) notFound()

  return (
    <>
      <Header home={false} />
      <main id="main">
        <PanelShell place={place} district={district}>
          {/* Task 10 fills the panel with the place's content. */}
          <p className="m-0 font-mono text-[10.5px] uppercase tracking-[0.13em] text-muted">{place.descriptor}</p>
        </PanelShell>
      </main>
      <TourBar placeId={place.id} />
    </>
  )
}
