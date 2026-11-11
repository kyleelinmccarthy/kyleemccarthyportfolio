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
  constellationLabelId,
  districtAnchor,
  districtLabelId,
  isOccluded,
  labelId,
  labelTier,
  placeAnchor,
} from '@/lib/world/labels'
import { SKY_RADIUS, constellationAnchor } from '@/lib/world/starfield'
import type { RigReport } from './CameraRig'
import { lookUniforms } from './lookUniforms'

/** The map readout in the frame (see `Frame`). */
const READOUT_ID = 'view-readout'
/** The readout changes at most this often, in seconds: it is read, not watched. */
const READOUT_EVERY = 0.1
/** A label is drawn only while its anchor is on the screen. */
const ON_SCREEN = 1

/** How a label is drawn: dot is a place's pin alone, seen from afar; constellation is a name on the sky. */
type Form = 'place' | 'dot' | 'district' | 'constellation'

interface Written {
  on: boolean
  form: Form
  transform: string
}

interface LabelProjectorProps {
  places: Place[]
  districts: District[]
  /** The place the URL has open, whose own label stays hidden: the panel names it. */
  placeId: string | null
  /** What the camera rig last reported. */
  rig: RefObject<RigReport | null>
}

const ndc = new Vector3()

/**
 * Pins the HTML labels (see `Labels`) to the planet. Every frame it works out,
 * for each label, whether it can be seen (in the tier the camera's distance
 * calls for, in front of the planet, on screen, not under the panel) and where on the screen its
 * anchor falls, and writes that straight to the link: its `transform`, and
 * `data-on`, which the stylesheet turns into visibility (a hidden label leaves
 * the tab order and the accessibility tree). It writes only what changed, and
 * never sets React state. The labels fade out while the camera flies.
 * The constellations' names show only well into the night, and, like the
 * rest, only where the planet does not hide them.
 *
 * It also keeps the map readout in the frame up to date.
 */
export function LabelProjector({ places, districts, placeId, rig }: LabelProjectorProps) {
  const anchors = useMemo(
    () => ({
      places: places.map((place) => ({ id: labelId(place.id), placeId: place.id, at: placeAnchor(place, districts) })),
      districts: districts.map((district) => ({ id: districtLabelId(district.id), at: districtAnchor(district) })),
      constellations: constellations.map((c) => ({ id: constellationLabelId(c.name), at: constellationAnchor(c, SKY_RADIUS) })),
    }),
    [places, districts],
  )
  // Keyed by the element, so a label drawn afresh starts with nothing written.
  const written = useRef(new WeakMap<HTMLElement, Written>())
  const readout = useRef<{ view: HTMLElement; wait: number } | null>(null)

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

  useFrame((state, delta) => {
    const { camera, size } = state
    // The rig has moved the camera this frame; the matrices catch up before anything is projected.
    camera.updateMatrixWorld()
    const mode = rig.current?.mode ?? 'orbit'
    const distance = camera.position.length()
    const tier = labelTier(distance, mode !== 'orbit')

    document.getElementById(LABELS_ID)?.toggleAttribute('data-flying', mode === 'fly')
    // Read before anything is written, so the page is not laid out twice.
    const covers = Array.from(document.querySelectorAll(`[${COVERS_LABELS}]`), (el) => el.getBoundingClientRect())
    const draw = (id: string, at: Vector3, wanted: boolean, form: Form) =>
      drawLabel(written.current, id, at, wanted, form, camera, size, covers)
    for (const label of anchors.places) {
      draw(label.id, label.at, label.placeId !== placeId, tier === 'place' ? 'place' : 'dot')
    }
    for (const label of anchors.districts) draw(label.id, label.at, tier === 'district', 'district')
    const starry = lookUniforms.numbers.star.value > CONSTELLATION_LABELS_FROM
    for (const label of anchors.constellations) draw(label.id, label.at, starry, 'constellation')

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

/** Shows or hides one label and moves it to its anchor on the screen, writing only what changed. */
function drawLabel(
  written: WeakMap<HTMLElement, Written>,
  id: string,
  at: Vector3,
  wanted: boolean,
  form: Form,
  camera: Camera,
  size: { width: number; height: number },
  covers: DOMRect[],
) {
  const el = document.getElementById(id)
  if (!el) return
  let on = wanted && !isOccluded(camera.position, at)
  let transform = ''
  if (on) {
    ndc.copy(at).project(camera)
    on = ndc.z < 1 && Math.abs(ndc.x) < ON_SCREEN && Math.abs(ndc.y) < ON_SCREEN
    const x = (ndc.x * 0.5 + 0.5) * size.width
    const y = (-ndc.y * 0.5 + 0.5) * size.height
    // Under the panel or the tour bar a label could be neither seen nor clicked.
    on &&= !covers.some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)
    transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`
  }
  const last = written.get(el)
  // A hidden label is left where it was; it is moved before it shows again.
  if (on && transform !== last?.transform) el.style.transform = transform
  if (on !== last?.on) el.toggleAttribute('data-on', on)
  if (form !== last?.form) el.dataset.tier = form
  written.set(el, { on, form, transform: on ? transform : (last?.transform ?? '') })
}
