import { classic, type ClassicPage, type ClassicPageId } from '@/content/classic'

/**
 * Where the traditional site lives. Pure, and light enough to reach the
 * browser (the theme provider uses isClassicPath).
 */

export const CLASSIC_BASE: string = classic.basePath

/** Strip the query, the hash and a trailing slash. The root stays `/`. */
export function normalisePath(pathname: string): string {
  const bare = pathname.split(/[?#]/)[0] ?? ''
  const trimmed = bare.replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

/** True for /classic and anything under it. `/classical` is not. */
export function isClassicPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false
  const path = normalisePath(pathname)
  return path === CLASSIC_BASE || path.startsWith(CLASSIC_BASE + '/')
}

/** The page with this id. Every id has one (checked by the config test). */
export function classicPage(id: ClassicPageId): ClassicPage {
  const page = classic.pages.find((p) => p.id === id)
  if (!page) throw new Error(`No classic page "${id}"`)
  return page
}

/** The classic page for one project. */
export function classicProjectPath(slug: string): string {
  return `${CLASSIC_BASE}/projects/${slug}`
}
