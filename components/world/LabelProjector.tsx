'use client'

import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3, type Camera } from 'three'
import { constellations } from '@/content/sky'
import type { District, Place } from '@/content/types'
import { overviewDistance } from '@/lib/world/camera'
import { formatCoord, latLonOf } from '@/lib/world/geo'
import {
  CONSTELLATION_LABELS_FROM,
  COVERS_LABELS,
  LABELS_ID,
  NEARBY,
  constellationLabelId,
  districtAnchor,
  districtLabelId,
  edgePin,
  hudGivesWay,
  isOccluded,
  labelId,
  labelTier,
  coversLandmark,
  labelsLandmark,
  landmarkBox,
  landmarkTop,
  nearestPlaces,
  openBand,
  placeAnchor,
  placeTag,
  resolveOverlaps,
  sightBlocked,
  type ScreenPoint,
  type ScreenRect,
  type TagClaim,
  type TagKind,
  type TagSize,
} from '@/lib/world/labels'
import { PHONE_WIDTH, type Quality } from '@/lib/world/quality'
import { CLOUD_SEEDS, FAR_DRIFT, SKY_RADIUS, constellationAnchor, constellationPoints, farCloudSpheres } from '@/lib/world/starfield'
import { groundOf } from '@/lib/world/terrain'
import type { RigReport } from './CameraRig'
import { lookUniforms } from './lookUniforms'

/** The map readout in the frame (see `Frame`). */
const READOUT_ID = 'view-readout'
/** The readout changes at most this often, in seconds: it is read, not watched. */
const READOUT_EVERY = 0.1
/** A label is drawn only while its anchor is on the screen. */
const ON_SCREEN = 1
/** Set on <html> while the camera is in close: the headline, greeting and legend give way (globals.css). */
const HUD_AWAY = 'data-hud-away'
/** Marks a covering part of the page that fades when the camera is in close. */
const GIVES_WAY = 'data-gives-way'
/** A tag's size until it has been measured: about a place's. */
const TAG_GUESS: TagSize = { width: 170, height: 38 }
/** A constellation's name hides once at least this share of its stars is behind a far cloud. */
const CLOUDED = 0.5

/**
 * How a label is drawn: dot is a place's pin alone, seen from afar; nearby is
 * a neighbour's pin on a phone at a place; constellation is a name on the sky.
 */
type Form = 'place' | 'dot' | 'district' | 'nearby' | 'constellation'

/** The yes-or-no marks a shown label carries, each an attribute the stylesheet reads. */
interface Marks {
  /** Its tag runs to the left of its pin. */
  'data-flip-x': boolean
  /** Its tag hangs below its pin. */
  'data-flip-y': boolean
  /** Its tag gives way to a nearer one; only its pin shows. */
  'data-tagless': boolean
  /** A district's tag that hides a landmark: the pointer goes through the whole label. */
  'data-pass': boolean
  /** A district's pin over a landmark: the pointer goes through the pin, though the tag still takes it. */
  'data-pass-pin': boolean
}
const NO_MARKS: Marks = { 'data-flip-x': false, 'data-flip-y': false, 'data-tagless': false, 'data-pass': false, 'data-pass-pin': false }

/** What was last written to a label, so only what changed is written again. */
interface Written {
  on: boolean
  form: Form
  transform: string
  shift: number
  marks: Marks
}

/** One label's lot this frame. */
interface Plan {
  el: HTMLElement
  on: boolean
  form: Form
  at: ScreenPoint
  shift: number
  marks: Marks
}

interface LabelProjectorProps {
  places: Place[]
  districts: District[]
  /** The place the URL has open, whose own label stays hidden: the panel names it. */
  placeId: string | null
  /** What the camera rig last reported. */
  rig: RefObject<RigReport | null>
  /** The far clouds drawn at this quality are the ones that can hide a constellation. */
  quality: Quality
}

const ndc = new Vector3()
const ahead = new Vector3()
const eye = new Vector3()
const star = new Vector3()

