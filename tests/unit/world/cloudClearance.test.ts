import { describe, it, expect } from 'vitest'
import { Matrix4, Vector3 } from 'three'
import { districts, places } from '@/content/world'
import { MODEL_SCALE, focusPose } from '@/lib/world/camera'
import { dirOf, surfaceFrame } from '@/lib/world/geo'
import { groundOf } from '@/lib/world/terrain'
import { CLOUD_CLEAR, CLOUD_SEEDS, cloudAt, lowClouds, placeView, puffMatrix, viewClearance } from '@/lib/world/starfield'

/*
 * Item 9: a low cloud never comes between a place's camera and its landmark,
 * nor fills the camera's foreground, while the visitor is at that place,
 * wherever the clouds have drifted to and wherever the camera has circled to.
 */

/** Distance from `p` to the segment `a`–`b`. */
function toSegment(p: Vector3, a: Vector3, b: Vector3): number {
  const ab = b.clone().sub(a)
  const t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq()))
  return p.distanceTo(a.clone().addScaledVector(ab, t))
}

const clouds = lowClouds(CLOUD_SEEDS.low)
/** Steps round each cloud's circuit, and azimuths round each place, the check samples (finer than the rule needs). */
const STEPS = 360
const AZIMUTHS = 48

describe('low clouds at a place', () => {
  it('know how far a point is from what the visitor sees: inside the view, none; outside it, the gap', () => {
    const place = places[0]
    const view = placeView(place, districts)
    const ground = groundOf(place.at, districts)
    const up = dirOf(place.at)
    const middle = ground.clone().addScaledVector(up, (place.height * MODEL_SCALE) / 2)
    expect(viewClearance(middle, view)).toBe(0)
    // Straight under the ground, as far as the landmark is tall: that far from the view.
    expect(viewClearance(ground.clone().addScaledVector(up, -0.05), view)).toBeCloseTo(0.05, 3)
  })

  it.each(places.map((p) => [p.id, p] as const))('never cut the view of %s, or crowd its camera, over the whole drift', (_, place) => {
    const view = placeView(place, districts)
    const ground = groundOf(place.at, districts)
    const frame = surfaceFrame(dirOf(place.at))
    const targets = [0, 0.25, 0.5, 0.75, 1].map((k) => ground.clone().addScaledVector(dirOf(place.at), place.height * MODEL_SCALE * k))
    const eyes = Array.from({ length: AZIMUTHS }, (_, k) => focusPose(ground, frame, place.height, (k / AZIMUTHS) * Math.PI * 2).position)
    const m = new Matrix4()
    const faults: string[] = []
    for (const [c, cloud] of clouds.entries()) {
      for (let s = 0; s < STEPS && faults.length < 3; s++) {
        const t = ((s / STEPS) * Math.PI * 2) / cloud.speed
        const at = cloudAt(cloud, t, view)
        if (at.scale === 0) continue
        for (const puff of cloud.puffs) {
          puffMatrix(at.matrix, puff, m)
          const centre = new Vector3().setFromMatrixPosition(m)
          const r = m.getMaxScaleOnAxis()
          for (const eye of eyes) {
            if (centre.distanceTo(eye) - r < CLOUD_CLEAR.near) faults.push(`cloud ${c} crowds the camera at step ${s}`)
            for (const target of targets) if (toSegment(centre, eye, target) < r) faults.push(`cloud ${c} cuts the view at step ${s}`)
          }
        }
      }
    }
    expect(faults).toEqual([])
  })

  it('drift as they always have when the visitor is not at a place, and anywhere well clear of the place', () => {
    const view = placeView(places[0], districts)
    for (const cloud of clouds) {
      const free = cloudAt(cloud, 12.3, null)
      expect(free.scale).toBe(1)
      const turn = new Matrix4().makeRotationAxis(cloud.axis, 12.3 * cloud.speed).multiply(cloud.matrix)
      expect(free.matrix.equals(turn)).toBe(true)
      // At a place, a cloud on the far side of the planet is untouched.
      const far = cloudAt(cloud, 12.3, view)
      const centre = new Vector3().setFromMatrixPosition(turn)
      if (centre.angleTo(dirOf(places[0].at)) > Math.PI / 2) expect(far.scale).toBe(1)
    }
  })
})
