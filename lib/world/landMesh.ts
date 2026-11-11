import { Color, Vector3 } from 'three'
import { terrain } from '@/content/sky'
import type { District, DistrictId } from '@/content/types'
import { noise3 } from './rng'
import { SHORE, heightAt, landValue } from './terrain'

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Just offshore the sea floor sits this far below sea level, so the coast never pokes through the water. */
const SHELF_DROP = 0.004
/** Further out it shelves down by this much more, reaching full depth this far below the shore value. */
const SHELF_DEPTH = 0.05
const SHELF_WIDTH = 0.14
/** Sand runs this far up the land value from the shore before the grass takes over. */
const SAND_TO_GRASS = { from: SHORE + 0.025, to: SHORE + 0.06 }
/** Each island's grass leans this far toward its district's colour. */
const DISTRICT_TINT = 0.1

/** Linear-space palette colours, parsed once. */
const grassA = new Color(terrain.grassA)
const grassB = new Color(terrain.grassB)
const sand = new Color(terrain.sand)

/** Each district's colour, parsed once per districts array so painting allocates nothing. */
const tintCache = new WeakMap<District[], Map<DistrictId, Color>>()
function tintsOf(districts: District[]): Map<DistrictId, Color> {
  let tints = tintCache.get(districts)
  if (!tints) {
    tints = new Map(districts.map((d) => [d.id, new Color(d.color)]))
    tintCache.set(districts, tints)
  }
  return tints
}

/**
 * The ground's distance from the centre along a unit direction. On land it is
 * 1 + `heightAt`, so a landmark placed with `heightAt` stands exactly on it.
 * Offshore the sea floor drops just below the water and shelves to 0.946.
 */
export function landRadius(dir: Vector3, districts: District[]): number {
  const { v } = landValue(dir, districts)
  if (v >= SHORE) return 1 + heightAt(dir, districts)
  return 1 - SHELF_DROP - SHELF_DEPTH * smoothstep(SHORE, SHORE - SHELF_WIDTH, v)
}

/**
 * The ground's colour along a unit direction, written into `out`: two greens
 * blended by noise and leaning toward the district's colour, giving way to
 * sand at the shore and under the sea.
 */
export function landColor(dir: Vector3, districts: District[], out: Color): Color {
  const { v, district } = landValue(dir, districts)
  out.copy(grassA).lerp(grassB, smoothstep(-0.3, 0.5, noise3(dir.x * 5, dir.y * 5, dir.z * 5)))
  const tint = tintsOf(districts).get(district)
  if (tint) out.lerp(tint, DISTRICT_TINT)
  return out.lerp(sand, 1 - smoothstep(SAND_TO_GRASS.from, SAND_TO_GRASS.to, v))
}

/**
 * The land mesh's vertex data for a list of unit directions (x, y, z per
 * vertex): each direction pushed out to the ground, and the ground's colour
 * there in linear RGB. Plain typed arrays in and out, so a worker can run it.
 */
export function buildLand(directions: Float32Array, districts: District[]): { positions: Float32Array; colors: Float32Array } {
  const positions = new Float32Array(directions.length)
  const colors = new Float32Array(directions.length)
  const dir = new Vector3()
  const color = new Color()
  for (let i = 0; i < directions.length; i += 3) {
    dir.set(directions[i], directions[i + 1], directions[i + 2])
    const r = landRadius(dir, districts)
    positions[i] = dir.x * r
    positions[i + 1] = dir.y * r
    positions[i + 2] = dir.z * r
    landColor(dir, districts, color)
    colors[i] = color.r
    colors[i + 1] = color.g
    colors[i + 2] = color.b
  }
  return { positions, colors }
}
