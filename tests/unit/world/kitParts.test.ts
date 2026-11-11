import { describe, it, expect } from 'vitest'
import { Vector3, type BufferGeometry } from 'three'
import { extrudedGeometry } from '@/components/world/models/kit'
import { blobAxes, blockMesh, cleanPlate, roofCourses, roofParts, starOutline, type MeshData, type Point2, type RoofStyle, type Vec3 } from '@/lib/world/kit'

/** Every position finite; every triangle with area has unit normals that do not face apart. */
function sound(positions: ArrayLike<number>, normals: ArrayLike<number>, index?: ArrayLike<number> | null): string | null {
  for (let i = 0; i < positions.length; i++) if (!Number.isFinite(positions[i])) return 'non-finite position'
  const count = positions.length / 3
  const v = (arr: ArrayLike<number>, i: number) => new Vector3(arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2])
  const ids = index ? Array.from(index) : Array.from({ length: count }, (_, i) => i)
  for (let t = 0; t < ids.length; t += 3) {
    const [a, b, c] = [ids[t], ids[t + 1], ids[t + 2]]
    const area = v(positions, b).sub(v(positions, a)).cross(v(positions, c).sub(v(positions, a))).length()
    if (area < 1e-12) continue
    const ns = [v(normals, a), v(normals, b), v(normals, c)]
    for (const n of ns) if (!(Math.abs(n.length() - 1) < 0.01)) return `normal length ${n.length()}`
    if (Math.min(ns[0].dot(ns[1]), ns[1].dot(ns[2]), ns[0].dot(ns[2])) < -1e-6) return 'normals facing apart'
  }
  return null
}
const soundMesh = (m: MeshData) => sound(m.positions, m.normals, m.index)
const soundGeometry = (g: BufferGeometry) =>
  sound(g.getAttribute('position').array as ArrayLike<number>, g.getAttribute('normal').array as ArrayLike<number>, g.index?.array)

const finite = (xs: number[]) => xs.every((x) => Number.isFinite(x))

describe('a whole roof survives every prop', () => {
  it('body, tile courses and ridge, for any size, overhang, fascia, bevel, course count and ridge', () => {
    const sizes: Vec3[] = [[1, 0.4, 0.8], [1, 0.4, 0], [0, 0.4, 0.8], [1, 0, 0.8], [0, 0, 0], [1, NaN, 0.8], [-1, 0.4, 0.8]]
    for (const style of ['gable', 'hip', 'shed'] as RoofStyle[]) {
      for (const size of sizes) {
        for (const [overhang, fascia] of [[0.08, 0.06], [0, 0], [NaN, NaN], [-0.5, 2], [Infinity, 0.06]]) {
          for (const courses of [undefined, 0, 3, 2.5, -1, NaN, Infinity, 1e9]) {
            for (const ridge of [true, false]) {
              const label = `${style} ${size} overhang ${overhang} fascia ${fascia} courses ${courses} ridge ${ridge}`
              let parts: ReturnType<typeof roofParts> | null = null
              expect(() => (parts = roofParts(style, size, overhang, fascia, 0.03, courses, ridge)), label).not.toThrow()
              const { body, tiles, cap } = parts!
              expect(soundMesh(body), label).toBeNull()
              expect(tiles.length, label).toBeLessThanOrEqual(80)
              for (const tile of [...tiles, ...(cap ? [cap] : [])]) {
                expect(finite([...tile.at, ...tile.size, ...tile.rot]), label).toBe(true)
                for (const s of tile.size) expect(s, label).toBeGreaterThanOrEqual(0)
                expect(soundMesh(blockMesh(tile.size, 0.01)), label).toBeNull()
              }
            }
          }
        }
      }
    }
  })

  it('caps the course count, and gives a zero-depth roof or a fascia that is not a number no tiles at all', () => {
    expect(roofCourses('gable', [1, 0.4, 0.8], 0.08, 0.06, Infinity).length).toBeLessThanOrEqual(80)
    expect(roofCourses('gable', [1, 0, 0], 0, 0.06, 4)).toEqual([])
    for (const tile of roofCourses('gable', [1, 0.4, 0.8], 0.08, NaN, 4)) expect(finite([...tile.at, ...tile.size, ...tile.rot])).toBe(true)
  })

  it('keeps the ridge cap and the courses independent', () => {
    expect(roofParts('gable', [1, 0.4, 0.8], 0.08, 0.06, 0.03, 0, true).cap).not.toBeNull()
    expect(roofParts('gable', [1, 0.4, 0.8], 0.08, 0.06, 0.03, 0, true).tiles).toHaveLength(0)
    expect(roofParts('gable', [1, 0.4, 0.8], 0.08, 0.06, 0.03, 4, false).cap).toBeNull()
    expect(roofParts('gable', [1, 0.4, 0.8], 0.08, 0.06, 0.03, 4, false).tiles).toHaveLength(8)
    expect(roofParts('hip', [1, 0.4, 0.8], 0.08, 0.06, 0.03, 4, true).cap).toBeNull()
  })
})

