'use client'

import { landmark } from '@/content/sky'
import { Blob, Block, Door, Extruded, Lit, Peak, Ring, Roof, Spin, Sway, Tube, Water, Window, blend, ellipseOutline, type Vec3 } from './kit'
import type { ModelProps } from './registry'

/**
 * The cottage: a storey and a half under a steep gabled roof, standing back
 * and to the left so its garden and pond lie in front, to the right.
 */
const COTTAGE = { x: -0.2, z: -0.24, width: 0.72, depth: 0.5, plinth: 0.05, wall: 0.48, overhang: 0.07 }
/** The door, the front windows and the dormer, across the front from the cottage's middle. */
const DOOR = { x: 0.15, width: 0.15, height: 0.3 }
const WINDOW: [number, number] = [0.13, 0.16]
const WINDOWS_FRONT = [-0.2, 0.33]
/** The dormer in the front slope, over the left-hand window. */
const DORMER = { x: -0.18, width: 0.2, top: 0.84 }
/** The pond: round, in a stone rim, in front of the cottage to the right. */
const POND = { at: [0.46, 0, 0.36] as Vec3, radius: 0.2, rim: 0.034 }
/** The cottage is turned a little toward its garden, so it is seen three-quarters on, a gable end showing. */
const TURN = 0.38

type Colours = Record<
  'walls' | 'roof' | 'trim' | 'door' | 'shutter' | 'stone' | 'wood' | 'leaf' | 'bloom' | 'cat' | 'catPale' | 'dog' | 'dogDark' | 'koi' | 'koiPale' | 'nose' | 'rim' | 'rock' | 'pond',
  string
>

/**
 * A grey cat sitting upright on the pond's rim, watching the fish, its tail
 * curled on the stones and twitching. Built round its feet, facing +Z.
 */
function Cat({ at, turn, colour }: { at: Vec3; turn: number; colour: Colours }) {
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Blob radius={0.036} squash={[1.05, 0.8, 1.15]} at={[0, 0.028, -0.008]} color={colour.cat} />
      <Blob radius={0.033} squash={[0.85, 1.25, 0.95]} at={[0, 0.06, 0.01]} color={colour.cat} />
      <Blob radius={0.016} squash={[1, 1.2, 0.8]} at={[0, 0.06, 0.035]} color={colour.catPale} outline={false} />
      <Blob radius={0.027} squash={[1.08, 0.95, 1]} at={[0, 0.11, 0.022]} color={colour.cat} />
      {[-1, 1].map((s) => (
        <Peak key={s} radius={0.011} height={0.024} sides={12} bevel={0.003} at={[s * 0.014, 0.125, 0.016]} rot={[0.15, 0, -s * 0.32]} color={colour.cat} outline={false} />
      ))}
      <Blob radius={0.008} at={[0, 0.104, 0.047]} color={colour.nose} outline={false} />
      {/* The tail lies along the stones beside it and twitches at the tip. */}
      <Sway at={[0.02, 0.008, -0.03]} axis="y" amount={0.35} speed={1.3}>
        <Tube top={0.006} bottom={0.009} height={0.085} sides={12} bevel={0.004} rot={[Math.PI / 2 - 0.1, 0, -1.9]} color={colour.cat} />
      </Sway>
    </group>
  )
}

/** A golden dog lying on the grass with its head up, its tail wagging. Built round its middle, facing +Z. */
function Dog({ at, turn, colour }: { at: Vec3; turn: number; colour: Colours }) {
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Blob radius={0.05} squash={[0.85, 0.7, 1.45]} at={[0, 0.035, 0]} color={colour.dog} />
      {/* Its forelegs stretched out in front, its head up between them. */}
      {[-1, 1].map((s) => (
        <Blob key={s} radius={0.016} squash={[0.9, 0.7, 2.4]} at={[s * 0.026, 0.011, 0.07]} color={colour.dog} outline={false} />
      ))}
      <Blob radius={0.034} squash={[1, 0.95, 1.05]} at={[0, 0.082, 0.06]} color={colour.dog} />
      <Blob radius={0.018} squash={[0.95, 0.8, 1.2]} at={[0, 0.072, 0.093]} color={colour.dog} />
      <Blob radius={0.008} at={[0, 0.076, 0.112]} color={colour.nose} outline={false} />
      {[-1, 1].map((s) => (
        <Blob key={s} radius={0.02} squash={[0.45, 1.25, 0.9]} at={[s * 0.034, 0.075, 0.055]} rot={[0, 0, s * 0.2]} color={colour.dogDark} />
      ))}
      <Sway at={[0, 0.035, -0.07]} axis="y" amount={0.5} speed={4}>
        <Tube top={0.006} bottom={0.01} height={0.07} sides={12} bevel={0.004} rot={[-Math.PI / 2 - 0.5, 0, 0]} color={colour.dog} />
      </Sway>
    </group>
  )
}

