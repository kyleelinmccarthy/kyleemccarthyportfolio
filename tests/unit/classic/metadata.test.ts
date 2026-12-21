import { describe, it, expect } from 'vitest'
import { classicMetadata, projectMetadata } from '@/lib/classic/metadata'
import { classic } from '@/content/classic'
import { projectBySlug } from '@/lib/classic/projects'
import { shareImage } from '@/lib/shareImage'
import { site } from '@/content/site'

describe('classicMetadata', () => {
  it('points each page at its own address', () => {
    expect(classicMetadata('projects').alternates?.canonical).toBe('/classic/projects')
    for (const p of classic.pages) expect(classicMetadata(p.id).alternates?.canonical).toBe(p.path)
  })

  it('titles the home page with the whole site title and the others with their label', () => {
    expect(classicMetadata('home').title).toEqual({ absolute: site.title })
    expect(classicMetadata('about').title).toBe('About')
  })

  it('carries the share image on openGraph and twitter', () => {
    const m = classicMetadata('art')
    expect(m.openGraph?.images).toEqual([shareImage])
    expect(m.twitter?.images).toEqual([shareImage.url])
  })
})

describe('projectMetadata', () => {
  it('uses the project hero as the share image', () => {
    const beacon = projectBySlug('beacon')!
    const m = projectMetadata(beacon)
    expect((m.openGraph?.images as { url: string }[])[0]!.url).toBe(beacon.media!.hero.src)
    expect(m.title).toBe(beacon.name)
    expect(m.description).toBe(beacon.headline)
    expect(m.alternates?.canonical).toBe('/classic/projects/beacon')
  })

  it('falls back to the site share image without a hero', () => {
    const bare = { ...projectBySlug('beacon')!, media: undefined }
    expect(projectMetadata(bare).openGraph?.images).toEqual([shareImage])
  })
})
