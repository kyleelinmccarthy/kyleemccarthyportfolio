import { Color, Vector3 } from 'three'
import { ConvexHull, type Face } from 'three/examples/jsm/math/ConvexHull.js'

/**
 * The modelling kit's maths: footprint and outline rules, the shapes of the
 * parts as plain numbers, and the small helpers the parts share. The React
 * parts that draw these live in components/world/models/kit.tsx.
 *
 * Model units throughout: the ground at y = 0, +Y up, +Z the front.
 */

export type Vec3 = [number, number, number]
/** A point in a plane: for a profile, distance from the axis and height; for a plate, x and y. */
export type Point2 = [number, number]

/** Every landmark stays inside this: a circle of `radius` round its origin, and `height` tall. */
export const FOOTPRINT = { radius: 1.3, height: 2.6 } as const

/**
 * Outline widths in model units: `thickness` is the default for a scaled
 * shell (`outlineScale`), `max` the most any part may ask for, and `part` the
 * width the kit's parts draw. A landmark is seen close, so its parts' lines
 * are finer than the look test's, about a pixel and a half at a place.
 */
export const OUTLINE = { thickness: 0.014, max: 0.02, part: 0.009 } as const

/**
 * Default bevel radii, in model units: a block's edges, the rims of round
 * parts and the corners of roofs, and the edges of thin shaped plates.
 */
export const BEVEL = { block: 0.04, round: 0.03, plate: 0.012 } as const

/**
 * The scale of a back-face outline shell round a compact convex part of
 * `radius`: big enough to stand `thickness` proud of it, never more than
 * `OUTLINE.max`. A degenerate radius gets no shell (1); a bad thickness the
 * default.
 */
export function outlineScale(radius: number, thickness: number = OUTLINE.thickness): number {
  const t = Number.isFinite(thickness) && thickness > 0 ? Math.min(thickness, OUTLINE.max) : OUTLINE.thickness
  if (!(radius > 0) || !Number.isFinite(radius)) return 1
  return 1 + t / radius
}

/**
 * True when `point`, in a landmark's own model units, is inside the footprint
 * rule: within its radius of the origin across the ground, between the ground
 * and its height. An outline's width over is allowed.
 */
export function withinFootprint(point: Vector3): boolean {
  const slack = OUTLINE.max
  return (
    Math.hypot(point.x, point.z) <= FOOTPRINT.radius + slack &&
    point.y >= -slack &&
    point.y <= FOOTPRINT.height + slack
  )
}

/**
 * How many sides a round part of `radius` needs to look smooth up close
 * without wasting triangles: a pot gets about 15, a tower 20, a big dome 40.
 */
export function roundSides(radius: number): number {
  const r = Number.isFinite(radius) ? Math.max(radius, 0) : 0
  return Math.min(40, Math.max(12, Math.round(12 + r * 40)))
}

/* ───────────── painted surfaces, glass and the contact shadow ───────────── */

/** Hermite step from 0 at `a` to 1 at `b`, as GLSL's `smoothstep` with `a` < `b`. */
function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/**
 * The painted height gradient on kit surfaces: at the ground a colour is
 * multiplied by `low` (a little deeper and cooler), and over `span` model units
 * it rises to being lifted `high` of the way to white. About 7 percent end to
 * end, and never brighter than white, so it never feeds the bloom.
 */
export const PAINT = { low: [0.94, 0.95, 0.985] as Vec3, high: 0.035, span: 2.2 } as const

/** A colour (linear, 0..1) as the painted gradient leaves it at `height` model units above the ground. */
export function paintColour(rgb: Vec3, height: number): Vec3 {
  const t = Number.isFinite(height) ? Math.min(1, Math.max(0, height / PAINT.span)) : 0
  return rgb.map((c, i) => {
    const low = c * PAINT.low[i]
    const high = c + (1 - c) * PAINT.high
    return low + (high - low) * t
  }) as Vec3
}

/**
 * Window glass follows the look's `glow`: by day (1) it is cool glass with
 * the sky in it, by night (2.3) the warm lit glow, and through dusk (1.5) it is
 * part way between. `shadeTop` is how much darker the bottom of a pane is than
 * its top; the highlight band runs corner to corner.
 */
export const GLASS = { dayGlow: 1, nightGlow: 2, bottom: 0.8, band: { width: 0.24, offset: 0.25, strength: 0.55 } } as const

