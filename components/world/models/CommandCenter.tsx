'use client'

import { landmark } from '@/content/sky'
import { Blob, Block, Drop, Extruded, Lit, Ring, Rod, Rounded, Tube, Turned, blend, heightWithin, roundedRectOutline, type Point2, type Vec3 } from './kit'
import type { ModelProps } from './registry'

/** The deck it all stands on, [width, height, depth]: a low platform of boards. */
const DECK = { size: [1.8, 0.07, 0.98] as Vec3, z: 0.06, boards: 6 }
/** The slice of wall the board hangs on: its width and thickness, where it stands (z), and the posts at its ends. */
const WALL = { width: 1.56, thick: 0.09, z: -0.24, post: 0.1, skirting: 0.1 }
/** The rail along the wall's top, and the shade of the light under it. */
const RAIL = { height: 0.06, depth: 0.2, over: 0.06, light: [1.1, 0.022, 0.03] as Vec3 }
/** The sign on top of the wall, the app's own mark: a dark rounded square with a green tick, on both faces. `sunk` of it stands behind the rail. */
const SIGN = { size: 0.36, corner: 0.07, depth: 0.09, border: 0.032, sunk: 0.05, tick: 0.24 }
/** The shelf under the board: its middle's height, its size, the share of its length its brackets stand at. */
const SHELF = { y: 0.46, size: [1.46, 0.04, 0.27] as Vec3, bracket: 0.4 }
/** The board on the wall: its width, the frame round it, and what is left between it and the shelf's things and the rail. */
const BOARD = { width: 1.4, frame: 0.045, thick: 0.03, above: 0.2, under: 0.05 }
/** The two sheets on the board: each one's middle across it, its width, and the share of the board's inside they are tall. */
const CALENDAR = { x: -0.265, width: 0.72, columns: 7, rows: 4, header: 0.17 }
const LIST = { x: 0.385, width: 0.44, rows: 5 }
const SHEET = { tall: 0.86, thick: 0.014 }
/** The days with something on them, `column,row`, and the paint of each: one colour for each person's things. */
const DAYS: Record<string, Paint> = { '1,0': 'blue', '4,0': 'pink', '6,0': 'gold', '2,1': 'green', '3,1': 'green', '0,2': 'pink', '5,2': 'blue', '3,2': 'accent', '1,3': 'gold', '4,3': 'green' }
/** The jobs on the list still to do; every other one is ticked. */
const TO_DO = 1

/** The piggy bank on the shelf: where it stands, its body, and the coin that drops into it. */
const PIG = { x: -0.44, body: [0.17, 0.155, 0.23] as Vec3, legs: 0.035, turn: 0.95 }
const COIN = { radius: 0.036, thick: 0.012, hover: 0.012, fall: 0.11 }
/** The plant on the shelf, and its pot. */
const PLANT = { x: 0.46 }
const POT: Point2[] = [[0, 0], [0.055, 0], [0.072, 0.1], [0.082, 0.104], [0.082, 0.128], [0, 0.128]]
const LEAVES: Array<{ at: Vec3; radius: number }> = [
  { at: [0, 0.205, 0], radius: 0.088 },
  { at: [-0.075, 0.17, 0.015], radius: 0.058 },
  { at: [0.078, 0.175, 0.01], radius: 0.06 },
  { at: [0.02, 0.165, 0.06], radius: 0.055 },
]
const FLOWERS: Vec3[] = [[-0.05, 0.25, 0.055], [0.06, 0.235, 0.075], [0.005, 0.19, 0.115]]
/** Letters standing in the rack on the shelf, between the pig and the plant. */
const RACK = { x: 0.03, size: [0.24, 0.075, 0.085] as Vec3 }
/** What hangs under the shelf: how high, and where the backpack and the keys are, across. (Their hooks are out of sight behind them, so none is drawn.) */
const HANGING = { y: 0.365, pack: -0.5, keys: 0.5 }
/** The shopping basket on the deck, and what is in it from the garden. */
const BASKET = { at: [0.12, 0, 0.12] as Vec3, foot: 0.12, top: 0.16, height: 0.13 }
const PICKED: Array<{ at: Vec3; radius: number; paint: Paint }> = [
  { at: [-0.07, 0.14, 0.03], radius: 0.055, paint: 'red' },
  { at: [0.05, 0.145, 0.06], radius: 0.05, paint: 'red' },
  { at: [0.07, 0.15, -0.04], radius: 0.06, paint: 'green' },
  { at: [-0.03, 0.155, -0.05], radius: 0.06, paint: 'accent' },
]