/** A point in the world on the screen, and whether it is behind the camera. */
function onScreen(at: Vector3, camera: Camera, size: TagSize): ScreenPoint & { behind: boolean; inView: boolean } {
  ndc.copy(at).project(camera)
  return {
    x: (ndc.x * 0.5 + 0.5) * size.width,
    y: (-ndc.y * 0.5 + 0.5) * size.height,
    behind: ndc.z > 1,
    inView: ndc.z < 1 && Math.abs(ndc.x) < ON_SCREEN && Math.abs(ndc.y) < ON_SCREEN,
  }
}

/**
 * Pins the HTML labels (see `Labels`) to the planet. Every frame it works out,
 * for each label, whether it can be seen (in the tier the camera's distance
 * calls for, in front of the planet, on screen, not under the panel), where on
 * the screen its anchor falls, and which side of its pin its tag goes so it
 * stays readable (`placeTag`); where two tags would overlap, the one nearer the
 * middle of the view keeps it (`resolveOverlaps`). It writes that straight to
 * the link: its `transform`, `data-on` (which the stylesheet turns into
 * visibility: a hidden label leaves the tab order and the accessibility tree),
 * the tag's flips and slide, and `data-tagless`. A district's label over a
 * landmark lets the pointer through (`data-pass`). It writes only what
 * changed, and never sets React state or reads the page's layout: the parts
 * of the page that cover the map, and every tag's size, are measured when
 * they change, not each frame.
 *
 * On a phone at a place, the nearest places show as pins in the open view
 * between the header and the panel, at its edge when they are off it, so the
 * visitor can hop to them: a tap shows the tag, a second goes there.
 *
 * The constellations' names show only well into the night, and, like the
 * rest, only where the planet does not hide them, nor a far cloud their stars.
 * The layer is a navigation landmark only while some label shows. While the
 * camera is in close it sets `data-hud-away` on <html>, and the headline,
 * greeting and legend give way. It also keeps the map readout up to date.
 */