/** How far a pane has turned from day glass to lit glow, 0..1, for the look's `glow`. */
export function glassNight(glow: number): number {
  return Number.isFinite(glow) ? smoothstep(GLASS.dayGlow, GLASS.nightGlow, glow) : 0
}

/**
 * Each vertex's place across a pane `size` [width, height] centred on the
 * origin, from -1 to 1 on each axis: the glass's own coordinates, which stay
 * the same when the pane is batched into a landmark.
 */
export function paneCoords(positions: Float32Array, [width, height]: [number, number]): Float32Array {
  const out = new Float32Array((positions.length / 3) * 2)
  for (let i = 0, j = 0; i < positions.length; i += 3, j += 2) {
    out[j] = width > 0 ? Math.max(-1, Math.min(1, positions[i] / (width / 2))) : 0
    out[j + 1] = height > 0 ? Math.max(-1, Math.min(1, positions[i + 1] / (height / 2))) : 0
  }
  return out
}

/**
 * The soft shadow under every landmark: `radius` by default (model units), lifted
 * a hair off the ground, solid out to `inner` of its radius and fading to
 * nothing at the edge. `day` and `night` are how strongly it darkens the
 * ground at full sun and with none.
 */
export const SHADOW = { radius: FOOTPRINT.radius * 0.8, lift: 0.012, inner: 0.25, day: 0.6, night: 0.1, segments: 12 } as const

/** How much of the shadow is there `r` of the way from its middle to its edge: 1 inside `inner`, 0 at the edge and beyond. */
export function shadowFalloff(r: number): number {
  if (!Number.isFinite(r)) return 0
  return 1 - smoothstep(SHADOW.inner, 1, Math.abs(r))
}

/** How strongly the shadow darkens, from the look's sun strength (`sunK`: 1 by day, 0 at night). */
export function shadowStrength(sunK: number): number {
  const k = Number.isFinite(sunK) ? Math.min(1, Math.max(0, sunK)) : 0
  return SHADOW.night + (SHADOW.day - SHADOW.night) * k
}

/**
 * A round, flat shadow disc of `radius`, `segments` across, bent to lie on a
 * planet `planetRadius` model units round: its edge drops by r²/2R, so it
 * follows the ground rather than floating off it. Lifted `SHADOW.lift` at the
 * middle. uv runs 0..1 across it.
 */
export function shadowDisc(radius: number, segments: number, planetRadius: number): { positions: Float32Array; uvs: Float32Array; index: Uint32Array } {
  const n = segments + 1
  const positions = new Float32Array(n * n * 3)
  const uvs = new Float32Array(n * n * 2)
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const u = i / segments
      const v = j / segments
      const x = (u * 2 - 1) * radius
      const z = (1 - v * 2) * radius
      const k = j * n + i
      positions.set([x, SHADOW.lift - (x * x + z * z) / (2 * planetRadius), z], k * 3)
      uvs.set([u, v], k * 2)
    }
  }
  const index = new Uint32Array(segments * segments * 6)
  let t = 0
  for (let j = 0; j < segments; j++) {
    for (let i = 0; i < segments; i++) {
      const a = j * n + i
      // Wound to face up (+Y).
      index.set([a, a + 1, a + n, a + 1, a + n + 1, a + n], t)
      t += 6
    }
  }
  return { positions, uvs, index }
}

/* ───────────── sharing geometry ───────────── */

/** Numbers to a tenth of a thousandth, so float noise does not split one shape into two. */
const keyNumber = (n: number) => String(Math.round(n * 1e4) / 1e4 || 0)

/**
 * The cache key of a shape: its kind and its parameters. Identical parts (the
 * same window on every floor) share one geometry through it.
 */
export function geometryKey(kind: string, ...params: Array<number | string | boolean | readonly number[]>): string {
  const parts = params.map((p) => {
    if (typeof p === 'number') return keyNumber(p)
    if (typeof p === 'string' || typeof p === 'boolean') return String(p)
    return `[${p.map(keyNumber).join(',')}]`
  })
  return [kind, ...parts].join('|')
}

/**
 * Values shared by key between the parts that use them, freed when the last
 * user lets go. A part `peek`s while rendering (building on first use), then
 * `hold`s it once mounted and `release`s it when unmounted. A user that
 * unmounts and mounts again, as React's strict mode does, keeps its value.
 */
