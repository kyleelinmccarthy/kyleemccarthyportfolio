import { Vector3 } from 'three'
import { scatter } from '@/content/sky'
import type { District, DistrictId, Place } from '@/content/types'
import { D2R, angleDeg, dirOf, greatCircle, surfaceFrame } from './geo'
import { WORLD_SEED, mulberry32 } from './rng'
import { anywhere } from './starfield'
import { landValue } from './terrain'

/**
 * The seeds the drawn layers use, each its own stream and apart from the stars'
 * and clouds' (`WORLD_SEED`, +1 and +2). The component and the tests both read
 * these, so a test always checks the layout that is drawn.
 */
export const SCATTER_SEEDS = { trees: WORLD_SEED + 3, blocks: WORLD_SEED + 4 } as const

/** One tree or block: where it stands, how it is stretched, its colour, and how far its middle sits above the ground. */
export interface Scattered {
  dir: Vector3
  /** Stretch on the unit tree or block, as x, y, z. */
  scale: [number, number, number]
  color: string
  /** In planet radii: the ground's height at `dir` plus this puts the middle of the shape where it should be. */
  lift: number
}

/** How many trees there are. */
export const TREE_COUNT = 210
/** The most draws the tree layout may take before it settles for what it has. */
const TREE_ATTEMPTS = 12000
/** Trees grow only where the land value is well above the shore. */
const TREE_MIN_LAND = 0.33
/**
 * Trees keep this far (degrees) from a landmark, and from The Works' centre,
 * which is the city. A landmark's footprint (1.3 model units round, see
 * lib/world/kit.ts) reaches about 6.6 degrees from its place; a big canopy is
 * about another 1.3 across, so most of one clears it.
 */
export const TREE_CLEAR = { place: 7.5, city: 17 } as const

/**
 * Blocks keep this far (degrees) from a landmark: clear of its footprint. Any
 * further and the city grid in The Works thins out between its six landmarks.
 */
export const BLOCK_CLEAR = 7
/** The grid in The Works: this many steps either side of the centre, this many degrees apart. */
const GRID = { reach: 4, step: 3.3, fill: 0.78, minLand: 0.4 }
/** How many tries each other district gets at a low block. */
const OUTLYING_TRIES = 9
/** The most blocks the layout can hold: the whole grid and every outlying try. */
export const BLOCK_COUNT_MAX = (2 * GRID.reach + 1) ** 2 + 4 * OUTLYING_TRIES

/** True where nothing in `places` is within `deg` degrees of `dir`. */
function clearOfPlaces(dir: Vector3, places: Place[], deg: number): boolean {
  return places.every((p) => angleDeg(dir, dirOf(p.at)) > deg)
}

const district = (districts: District[], id: DistrictId): District => {
  const found = districts.find((d) => d.id === id)
  if (!found) throw new Error(`no district ${id}`)
  return found
}

/**
 * Round canopies on every island but the city, the same on every visit: random
 * directions kept if they are inland, clear of every landmark and further than
 * 17 degrees from The Works' centre. Each takes one of its district's two
 * leaf colours (pink blossom round The Studio and Home).
 */
export function scatterTrees(seed: number, districts: District[], places: Place[]): Scattered[] {
  const rand = mulberry32(seed)
  const city = dirOf(district(districts, 'works').center)
  const trees: Scattered[] = []
  for (let tries = 0; trees.length < TREE_COUNT && tries < TREE_ATTEMPTS; tries++) {
    const dir = anywhere(rand)
    const { v, district: whose } = landValue(dir, districts)
    if (v <= TREE_MIN_LAND || !clearOfPlaces(dir, places, TREE_CLEAR.place) || angleDeg(dir, city) <= TREE_CLEAR.city) continue
    const k = 0.75 + rand() * 0.65
    trees.push({ dir, lift: 0.014 * k, scale: [k, k * 1.15, k], color: scatter.leaf[whose][rand() > 0.45 ? 0 : 1] })
  }
  return trees
}

/**
 * Tidy blocks: a grid in The Works, a step of 3.3 degrees either way (a gap
 * left in about one cell in five, and none on water or near a landmark), each
 * between half and two and a bit times the height of the unit block; then a
 * few low ones in each other district.
 */
