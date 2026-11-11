import { describe, it, expect, vi } from 'vitest'
import { BackSide, DoubleSide, Matrix3, Raycaster, Vector3, type Material, type Mesh, type Object3D } from 'three'
import { FOCUS, MODEL_SCALE } from '@/lib/world/camera'
import { GenericModel } from '@/components/world/models/GenericModel'
import { Batched, Block, Bob, Flag, Rain } from '@/components/world/models/kit'
import { landmark } from '@/content/sky'
import { MODELS } from '@/components/world/models/registry'
import type { ModelKey } from '@/content/types'
import { districts, places } from '@/content/world'
import { CLOTH, FOOTPRINT, OUTLINE, PLANET_TRIANGLE_BUDGET, TRIANGLE_BUDGET, footprintRadius, triangleCount, withinFootprint } from '@/lib/world/kit'
import { mount } from './r3f'

/**
 * Every landmark that has been built (its model key no longer draws the
 * generic building), at every place that uses it. A new landmark is checked
 * here as soon as it is registered.
 */
const built = (Object.keys(MODELS) as ModelKey[]).filter((key) => MODELS[key] !== GenericModel)
const cases = built.flatMap((key) => places.filter((p) => p.model === key).map((place) => [`${key} at ${place.id}`, place] as const))

type PlaceOf = (typeof places)[number]

const RED = landmark.coral

/** The azimuths the hidden-part check looks from: all the way round, as the visitor can circle. */
const LOOK_FROM = 8
/** How many points on a part's surface it tries: enough to find a small face showing out of a large part (a dormer out of its roof). */
const SAMPLES = 96
/**
 * The least share of a flat plate's facing surface (an `Extruded`: a sign, a
 * banner, a crown, a door) some visitor must see. A plate flush on a wall shows
 * about half (its back is against the wall); the most covered by design here is
 * a hut's door frame round its door, about 29%; a plate buried behind a
 * gatehouse showed 13%. Round and solid parts may be pressed into each other
 * by design (a cat's eye into its head), so for them only "none of it shows"
 * is a fault.
 */
const PLATE_MIN_SEEN = 0.2

/** A mesh's triangles in the world: its corners, its outward normal (by its winding) and its area. */
function trianglesOf(mesh: Mesh): Array<{ corners: Vector3[]; normal: Vector3; area: number }> {
  const position = mesh.geometry.getAttribute('position')
  const index = mesh.geometry.index
  const count = index ? index.count : position.count
  const id = (k: number) => (index ? index.getX(k) : k)
  const out: Array<{ corners: Vector3[]; normal: Vector3; area: number }> = []
  for (let k = 0; k + 2 < count; k += 3) {
    const [a, b, c] = [0, 1, 2].map((j) => new Vector3().fromBufferAttribute(position, id(k + j)).applyMatrix4(mesh.matrixWorld))
    const cross = b.clone().sub(a).cross(c.clone().sub(a))
    const area = cross.length() / 2
    if (!(area > 1e-10)) continue
    out.push({ corners: [a, b, c], normal: cross.normalize(), area })
  }
  return out
}

/**
 * The `k`th of a spread of points across a triangle (the R2 low-discrepancy
 * sequence, folded into the triangle): not its middle, since a tall sliver's
 * middle always falls a third of the way up it.
 */
function pointIn(corners: Vector3[], k: number): Vector3 {
  let u = ((k + 1) * 0.7548776662) % 1
  let v = ((k + 1) * 0.5698402910) % 1
  if (u + v > 1) {
    u = 1 - u
    v = 1 - v
  }
  const [a, b, c] = corners
  return a.clone().addScaledVector(b.clone().sub(a), u).addScaledVector(c.clone().sub(a), v)
}

/**
 * The still parts of a landmark that no visitor can see: from the place
 * camera (`FOCUS`, at its height and distance for a landmark `height` tall)
 * at every one of `LOOK_FROM` azimuths round it, every sample of the part's
 * surface is blocked by some other still part. A part buried inside others
 * (a banner behind a gatehouse) is a fault that no footprint or budget check
 * sees. Rays start a hair out from the part along each vertex's normal and
 * hit only front faces, so a part touching or set into its neighbour still
 * shows wherever it does.
 */