export class SharedCache<T> {
  private readonly entries = new Map<string, { value: T; users: number }>()

  constructor(private readonly free: (value: T) => void) {}

  get size(): number {
    return this.entries.size
  }

  peek(key: string, build: () => T): T {
    const found = this.entries.get(key)
    if (found) return found.value
    const value = build()
    this.entries.set(key, { value, users: 0 })
    return value
  }

  hold(key: string, value: T): void {
    const found = this.entries.get(key)
    if (found && found.value === value) found.users++
    else if (!found) this.entries.set(key, { value, users: 1 })
  }

  release(key: string, value: T): void {
    const found = this.entries.get(key)
    if (!found || found.value !== value) return
    found.users--
    if (found.users > 0) return
    this.entries.delete(key)
    this.free(value)
  }
}

/* ───────────── turned shapes ───────────── */

/** A profile with its outward normals, and how much each point is bevel (1) rather than flat face (0). */
export interface SoftProfile {
  points: Point2[]
  normals: Point2[]
  bevel: number[]
}

/** Arc segments for a quarter turn of a rounded corner. */
const ARC_STEPS = 3

const unit2 = (x: number, y: number): Point2 => {
  const l = Math.hypot(x, y)
  return l > 0 ? [x / l, y / l] : [0, 0]
}
/** The outward normal of a profile running bottom to top, on its right: (dy, -dx). */
const outward = (d: Point2): Point2 => [d[1], -d[0]]
const turnBy = (n: Point2, a: number): Point2 => [n[0] * Math.cos(a) - n[1] * Math.sin(a), n[0] * Math.sin(a) + n[1] * Math.cos(a)]

/**
 * Rounds every corner of a profile with a tangent arc of `radius` (less where
 * a segment is too short for it), and gives each point its true normal: the
 * straight runs stay flat, the arcs turn smoothly. A profile is a list of
 * (distance from the axis, height) running from bottom to top; where it
 * starts or ends on the axis at an angle (a cone's tip), the tip is rounded too.
 */
export function softProfile(points: Point2[], radius: number): SoftProfile {
  // A point repeated (a tube with no top) would make a segment of no length and no direction.
  const profile = points.filter((p, i) => i === 0 || Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) > 1e-9)
  const out: SoftProfile = { points: [], normals: [], bevel: [] }
  const emit = (p: Point2, n: Point2, bevel: number) => {
    out.points.push(p)
    out.normals.push(n)
    out.bevel.push(bevel)
  }
  const last = profile.length - 1

  profile.forEach((p, i) => {
    const prev = i > 0 ? profile[i - 1] : null
    const next = i < last ? profile[i + 1] : null
    let u = prev ? unit2(p[0] - prev[0], p[1] - prev[1]) : null
    let v = next ? unit2(next[0] - p[0], next[1] - p[1]) : null
    let roomU = prev ? Math.hypot(p[0] - prev[0], p[1] - prev[1]) / 2 : 0
    let roomV = next ? Math.hypot(next[0] - p[0], next[1] - p[1]) / 2 : 0
    // An end on the axis meets its own mirror image there: round it as that corner, keeping our half.
    let half: 'start' | 'end' | null = null
    if (!u && v && Math.abs(p[0]) < 1e-9) {
      u = [v[0], -v[1]]
      roomU = roomV
      half = 'start'
    } else if (!v && u && Math.abs(p[0]) < 1e-9) {
      v = [u[0], -u[1]]
      roomV = roomU
      half = 'end'
    }
    if (!u || !v) {
      emit(p, outward((u ?? v)!), 0)
      return
    }

    const turn = Math.acos(Math.min(1, Math.max(-1, u[0] * v[0] + u[1] * v[1])))
    if (radius <= 0 || turn < 1e-4 || turn > Math.PI - 1e-3) {
      const n = outward(unit2(u[0] + v[0], u[1] + v[1]))
      emit(p, unit2(n[0], n[1]), 0)
      return
    }
    // Left turns are convex (the arc's centre inside the solid), right turns concave.
    const side = Math.sign(u[0] * v[1] - u[1] * v[0])
    const tanHalf = Math.tan(turn / 2)
    const reach = Math.min(radius * tanHalf, roomU, roomV)
    const r = reach / tanHalf
    const n1 = outward(u)
    const t1: Point2 = [p[0] - u[0] * reach, p[1] - u[1] * reach]
    const centre: Point2 = [t1[0] - side * r * n1[0], t1[1] - side * r * n1[1]]
    let steps = Math.max(1, Math.ceil((turn / (Math.PI / 2)) * ARC_STEPS))
    if (half && steps % 2) steps++
    const from = half === 'start' ? steps / 2 : 0
    const to = half === 'end' ? steps / 2 : steps
    for (let k = from; k <= to; k++) {
      const n = turnBy(n1, (side * turn * k) / steps)
      const point: Point2 = [centre[0] + side * r * n[0], centre[1] + side * r * n[1]]
      // The point a half-corner ends on is the axis itself.
      if ((half === 'start' && k === from) || (half === 'end' && k === to)) point[0] = 0
      emit(point, n, k === 0 || k === steps ? 0 : 1)
    }
  })
  return out
}

