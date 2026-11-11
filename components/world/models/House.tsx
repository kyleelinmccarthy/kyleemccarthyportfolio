'use client'

import { landmark } from '@/content/sky'
import { Blob, Block, Door, Extruded, Lit, Peak, Ring, Roof, Spin, Sway, Tube, Water, Window, blend, ellipseOutline, heightWithin, type Vec3 } from './kit'
import type { ModelProps } from './registry'

/*
 * The pets' colours. They stand in until the owner says what her cat and dog
 * look like: each is two lines, the coat and its markings (chest, muzzle, paws,
 * ears), to change to match them.
 */
/** The cat's coat. */
const CAT_COAT = blend(landmark.slate, landmark.indigo, 0.15)
/** The cat's markings: its chest, muzzle and paws. */
const CAT_MARKINGS = landmark.stone
/** The dog's coat. */
const DOG_COAT = blend(landmark.wood, landmark.cream, 0.35)
/** The dog's markings: its ears and paws. */
const DOG_MARKINGS = blend(landmark.wood, landmark.indigo, 0.2)

/**
 * The cottage: a storey and a half under a steep gabled roof, standing back
 * and to the left so its garden and pond lie in front, to the right. Its
 * walls and roof are shares of the height under the chimney, so it keeps its
 * proportions at every height it is built for.
 */
const COTTAGE = { x: -0.2, z: -0.24, width: 0.72, depth: 0.5, plinth: 0.05, overhang: 0.07, wallShare: 0.47, chimneyAbove: 0.14 }
/** The door, the front windows and the dormer, across the front from the cottage's middle. */
const DOOR = { x: 0.13, width: 0.15, height: 0.3, wallShare: 0.62 }
/** The porch's posts stand this far out from the door's sides; the lamp hangs this far from the door's middle, beyond them. */
const PORCH_POST = 0.045
const LAMP_FROM_DOOR = 0.175
const WINDOW: [number, number] = [0.13, 0.16]
/** One shuttered window at the front, left of the door: two did not fit beside the porch without burying one in the other. */
const WINDOWS_FRONT = [-0.17]
/** A window box: its height, the kit sill's height above it, and the gap between them where the flowers grow. */
const BOX = { height: 0.035, sill: 0.035, gap: 0.035 }
/** Window and door frames: slimmer than the kit's, as a cottage's are. */
const FRAME = 0.02
/** The dormer in the front slope, over the left-hand window, its top a share of the way up the roof. */
const DORMER = { x: -0.18, width: 0.2, riseShare: 0.62 }
/** The pond: round, in a stone rim, in front of the cottage to the right. */
const POND = { at: [0.46, 0, 0.36] as Vec3, radius: 0.2, rim: 0.034 }
/** The cottage is turned a little toward its garden, so it is seen three-quarters on, a gable end showing. */
const TURN = 0.38

type Colours = Record<'walls' | 'roof' | 'trim' | 'door' | 'shutter' | 'stone' | 'wood' | 'leaf' | 'bloom' | 'koi' | 'koiPale' | 'nose' | 'eye' | 'rim' | 'rock' | 'pond', string>

/**
 * A cat sitting upright on the pond's rim, watching the fish: haunches, a
 * tall chest with a pale bib, forepaws, a broad head with a pale muzzle, a
 * nose and two small dark eyes, pointed ears, and a long tail along the stones
 * whose tip twitches. Built round its feet, facing +Z.
 */
