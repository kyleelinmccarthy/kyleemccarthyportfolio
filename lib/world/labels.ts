import { Vector3 } from 'three'
import type { District, Place } from '@/content/types'
import { MODEL_SCALE } from './camera'
import { D2R, dirOf } from './geo'
import { groundOf } from './terrain'

/** Closer than this, every place gets its own label; further out, the districts do. */
export const PLACE_TIER_DISTANCE = 3.25
/** A place's label sits this many model units above the top of its landmark. */
const ANCHOR_CLEARANCE = 0.3
/** A district's label floats over its centre at this many planet radii. */
const DISTRICT_ANCHOR_RADIUS = 1.1

export type LabelTier = 'district' | 'place'

/** Marks a part of the page that stands over the map, such as the panel: no label shows under it. */
export const COVERS_LABELS = 'data-covers-labels'
/** The id of the layer the labels sit in, over the canvas. */
export const LABELS_ID = 'labels'
/** The name the labels' layer is announced by, while it is a navigation landmark (while any label shows). */
export const LABELS_NAME = 'Places on the map'

/**
 * The landmark role and name the labels' layer should carry: navigation,
 * named, while `shown` labels (any that can be seen and read) are in it;
 * nothing at all while it is empty, so it is never announced empty.
 */
export function labelsLandmark(shown: number): { role: 'navigation'; name: string } | null {
  return shown > 0 ? { role: 'navigation', name: LABELS_NAME } : null
}
/** The id of a place's label link, by which the canvas finds it. */
export const labelId = (placeId: string) => `label-${placeId}`
/** The id of a district's label link. Apart from the places', as a place and a district may share a name. */
export const districtLabelId = (districtId: string) => `label-district-${districtId}`
/** The id of a constellation's name on the sky, from the name: `The Natural 20` is `label-const-the-natural-20`. */
export const constellationLabelId = (name: string) =>
  `label-const-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`
/** The constellations are named only when the night is at least this far in (the look's `star` amount, 0 to 1). */
export const CONSTELLATION_LABELS_FROM = 0.5

const along = new Vector3()

/**
 * True if the planet stands between the camera and an anchor: the sight line
 * from one to the other passes closer to the centre than `radius`. The default
 * sits just under sea level, so a label at the very edge of the planet still shows.
 */
export function isOccluded(camera: Vector3, anchor: Vector3, radius = 0.992): boolean {
  along.subVectors(anchor, camera)
  // The point of the segment nearest the centre, as a fraction of the way along it.
  const t = Math.min(1, Math.max(0, -camera.dot(along) / along.lengthSq()))
  const x = camera.x + along.x * t
  const y = camera.y + along.y * t
  const z = camera.z + along.z * t
  return x * x + y * y + z * z < radius * radius
}

/** Which labels show: the districts from afar, the places up close or whenever the camera is not in orbit. */
export function labelTier(distance: number, focused: boolean): LabelTier {
  return focused || distance < PLACE_TIER_DISTANCE ? 'place' : 'district'
}

/**
 * Closer than this, the headline, the greeting and the legend give way: the
 * planet fills the view behind them. The same distance at which the places
 * get their own labels.
 */
export const HUD_FADE_DISTANCE = PLACE_TIER_DISTANCE

/** True when the camera is close enough that the headline, greeting and legend should fade out. */
export function hudGivesWay(distance: number): boolean {
  return distance < HUD_FADE_DISTANCE
}

/** After the pointer leaves a landmark, its label stays lit this long, so the pointer can travel onto its tag. */
export const HOVER_GRACE_MS = 700

/* ───────────── placing tags on the screen ───────────── */

export interface ScreenPoint {
  x: number
  y: number
}
export interface ScreenRect {
  left: number
  top: number
  right: number
  bottom: number
}
export interface TagSize {
  width: number
  height: number
}
export type TagKind = 'place' | 'district'

/**
 * Where the stylesheet draws a tag from its pin (see `.lm` in globals.css), in
 * CSS pixels: its near edge `side` past the pin's centre (to the right, or to
 * the left when flipped), and its near edge `rise` above the pin (or below it
 * when flipped), which is how long the leader line is: a place's 26px stem, a
 * district's 34px.
 */
export const TAG_GEOMETRY = { side: 1, rise: { place: 30, district: 38 } } as const
/** A tag keeps at least this far inside the screen's edges. */
const SCREEN_MARGIN = 6

export interface TagPlacement {
  /** The tag runs to the left of its pin. */
  flipX: boolean
  /** The tag hangs below its pin. */
  flipY: boolean
  /** How far the tag is slid across, in pixels, to fit the screen. */
  shift: number
  /** Where the tag then is on the screen. */
  rect: ScreenRect
}

const area = (r: ScreenRect) => Math.max(0, r.right - r.left) * Math.max(0, r.bottom - r.top)
const overlapArea = (a: ScreenRect, b: ScreenRect) =>
  area({ left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) })

/** Whether two rectangles overlap at all. */
export function overlaps(a: ScreenRect, b: ScreenRect): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
}

