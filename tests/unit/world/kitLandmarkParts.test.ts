import { describe, it, expect } from 'vitest'
import { Vector3 } from 'three'
import {
  BEAM,
  RING_EDGE,
  archOutline,
  beamMesh,
  beamStrength,
  ellipseOutline,
  flagStrips,
  ringMesh,
  waterMesh,
  type Point2,
} from '@/lib/world/kit'

/** The kit parts added for the first landmarks: a ring, a beam of light, water, a flag, and the outlines they use. */

const at = (arr: ArrayLike<number>, i: number) => new Vector3(arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2])

/** Every triangle of a mesh, with its corners and the normals there. */
function triangles(mesh: { positions: Float32Array; normals: Float32Array; index?: Uint32Array }) {
  const ids = mesh.index ? Array.from(mesh.index) : Array.from({ length: mesh.positions.length / 3 }, (_, i) => i)
  const out: Array<{ p: Vector3[]; n: Vector3[] }> = []
  for (let t = 0; t < ids.length; t += 3) {
    const corner = [ids[t], ids[t + 1], ids[t + 2]]
    out.push({ p: corner.map((i) => at(mesh.positions, i)), n: corner.map((i) => at(mesh.normals, i)) })
  }
  return out
}

/** True when every triangle with area winds the way its normals look. */
function windsWithNormals(mesh: { positions: Float32Array; normals: Float32Array; index?: Uint32Array }): boolean {
  return triangles(mesh).every(({ p, n }) => {
    const face = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0]))
    if (face.length() < 1e-12) return true
    return face.dot(n[0].clone().add(n[1]).add(n[2])) > 0
  })
}

function bounds(positions: Float32Array) {
  const min = new Vector3(Infinity, Infinity, Infinity)
  const max = new Vector3(-Infinity, -Infinity, -Infinity)
  for (let i = 0; i < positions.length / 3; i++) {
    min.min(at(positions, i))
    max.max(at(positions, i))
  }
  return { min, max }
}

const unitNormals = (normals: Float32Array) => {
  for (let i = 0; i < normals.length / 3; i++) if (Math.abs(at(normals, i).length() - 1) > 1e-4) return false
  return true
}

describe('a ring', () => {
  it('is a hoop lying flat round the upright axis, exactly its size, with its normals pointing out of the tube', () => {
    const mesh = ringMesh(0.3, 0.04, 8, 24)
    const { min, max } = bounds(mesh.positions)
    expect(max.x).toBeCloseTo(0.32, 4)
    expect(min.z).toBeCloseTo(-0.32, 4)
    expect(max.y).toBeCloseTo(0.02, 4)
    expect(min.y).toBeCloseTo(-0.02, 4)
    expect(unitNormals(mesh.normals)).toBe(true)
    for (let i = 0; i < mesh.positions.length / 3; i++) {
      const p = at(mesh.positions, i)
      // The middle of the tube nearest this point, on the circle the ring runs round.
      const core = new Vector3(p.x, 0, p.z).setLength(0.3)
      expect(at(mesh.normals, i).dot(p.clone().sub(core).normalize())).toBeGreaterThan(0.999)
    }
    expect(windsWithNormals(mesh)).toBe(true)
    // It is all rounded, so all of it catches the edge light, but softly: at full strength a ring seen from above goes white.
    expect(Array.from(mesh.bevel).every((b) => Math.abs(b - RING_EDGE) < 1e-6)).toBe(true)
    expect(RING_EDGE).toBeGreaterThan(0)
    expect(RING_EDGE).toBeLessThan(0.5)
  })

  it('keeps its tube from passing through the middle, and draws nothing with no radius or no thickness', () => {
    const fat = ringMesh(0.1, 1, 8, 24)
    for (let i = 0; i < fat.positions.length / 3; i++) expect(Math.hypot(fat.positions[i * 3], fat.positions[i * 3 + 2])).toBeGreaterThan(0)
    expect(ringMesh(0, 0.04, 8, 24).positions.length).toBe(0)
    expect(ringMesh(0.3, 0, 8, 24).positions.length).toBe(0)
  })
})

describe('a beam of light', () => {
  it('runs from its origin along +Z, widening from `near` to `far`, open at both ends, its normals square to its sides', () => {
    const mesh = beamMesh(1.2, 0.05, 0.25, 16)
    const { min, max } = bounds(mesh.positions)
    expect(min.z).toBeCloseTo(0, 6)
    expect(max.z).toBeCloseTo(1.2, 6)
    expect(max.x).toBeCloseTo(0.25, 2)
    expect(unitNormals(mesh.normals)).toBe(true)
    expect(windsWithNormals(mesh)).toBe(true)
    for (let i = 0; i < mesh.positions.length / 3; i++) {
      const p = at(mesh.positions, i)
      const n = at(mesh.normals, i)
      // Square to the slope of the side: along the side the radius grows 0.2 over 1.2.
      const along = new Vector3(p.x, p.y, 0).normalize().multiplyScalar(0.2).add(new Vector3(0, 0, 1.2)).normalize()
      expect(Math.abs(n.dot(along))).toBeLessThan(1e-4)
      // Out from the axis.
      expect(n.x * p.x + n.y * p.y).toBeGreaterThan(0)
    }
  })

  it('says how far along it each vertex is, 0 at the lamp and 1 at its end', () => {
    const mesh = beamMesh(1.2, 0.05, 0.25, 16)
    for (let i = 0; i < mesh.along.length; i++) expect(mesh.along[i]).toBeCloseTo(mesh.positions[i * 3 + 2] / 1.2, 6)
    expect(Math.min(...mesh.along)).toBe(0)
    expect(Math.max(...mesh.along)).toBe(1)
  })

  it('is soft by day and stronger at night, brighter than white only after dark, so only the night beam blooms', () => {
    const day = beamStrength(1)
    const dusk = beamStrength(1.5)
    const night = beamStrength(2.3)
    expect(day.alpha).toBeCloseTo(BEAM.day.alpha)
    expect(night.alpha).toBeCloseTo(BEAM.night.alpha)
    expect(day.alpha).toBeLessThan(dusk.alpha)
    expect(dusk.alpha).toBeLessThan(night.alpha)
    expect(day.alpha * day.gain).toBeLessThan(1)
    expect(night.gain).toBeGreaterThan(1)
    // A glow that is not a number is the day's.
    expect(beamStrength(NaN)).toEqual(day)
  })
})

