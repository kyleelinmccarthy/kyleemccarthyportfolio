'use client'

import { landmark } from '@/content/sky'
import { Block, Door, Glass, Lit, Peak, Sway, Truss, Tube, Window, blend, heightWithin, peakTop, type Vec3 } from './kit'
import type { ModelProps } from './registry'

/** The pad of compacted ground the building, its scaffold and the crane stand on. */
const PAD = { x: -0.065, z: 0.02, width: 1.35, depth: 1.0, height: 0.03 }
/**
 * The unfinished building, back and to the left: its middle, its width and
 * depth, a storey's height and a floor slab's thickness. Three storeys are up;
 * the roof slab is poured over half of it.
 */
const BUILDING = { x: -0.3, z: 0.08, width: 0.7, depth: 0.52, storey: 0.34, slab: 0.04, storeys: 3, column: 0.05 }
/** The scaffold along its front: how far out its two rows of standards stand, its bays, a tube's thickness. */
const SCAFFOLD = { inner: 0.04, outer: 0.12, bays: 3, tube: 0.014, rail: 0.1 }
/**
 * The tower crane, beside the building at the back right: its footing, a
 * lattice mast, the slewing unit on top and the peak above it; the jib reaching
 * out over the building, the counter-jib with its weights behind. The mast
 * takes what the place's height leaves under the slewing unit and the peak.
 */
const CRANE = { x: 0.36, z: -0.3, footing: 0.06, mast: 0.11, turntable: 0.05, peak: { radius: 0.07, height: 0.3 } }
const JIB = { width: 0.08, length: 0.72, bays: 9, from: 0.03 }
const COUNTER_JIB = { length: 0.28, bays: 3 }
/** How far along the jib the trolley stands, and the height the load hangs at, just clear of the rebar on the roof slab. */
const TROLLEY = { at: 0.5, hook: 1.42 }
/** The slew: a slow swing to and fro, about the mast. */
const SLEW = { amount: 0.45, speed: 0.12 }
/** The load rocks a little on its slings as it hangs. */
const ROCK = { amount: 0.06, speed: 0.7 }

type Colours = Record<'crane' | 'concrete' | 'ground' | 'walls' | 'metal' | 'wood' | 'accent' | 'white' | 'rebar' | 'door', string>

/** A bar from `from` to `to` in the XY plane, `z` out: a pendant line, a scaffold brace. */
function Brace({ from, to, z, thickness, color, outline = false }: { from: [number, number]; to: [number, number]; z: number; thickness: number; color: string; outline?: boolean }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1])
  const turn = Math.atan2(to[1] - from[1], to[0] - from[0])
  return (
    <Block
      size={[length, thickness, thickness]}
      at={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, z]}
      rot={[0, 0, turn]}
      color={color}
      bevel={thickness * 0.3}
      outline={outline}
    />
  )
}

/** A storey of the building's frame: its columns, standing on the slab at `y`. */
function Frame({ y, colour }: { y: number; colour: Colours }) {
  const { width, depth, storey, slab, column } = BUILDING
  const xs = [-width / 2 + column / 2 + 0.01, 0, width / 2 - column / 2 - 0.01]
  const zs = [-depth / 2 + column / 2 + 0.01, depth / 2 - column / 2 - 0.01]
  return (
    <>
      {xs.flatMap((x) => zs.map((z) => <Block key={`${x}${z}`} size={[column, storey - slab + 0.01, column]} at={[x, y + (storey - slab) / 2, z]} color={colour.concrete} bevel={0.01} />))}
    </>
  )
}

/** A traffic cone: an orange cone with a white band on a square foot. */
function Cone({ at, colour }: { at: Vec3; colour: Colours }) {
  return (
    <group position={at}>
      <Block size={[0.06, 0.012, 0.06]} at={[0, 0.006, 0]} color={colour.accent} bevel={0.004} />
      <Peak radius={0.026} height={0.085} at={[0, 0.01, 0]} sides={10} bevel={0.006} color={colour.accent} />
      <Tube top={0.014} bottom={0.017} height={0.014} at={[0, 0.04, 0]} sides={10} bevel={0.003} color={colour.white} outline={false} />
    </group>
  )
}