function hiddenParts(root: Object3D, height: number): string[] {
  root.updateWorldMatrix(true, true)
  const parts: Mesh[] = []
  root.traverse((o) => {
    const mesh = o as Mesh
    // Still kit parts' own bodies only: not their outline shells, not the batch's merged copies, not light or water.
    if (!mesh.isMesh || !mesh.userData.batch || mesh.userData.batched) return
    if ((mesh.material as Material).side === BackSide) return
    let moving = false
    for (let p: Object3D | null = mesh.parent; p; p = p.parent) if (p.userData.moving) moving = true
    if (moving) return
    mesh.geometry.computeBoundingSphere()
    parts.push(mesh)
  })
  const h = height * MODEL_SCALE
  const back = (FOCUS.back + FOCUS.backPerHeight * h) / MODEL_SCALE
  const up = (FOCUS.up + FOCUS.upPerHeight * h) / MODEL_SCALE
  const eyes = Array.from({ length: LOOK_FROM }, (_, k) => {
    const a = (k / LOOK_FROM) * Math.PI * 2
    return new Vector3(back * Math.sin(a), up, back * Math.cos(a)).applyMatrix4(root.matrixWorld)
  })
  const ray = new Raycaster()
  const p = new Vector3()
  const n = new Vector3()
  const hidden: string[] = []
  // A sample buried inside another part must not see out through that part's faces from within: every part
  // stops a ray from either side while this looks (the materials are shared, so each is put back after).
  const materials = new Map<Material, Material['side']>()
  for (const part of parts) materials.set(part.material as Material, (part.material as Material).side)
  for (const m of materials.keys()) m.side = DoubleSide
  try {
  for (const part of parts) {
    const others = parts.filter((o) => o !== part)
    // Samples on its surface, not its corners (a block's vertices are all at its corners, which may sit inside its
    // neighbours while its faces show): the middles of its triangles, chosen by area so that each sample stands for an
    // equal share of the surface, spread by the golden ratio. Each with its triangle's own normal.
    const tris = trianglesOf(part)
    const total = tris.reduce((s, t) => s + t.area, 0)
    if (!(total > 0)) continue
    const picks = Array.from({ length: SAMPLES }, (_, k) => {
      let at = (((k + 0.5) * 0.6180339887) % 1) * total
      for (const t of tris) {
        at -= t.area
        if (at <= 0) return t
      }
      return tris[tris.length - 1]
    })
    // Of the samples facing some eye (the underside of a post faces none), how many some eye sees.
    let facing = 0
    let seen = 0
    for (const [k, t] of picks.entries()) {
      n.copy(t.normal)
      p.copy(pointIn(t.corners, k)).addScaledVector(n, 0.003)
      let faces = false
      for (const eye of eyes) {
        const to = eye.clone().sub(p)
        // A face turned away from this eye cannot be seen from it.
        if (to.dot(n) <= 0) continue
        faces = true
        const far = to.length()
        ray.set(p, to.normalize())
        ray.far = far
        if (ray.intersectObjects(others, false).length === 0) {
          seen++
          break
        }
      }
      if (faces) facing++
    }
    const share = facing > 0 ? seen / facing : 1
    const plate = part.geometry.type === 'ExtrudeGeometry'
    if (seen === 0 || (plate && share < PLATE_MIN_SEEN)) {
      part.geometry.computeBoundingBox()
      const size = part.geometry.boundingBox!.getSize(new Vector3())
      const at = part.getWorldPosition(new Vector3()).applyMatrix4(root.matrixWorld.clone().invert())
      hidden.push(`a part ${size.toArray().map((x) => x.toFixed(3)).join('×')} at ${at.toArray().map((x) => x.toFixed(3)).join(', ')}, ${Math.round(share * 100)}% seen`)
    }
  }
  } finally {
    for (const [m, side] of materials) m.side = side
  }
  return hidden
}

/**
 * Each built landmark at the two ends of the range of heights it states it is
 * built for (`heights`), at a place that uses it: a model follows its place's
 * height with every dependent part, or clamps it to that range.
 */
const heightCases = built.flatMap((key) => {
  const place = places.find((p) => p.model === key)!
  const range = MODELS[key].heights ?? [place.height, place.height]
  return range.map((height) => [`${key} at ${height} tall`, { ...place, height }] as const)
})