/** A koi: a slim body and a tail fin, nose toward -Z, its back just breaking the surface. */
function Koi({ at, turn, body, fin }: { at: Vec3; turn: number; body: string; fin: string }) {
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Blob radius={0.026} squash={[0.42, 0.32, 1]} color={body} />
      <Extruded shape={[[0, 0], [0.016, 0.024], [-0.016, 0.024]]} depth={0.004} at={[0, 0.002, 0.02]} rot={[-Math.PI / 2, 0, 0]} color={fin} bevel={0.0015} outline={false} />
    </group>
  )
}

/**
 * The cottage, built round its own middle and facing +Z: plinth, cream
 * walls, a steep roof with a dormer, a brick chimney that is the tallest
 * thing (`height`, the place's), a teal door under a porch, a lamp, shuttered
 * windows with flower boxes, and a window on every other face.
 */
function Cottage({ colour, height }: { colour: Colours; height: number }) {
  const { width, depth, plinth, wall, overhang } = COTTAGE
  const eaves = plinth + wall
  const front = depth / 2
  const chimneyTop = height - 0.012
  // A steep roof, its ridge a little under the chimney's cap.
  const rise = Math.min(0.5, chimneyTop - 0.14 - eaves)
  const windowY = plinth + wall * 0.5
  const chimney: Vec3 = [width / 2 - 0.14, 0, -0.08]
  return (
    <group>
      <Block size={[width + 0.06, plinth, depth + 0.06]} at={[0, plinth / 2, 0]} color={colour.stone} bevel={0.015} />
      <Block size={[width, wall + 0.02, depth]} at={[0, plinth + wall / 2 - 0.01, 0]} color={colour.walls} bevel={0.025} />
      <Roof size={[width, rise, depth]} at={[0, eaves, 0]} overhang={overhang} color={colour.roof} />
      <Block size={[0.12, chimneyTop - eaves - rise * 0.4, 0.12]} at={[chimney[0], (chimneyTop + eaves + rise * 0.4) / 2 - 0.02, chimney[2]]} color={landmark.brick} bevel={0.015} />
      <Block size={[0.15, 0.03, 0.15]} at={[chimney[0], chimneyTop - 0.015, chimney[2]]} color={colour.trim} bevel={0.01} />

      {/* The dormer in the front slope, with its own little gable and window. */}
      <Block size={[DORMER.width, DORMER.top - eaves, 0.3]} at={[DORMER.x, (DORMER.top + eaves) / 2, front - 0.17]} color={colour.walls} bevel={0.02} />
      <Roof size={[0.32, 0.09, DORMER.width]} rot={[0, Math.PI / 2, 0]} at={[DORMER.x, DORMER.top, front - 0.17]} overhang={0.03} fascia={0.025} courses={2} bevel={0.015} color={colour.roof} />
      <Window size={[0.09, 0.09]} at={[DORMER.x, DORMER.top - 0.07, front - 0.02]} frame={colour.trim} sill={false} />

      {/* The front: a teal door under a porch on two posts, a lamp, shuttered windows with flower boxes. */}
      <Door size={[DOOR.width, DOOR.height]} at={[DOOR.x, plinth, front]} color={colour.door} frame={colour.trim} />
      <Roof
        size={[DOOR.width + 0.16, 0.08, 0.18]}
        style="shed"
        overhang={0.02}
        fascia={0.03}
        bevel={0.012}
        courses={2}
        at={[DOOR.x, plinth + DOOR.height + 0.06, front + 0.09]}
        color={colour.roof}
      />
      {[-1, 1].map((s) => (
        <Block key={s} size={[0.022, DOOR.height + 0.06, 0.022]} at={[DOOR.x + s * (DOOR.width / 2 + 0.06), plinth + (DOOR.height + 0.06) / 2, front + 0.17]} color={colour.trim} bevel={0.006} />
      ))}
      <Block size={[0.03, 0.03, 0.04]} at={[DOOR.x + 0.14, plinth + DOOR.height * 0.75, front + 0.02]} color={colour.door} bevel={0.008} />
      <Lit size={[0.03, 0.045, 0.03]} at={[DOOR.x + 0.14, plinth + DOOR.height * 0.75 + 0.035, front + 0.03]} color={landmark.lit} />
      {WINDOWS_FRONT.map((wx) => (
        <group key={wx}>
          <Window size={WINDOW} at={[wx, windowY, front]} frame={colour.trim} />
          {[-1, 1].map((s) => (
            <Block key={s} size={[0.05, WINDOW[1] + 0.05, 0.016]} at={[wx + s * (WINDOW[0] / 2 + 0.065), windowY, front + 0.01]} color={colour.shutter} bevel={0.006} />
          ))}
          <Block size={[WINDOW[0] + 0.07, 0.04, 0.05]} at={[wx, windowY - WINDOW[1] / 2 - 0.07, front + 0.035]} color={colour.wood} bevel={0.008} />
          {[-0.03, 0.03].map((fx, i) => (
            <Blob key={fx} radius={0.024} squash={[1.3, 0.75, 1]} at={[wx + fx, windowY - WINDOW[1] / 2 - 0.042, front + 0.035]} color={i === 1 ? colour.leaf : colour.bloom} outline={false} />
          ))}
        </group>
      ))}

      {/* The sides and the back: a window on every face, so it is a home from every side the camera circles to. */}
      <Window size={WINDOW} at={[-width / 2, windowY, 0]} rot={[0, -Math.PI / 2, 0]} frame={colour.trim} />
      <Window size={WINDOW} at={[width / 2, windowY, 0]} rot={[0, Math.PI / 2, 0]} frame={colour.trim} />
      <Window size={WINDOW} at={[0, windowY, -depth / 2]} rot={[0, Math.PI, 0]} frame={colour.trim} />
    </group>
  )
}