type Paint = 'blue' | 'pink' | 'gold' | 'green' | 'accent' | 'red'
type Colours = Record<Paint | 'wood' | 'woodDeep' | 'wall' | 'paper' | 'line' | 'dark' | 'pinkDeep', string>

/** A tick `size` wide, round its own middle, as an outline in XY. */
function tickOutline(size: number): Point2[] {
  const points: Point2[] = [[-0.5, 0.02], [-0.34, 0.18], [-0.13, -0.04], [0.33, 0.42], [0.5, 0.25], [-0.13, -0.37]]
  return points.map(([x, y]) => [x * size, y * size])
}

/** The month on the board: a header in the district's colour, two binding rings, a grid of days and the coloured ones with something on. */
function Calendar({ height, colour }: { height: number; colour: Colours }) {
  const { width, columns, rows } = CALENDAR
  const header = height * CALENDAR.header
  const edge = 0.03
  const cell: [number, number] = [(width - 2 * edge) / columns, (height - header - 2 * edge) / rows]
  const face = SHEET.thick / 2
  return (
    <>
      <Block size={[width, height, SHEET.thick]} bevel={0.005} color={colour.paper} />
      <Block size={[width, header, SHEET.thick]} bevel={0.005} at={[0, (height - header) / 2, 0.006]} color={colour.accent} outline={false} />
      {[-1, 1].map((s) => (
        <Ring key={s} radius={0.026} thickness={0.011} sides={6} around={14} at={[s * width * 0.28, height / 2, 0.008]} rot={[0, 0, Math.PI / 2]} color={colour.dark} outline={false} />
      ))}
      {Array.from({ length: rows * columns }, (_, k) => {
        const [i, j] = [k % columns, Math.floor(k / columns)]
        const day = DAYS[`${i},${j}`]
        return (
          <Block
            key={k}
            size={[cell[0] * 0.8, cell[1] * 0.78, 0.008]}
            bevel={0.003}
            at={[(i - (columns - 1) / 2) * cell[0], height / 2 - header - edge - (j + 0.5) * cell[1], face + 0.003]}
            color={day ? colour[day] : colour.line}
            outline={false}
          />
        )
      })}
    </>
  )
}

/** The day's jobs: a box and a line for each, ticked in green but for the one still to do. */
function JobList({ height, colour }: { height: number; colour: Colours }) {
  const { width, rows } = LIST
  const pitch = (height - 0.05) / rows
  const box = Math.min(0.085, pitch * 0.72)
  const face = SHEET.thick / 2
  const left = -width / 2 + 0.035 + box / 2
  const tick = tickOutline(box * 1.05)
  return (
    <>
      <Block size={[width, height, SHEET.thick]} bevel={0.005} color={colour.paper} />
      {Array.from({ length: rows }, (_, k) => {
        const y = height / 2 - 0.025 - (k + 0.5) * pitch
        const done = k !== rows - 1 - TO_DO
        const length = (width - box - 0.12) * (k % 2 ? 0.78 : 1)
        return (
          <group key={k} position={[0, y, face]}>
            <Block size={[box, box, 0.01]} bevel={0.003} at={[left, 0, 0.004]} color={colour.line} outline={false} />
            {done && <Extruded shape={tick} depth={0.012} bevel={0.003} at={[left + box * 0.06, box * 0.06, 0.014]} color={colour.green} outline={false} />}
            <Block size={[length, 0.022, 0.008]} bevel={0.003} at={[left + box / 2 + 0.035 + length / 2, 0, 0.003]} color={done ? colour.line : colour.accent} outline={false} />
          </group>
        )
      })}
    </>
  )
}

