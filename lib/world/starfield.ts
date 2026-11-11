import { Matrix4, Quaternion, Vector3 } from 'three'
import { night, type LinearRgb } from '@/content/sky'
import type { Constellation } from '@/content/types'
import { dirOf, surfaceFrame } from './geo'
import type { Quality } from './quality'
import { WORLD_SEED, mulberry32 } from './rng'

/** The stars sit on a sphere this far from the centre: inside the sky dome, well beyond the clouds. */
export const SKY_RADIUS = 40

/** One entry per star: three numbers each for position and colour, one each for size (in pixels) and twinkle phase. */
export interface StarField {
  positions: Float32Array
  colors: Float32Array
  sizes: Float32Array
  phases: Float32Array
}

/** How many stars each layer has. Low quality has half of each. */
export function starCounts(quality: Quality): { scattered: number; band: number; dust: number } {
  return quality === 'high' ? { scattered: 1700, band: 2600, dust: 150 } : { scattered: 850, band: 1300, dust: 75 }
}

/** The Milky Way's axis: the band is the great circle square to it. */
const BAND_AXIS = new Vector3(0.35, 0.9, 0.25).normalize()
const BAND_E1 = new Vector3().crossVectors(BAND_AXIS, new Vector3(0, 0, 1)).normalize()
const BAND_E2 = new Vector3().crossVectors(BAND_AXIS, BAND_E1)
/** How far stars and dust stray either side of the band's middle line. */
const BAND_SPREAD = { stars: 0.2, dust: 0.14 }

/** Sizes in pixels at a pixel ratio of 1: a base and a random extra. */
const SIZE = { scattered: [1.6, 2.2], band: [1.2, 1.6], dust: [90, 120] } as const

/** A random direction, uniform enough for a sky; a draw too near the centre to have one is drawn again. */
export function anywhere(rand: () => number): Vector3 {
  const d = new Vector3()
  do d.set(rand() - 0.5, rand() - 0.5, rand() - 0.5)
  while (d.lengthSq() < 1e-6)
  return d.normalize()
}

/** A direction near the band: anywhere round it, pushed off it by a rough bell curve of the given spread. */
function nearBand(rand: () => number, spread: number): Vector3 {
  const a = rand() * Math.PI * 2
  const off = (rand() + rand() + rand() - 1.5) * spread
  return BAND_E1.clone()
    .multiplyScalar(Math.cos(a))
    .addScaledVector(BAND_E2, Math.sin(a))
    .addScaledVector(BAND_AXIS, off)
    .normalize()
}

/**
 * The night's star field, the same for the same seed: scattered stars in
 * cream, cool white and warm; the Milky Way's band; and, last of all, the
 * large faint dust behind the band, so a renderer can leave it off by drawing
 * fewer points. Every star sits on the sky sphere (`SKY_RADIUS`).
 */
export function buildStarField(seed: number, quality: Quality): StarField {
  const rand = mulberry32(seed)
  const counts = starCounts(quality)
  const n = counts.scattered + counts.band + counts.dust
  const field: StarField = {
    positions: new Float32Array(n * 3),
    colors: new Float32Array(n * 3),
    sizes: new Float32Array(n),
    phases: new Float32Array(n),
  }
  let i = 0
  const star = (d: Vector3, size: number, color: LinearRgb) => {
    field.positions.set([d.x * SKY_RADIUS, d.y * SKY_RADIUS, d.z * SKY_RADIUS], i * 3)
    field.colors.set(color, i * 3)
    field.sizes[i] = size
    field.phases[i] = rand() * Math.PI * 2
    i++
  }

  for (let k = 0; k < counts.scattered; k++) {
    const d = anywhere(rand)
    const w = rand()
    const tint = w > 0.8 ? night.starWarm : w < 0.25 ? night.starWhite : night.starCream
    star(d, SIZE.scattered[0] + rand() * SIZE.scattered[1], tint)
  }
  for (let k = 0; k < counts.band; k++) {
    star(nearBand(rand, BAND_SPREAD.stars), SIZE.band[0] + rand() * SIZE.band[1], night.starBand)
  }
  for (let k = 0; k < counts.dust; k++) {
    const d = nearBand(rand, BAND_SPREAD.dust)
    const size = SIZE.dust[0] + rand() * SIZE.dust[1]
    const mix = (c: 0 | 1 | 2) => night.dustFrom[c] + rand() * (night.dustTo[c] - night.dustFrom[c])
    star(d, size, [mix(0), mix(1), mix(2)])
  }
  return field
}

