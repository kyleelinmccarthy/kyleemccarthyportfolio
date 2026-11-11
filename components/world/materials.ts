import { BackSide, DataTexture, MeshBasicMaterial, MeshToonMaterial, NearestFilter, RedFormat } from 'three'
import type { Material, Texture, WebGLProgramParametersWithUniforms } from 'three'
import { terrain } from '@/content/sky'
import { lookUniforms } from './lookUniforms'

/**
 * Value noise in GLSL: `h3` hashes a lattice point to [0, 1), `n3` is smooth
 * noise in [-1, 1]. The same functions as `noise3` in lib/world/rng.ts.
 */
export const NOISE_GLSL = /* glsl */ `
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z) * 2.0 - 1.0; }`

/**
 * Cel shading's light ramp: shadow up to half lit, one narrow half-tone band,
 * then full light. Sampled by the toon material at (n·l + 1) / 2.
 */
const gradient = new DataTexture(new Uint8Array([0, 0, 0, 0, 150, 255, 255, 255]), 8, 1, RedFormat)
gradient.minFilter = NearestFilter
gradient.magFilter = NearestFilter
gradient.needsUpdate = true

/*
 * A soft rim of sky light round every silhouette, in the look's rim colour.
 * The base of `pow` is kept above zero: a zero or negative base is undefined
 * in GLSL, and one NaN pixel is smeared across the screen by the bloom.
 */
const RIM_PARS = 'uniform vec3 uRim; uniform float uRimK;\n#include <common>'
const RIM_FRAGMENT = `float rimF = pow(max(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 0.0001), 2.6);
outgoingLight += uRim * rimF * uRimK;
#include <opaque_fragment>`

/*
 * Painted grass: crisp darker patches and a few sunlit ones over the vertex
 * colours, from noise on the model-space position so they stay put as the
 * planet turns. Both smoothsteps run low edge to high edge; reversed edges are
 * undefined in GLSL.
 */
const GRASS_VERTEX_PARS = 'varying vec3 vObj;\n#include <common>'
const GRASS_VERTEX = '#include <begin_vertex>\nvObj = position;'
const GRASS_FRAGMENT_PARS = `varying vec3 vObj;${NOISE_GLSL}\n`
const GRASS_FRAGMENT = `#include <color_fragment>
float pn = n3(vObj * 13.0) + 0.5 * n3(vObj * 31.0);
diffuseColor.rgb *= mix(vec3(0.83, 0.92, 0.9), vec3(1.0), smoothstep(0.0, 0.035, pn));
diffuseColor.rgb *= mix(vec3(1.0), vec3(1.07, 1.06, 0.94), smoothstep(0.52, 0.56, pn));`

/*
 * The landmark kit's painted edge light. Kit geometry carries a bevel weight
 * per vertex (1 on rounded edges, 0 on flat faces); where a bevel turns toward
 * the key light it is lifted part of the way to the look's lit colour, so
 * edges catch a soft highlight the way they are painted in anime backgrounds.
 * Lifting toward the lit colour, rather than adding to it, never takes a
 * surface past white, so the bloom is left to things that really shine.
 */
const EDGE_LIFT = 0.42
const EDGE_VERTEX_PARS = 'attribute float aBevel;\nvarying float vBevel;\n#include <common>'
const EDGE_VERTEX = '#include <begin_vertex>\nvBevel = aBevel;'
const EDGE_FRAGMENT_PARS = 'varying float vBevel;\nuniform vec3 uEdge;\n'
const EDGE_FRAGMENT = `#if NUM_DIR_LIGHTS > 0
float edgeFacing = smoothstep(0.05, 0.55, dot(normalize(normal), directionalLights[0].direction));
outgoingLight = mix(outgoingLight, max(outgoingLight, uEdge), clamp(vBevel, 0.0, 1.0) * edgeFacing * ${EDGE_LIFT.toFixed(2)});
#endif
`

/** `land` adds the painted grass; `kit` the painted edge light of the landmark kit's bevelled parts. */
export type CelVariant = 'default' | 'land' | 'kit'

const celCache = new Map<string, MeshToonMaterial>()
const glowCache = new Map<string, MeshBasicMaterial>()
const shellCache = new Map<number, MeshBasicMaterial>()

