'use client'

import { Euler, Matrix4, Vector3 } from 'three'
import { landmark } from '@/content/sky'
import { Blob, Block, Door, Extruded, Lit, Ring, Roof, Spin, Sway, Tube, Tufted, Water, Window, blend, ellipseOutline, heightWithin, pointing, type Vec3 } from './kit'
import type { ModelProps } from './registry'

/*
 * The owner's five pets: two dogs and three cats. Every colour is a draw call
 * once batched, so they share where they can: the white is the trim's
 * off-white and the black the palette's indigo (the eyes' colour), across every
 * animal that wears them, and the merle's patches and the senior cat's eyes
 * borrow colours the cottage already uses.
 */
/** White fur: all of the large dog; the two black-and-white cats' white; the medium dog's chest, face and legs; the kitten's paws. */
const WHITE = landmark.offWhite
/** Black fur: the cats' mask, ears, spot, swirl and tails, the large dog's nose, and every pet's eyes but the senior cat's. */
const BLACK = landmark.indigo
/** The medium dog's red merle: a reddish brown… */
const MERLE = blend(landmark.brick, landmark.wood, 0.5)
/** …mottled deeper red (the chimney's brick)… */
const MERLE_DARK = landmark.brick
/** …and paler tan (the window box's wood). */
const MERLE_PALE = landmark.wood
/** The kitten's long brown-grey tabby coat… */
const TABBY = blend(landmark.wood, landmark.slate, 0.5)
/** …and its darker stripes. */
const TABBY_STRIPE = blend(TABBY, landmark.indigo, 0.45)
/** The senior cat's eye: green (the garden's leaf), so it shows on her black mask. */
const CAT_EYE = landmark.green
/** Where her right eye was: a soft closed-eye line, a pale grey against her mask (the pond's kerb). */
const RESTING_EYE = blend(landmark.slate, landmark.stone, 0.3)
/** The cats' and the medium dog's noses. */
const NOSE = blend(landmark.pink, landmark.indigo, 0.35)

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
/** The stepping stones from the door, each [x, z, turn], and how thick they are (the senior cat sits on the last). */
const STONES: Array<[number, number, number]> = [
  [-0.04, 0.27, 0.2],
  [0.0, 0.42, -0.25],
  [-0.03, 0.57, 0.35],
]
const STONE_HEIGHT = 0.022

type Colours = Record<'walls' | 'roof' | 'trim' | 'door' | 'shutter' | 'stone' | 'wood' | 'leaf' | 'bloom' | 'koi' | 'koiPale' | 'rim' | 'rock' | 'pond', string>

/* ───────────── the pets ───────────── */

/** A ball a marking is laid on: a `Blob`'s middle, radius and squash (unturned). */
type Ball = { at: Vec3; radius: number; squash: Vec3 }

/**
 * A marking laid on `ball`: a flattened `Blob` `size` [length, thickness,
 * width] whose middle stands on the ball's surface toward `toward` (from the
 * ball's middle), lying along it with its length toward `along`, sunk so that
 * it stands only `proud` out of it. The ball's surface cuts the marking's edge,
 * so it reads as a patch of colour in the coat, neither floating on it nor
 * buried in it (its thickness must be at least its length squared over the
 * ball's radius there, or its ends would lift).
 */
function laid(ball: Ball, toward: Vec3, along: Vec3, size: Vec3, proud = 0.0025) {
  const [a, b, c] = ball.squash.map((s) => s * ball.radius)
  const d = new Vector3(...toward)
  const onSurface = d.multiplyScalar(1 / Math.hypot(d.x / a, d.y / b, d.z / c))
  const normal = new Vector3(onSurface.x / (a * a), onSurface.y / (b * b), onSurface.z / (c * c)).normalize()
  const x = new Vector3(...along).projectOnPlane(normal).normalize()
  const z = new Vector3().crossVectors(x, normal)
  const turn = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x, normal, z))
  const at = onSurface.addScaledVector(normal, proud - size[1]).add(new Vector3(...ball.at))
  return { at: at.toArray() as Vec3, rot: [turn.x, turn.y, turn.z] as Vec3, radius: size[0], squash: [1, size[1] / size[0], size[2] / size[0]] as Vec3 }
}

/** A round limb or tail segment `r` thick from `from` to `to`, as a `Blob` stretched along it (its rounded ends overlapping the next). */
function limb(from: Vec3, to: Vec3, r: number) {
  const { rot, length } = pointing(from, to)
  return { at: from.map((v, i) => (v + to[i]) / 2) as Vec3, rot, radius: r, squash: [1, (length / 2 + r * 0.5) / r, 1] as Vec3 }
}

