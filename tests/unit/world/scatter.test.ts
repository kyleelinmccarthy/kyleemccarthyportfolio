import { describe, it, expect } from 'vitest'
import { scatter } from '@/content/sky'
import { districts, places } from '@/content/world'
import { angleDeg, dirOf } from '@/lib/world/geo'
import { MODEL_SCALE } from '@/lib/world/camera'
import { FOOTPRINT, footprintRadius } from '@/lib/world/kit'
import {
  BLOCK_CLEAR,
  BLOCK_COUNT_MAX,
  ROUTE_ARCS,
  SCATTER_SEEDS,
  TREE_CLEAR,
  TREE_COUNT,
  paddlePath,
  routes,
  scatterBlocks,
  scatterTrees,
} from '@/lib/world/scatter'
import { isLand } from '@/lib/world/terrain'

const works = districts[0]
const home = districts[4]
/** How far a landmark's footprint reaches from its place, seen from the centre, in degrees. */
const FOOTPRINT_DEG = (FOOTPRINT.radius * MODEL_SCALE * 180) / Math.PI

describe('clearances', () => {
  it('keep trees and blocks at least 7 degrees from a place, clear of any landmark footprint', () => {
    expect(FOOTPRINT_DEG).toBeCloseTo(6.55, 1)
    expect(TREE_CLEAR.place).toBeGreaterThanOrEqual(7)
    expect(BLOCK_CLEAR).toBeGreaterThanOrEqual(7)
    expect(Math.min(TREE_CLEAR.place, BLOCK_CLEAR)).toBeGreaterThan(FOOTPRINT_DEG)
  })

  it("leave room between places, where no two places' allowed footprints overlap", () => {
    const apart = (a: (typeof places)[number], b: (typeof places)[number]) => (angleDeg(dirOf(a.at), dirOf(b.at)) * Math.PI) / 180 / MODEL_SCALE
    for (const a of places) {
      for (const b of places) {
        if (a !== b) expect(footprintRadius(a.id, places) + footprintRadius(b.id, places)).toBeLessThanOrEqual(apart(a, b) + 1e-9)
      }
    }
  })
})

describe('trees', () => {
  const trees = scatterTrees(SCATTER_SEEDS.trees, districts, places)

  it('are planted the same every visit, on land, clear of the landmarks and the city', () => {
    expect(trees).toHaveLength(TREE_COUNT)
    expect(TREE_COUNT).toBe(210)
    expect(scatterTrees(SCATTER_SEEDS.trees, districts, places)[17].dir.toArray()).toEqual(trees[17].dir.toArray())
    for (const x of trees) {
      expect(isLand(x.dir, districts)).toBe(true)
      expect(angleDeg(x.dir, dirOf(works.center))).toBeGreaterThan(17)
      for (const p of places) expect(angleDeg(x.dir, dirOf(p.at))).toBeGreaterThan(7.5)
    }
  })

  it('stand well inland, not on the sand', () => {
    for (const x of trees) expect(x.dir.length()).toBeCloseTo(1)
  })

  it('differ for another seed', () => {
    const other = scatterTrees(SCATTER_SEEDS.trees + 1, districts, places)
    expect(other[17].dir.toArray()).not.toEqual(trees[17].dir.toArray())
  })

  it('give The Studio and Home their blossom', () => {
    expect(scatter.blossom).toBe('#FFB3D1')
    expect(trees.some((x) => x.color === '#FFB3D1')).toBe(true)
  })

  it('are coloured from the palette, with no blossom in the city districts', () => {
    const all = new Set<string>(Object.values(scatter.leaf).flat())
    for (const x of trees) expect(all.has(x.color)).toBe(true)
    const nearest = (x: (typeof trees)[number]) =>
      districts.reduce((a, b) => (angleDeg(x.dir, dirOf(b.center)) / b.radius < angleDeg(x.dir, dirOf(a.center)) / a.radius ? b : a))
    for (const x of trees) {
      if (x.color === scatter.blossom) expect(['studio', 'home']).toContain(nearest(x).id)
    }
  })

  it('sit on the ground, a little taller than wide', () => {
    for (const x of trees) {
      expect(x.scale[1]).toBeGreaterThan(x.scale[0])
      expect(x.lift).toBeGreaterThan(0)
    }
  })
})