/** A new cel material, owned by whoever asked for it. */
function makeCel(opts: { color?: string; vertexColors?: boolean; map?: Texture }, variant: CelVariant): MeshToonMaterial {
  const material = new MeshToonMaterial({ gradientMap: gradient, vertexColors: opts.vertexColors ?? false, map: opts.map ?? null })
  if (opts.color !== undefined) material.color.set(opts.color)
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uRim = lookUniforms.colors.rim
    shader.uniforms.uRimK = lookUniforms.numbers.rimK
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', RIM_PARS)
      .replace('#include <opaque_fragment>', RIM_FRAGMENT)
    if (variant === 'land') {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', GRASS_VERTEX_PARS)
        .replace('#include <begin_vertex>', GRASS_VERTEX)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `${GRASS_FRAGMENT_PARS}#include <common>`)
        .replace('#include <color_fragment>', GRASS_FRAGMENT)
    }
    if (variant === 'kit') {
      shader.uniforms.uEdge = lookUniforms.colors.lit
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', EDGE_VERTEX_PARS)
        .replace('#include <begin_vertex>', EDGE_VERTEX)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `${EDGE_FRAGMENT_PARS}#include <common>`)
        .replace('#include <opaque_fragment>', `${EDGE_FRAGMENT}#include <opaque_fragment>`)
    }
  }
  material.customProgramCacheKey = () => `cel-${variant}`
  return material
}

/**
 * The look's cel material: two tones and a half-tone band under the ambient
 * shade and the key light, with a rim of sky light. `land` adds the painted
 * grass; `kit` the edge light on bevels. One material per (colour, vertex
 * colours, variant), shared by everything that asks for it.
 *
 * Shared means no mesh owns it. react-three-fiber disposes of what a mesh holds
 * when the mesh unmounts, so every mesh drawn with this, `outlineMaterial`,
 * `outlineShellMaterial` or `glowMaterial` passes `dispose={null}`; otherwise
 * one landmark leaving would free the material under all the others. The
 * materials are freed together by `disposeMaterials`, when the world goes.
 */
export function celMaterial(opts: { color?: string; vertexColors?: boolean }, variant: CelVariant = 'default'): MeshToonMaterial {
  const key = `${opts.color ?? ''}|${opts.vertexColors ? 'vertex' : ''}|${variant}`
  const cached = celCache.get(key)
  if (cached) return cached

  const material = makeCel(opts, variant)
  celCache.set(key, material)
  return material
}

/**
 * A cel material showing `map`, for a picture on a surface: it takes the
 * light like any painted surface. Not shared: the caller owns it and
 * disposes of it (and of the texture) when done.
 */
export function pictureMaterial(map: Texture): MeshToonMaterial {
  return makeCel({ map }, 'default')
}

/** Thin outlines: drawn on the back faces of a slightly larger copy, in dark indigo. */
export const outlineMaterial = new MeshBasicMaterial({ color: terrain.outline, side: BackSide })

/**
 * Thin outlines that keep one width however long, flat or hollow the part:
 * the part's own geometry drawn again on its back faces, every vertex pushed
 * `thickness` model units out along its normal. Needs a geometry whose normals
 * are continuous (rounded edges); a hard edge would open a crack in the line.
 * The mesh must not be scaled, or the width scales with it. One material per
 * thickness, shared like `celMaterial`.
 */
export function outlineShellMaterial(thickness: number): MeshBasicMaterial {
  const cached = shellCache.get(thickness)
  if (cached) return cached

  const material = new MeshBasicMaterial({ color: terrain.outline, side: BackSide })
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uThickness = { value: thickness }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', 'uniform float uThickness;\n#include <common>')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * uThickness;')
  }
  material.customProgramCacheKey = () => `outline-shell-${thickness}`
  shellCache.set(thickness, material)
  return material
}

/**
 * Unlit colour that brightens with the look's `glow`, so lamps and windows
 * shine harder as the light falls. One material per colour.
 */
export function glowMaterial(color: string): MeshBasicMaterial {
  const cached = glowCache.get(color)
  if (cached) return cached

  const material = new MeshBasicMaterial({ color })
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uGlow = lookUniforms.numbers.glow
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', 'uniform float uGlow;\n#include <common>')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= uGlow;')
  }
  material.customProgramCacheKey = () => 'glow'
  glowCache.set(color, material)
  return material
}

/**
 * Frees every shared material's GPU resources and empties the caches. For when
 * the world goes away; materials still held elsewhere would simply be
 * uploaded again on their next use.
 */
export function disposeMaterials(): void {
  const all: Material[] = [...celCache.values(), ...glowCache.values(), ...shellCache.values(), outlineMaterial]
  for (const material of all) material.dispose()
  celCache.clear()
  glowCache.clear()
  shellCache.clear()
  gradient.dispose()
}
