'use client'

import { useEffect, useMemo } from 'react'
import { BoxGeometry, Color, ConeGeometry, type BufferGeometry, type Material } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { landmark } from '@/content/sky'
import { celMaterial, glowMaterial, outlineMaterial } from '../materials'
import type { ModelProps } from './registry'

/** The building's footprint and parts, in model units. Local +Y is up and +Z faces south, towards the camera. */
const WIDTH = 0.9
const DEPTH = 0.8
const CORNER = 0.12
const ROOF = { height: 0.3, overhang: 0.06 }
const WINDOW = { width: 0.16, height: 0.22, depth: 0.04, apart: 0.2, at: 0.62 }
/** How far the outline shell stands proud of each face, in model units. */
const OUTLINE = 0.02

type Size = [number, number, number]

/** The darker shade of a colour the roof is drawn in, as a hex string for the material cache. */
function roofColor(color: string): string {
  return `#${new Color(color).multiplyScalar(landmark.roofShade).getHexString()}`
}

/**
 * One cel-shaded part with its thin back-side outline: a copy of the same
 * geometry, grown by `OUTLINE` on every side. The materials are shared, so
 * neither mesh may dispose of them (see `celMaterial`).
 */
function Inked({
  geometry,
  material,
  size,
  position,
  rotation,
}: {
  geometry: BufferGeometry
  material: Material
  size: Size
  position: Size
  rotation?: Size
}) {
  const shell = size.map((s) => 1 + (2 * OUTLINE) / s) as Size
  return (
    <mesh geometry={geometry} material={material} position={position} rotation={rotation} dispose={null}>
      <mesh geometry={geometry} material={outlineMaterial} scale={shell} dispose={null} />
    </mesh>
  )
}

/**
 * The stand-in landmark: a clean rounded building in the district's colour
 * under a darker hipped roof, with two lit windows facing south. It stands
 * as tall as the place says its landmark is, so the camera's framing and the
 * label above it fit it as they will fit the landmark that replaces it.
 */
export function GenericModel({ place, district }: ModelProps) {
  const wall = Math.max(place.height - ROOF.height, ROOF.height)
  const parts = useMemo(() => {
    const roofSide = Math.max(WIDTH, DEPTH) + 2 * ROOF.overhang
    return {
      body: new RoundedBoxGeometry(WIDTH, wall, DEPTH, 3, CORNER),
      // Four sides, turned a quarter of a right angle so its edges run with the walls'.
      roof: new ConeGeometry(roofSide / Math.SQRT2, ROOF.height, 4, 1),
      roofSide,
      window: new BoxGeometry(WINDOW.width, WINDOW.height, WINDOW.depth),
    }
  }, [wall])
  useEffect(
    () => () => {
      parts.body.dispose()
      parts.roof.dispose()
      parts.window.dispose()
    },
    [parts],
  )

  const walls = celMaterial({ color: district.color })
  const roof = celMaterial({ color: roofColor(district.color) })
  const lit = glowMaterial(landmark.window)
  const windowY = wall * WINDOW.at
  const windowZ = DEPTH / 2 + WINDOW.depth / 4

  return (
    <group>
      <Inked geometry={parts.body} material={walls} size={[WIDTH, wall, DEPTH]} position={[0, wall / 2, 0]} />
      <Inked
        geometry={parts.roof}
        material={roof}
        size={[parts.roofSide, ROOF.height, parts.roofSide]}
        position={[0, wall + ROOF.height / 2, 0]}
        rotation={[0, Math.PI / 4, 0]}
      />
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          geometry={parts.window}
          material={lit}
          position={[side * WINDOW.apart, windowY, windowZ]}
          dispose={null}
        />
      ))}
    </group>
  )
}