/** Eyes: two small dark ovals on a face, `x` either side of its middle, turned to follow the head round. */
function Eyes({ x, y, z, size, turn = 0.35 }: { x: number; y: number; z: number; size: Vec3; turn?: number }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <Block key={s} size={size} bevel={size[1] * 0.3} at={[s * x, y, z]} rot={[0, s * turn, 0]} color={BLACK} outline={false} />
      ))}
    </>
  )
}

/** A cat's pointed ear: a thin square turned on its corner, its lower half set into the head, so a triangle stands above it. */
function Ear({ at, side, size, color, splay = 0.22 }: { at: Vec3; side: number; size: number; color: string; splay?: number }) {
  return <Block size={[size, size, size * 0.34]} bevel={size * 0.14} at={at} rot={[-0.12, side * 0.25, Math.PI / 4 - side * splay]} color={color} />
}

/** The large dog's haunches, the ball its tail starts from. */
const LARGE_DOG_RUMP: Ball = { at: [0, 0.05, -0.035], radius: 0.06, squash: [1.05, 0.84, 1.05] }

/**
 * The large dog, a short-haired Great Pyrenees and mini Australian shepherd
 * cross, all white and much the biggest of the five, sitting up like a
 * guardian: broad haunches on the ground, a deep chest leaning forward to the
 * shoulders, straight forelegs on broad paws, a broad head with a medium
 * muzzle, a black nose and dark eyes, soft ears folded down at its sides, and
 * its plume of a tail lying on the grass, sweeping it as it wags. Built round
 * its feet, facing +Z.
 */
function LargeDog({ at, turn }: { at: Vec3; turn: number }) {
  return (
    <group name="pet:largeDog" position={at} rotation={[0, turn, 0]}>
      <Blob {...LARGE_DOG_RUMP} color={WHITE} />
      <Blob radius={0.05} squash={[0.95, 1.3, 0.92]} at={[0, 0.125, 0]} rot={[0.35, 0, 0]} color={WHITE} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Block size={[0.026, 0.11, 0.028]} bevel={0.012} at={[s * 0.024, 0.055, 0.03]} color={WHITE} />
          <Blob radius={0.017} squash={[1, 0.65, 1.4]} at={[s * 0.024, 0.011, 0.05]} color={WHITE} outline={false} />
        </group>
      ))}
      <Blob radius={0.043} squash={[1, 0.95, 1]} at={[0, 0.215, 0.04]} color={WHITE} />
      <Blob radius={0.024} squash={[0.85, 0.72, 1.25]} at={[0, 0.2, 0.082]} color={WHITE} />
      <Block size={[0.015, 0.011, 0.012]} bevel={0.004} at={[0, 0.207, 0.109]} color={BLACK} outline={false} />
      <Eyes x={0.017} y={0.226} z={0.077} size={[0.009, 0.007, 0.005]} />
      {[-1, 1].map((s) => (
        <Blob key={s} radius={0.025} squash={[0.38, 1, 0.8]} at={[s * 0.043, 0.212, 0.03]} rot={[0.1, 0, s * 0.35]} color={WHITE} />
      ))}
      {/* Its tail, from low on its haunches out to its left along the grass, wagging. */}
      <Sway at={[0.03, 0.016, -0.085]} axis="y" amount={0.35} speed={3}>
        <Blob radius={0.016} squash={[1, 0.9, 3.6]} at={[0.045, 0, -0.02]} rot={[0, 1.99, 0]} color={WHITE} />
      </Sway>
    </group>
  )
}

/** The medium dog's body and head, the balls its markings are laid on. */
const MEDIUM_DOG = {
  body: { at: [0, 0.085, -0.005], radius: 0.05, squash: [0.9, 0.8, 1.4] } as Ball,
  head: { at: [0, 0.138, 0.068], radius: 0.034, squash: [1.05, 0.95, 1] } as Ball,
}

/**
 * The medium dog, a mini Australian shepherd, French bulldog and heeler
 * cross, about half the large dog's bulk and sturdier and shorter in the leg,
 * standing: a red merle coat mottled deeper red and paler tan, white on its
 * chest, its legs, its muzzle and a blaze up its face, upright ears, a liver
 * nose and a short tail. Built round its feet, facing +Z.
 */
