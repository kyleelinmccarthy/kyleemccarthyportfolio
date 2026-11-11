import { describe, it, expect } from 'vitest'
import { Color } from 'three'
import { districts, places } from '@/content/world'
import { dirOf } from '@/lib/world/geo'
import { heightAt } from '@/lib/world/terrain'
import { buildLand, landColor, landRadius } from '@/lib/world/landMesh'

describe('landMesh', () => {
  it('lifts land above the sea and sinks the sea floor below it', () => {
    for (const p of places) expect(landRadius(dirOf(p.at), districts), p.id).toBeGreaterThan(1.01)
    const sea = landRadius(dirOf({ lat: 0, lon: 25 }), districts)
    expect(sea).toBeLessThan(1)
    expect(sea).toBeGreaterThanOrEqual(0.946)
  })

  it('sits a landmark exactly on the ground', () => {
    for (const p of places) expect(landRadius(dirOf(p.at), districts), p.id).toBeCloseTo(1 + heightAt(dirOf(p.at), districts), 6)
  })

  it('paints the middle of every island green', () => {
    for (const d of districts) {
      const c = landColor(dirOf(d.center), districts, new Color())
      expect(c.g, d.id).toBeGreaterThan(c.r)
      expect(c.g, d.id).toBeGreaterThan(c.b)
    }
  })

  it('paints the sea floor sand', () => {
    const c = landColor(dirOf({ lat: 0, lon: 25 }), districts, new Color())
    // Sand is warm: more red than green, more green than blue.
    expect(c.r).toBeGreaterThan(c.g)
    expect(c.g).toBeGreaterThan(c.b)
  })

  it('builds a radius and a colour for every direction it is given', () => {
    const dirs = [dirOf(places[0].at), dirOf({ lat: 0, lon: 25 }), dirOf(districts[1].center)]
    const directions = new Float32Array(dirs.flatMap((d) => [d.x, d.y, d.z]))
    const { positions, colors } = buildLand(directions, districts)
    expect(positions).toHaveLength(9)
    expect(colors).toHaveLength(9)
    const out = new Color()
    dirs.forEach((d, i) => {
      // Each position is the direction pushed out to the land's radius there (to float precision).
      const dir = d.clone().set(directions[i * 3], directions[i * 3 + 1], directions[i * 3 + 2])
      const r = landRadius(dir, districts)
      expect(positions[i * 3]).toBeCloseTo(dir.x * r, 6)
      expect(positions[i * 3 + 1]).toBeCloseTo(dir.y * r, 6)
      expect(positions[i * 3 + 2]).toBeCloseTo(dir.z * r, 6)
      landColor(dir, districts, out)
      expect(colors[i * 3]).toBeCloseTo(out.r, 6)
      expect(colors[i * 3 + 1]).toBeCloseTo(out.g, 6)
      expect(colors[i * 3 + 2]).toBeCloseTo(out.b, 6)
    })
  })
})
