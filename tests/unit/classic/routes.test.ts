import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it, expect } from 'vitest'
import sitemap from '@/app/sitemap'
import { classic } from '@/content/classic'
import { site } from '@/content/site'
import { projects } from '@/content/projects'
import { classicProjectPath } from '@/lib/classic/paths'

describe('classic routes', () => {
  it.each(classic.pages.map((p) => [p.id, p.path] as const))('%s has a page file', (_id, path) => {
    expect(existsSync(join(process.cwd(), 'app', '(classic)', path, 'page.tsx'))).toBe(true)
  })

  it('lists every classic page and project in the sitemap', () => {
    const urls = sitemap().map((e) => e.url)
    for (const p of classic.pages) expect(urls).toContain(`${site.url}${p.path}`)
    for (const proj of projects) expect(urls).toContain(`${site.url}${classicProjectPath(proj.slug)}`)
  })
})
