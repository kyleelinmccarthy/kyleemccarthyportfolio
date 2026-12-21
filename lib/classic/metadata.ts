import type { Metadata } from 'next'
import type { ClassicPageId } from '@/content/classic'
import { site } from '@/content/site'
import type { Project } from '@/content/types'
import { shareImage } from '@/lib/shareImage'
import { classicPage, classicProjectPath } from './paths'

/**
 * Page metadata for the classic site, shaped like lib/profileMetadata.ts: each
 * page names its own openGraph and twitter, because a page that sets its own
 * loses the share image it would inherit. Server only.
 */
export function classicMetadata(id: ClassicPageId): Metadata {
  const { label, path, description } = classicPage(id)
  const home = id === 'home'
  const shown = home ? site.title : label
  return {
    title: home ? { absolute: site.title } : label,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', url: path, title: shown, description, images: [shareImage] },
    twitter: { card: 'summary_large_image', title: shown, description, images: [shareImage.url] },
  }
}

/** A project page's metadata: its hero as the share image when it has one. */
export function projectMetadata(project: Project): Metadata {
  const path = classicProjectPath(project.slug)
  const hero = project.media?.hero
  const image = hero ? { url: hero.src, alt: hero.alt } : shareImage
  return {
    title: project.name,
    description: project.headline,
    alternates: { canonical: path },
    openGraph: { type: 'article', url: path, title: project.name, description: project.headline, images: [image] },
    twitter: { card: 'summary_large_image', title: project.name, description: project.headline, images: [image.url] },
  }
}