function Cat({ at, turn, colour }: { at: Vec3; turn: number; colour: Colours }) {
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Blob radius={0.038} squash={[1.1, 0.75, 1.15]} at={[0, 0.028, -0.012]} color={CAT_COAT} />
      <Blob radius={0.034} squash={[0.82, 1.3, 0.9]} at={[0, 0.066, 0.008]} color={CAT_COAT} />
      <Blob radius={0.016} squash={[1, 1.5, 0.7]} at={[0, 0.06, 0.033]} color={CAT_MARKINGS} outline={false} />
      {[-1, 1].map((s) => (
        <Blob key={s} radius={0.009} squash={[1, 0.7, 1.3]} at={[s * 0.012, 0.007, 0.034]} color={CAT_MARKINGS} outline={false} />
      ))}
      <Blob radius={0.028} squash={[1.15, 0.95, 0.95]} at={[0, 0.12, 0.02]} color={CAT_COAT} />
      <Blob radius={0.012} squash={[1.35, 0.8, 0.8]} at={[0, 0.111, 0.043]} color={CAT_MARKINGS} outline={false} />
      <Blob radius={0.0045} at={[0, 0.117, 0.052]} color={colour.nose} outline={false} />
      {[-1, 1].map((s) => (
        <Blob key={s} radius={0.0045} squash={[1.2, 0.65, 0.5]} at={[s * 0.012, 0.126, 0.043]} color={colour.eye} outline={false} />
      ))}
      {[-1, 1].map((s) => (
        <Peak key={s} radius={0.012} height={0.028} sides={12} bevel={0.003} at={[s * 0.018, 0.134, 0.014]} rot={[0.12, 0, -s * 0.3]} color={CAT_COAT} />
      ))}
      <CatTail />
    </group>
  )
}

/** The cat's tail: an arc round its haunches, `reach` from their middle, from behind it round its side to lie in front of its paws. */
const TAIL = { centre: [0, 0.009, -0.012] as Vec3, reach: 0.052, from: Math.PI * 0.95, to: Math.PI * 0.1, segments: 7, base: 0.009, tip: 0.005, twitch: 2 }

/**
 * The cat's tail lying relaxed on the stones, curled round its haunches: a
 * chain of short tapering segments along an arc, each laid along it. The last
 * `TAIL.twitch` segments twitch gently about the joint before them, as a
 * resting cat's tail tip does.
 */
function CatTail() {
  const [cx, cy, cz] = TAIL.centre
  const points = Array.from({ length: TAIL.segments + 1 }, (_, i) => {
    const a = TAIL.from + ((TAIL.to - TAIL.from) * i) / TAIL.segments
    return [cx + TAIL.reach * Math.sin(a), cy, cz + TAIL.reach * Math.cos(a)] as Vec3
  })
  const radius = (i: number) => TAIL.base + ((TAIL.tip - TAIL.base) * i) / TAIL.segments
  /** The `i`th segment, from point `i` to point `i + 1`, as a tube laid along it (overlapping the next a little, so no seam opens), placed from `origin`. */
  const segment = (i: number, origin: Vec3) => {
    const [x0, , z0] = points[i]
    const [x1, , z1] = points[i + 1]
    const length = Math.hypot(x1 - x0, z1 - z0)
    // A tube stands along +Y: turned onto its side along +X, then round the upright to point along the arc.
    const turn = Math.atan2(-(z1 - z0), x1 - x0)
    return (
      <Tube
        key={i}
        top={radius(i + 1)}
        bottom={radius(i)}
        height={length + 0.004}
        sides={12}
        bevel={0.003}
        at={[x0 - origin[0], cy - origin[1], z0 - origin[2]]}
        rot={[0, turn, -Math.PI / 2]}
        color={CAT_COAT}
      />
    )
  }
  const still = TAIL.segments - TAIL.twitch
  const joint = points[still]
  return (
    <group>
      {Array.from({ length: still }, (_, i) => segment(i, [0, 0, 0]))}
      <Sway at={joint} axis="y" amount={0.22} speed={1.1}>
        {Array.from({ length: TAIL.twitch }, (_, k) => segment(still + k, joint))}
      </Sway>
    </group>
  )
}

/**
 * A dog lying on the grass with its head up: a long body and haunch, a deep
 * chest, forelegs stretched out with pale paws, a head with a long muzzle, a
 * nose and two small dark eyes, soft hanging ears, and a wagging tail. Built
 * round its middle, facing +Z.
 */
