import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { jpegSize } from './jpeg'
import { projects } from '@/content/projects'
import { districts, places, tourFinale, tourOrder, tourStops, placeById } from '@/content/world'
import { looks, greetings, constellations, welcome, dayHours } from '@/content/sky'
import { onTheGo } from '@/content/onTheGo'
import { BEE_CONSTELLATION } from '@/content/eggs'
import { angleDeg, dirOf } from '@/lib/world/geo'

describe('world content', () => {
  it('has five districts and twenty-one places', () => {
    expect(districts.map((d) => d.id)).toEqual(['works', 'frenzy', 'hours', 'studio', 'home'])
    const count = (id: string) => places.filter((p) => p.district === id).length
    expect([count('works'), count('frenzy'), count('hours'), count('studio'), count('home')]).toEqual([7, 4, 4, 2, 4])
    expect(places).toHaveLength(21)
  })
  it('gives every place a unique, URL-safe id', () => {
    const ids = places.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })
  it('points every project place and collection item at a real project', () => {
    const slugs = new Set(projects.map((p) => p.slug))
    for (const p of places) {
      if (p.content.kind === 'project') expect(slugs.has(p.content.slug), p.id).toBe(true)
      if (p.content.kind === 'collection') for (const i of p.content.items) if ('project' in i) expect(slugs.has(i.project)).toBe(true)
    }
  })
  it('shows every project exactly once', () => {
    const shown = places.flatMap((p) => p.content.kind === 'project' ? [p.content.slug]
      : p.content.kind === 'collection' ? p.content.items.flatMap((i) => 'project' in i ? [i.project] : []) : [])
    expect([...shown].sort()).toEqual(projects.map((p) => p.slug).sort())
  })
  it('tours every place exactly once, district by district in the numbered order, starting at home and ending at the letterbox', () => {
    expect([...tourOrder].sort()).toEqual(places.map((p) => p.id).sort())
    expect(tourOrder[0]).toBe('home'); expect(tourOrder[1]).toBe('work-philosophy'); expect(tourOrder.at(-1)).toBe(tourFinale); expect(placeById(tourFinale)?.content.kind).toBe('contact')
    const run = tourOrder.slice(0, -1).map((id) => placeById(id)!.district).filter((d, i, all) => d !== all[i - 1])
    expect(run).toEqual(['home', 'works', 'hours', 'frenzy', 'studio'])
  })
  it('lists each tour stop under its own district, and never the finale', () => {
    for (const [district, ids] of Object.entries(tourStops)) {
      for (const id of ids) expect(placeById(id)?.district, id).toBe(district)
      expect(ids).not.toContain(tourFinale)
    }
  })
  it('tours SyncBridge before the work still under construction', () => {
    expect(tourOrder.indexOf('syncbridge')).toBeLessThan(tourOrder.indexOf('on-the-go'))
  })
  it('gives every poster a file on disk and its size in pixels, as the file stores them', () => {
    const withPosters = places.filter((p) => p.poster)
    expect(withPosters.length).toBeGreaterThan(0)
    for (const p of places) expect(Boolean(p.posterSize), `${p.id}: a size only with a poster`).toBe(Boolean(p.poster))
    for (const p of withPosters) {
      const file = resolve(__dirname, '../../../public', `.${p.poster}`)
      expect(existsSync(file), p.id).toBe(true)
      expect(p.posterSize, p.id).toEqual(jpegSize(file))
    }
  })
  it('gives a picture that states its size the size its file stores', () => {
    const sized = projects.flatMap((p) => [p.media?.hero, ...(p.media?.gallery ?? [])]).filter((m) => m?.size)
    expect(sized.length).toBeGreaterThan(0)
    for (const m of sized) expect(m!.size, m!.src).toEqual(jpegSize(resolve(__dirname, '../../../public', `.${m!.src}`)))
  })
  it('looks places up by id', () => {
    expect(placeById('beacon')?.model).toBe('lighthouse')
    expect(placeById('nowhere')).toBeUndefined()
  })
  it('keeps the on-the-go list to exactly four', () => {
    expect(onTheGo).toHaveLength(4)
    expect(onTheGo.slice(0, 3)).toEqual([{ project: 'paragon' }, { project: 'onboarding' }, { project: 'arc-modules' }])
    expect(onTheGo[3]).toMatchObject({ name: 'Tech Processes', summary: expect.any(String) })
  })
  it('keeps the four greetings and their hours', () => {
    expect(greetings).toEqual([{ from: 5, text: 'Morning.' }, { from: 12, text: 'Afternoon.' }, { from: 17, text: 'Evening.' }, { from: 22, text: 'Up late? So am I.' }])
  })
  it('keeps the welcome line and the day hours', () => {
    expect(welcome).toBe('Come have a look around.')
    expect(dayHours).toEqual({ from: 6, to: 19 })
  })
  it('defines a full look for each time of day', () => {
    const keys = Object.keys(looks.afternoon).sort()
    for (const k of ['morning', 'afternoon', 'evening', 'night'] as const) expect(Object.keys(looks[k]).sort()).toEqual(keys)
  })
  it('has the five constellations, each with in-range lines', () => {
    expect(constellations.map((c) => c.name)).toEqual(['The Crown', 'Jimothy Major', 'The Natural 20', 'The Pencil', 'The Bumblebee'])
    for (const c of constellations) for (const [a, b] of c.lines) {
      expect(a).toBeLessThan(c.points.length)
      expect(b).toBeLessThan(c.points.length)
    }
  })
  it('hangs The Bumblebee well apart from every other figure', () => {
    const bee = constellations.find((c) => c.name === BEE_CONSTELLATION)!
    for (const c of constellations) if (c !== bee) expect(angleDeg(dirOf(bee.at), dirOf(c.at)), c.name).toBeGreaterThan(30)
    expect(bee.points.length).toBeGreaterThanOrEqual(12)
    expect(bee.points.length).toBeLessThanOrEqual(22)
  })
})
