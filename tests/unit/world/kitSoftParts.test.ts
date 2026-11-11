import { describe, it, expect } from 'vitest'
import { Euler, Vector3 } from 'three'
import { MIN_ROUND, pointing, roundedMesh, softSegments, type MeshData, type Vec3 } from '@/lib/world/kit'

/** The kit parts added for the first characters: soft shapes. */

const at = (arr: ArrayLike<number>, i: number) => new Vector3(arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2])
const count = (mesh: MeshData) => mesh.positions.length / 3

function bounds(positions: Float32Array) {
  const min = new Vector3(Infinity, Infinity, Infinity)
  const max = new Vector3(-Infinity, -Infinity, -Infinity)
  for (let i = 0; i < positions.length / 3; i++) {
    min.min(at(positions, i))
    max.max(at(positions, i))
  }
  return { min, max }
}

/** True when every triangle with area winds the way its corners' normals look, and away from the middle. */
function windsOutward(mesh: MeshData): boolean {
  const ids = Array.from(mesh.index!)
  for (let t = 0; t < ids.length; t += 3) {
    const [a, b, c] = [ids[t], ids[t + 1], ids[t + 2]].map((i) => at(mesh.positions, i))
    const face = b.clone().sub(a).cross(c.clone().sub(a))
    if (face.length() < 1e-12) continue
    const n = at(mesh.normals, ids[t]).add(at(mesh.normals, ids[t + 1])).add(at(mesh.normals, ids[t + 2]))
    if (face.dot(n) <= 0 || face.dot(a.clone().add(b).add(c)) <= 0) return false
  }
  return true
}

/** True when no two vertices stand in the same place: the seam and the poles are shared, so the normals are continuous. */
function noSeam(mesh: MeshData): boolean {
  const seen = new Set<string>()
  for (let i = 0; i < count(mesh); i++) {
    const key = at(mesh.positions, i).toArray().map((x) => x.toFixed(6)).join(',')
    if (seen.has(key)) return false
    seen.add(key)
  }
  return true
}

const unitNormals = (mesh: MeshData) => Array.from({ length: count(mesh) }, (_, i) => at(mesh.normals, i).length()).every((l) => Math.abs(l - 1) < 1e-4)

describe('laying a part from one point to another', () => {
  it('turns +Y onto the way from one to the other, as long as the gap, standing on the first', () => {
    const cases: Array<[Vec3, Vec3]> = [
      [[0, 0, 0], [0, 1, 0]],
      [[0.1, 0.2, 0.3], [0.5, 0.4, -0.2]],
      [[0, 1, 0], [0, 0, 0]],
      [[0, 0, 0], [1, 0, 0]],
      [[0, 0, 0], [0, 0, -2]],
    ]
    for (const [from, to] of cases) {
      const { at: start, rot, length } = pointing(from, to)
      const d = new Vector3(...to).sub(new Vector3(...from))
      expect(length).toBeCloseTo(d.length(), 9)
      expect(start).toEqual(from)
      const up = new Vector3(0, 1, 0).applyEuler(new Euler(...rot))
      expect(up.distanceTo(d.normalize()), `${from} → ${to}`).toBeLessThan(1e-9)
    }
  })

  it('gives no turn and no length for two points in one place, or numbers that are not', () => {
    expect(pointing([1, 2, 3], [1, 2, 3])).toEqual({ at: [1, 2, 3], rot: [0, 0, 0], length: 0 })
    const bad = pointing([NaN, 0, 0], [0, Infinity, 0])
    expect([...bad.at, ...bad.rot, bad.length].every(Number.isFinite)).toBe(true)
  })
})

describe('soft segments', () => {
  it('step round a soft shape in fours, finer as it grows, half as many from pole to pole', () => {
    for (const r of [0, 0.02, 0.1, 0.3, 1, 5, NaN]) {
      const { across, down } = softSegments(r)
      expect(across % 4, String(r)).toBe(0)
      expect(across).toBeGreaterThanOrEqual(12)
      expect(across).toBeLessThanOrEqual(40)
      expect(down).toBe(across / 2)
    }
    expect(softSegments(0.4).across).toBeGreaterThan(softSegments(0.05).across)
  })
})

describe('a rounded box', () => {
  it('fills exactly its size, round its middle, with unit normals pointing out and triangles facing them', () => {
    const mesh = roundedMesh([0.3, 0.26, 0.2], 0.35, 24, 12)
    const { min, max } = bounds(mesh.positions)
    expect(max.toArray().map((x) => +x.toFixed(4))).toEqual([0.15, 0.13, 0.1])
    expect(min.toArray().map((x) => +x.toFixed(4))).toEqual([-0.15, -0.13, -0.1])
    expect(unitNormals(mesh)).toBe(true)
    for (let i = 0; i < count(mesh); i++) expect(at(mesh.normals, i).dot(at(mesh.positions, i))).toBeGreaterThan(0)
    expect(windsOutward(mesh)).toBe(true)
    // One vertex at each pole and a shared seam: no two vertices in one place, so its outline has no crack.
    expect(noSeam(mesh)).toBe(true)
  })

  it('has flat faces with no bevel on them, and its rounded edges carry the bevel weight', () => {
    const mesh = roundedMesh([0.3, 0.3, 0.3], 0.3, 24, 12)
    let face = 0
    let edge = 0
    for (let i = 0; i < count(mesh); i++) {
      const n = at(mesh.normals, i)
      const most = Math.max(Math.abs(n.x), Math.abs(n.y), Math.abs(n.z))
      if (most > 0.999) {
        face++
        expect(mesh.bevel[i]).toBe(0)
      }
      if (most < 0.75) {
        edge++
        expect(mesh.bevel[i]).toBeGreaterThan(0.9)
      }
    }
    expect(face).toBeGreaterThan(0)
    expect(edge).toBeGreaterThan(0)
    // The middle of each face is flat: the front's middle lies on the plane z = 0.15.
    const front = Array.from({ length: count(mesh) }, (_, i) => at(mesh.positions, i)).filter((p) => Math.abs(p.x) < 0.05 && Math.abs(p.y) < 0.05 && p.z > 0)
    expect(front.length).toBeGreaterThan(0)
    for (const p of front) expect(p.z).toBeCloseTo(0.15, 3)
  })

  it('is an ellipsoid at its roundest, with no edge to light', () => {
    const mesh = roundedMesh([0.4, 0.2, 0.3], 1, 24, 12)
    for (let i = 0; i < count(mesh); i++) {
      const p = at(mesh.positions, i)
      expect((p.x / 0.2) ** 2 + (p.y / 0.1) ** 2 + (p.z / 0.15) ** 2).toBeCloseTo(1, 4)
      expect(mesh.bevel[i]).toBe(0)
    }
  })

  it('is never squarer than its least rounding, and a squarer ask is that', () => {
    const square = roundedMesh([0.3, 0.3, 0.3], 0, 24, 12)
    const least = roundedMesh([0.3, 0.3, 0.3], MIN_ROUND, 24, 12)
    expect(Array.from(square.positions)).toEqual(Array.from(least.positions))
  })

  it('draws nothing with no size on some axis', () => {
    for (const size of [[0, 0.2, 0.2], [0.2, -1, 0.2], [0.2, 0.2, NaN]] as Array<[number, number, number]>) expect(count(roundedMesh(size, 0.4, 24, 12))).toBe(0)
  })
})