/** A constellation's figure units on the sky, at `SKY_RADIUS`; scaled with the radius so the figure keeps its angular size. */
const FIGURE_UNIT = 0.55 / SKY_RADIUS
/** The label hangs this far below the figure's middle, in the same scaled units. */
const LABEL_DROP = 2.7 / SKY_RADIUS

/**
 * A constellation's stars, in the plane square to its direction at `radius`
 * from the centre. Looked at through the planet from outside, as the camera
 * does, a figure's +x runs to the right and its +y runs up, so it reads as drawn.
 */
export function constellationPoints(c: Constellation, radius: number): Vector3[] {
  const d = dirOf(c.at)
  const { south, east } = surfaceFrame(d)
  const unit = FIGURE_UNIT * radius
  return c.points.map(([x, y]) =>
    d
      .clone()
      .multiplyScalar(radius)
      .addScaledVector(east, -x * unit)
      .addScaledVector(south, -y * unit),
  )
}

/** Where a constellation's name is pinned: centred, just under the figure. */
export function constellationAnchor(c: Constellation, radius: number): Vector3 {
  const d = dirOf(c.at)
  return d
    .clone()
    .multiplyScalar(radius)
    .addScaledVector(surfaceFrame(d).south, LABEL_DROP * radius)
}

/** One puff of a cloud: where it sits in the cloud and how it is squashed, in the cloud's own units. */
export interface Puff {
  position: [number, number, number]
  scale: [number, number, number]
}

/** A puff is a sphere squashed to these proportions of its width: a little shorter, and shallow. */
const PUFF_SHAPE = { height: 0.84, depth: 0.62 }

/**
 * A cumulus cloud as puffs of one sphere: a flat base of five in a row on
 * y = 0, then `puffs` more stacked up to `tall` above it, narrowing and
 * shrinking as they rise. Draws from `rand`, so the same generator state gives
 * the same cloud.
 */
export function cumulus(rand: () => number, puffs: number, tall: number): Puff[] {
  const out: Puff[] = []
  const add = (x: number, y: number, z: number, r: number) =>
    out.push({ position: [x, y, z], scale: [r, r * PUFF_SHAPE.height, r * PUFF_SHAPE.depth] })
  for (let i = -2; i <= 2; i++) add(i * 0.85, 0, 0, 0.78 - Math.abs(i) * 0.1)
  for (let i = 0; i < puffs; i++) {
    const k = i / puffs
    const x = (rand() - 0.5) * 3.2 * (1 - k * 0.65)
    const z = (rand() - 0.5) * 0.5
    const r = (0.95 + (0.42 - 0.95) * k) * (0.8 + rand() * 0.45)
    add(x, 0.35 + k * tall, z, r)
  }
  return out
}

/** The seeds the drawn cloud layers use: each its own stream, apart from the stars' (`WORLD_SEED`). */
export const CLOUD_SEEDS = { far: WORLD_SEED + 1, low: WORLD_SEED + 2 } as const

/** How many far clouds ring the sky at each quality. */
export const FAR_CLOUDS: Record<Quality, number> = { high: 13, low: 7 }
/** How many small clouds drift low over the planet. */
export const LOW_CLOUDS = 8

/** A cloud: its place, turn and size in the world, and its puffs in its own units. */
export interface CloudLayout {
  matrix: Matrix4
  puffs: Puff[]
}