/** A small glazed pig standing on `at`, a coin dropping into the slot in its back. */
function Pig({ at, colour }: { at: Vec3; colour: Colours }) {
  const [w, h, l] = PIG.body
  const cy = PIG.legs + h / 2 - 0.012
  const back = cy + h / 2
  return (
    <group position={at} rotation={[0, PIG.turn, 0]}>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Tube key={`${sx}${sz}`} top={0.02} bottom={0.022} height={PIG.legs + 0.02} sides={8} bevel={0.005} at={[sx * w * 0.24, 0, sz * l * 0.25]} color={colour.pink} outline={false} />))}
      <Rounded size={PIG.body} round={1} at={[0, cy, 0]} color={colour.pink} />
      <Tube at={[0, cy - 0.01, l / 2 - 0.018]} rot={[Math.PI / 2, 0, 0]} top={0.031} bottom={0.033} height={0.034} sides={12} bevel={0.007} color={colour.pinkDeep} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Blob radius={0.009} at={[s * 0.043, cy + 0.028, l * 0.41]} color={colour.dark} outline={false} />
          <Blob radius={0.03} squash={[0.8, 1, 0.4]} at={[s * 0.046, cy + h * 0.47, l * 0.24]} rot={[0.4, s * 0.3, -s * 0.35]} color={colour.pinkDeep} />
        </group>
      ))}
      <Block size={[0.075, 0.012, 0.028]} bevel={0.004} at={[0, back, -0.01]} color={colour.dark} outline={false} />
      <Drop at={[0, back + COIN.hover + COIN.radius, -0.01]} fall={COIN.fall}>
        <Tube at={[0, 0, -COIN.thick / 2]} rot={[Math.PI / 2, 0, 0]} top={COIN.radius} bottom={COIN.radius} height={COIN.thick} sides={16} bevel={0.004} color={colour.gold} />
      </Drop>
    </group>
  )
}

/** A leafy plant in a clay pot, in flower. */
function Plant({ at, colour }: { at: Vec3; colour: Colours }) {
  return (
    <group position={at}>
      <Turned profile={POT} sides={16} color={colour.accent} />
      {LEAVES.map(({ at: p, radius }) => (
        <Blob key={p.join()} radius={radius} squash={[1, 0.85, 1]} at={p} color={colour.green} />
      ))}
      {FLOWERS.map((p) => (
        <Blob key={p.join()} radius={0.02} at={p} color={colour.pink} outline={false} />
      ))}
    </group>
  )
}

/** The app's mark: a dark rounded square with a green border and a green tick, the same on both faces. Centred on `at`. */
function Sign({ at, colour }: { at: Vec3; colour: Colours }) {
  const { size, corner, depth, border, tick } = SIGN
  const inner = size - 2 * border
  return (
    <group position={at}>
      <Extruded shape={roundedRectOutline(size, size, corner)} depth={depth} color={colour.green} bevel={0.012} />
      {[1, -1].map((s) => (
        <group key={s} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
          <Extruded shape={roundedRectOutline(inner, inner, corner * 0.7)} depth={0.012} at={[0, 0, depth / 2 + 0.002]} color={colour.dark} bevel={0.004} outline={false} />
          <Extruded shape={tickOutline(tick)} depth={0.03} at={[0, 0, depth / 2 + 0.014]} color={colour.green} bevel={0.007} />
        </group>
      ))}
    </group>
  )
}

/**
 * The Organizer, the app a family runs its house from: the budget, chores,
 * meals, shopping and the garden. Its landmark is a family command center, the
 * board by the kitchen door: a slice of wall on a wooden deck, with a big
 * board on it holding the month and the day's jobs, a shelf under it
 * with things standing on it and hanging from it, and the app's own mark, a green tick in a square, standing on top.
 *
 * Three levels of detail. The main mass: the wall between its posts, the
 * board, the deck. The secondary forms: the frame, the calendar and the job
 * list, the shelf on its brackets, the rail and the sign. The props, one for
 * each part of the app: a piggy bank with a coin dropping into it (the
 * budget), the ticked jobs (chores), a plant in flower (the garden), a basket
 * of what was picked (meals), and letters, a backpack and the keys. The back
 * has a noticeboard, so it reads from behind too.
 *
 * Built from the ground up: the deck, the shelf and all under it keep their
 * size, and the board takes what the place's height leaves between the shelf
 * and the rail, from 1.7 to 2.05 (`CommandCenter.heights`).
 */