function MediumDog({ at, turn }: { at: Vec3; turn: number }) {
  const { body, head } = MEDIUM_DOG
  const by = body.at[1]
  const hy = head.at[1]
  return (
    <group name="pet:mediumDog" position={at} rotation={[0, turn, 0]}>
      <Blob {...body} color={MERLE} />
      {[0.035, -0.04].flatMap((z) =>
        [-1, 1].map((s) => <Block key={`${z}${s}`} size={[0.023, 0.065, 0.025]} bevel={0.01} at={[s * 0.023, 0.0325, z]} color={WHITE} />),
      )}
      <Blob {...laid(body, [0, -0.25, 1], [0, 1, 0], [0.028, 0.018, 0.024])} color={WHITE} outline={false} />
      {/* The merle: patches of deeper red on both sides, and of paler tan on the right, which the visitor sees. */}
      <Blob {...laid(body, [-1, 0.55, -0.3], [0, 0, 1], [0.026, 0.018, 0.02])} color={MERLE_DARK} outline={false} />
      <Blob {...laid(body, [1, 0.5, 0.25], [0, 0, 1], [0.022, 0.015, 0.018])} color={MERLE_DARK} outline={false} />
      <Blob {...laid(body, [-0.9, 0.15, 0.5], [0, 0, 1], [0.017, 0.011, 0.014])} color={MERLE_PALE} outline={false} />
      <Blob {...head} color={MERLE} />
      <Blob {...laid(head, [0, 0.55, 1], [0, 1, 0], [0.017, 0.01, 0.0065])} color={WHITE} outline={false} />
      <Blob radius={0.017} squash={[0.95, 0.78, 1.15]} at={[0, hy - 0.01, 0.1]} color={WHITE} />
      <Block size={[0.012, 0.009, 0.01]} bevel={0.0035} at={[0, hy - 0.005, 0.119]} color={NOSE} outline={false} />
      <Eyes x={0.015} y={hy + 0.008} z={0.097} size={[0.008, 0.006, 0.004]} />
      {[-1, 1].map((s) => (
        <Ear key={s} side={s} size={0.024} at={[s * 0.02, hy + 0.03, 0.06]} color={MERLE} />
      ))}
      <Blob radius={0.013} squash={[1, 1, 1.5]} at={[0, by + 0.025, -0.075]} rot={[-0.6, 0, 0]} color={MERLE} outline={false} />
    </group>
  )
}

/** The senior cat's body (her haunches and chest, as she sits, in one), the ball her spot is laid on, and her head, which her mask caps. */
const MASK_CAT = {
  body: { at: [0, 0.047, 0], radius: 0.034, squash: [1.05, 1.42, 1.08] } as Ball,
  head: { at: [0, 0.11, 0.016], radius: 0.029, squash: [1.08, 0.95, 0.95] } as Ball,
}

/**
 * The senior cat, thirteen years old, sitting calmly on a stepping stone: white,
 * with black ears and a black mask over the top of her head and her eyes, as
 * if she wore a Batman cowl, a large black spot on her side and a black tail
 * wrapped round her paws. Her right eye was taken out in surgery: where it
 * was, a soft closed line, as if she were resting it; her left is open and
 * green. Built round her feet, facing +Z (her right is the viewer's left).
 */
function MaskCat({ at, turn }: { at: Vec3; turn: number }) {
  const { body, head } = MASK_CAT
  const [hx, hy, hz] = head.at
  return (
    <group name="pet:maskCat" position={at} rotation={[0, turn, 0]}>
      <Blob {...body} color={WHITE} />
      <Blob {...laid(body, [-1, 0.25, 0.3], [0, 1, 0], [0.028, 0.024, 0.024])} color={BLACK} outline={false} />
      {[-1, 1].map((s) => (
        <Blob key={s} radius={0.009} squash={[1, 0.7, 1.4]} at={[s * 0.012, 0.0063, 0.03]} color={WHITE} outline={false} />
      ))}
      <Blob {...head} color={WHITE} />
      {/* The mask: a black cap over the top of her head, down over her eyes; her muzzle and chin white below it. */}
      <Blob radius={0.0325} squash={[1, 0.646, 0.898]} at={[hx, hy + 0.0085, hz + 0.003]} color={BLACK} />
      {[-1, 1].map((s) => (
        <Ear key={s} side={s} size={0.021} at={[s * 0.018, hy + 0.028, hz - 0.003]} color={BLACK} />
      ))}
      <Block size={[0.009, 0.0065, 0.005]} bevel={0.002} at={[0.0125, hy + 0.009, hz + 0.029]} rot={[0, 0.35, 0]} color={CAT_EYE} outline={false} />
      <Blob radius={0.0088} squash={[1, 0.34, 0.4]} at={[-0.0128, hy + 0.0085, hz + 0.0291]} rot={[0, -0.35, 0.12]} color={RESTING_EYE} outline={false} />
      <Block size={[0.008, 0.006, 0.006]} bevel={0.002} at={[hx, hy - 0.0015, hz + 0.0275]} color={NOSE} outline={false} />
      {/* Her tail, from behind her round her right side to lie in front of her paws. */}
      <Blob {...limb([-0.01, 0.018, -0.025], [-0.042, 0.008, -0.008], 0.0075)} color={BLACK} />
      <Blob {...limb([-0.042, 0.008, -0.008], [-0.028, 0.008, 0.04], 0.0075)} color={BLACK} />
    </group>
  )
}

