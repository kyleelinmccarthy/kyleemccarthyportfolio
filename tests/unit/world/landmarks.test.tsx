import { describe, it, expect, vi } from 'vitest'
import { Vector3, type Mesh } from 'three'
import { GenericModel } from '@/components/world/models/GenericModel'
import { Batched } from '@/components/world/models/kit'
import { MODELS } from '@/components/world/models/registry'
import type { ModelKey } from '@/content/types'
import { districts, places } from '@/content/world'
import { FOOTPRINT, OUTLINE, PLANET_TRIANGLE_BUDGET, TRIANGLE_BUDGET, footprintRadius, triangleCount, withinFootprint } from '@/lib/world/kit'
import { mount } from './r3f'

/**
 * Every landmark that has been built (its model key no longer draws the
 * generic building), at every place that uses it. A new landmark is checked
 * here as soon as it is registered.
 */
const built = (Object.keys(MODELS) as ModelKey[]).filter((key) => MODELS[key] !== GenericModel)
const cases = built.flatMap((key) => places.filter((p) => p.model === key).map((place) => [`${key} at ${place.id}`, place] as const))

type PlaceOf = (typeof places)[number]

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
async function survey(place: PlaceOf) {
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
  // A moving part is seen here only in one pose; check everywhere its motion can take it (light aside), across the
  // ground and under 2.6. A turn about the upright (a `Spin`, a `Sway` about y) sweeps a circle round its pivot and
  // keeps every height; any other motion is held to the whole sphere of its reach round its pivot.
  const swept: string[] = []
  root.traverse((group) => {
    if (!group.userData.moving || !group.parent) return
    const pivot = group.parent.getWorldPosition(new Vector3())
    const upright = group.userData.motion === 'y'
    let reach = 0
    let top = -Infinity
    group.traverse((o) => {
      const mesh = o as Mesh
      if (!mesh.isMesh || mesh.userData.light) return
      const position = mesh.geometry.getAttribute('position')
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld)
        reach = Math.max(reach, upright ? Math.hypot(v.x - pivot.x, v.z - pivot.z) : v.distanceTo(pivot))
        top = Math.max(top, v.y)
      }
    })
    const across = Math.hypot(pivot.x, pivot.z) + reach
    const highest = upright ? top : pivot.y + reach
    if (across > radius + OUTLINE.max || highest > FOOTPRINT.height + OUTLINE.max) swept.push(`pivot ${pivot.toArray().map((x) => x.toFixed(2))} reach ${reach.toFixed(3)}`)
  })
  const triangles = triangleCount(root)
  const errorCount = errors.mock.calls.length
  errors.mockRestore()
  await app.unmount()
  return { ...found, swept, triangles, errorCount }
}

/** The checks every landmark passes, at its place's height (or any it is mounted at). */
function expectSound(s: Awaited<ReturnType<typeof survey>>, height: number) {
  expect(s.errorCount, 'console errors while mounting').toBe(0)
  expect(s.meshes).toBeGreaterThan(0)
  // Inside the place's allowed radius across the ground, and between the ground and 2.6 (rocks may bed in by a line's width).
  expect(s.outside, 'vertices outside the footprint').toEqual([])
  expect(s.swept, 'moving parts that sweep out of the footprint').toEqual([])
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

describe('the planet’s triangle budget (R36)', () => {
  it('keeps every place’s landmark under the cap, and all nineteen together under the planet total', async () => {
    let total = 0
    const over: string[] = []
    for (const place of places) {
      const { triangles } = await survey(place)
      if (triangles > TRIANGLE_BUDGET) over.push(`${place.id}: ${triangles}`)
      total += triangles
    }
    expect(over).toEqual([])
    expect(total).toBeLessThanOrEqual(PLANET_TRIANGLE_BUDGET)
  })
})