describe('a shaped plate survives every prop', () => {
  const shapes: Point2[][] = [
    starOutline(5, 0.2, 0.09),
    [[0, 0], [1, 0], [1, 1], [0, 1]],
    [[0, 0], [1, 0]],
    [],
    [[0, 0], [1, 0], [2, 0]], // no area
    [[0, 0], [NaN, 0], [1, 1], [0, 1]],
    [[0, 0], [0, 0], [0, 0], [0, 0]],
    [[0, 0], [1, 1], [1, 0], [0, 1]], // crosses itself
  ]
  it('draws a sound shape or nothing, for any outline, depth and bevel', () => {
    for (const shape of shapes) {
      for (const depth of [0.05, 0, -1, NaN, 1e-5, 3]) {
        for (const bevel of [0.012, 0, -1, NaN, 5]) {
          for (const grow of [0, 0.009]) {
            const label = `${JSON.stringify(shape)} depth ${depth} bevel ${bevel} grow ${grow}`
            let g: BufferGeometry | null = null
            expect(() => (g = extrudedGeometry(shape, depth, bevel, grow)), label).not.toThrow()
            expect(soundGeometry(g!), label).toBeNull()
          }
        }
      }
    }
  })

  it('keeps a usable plate as it is and drops one with no area', () => {
    expect(cleanPlate(starOutline(5, 0.2, 0.09), 0.05, 0.012)).not.toBeNull()
    expect(cleanPlate([[0, 0], [1, 0], [2, 0]], 0.05, 0.012)).toBeNull()
    expect(cleanPlate([[0, 0], [1, 0], [1, 1]], 0, 0.012)).toBeNull()
    const plate = cleanPlate([[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]], 0.05, 5)!
    // The bevel never eats the shape: at most a quarter of its narrowest side, and under half its depth.
    expect(plate.bevel).toBeLessThanOrEqual(0.025)
    expect(plate.bevel).toBeLessThan(0.025 + 1e-9)
  })
})

describe('a ball survives every prop', () => {
  it('has finite, positive axes and outline, or draws nothing', () => {
    for (const radius of [0.2, 0, -1, NaN, Infinity, 1e-9]) {
      for (const squash of [[1, 1, 1], [1, 0, 1], [NaN, 1, 1], [-1, 1, 1], [2, 0.5, 1]] as Vec3[]) {
        const axes = blobAxes(radius, squash)
        if (axes === null) continue
        expect(finite([...axes.body, ...axes.shell])).toBe(true)
        for (const a of [...axes.body, ...axes.shell]) expect(a).toBeGreaterThan(0)
      }
    }
    expect(blobAxes(0.2, [1, 1, 1])).not.toBeNull()
    expect(blobAxes(0, [1, 1, 1])).toBeNull()
    expect(blobAxes(0.2, [1, 0, 1])).toBeNull()
  })
})
