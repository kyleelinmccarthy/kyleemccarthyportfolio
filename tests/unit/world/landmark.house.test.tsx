import { describe, it, expect } from 'vitest'
import { Box3, Vector3, type Object3D } from 'three'
import { House } from '@/components/world/models/House'
import { Batched } from '@/components/world/models/kit'
import { districts, places } from '@/content/world'
import { describeLandmark } from './landmarkChecks'
import { mount } from './r3f'

describeLandmark('house')

/** The owner's five pets, by the names their groups carry (`pet:<name>`), largest first. */
const PETS = ['largeDog', 'mediumDog', 'maskCat', 'swirlCat', 'kitten'] as const

describe('the house’s pets', () => {
  it('keeps all five, and their sizes in order: the large dog, the medium dog, each adult cat, the kitten', async () => {
    const place = places.find((p) => p.model === 'house')!
    const district = districts.find((d) => d.id === place.district)!
    const app = await mount(
      <group name="house">
        <Batched>
          <House place={place} district={district} />
        </Batched>
      </group>,
    )
    const root = app.scene.getObjectByName('house')!
    root.updateWorldMatrix(true, true)
    const found: Object3D[] = []
    root.traverse((o) => {
      if (o.name.startsWith('pet:')) found.push(o)
    })
    expect(found.map((o) => o.name.slice(4)).sort()).toEqual([...PETS].sort())
    // Each pet's height, from its lowest point to its highest (a cat may sit on a stone).
    const height = Object.fromEntries(found.map((o) => [o.name.slice(4), new Box3().setFromObject(o).getSize(new Vector3()).y])) as Record<(typeof PETS)[number], number>
    const sizes = PETS.map((p) => `${p} ${height[p].toFixed(3)}`).join(', ')
    expect(height.largeDog, sizes).toBeGreaterThan(height.mediumDog)
    for (const cat of ['maskCat', 'swirlCat'] as const) {
      expect(height.mediumDog, sizes).toBeGreaterThan(height[cat])
      expect(height[cat], sizes).toBeGreaterThan(height.kitten)
    }
    await app.unmount()
  })
})
