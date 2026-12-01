'use client'

import { landmark } from '@/content/sky'
import { Blob, Block, Door, Extruded, Lit, Roof, StreetLamp, Tube, Water, Window, blend, ellipseOutline, heightWithin, type Point2, type Vec3 } from './kit'
import type { ModelProps } from './registry'

/**
 * The bridge, running left to right (X) over a stream that runs front to back
 * (Z): `half` is half its length at the deck, `width` its depth across, `ends`
 * and `crown` the deck's height at its ends and its middle (a gentle hump).
 */
const DECK = { half: 0.95, width: 0.34, ends: 0.12, crown: 0.34, segments: 9 }
/** The arch the stream passes under: half its span and its rise, and the ring of dressed stones round it. */
const ARCH = { half: 0.28, rise: 0.22, ring: 0.055, steps: 10 }
/** The low walls along both sides of the deck, their coping, and the posts at their ends. */
const PARAPET = { reach: 0.9, height: 0.08, thickness: 0.04, coping: 0.025, copingThickness: 0.058, post: 0.085, postRise: 0.09 }
/** The two steps down from the deck at each end. */
const STEPS = { run: 0.09, width: 0.3 }
/** The stream: half its width and half its length, its surface, and the stones along its banks. */
const STREAM = { half: 0.3, length: 1.05, surface: 0.008, stones: [-0.9, -0.58, 0.58, 0.9] }
/** The lamps on the two front posts. */
const LAMP = { height: 0.22, lantern: 0.042 }
/** The CRM's side: a small office on the right bank, behind the bridge. */
const KIOSK = { x: 0.62, z: -0.52, width: 0.34, height: 0.3, depth: 0.26, roof: 0.12 }
/** The export side: crates stacked on the left bank, in front. */
const CRATES = { x: -0.62, z: 0.5, size: [0.13, 0.11, 0.11] as Vec3 }
/** The willow-ish tree on the left bank, behind: the landmark's tallest point, so its crown's top is the place's height. */
const TREE = { x: -0.55, z: -0.5, crown: 0.28, squash: 0.85 }

/** The deck's height at `x` along the bridge: a gentle hump from its ends to its crown. */
export function deckHeight(x: number): number {
  const t = Math.min(1, Math.abs(x) / DECK.half)
  return DECK.ends + (DECK.crown - DECK.ends) * (1 - t * t)
}

/** `count + 1` points along the deck's curve from `from` to `to`, lifted by `lift`. */
function deckLine(from: number, to: number, lift: number, count = DECK.segments): Point2[] {
  return Array.from({ length: count + 1 }, (_, k) => {
    const x = from + ((to - from) * k) / count
    return [x, deckHeight(x) + lift] as Point2
  })
}

/** Points round a half ellipse `half` wide and `rise` tall, from its left foot (k = 0) over to its right. */
function archLine(half: number, rise: number, steps = ARCH.steps): Point2[] {
  return Array.from({ length: steps + 1 }, (_, k) => {
    const a = Math.PI - (Math.PI * k) / steps
    return [half * Math.cos(a), rise * Math.sin(a)] as Point2
  })
}

/** The bridge seen from the side: its foot, the arch cut up into it, its end, the deck's hump and the other end. */
const BODY: Point2[] = [
  [-DECK.half, 0],
  ...archLine(ARCH.half, ARCH.rise),
  [DECK.half, 0],
  ...deckLine(DECK.half, -DECK.half, 0),
]
/** The ring of dressed stones round the arch, standing a little proud of the bridge's faces and a hair inside its curve. */
const RING: Point2[] = [
  ...archLine(ARCH.half + ARCH.ring, ARCH.rise + ARCH.ring),
  ...archLine(ARCH.half - 0.005, ARCH.rise - 0.005).reverse(),
]
/** A band following the deck from `low` to `high` above it, between the parapet's ends. */
function band(low: number, high: number): Point2[] {
  return [...deckLine(-PARAPET.reach, PARAPET.reach, low), ...deckLine(PARAPET.reach, -PARAPET.reach, high)]
}
const PARAPET_WALL = band(-0.01, PARAPET.height)
const COPING = band(PARAPET.height - 0.002, PARAPET.height + PARAPET.coping)

type Colours = Record<'stone' | 'dressed' | 'coping' | 'paper' | 'metal' | 'wood' | 'label' | 'walls' | 'door' | 'roof' | 'leaf' | 'bark' | 'rock' | 'water', string>

