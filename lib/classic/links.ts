import { classic } from '@/content/classic'
import { profileSections } from '@/content/profile'
import { places, placeById } from '@/content/world'
import { placeHref } from '@/lib/world/route'
import { CLASSIC_BASE, classicPage, classicProjectPath, normalisePath } from './paths'

/**
 * Links between the two sites. Both mappers normalise their input first, so a
 * trailing slash or a query string still finds the right target. Pure.
 */

const PLACE_PATH = /^\/places\/([^/]+)$/
const PROJECT_PATH = new RegExp(`^${CLASSIC_BASE}/projects/([^/]+)$`)

/** The classic address that shows the same content as a planet address. */
export function classicHrefFor(planetPath: string): string {
  const path = normalisePath(planetPath)
  if (path === '/') return CLASSIC_BASE

  // A profile section without a classic page yet lands on the classic home, never an error: this runs on every planet page.
  const section = profileSections.find((s) => s.href === path)
  if (section) return classic.pages.find((p) => p.id === section.id)?.path ?? CLASSIC_BASE

  const placeId = PLACE_PATH.exec(path)?.[1]
  const place = placeId ? placeById(placeId) : undefined
  if (!place) return CLASSIC_BASE

  const content = place.content
  switch (content.kind) {
    case 'project':
      return classicProjectPath(content.slug)
    case 'collection':
      return `${classicPage('projects').path}#${place.id}`
    case 'about':
      return classicPage('about').path
    case 'principles':
      return `${classicPage('about').path}#work-philosophy`
    case 'interests':
      return `${classicPage('about').path}#off-the-clock`
    case 'gallery':
      return `${classicPage('art').path}#${content.set === 'art' ? 'art' : 'tattoo-designs'}`
    case 'contact':
      return classicPage('contact').path
  }
}

/** The planet address that shows the same content as a classic address. */
export function planetHrefFor(classicPath: string): string {
  const path = normalisePath(classicPath)
  const page = classic.pages.find((p) => p.path === path)
  if (page) return page.planetHref

  const slug = PROJECT_PATH.exec(path)?.[1]
  if (!slug) return '/'
  const own = places.find((p) => p.content.kind === 'project' && p.content.slug === slug)
  if (own) return placeHref(own.id)
  const holder = places.find((p) => p.content.kind === 'collection' && p.content.items.some((i) => 'project' in i && i.project === slug))
  return holder ? placeHref(holder.id) : '/'
}