/**
 * Also on the go. It is the work still under way, three projects in
 * progress, so its landmark is a building site: an unfinished building in its
 * concrete frame with scaffolding up the front, and a tower crane slowly
 * swinging its jib over it with a load of steel hanging from the hook.
 *
 * Three levels of detail. The main mass: the building's frame and slabs, the
 * crane's mast and jib. The secondary forms: the glazed ground floor and the
 * glass going in on the first, formwork, the scaffold's standards, rails,
 * planks, toe boards and braces, the slewing unit, the cab, the peak and its
 * pendant lines, the counter-jib and its weights, the trolley and hook. The
 * props: rebar standing out of the roof slab, a pallet of bricks, a stack of
 * steel, cones and a barrier, the site cabin with its lamp.
 *
 * The crane is built from the ground up: its mast takes what the place's
 * height leaves under the slewing unit and the peak, so the peak's tip stands
 * at the place's height, from 1.9 to 2.5 (`Construction.heights`); the hook's
 * cable is as long as the mast leaves it, so the load always hangs just over
 * the building. The jib slews slowly to and fro and the load rocks a little
 * (still under reduced motion).
 */
export function Construction({ place, district }: ModelProps) {
  const colour: Colours = {
    crane: landmark.gold,
    concrete: blend(landmark.stone, landmark.slate, 0.3),
    ground: blend(landmark.sand, landmark.stone, 0.5),
    walls: blend(district.color, landmark.cream, 0.6),
    metal: blend(landmark.slate, landmark.indigo, 0.35),
    wood: landmark.wood,
    accent: landmark.orange,
    white: landmark.offWhite,
    rebar: landmark.brick,
    door: blend(district.color, landmark.indigo, 0.45),
  }

  const height = heightWithin(place.height, Construction.heights)
  const peakTip = peakTop(CRANE.peak.radius, CRANE.peak.height, undefined, 4)
  const mastTop = height - peakTip - CRANE.turntable
  const mast = mastTop - CRANE.footing
  const slewY = mastTop + CRANE.turntable
  // The jib's chords: a three-sided girder laid along the jib with its third chord on top, its lower two on the slewing unit.
  const jibReach = JIB.width / Math.sqrt(3)
  const jibAxis = slewY + jibReach / 2 + 0.007
  const jibTop = jibAxis + jibReach
  // It points at the building at rest, and swings either way from there.
  const toBuilding = Math.atan2(-(BUILDING.z - CRANE.z), BUILDING.x - CRANE.x)
  const trolleyY = slewY - 0.0125
  const hookY = TROLLEY.hook
  const cable = trolleyY - 0.0125 - hookY

  const { width, depth, storey, slab, storeys } = BUILDING
  const front = depth / 2
  const levels = Array.from({ length: storeys + 1 }, (_, k) => k * storey)
  const roofY = levels[storeys]

  return (
    <group>
      {/* The site: a pad of compacted ground under the building and the crane. */}
      <Block size={[PAD.width, PAD.height, PAD.depth]} at={[PAD.x, PAD.height / 2, PAD.z]} color={colour.ground} bevel={0.012} />

      {/* The building: slabs and columns, three storeys up; the roof slab poured over the left half. */}
      <group position={[BUILDING.x, 0, BUILDING.z]}>
        {levels.slice(0, storeys).map((y) => (
          <Block key={y} size={[width + 0.04, slab, depth + 0.04]} at={[0, y + slab / 2 + 0.03, 0]} color={colour.concrete} bevel={0.012} />
        ))}
        <Block size={[width / 2 + 0.06, slab, depth + 0.04]} at={[-width / 4 + 0.01, roofY + slab / 2 + 0.03, 0]} color={colour.concrete} bevel={0.012} />
        {levels.slice(0, storeys).map((y) => (
          <Frame key={y} y={y + slab + 0.03} colour={colour} />
        ))}
        {/* The ground floor is closed in: walls at the sides and back, glass and a door at the front. */}
        {[-1, 1].map((s) => (
          <Block key={s} size={[0.03, storey - slab, depth - 0.1]} at={[s * (width / 2 - 0.035), slab + 0.03 + (storey - slab) / 2, 0]} color={colour.walls} bevel={0.01} />
        ))}
        <Block size={[width - 0.1, storey - slab, 0.03]} at={[0, slab + 0.03 + (storey - slab) / 2, -front + 0.035]} color={colour.walls} bevel={0.01} />
        {[-1, 1].map((s) => (
          <Glass key={s} size={[width / 2 - 0.1, storey - slab - 0.06, 0.02]} at={[s * (width / 4), slab + 0.03 + (storey - slab) / 2, front - 0.03]} />
        ))}
        <Door size={[0.1, 0.2]} at={[0, slab + 0.03, front - 0.04]} color={colour.door} frame={colour.white} step={colour.concrete} border={0.02} />
        {/* The first floor: glass going in on the left, formwork on the right. */}
        <Glass size={[width / 2 - 0.1, storey - slab - 0.06, 0.02]} at={[-width / 4, storey + slab + 0.03 + (storey - slab) / 2, front - 0.03]} />
        <Block size={[width / 2 - 0.1, storey - slab - 0.04, 0.02]} at={[width / 4, storey + slab + 0.03 + (storey - slab) / 2, front - 0.03]} color={colour.wood} bevel={0.006} />
        {/* Rebar standing up out of the roof slab where the next columns will go, and boxes of formwork for them. */}
        {[-width / 2 + 0.035, 0].map((x) =>
          [-front + 0.035, front - 0.035].map((z) => (
            <group key={`${x}${z}`} position={[x, roofY + slab + 0.03, z]}>
              {[-0.012, 0.012].map((d) => (
                <Block key={d} size={[0.007, 0.1, 0.007]} at={[d, 0.05, d]} color={colour.rebar} bevel={0.002} outline={false} />
              ))}
            </group>
          )),
        )}
        <Block size={[0.07, 0.12, 0.07]} at={[-width / 2 + 0.17, roofY + slab + 0.09, 0.02]} color={colour.wood} bevel={0.008} />
        {/* A pallet of bricks on the open storey. */}
        <group position={[0.18, 2 * storey + slab + 0.03, -0.06]}>
          <Block size={[0.13, 0.02, 0.1]} at={[0, 0.01, 0]} color={colour.wood} bevel={0.005} />
          <Block size={[0.11, 0.07, 0.08]} at={[0, 0.055, 0]} color={colour.rebar} bevel={0.008} />
        </group>
      </group>

      <Scaffold colour={colour} />

      {/* The crane: a footing, the lattice mast, and the slewing top. */}
      <group position={[CRANE.x, 0, CRANE.z]}>
        <Block size={[0.24, CRANE.footing, 0.24]} at={[0, CRANE.footing / 2, 0]} color={colour.concrete} bevel={0.016} />
        <Truss height={mast + 0.004} width={CRANE.mast} bays={Math.round(mast / 0.16)} at={[0, CRANE.footing - 0.002, 0]} color={colour.crane} />
        {/* A floodlight on the mast, lighting the site at night. */}
        <Block size={[0.012, 0.012, 0.05]} at={[0, mastTop - 0.14, CRANE.mast / 2 + 0.02]} color={colour.metal} bevel={0.004} outline={false} />
        <Lit size={[0.05, 0.035, 0.025]} at={[0, mastTop - 0.14, CRANE.mast / 2 + 0.05]} rot={[0.4, 0, 0]} color={landmark.lit} />
        <Sway at={[0, mastTop, 0]} axis="y" amount={SLEW.amount} speed={SLEW.speed}>
          <group rotation={[0, toBuilding, 0]}>
            <Tube top={0.085} bottom={0.09} height={CRANE.turntable + 0.004} at={[0, -0.002, 0]} sides={8} bevel={0.01} color={colour.metal} />
            <Peak radius={CRANE.peak.radius} height={CRANE.peak.height} at={[0, CRANE.turntable, 0]} sides={4} bevel={0.012} color={colour.crane} />
            {/* The jib reaching out over the building, the counter-jib behind with its weights. */}
            <Truss height={JIB.length} width={JIB.width} sides={3} bays={JIB.bays} at={[JIB.from, jibAxis - mastTop, 0]} rot={[Math.PI / 2, 0, -Math.PI / 2]} color={colour.crane} />
            <Truss height={COUNTER_JIB.length} width={JIB.width} sides={3} bays={COUNTER_JIB.bays} at={[-JIB.from, jibAxis - mastTop, 0]} rot={[Math.PI / 2, 0, Math.PI / 2]} color={colour.crane} />
            <Block size={[0.09, 0.13, 0.11]} at={[-COUNTER_JIB.length + 0.02, CRANE.turntable - 0.05, 0]} color={colour.concrete} bevel={0.012} />
            {/* The pendant lines from the peak's tip to the jib and the counter-jib. */}
            <Brace from={[0, CRANE.turntable + peakTip - 0.02]} to={[JIB.from + JIB.length * 0.62, jibTop - mastTop]} z={0} thickness={0.008} color={colour.metal} />
            <Brace from={[0, CRANE.turntable + peakTip - 0.02]} to={[-COUNTER_JIB.length + 0.02, jibTop - mastTop]} z={0} thickness={0.008} color={colour.metal} />
            {/* The cab at the jib's root, its window looking out along the jib. */}
            <Block size={[0.1, 0.09, 0.08]} at={[0.05, CRANE.turntable + 0.043, 0.1]} color={colour.white} bevel={0.014} />
            <Glass size={[0.06, 0.05, 0.012]} at={[0.1, CRANE.turntable + 0.05, 0.1]} rot={[0, Math.PI / 2, 0]} outline={false} />
            {/* The trolley under the jib, the cable and the hook. */}
            <Block size={[0.07, 0.025, 0.07]} at={[TROLLEY.at, trolleyY - mastTop, 0]} color={colour.metal} bevel={0.008} />
            <Block size={[0.006, cable, 0.006]} at={[TROLLEY.at, hookY + cable / 2 - mastTop, 0]} color={colour.metal} bevel={0.002} outline={false} />
            <Block size={[0.04, 0.05, 0.03]} at={[TROLLEY.at, hookY - 0.02 - mastTop, 0]} color={colour.accent} bevel={0.008} />
            {/* The load: a bundle of steel beams on two slings, rocking a little. */}
            <Sway at={[TROLLEY.at, hookY - 0.045 - mastTop, 0]} axis="z" amount={ROCK.amount} speed={ROCK.speed}>
              <Brace from={[0, 0]} to={[-0.1, -0.08]} z={0} thickness={0.006} color={colour.metal} />
              <Brace from={[0, 0]} to={[0.1, -0.08]} z={0} thickness={0.006} color={colour.metal} />
              <Block size={[0.28, 0.045, 0.08]} at={[0, -0.1, 0]} color={colour.door} bevel={0.01} />
            </Sway>
          </group>
        </Sway>
      </group>

      <SiteCabin colour={colour} />

      {/* Props: cones and a barrier at the front, a stack of steel by the crane. */}
      <Cone at={[0.18, 0, 0.62]} colour={colour} />
      <Cone at={[0.4, 0, 0.6]} colour={colour} />
      <Cone at={[-0.82, 0, 0.55]} colour={colour} />
      <group position={[-0.3, 0, 0.64]}>
        {[-0.16, 0.16].map((x) => (
          <Block key={x} size={[0.025, 0.14, 0.025]} at={[x, 0.07, 0]} color={colour.white} bevel={0.006} />
        ))}
        <Block size={[0.38, 0.04, 0.018]} at={[0, 0.12, 0]} color={colour.accent} bevel={0.006} />
      </group>
      <group position={[0.35, PAD.height, 0.1]} rotation={[0, 0.4, 0]}>
        {[0, 1, 2].map((k) => (
          <Block key={k} size={[0.3, 0.03, 0.03]} at={[0, 0.015 + (k === 2 ? 0.03 : 0), (k === 2 ? 0 : k - 0.5) * 0.04]} color={colour.door} bevel={0.006} />
        ))}
      </group>
    </group>
  )
}