/**
 * SyncBridge. It is the department's hiring take-home: a small tool that
 * carries account exports from one system into another, and a ticket for the
 * candidate to work. So its landmark is a stone footbridge over a stream,
 * the exports stacked on one bank and the office they are bound for on the
 * other, with a ticket pinned to a lamp post at the near end.
 *
 * Three levels of detail. The main mass: the arched bridge and the tree. The
 * secondary forms: the ring of dressed stones and its keystone, the parapets
 * and their coping, the end posts, the steps, the stream in its stones, the
 * office's roof, door and window. The props: the two lamps, the ticket and
 * its pin, the crates with their labels, the lamp over the office door, the
 * shrubs.
 *
 * The tree on the far bank is its tallest point: its crown's top stands at
 * the place's height, from 1.0 to 1.4 (`Bridge.heights`), its trunk taking
 * what the crown leaves. Everything else keeps its size.
 */
export function Bridge({ place, district }: ModelProps) {
  const colour: Colours = {
    // A warm mid grey, deep enough that the pale dressed stones of the arch and the coping read against it.
    stone: blend(landmark.slate, landmark.sand, 0.45),
    dressed: blend(landmark.sand, landmark.stone, 0.3),
    coping: blend(landmark.offWhite, landmark.stone, 0.4),
    paper: landmark.offWhite,
    metal: blend(landmark.slate, landmark.indigo, 0.4),
    wood: landmark.wood,
    label: district.color,
    walls: blend(district.color, landmark.cream, 0.62),
    door: blend(district.color, landmark.indigo, 0.45),
    roof: blend(district.color, landmark.indigo, 0.25),
    leaf: landmark.green,
    bark: blend(landmark.wood, landmark.indigo, 0.4),
    rock: blend(landmark.stone, landmark.slate, 0.5),
    water: landmark.teal,
  }
  const height = heightWithin(place.height, Bridge.heights)
  const face = DECK.width / 2
  const wallZ = face - PARAPET.thickness / 2 + 0.005
  const postX = PARAPET.reach + PARAPET.post / 2 - 0.02
  const postFoot = deckHeight(postX) - 0.01
  const postHeight = PARAPET.height + PARAPET.coping + PARAPET.postRise
  const postTop = postFoot + postHeight

  return (
    <group>
      {/* The stream, passing under the arch, in its stones. */}
      <Water shape={ellipseOutline(STREAM.half, STREAM.length, 28)} at={[0, STREAM.surface, 0]} tint={colour.water} />
      {STREAM.stones.flatMap((z, k) => {
        const edge = STREAM.half * Math.sqrt(Math.max(0, 1 - (z / STREAM.length) ** 2)) + 0.02
        const r = 0.04 + (k % 3) * 0.008
        return [-1, 1].map((side) => (
          <Blob key={`${z}${side}`} radius={r} squash={[1.3, 0.6, 1]} at={[side * edge, r * 0.6 - 0.005, z + side * 0.03]} color={colour.rock} outline={false} />
        ))
      })}

      {/* The bridge: its body, the ring of dressed stones round the arch and its keystone. */}
      <Extruded shape={BODY} depth={DECK.width} at={[0, 0, 0]} color={colour.stone} bevel={0.014} />
      <Extruded shape={RING} depth={DECK.width + 0.02} at={[0, 0, 0]} color={colour.dressed} bevel={0.008} />
      <Block size={[0.07, 0.085, DECK.width + 0.03]} at={[0, ARCH.rise + ARCH.ring * 0.6, 0]} color={colour.dressed} bevel={0.01} />

      {/* The parapets along both sides, their coping, and a post at each end of each. */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <Extruded shape={PARAPET_WALL} depth={PARAPET.thickness} at={[0, 0, side * wallZ]} color={colour.stone} bevel={0.008} />
          <Extruded shape={COPING} depth={PARAPET.copingThickness} at={[0, 0, side * wallZ]} color={colour.coping} bevel={0.008} />
          {[-1, 1].map((end) => (
            <Block key={end} size={[PARAPET.post, postHeight, PARAPET.post]} at={[end * postX, postFoot + postHeight / 2, side * wallZ]} color={colour.coping} bevel={0.012} />
          ))}
        </group>
      ))}
      {/* The near two posts carry the lamps. */}
      {[-1, 1].map((end) => (
        <StreetLamp key={end} height={LAMP.height} lantern={LAMP.lantern} color={colour.metal} at={[end * postX, postTop, wallZ]} />
      ))}

      {/* Two steps down from the deck at each end. */}
      {[-1, 1].map((end) =>
        [1, 2].map((k) => {
          const rise = (DECK.ends * (3 - k)) / 3
          return (
            <Block key={`${end}${k}`} size={[STEPS.run, rise, STEPS.width]} at={[end * (DECK.half + STEPS.run * (k - 0.5) - 0.005), rise / 2, 0]} color={colour.stone} bevel={0.01} />
          )
        }),
      )}

      {/* The ticket, pinned to the near left post. */}
      {(() => {
        const at: Vec3 = [-postX, postFoot + postHeight * 0.55, wallZ + PARAPET.post / 2 + 0.003]
        return (
          <group position={at} rotation={[0, 0, 0.08]}>
            <Block size={[0.05, 0.064, 0.004]} at={[0, 0, 0]} color={colour.paper} bevel={0.0015} outline={false} />
            {[0.012, 0, -0.012].map((y, k) => (
              <Block key={y} size={[k === 0 ? 0.03 : 0.036, 0.004, 0.002]} at={[0, y - 0.006, 0.003]} color={colour.metal} bevel={0.0008} outline={false} />
            ))}
            <Blob radius={0.007} at={[0, 0.026, 0.005]} color={landmark.coral} outline={false} />
          </group>
        )
      })()}

      {/* The exports, crated on the left bank, labelled in the district's colour. */}
      {(
        [
          [-0.07, 0, 0, 0.05],
          [0.07, 0, 0.01, -0.06],
          [0, 1, 0, 0.12],
        ] as const
      ).map(([dx, level, dz, turn]) => {
        const [w, h, d] = CRATES.size
        const y = h / 2 + level * h
        return (
          <group key={`${dx}${level}`} position={[CRATES.x + dx, y, CRATES.z + dz]} rotation={[0, turn, 0]}>
            <Block size={CRATES.size} at={[0, 0, 0]} color={colour.wood} bevel={0.008} />
            <Block size={[w * 0.55, h * 0.3, 0.004]} at={[0, 0, d / 2 + 0.002]} color={colour.label} bevel={0.0015} outline={false} />
          </group>
        )
      })}

      <Kiosk colour={colour} />

      {/* The tree on the far left bank: a trunk, and a crown whose top is the place's height. */}
      {(() => {
        const crownY = height - TREE.crown * TREE.squash
        return (
          <group position={[TREE.x, 0, TREE.z]}>
            <Tube bottom={0.05} top={0.032} height={crownY} at={[0, 0, 0]} sides={9} color={colour.bark} />
            <Blob radius={TREE.crown} squash={[1, TREE.squash, 1]} at={[0, crownY, 0]} color={colour.leaf} />
            <Blob radius={TREE.crown * 0.68} squash={[1, 0.8, 1]} at={[0.2, crownY - 0.11, 0.04]} color={colour.leaf} />
          </group>
        )
      })()}

      {/* Shrubs on the banks, bedded a little. */}
      {[
        [-0.42, 0.78, 0.07],
        [0.45, 0.62, 0.08],
      ].map(([x, z, r]) => (
        <Blob key={x} radius={r} squash={[1, 0.85, 1]} at={[x, r * 0.85 - 0.008, z]} color={colour.leaf} />
      ))}
    </group>
  )
}

