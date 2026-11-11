'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Canvas, useFrame } from '@react-three/fiber'
import type { District, Place } from '@/content/types'
import { Hint } from '@/components/hud/Hint'
import { Labels } from '@/components/hud/Labels'
import { useTheme } from '@/components/hud/ThemeProvider'
import { DOWNGRADE_SAMPLES, renderScale, shouldDowngrade, type Quality } from '@/lib/world/quality'
import { districtFromSearch, placeHref, placeIdFromPath } from '@/lib/world/route'
import { Ambient } from './Ambient'
import { CameraRig, type RigReport } from './CameraRig'
import { Clouds } from './Clouds'
import { Effects } from './Effects'
import { LabelProjector } from './LabelProjector'
import { Lights } from './Lights'
import { LookDriver } from './LookDriver'
import { DrawOnResize } from './DrawOnResize'
import { disposeMaterials } from './materials'
import { NightSky } from './NightSky'
import { Places } from './Places'
import { Planet } from './Planet'
import { Scatter } from './Scatter'
import { SkyDome } from './SkyDome'

export interface WorldProps {
  districts: District[]
  places: Place[]
  quality: Quality
  reducedMotion: boolean
}

interface WorldCanvasProps extends WorldProps {
  /** The first frame has been drawn. */
  onReady(): void
  /** The graphics context was lost; the picture should take over. */
  onFail(): void
}

/** The most pixels drawn per CSS pixel at each quality. */
const MAX_DPR: Record<Quality, number> = { high: 2, low: 1.25 }
/** A frame longer than this is a hidden tab or a stall, not a slow device. */
const PAUSE_SECONDS = 0.5
/** How long the hint takes to fade once the planet is touched, in milliseconds. */
const HINT_FADE_MS = 300

/** The hint under the planet: shown until the visitor first touches it, then fading, then gone for the visit. */
type HintState = 'shown' | 'fading' | 'gone'

/** Calls `onFrame` once, on the first frame. */
function FirstFrame({ onFrame }: { onFrame(): void }) {
  const done = useRef(false)
  useFrame(() => {
    if (done.current) return
    done.current = true
    onFrame()
  })
  return null
}

/** Keeps the last two seconds of frame times and calls `onSlow` once they run long. */
function FrameWatch({ onSlow }: { onSlow(): void }) {
  const samples = useRef<number[]>([])
  useFrame((_, delta) => {
    if (delta > PAUSE_SECONDS) return
    const ms = samples.current
    ms.push(delta * 1000)
    if (ms.length > DOWNGRADE_SAMPLES) ms.shift()
    if (shouldDowngrade(ms)) {
      ms.length = 0
      onSlow()
    }
  })
  return null
}

/**
 * The 3D world behind the page. React context does not cross into the
 * canvas, so the theme, the route and the router are read here and handed in
 * as props. It stays hidden until its first frame is drawn, and drops to low
 * quality for good if frames run long. Its wrapper reports what the camera
 * rig is doing as `data-rig-mode`, `data-rig-target` and `data-rig-autorotate`.
 *
 * Once drawn, it also puts the map labels and the hint over the page. They are
 * HTML, outside the canvas (whose wrapper is hidden from assistive technology),
 * at the end of the body so they come after the page's own content in the tab
 * order. The canvas pins the labels to the planet (`LabelProjector`).
 */