/**
 * The young cat's body (his haunches and back, as he sits) and head; the
 * swirl's middle on his body (up his back on his right side, which the
 * visitor sees), the way its "across" runs (toward his head: seen from his
 * right, the visitor's right), and its radius and the width of its band.
 */
const SWIRL_CAT = {
  body: { at: [0, 0.047, -0.006], radius: 0.034, squash: [1, 1.42, 1.1] } as Ball,
  head: { at: [0, 0.11, 0.012], radius: 0.028, squash: [1.1, 0.95, 0.98] } as Ball,
  swirl: { toward: new Vector3(-1, 0.3, -0.05), across: new Vector3(0, 0, 1), radius: 0.016, band: 0.0042 },
}

/**
 * The swirl on his back, a curl like a G: an arc from the top right round the
 * left to the right again, then a short bar in, as (across, up) pairs on a
 * circle of radius 1, as the visitor sees it.
 */
const G_SWIRL: Array<[number, number]> = [
  ...Array.from({ length: 6 }, (_, i) => {
    const a = ((50 + (i * 300) / 5) * Math.PI) / 180
    return [Math.cos(a), Math.sin(a)] as [number, number]
  }),
  [0.3, -0.1],
]

/**
 * The swirl laid on his back: one short black band from each point of
 * `G_SWIRL` to the next, each laid along his body's surface.
 */
function Swirl() {
  const { body, swirl } = SWIRL_CAT
  const [a, b, c] = body.squash.map((s) => s * body.radius)
  const n = swirl.toward.clone().normalize()
  const middle = n.clone().multiplyScalar(1 / Math.hypot(n.x / a, n.y / b, n.z / c))
  const across = swirl.across.clone().projectOnPlane(n).normalize()
  // Up his side toward his spine, square to the surface and to "across", so the curl reads unmirrored from outside.
  const up = new Vector3().crossVectors(n, across)
  const points = G_SWIRL.map(([u, v]) => middle.clone().addScaledVector(across, u * swirl.radius).addScaledVector(up, v * swirl.radius))
  return (
    <>
      {points.slice(1).map((to, i) => {
        const from = points[i]
        const mid = from.clone().add(to).multiplyScalar(0.5)
        const half = from.distanceTo(to) / 2 + swirl.band * 0.8
        return <Blob key={i} {...laid(body, mid.toArray() as Vec3, to.clone().sub(from).toArray() as Vec3, [half, 0.007, swirl.band], 0.002)} color={BLACK} outline={false} />
      })}
    </>
  )
}

/**
 * The young cat, a year and a half old, sitting at the pond's edge watching
 * the koi: white, with white ears, a black swirl like a G on his back and a
 * black tail with a white tip, lying curled round his right side, its tip
 * twitching. Built round his feet, facing +Z.
 */
function SwirlCat({ at, turn }: { at: Vec3; turn: number }) {
  const { body, head } = SWIRL_CAT
  const [, hy, hz] = head.at
  const tailJoint: Vec3 = [-0.04, 0.0075, -0.004]
  return (
    <group name="pet:swirlCat" position={at} rotation={[0, turn, 0]}>
      <Blob {...body} color={WHITE} />
      <Swirl />
      {[-1, 1].map((s) => (
        <Blob key={s} radius={0.009} squash={[1, 0.7, 1.4]} at={[s * 0.012, 0.0063, 0.026]} color={WHITE} outline={false} />
      ))}
      <Blob {...head} color={WHITE} />
      {[-1, 1].map((s) => (
        <Ear key={s} side={s} size={0.02} at={[s * 0.017, hy + 0.024, hz - 0.004]} color={WHITE} />
      ))}
      <Eyes x={0.0125} y={hy + 0.005} z={hz + 0.0245} size={[0.008, 0.006, 0.005]} />
      <Block size={[0.008, 0.006, 0.006]} bevel={0.002} at={[0, hy - 0.004, hz + 0.0272]} color={NOSE} outline={false} />
      <Blob {...limb([-0.008, 0.018, -0.03], tailJoint, 0.0075)} color={BLACK} />
      <Sway at={tailJoint} axis="y" amount={0.3} speed={2.2}>
        <Blob {...limb([0, 0, 0], [0.012, 0, 0.042], 0.0072)} color={BLACK} />
        <Blob radius={0.0082} squash={[1, 0.95, 1.3]} at={[0.0135, 0, 0.049]} color={WHITE} outline={false} />
      </Sway>
    </group>
  )
}