/** What a landmark draws, from its real geometry as react-three-fiber builds it, batched as `Places` batches it. */
async function survey(place: PlaceOf, look = true) {
  const district = districts.find((d) => d.id === place.district)!
  const Model = MODELS[place.model]
  const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined)
  const app = await mount(
    <group name="model">
      <Batched>
        <Model place={place} district={district} />
      </Batched>
    </group>,
  )
  const root = app.scene.getObjectByName('model')!
  root.updateWorldMatrix(true, true)
  const radius = footprintRadius(place.id, places)
  const v = new Vector3()
  const n = new Vector3()
  const found = { outside: [] as number[][], top: -Infinity, bottom: Infinity, nonFinite: 0, zeroNormals: 0, meshes: 0 }
  root.traverse((o) => {
    const mesh = o as Mesh
    // The batch's merged copies repeat parts already counted; their originals are checked instead.
    if (!mesh.isMesh || mesh.userData.batched) return
    // Light (a beam) is not solid, and is held to no footprint (R37); its triangles are counted below all the same.
    const light = Boolean(mesh.userData.light)
    found.meshes++
    const position = mesh.geometry.getAttribute('position')
    const normal = mesh.geometry.getAttribute('normal')
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i)
      if (![v.x, v.y, v.z].every(Number.isFinite)) {
        found.nonFinite++
        continue
      }
      v.applyMatrix4(mesh.matrixWorld)
      if (normal && !(n.fromBufferAttribute(normal, i).length() > 0.5)) found.zeroNormals++
      if (light) continue
      if (!withinFootprint(v, radius) && found.outside.length < 3) found.outside.push(v.toArray().map((x) => +x.toFixed(3)))
      found.top = Math.max(found.top, v.y)
      found.bottom = Math.min(found.bottom, v.y)
    }
  })
  const swept = sweptOut(root, radius)
  const hidden = look ? hiddenParts(root, place.height) : []
  const triangles = triangleCount(root)
  const errorCount = errors.mock.calls.length
  errors.mockRestore()
  await app.unmount()
  return { ...found, swept, hidden, triangles, errorCount }
}

/**
 * A moving part is seen in one pose only; this checks everywhere its motion
 * can take it (light aside) against the footprint, across the ground and under
 * 2.6. A turn about the upright (a `Spin`, a `Sway` about y) sweeps a circle
 * round its pivot and keeps every height; a `Bob` moves every vertex up and
 * down by its amount, and `Rain` its streaks by half their travel; a `Flag`'s cloth moves each vertex out of its plane by
 * its ripple's depth; any other turn is held to the whole sphere of its reach
 * round its pivot. Returns what leaves.
 */
function sweptOut(root: Object3D, radius: number): string[] {
  root.updateWorldMatrix(true, true)
  const v = new Vector3()
  const along = new Vector3()
  const out: string[] = []
  const leaves = (p: Vector3) => !withinFootprint(p, radius)
  root.traverse((group) => {
    if (!group.userData.moving || !group.parent) return
    const motion = group.userData.motion as string
    const pivot = group.parent.getWorldPosition(new Vector3())
    const reachOf = Number(group.userData.reach) || 0
    // The direction a bob, falling rain or a ripple moves things: the bob's or the rain's parent's up, the cloth's own +Z.
    const lifts = motion === 'bob' || motion === 'fall' || motion === 'cloth'
    if (motion === 'bob' || motion === 'fall') along.set(0, 1, 0).transformDirection(group.parent.matrixWorld)
    if (motion === 'cloth') along.set(0, 0, 1).transformDirection(group.matrixWorld)
    let reach = 0
    let top = -Infinity
    let fault = ''
    group.traverse((o) => {
      const mesh = o as Mesh
      if (!mesh.isMesh || mesh.userData.light || fault) return
      const position = mesh.geometry.getAttribute('position')
      for (let i = 0; i < position.count && !fault; i++) {
        v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld)
        if (lifts) {
          for (const s of [-1, 1]) if (leaves(v.clone().addScaledVector(along, s * reachOf))) fault = `${motion} at ${v.toArray().map((x) => x.toFixed(2))} moving ${reachOf.toFixed(3)}`
          continue
        }
        reach = Math.max(reach, motion === 'y' ? Math.hypot(v.x - pivot.x, v.z - pivot.z) : v.distanceTo(pivot))
        top = Math.max(top, v.y)
      }
    })
    if (fault) {
      out.push(fault)
      return
    }
    if (lifts) return
    const across = Math.hypot(pivot.x, pivot.z) + reach
    const highest = motion === 'y' ? top : pivot.y + reach
    if (across > radius + OUTLINE.max || highest > FOOTPRINT.height + OUTLINE.max) out.push(`pivot ${pivot.toArray().map((x) => x.toFixed(2))} reach ${reach.toFixed(3)}`)
  })
  return out
}

/** The checks every landmark passes, at its place's height (or any it is mounted at). */
function expectSound(s: Awaited<ReturnType<typeof survey>>, height: number) {
  expect(s.errorCount, 'console errors while mounting').toBe(0)
  expect(s.meshes).toBeGreaterThan(0)
  // Inside the place's allowed radius across the ground, and between the ground and 2.6 (rocks may bed in by a line's width).
  expect(s.outside, 'vertices outside the footprint').toEqual([])
  expect(s.swept, 'moving parts that sweep out of the footprint').toEqual([])
  expect(s.hidden, 'still parts no visitor can see from any side').toEqual([])
  expect(s.bottom).toBeGreaterThanOrEqual(-OUTLINE.max)
  expect(s.top).toBeLessThanOrEqual(FOOTPRINT.height)
  // Its tallest point at or near the height it is given, which the camera and label are placed from.
  expect(s.top).toBeGreaterThanOrEqual(height * 0.95)
  expect(s.top).toBeLessThanOrEqual(height + 0.15)
  expect(s.triangles).toBeLessThanOrEqual(TRIANGLE_BUDGET)
  expect(s.nonFinite, 'non-finite positions').toBe(0)
  expect(s.zeroNormals, 'zero-length normals').toBe(0)
}