/** Running into another tag costs this many times what running into anything else in the way does. */
const AVOID_WEIGHT = 4

/**
 * Where a tag goes so that it can be read: above and to the right of its pin
 * if it fits there, otherwise on whichever side of its pin (left, below, or
 * both) keeps it on the screen and out of `keepOut` (the header, the tour
 * bar, for a district the landmarks) and, more than anything, out of `avoid`
 * (tags already placed). A tag too wide for either side slides across to fit
 * the screen, never so far that it leaves its pin's column. Where nothing
 * fits, the placement that hides least of it.
 */
export function placeTag(pin: ScreenPoint, size: TagSize, kind: TagKind, view: TagSize, keepOut: ScreenRect[], avoid: ScreenRect[] = []): TagPlacement {
  const { x, y } = pin
  const { width: w, height: h } = size
  const rise = TAG_GEOMETRY.rise[kind]
  const side = TAG_GEOMETRY.side
  const plain: TagPlacement = { flipX: false, flipY: false, shift: 0, rect: { left: x - side, right: x - side + w, top: y - rise - h, bottom: y - rise } }
  if (![x, y, w, h, view.width, view.height].every(Number.isFinite)) return plain
  const screen = { left: SCREEN_MARGIN, top: SCREEN_MARGIN, right: view.width - SCREEN_MARGIN, bottom: view.height - SCREEN_MARGIN }

  let best = { placement: plain, cost: Infinity }
  const options = [
    [false, false],
    [true, false],
    [false, true],
    [true, true],
  ] as const
  for (const [order, [flipX, flipY]] of options.entries()) {
    const left = flipX ? x + side - w : x - side
    const top = flipY ? y + rise : y - rise - h
    // Slide it to fit across the screen, but never off its pin's column.
    let shift = 0
    if (left < screen.left) shift = screen.left - left
    else if (left + w > screen.right) shift = screen.right - (left + w)
    shift = Math.min(Math.max(shift, x - (left + w)), x - left)
    const rect = { left: left + shift, right: left + shift + w, top, bottom: top + h }
    const hidden =
      area(rect) -
      overlapArea(rect, screen) +
      keepOut.reduce((sum, k) => sum + overlapArea(rect, k), 0) +
      avoid.reduce((sum, k) => sum + AVOID_WEIGHT * overlapArea(rect, k), 0)
    // What it hides first; then a slide is worse than a flip; then the order above.
    const cost = hidden * 1e3 + (shift !== 0 ? 10 : 0) + order
    if (cost < best.cost) best = { placement: { flipX, flipY, shift, rect }, cost }
  }
  return best.placement
}

/** The top of a place's landmark: straight up from its ground by its height. */
export function landmarkTop(place: Place, districts: District[]): Vector3 {
  return groundOf(place.at, districts).addScaledVector(dirOf(place.at), place.height * MODEL_SCALE)
}

/**
 * A landmark as a box on the screen, from where its foot and its top fall:
 * as tall as it stands and as wide (most landmarks are about as wide as they
 * are tall), never smaller than a few pixels.
 */
export function landmarkBox(foot: ScreenPoint, top: ScreenPoint): ScreenRect {
  const tall = Math.max(Math.hypot(foot.x - top.x, foot.y - top.y), 8)
  const cx = (foot.x + top.x) / 2
  return { left: cx - tall / 2, right: cx + tall / 2, top: Math.min(foot.y, top.y), bottom: Math.max(foot.y, top.y, Math.min(foot.y, top.y) + 8) }
}

/**
 * A district's tag lets the pointer through once it hides at least this share
 * of a landmark's box on the screen. Less than that, enough of the landmark
 * shows to be clicked, and the tag stays a link to press: a tag that looks
 * like a link but is not one would be the worse trap.
 */
export const LANDMARK_COVER = 0.5

/**
 * True when a district's tag (or its pin) stands over enough of a landmark to
 * get in the way of clicking it: at least `LANDMARK_COVER` of the landmark's
 * box. A tag brushing past one does not count.
 */
export function coversLandmark(rect: ScreenRect, landmarks: ScreenRect[]): boolean {
  return landmarks.some((l) => area(l) > 0 && overlapArea(rect, l) >= LANDMARK_COVER * area(l))
}

/** A tag in the running for space, with how near it is to the camera's focus (lower wins). */
export interface TagClaim {
  id: string
  rect: ScreenRect
  priority: number
}

/**
 * Which tags give way when two would overlap: the one nearer the focus keeps
 * its tag, the other shows only its dot. Taken nearest first, each tag is kept
 * unless it overlaps one already kept. Returns the ids of the tags to hide.
 */