/** The office on the right bank: walls under a gabled roof, a door in the district's colour, a window, a lamp over the door. */
function Kiosk({ colour }: { colour: Colours }) {
  const { x, z, width, height, depth, roof } = KIOSK
  const front = z + depth / 2
  return (
    <group>
      <Block size={[width + 0.04, 0.03, depth + 0.04]} at={[x, 0.015, z]} color={colour.rock} bevel={0.008} />
      <Block size={[width, height, depth]} at={[x, 0.03 + height / 2, z]} color={colour.walls} bevel={0.016} />
      <Roof size={[width, roof, depth]} at={[x, 0.03 + height, z]} overhang={0.05} courses={0} gable={colour.walls} color={colour.roof} />
      <Door size={[0.1, 0.19]} at={[x - 0.07, 0.03, front]} color={colour.door} frame={colour.paper} step={colour.rock} border={0.016} />
      <Window size={[0.1, 0.09]} at={[x + 0.08, 0.03 + 0.16, front]} frame={colour.paper} border={0.014} />
      <Lit size={[0.04, 0.022, 0.026]} at={[x - 0.07, 0.03 + 0.24, front + 0.014]} color={landmark.lit} />
    </group>
  )
}

/** Its shadow covers the bridge and both banks. */
Bridge.shadow = 1.1
/** The heights it follows: the tree's trunk takes up the difference. */
Bridge.heights = [1.0, 1.4] as const