export function WorldCanvas({ districts, places, quality: initialQuality, reducedMotion, onReady, onFail }: WorldCanvasProps) {
  const { look } = useTheme()
  const router = useRouter()
  const placeId = placeIdFromPath(usePathname())
  const search = useSearchParams()
  const district = placeId === null ? districtFromSearch(search.toString()) : null
  const [quality, setQuality] = useState(initialQuality)
  // A test hook, read once: the e2e tests set `window.__worldRenderScale` to draw fewer pixels in software rendering.
  // Below 1 it scales the capped pixel ratio itself (a range cannot go under a screen's own ratio of 1).
  const [scale] = useState(() => renderScale(typeof window === 'undefined' ? undefined : window.__worldRenderScale))
  const [drawn, setDrawn] = useState(false)
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null)
  const [hint, setHint] = useState<HintState>('shown')
  const wrapper = useRef<HTMLDivElement>(null)
  // What the rig last reported, for the labels, which fade while it flies.
  const rigNow = useRef<RigReport | null>(null)

  const leave = useCallback(() => router.push('/'), [router])
  const visit = useCallback(
    (id: string) => {
      if (id !== placeId) router.push(placeHref(id))
    },
    [router, placeId],
  )
  // Written straight to the element: the rig reports only on a change, and the page need not re-render.
  const report = useCallback((next: RigReport) => {
    rigNow.current = next
    const el = wrapper.current
    if (!el) return
    el.dataset.rigMode = next.mode
    el.dataset.rigTarget = next.target ?? ''
    el.dataset.rigAutorotate = String(next.autoRotate)
  }, [])

  useEffect(() => {
    if (!canvas) return
    const lost = () => onFail()
    canvas.addEventListener('webglcontextlost', lost)
    return () => canvas.removeEventListener('webglcontextlost', lost)
  }, [canvas, onFail])

  // The first touch of the planet, a drag or a scroll, sends the hint away.
  useEffect(() => {
    if (!canvas) return
    const touched = () => setHint((now) => (now === 'shown' ? 'fading' : now))
    canvas.addEventListener('pointerdown', touched)
    canvas.addEventListener('wheel', touched, { passive: true })
    return () => {
      canvas.removeEventListener('pointerdown', touched)
      canvas.removeEventListener('wheel', touched)
    }
  }, [canvas])
  useEffect(() => {
    if (hint !== 'fading') return
    const id = window.setTimeout(() => setHint('gone'), HINT_FADE_MS)
    return () => window.clearTimeout(id)
  }, [hint])

  // The shared materials outlive any one mesh; they go when the world does.
  useEffect(() => disposeMaterials, [])

  return (
    <>
      <div ref={wrapper} aria-hidden className="fixed inset-0 z-[1]" style={{ visibility: drawn ? 'visible' : 'hidden' }}>
        <Canvas
          dpr={scale === 1 ? [1, MAX_DPR[quality]] : Math.min(window.devicePixelRatio, MAX_DPR[quality]) * scale}
          flat
          // The sky covers every pixel, so the canvas is opaque. Multisampling is the bloom target's job at high quality.
          gl={{ alpha: false, antialias: initialQuality === 'low' }}
          camera={{ fov: 35, near: 0.05, far: 300 }}
          onCreated={({ gl }) => setCanvas(gl.domElement)}
        >
          <FirstFrame
            onFrame={() => {
              setDrawn(true)
              onReady()
            }}
          />
          <DrawOnResize />
          {quality === 'high' ? <FrameWatch onSlow={() => setQuality('low')} /> : null}
          <LookDriver look={look} placeOpen={placeId !== null} reducedMotion={reducedMotion} />
          <CameraRig
            placeId={placeId}
            district={district}
            places={places}
            districts={districts}
            reducedMotion={reducedMotion}
            onLeave={leave}
            onReport={report}
          />
          <LabelProjector places={places} districts={districts} placeId={placeId} rig={rigNow} />
          <Lights />
          <SkyDome night={look === 'night'} reducedMotion={reducedMotion} />
          <NightSky quality={quality} />
          <Clouds quality={quality} />
          <Planet districts={districts} quality={quality} />
          <Scatter districts={districts} places={places} quality={quality} />
          <Ambient districts={districts} quality={quality} />
          <Places places={places} districts={districts} onVisit={visit} />
          {quality === 'high' ? <Effects /> : null}
        </Canvas>
      </div>
      {drawn
        ? createPortal(
            <>
              <Labels districts={districts} places={places} />
              {placeId === null && hint !== 'gone' ? <Hint fading={hint === 'fading'} /> : null}
            </>,
            document.body,
          )
        : null}
    </>
  )
}