function Dog({ at, turn, colour }: { at: Vec3; turn: number; colour: Colours }) {
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Blob radius={0.05} squash={[0.8, 0.62, 1.5]} at={[0, 0.032, -0.012]} color={DOG_COAT} />
      <Blob radius={0.034} squash={[1.05, 0.85, 1.1]} at={[0, 0.032, -0.064]} color={DOG_COAT} />
      <Blob radius={0.032} squash={[1, 1.05, 0.9]} at={[0, 0.047, 0.042]} color={DOG_COAT} />
      {/* Forelegs stretched out in front, pale at the paws. */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Blob radius={0.013} squash={[0.95, 0.7, 2.6]} at={[s * 0.022, 0.011, 0.075]} color={DOG_COAT} />
          <Blob radius={0.011} squash={[1.1, 0.7, 1.2]} at={[s * 0.022, 0.009, 0.108]} color={DOG_MARKINGS} outline={false} />
        </group>
      ))}
      <Blob radius={0.03} squash={[0.95, 0.95, 1.05]} at={[0, 0.09, 0.066]} color={DOG_COAT} />
      <Blob radius={0.017} squash={[0.85, 0.72, 1.55]} at={[0, 0.079, 0.1]} color={DOG_COAT} />
      <Blob radius={0.0065} at={[0, 0.084, 0.125]} color={colour.nose} outline={false} />
      {[-1, 1].map((s) => (
        <Blob key={s} radius={0.0042} squash={[1.1, 0.8, 0.5]} at={[s * 0.013, 0.098, 0.092]} color={colour.eye} outline={false} />
      ))}
      {[-1, 1].map((s) => (
        <Blob key={s} radius={0.019} squash={[0.42, 1.3, 0.85]} at={[s * 0.031, 0.081, 0.062]} rot={[0, 0, s * 0.25]} color={DOG_MARKINGS} />
      ))}
      <Sway at={[0, 0.038, -0.092]} axis="y" amount={0.5} speed={4}>
        <Tube top={0.006} bottom={0.011} height={0.08} sides={12} bevel={0.004} rot={[-Math.PI / 2 - 0.35, 0, 0]} color={DOG_COAT} />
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
 * walls, a steep roof with cream gable ends and a dormer, a brick chimney
 * that is the tallest thing (`height`), a teal door under a porch, a lamp,
 * shuttered windows with flower boxes, and a window on every other face.
 * Walls, roof, door and dormer all follow the height.
 */