export function LabelProjector({ places, districts, placeId, rig, quality }: LabelProjectorProps) {
  const anchors = useMemo(
    () => ({
      places: places.map((place) => ({
        id: labelId(place.id),
        placeId: place.id,
        at: placeAnchor(place, districts),
        ground: groundOf(place.at, districts),
        top: landmarkTop(place, districts),
      })),
      districts: districts.map((district) => ({ id: districtLabelId(district.id), at: districtAnchor(district) })),
      constellations: constellations.map((c) => ({
        id: constellationLabelId(c.name),
        at: constellationAnchor(c, SKY_RADIUS),
        stars: constellationPoints(c, SKY_RADIUS),
      })),
    }),
    [places, districts],
  )
  const clouds = useMemo(() => farCloudSpheres(CLOUD_SEEDS.far, quality), [quality])
  const nearby = useMemo(
    () => new Set(placeId ? nearestPlaces(placeId, places, NEARBY.count, NEARBY.within).map((p) => p.id) : []),
    [placeId, places],
  )

  // Keyed by the element, so a label drawn afresh starts with nothing written.
  const written = useRef(new WeakMap<HTMLElement, Written>())
  const readout = useRef<{ view: HTMLElement; wait: number } | null>(null)
  // The page's layout, as last measured (never in the frame loop).
  const measured = useRef<{ covers: Array<{ rect: ScreenRect; givesWay: boolean }>; tags: Map<string, TagSize> }>({ covers: [], tags: new Map() })
  const state = useRef({ away: false, landmark: false })

  useEffect(() => {
    const el = document.getElementById(READOUT_ID)
    if (!el) return
    const plate = document.createElement('div')
    plate.textContent = `Plate 01 · ${districts.length} districts · ${places.length} places`
    const view = document.createElement('div')
    el.replaceChildren(plate, view)
    readout.current = { view, wait: 0 }
    return () => {
      el.replaceChildren()
      el.style.visibility = ''
      readout.current = null
    }
  }, [places.length, districts.length])

  // The readout steps aside while a place is open.
  useEffect(() => {
    const el = document.getElementById(READOUT_ID)
    if (el) el.style.visibility = placeId !== null ? 'hidden' : ''
  }, [placeId])

  // Measures what covers the map and every tag's size, whenever they may have changed: on a resize, when the page
  // changes (a panel opens), when a slide ends, when the fonts arrive. Never in the frame loop.
  useEffect(() => {
    let queued: number | null = null
    const measure = () => {
      queued = null
      measured.current.covers = Array.from(document.querySelectorAll(`[${COVERS_LABELS}]`), (el) => ({
        rect: el.getBoundingClientRect(),
        givesWay: el.hasAttribute(GIVES_WAY),
      }))
      for (const label of document.querySelectorAll<HTMLElement>(`#${LABELS_ID} .lm`)) {
        const tag = label.querySelector<HTMLElement>('.lm-tag')
        if (tag && tag.offsetWidth > 0) measured.current.tags.set(label.id, { width: tag.offsetWidth, height: tag.offsetHeight })
      }
      resized.disconnect()
      for (const el of document.querySelectorAll(`[${COVERS_LABELS}]`)) resized.observe(el)
    }
    const soon = () => {
      if (queued === null) queued = window.setTimeout(measure, 0)
    }
    const resized = new ResizeObserver(soon)
    // The labels' own moves and the readout's ticks are not changes to the page's layout.
    const changed = new MutationObserver((records) => {
      if (records.some((r) => !(r.target instanceof Element) || !r.target.closest(`#${LABELS_ID}, #${READOUT_ID}`))) soon()
    })
    changed.observe(document.body, { childList: true, subtree: true })
    window.addEventListener('resize', soon)
    document.addEventListener('transitionend', soon)
    void document.fonts?.ready.then(soon)
    measure()
    return () => {
      if (queued !== null) window.clearTimeout(queued)
      resized.disconnect()
      changed.disconnect()
      window.removeEventListener('resize', soon)
      document.removeEventListener('transitionend', soon)
    }
  }, [])

  // On a phone at a place, the first tap on a neighbour's pin shows its tag; the next goes there. A click from the
  // keyboard (Enter, detail 0) goes at once: focus already shows the tag.
  useEffect(() => {
    const tap = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest<HTMLElement>(`#${LABELS_ID} .lm[data-tier='nearby']`) : null
      if (!link || e.detail === 0 || link.hasAttribute('data-open')) return
      e.preventDefault()
      for (const other of document.querySelectorAll(`#${LABELS_ID} .lm[data-open]`)) other.removeAttribute('data-open')
      link.setAttribute('data-open', '')
    }
    document.addEventListener('click', tap, true)
    return () => {
      document.removeEventListener('click', tap, true)
      for (const other of document.querySelectorAll(`#${LABELS_ID} .lm[data-open]`)) other.removeAttribute('data-open')
    }
  }, [])

  // Nothing is left faded, nor any landmark claimed, when the canvas goes.
  useEffect(
    () => () => {
      document.documentElement.removeAttribute(HUD_AWAY)
      const layer = document.getElementById(LABELS_ID)
      layer?.removeAttribute('role')
      layer?.removeAttribute('aria-label')
    },
    [],
  )

  useFrame((frame, delta) => {
    const { camera, size } = frame
    // The rig has moved the camera this frame; the matrices catch up before anything is projected.
    camera.updateMatrixWorld()
    const mode = rig.current?.mode ?? 'orbit'
    const distance = camera.position.length()
    const tier = labelTier(distance, mode !== 'orbit')
    const layer = document.getElementById(LABELS_ID)
    layer?.toggleAttribute('data-flying', mode === 'fly')

    const away = hudGivesWay(distance)
    if (away !== state.current.away) {
      state.current.away = away
      document.documentElement.toggleAttribute(HUD_AWAY, away)
    }
    // What gives way stops covering the map while it is faded.
    const covers = measured.current.covers.filter((c) => !(away && c.givesWay)).map((c) => c.rect)
    const view = { width: size.width, height: size.height }
    const phoneAtPlace = placeId !== null && size.width <= PHONE_WIDTH && mode !== 'orbit'
    const band = phoneAtPlace ? openBand(view, covers) : null
    // The middle of the view: a point straight ahead of the camera, wherever the panel has shifted the view.
    const focus = onScreen(ahead.set(0, 0, -3).applyMatrix4(camera.matrixWorld), camera, view)

    const plans: Plan[] = []
    const plan = (id: string, on: boolean, form: Form, at: ScreenPoint) => {
      const el = document.getElementById(id)
      if (el) plans.push({ el, on, form, at, shift: 0, marks: { ...NO_MARKS } })
    }
    /** The usual test: wanted, in front of the planet, on screen, and not under anything that covers the map. */
    const standard = (id: string, at: Vector3, wanted: boolean, form: Form) => {
      if (!wanted || isOccluded(camera.position, at)) return plan(id, false, form, { x: 0, y: 0 })
      const p = onScreen(at, camera, view)
      const under = covers.some((r) => p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom)
      plan(id, p.inView && !under, form, p)
    }

    for (const label of anchors.places) {
      if (band) {
        // A phone at a place: only the nearest places, as pins in the open view.
        if (!nearby.has(label.placeId)) {
          plan(label.id, false, 'nearby', { x: 0, y: 0 })
          continue
        }
        const p = onScreen(label.at, camera, view)
        plan(label.id, true, 'nearby', edgePin(p, p.behind, band))
      } else {
        standard(label.id, label.at, label.placeId !== placeId, tier === 'place' ? 'place' : 'dot')
      }
    }
    for (const label of anchors.districts) standard(label.id, label.at, tier === 'district', 'district')
    const starry = lookUniforms.numbers.star.value > CONSTELLATION_LABELS_FROM
    // The far clouds turn with the clock: test the sight line in their own frame, turned back by as much.
    const turn = -lookUniforms.time.value * FAR_DRIFT
    eye.copy(camera.position).applyAxisAngle(Y, turn)
    for (const label of anchors.constellations) {
      const clouded = starry && cloudedOver(label.stars, turn, clouds) >= CLOUDED
      standard(label.id, label.at, starry && !clouded, 'constellation')
    }

    // Each shown tag goes where it can be read, the one nearest the middle of the view (or hovered, or focused) first,
    // and each after it keeps clear of those already placed; a district's also keeps off the landmarks it would cover.
    // Where a tag still lands on a nearer one, it gives way to its dot.
    const landmarks = tier === 'district' ? landmarkBoxes(anchors.places, camera, view) : []
    const priority = (p: Plan) =>
      p.el.hasAttribute('data-hot') || document.activeElement === p.el ? -1 : Math.hypot(p.at.x - focus.x, p.at.y - focus.y)
    const tagged = plans
      .filter((p) => p.on && p.form !== 'constellation')
      .map((p) => ({ p, rank: priority(p) }))
      .sort((a, b) => a.rank - b.rank)
    const claims: TagClaim[] = []
    const placedTags: ScreenRect[] = []
    for (const { p, rank } of tagged) {
      const kind: TagKind = p.form === 'district' ? 'district' : 'place'
      const size = measured.current.tags.get(p.el.id) ?? TAG_GUESS
      const keepOut = kind === 'district' ? [...covers, ...landmarks] : covers
      const placed = placeTag(p.at, size, kind, view, keepOut, placedTags)
      p.shift = placed.shift
      p.marks['data-flip-x'] = placed.flipX
      p.marks['data-flip-y'] = placed.flipY
      if (kind === 'district') {
        const pin = { left: p.at.x - 12, right: p.at.x + 12, top: p.at.y - 12, bottom: p.at.y + 12 }
        p.marks['data-pass'] = coversLandmark(placed.rect, landmarks)
        p.marks['data-pass-pin'] = coversLandmark(pin, landmarks)
      }
      // Only tags that show without being asked compete for room; a dot's or a neighbour's shows on demand.
      if (p.form === 'place' || p.form === 'district') {
        claims.push({ id: p.el.id, rect: placed.rect, priority: rank })
        placedTags.push(placed.rect)
      }
    }
    const tagless = resolveOverlaps(claims)

    let shown = 0
    for (const p of plans) {
      p.marks['data-tagless'] = tagless.has(p.el.id)
      if (p.on && p.form !== 'dot') shown++
      write(written.current, p)
    }
    const landmark = labelsLandmark(shown)
    if (layer && (landmark !== null) !== state.current.landmark) {
      state.current.landmark = landmark !== null
      if (landmark) {
        layer.setAttribute('role', landmark.role)
        layer.setAttribute('aria-label', landmark.name)
      } else {
        layer.removeAttribute('role')
        layer.removeAttribute('aria-label')
      }
    }

    const out = readout.current
    if (out) {
      out.wait -= delta
      if (out.wait <= 0) {
        out.wait = READOUT_EVERY
        const zoom = overviewDistance(size.width / size.height) / distance
        out.view.textContent = `View ${formatCoord(latLonOf(camera.position))} · ${zoom.toFixed(1)}×`
      }
    }
  })

  return null
}