export function resolveOverlaps(claims: TagClaim[]): Set<string> {
  const kept: ScreenRect[] = []
  const hidden = new Set<string>()
  const order = [...claims].sort((a, b) => a.priority - b.priority || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  for (const claim of order) {
    if (kept.some((r) => overlaps(r, claim.rect))) hidden.add(claim.id)
    else kept.push(claim.rect)
  }
  return hidden
}

/* ───────────── a phone at a place ───────────── */

/** A phone at a place points to at most `count` of the nearest places, those within `within` degrees: its neighbours. */
export const NEARBY = { count: 3, within: 20 } as const
/** An edge pin keeps this far inside the open view. */
export const EDGE_PIN_MARGIN = 18

/**
 * The part of the screen left open between what covers the top (the tour
 * bar, the name, the controls) and what covers the bottom (the panel): the
 * whole width, from the lowest bottom of anything in the top half to the
 * highest top of anything in the bottom half.
 */
export function openBand(view: TagSize, covers: ScreenRect[]): ScreenRect {
  let top = 0
  let bottom = view.height
  for (const r of covers) {
    if ((r.top + r.bottom) / 2 < view.height / 2) top = Math.max(top, r.bottom)
    else bottom = Math.min(bottom, r.top)
  }
  return { left: 0, top, right: view.width, bottom: Math.max(top, bottom) }
}

/**
 * Where a neighbour's pin goes in the open view: where it is, if that is in
 * the band; otherwise on the band's edge, on the line from the band's middle
 * toward it, so it points the way to go. A point behind the camera projects
 * mirrored through the middle, so it is mirrored back and always sent to the
 * edge.
 */
export function edgePin(point: ScreenPoint, behind: boolean, band: ScreenRect): ScreenPoint & { edge: boolean } {
  const inner = {
    left: band.left + EDGE_PIN_MARGIN,
    top: band.top + EDGE_PIN_MARGIN,
    right: Math.max(band.left + EDGE_PIN_MARGIN, band.right - EDGE_PIN_MARGIN),
    bottom: Math.max(band.top + EDGE_PIN_MARGIN, band.bottom - EDGE_PIN_MARGIN),
  }
  const cx = (inner.left + inner.right) / 2
  const cy = (inner.top + inner.bottom) / 2
  let dx = point.x - cx
  let dy = point.y - cy
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return { x: cx, y: cy, edge: true }
  if (behind) {
    dx = -dx
    dy = -dy
  }
  const isInside = !behind && point.x >= inner.left && point.x <= inner.right && point.y >= inner.top && point.y <= inner.bottom
  if (isInside) return { x: point.x, y: point.y, edge: false }
  // Out along the line from the middle until it meets the band's edge.
  const hx = inner.right - cx
  const hy = inner.bottom - cy
  const k = Math.min(dx === 0 ? Infinity : hx / Math.abs(dx), dy === 0 ? Infinity : hy / Math.abs(dy))
  if (!Number.isFinite(k)) return { x: cx, y: cy, edge: true }
  return { x: cx + dx * k, y: cy + dy * k, edge: true }
}

/** The `count` places nearest to `id` across the ground and within `within` degrees of it, nearest first; none if there is no such place. */
export function nearestPlaces(id: string, places: Place[], count: number, within = 180): Place[] {
  const place = places.find((p) => p.id === id)
  if (!place) return []
  const here = dirOf(place.at)
  return places
    .filter((p) => p !== place)
    .map((p) => ({ p, angle: here.angleTo(dirOf(p.at)) / D2R }))
    .filter(({ angle }) => angle <= within)
    .sort((a, b) => a.angle - b.angle)
    .slice(0, count)
    .map(({ p }) => p)
}

/* ───────────── sky names behind the far clouds ───────────── */

const toCentre = new Vector3()
const sight = new Vector3()

/**
 * True if any of `spheres` stands on the straight line from `from` to `to`
 * (between them, not behind either end): a far cloud in front of a
 * constellation. Neither argument is changed.
 */
export function sightBlocked(from: Vector3, to: Vector3, spheres: ReadonlyArray<{ centre: Vector3; radius: number }>): boolean {
  sight.subVectors(to, from)
  const length2 = sight.lengthSq()
  if (!(length2 > 0)) return false
  for (const { centre, radius } of spheres) {
    toCentre.subVectors(centre, from)
    // The nearest point of the segment to the sphere's centre, as a fraction of the way along it.
    const t = Math.min(1, Math.max(0, toCentre.dot(sight) / length2))
    const dx = toCentre.x - sight.x * t
    const dy = toCentre.y - sight.y * t
    const dz = toCentre.z - sight.z * t
    if (t > 0 && t < 1 && dx * dx + dy * dy + dz * dz < radius * radius) return true
  }
  return false
}

/** Where a place's label is pinned: straight up from its ground, a little above the top of its landmark. */
export function placeAnchor(place: Place, districts: District[]): Vector3 {
  const ground = groundOf(place.at, districts)
  return ground.addScaledVector(dirOf(place.at), (place.height + ANCHOR_CLEARANCE) * MODEL_SCALE)
}

/** Where a district's label is pinned: over the middle of its island. */
export function districtAnchor(district: District): Vector3 {
  return dirOf(district.center).multiplyScalar(DISTRICT_ANCHOR_RADIUS)
}