/** A mesh as flat arrays: positions and normals by vertex, a bevel weight by vertex, and an optional index. */
export interface MeshData {
  positions: Float32Array
  normals: Float32Array
  bevel: Float32Array
  index?: Uint32Array
}

/**
 * Turns a profile round the Y axis in `sides` steps, the way a lathe does, with
 * the profile's own normals carried round. Angle 0 is the front (+Z). The seam
 * is doubled so each side keeps its own vertices.
 */
export function revolve(profile: SoftProfile, sides: number): MeshData {
  const n = profile.points.length
  const count = (sides + 1) * n
  const positions = new Float32Array(count * 3)
  const normals = new Float32Array(count * 3)
  const bevel = new Float32Array(count)
  for (let s = 0; s <= sides; s++) {
    const a = (s / sides) * Math.PI * 2
    const sin = s === sides ? 0 : Math.sin(a)
    const cos = s === sides ? 1 : Math.cos(a)
    for (let j = 0; j < n; j++) {
      const i = s * n + j
      const [x, y] = profile.points[j]
      const [nx, ny] = profile.normals[j]
      positions.set([x * sin, y, x * cos], i * 3)
      normals.set([nx * sin, ny, nx * cos], i * 3)
      bevel[i] = profile.bevel[j]
    }
  }
  const index = new Uint32Array(sides * (n - 1) * 6)
  let k = 0
  for (let s = 0; s < sides; s++) {
    for (let j = 0; j < n - 1; j++) {
      const a = s * n + j
      const b = (s + 1) * n + j
      index.set([a, b, a + 1, b, b + 1, a + 1], k)
      k += 6
    }
  }
  return { positions, normals, bevel, index }
}

/* ───────────── boxes ───────────── */