/**
 * The scaffold up the building's front: two rows of standards, a planked
 * lift at every slab with a guard rail and an orange toe board, ledgers, and
 * a brace across its face.
 */
function Scaffold({ colour }: { colour: Colours }) {
  const { x, z, width, depth, storey, slab, storeys } = BUILDING
  const { inner, outer, bays, tube, rail } = SCAFFOLD
  const span = width + 0.06
  const xs = Array.from({ length: bays + 1 }, (_, k) => -span / 2 + (k * span) / bays)
  const rows = [depth / 2 + inner, depth / 2 + outer]
  const lifts = Array.from({ length: storeys }, (_, k) => (k + 1) * storey + slab + 0.03)
  const top = lifts[lifts.length - 1] + rail + 0.04
  return (
    <group position={[x, 0, z]}>
      {xs.flatMap((sx) => rows.map((sz) => <Block key={`${sx}${sz}`} size={[tube, top - 0.03, tube]} at={[sx, 0.03 + (top - 0.03) / 2, sz]} color={colour.metal} bevel={0.004} />))}
      {lifts.map((y) => (
        <group key={y}>
          <Block size={[span + 0.03, 0.014, outer - inner + 0.03]} at={[0, y, (rows[0] + rows[1]) / 2]} color={colour.wood} bevel={0.005} />
          <Block size={[span + 0.03, 0.03, 0.008]} at={[0, y + 0.022, rows[1] + 0.012]} color={colour.accent} bevel={0.003} outline={false} />
          <Block size={[span + 0.02, tube, tube]} at={[0, y + rail, rows[1]]} color={colour.metal} bevel={0.004} />
        </group>
      ))}
      <Block size={[span + 0.02, tube, tube]} at={[0, 0.03 + 0.12, rows[1]]} color={colour.metal} bevel={0.004} />
      <Brace from={[xs[0], 0.06]} to={[xs[bays], lifts[lifts.length - 1] - 0.02]} z={rows[1] + 0.012} thickness={0.012} color={colour.metal} outline />
    </group>
  )
}

