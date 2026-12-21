import type { MetadataRoute } from 'next'
import { profileSections } from '@/content/profile'
import { site } from '@/content/site'
import { places } from '@/content/world'
import { classic } from '@/content/classic'
import { projects } from '@/content/projects'
import { classicProjectPath } from '@/lib/classic/paths'
import { placeHref } from '@/lib/world/route'

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', ...profileSections.map((section) => section.href), ...places.map((place) => placeHref(place.id))]
  const classicPaths = [...classic.pages.map((page) => page.path), ...projects.map((project) => classicProjectPath(project.slug))]
  return [
    ...paths.map((path) => ({
      url: `${site.url}${path}`,
      changeFrequency: 'monthly' as const,
      priority: path === '' ? 1 : 0.7,
    })),
    ...classicPaths.map((path) => ({ url: `${site.url}${path}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
  ]
}
