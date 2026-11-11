import { describe, it, expect } from 'vitest'
import { Vector3 } from 'three'
import { MODEL_SCALE } from '@/lib/world/camera'
import { dirOf } from '@/lib/world/geo'
import { constellations } from '@/content/sky'
import { constellationLabelId, districtAnchor, districtLabelId, isOccluded, labelId, labelTier, placeAnchor } from '@/lib/world/labels'
import { groundOf } from '@/lib/world/terrain'
import { districts, places } from '@/content/world'

describe('occlusion', () => {
  it('hides labels behind the planet and shows those in front', () => {
    const cam = new Vector3(4.5, 0, 0)
    expect(isOccluded(cam, new Vector3(1.1, 0, 0))).toBe(false)
    expect(isOccluded(cam, new Vector3(-1.1, 0, 0))).toBe(true)
    expect(isOccluded(cam, new Vector3(0, 1.1, 0))).toBe(false)
  })

  it('takes the planet’s radius as given', () => {
    const cam = new Vector3(4.5, 0, 0)
    // The sight line to (0, 1.1, 0) passes about 1.07 from the centre.
    expect(isOccluded(cam, new Vector3(0, 1.1, 0), 1.0)).toBe(false)
    expect(isOccluded(cam, new Vector3(0, 1.1, 0), 1.1)).toBe(true)
  })

  it('leaves its arguments alone', () => {
    const cam = new Vector3(4.5, 0, 0)
    const anchor = new Vector3(-1.1, 0, 0)
    isOccluded(cam, anchor)
    expect(cam.toArray()).toEqual([4.5, 0, 0])
    expect(anchor.toArray()).toEqual([-1.1, 0, 0])
  })
})

describe('label tiers', () => {
  it('shows districts from afar and places up close', () => {
    expect(labelTier(4.5, false)).toBe('district')
    expect(labelTier(3.0, false)).toBe('place')
    expect(labelTier(4.5, true)).toBe('place')
  })

  it('switches at 3.25', () => {
    expect(labelTier(3.25, false)).toBe('district')
    expect(labelTier(3.249, false)).toBe('place')
  })
})

describe('anchors', () => {
  it('anchors a label above its landmark', () => {
    for (const p of places) expect(placeAnchor(p, districts).length(), p.id).toBeGreaterThan(1 + p.height * MODEL_SCALE)
  })

  it('anchors it straight up from the ground under the place, just above its top', () => {
    for (const p of places) {
      const anchor = placeAnchor(p, districts)
      const ground = groundOf(p.at, districts)
      expect(anchor.clone().normalize().angleTo(dirOf(p.at)), p.id).toBeLessThan(1e-6)
      const above = anchor.length() - ground.length()
      expect(above, p.id).toBeGreaterThan(p.height * MODEL_SCALE)
      expect(above, p.id).toBeLessThan((p.height + 0.5) * MODEL_SCALE)
    }
  })

  it('anchors a district label above its centre', () => {
    for (const d of districts) {
      const anchor = districtAnchor(d)
      expect(anchor.clone().normalize().angleTo(dirOf(d.center)), d.id).toBeLessThan(1e-6)
      expect(anchor.length(), d.id).toBeCloseTo(1.1)
    }
  })
})

describe('label ids', () => {
  it('gives each constellation its own id, apart from every place and district', () => {
    expect(constellationLabelId('The Natural 20')).toBe('label-const-the-natural-20')
    expect(constellationLabelId('Jimothy Major')).toBe('label-const-jimothy-major')
    const ids = [
      ...constellations.map((c) => constellationLabelId(c.name)),
      ...places.map((p) => labelId(p.id)),
      ...districts.map((d) => districtLabelId(d.id)),
    ]
    expect(new Set(ids).size).toBe(ids.length)
  })
})
