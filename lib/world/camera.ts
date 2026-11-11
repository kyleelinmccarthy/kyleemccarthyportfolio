import { MathUtils, Matrix4, Quaternion, Vector3 } from 'three'
import type { SurfaceFrame } from './geo'

/** World units per model unit. */
export const MODEL_SCALE = 0.088

/** Where the camera sits and which way it faces. Forward is the pose's local -Z, as for a camera. */
export interface Pose {
  position: Vector3
  quaternion: Quaternion
  up: Vector3
}

const WORLD_UP = new Vector3(0, 1, 0)
const CENTRE = new Vector3(0, 0, 0)

/** Orientation for a camera at `eye` looking at `target`, `up` keeping it level. */
function lookRotation(eye: Vector3, target: Vector3, up: Vector3): Quaternion {
  return new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(eye, target, up))
}

/** How far out the overview sits so the whole planet fits, pulling back on narrow screens. */
export function overviewDistance(aspect: number): number {
  return Math.max(4.5, 4.1 / Math.min(1.25, aspect))
}

/** Out in space along `dir`, looking at the centre with world-up. Never exactly over a pole. */
export function orbitPose(dir: Vector3, distance: number): Pose {
  const position = dir.clone().normalize()
  // Straight over a pole there is no way round to lean towards; lean towards longitude 0.
  if (Math.hypot(position.x, position.z) < 1e-9) position.x = 1
  position.y = MathUtils.clamp(position.y, -0.9, 0.9)
  position.normalize().multiplyScalar(distance)
  const up = WORLD_UP.clone()
  return { position, quaternion: lookRotation(position, CENTRE, up), up }
}

/**
 * Close to a place: above the ground and back from it, looking at it level with the local up.
 * Azimuth 0 stands to the south; turning it walks the camera round the place.
 */
export function focusPose(ground: Vector3, frame: SurfaceFrame, modelHeight: number, azimuth: number): Pose {
  const h = modelHeight * MODEL_SCALE
  const away = frame.south.clone().applyAxisAngle(frame.up, azimuth)
  const position = ground.clone().addScaledVector(frame.up, 0.26 + 0.8 * h).addScaledVector(away, 0.5 + 2.2 * h)
  const target = ground.clone().addScaledVector(frame.up, 0.55 * h)
  const up = frame.up.clone()
  return { position, quaternion: lookRotation(position, target, up), up }
}

export function easeInOutCubic(k: number): number {
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
}

/** Angle in radians between the directions of two poses, seen from the centre. */
function arcAngle(from: Pose, to: Pose): number {
  return from.position.clone().normalize().angleTo(to.position.clone().normalize())
}

/**
 * The camera `k` of the way (0..1) through a flight. It swings round the centre rather than
 * cutting across, lifting higher the further it goes, so it never passes through the planet.
 */
export function flightAt(from: Pose, to: Pose, k: number): { position: Vector3; quaternion: Quaternion } {
  const t = MathUtils.clamp(k, 0, 1)
  if (t === 0) return { position: from.position.clone(), quaternion: from.quaternion.clone() }
  if (t === 1) return { position: to.position.clone(), quaternion: to.quaternion.clone() }

  const e = easeInOutCubic(t)
  const d0 = from.position.clone().normalize()
  const d1 = to.position.clone().normalize()
  const r0 = from.position.length()
  const r1 = to.position.length()
  // setFromUnitVectors copes with equal (identity) and opposite (half turn) directions.
  const turn = new Quaternion().slerp(new Quaternion().setFromUnitVectors(d0, d1), e)
  const lift = Math.max(0, 1.7 + 0.55 * d0.angleTo(d1) - (r0 + r1) / 2)
  const radius = MathUtils.lerp(r0, r1, e) + Math.sin(Math.PI * e) * lift

  return {
    position: d0.applyQuaternion(turn).multiplyScalar(radius),
    quaternion: new Quaternion().slerpQuaternions(from.quaternion, to.quaternion, e),
  }
}

/** How long a flight takes: longer for longer arcs, capped. Zero under reduced motion. */
export function flightSeconds(from: Pose, to: Pose, reducedMotion: boolean): number {
  if (reducedMotion) return 0
  return Math.min(2.4, 1.1 + 0.5 * arcAngle(from, to))
}