describe('the built landmarks', () => {
  it('are each checked at a place that uses them', () => {
    expect(built.length).toBeGreaterThan(0)
    expect(new Set(cases.map(([, place]) => place.model))).toEqual(new Set(built))
  })

  it.each(cases)('%s mounts, fits its footprint, stands as tall as its place, is in budget and sound', async (_, place) => {
    expectSound(await survey(place), place.height)
  })

  it.each(built)('%s states the heights it is built for, within 1.0 to 2.6, its places’ among them', (key) => {
    const range = MODELS[key].heights
    expect(range, 'a built landmark says what heights it follows (LandmarkComponent.heights)').toBeDefined()
    const [low, high] = range!
    expect(low).toBeGreaterThanOrEqual(1.0)
    expect(high).toBeLessThanOrEqual(FOOTPRINT.height)
    expect(low).toBeLessThan(high)
    for (const p of places.filter((pl) => pl.model === key)) {
      expect(p.height, p.id).toBeGreaterThanOrEqual(low)
      expect(p.height, p.id).toBeLessThanOrEqual(high)
    }
  })

  it.each(heightCases)('%s: every part follows the height, and it is still sound', async (_, place) => {
    expectSound(await survey(place), place.height)
  })
})

describe('the check of where moving parts reach', () => {
  /** What leaves a 1.0 footprint of `element`, mounted as a landmark. */
  async function leaves(element: React.ReactElement) {
    const app = await mount(<group name="model">{element}</group>)
    const out = sweptOut(app.scene.getObjectByName('model')!, 1.0)
    await app.unmount()
    return out
  }

  it('counts how far a Bob carries its parts up and down', async () => {
    // Its block's top at rest is 2.5, under 2.6; bobbing 0.2 takes it to 2.7.
    expect(await leaves(<Bob at={[0, 2.45, 0]} amount={0.2}><Block size={[0.1, 0.1, 0.1]} color={RED} /></Bob>)).not.toEqual([])
    expect(await leaves(<Bob at={[0, 2.3, 0]} amount={0.2}><Block size={[0.1, 0.1, 0.1]} color={RED} /></Bob>)).toEqual([])
  })

  it('counts how far rain carries its streaks down its column, and only that far', async () => {
    // A column 1.2 tall from 2.5 rests its streaks round 1.9; falling, they reach from 2.5 down to 1.3. Lifted 0.2, its top is 2.7.
    expect(await leaves(<Rain at={[0, 2.7, 0]} radius={0.3} fall={1.2} />)).not.toEqual([])
    expect(await leaves(<Rain at={[0, 2.5, 0]} radius={0.3} fall={1.2} />)).toEqual([])
    // Its streaks' feet reach the ground and no further.
    expect(await leaves(<Rain at={[0, 1.2, 0]} radius={0.3} fall={1.2} />)).toEqual([])
    expect(await leaves(<Rain at={[0, 1.0, 0]} radius={0.3} fall={1.2} />)).not.toEqual([])
  })

  it('counts how far a flag’s ripple carries its cloth out of its plane, from the same limit the shader uses', async () => {
    // A flag flying along the footprint's edge, 0.9 out: its ripple moves the cloth out across the edge (its +Z).
    const flag = (amount: number, z = 0.9) => <Flag size={[0.3, 0.2]} at={[0, 1, z]} amount={amount} color={RED} />
    expect(await leaves(flag(0.4))).not.toEqual([])
    expect(await leaves(flag(0.01))).toEqual([])
    // An amount past the limit counts as the limit: the most a ripple can be is CLOTH.maxAmount of its width (0.12
    // here), so a flag 0.83 out stays in (its line and thickness included), though nine times its width would carry it far out.
    expect(0.3 * CLOTH.maxAmount).toBeCloseTo(0.12)
    expect(await leaves(flag(9, 0.83))).toEqual([])
    expect(await leaves(flag(9, 0.9))).not.toEqual([])
  })
})

describe('the planet’s triangle budget (R36)', () => {
  it('keeps every place’s landmark under the cap, and all nineteen together under the planet total', async () => {
    let total = 0
    const over: string[] = []
    for (const place of places) {
      const { triangles } = await survey(place, false)
      if (triangles > TRIANGLE_BUDGET) over.push(`${place.id}: ${triangles}`)
      total += triangles
    }
    expect(over).toEqual([])
    expect(total).toBeLessThanOrEqual(PLANET_TRIANGLE_BUDGET)
  })
})