/** Each face of a box: its normal, and two axes across it whose cross product is the normal. */
const BOX_FACES: Array<[Vec3, Vec3, Vec3]> = [
  [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
  [[0, 1, 0], [0, 0, 1], [1, 0, 0]],
  [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
  [[0, 0, -1], [0, 1, 0], [1, 0, 0]],
]

/**
 * A box `size` centred on the origin with every edge chamfered by `radius`:
 * six flat faces, a strip across each edge and a triangle at each corner, 44
 * triangles. The strips and corners reuse the faces' normals, so their shading
 * turns smoothly from one face to the next (it reads as a rounded edge) and an
 * outline pushed along the normals has no cracks. Bevel is 1 on the strips
 * and corners, 0 on the faces. The radius never passes half the thinnest side.
 */
export function chamferedBox(size: Vec3, radius: number): MeshData {
  const half = size.map((s) => s / 2) as Vec3
  const r = Math.max(0, Math.min(radius, Math.min(...half) * 0.98))
  const positions: number[] = []
  const normals: number[] = []
  const bevel: number[] = []
  const index: number[] = []
  const at = (i: number) => new Vector3(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2])
  const normalOf = (i: number) => new Vector3(normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2])
  const add = (p: Vector3, n: Vector3, b: number) => {
    positions.push(p.x, p.y, p.z)
    normals.push(n.x, n.y, n.z)
    bevel.push(b)
    return bevel.length - 1
  }
  /** A triangle (or a quad as two), wound to face along `out`. */
  const facing = (ids: number[], out: Vector3) => {
    const [a, b, c] = ids.map(at)
    const flip = b.clone().sub(a).cross(c.clone().sub(a)).dot(out) < 0
    const tri = (x: number, y: number, z: number) => index.push(...(flip ? [x, z, y] : [x, y, z]))
    tri(ids[0], ids[1], ids[2])
    if (ids.length === 4) tri(ids[0], ids[2], ids[3])
  }

  // The faces: each an inner rectangle, drawn in by the radius.
  const faces = BOX_FACES.map(([n, u, v]) => {
    const normal = new Vector3(...n)
    const across = new Vector3(...u)
    const up = new Vector3(...v)
    const extent = (axis: Vector3) => Math.abs(axis.dot(new Vector3(...half))) - r
    const centre = normal.clone().multiplyScalar(Math.abs(normal.dot(new Vector3(...half))))
    const ids = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) => add(centre.clone().addScaledVector(across, a * extent(across)).addScaledVector(up, b * extent(up)), normal, 0))
    facing(ids, normal)
    return { normal, ids }
  })
  // A face's corners furthest toward a direction: the two along an edge, the one at a corner.
  const furthest = (face: (typeof faces)[number], toward: Vector3, count: number) =>
    [...face.ids].sort((x, y) => at(y).dot(toward) - at(x).dot(toward)).slice(0, count)
  // The strips and corners have vertices of their own, the same as the faces' but marked as bevel.
  const copy = (i: number) => add(at(i), normalOf(i), 1)

  // A strip across each edge, between the two faces that meet there.
  faces.forEach((a, i) =>
    faces.slice(i + 1).forEach((b) => {
      if (Math.abs(a.normal.dot(b.normal)) > 0.5) return
      const along = a.normal.clone().cross(b.normal)
      const [a0, a1] = furthest(a, b.normal, 2).sort((x, y) => at(x).dot(along) - at(y).dot(along))
      const [b0, b1] = furthest(b, a.normal, 2).sort((x, y) => at(x).dot(along) - at(y).dot(along))
      facing([copy(a0), copy(a1), copy(b1), copy(b0)], a.normal.clone().add(b.normal))
    }),
  )
  // A triangle at each corner, between the three faces that meet there.
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const corner = new Vector3(sx, sy, sz)
        const three = faces.filter((f) => f.normal.dot(corner) > 0.5)
        facing(three.map((f) => copy(furthest(f, corner, 1)[0])), corner)
      }
    }
  }
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    bevel: new Float32Array(bevel),
    index: new Uint32Array(index),
  }
}

/* ───────────── rounded convex shapes ───────────── */

export type RoofStyle = 'gable' | 'hip' | 'shed'

/**
 * The corners of a roof over walls `width` x `depth`, `height` from its eaves'
 * underside to its top, reaching `overhang` past the walls on every side. Its
 * eaves stand a `fascia` tall before the slopes begin. A gable's ridge runs
 * left to right, so a sloped face looks to the front and the gables to the
 * sides; a hipped roof slopes on all four sides (a pyramid over a square); a
 * lean-to rises from the front to the back.
 */
export function roofCorners(style: RoofStyle, [width, height, depth]: Vec3, overhang: number, fascia: number): Vector3[] {
  const x = width / 2 + overhang
  const z = depth / 2 + overhang
  const f = Math.min(Math.max(fascia, 0), height)
  const eaves = (zs: number[]) => zs.flatMap((zz) => [-x, x].flatMap((xx) => [new Vector3(xx, 0, zz), new Vector3(xx, f, zz)]))
  if (style === 'shed') {
    return [
      ...[-x, x].flatMap((xx) => [new Vector3(xx, 0, z), new Vector3(xx, f, z), new Vector3(xx, 0, -z)]),
      ...[-x, x].map((xx) => new Vector3(xx, height, -z)),
    ]
  }
  if (style === 'gable') return [...eaves([-z, z]), ...[-x, x].map((xx) => new Vector3(xx, height, 0))]
  // Hipped: the ridge is as long as the roof is wider than deep (or deeper than wide), a point over a square.
  const ridgeX = Math.max(x - z, 0)
  const ridgeZ = Math.max(z - x, 0)
  return uniquePoints([
    ...eaves([-z, z]),
    new Vector3(-ridgeX, height, -ridgeZ),
    new Vector3(ridgeX, height, ridgeZ),
  ])
}

/** Where one tile course goes: its middle, its size and its turn, as for a `Block`. */
export interface Course {
  at: Vec3
  size: Vec3
  rot: Vec3
}