describe('water', () => {
  const oval = ellipseOutline(0.3, 0.2, 20)

  it('is a flat surface facing up, filling its outline (seen from above, as x and z)', () => {
    const mesh = waterMesh(oval, 4)
    const { min, max } = bounds(mesh.positions)
    expect(max.x).toBeCloseTo(0.3, 4)
    expect(min.z).toBeCloseTo(-0.2, 2)
    expect(max.y).toBe(0)
    expect(min.y).toBe(0)
    for (let i = 0; i < mesh.normals.length / 3; i++) expect(at(mesh.normals, i).toArray()).toEqual([0, 1, 0])
    expect(windsWithNormals(mesh)).toBe(true)
  })

  it('knows how near the bank each vertex is: 0 in the middle, 1 at the edge', () => {
    const mesh = waterMesh(oval, 4)
    expect(Math.min(...mesh.edge)).toBe(0)
    expect(Math.max(...mesh.edge)).toBe(1)
    for (let i = 0; i < mesh.edge.length; i++) {
      if (mesh.edge[i] !== 1) continue
      const p = at(mesh.positions, i)
      // Every edge vertex is on the outline: (x/0.3)^2 + (z/0.2)^2 = 1.
      expect((p.x / 0.3) ** 2 + (p.z / 0.2) ** 2).toBeCloseTo(1, 4)
    }
  })

  it('draws nothing for an outline with no area', () => {
    expect(waterMesh([[0, 0], [1, 0], [2, 0]], 4).positions.length).toBe(0)
    expect(waterMesh([], 4).positions.length).toBe(0)
  })
})

describe('a flag', () => {
  it('is cut into strips from the pole outward, each hanging from its joint, together as wide as the flag', () => {
    const strips = flagStrips([0.3, 0.18], 3)
    expect(strips).toHaveLength(3)
    // Each joint is a strip's width out from the one before it; the first is on the pole.
    expect(strips[0].joint).toEqual([0, 0, 0])
    for (const s of strips.slice(1)) expect(s.joint[0]).toBeCloseTo(0.1)
    let reach = 0
    for (const s of strips) {
      reach += s.joint[0]
      // The strip hangs below its joint, its top on the hoist line.
      expect(s.at[1] + s.size[1] / 2).toBeCloseTo(0)
    }
    const last = strips[strips.length - 1]
    expect(reach + last.at[0] + last.size[0] / 2).toBeCloseTo(0.3, 2)
  })

  it('makes any size and strip count usable', () => {
    for (const size of [[0.3, 0.18], [0, 0.18], [NaN, 1], [-1, -1], [Infinity, 0.1]] as Array<[number, number]>) {
      for (const n of [3, 0, -2, NaN, 2.5, 1e9]) {
        const strips = flagStrips(size, n)
        expect(strips.length).toBeGreaterThanOrEqual(1)
        expect(strips.length).toBeLessThanOrEqual(8)
        for (const s of strips) for (const v of [...s.joint, ...s.at, ...s.size]) expect(Number.isFinite(v)).toBe(true)
      }
    }
  })
})

describe('outlines for doors, gates and ponds', () => {
  it('draws an arch: square at the foot, round at the head, standing on y = 0', () => {
    const arch = archOutline(0.2, 0.3, 6)
    const xs = arch.map(([x]) => x)
    const ys = arch.map(([, y]) => y)
    expect(Math.min(...xs)).toBeCloseTo(-0.1)
    expect(Math.max(...xs)).toBeCloseTo(0.1)
    expect(Math.min(...ys)).toBeCloseTo(0)
    expect(Math.max(...ys)).toBeCloseTo(0.3)
    // Anticlockwise, as the other outlines are.
    let area = 0
    arch.forEach(([x1, y1], i) => {
      const [x2, y2] = arch[(i + 1) % arch.length]
      area += x1 * y2 - x2 * y1
    })
    expect(area).toBeGreaterThan(0)
    // Never shorter than its own round head.
    expect(Math.max(...archOutline(0.4, 0.1, 6).map(([, y]) => y))).toBeCloseTo(0.2)
  })

  it('draws an oval anticlockwise, and with a notch cut out toward the front for a lily pad', () => {
    const oval = ellipseOutline(0.3, 0.2, 16)
    expect(oval).toHaveLength(16)
    for (const [x, y] of oval) expect((x / 0.3) ** 2 + (y / 0.2) ** 2).toBeCloseTo(1)
    const pad: Point2[] = ellipseOutline(0.1, 0.1, 16, 0.6)
    // The notch comes in to the middle.
    expect(pad.some(([x, y]) => x === 0 && y === 0)).toBe(true)
    expect(pad.every(([x, y]) => Math.hypot(x, y) <= 0.1 + 1e-9)).toBe(true)
  })
})
