'use client'

import { landmark } from '@/content/sky'
import {
  Blob,
  Block,
  Extruded,
  Flag,
  Glass,
  Lit,
  Peak,
  Ring,
  Roof,
  Tube,
  Turned,
  Water,
  archOutline,
  blend,
  ellipseOutline,
  type Vec3,
} from './kit'
import type { ModelProps } from './registry'

/** The castle stands back and to the left, turned a little toward its village on the right. */
const CASTLE = { x: -0.28, z: -0.18, turn: 0.32 }
/** The keep: a tall square block on a stone footing, crenellated. */
const KEEP = { width: 0.58, footing: 0.07, height: 1.02, parapet: 0.06, merlon: 0.07 }
/** The corner towers, set out on the keep's corners, and the turret rising from its middle. */
const TOWER = { bottom: 0.1, top: 0.092, height: 1.24, roof: 0.38, overhang: 0.035, out: 0.03 }
const TURRET = { radius: 0.16, height: 0.48, roof: 0.5, overhang: 0.045 }
const GATE = { width: 0.2, height: 0.31 }

/** The Realm's village: three round huts and a well, in front and to the right of the castle. */
const HUTS: Array<{ at: Vec3; radius: number; wall: number; turn: number }> = [
  { at: [0.3, 0, 0.66], radius: 0.11, wall: 0.17, turn: -0.2 },
  { at: [0.84, 0, 0.36], radius: 0.12, wall: 0.19, turn: -1.0 },
  { at: [0.74, 0, -0.22], radius: 0.1, wall: 0.16, turn: -1.6 },
]
const WELL: Vec3 = [0.54, 0, 0.2]

/** A round hut with a thatched cone of a roof, a door and a window, turned so its door faces `turn`. */
function Hut({ at, radius, wall, turn, colour }: { at: Vec3; radius: number; wall: number; turn: number; colour: Record<string, string> }) {
  const roof = radius + 0.05
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Tube top={radius - 0.005} bottom={radius} height={wall} bevel={0.02} color={colour.plaster} />
      {/* The thatch, with a timber spike through its peak. */}
      <Peak radius={roof} height={roof * 1.4} at={[0, wall, 0]} sides={14} bevel={0.025} color={colour.thatch} />
      <Block size={[0.014, 0.05, 0.014]} at={[0, wall + roof * 1.4 - 0.005, 0]} color={colour.timber} bevel={0.004} />
      <Extruded shape={archOutline(0.075, 0.12, 5)} depth={0.02} at={[0, 0, radius - 0.004]} color={colour.door} />
      <Glass size={[0.04, 0.045, 0.012]} at={[radius * Math.sin(1.1), wall * 0.62, radius * Math.cos(1.1)]} rot={[0, 1.1, 0]} />
    </group>
  )
}

/**
 * Kingdoms & Crowns. It is a homeschool platform whose new feature, the
 * Realm, is a village-building game, so its landmark is a castle with that
 * village growing beside it: a keep with four round corner towers under
 * purple conical roofs, a turret flying the flag, an arched gate; and in
 * front of it the Realm, three thatched huts round a well, with a pennant
 * and lamps, the liveliest part of the place.
 *
 * Three levels of detail. The main mass: the footing, the keep, the towers,
 * the turret, the three huts. The secondary forms: crenellations, the string
 * course, the gate and its portcullis, slit windows, the towers' conical
 * roofs and their finials. The props: the flag and the village pennant, the
 * banner over the gate, the well with its roof, winch and bucket (water in
 * it), lamps on posts, a cart of timber for building, stepping stones from
 * the gate to the well.
 */