/** Tile courses: how thick, how far past the gables, how much each overlaps the next, and how far its lower lip lifts (radians). */
const COURSE = { thickness: 0.024, reach: 0.012, overlap: 1.18, lift: 0.06 }

/**
 * Rows of tiles laid up the sloped faces of a gable or lean-to roof (the same
 * roof as `roofCorners`), `rows` to a slope, each a slat whose lower lip lifts
 * a little off the one below, so the courses read as steps with a line under
 * each. A hipped roof's slopes are not rectangles, so it gets none.
 */
export function roofCourses(style: RoofStyle, [width, height, depth]: Vec3, overhang: number, fascia: number, rows: number): Course[] {
  if (style === 'hip' || rows < 1) return []
  const x = width / 2 + overhang
  const z = depth / 2 + overhang
  const f = Math.min(Math.max(fascia, 0), height)
  // A gable slopes from each eave to a ridge in the middle; a lean-to from the front eave to the back.
  const run = style === 'gable' ? z : 2 * z
  const rise = height - f
  const length = Math.hypot(run, rise)
  const pitch = Math.atan2(rise, run)
  const slopes = style === 'gable' ? [1, -1] : [1]
  return slopes.flatMap((side) =>
    Array.from({ length: rows }, (_, k) => {
      const s = ((k + 0.5) / rows) * length
      const lift = COURSE.thickness / 2 + 0.002
      // Up the slope from the eave, then out along its normal.
      const along = s / length
      const at: Vec3 = [
        0,
        f + rise * along + lift * (run / length),
        side * (z - run * along + lift * (rise / length)),
      ]
      return {
        at,
        size: [2 * (x + COURSE.reach), COURSE.thickness, (length / rows) * COURSE.overlap],
        rot: [side * (pitch - COURSE.lift), 0, 0],
      }
    }),
  )
}

/**
 * The corners of a straight-sided prism `height` tall, `sides` round, its
 * corners `bottom` and `top` from the axis (a top of 0 makes a pyramid), turned
 * so a flat face looks to the front.
 */
export function prismCorners(top: number, bottom: number, height: number, sides: number): Vector3[] {
  const ring = (r: number, y: number) =>
    Array.from({ length: sides }, (_, k) => {
      const a = ((k + 0.5) / sides) * Math.PI * 2
      return new Vector3(r * Math.sin(a), y, r * Math.cos(a))
    })
  return uniquePoints([...ring(bottom, 0), ...(top > 1e-9 ? ring(top, height) : [new Vector3(0, height, 0)])])
}

function uniquePoints(points: Vector3[]): Vector3[] {
  return points.filter((p, i) => points.findIndex((q) => q.distanceToSquared(p) < 1e-18) === i)
}

/** Directions round a sphere, for the rounding where three faces meet: an icosahedron's corners and the six axes. */
const SPHERE_DIRS: Vector3[] = (() => {
  const t = (1 + Math.sqrt(5)) / 2
  const corners = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t],
    [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map(([x, y, z]) => new Vector3(x, y, z))
  const axes = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(([x, y, z]) => new Vector3(x, y, z))
  return [...corners, ...axes].map((d) => d.normalize())
})()

/** Steps across each rounded edge between two faces. */
const EDGE_STEPS = 3

function addDirection(dirs: Vector3[], d: Vector3): void {
  if (!dirs.some((e) => e.dot(d) > 1 - 1e-9)) dirs.push(d)
}

/**
 * The convex shape of `corners` with every edge and corner rounded to
 * `radius`, sized to the same bounds. Its normals are the true ones of the
 * rounded surface, so the faces shade flat and the edges turn smoothly, and
 * an outline pushed out along them stays the same width everywhere. Bevel is
 * 0 on the faces and 1 on the rounding.
 */