function Cottage({ colour, height }: { colour: Colours; height: number }) {
  const { width, depth, plinth, overhang } = COTTAGE
  const chimneyTop = height - 0.012
  const ridge = chimneyTop - COTTAGE.chimneyAbove
  const wall = (ridge - plinth) * COTTAGE.wallShare
  const eaves = plinth + wall
  const rise = ridge - eaves
  const front = depth / 2
  const door = Math.min(DOOR.height, wall * DOOR.wallShare)
  const windowY = plinth + wall * 0.52
  const dormerTop = eaves + rise * DORMER.riseShare
  const chimney: Vec3 = [width / 2 - 0.14, 0, -0.08]
  // The window's sill hangs this far below the middle of the window (the kit's sill: its height, less its overlap);
  // the window box hangs a gap below that, so the flowers stand in front of the wall between them.
  const sillBottom = -WINDOW[1] / 2 - FRAME - BOX.sill + 0.008
  const boxTop = sillBottom - BOX.gap
  return (
    <group>
      <Block size={[width + 0.06, plinth, depth + 0.06]} at={[0, plinth / 2, 0]} color={colour.stone} bevel={0.015} />
      <Block size={[width, wall + 0.02, depth]} at={[0, plinth + wall / 2 - 0.01, 0]} color={colour.walls} bevel={0.025} />
      <Roof size={[width, rise, depth]} at={[0, eaves, 0]} overhang={overhang} gable={colour.walls} color={colour.roof} />
      <Block size={[0.12, chimneyTop - eaves - rise * 0.4, 0.12]} at={[chimney[0], (chimneyTop + eaves + rise * 0.4) / 2 - 0.02, chimney[2]]} color={landmark.brick} bevel={0.015} />
      <Block size={[0.15, 0.03, 0.15]} at={[chimney[0], chimneyTop - 0.015, chimney[2]]} color={colour.trim} bevel={0.01} />

      {/* The dormer in the front slope: its own little gable roof (plain: no courses or ridge cap, too small to carry them; the cap jutted past its ends) and a window. */}
      <Block size={[DORMER.width, dormerTop - eaves, 0.3]} at={[DORMER.x, (dormerTop + eaves) / 2, front - 0.17]} color={colour.walls} bevel={0.02} />
      <Roof
        size={[0.32, 0.09, DORMER.width]}
        rot={[0, Math.PI / 2, 0]}
        at={[DORMER.x, dormerTop, front - 0.17]}
        overhang={0.025}
        fascia={0.02}
        courses={0}
        ridge={false}
        bevel={0.012}
        color={colour.roof}
      />
      <Window size={[0.08, 0.08]} at={[DORMER.x, dormerTop - 0.065, front - 0.02]} frame={colour.trim} sill={false} border={FRAME} />

      {/* The front: a teal door under a porch on two posts, a lamp, shuttered windows with flower boxes. */}
      <Door size={[DOOR.width, door]} at={[DOOR.x, plinth, front]} color={colour.door} frame={colour.trim} border={FRAME} />
      <Roof
        size={[DOOR.width + 0.13, 0.08, 0.18]}
        style="shed"
        overhang={0.02}
        fascia={0.03}
        bevel={0.012}
        courses={2}
        at={[DOOR.x, plinth + door + 0.06, front + 0.09]}
        color={colour.roof}
      />
      {[-1, 1].map((s) => (
        <Block key={s} size={[0.022, door + 0.06, 0.022]} at={[DOOR.x + s * (DOOR.width / 2 + PORCH_POST), plinth + (door + 0.06) / 2, front + 0.17]} color={colour.trim} bevel={0.006} />
      ))}
      {/* The lamp on the wall beyond the porch, clear of its post and its roof. */}
      <Block size={[0.03, 0.03, 0.04]} at={[DOOR.x + LAMP_FROM_DOOR, plinth + door * 0.75, front + 0.02]} color={colour.door} bevel={0.008} />
      <Lit size={[0.03, 0.045, 0.03]} at={[DOOR.x + LAMP_FROM_DOOR, plinth + door * 0.75 + 0.035, front + 0.03]} color={landmark.lit} />
      {WINDOWS_FRONT.map((wx) => (
        <group key={wx}>
          <Window size={WINDOW} at={[wx, windowY, front]} frame={colour.trim} border={FRAME} />
          {[-1, 1].map((s) => (
            <Block key={s} size={[0.045, WINDOW[1] + 0.04, 0.014]} at={[wx + s * (WINDOW[0] / 2 + 0.05), windowY, front + 0.01]} color={colour.shutter} bevel={0.005} />
          ))}
          {/* A window box hung under the sill (not inside it), flowers growing up in front of the wall between them. */}
          <Block size={[WINDOW[0] + 0.06, BOX.height, 0.045]} at={[wx, windowY + boxTop - BOX.height / 2, front + 0.03]} color={colour.wood} bevel={0.008} />
          {[-0.03, 0.03].map((fx, i) => (
            <Blob key={fx} radius={0.024} squash={[1.3, 0.75, 1]} at={[wx + fx, windowY + boxTop + 0.008, front + 0.03]} color={i === 1 ? colour.leaf : colour.bloom} outline={false} />
          ))}
        </group>
      ))}

      {/* The sides and the back: a window on every face, so it is a home from every side the camera circles to. */}
      <Window size={WINDOW} at={[-width / 2, windowY, 0]} rot={[0, -Math.PI / 2, 0]} frame={colour.trim} border={FRAME} />
      <Window size={WINDOW} at={[width / 2, windowY, 0]} rot={[0, Math.PI / 2, 0]} frame={colour.trim} border={FRAME} />
      <Window size={WINDOW} at={[0, windowY, -depth / 2]} rot={[0, Math.PI, 0]} frame={colour.trim} border={FRAME} />
    </group>
  )
}