/**
 * Home: the about-me place, so the warmest and most lived-in landmark. A
 * cottage with a steep roof and a dormer, a chimney, a porch over a teal
 * door, shuttered windows with flowers in their boxes, and lights on at
 * night. In front, a round pond with koi circling under lily pads, a grey
 * cat on its rim watching them, and a dog lying on the grass by the path,
 * wagging its tail.
 *
 * Three levels of detail. The main mass: the cottage and its roof. The
 * secondary forms: the plinth, the dormer, the chimney, the porch on its
 * posts, the door, windows on every side, shutters, window boxes, a picket
 * fence. The props: the cat, the dog, the koi, the lily pads and the stones
 * of the pond, flowers, a lamp by the door, stepping stones.
 */
export function House({ place, district }: ModelProps) {
  const colour: Colours = {
    walls: landmark.cream,
    // Slate tiles with the district's teal in them.
    roof: blend(blend(district.color, landmark.slate, 0.5), landmark.indigo, 0.3),
    trim: landmark.offWhite,
    door: blend(district.color, landmark.indigo, 0.3),
    shutter: blend(blend(district.color, landmark.slate, 0.3), landmark.indigo, 0.12),
    stone: blend(landmark.stone, landmark.slate, 0.3),
    wood: landmark.wood,
    leaf: landmark.green,
    bloom: landmark.pink,
    cat: blend(landmark.slate, landmark.indigo, 0.15),
    catPale: landmark.stone,
    dog: blend(landmark.wood, landmark.cream, 0.35),
    dogDark: blend(landmark.wood, landmark.indigo, 0.2),
    koi: landmark.orange,
    koiPale: landmark.offWhite,
    nose: landmark.indigo,
    rim: blend(landmark.slate, landmark.stone, 0.3),
    rock: blend(landmark.slate, landmark.indigo, 0.12),
    // A garden pond's deep green, mixed into the look's water.
    pond: blend(blend(landmark.teal, landmark.green, 0.45), landmark.indigo, 0.42),
  }
  const water = 0.026

  return (
    <group>
      <group position={[COTTAGE.x, 0, COTTAGE.z]} rotation={[0, TURN, 0]}>
        <Cottage colour={colour} height={place.height} />
      </group>

      {/* A short picket fence to the left of the path, and stepping stones from the door. */}
      <group position={[-0.42, 0, 0.26]}>
        <Block size={[0.4, 0.018, 0.014]} at={[0, 0.06, 0]} color={colour.trim} bevel={0.005} />
        <Block size={[0.4, 0.018, 0.014]} at={[0, 0.12, 0]} color={colour.trim} bevel={0.005} />
        {[-0.18, -0.09, 0, 0.09, 0.18].map((px) => (
          <Block key={px} size={[0.026, 0.16, 0.012]} at={[px, 0.08, 0.012]} color={colour.trim} bevel={0.005} />
        ))}
      </group>
      {[
        [-0.04, 0.27, 0.2],
        [0.0, 0.42, -0.25],
        [-0.03, 0.57, 0.35],
      ].map(([sx, sz, r], i) => (
        <Block key={i} size={[0.1, 0.022, 0.08]} at={[sx, 0.011, sz]} rot={[0, r, 0]} color={colour.stone} bevel={0.01} />
      ))}

      {/* The pond: a stone rim, still water, lily pads, two koi circling, and a few stones at its edge. */}
      <group position={POND.at}>
        {/* A low kerb of stone, sunk to half its depth. */}
        <Ring radius={POND.radius + POND.rim / 2 - 0.004} thickness={POND.rim} sides={6} around={28} at={[0, water - 0.012, 0]} color={colour.rim} />
        <Water shape={ellipseOutline(POND.radius + 0.01, POND.radius + 0.01, 24)} at={[0, water, 0]} tint={colour.pond} />
        {[
          [-0.08, 0.06, 0.5, 0.034],
          [0.06, -0.09, 2.2, 0.028],
          [0.1, 0.07, 4.1, 0.024],
        ].map(([px, pz, r, size], i) => (
          <Extruded key={i} shape={ellipseOutline(size, size, 12, 0.5)} depth={0.005} at={[px, water + 0.004, pz]} rot={[-Math.PI / 2, 0, r]} color={blend(colour.leaf, landmark.teal, 0.2)} bevel={0.002} outline={false} />
        ))}
        <Blob radius={0.012} squash={[1, 0.7, 1]} at={[-0.08, water + 0.012, 0.06]} color={colour.bloom} outline={false} />
        <Spin at={[0, water, 0]} speed={0.35}>
          <Koi at={[0.11, 0, 0]} turn={0} body={colour.koi} fin={colour.koi} />
          <Koi at={[-0.07, 0, 0.05]} turn={Math.PI + 0.6} body={colour.koiPale} fin={colour.koi} />
        </Spin>
        {/* Boulders bedded round the rim, so it reads as a pond dug in a garden rather than a basin set on it. */}
        {[
          [0.21, 0.08, 0.055, 0.045],
          [0.17, -0.15, 0.045, 0.035],
          [-0.04, 0.23, 0.05, 0.035],
          [-0.22, 0.04, 0.04, 0.03],
        ].map(([px, pz, r, h], i) => (
          <Tube key={i} bottom={r} top={r * 0.6} height={h} sides={5} bevel={0.012} at={[px, -0.004, pz]} rot={[0, i * 1.7, 0]} color={colour.rock} />
        ))}
      </group>
      {/* On the far rim, so it looks across the water toward whoever has come to visit. */}
      <Cat at={[POND.at[0] - 0.124, 0.036, POND.at[2] - 0.176]} turn={0.61} colour={colour} />
      <Dog at={[0.16, 0, 0.3]} turn={0.25} colour={colour} />
    </group>
  )
}

/** Its shadow covers the cottage and the garden. */
House.shadow = 0.95
