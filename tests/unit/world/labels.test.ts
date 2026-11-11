import { describe, it, expect } from 'vitest'
import { Vector3 } from 'three'
import { MODEL_SCALE } from '@/lib/world/camera'
import { dirOf } from '@/lib/world/geo'
import { constellations } from '@/content/sky'
import {
  EDGE_PIN_MARGIN,
  HUD_FADE_DISTANCE,
  LANDMARK_COVER,
  NEARBY,
  coversLandmark,
  landmarkBox,
  landmarkTop,
  TAG_GEOMETRY,
  hudGivesWay,
  constellationLabelId,
  districtAnchor,
  districtLabelId,
  edgePin,
  isOccluded,
  labelId,
  labelTier,
  nearestPlaces,
  openBand,
  placeAnchor,
  placeTag,
  resolveOverlaps,
  sightBlocked,
  type ScreenRect,
} from '@/lib/world/labels'
import { groundOf } from '@/lib/world/terrain'
import { districts, places } from '@/content/world'

describe('occlusion', () => {
  it('hides labels behind the planet and shows those in front', () => {
    const cam = new Vector3(4.5, 0, 0)
    expect(isOccluded(cam, new Vector3(1.1, 0, 0))).toBe(false)
    expect(isOccluded(cam, new Vector3(-1.1, 0, 0))).toBe(true)
    expect(isOccluded(cam, new Vector3(0, 1.1, 0))).toBe(false)
  })

  it('takes the planet’s radius as given', () => {
    const cam = new Vector3(4.5, 0, 0)
    // The sight line to (0, 1.1, 0) passes about 1.07 from the centre.
    expect(isOccluded(cam, new Vector3(0, 1.1, 0), 1.0)).toBe(false)
    expect(isOccluded(cam, new Vector3(0, 1.1, 0), 1.1)).toBe(true)
  })

  it('leaves its arguments alone', () => {
    const cam = new Vector3(4.5, 0, 0)
    const anchor = new Vector3(-1.1, 0, 0)
    isOccluded(cam, anchor)
    expect(cam.toArray()).toEqual([4.5, 0, 0])
    expect(anchor.toArray()).toEqual([-1.1, 0, 0])
  })
})

describe('label tiers', () => {
  it('shows districts from afar and places up close', () => {
    expect(labelTier(4.5, false)).toBe('district')
    expect(labelTier(3.0, false)).toBe('place')
    expect(labelTier(4.5, true)).toBe('place')
  })

  it('switches at 3.25', () => {
    expect(labelTier(3.25, false)).toBe('district')
    expect(labelTier(3.249, false)).toBe('place')
  })
})

describe('the HUD giving way', () => {
  it('fades the headline, greeting and legend once the camera is closer than the place tier', () => {
    expect(HUD_FADE_DISTANCE).toBe(3.25)
    expect(hudGivesWay(3.249)).toBe(true)
    expect(hudGivesWay(3.25)).toBe(false)
    // An island turned to the visitor, and a place, are closer still.
    expect(hudGivesWay(2.75)).toBe(true)
    expect(hudGivesWay(1.3)).toBe(true)
    // The overview, at any shape of window.
    expect(hudGivesWay(4.5)).toBe(false)
    expect(hudGivesWay(NaN)).toBe(false)
  })
})

describe('anchors', () => {
  it('anchors a label above its landmark', () => {
    for (const p of places) expect(placeAnchor(p, districts).length(), p.id).toBeGreaterThan(1 + p.height * MODEL_SCALE)
  })

  it('anchors it straight up from the ground under the place, just above its top', () => {
    for (const p of places) {
      const anchor = placeAnchor(p, districts)
      const ground = groundOf(p.at, districts)
      expect(anchor.clone().normalize().angleTo(dirOf(p.at)), p.id).toBeLessThan(1e-6)
      const above = anchor.length() - ground.length()
      expect(above, p.id).toBeGreaterThan(p.height * MODEL_SCALE)
      expect(above, p.id).toBeLessThan((p.height + 0.5) * MODEL_SCALE)
    }
  })

  it('anchors a district label above its centre', () => {
    for (const d of districts) {
      const anchor = districtAnchor(d)
      expect(anchor.clone().normalize().angleTo(dirOf(d.center)), d.id).toBeLessThan(1e-6)
      expect(anchor.length(), d.id).toBeCloseTo(1.1)
    }
  })
})