export function CommandCenter({ place, district }: ModelProps) {
  const colour: Colours = {
    wood: landmark.wood,
    woodDeep: blend(landmark.wood, landmark.indigo, 0.35),
    wall: blend(landmark.teal, landmark.cream, 0.5),
    paper: landmark.offWhite,
    line: blend(landmark.offWhite, landmark.slate, 0.3),
    dark: blend(landmark.indigo, landmark.purple, 0.15),
    accent: district.color,
    green: landmark.green,
    blue: landmark.blue,
    pink: blend(landmark.pink, landmark.cream, 0.2),
    pinkDeep: blend(landmark.pink, landmark.coral, 0.45),
    gold: landmark.gold,
    red: landmark.red,
  }

  const height = heightWithin(place.height, CommandCenter.heights)
  const deck = DECK.size[1]
  const railTop = height - SIGN.size + SIGN.sunk
  const wallTop = railTop - RAIL.height
  const front = WALL.z + WALL.thick / 2
  const shelfTop = SHELF.y + SHELF.size[1] / 2
  const boardFoot = shelfTop + BOARD.above
  const boardTall = wallTop - BOARD.under - boardFoot
  const boardY = boardFoot + boardTall / 2
  const sheetTall = (boardTall - 2 * BOARD.frame) * SHEET.tall
  const sheetZ = front + BOARD.thick + SHEET.thick / 2
  const shelfZ = front + SHELF.size[2] / 2
  const across = WALL.width + 2 * WALL.post

  return (
    <group>
      {/* The deck, laid in boards. */}
      <Block size={DECK.size} bevel={0.02} at={[0, deck / 2, DECK.z]} color={colour.wood} />
      {Array.from({ length: DECK.boards - 1 }, (_, k) => (
        <Block key={k} size={[DECK.size[0] - 0.05, 0.006, 0.01]} bevel={0.002} at={[0, deck, DECK.z + ((k + 1) / DECK.boards - 0.5) * DECK.size[2]]} color={colour.woodDeep} outline={false} />
      ))}

      {/* The slice of wall between its posts, its skirting, and the rail along its top with a light under it. */}
      <Block size={[WALL.width + 0.02, wallTop - deck, WALL.thick]} bevel={0.01} at={[0, (wallTop + deck) / 2, WALL.z]} color={colour.wall} />
      <Block size={[WALL.width, WALL.skirting, WALL.thick + 0.04]} bevel={0.012} at={[0, deck + WALL.skirting / 2, WALL.z]} color={colour.paper} />
      {[-1, 1].map((s) => (
        <Block key={s} size={[WALL.post, wallTop - deck, WALL.thick + 0.06]} bevel={0.018} at={[(s * (WALL.width + WALL.post)) / 2, (wallTop + deck) / 2, WALL.z]} color={colour.wood} />
      ))}
      <Block size={[across + RAIL.over, RAIL.height, RAIL.depth]} bevel={0.018} at={[0, railTop - RAIL.height / 2, WALL.z]} color={colour.wood} />
      <group position={[0, wallTop - RAIL.light[1] / 2, front + 0.035]}>
        <Lit size={RAIL.light} color={landmark.lit} />
      </group>

      {/* The board: a wooden frame round it, the month on its left and the day's jobs on its right. */}
      <Block size={[BOARD.width, boardTall, BOARD.thick]} bevel={0.012} at={[0, boardY, front + BOARD.thick / 2]} color={colour.woodDeep} />
      <Block size={[BOARD.width - 2 * BOARD.frame, boardTall - 2 * BOARD.frame, BOARD.thick]} bevel={0.006} at={[0, boardY, front + BOARD.thick / 2 + 0.004]} color={colour.wood} outline={false} />
      <group position={[CALENDAR.x, boardY, sheetZ + 0.004]}>
        <Calendar height={sheetTall} colour={colour} />
      </group>
      <group position={[LIST.x, boardY, sheetZ + 0.004]}>
        <JobList height={sheetTall} colour={colour} />
      </group>

      {/* The shelf on its brackets, and what stands on it. */}
      <Block size={SHELF.size} bevel={0.012} at={[0, SHELF.y, shelfZ]} color={colour.wood} />
      {[-1, 1].map((s) => (
        <Rod key={s} from={[s * SHELF.size[0] * SHELF.bracket, SHELF.y - 0.15, front]} to={[s * SHELF.size[0] * SHELF.bracket, SHELF.y - 0.015, front + 0.17]} radius={0.014} sides={4} color={colour.woodDeep} />
      ))}
      <Pig at={[PIG.x, shelfTop, shelfZ]} colour={colour} />
      <Plant at={[PLANT.x, shelfTop, shelfZ]} colour={colour} />
      <group position={[RACK.x, shelfTop, shelfZ]}>
        <Block size={RACK.size} bevel={0.01} at={[0, RACK.size[1] / 2, 0]} color={colour.woodDeep} />
        <Block size={[0.19, 0.11, 0.012]} bevel={0.003} at={[-0.01, 0.09, -0.02]} rot={[-0.12, 0, 0.06]} color={colour.paper} />
        <Block size={[0.15, 0.1, 0.012]} bevel={0.003} at={[0.02, 0.085, 0.018]} rot={[-0.08, 0, -0.07]} color={colour.blue} />
      </group>

      {/* Hanging under the shelf: a backpack and the keys. */}
      <group position={[HANGING.pack, HANGING.y - 0.02, front + 0.07]}>
        <Ring radius={0.026} thickness={0.012} sides={6} around={12} rot={[Math.PI / 2, 0, 0]} color={colour.blue} outline={false} />
        <Rounded size={[0.2, 0.23, 0.11]} round={0.45} at={[0, -0.135, 0.005]} color={colour.blue} />
        <Rounded size={[0.14, 0.1, 0.05]} round={0.4} at={[0, -0.18, 0.06]} color={colour.gold} />
      </group>
      <group position={[HANGING.keys, HANGING.y - 0.03, front + 0.045]}>
        <Ring radius={0.026} thickness={0.008} sides={6} around={14} rot={[Math.PI / 2, 0, 0]} color={colour.gold} outline={false} />
        <Block size={[0.02, 0.085, 0.01]} bevel={0.003} at={[-0.012, -0.065, 0.004]} rot={[0, 0, -0.15]} color={colour.gold} />
        <Blob radius={0.028} squash={[1, 1, 0.5]} at={[0.022, -0.055, 0.01]} color={colour.red} />
      </group>

      {/* The shopping basket on the deck, with what was picked in the garden. */}
      <group position={[BASKET.at[0], deck, BASKET.at[2]]}>
        <Tube top={BASKET.top} bottom={BASKET.foot} height={BASKET.height} sides={16} bevel={0.012} color={colour.woodDeep} />
        <Ring radius={BASKET.top} thickness={0.028} sides={6} around={20} at={[0, BASKET.height, 0]} color={colour.wood} />
        {PICKED.map(({ at, radius, paint }) => (
          <Blob key={at.join()} radius={radius} at={at} color={colour[paint]} />
        ))}
      </group>

      {/* The mark on top. */}
      <Sign at={[0, height - SIGN.size / 2, WALL.z]} colour={colour} />

      {/* The back: a noticeboard with notes pinned to it. */}
      <group position={[0, 0, WALL.z - WALL.thick / 2]} rotation={[0, Math.PI, 0]}>
        <Block size={[1.16, 0.62, 0.03]} bevel={0.012} at={[0, boardY - 0.05, 0.015]} color={colour.woodDeep} />
        <Block size={[1.08, 0.54, 0.03]} bevel={0.006} at={[0, boardY - 0.05, 0.02]} color={colour.wood} outline={false} />
        {([[-0.36, 0.06, 0.24, 0.28, 'paper', 0.05], [-0.03, -0.05, 0.26, 0.22, 'gold', -0.06], [0.33, 0.04, 0.26, 0.3, 'paper', -0.03]] as const).map(([x, y, w, h, paint, turn]) => (
          <group key={x} position={[x, boardY - 0.05 + y, 0.04]} rotation={[0, 0, turn]}>
            <Block size={[w, h, 0.01]} bevel={0.003} color={colour[paint]} />
            <Blob radius={0.016} at={[0, h * 0.4, 0.012]} color={colour.red} outline={false} />
          </group>
        ))}
      </group>
    </group>
  )
}

/** Its shadow covers the deck. */
CommandCenter.shadow = 1.05
/** The heights it follows: the board takes what the shelf and the sign leave. */
CommandCenter.heights = [1.7, 2.05] as const