const Y = new Vector3(0, 1, 0)

/** The share of a constellation's stars a far cloud stands in front of, seen from `eye` (already turned by `turn`). */
function cloudedOver(stars: Vector3[], turn: number, clouds: ReadonlyArray<{ centre: Vector3; radius: number }>): number {
  if (stars.length === 0) return 0
  let hidden = 0
  for (const s of stars) if (sightBlocked(eye, star.copy(s).applyAxisAngle(Y, turn), clouds)) hidden++
  return hidden / stars.length
}

/** Each landmark on the near side, as a box on the screen (`landmarkBox`). */
function landmarkBoxes(placeAnchors: Array<{ top: Vector3; ground: Vector3 }>, camera: Camera, view: TagSize): ScreenRect[] {
  const boxes: ScreenRect[] = []
  for (const { top, ground } of placeAnchors) {
    if (isOccluded(camera.position, top)) continue
    const head = onScreen(top, camera, view)
    const foot = onScreen(ground, camera, view)
    if (!head.behind && !foot.behind) boxes.push(landmarkBox(foot, head))
  }
  return boxes
}

/** Writes one label's lot to its link: only what changed since the last frame. */
function write(written: WeakMap<HTMLElement, Written>, p: Plan) {
  const { el } = p
  const transform = p.on ? `translate3d(${p.at.x.toFixed(1)}px,${p.at.y.toFixed(1)}px,0)` : ''
  const last = written.get(el)
  // A hidden label is left where it was; it is moved before it shows again.
  if (p.on && transform !== last?.transform) el.style.transform = transform
  if (p.on !== last?.on) el.toggleAttribute('data-on', p.on)
  if (p.form !== last?.form) {
    el.dataset.tier = p.form
    // A tag opened by a tap closes when its pin stops being a neighbour's.
    if (p.form !== 'nearby') el.removeAttribute('data-open')
  }
  // A hidden label keeps its marks as they were; they are brought up to date before it shows again.
  if (p.on) {
    if (p.shift !== last?.shift) el.style.setProperty('--tag-shift', `${p.shift.toFixed(1)}px`)
    for (const [name, on] of Object.entries(p.marks) as Array<[keyof Marks, boolean]>) {
      if (on !== (last?.marks[name] ?? false) || !last) el.toggleAttribute(name, on)
    }
  }
  written.set(el, {
    on: p.on,
    form: p.form,
    transform: p.on ? transform : (last?.transform ?? ''),
    shift: p.on ? p.shift : (last?.shift ?? 0),
    marks: p.on ? p.marks : (last?.marks ?? { ...NO_MARKS }),
  })
}
