'use client'

import { useEffect, useMemo } from 'react'
import { BoxGeometry, Color, IcosahedronGeometry, InstancedMesh, Matrix4, Quaternion, Vector3, type BufferGeometry } from 'three'
import type { District, Place } from '@/content/types'
import { surfaceFrame } from '@/lib/world/geo'
import type { Quality } from '@/lib/world/quality'
import { SCATTER_SEEDS, scatterBlocks, scatterTrees, type Scattered } from '@/lib/world/scatter'
import { heightAt } from '@/lib/world/terrain'
import { celMaterial, outlineMaterial } from './materials'

/** A tree is a round canopy; a block is a box. Sizes are the unit shape's, in world units, from the look test. */
const TREE_RADIUS = 0.016
const TREE_DETAIL = 2
const BLOCK_SIZE = { width: 0.026, height: 0.024 }
/** How much bigger than its shape the thin outline shell is, as an addition to the shape's scale. */
const OUTLINE = 0.04
/** At low quality only the first half of the trees are drawn. */
const LOW_TREE_SHARE = 0.5

/** The body and the outline shell of one kind of shape, both instanced over the same places. */
interface Layer {
  body: InstancedMesh
  shell: InstancedMesh
}

/**
 * Stands `items` on the ground as one instanced mesh with its colours, plus a
 * second instanced copy of the same geometry grown by `OUTLINE` and drawn on its
 * back faces: the thin dark outline. Each stands on the ground (local +Y along
 * the surface normal), its middle `lift` above the height of the land there.
 * The materials are the shared ones (`celMaterial`, `outlineMaterial`); the
 * meshes are primitives, which react-three-fiber never disposes of.
 */
function layer(geometry: BufferGeometry, items: Scattered[], districts: District[]): Layer {
  const body = new InstancedMesh(geometry, celMaterial({}), items.length)
  const shell = new InstancedMesh(geometry, outlineMaterial, items.length)
  const matrix = new Matrix4()
  const turn = new Quaternion()
  const position = new Vector3()
  const scale = new Vector3()
  const colour = new Color()
  items.forEach((item, i) => {
    const { up, south, east } = surfaceFrame(item.dir)
    turn.setFromRotationMatrix(matrix.makeBasis(east, up, south))
    position.copy(item.dir).multiplyScalar(1 + heightAt(item.dir, districts) + item.lift)
    body.setMatrixAt(i, matrix.compose(position, turn, scale.fromArray(item.scale)))
    body.setColorAt(i, colour.set(item.color))
    shell.setMatrixAt(i, matrix.compose(position, turn, scale.fromArray(item.scale).addScalar(OUTLINE)))
  })
  body.instanceMatrix.needsUpdate = true
  shell.instanceMatrix.needsUpdate = true
  return { body, shell }
}

/**
 * The planet's trees and city blocks, from the look test: 210 round canopies
 * on every island but the city (pink blossom round The Studio and Home), and
 * tidy blocks in a grid across The Works with a few low ones elsewhere. Each is
 * one instanced mesh with its own colours through the cel material and a thin
 * instanced outline. At low quality only half the trees are drawn. Nothing here
 * moves.
 */
export function Scatter({ districts, places, quality }: { districts: District[]; places: Place[]; quality: Quality }) {
  const treeLayout = useMemo(() => scatterTrees(SCATTER_SEEDS.trees, districts, places), [districts, places])
  const blockLayout = useMemo(() => scatterBlocks(SCATTER_SEEDS.blocks, districts, places), [districts, places])

  const geometry = useMemo(
    () => ({
      tree: new IcosahedronGeometry(TREE_RADIUS, TREE_DETAIL),
      block: new BoxGeometry(BLOCK_SIZE.width, BLOCK_SIZE.height, BLOCK_SIZE.width),
    }),
    [],
  )
  useEffect(
    () => () => {
      geometry.tree.dispose()
      geometry.block.dispose()
    },
    [geometry],
  )

  const trees = useMemo(() => {
    const drawn = quality === 'high' ? treeLayout : treeLayout.slice(0, Math.floor(treeLayout.length * LOW_TREE_SHARE))
    return layer(geometry.tree, drawn, districts)
  }, [geometry, treeLayout, quality, districts])
  const blocks = useMemo(() => layer(geometry.block, blockLayout, districts), [geometry, blockLayout, districts])

  // Frees the instance buffers; the geometry and the shared materials are freed elsewhere.
  useEffect(
    () => () => {
      trees.body.dispose()
      trees.shell.dispose()
    },
    [trees],
  )
  useEffect(
    () => () => {
      blocks.body.dispose()
      blocks.shell.dispose()
    },
    [blocks],
  )

  return (
    <>
      <primitive object={trees.body} />
      <primitive object={trees.shell} />
      <primitive object={blocks.body} />
      <primitive object={blocks.shell} />
    </>
  )
}