export function Castle({ place, district }: ModelProps) {
  const colour = {
    stone: blend(landmark.stone, landmark.cream, 0.35),
    footing: blend(landmark.stone, landmark.slate, 0.35),
    trim: blend(landmark.stone, landmark.slate, 0.18),
    roof: blend(landmark.purple, landmark.indigo, 0.18),
    gold: landmark.gold,
    door: blend(landmark.wood, landmark.indigo, 0.4),
    iron: blend(landmark.slate, landmark.indigo, 0.55),
    recess: blend(landmark.indigo, landmark.slate, 0.2),
    flag: district.color,
    banner: blend(district.color, landmark.coral, 0.35),
    plaster: blend(landmark.cream, district.color, 0.12),
    // Weathered straw: wood lifted toward sand, far from the gold of the finials.
    thatch: blend(blend(landmark.wood, landmark.sand, 0.35), landmark.slate, 0.12),
    timber: blend(landmark.wood, landmark.indigo, 0.25),
    wood: landmark.wood,
  }

  const { width, footing, height, parapet, merlon } = KEEP
  const half = width / 2
  const wallTop = footing + height
  const towerTop = footing + TOWER.height
  const turretTop = wallTop + TURRET.height
  // The flag flies from the turret's spire at the place's height.
  const poleTop = place.height - 0.01
  const spireTip = turretTop + TURRET.roof

  return (
    <group>
      <group position={[CASTLE.x, 0, CASTLE.z]} rotation={[0, CASTLE.turn, 0]}>
        {/* The footing and the keep, with a string course and a crenellated parapet. */}
        <Block size={[width + 0.14, footing, width + 0.14]} at={[0, footing / 2, 0]} color={colour.footing} bevel={0.02} />
        <Block size={[width, height, width]} at={[0, footing + height / 2, 0]} color={colour.stone} bevel={0.025} />
        <Block size={[width + 0.03, 0.035, width + 0.03]} at={[0, footing + height * 0.55, 0]} color={colour.trim} bevel={0.012} />
        <Block size={[width + 0.05, parapet, width + 0.05]} at={[0, wallTop + parapet / 2, 0]} color={colour.trim} bevel={0.015} />
        {/* Three merlons a side between the towers, standing on the parapet's outer edge. */}
        {[0, 1, 2, 3].flatMap((face) =>
          [-0.13, 0, 0.13].map((x) => (
            <group key={`${face}${x}`} rotation={[0, (face * Math.PI) / 2, 0]}>
              <Block size={[0.075, merlon, 0.045]} at={[x, wallTop + parapet + merlon / 2 - 0.004, half]} color={colour.trim} bevel={0.01} />
            </group>
          )),
        )}

        {/* The gate: an arched surround, its doors, a portcullis half raised and a banner above. */}
        <Extruded shape={archOutline(GATE.width + 0.06, GATE.height + 0.04, 8)} depth={0.03} at={[0, footing, half + 0.005]} color={colour.trim} />
        <Extruded shape={archOutline(GATE.width, GATE.height, 8)} depth={0.03} at={[0, footing, half + 0.002]} color={colour.door} />
        {[-0.06, 0, 0.06].map((x) => (
          <Block key={x} size={[0.012, GATE.height * 0.42, 0.012]} at={[x, footing + GATE.height * 0.76, half + 0.032]} color={colour.iron} bevel={0.004} outline={false} />
        ))}
        <Block size={[GATE.width * 0.8, 0.012, 0.012]} at={[0, footing + GATE.height * 0.62, half + 0.034]} color={colour.iron} bevel={0.004} outline={false} />
        <Block size={[0.04, 0.035, 0.08]} at={[0, footing + 0.017, half + 0.06]} color={colour.footing} bevel={0.01} />
        <Block size={[GATE.width + 0.16, 0.035, 0.12]} at={[0, 0.0175, half + 0.12]} color={colour.footing} bevel={0.012} />
        <Block size={[0.15, 0.015, 0.02]} at={[0, footing + height * 0.55 + 0.03, half + 0.02]} color={colour.iron} bevel={0.005} outline={false} />
        <Extruded
          shape={[[-0.06, 0], [0.06, 0], [0.06, -0.17], [0, -0.21], [-0.06, -0.17]]}
          depth={0.014}
          at={[0, footing + height * 0.55 + 0.03, half + 0.032]}
          color={colour.banner}
        />
        <Extruded
          shape={[[-0.035, -0.06], [0.035, -0.06], [0.04, -0.02], [0.018, -0.04], [0, -0.012], [-0.018, -0.04], [-0.04, -0.02]]}
          depth={0.008}
          at={[0, footing + height * 0.55 + 0.03, half + 0.042]}
          color={colour.gold}
        />

        {/* Slit windows on every face, lit at night. */}
        {[0, 1, 2, 3].flatMap((face) => {
          const a = (face * Math.PI) / 2
          const xs = face === 0 ? [-0.15, 0.15] : [-0.09, 0.09]
          return xs.map((x) => (
            <group key={`${face}${x}`} rotation={[0, a, 0]}>
              <Glass size={[0.05, 0.11, 0.02]} at={[x, footing + height * (face === 0 ? 0.75 : 0.42), half]} />
            </group>
          ))
        })}

        {/* Four slim round towers out on the corners, each with a moulded rim, a slit window, a conical roof and a gold spike. */}
        {[-1, 1].flatMap((sx) =>
          [-1, 1].map((sz) => {
            const at: Vec3 = [sx * (half + TOWER.out), 0, sz * (half + TOWER.out)]
            const out = Math.atan2(sx, sz)
            return (
              <group key={`${sx}${sz}`} position={at}>
                <Tube top={TOWER.top} bottom={TOWER.bottom} height={TOWER.height} at={[0, footing - 0.02, 0]} sides={13} bevel={0.018} color={colour.stone} />
                <Ring radius={TOWER.top + 0.008} thickness={0.03} sides={6} around={14} at={[0, towerTop - 0.035, 0]} color={colour.trim} outline={false} />
                <Peak radius={TOWER.top + TOWER.overhang} height={TOWER.roof} at={[0, towerTop - 0.02, 0]} sides={13} color={colour.roof} />
                {/* Rising out of the cone's rounded tip, which stands a little under its nominal height. */}
                <Block size={[0.012, 0.09, 0.012]} at={[0, towerTop + TOWER.roof - 0.055, 0]} color={colour.gold} bevel={0.004} outline={false} />
                <Glass size={[0.035, 0.08, 0.02]} at={[TOWER.top * Math.sin(out), footing + TOWER.height * 0.72, TOWER.top * Math.cos(out)]} rot={[0, out, 0]} />
              </group>
            )
          }),
        )}

        {/* The turret on the keep: a drum with a moulded rim, the tallest roof, and the flag on its spire. */}
        <Tube top={TURRET.radius} bottom={TURRET.radius} height={TURRET.height + 0.02} at={[0, wallTop - 0.02, 0]} bevel={0.02} color={colour.stone} />
        <Ring radius={TURRET.radius + 0.01} thickness={0.036} sides={6} around={18} at={[0, turretTop - 0.04, 0]} color={colour.trim} />
        <Peak radius={TURRET.radius + TURRET.overhang} height={TURRET.roof} at={[0, turretTop - 0.02, 0]} color={colour.roof} />
        <Glass size={[0.045, 0.1, 0.02]} at={[0, wallTop + TURRET.height * 0.55, TURRET.radius]} />
        <Tube top={0.007} bottom={0.009} height={poleTop - spireTip + 0.04} at={[0, spireTip - 0.04, 0]} bevel={0.003} color={colour.iron} />
        <Blob radius={0.016} at={[0, poleTop, 0]} color={colour.gold} />
        <Flag size={[0.22, 0.13]} at={[0.008, poleTop - 0.02, 0]} rot={[0, -CASTLE.turn - 0.5, 0]} color={colour.flag} />
      </group>

      {/* The Realm: three huts round a well. */}
      {HUTS.map((hut, i) => (
        <Hut key={i} {...hut} colour={colour} />
      ))}
      <group position={WELL}>
        <Turned profile={[[0, 0], [0.085, 0], [0.085, 0.08], [0.068, 0.08], [0.068, 0.06], [0, 0.06]]} sides={12} color={colour.footing} />
        <Water shape={ellipseOutline(0.068, 0.068, 16)} rings={2} at={[0, 0.062, 0]} />
        {[-1, 1].map((s) => (
          <Block key={s} size={[0.018, 0.17, 0.018]} at={[s * 0.075, 0.08 + 0.085, 0]} color={colour.timber} bevel={0.005} />
        ))}
        <Block size={[0.15, 0.012, 0.012]} at={[0, 0.215, 0]} color={colour.timber} bevel={0.004} outline={false} />
        <Peak radius={0.12} height={0.09} sides={4} bevel={0.012} at={[0, 0.245, 0]} color={colour.thatch} />
        <Turned profile={[[0, 0], [0.018, 0], [0.022, 0.03], [0, 0.03]]} at={[0.03, 0.15, 0]} color={colour.wood} />
      </group>

      {/* A pennant on a pole and lamps on posts by the huts, a cart of timber for building, stepping stones from the gate. */}
      <Tube top={0.007} bottom={0.009} height={0.5} at={[0.46, 0, 0.46]} bevel={0.003} color={colour.timber} />
      <Flag size={[0.13, 0.07]} segments={3} at={[0.467, 0.49, 0.46]} rot={[0, -0.6, 0]} color={colour.banner} amount={0.1} speed={2} />
      {[
        [0.6, 0.62],
        [0.98, 0.06],
      ].map(([x, z]) => (
        <group key={x} position={[x, 0, z]}>
          <Block size={[0.016, 0.22, 0.016]} at={[0, 0.11, 0]} color={colour.timber} bevel={0.005} />
          <Lit size={[0.035, 0.045, 0.035]} at={[0, 0.24, 0]} color={landmark.lit} />
          <Block size={[0.045, 0.012, 0.045]} at={[0, 0.268, 0]} color={colour.timber} bevel={0.004} />
        </group>
      ))}
      <group position={[0.0, 0, 0.8]} rotation={[0, 0.5, 0]}>
        <Block size={[0.2, 0.04, 0.11]} at={[0, 0.07, 0]} color={colour.wood} bevel={0.008} />
        {[-1, 1].map((s) => (
          <Ring key={s} radius={0.04} thickness={0.012} sides={6} around={14} at={[-0.03, 0.045, s * 0.065]} rot={[Math.PI / 2, 0, 0]} color={colour.timber} outline={false} />
        ))}
        {[0, 1, 2].map((k) => (
          <Block key={k} size={[0.22, 0.026, 0.026]} at={[0, 0.105 + (k % 2) * 0.024, (k - 1) * 0.03]} bevel={0.008} color={k === 1 ? colour.timber : colour.wood} outline={false} />
        ))}
      </group>
      {[
        [0.0, 0.29, 0.2],
        [0.14, 0.3, -0.3],
        [0.28, 0.28, 0.4],
        [0.41, 0.25, 0.1],
      ].map(([x, z, r], i) => (
        <Block key={i} size={[0.085, 0.025, 0.065]} at={[x, 0.0125, z]} rot={[0, r, 0]} color={colour.footing} bevel={0.01} />
      ))}
    </group>
  )
}

/** Its shadow reaches under the village as well as the castle. */
Castle.shadow = 1.1
