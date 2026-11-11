'use client'

import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { HalfFloatType, Vector2, WebGLRenderTarget } from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

/**
 * The look test's bloom: strength 0.36, radius 0.8, threshold 1.0. Only what is
 * brighter than white glows: the sun, the moon, stars, glints and lit windows.
 *
 * The look test ran three r160, whose bloom pass blended its result weighted by
 * its own alpha, and that alpha was 3 x strength, so the glow it showed was
 * 3 x strength² of the blur. The pass in the three this site uses adds
 * 3 x strength of the blur, unweighted. Passing 0.36² keeps the approved glow;
 * passing 0.36 would make it 2.8 times as bright.
 */
const LOOK_TEST_STRENGTH = 0.36
const BLOOM = { strength: LOOK_TEST_STRENGTH ** 2, radius: 0.8, threshold: 1.0 }

/**
 * The look test's post-processing: the scene into a half-float, 4x multisampled
 * target, a soft bloom over anything brighter than white, then OutputPass for
 * tone mapping and the conversion to sRGB. Taking over the frame at priority 1
 * stops the canvas drawing the scene a second time itself.
 */
export function Effects() {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)

  const passes = useMemo(() => {
    const target = new WebGLRenderTarget(2, 2, { type: HalfFloatType, samples: 4 })
    const composer = new EffectComposer(gl, target)
    const render = new RenderPass(scene, camera)
    const bloom = new UnrealBloomPass(new Vector2(2, 2), BLOOM.strength, BLOOM.radius, BLOOM.threshold)
    const output = new OutputPass()
    composer.addPass(render)
    composer.addPass(bloom)
    composer.addPass(output)
    return { composer, render, bloom, output }
  }, [gl, scene, camera])

  useEffect(() => {
    passes.composer.setPixelRatio(dpr)
    passes.composer.setSize(size.width, size.height)
  }, [passes, dpr, size.width, size.height])

  useEffect(
    () => () => {
      // The composer frees its two render targets; each pass frees its own targets and materials.
      passes.render.dispose()
      passes.bloom.dispose()
      passes.output.dispose()
      passes.composer.dispose()
    },
    [passes],
  )

  useFrame((_, delta) => passes.composer.render(delta), 1)

  return null
}