const view = { width: 1440, height: 900 }
const tag = { width: 180, height: 40 }
const inside = (r: ScreenRect, v = view) => r.left >= 0 && r.top >= 0 && r.right <= v.width && r.bottom <= v.height
const meets = (a: ScreenRect, b: ScreenRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

describe('tag placement', () => {
  it('sits above and to the right of its pin where there is room, as the stylesheet draws it', () => {
    const p = placeTag({ x: 600, y: 500 }, tag, 'place', view, [])
    expect(p).toMatchObject({ flipX: false, flipY: false, shift: 0 })
    expect(p.rect).toEqual({ left: 600 - TAG_GEOMETRY.side, right: 600 - TAG_GEOMETRY.side + 180, bottom: 500 - TAG_GEOMETRY.rise.place, top: 500 - TAG_GEOMETRY.rise.place - 40 })
    // A district's tag stands higher on its longer stem.
    expect(placeTag({ x: 600, y: 500 }, tag, 'district', view, []).rect.bottom).toBe(500 - TAG_GEOMETRY.rise.district)
  })

  it('flips to the left of its pin at the right edge', () => {
    const p = placeTag({ x: 1400, y: 500 }, tag, 'place', view, [])
    expect(p.flipX).toBe(true)
    expect(p.flipY).toBe(false)
    expect(inside(p.rect)).toBe(true)
    expect(p.rect.right).toBe(1400 + TAG_GEOMETRY.side)
  })

  it('stays to the right at the left edge, where it already fits', () => {
    const p = placeTag({ x: 12, y: 500 }, tag, 'place', view, [])
    expect(p).toMatchObject({ flipX: false, flipY: false, shift: 0 })
    expect(inside(p.rect)).toBe(true)
  })

  it('drops below its pin at the top edge', () => {
    const p = placeTag({ x: 600, y: 40 }, tag, 'place', view, [])
    expect(p.flipY).toBe(true)
    expect(p.rect.top).toBe(40 + TAG_GEOMETRY.rise.place)
    expect(inside(p.rect)).toBe(true)
  })

  it('stays above at the bottom edge, where it already fits', () => {
    const p = placeTag({ x: 600, y: 890 }, tag, 'place', view, [])
    expect(p.flipY).toBe(false)
    expect(inside(p.rect)).toBe(true)
  })

  it('turns down and in at a top corner', () => {
    const p = placeTag({ x: 1430, y: 30 }, tag, 'place', view, [])
    expect(p).toMatchObject({ flipX: true, flipY: true })
    expect(inside(p.rect)).toBe(true)
  })

  it('keeps out of the header and the tour bar', () => {
    const header = { left: 40, top: 36, right: 480, bottom: 200 }
    const tourBar = { left: 520, top: 820, right: 920, bottom: 880 }
    // Above-right of this pin would run into the header; it goes below instead.
    const p = placeTag({ x: 300, y: 230 }, tag, 'place', view, [header, tourBar])
    expect(meets(p.rect, header)).toBe(false)
    expect(inside(p.rect)).toBe(true)
    // A pin just above the tour bar keeps its tag above, clear of it.
    const q = placeTag({ x: 600, y: 812 }, tag, 'place', view, [header, tourBar])
    expect(meets(q.rect, tourBar)).toBe(false)
  })

  it('steers clear of a tag already placed before anything else in the way', () => {
    // Near the bottom of the screen, so below is no choice. Above-right runs over a landmark, above-left into a nearer
    // tag: it takes the landmark rather than the tag.
    const landmarkAbove = { left: 600, top: 800, right: 700, bottom: 850 }
    const tagToTheLeft = { left: 380, top: 800, right: 605, bottom: 850 }
    const p = placeTag({ x: 610, y: 880 }, tag, 'district', view, [landmarkAbove], [tagToTheLeft])
    expect(meets(p.rect, tagToTheLeft)).toBe(false)
    expect(p.flipX).toBe(false)
    // With no tag placed there yet, it would rather go left than over the landmark.
    expect(placeTag({ x: 610, y: 880 }, tag, 'district', view, [landmarkAbove]).flipX).toBe(true)
  })

  it('shifts a tag too wide for either side to fit the screen, still over its pin', () => {
    const phone = { width: 412, height: 915 }
    const wide = { width: 300, height: 52 }
    const p = placeTag({ x: 230, y: 500 }, wide, 'district', phone, [])
    expect(inside(p.rect, phone)).toBe(true)
    expect(p.shift).not.toBe(0)
    expect(p.rect.left).toBeLessThanOrEqual(230)
    expect(p.rect.right).toBeGreaterThanOrEqual(230)
  })

  it('does the best it can when nothing fits, and never returns a number that is not one', () => {
    const tiny = { width: 100, height: 60 }
    const p = placeTag({ x: 50, y: 30 }, tag, 'place', tiny, [])
    for (const n of [p.shift, p.rect.left, p.rect.top, p.rect.right, p.rect.bottom]) expect(Number.isFinite(n)).toBe(true)
    expect(placeTag({ x: NaN, y: 30 }, tag, 'place', view, []).shift).toBe(0)
  })
})

describe('a district tag over a landmark', () => {
  const landmark = { left: 100, top: 100, right: 140, bottom: 160 }

  it('counts as in the way once it hides half the landmark, not when it brushes past it', () => {
    expect(LANDMARK_COVER).toBe(0.5)
    expect(coversLandmark({ left: 90, top: 90, right: 300, bottom: 140 }, [landmark])).toBe(true)
    expect(coversLandmark({ left: 90, top: 90, right: 300, bottom: 115 }, [landmark])).toBe(false)
    expect(coversLandmark({ left: 135, top: 150, right: 300, bottom: 200 }, [landmark])).toBe(false)
    expect(coversLandmark({ left: 300, top: 300, right: 400, bottom: 340 }, [landmark])).toBe(false)
    expect(coversLandmark({ left: 90, top: 90, right: 300, bottom: 140 }, [])).toBe(false)
    expect(coversLandmark(landmark, [{ left: 5, top: 5, right: 5, bottom: 5 }])).toBe(false)
  })

  it('sees a landmark as a box as wide as it stands, from its ground to its top', () => {
    expect(landmarkBox({ x: 100, y: 200 }, { x: 100, y: 150 })).toEqual({ left: 75, right: 125, top: 150, bottom: 200 })
    // Seen from right overhead, it is still a few pixels across.
    const flat = landmarkBox({ x: 100, y: 200 }, { x: 100, y: 200 })
    expect(flat.right - flat.left).toBe(8)
    expect(flat.bottom - flat.top).toBe(8)
    for (const p of places) {
      const top = landmarkTop(p, districts)
      expect(top.length() - groundOf(p.at, districts).length(), p.id).toBeCloseTo(p.height * MODEL_SCALE, 6)
    }
  })
})

describe('overlapping tags', () => {
  const r = (left: number, top: number): ScreenRect => ({ left, top, right: left + 100, bottom: top + 40 })

  it('lets the one nearer the focus keep its tag; the other shows only its dot', () => {
    const hidden = resolveOverlaps([
      { id: 'far', rect: r(0, 0), priority: 300 },
      { id: 'near', rect: r(50, 20), priority: 10 },
      { id: 'apart', rect: r(400, 400), priority: 500 },
    ])
    expect([...hidden]).toEqual(['far'])
  })

  it('chains: a tag hidden by one never hides another', () => {
    const hidden = resolveOverlaps([
      { id: 'a', rect: r(0, 0), priority: 1 },
      { id: 'b', rect: r(60, 0), priority: 2 },
      { id: 'c', rect: r(120, 0), priority: 3 },
    ])
    // b loses to a; c overlaps only b, which is hidden, so c keeps its tag.
    expect([...hidden]).toEqual(['b'])
  })

  it('hides nothing when nothing overlaps, and is the same whatever the order given', () => {
    expect(resolveOverlaps([{ id: 'a', rect: r(0, 0), priority: 1 }]).size).toBe(0)
    const items = [
      { id: 'x', rect: r(0, 0), priority: 2 },
      { id: 'y', rect: r(10, 10), priority: 1 },
    ]
    expect([...resolveOverlaps(items)]).toEqual([...resolveOverlaps([...items].reverse())])
  })
})

describe('the open view on a phone at a place', () => {
  const phone = { width: 412, height: 915 }
  const covers: ScreenRect[] = [
    { left: 14, top: 14, right: 398, bottom: 58 },
    { left: 14, top: 68, right: 140, bottom: 95 },
    { left: 160, top: 68, right: 398, bottom: 96 },
    { left: 14, top: 370, right: 398, bottom: 901 },
  ]

  it('is the band between what covers the top and what covers the bottom', () => {
    expect(openBand(phone, covers)).toEqual({ left: 0, top: 96, right: 412, bottom: 370 })
    expect(openBand(phone, [])).toEqual({ left: 0, top: 0, right: 412, bottom: 915 })
  })

  it('pins a neighbour in the band where it is, and one outside it to the band’s edge, toward it', () => {
    const band = openBand(phone, covers)
    expect(edgePin({ x: 200, y: 200 }, false, band)).toEqual({ x: 200, y: 200, edge: false })
    const left = edgePin({ x: -300, y: 233 }, false, band)
    expect(left.edge).toBe(true)
    expect(left.x).toBe(band.left + EDGE_PIN_MARGIN)
    expect(left.y).toBeCloseTo(233)
    const below = edgePin({ x: 206, y: 700 }, false, band)
    expect(below.y).toBe(band.bottom - EDGE_PIN_MARGIN)
    // Behind the camera, a projection comes out mirrored: the pin goes to the opposite side.
    const behind = edgePin({ x: 500, y: 233 }, true, band)
    expect(behind.edge).toBe(true)
    expect(behind.x).toBe(band.left + EDGE_PIN_MARGIN)
  })

  it('takes the nearest places, not the place itself', () => {
    const near = nearestPlaces('kingdoms-and-crowns', places, 2)
    expect(near.map((p) => p.id)).toEqual(['the-budget', 'ember-tattoo'])
    expect(nearestPlaces('nowhere', places, 3)).toEqual([])
    // Only neighbours: After Hours stands alone, so its castle has two, not three.
    expect(nearestPlaces('kingdoms-and-crowns', places, NEARBY.count, NEARBY.within).map((p) => p.id)).toEqual(['the-budget', 'ember-tattoo'])
    for (const p of places) expect(nearestPlaces(p.id, places, NEARBY.count, NEARBY.within).length, p.id).toBeGreaterThan(0)
  })
})

describe('constellation names and the far clouds', () => {
  it('is hidden when a cloud stands on the line of sight, and not otherwise', () => {
    const puffs = [{ centre: new Vector3(0, 0, 14), radius: 1.2 }]
    const eye = new Vector3(0, 0, 4)
    expect(sightBlocked(eye, new Vector3(0, 0, 40), puffs)).toBe(true)
    expect(sightBlocked(eye, new Vector3(0, 30, 30), puffs)).toBe(false)
    // A cloud behind the eye, or beyond the target, does not block.
    expect(sightBlocked(new Vector3(0, 0, 20), new Vector3(0, 0, 40), puffs)).toBe(false)
    expect(sightBlocked(eye, new Vector3(0, 0, 10), puffs)).toBe(false)
  })
})

describe('label ids', () => {
  it('gives each constellation its own id, apart from every place and district', () => {
    expect(constellationLabelId('The Natural 20')).toBe('label-const-the-natural-20')
    expect(constellationLabelId('Jimothy Major')).toBe('label-const-jimothy-major')
    const ids = [
      ...constellations.map((c) => constellationLabelId(c.name)),
      ...places.map((p) => labelId(p.id)),
      ...districts.map((d) => districtLabelId(d.id)),
    ]
    expect(new Set(ids).size).toBe(ids.length)
  })
})