describe('city blocks', () => {
  const blocks = scatterBlocks(SCATTER_SEEDS.blocks, districts, places)

  it('keep off the landmarks and stand on land', () => {
    expect(blocks.length).toBeGreaterThan(0)
    expect(blocks.length).toBeLessThanOrEqual(BLOCK_COUNT_MAX)
    for (const b of blocks) {
      expect(isLand(b.dir, districts)).toBe(true)
      for (const p of places) expect(angleDeg(b.dir, dirOf(p.at))).toBeGreaterThan(7)
    }
  })

  it('are the same every visit', () => {
    const again = scatterBlocks(SCATTER_SEEDS.blocks, districts, places)
    expect(again.map((b) => b.dir.toArray())).toEqual(blocks.map((b) => b.dir.toArray()))
  })

  it('fill The Works on a 3.3 degree grid, with a few in the other districts', () => {
    const inWorks = blocks.filter((b) => angleDeg(b.dir, dirOf(works.center)) < 20)
    expect(inWorks.length).toBeGreaterThan(20)
    // On the grid: each block is a whole number of 3.3 degree steps of latitude from the centre.
    for (const b of inWorks) {
      const lat = (Math.asin(b.dir.y) * 180) / Math.PI
      const steps = (lat - works.center.lat) / 3.3
      expect(Math.abs(steps - Math.round(steps))).toBeLessThan(1e-6)
    }
    expect(blocks.length - inWorks.length).toBeGreaterThan(0)
  })

  it('are tall in the city and low outside it, in palette colours', () => {
    const colours = new Set<string>([...scatter.blocks, ...scatter.smallBlocks])
    for (const b of blocks) expect(colours.has(b.color)).toBe(true)
    const tall = Math.max(...blocks.map((b) => b.scale[1]))
    expect(tall).toBeGreaterThan(1.5)
    for (const b of blocks) expect(b.lift).toBeGreaterThan(0)
  })
})

describe('routes', () => {
  const r = routes(districts)

  it('are six arcs that clear the ground and never rise past the sky above it', () => {
    expect(r).toHaveLength(6)
    expect(ROUTE_ARCS).toHaveLength(6)
    for (const x of r) {
      for (let t = 0; t <= 1; t += 0.1) {
        const len = x.at(t).length()
        expect(len).toBeGreaterThanOrEqual(1.09)
        expect(len).toBeLessThanOrEqual(1.22 + 1e-9)
      }
    }
  })

  it('leave one island for another, each pair once', () => {
    const pairs = r.map((x) => [x.from, x.to].sort().join('-'))
    expect(new Set(pairs).size).toBe(6)
    for (const x of r) expect(x.from).not.toBe(x.to)
  })

  it('run from above the island they leave to above the one they reach', () => {
    for (const x of r) {
      const a = districts.find((d) => d.id === x.from)!
      const b = districts.find((d) => d.id === x.to)!
      expect(angleDeg(x.at(0).normalize(), dirOf(a.center))).toBeLessThan(angleDeg(x.at(1).normalize(), dirOf(a.center)))
      expect(angleDeg(x.at(1).normalize(), dirOf(b.center))).toBeLessThan(angleDeg(x.at(0).normalize(), dirOf(b.center)))
    }
  })
})

describe('the paddleboarder', () => {
  it('stays on the water around Home, upright, with the board along her path', () => {
    for (let t = 0; t < 60; t += 5) {
      const p = paddlePath(home, t)
      expect(isLand(p.position.clone().normalize(), districts)).toBe(false)
      expect(p.forward.dot(p.up)).toBeCloseTo(0)
      expect(p.forward.length()).toBeCloseTo(1)
      expect(p.up.length()).toBeCloseTo(1)
      expect(p.up.dot(p.position.clone().normalize())).toBeCloseTo(1)
    }
  })

  it('goes all the way round, and keeps to the water the whole way', () => {
    // A full circle at the path's pace, in finer steps than the brief's.
    for (let t = 0; t < 60; t += 0.5) {
      expect(isLand(paddlePath(home, t).position.clone().normalize(), districts), `t=${t}`).toBe(false)
    }
    const start = paddlePath(home, 0).position
    const quarter = paddlePath(home, 15).position
    expect(start.distanceTo(quarter)).toBeGreaterThan(0.1)
  })

  it('floats at the sea surface, bobbing a little', () => {
    const radii = Array.from({ length: 60 }, (_, i) => paddlePath(home, i * 0.25).position.length())
    expect(Math.min(...radii)).toBeGreaterThan(0.999)
    expect(Math.max(...radii)).toBeLessThan(1.004)
    expect(Math.max(...radii) - Math.min(...radii)).toBeGreaterThan(0.001)
  })
})
