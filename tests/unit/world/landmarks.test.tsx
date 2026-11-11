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

/** What a landmark draws, from its real geometry as react-three-fiber builds it, batched as `Places` batches it. */
async function survey(place: (typeof places)[number]) {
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
      if (light) continue
      if (!withinFootprint(v, radius) && found.outside.length < 3) found.outside.push(v.toArray().map((x) => +x.toFixed(3)))
      found.top = Math.max(found.top, v.y)
      found.bottom = Math.min(found.bottom, v.y)
      if (normal && !(n.fromBufferAttribute(normal, i).length() > 0.5)) found.zeroNormals++
    }
  })
  const triangles = triangleCount(root)
  const errorCount = errors.mock.calls.length
  errors.mockRestore()
  await app.unmount()
  return { ...found, triangles, errorCount }
}

describe('the built landmarks', () => {
  it('are each checked at a place that uses them', () => {
    expect(built.length).toBeGreaterThan(0)
    expect(new Set(cases.map(([, place]) => place.model))).toEqual(new Set(built))
  })

  it.each(cases)('%s mounts, fits its footprint, stands as tall as its place, is in budget and sound', async (_, place) => {
    const s = await survey(place)
    expect(s.errorCount, 'console errors while mounting').toBe(0)
    expect(s.meshes).toBeGreaterThan(0)
    // Inside the place's allowed radius across the ground, and between the ground and 2.6 (rocks may bed in by a line's width).
    expect(s.outside, 'vertices outside the footprint').toEqual([])
    expect(s.bottom).toBeGreaterThanOrEqual(-OUTLINE.max)
    expect(s.top).toBeLessThanOrEqual(FOOTPRINT.height)
    // Its tallest point at or near the height its place gives, which the camera and label are placed from.
    expect(s.top).toBeGreaterThanOrEqual(place.height * 0.95)
    expect(s.top).toBeLessThanOrEqual(place.height + 0.15)
    expect(s.triangles).toBeLessThanOrEqual(TRIANGLE_BUDGET)
    expect(s.nonFinite, 'non-finite positions').toBe(0)
    expect(s.zeroNormals, 'zero-length normals').toBe(0)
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