/**
 * Home: the about-me place, so the warmest and most lived-in landmark. A
 * cottage with a steep roof and a dormer, a chimney, a porch over a teal
 * door, shuttered windows with flowers in their boxes, and lights on at
 * night. In front, a round pond with koi circling under lily pads, a cat on
 * its rim watching them, and a dog lying on the grass by the path, wagging
 * its tail.
 *
 * Three levels of detail. The main mass: the cottage and its roof. The
 * secondary forms: the plinth, the gable ends, the dormer, the chimney, the
 * porch on its posts, the door, windows on every side, shutters, window
 * boxes, a picket fence. The props: the cat, the dog, the koi, the lily pads
 * and the stones of the pond, flowers, a lamp by the door, stepping stones.
 *
 * The chimney stands at the place's height, from 1.0 to 1.6
 * (`House.heights`); the cottage's walls and roof are shares of it.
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
    koi: landmark.orange,
    koiPale: landmark.offWhite,
    nose: blend(landmark.pink, landmark.indigo, 0.35),
    eye: landmark.indigo,
    rim: blend(landmark.slate, landmark.stone, 0.3),
    rock: blend(landmark.slate, landmark.indigo, 0.12),
    // A garden pond's deep green, mixed into the look's water.
    pond: blend(blend(landmark.teal, landmark.green, 0.45), landmark.indigo, 0.42),
  }
  const height = heightWithin(place.height, House.heights)
  const water = 0.026

  return (
    <group>
      <group position={[COTTAGE.x, 0, COTTAGE.z]} rotation={[0, TURN, 0]}>
        <Cottage colour={colour} height={height} />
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

      {/* The pond: a stone rim, still water, lily pads clear of the koi's circle, two koi, and a few stones at its edge. */}
      <group position={POND.at}>
        {/* A low kerb of stone, sunk to half its depth. */}
        <Ring radius={POND.radius + POND.rim / 2 - 0.004} thickness={POND.rim} sides={6} around={28} at={[0, water - 0.012, 0]} color={colour.rim} />
        <Water shape={ellipseOutline(POND.radius + 0.01, POND.radius + 0.01, 24)} at={[0, water, 0]} tint={colour.pond} />
        {/* The koi circle 0.06 to 0.14 out from the middle: the pads float at the middle and out by the kerb. */}
        {[
          [0, 0, 0.5, 0.03],
          [0.12, 0.12, 2.2, 0.026],
          [-0.03, -0.17, 4.1, 0.024],
        ].map(([px, pz, r, size], i) => (
          <Extruded key={i} shape={ellipseOutline(size, size, 12, 0.5)} depth={0.005} at={[px, water + 0.004, pz]} rot={[-Math.PI / 2, 0, r]} color={blend(colour.leaf, landmark.teal, 0.2)} bevel={0.002} outline={false} />
        ))}
        <Blob radius={0.012} squash={[1, 0.7, 1]} at={[0.004, water + 0.012, -0.004]} color={colour.bloom} outline={false} />
        <Spin at={[0, water, 0]} speed={0.35}>
          <Koi at={[0.11, 0, 0]} turn={0} body={colour.koi} fin={colour.koi} />
          <Koi at={[-0.07, 0, 0.05]} turn={Math.PI + 0.6} body={colour.koiPale} fin={colour.koi} />
        </Spin>
        {/* Boulders bedded round the rim, so it reads as a pond dug in a garden rather than a basin set on it. */}
        {[
          [0.21, 0.08, 0.055, 0.045],
          [0.17, -0.15, 0.045, 0.035],
          [-0.04, 0.23, 0.05, 0.035],
          [-0.215, -0.06, 0.04, 0.03],
        ].map(([px, pz, r, h], i) => (
          <Tube key={i} bottom={r} top={r * 0.6} height={h} sides={5} bevel={0.012} at={[px, -0.004, pz]} rot={[0, i * 1.7, 0]} color={colour.rock} />
        ))}
      </group>
      {/* On the far rim, so it looks across the water toward whoever has come to visit. */}
      <Cat at={[POND.at[0] - 0.124, 0.036, POND.at[2] - 0.176]} turn={0.61} colour={colour} />
      {/* By the path, clear of the pond's stones, looking out the same way. */}
      <Dog at={[0.11, 0, 0.32]} turn={0.3} colour={colour} />
    </group>
  )
}

/** Its shadow covers the cottage and the garden. */
House.shadow = 0.95
/** The heights it follows: the chimney stands at the place's height, the cottage in proportion under it. */
House.heights = [1.0, 1.6] as const