/** The site cabin, front right: a blue box with a window, a door and a lamp over it, on blocks. */
function SiteCabin({ colour }: { colour: Colours }) {
  const size: Vec3 = [0.34, 0.2, 0.2]
  const foot = 0.03
  return (
    <group position={[0.85, 0, 0.2]} rotation={[0, -0.5, 0]}>
      {[-1, 1].map((s) => (
        <Block key={s} size={[0.05, foot + 0.01, size[2] - 0.04]} at={[s * (size[0] / 2 - 0.05), foot / 2, 0]} color={colour.concrete} bevel={0.008} />
      ))}
      <Block size={size} at={[0, foot + size[1] / 2, 0]} color={colour.walls} bevel={0.014} />
      <Block size={[size[0] + 0.03, 0.025, size[2] + 0.03]} at={[0, foot + size[1] + 0.01, 0]} color={colour.white} bevel={0.008} />
      <Window size={[0.1, 0.07]} at={[-0.06, foot + 0.12, size[2] / 2]} frame={colour.white} border={0.016} />
      <Door size={[0.07, 0.15]} at={[0.1, foot - 0.03, size[2] / 2]} color={colour.door} frame={colour.white} step={colour.concrete} border={0.016} />
      <Lit size={[0.03, 0.025, 0.03]} at={[0.1, foot + 0.18, size[2] / 2 + 0.02]} color={landmark.lit} />
    </group>
  )
}

/** Its shadow covers the site. */
Construction.shadow = 1.0
/** The heights it follows: the crane's mast takes up the difference. */
Construction.heights = [1.9, 2.5] as const