/** A low cloud also turns about the centre, on its own axis at its own speed (radians a second). */
export interface DriftingCloud extends CloudLayout {
  axis: Vector3
  speed: number
}

const ORIGIN = new Vector3()
const WORLD_UP = new Vector3(0, 1, 0)

/**
 * A cloud's transform at `position`: its face (+z) turned to the centre and
 * its top (+y) as near to world up as that allows, as `Object3D.lookAt` turns
 * anything but a camera, then scaled.
 */
function facingCentre(position: Vector3, scale: number): Matrix4 {
  const turn = new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(ORIGIN, position, WORLD_UP))
  return new Matrix4().compose(position, turn, new Vector3(scale, scale, scale))
}

/**
 * Tall cumulus far behind the planet, the same on every visit: evenly round
 * the sky with a little jitter, mostly a little below the equator, 14 to 20
 * units out. That is beyond the furthest the camera zooms out, so a far cloud
 * never comes between the camera and the planet.
 */
export function farClouds(seed: number, quality: Quality): CloudLayout[] {
  const rand = mulberry32(seed)
  const count = FAR_CLOUDS[quality]
  const step = 360 / count
  return Array.from({ length: count }, (_, i) => {
    const puffs = rand()
    const tall = rand()
    const shape = cumulus(rand, 7 + Math.floor(puffs * 6), 1.4 + tall * 1.8)
    const lat = (rand() - 0.55) * 56
    const lon = i * step + rand() * 14
    const position = dirOf({ lat, lon }).multiplyScalar(14 + rand() * 6)
    return { matrix: facingCentre(position, 0.42 + rand() * 0.5), puffs: shape }
  })
}

/** The far clouds turn round the sky about the world's up this fast, in radians a second of the shared clock. */
export const FAR_DRIFT = 0.005

/**
 * Every puff of every far cloud as a sphere round it (its centre, and its
 * largest radius), as laid out before the drift turns them: what a far cloud
 * can hide behind it.
 */
export function farCloudSpheres(seed: number, quality: Quality): Array<{ centre: Vector3; radius: number }> {
  const m = new Matrix4()
  return farClouds(seed, quality).flatMap((cloud) =>
    cloud.puffs.map((puff) => {
      puffMatrix(cloud.matrix, puff, m)
      return { centre: new Vector3().setFromMatrixPosition(m), radius: m.getMaxScaleOnAxis() }
    }),
  )
}

/**
 * Small, flat-bottomed clouds just over the planet (1.19 to 1.24 from the
 * centre), lying on it with their puffs rising away from it. Each turns about
 * the centre on its own tilted axis, slowly.
 */
export function lowClouds(seed: number): DriftingCloud[] {
  const rand = mulberry32(seed)
  // Laid on the planet: the far clouds' turn, tipped a quarter turn back about x so +y points out.
  const layDown = new Matrix4().makeRotationX(-Math.PI / 2)
  return Array.from({ length: LOW_CLOUDS }, () => {
    const puffs = cumulus(rand, 3, 0.5)
    const scale = 0.034 + rand() * 0.018
    const dir = new Vector3()
    do dir.set(rand() - 0.5, (rand() - 0.5) * 0.8, rand() - 0.5)
    while (dir.lengthSq() < 1e-6)
    const position = dir.normalize().multiplyScalar(1.19 + rand() * 0.05)
    const axis = new Vector3(rand() - 0.5, 1.6, rand() - 0.5).normalize()
    const speed = 0.012 + rand() * 0.02
    return { matrix: facingCentre(position, scale).multiply(layDown), puffs, axis, speed }
  })
}

const NO_TURN = new Quaternion()
const puffPosition = new Vector3()
const puffScale = new Vector3()

/** One puff's world transform: the cloud's transform after the puff's own place and squash. Written into `out`. */
export function puffMatrix(cloud: Matrix4, puff: Puff, out = new Matrix4()): Matrix4 {
  out.compose(puffPosition.fromArray(puff.position), NO_TURN, puffScale.fromArray(puff.scale))
  return out.premultiply(cloud)
}
