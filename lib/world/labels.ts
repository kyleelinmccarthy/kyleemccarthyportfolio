import { Vector3 } from 'three'
import type { District, Place } from '@/content/types'
import { MODEL_SCALE } from './camera'
import { dirOf } from './geo'
import { groundOf } from './terrain'

/** Closer than this, every place gets its own label; further out, the districts do. */
export const PLACE_TIER_DISTANCE = 3.25
/** A place's label sits this many model units above the top of its landmark. */
const ANCHOR_CLEARANCE = 0.3
/** A district's label floats over its centre at this many planet radii. */
const DISTRICT_ANCHOR_RADIUS = 1.1

export type LabelTier = 'district' | 'place'

/** Marks a part of the page that stands over the map, such as the panel: no label shows under it. */
export const COVERS_LABELS = 'data-covers-labels'
/** The id of the layer the labels sit in, over the canvas. */
export const LABELS_ID = 'labels'
/** The id of a place's label link, by which the canvas finds it. */
export const labelId = (placeId: string) => `label-${placeId}`
/** The id of a district's label link. Apart from the places', as a place and a district may share a name. */
export const districtLabelId = (districtId: string) => `label-district-${districtId}`
/** The id of a constellation's name on the sky, from the name: `The Natural 20` is `label-const-the-natural-20`. */
export const constellationLabelId = (name: string) =>
  `label-const-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`
/** The constellations are named only when the night is at least this far in (the look's `star` amount, 0 to 1). */
export const CONSTELLATION_LABELS_FROM = 0.5

const along = new Vector3()

/**
 * True if the planet stands between the camera and an anchor: the sight line
 * from one to the other passes closer to the centre than `radius`. The default
 * sits just under sea level, so a label at the very edge of the planet still shows.
 */
export function isOccluded(camera: Vector3, anchor: Vector3, radius = 0.992): boolean {
  along.subVectors(anchor, camera)
  // The point of the segment nearest the centre, as a fraction of the way along it.
  const t = Math.min(1, Math.max(0, -camera.dot(along) / along.lengthSq()))
  const x = camera.x + along.x * t
  const y = camera.y + along.y * t
  const z = camera.z + along.z * t
  return x * x + y * y + z * z < radius * radius
}

/** Which labels show: the districts from afar, the places up close or whenever the camera is not in orbit. */
export function labelTier(distance: number, focused: boolean): LabelTier {
  return focused || distance < PLACE_TIER_DISTANCE ? 'place' : 'district'
}

/** Where a place's label is pinned: straight up from its ground, a little above the top of its landmark. */
export function placeAnchor(place: Place, districts: District[]): Vector3 {
  const ground = groundOf(place.at, districts)
  return ground.addScaledVector(dirOf(place.at), (place.height + ANCHOR_CLEARANCE) * MODEL_SCALE)
}

/** Where a district's label is pinned: over the middle of its island. */
export function districtAnchor(district: District): Vector3 {
  return dirOf(district.center).multiplyScalar(DISTRICT_ANCHOR_RADIUS)
}