export function roundedHull(corners: Vector3[], radius: number): MeshData {
  const box = { min: new Vector3(Infinity, Infinity, Infinity), max: new Vector3(-Infinity, -Infinity, -Infinity) }
  for (const c of corners) {
    box.min.min(c)
    box.max.max(c)
  }
  const size = box.max.clone().sub(box.min)
  const r = Math.max(0, Math.min(radius, 0.45 * Math.min(size.x, size.y, size.z)))
  const middle = box.min.clone().add(box.max).multiplyScalar(0.5)
  // Draw the corners in by the radius on every axis, so the rounding brings the shape back out to its size.
  const shrink = new Vector3(1 - (2 * r) / size.x, 1 - (2 * r) / size.y, 1 - (2 * r) / size.z)
  const core = corners.map((c) => c.clone().sub(middle).multiply(shrink).add(middle))

  const faces = new ConvexHull().setFromPoints(core).faces
  const faceDirs: Vector3[] = []
  for (const face of faces) addDirection(faceDirs, face.normal.clone())
  const dirs = [...faceDirs]
  // Across each edge between two faces that meet at an angle, a few steps of the turn.
  const edgeOf = (face: Face) => {
    const out: Face[] = []
    let edge = face.edge
    do {
      if (edge.twin) out.push(edge.twin.face)
      edge = edge.next
    } while (edge !== face.edge)
    return out
  }
  for (const face of faces) {
    for (const other of edgeOf(face)) {
      const angle = face.normal.angleTo(other.normal)
      if (angle < 1e-4) continue
      for (let k = 1; k < EDGE_STEPS; k++) {
        const d = face.normal.clone().lerp(other.normal, k / EDGE_STEPS).normalize()
        addDirection(dirs, d)
      }
    }
  }
  for (const d of SPHERE_DIRS) addDirection(dirs, d.clone())

  // Each direction touches the core at its furthest corners; the surface is there, `r` further out.
  const info = new Map<Vector3, { normal: Vector3; bevel: number }>()
  const points: Vector3[] = []
  for (const d of dirs) {
    const reach = Math.max(...core.map((c) => c.dot(d)))
    const isFace = faceDirs.some((f) => f.dot(d) > 1 - 1e-9)
    for (const c of core) {
      if (c.dot(d) < reach - 1e-7) continue
      const p = c.clone().addScaledVector(d, r)
      points.push(p)
      info.set(p, { normal: d, bevel: isFace ? 0 : 1 })
    }
  }

  const hull = new ConvexHull().setFromPoints(points)
  const positions: number[] = []
  const normals: number[] = []
  const bevel: number[] = []
  for (const face of hull.faces) {
    let edge = face.edge
    do {
      const point = edge.head().point
      const at = info.get(point)
      positions.push(point.x, point.y, point.z)
      const n = at?.normal ?? face.normal
      normals.push(n.x, n.y, n.z)
      bevel.push(at?.bevel ?? 0)
      edge = edge.next
    } while (edge !== face.edge)
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), bevel: new Float32Array(bevel) }
}

/* ───────────── shaped plates ───────────── */

/** A star of `points` points, `outer` and `inner` from its middle, the first point straight up. */
export function starOutline(points: number, outer: number, inner: number): Point2[] {
  return Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / (points * 2)) * Math.PI * 2
    const r = i % 2 === 0 ? outer : inner
    return [r * Math.sin(a), r * Math.cos(a)] as Point2
  })
}

/** A `width` x `height` rectangle round its middle with corners rounded to `radius`, anticlockwise. */
export function roundedRectOutline(width: number, height: number, radius: number, steps = ARC_STEPS): Point2[] {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2))
  const cx = width / 2 - r
  const cy = height / 2 - r
  const corners: Array<[number, number, number]> = [
    [cx, cy, 0],
    [-cx, cy, Math.PI / 2],
    [-cx, -cy, Math.PI],
    [cx, -cy, (3 * Math.PI) / 2],
  ]
  return corners.flatMap(([x, y, a0]) =>
    Array.from({ length: steps + 1 }, (_, k) => {
      const a = a0 + (k / steps) * (Math.PI / 2)
      return [x + r * Math.cos(a), y + r * Math.sin(a)] as Point2
    }),
  )
}

/* ───────────── colour and motion ───────────── */

/** `a` moved `k` of the way to `b` (both palette or district colours), as a hex string. */
export function blend(a: string, b: string, k: number): string {
  return `#${new Color(a).lerp(new Color(b), k).getHexString()}`
}

/** A gentle back-and-forth: `amount` either way, `speed` radians a second, from the shared clock `t`. */
export function wave(t: number, amount: number, speed: number, phase = 0): number {
  return amount * Math.sin(t * speed + phase)
}

/** A steady turn at `speed` radians a second, kept within one turn. */
export function spinAngle(t: number, speed: number): number {
  const turn = Math.PI * 2
  return (((t * speed) % turn) + turn) % turn
}