export function scatterBlocks(seed: number, districts: District[], places: Place[]): Scattered[] {
  const rand = mulberry32(seed)
  const blocks: Scattered[] = []
  const centre = district(districts, 'works').center

  for (let i = -GRID.reach; i <= GRID.reach; i++) {
    for (let j = -GRID.reach; j <= GRID.reach; j++) {
      const lat = centre.lat + i * GRID.step
      // A step of longitude shrinks towards the poles, so the grid stays square on the ground.
      const dir = dirOf({ lat, lon: centre.lon + (j * GRID.step) / Math.cos(lat * D2R) })
      if (rand() < GRID.fill && landValue(dir, districts).v > GRID.minLand && clearOfPlaces(dir, places, BLOCK_CLEAR)) {
        const h = 0.5 + rand() * 1.6
        blocks.push({ dir, lift: 0.012 * h, scale: [1, h, 1], color: scatter.blocks[Math.floor(rand() * scatter.blocks.length)] })
      }
    }
  }
  for (const id of ['frenzy', 'hours', 'studio', 'home'] as const) {
    const d = district(districts, id)
    for (let i = 0; i < OUTLYING_TRIES; i++) {
      const dir = dirOf({ lat: d.center.lat + (rand() - 0.5) * d.radius * 0.9, lon: d.center.lon + (rand() - 0.5) * d.radius * 0.9 })
      if (landValue(dir, districts).v > GRID.minLand && clearOfPlaces(dir, places, BLOCK_CLEAR)) {
        blocks.push({ dir, lift: 0.008, scale: [0.9, 0.66, 0.9], color: scatter.smallBlocks[rand() > 0.5 ? 0 : 1] })
      }
    }
  }
  return blocks
}

/** The six routes, each from the district it leaves to the one it reaches. */
export const ROUTE_ARCS: ReadonlyArray<readonly [DistrictId, DistrictId]> = [
  ['works', 'frenzy'],
  ['works', 'hours'],
  ['frenzy', 'studio'],
  ['studio', 'home'],
  ['home', 'hours'],
  ['frenzy', 'home'],
]

/** A route runs between these fractions of the great circle, so it begins and ends clear of the islands' middles. */
const ROUTE_SPAN = { from: 0.06, to: 0.94 }
/** Height above the centre at the ends of the whole circle, and how much more it rises over the middle. */
const ROUTE_HEIGHT = { base: 1.09, rise: 0.13 }

export interface Route {
  from: DistrictId
  to: DistrictId
  /** A point on the route, `t` of the way along it from 0 to 1, in world units from the planet's centre. */
  at(t: number): Vector3
}

/**
 * Six arcs between the islands, lifted off the ground: they lie on the great
 * circle between two districts' centres and swell to 1.22 from the centre
 * over the middle, never lower than 1.09.
 */
export function routes(districts: District[]): Route[] {
  return ROUTE_ARCS.map(([from, to]) => {
    const a = dirOf(district(districts, from).center)
    const b = dirOf(district(districts, to).center)
    return {
      from,
      to,
      at(t) {
        const u = ROUTE_SPAN.from + (ROUTE_SPAN.to - ROUTE_SPAN.from) * t
        return greatCircle(a, b, u).normalize().multiplyScalar(ROUTE_HEIGHT.base + ROUTE_HEIGHT.rise * Math.sin(Math.PI * u))
      },
    }
  })
}

/** How the paddleboarder circles Home: radians a second, and the circle's radius as a multiple of the district's. */
const PADDLE = { turn: 0.12, ring: 1.02 }
/** The board's height above the centre, its bob, and the bob's rate (radians a second). A little above the sea, which is at 1. */
const BOARD = { height: 1.0008, bob: 0.0012, rate: 2 }

/**
 * Where the paddleboarder is `t` seconds in: going round Home on a circle just
 * outside its coast, on the water, with the board pointing along the way and
 * `up` square to the water (so always upright). `position` includes the bob.
 */
export function paddlePath(home: District, t: number): { position: Vector3; forward: Vector3; up: Vector3 } {
  const { up: centre, south, east } = surfaceFrame(dirOf(home.center))
  const rho = home.radius * PADDLE.ring * D2R
  const theta = t * PADDLE.turn
  const up = centre
    .clone()
    .multiplyScalar(Math.cos(rho))
    .addScaledVector(east, Math.sin(rho) * Math.cos(theta))
    .addScaledVector(south, Math.sin(rho) * Math.sin(theta))
    .normalize()
  const forward = east.clone().multiplyScalar(-Math.sin(theta)).addScaledVector(south, Math.cos(theta))
  forward.addScaledVector(up, -forward.dot(up)).normalize()
  const position = up.clone().multiplyScalar(BOARD.height + Math.sin(t * BOARD.rate) * BOARD.bob)
  return { position, forward, up }
}