/** The kitten's head, the ball its stripes are laid on. */
const KITTEN_HEAD: Ball = { at: [0, 0.0625, 0.007], radius: 0.0175, squash: [1.12, 0.98, 0.98] }

/**
 * The kitten, six months old and the smallest of the five, sitting: a
 * fluffy long-haired brown-grey tabby, a hint of darker stripes on its
 * forehead and at the end of its tail, white front paws, and its fluffy tail
 * curled round its side. Built round its feet, facing +Z.
 */
function Kitten({ at, turn }: { at: Vec3; turn: number }) {
  const head = KITTEN_HEAD
  return (
    <group name="pet:kitten" position={at} rotation={[0, turn, 0]}>
      <Tufted radius={0.022} squash={[1, 1.15, 0.95]} tufts={8} depth={0.2} at={[0, 0.0253, 0]} color={TABBY} />
      {[-1, 1].map((s) => (
        <Blob key={s} radius={0.007} squash={[1, 0.75, 1.3]} at={[s * 0.0085, 0.0053, 0.02]} color={WHITE} outline={false} />
      ))}
      <Blob {...head} color={TABBY} />
      {[-0.4, 0, 0.4].map((x) => (
        <Blob key={x} {...laid(head, [x, 0.75, 0.6], [0, 1, 0], [0.0075, 0.0048, 0.0025], 0.0015)} color={TABBY_STRIPE} outline={false} />
      ))}
      {[-1, 1].map((s) => (
        <Ear key={s} side={s} size={0.014} at={[s * 0.011, 0.0765, 0.005]} color={TABBY} />
      ))}
      <Eyes x={0.0078} y={0.0652} z={0.0225} size={[0.0065, 0.005, 0.004]} />
      <Block size={[0.006, 0.0045, 0.005]} bevel={0.0015} at={[0, 0.0592, 0.024]} color={NOSE} outline={false} />
      {/* Its fluffy tail curled round its side, the end darker. */}
      <Blob {...limb([0.009, 0.011, -0.016], [0.029, 0.0085, 0.0], 0.0085)} color={TABBY} />
      <Blob {...limb([0.029, 0.0085, 0.0], [0.024, 0.0085, 0.024], 0.008)} color={TABBY_STRIPE} />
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
 * night. In front, a round pond with koi circling under lily pads, and the
 * owner's five pets about the garden: the senior cat on the last stepping
 * stone, the young cat at the pond's edge watching the koi, the kitten by the
 * fence, the red merle dog standing at the fence's end, and the large white
 * dog sitting past the pond, wagging its tail.
 *
 * Three levels of detail. The main mass: the cottage and its roof. The
 * secondary forms: the plinth, the gable ends, the dormer, the chimney, the
 * porch on its posts, the door, windows on every side, shutters, window
 * boxes, a picket fence. The props: the pets, the koi, the lily pads and the
 * stones of the pond, flowers, a lamp by the door, stepping stones.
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
      {STONES.map(([sx, sz, r], i) => (
        <Block key={i} size={[0.1, STONE_HEIGHT, 0.08]} at={[sx, STONE_HEIGHT / 2, sz]} rot={[0, r, 0]} color={colour.stone} bevel={0.01} />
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

      {/* The senior cat on the last stepping stone, greeting whoever comes up the path, turned a little to show her spotted side. */}
      <MaskCat at={[STONES[2][0], STONE_HEIGHT, STONES[2][1]]} turn={0.3} />
      {/* The young cat on the grass at the pond's west edge, turned toward the koi and the visitor, his right side and his swirl to the visitor. */}
      <SwirlCat at={[0.19, 0, 0.44]} turn={0.97} />
      {/* The kitten on the grass in front of the fence. */}
      <Kitten at={[-0.38, 0, 0.5]} turn={0.3} />
      {/* The medium dog standing at the fence's end; the large dog sitting past the pond, both clear of the cottage's front and its neighbours as the visitor sees them. */}
      <MediumDog at={[-0.6, 0, 0.62]} turn={0.8} />
      <LargeDog at={[0.86, 0, 0.45]} turn={-0.5} />
    </group>
  )
}

/** Its shadow covers the cottage and the garden. */
House.shadow = 0.95
/** The heights it follows: the chimney stands at the place's height, the cottage in proportion under it. */
House.heights = [1.0, 1.6] as const
