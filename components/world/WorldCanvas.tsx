'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Canvas, useFrame } from '@react-three/fiber'
import type { District, Place } from '@/content/types'
import { useTheme } from '@/components/hud/ThemeProvider'
import { DOWNGRADE_SAMPLES, shouldDowngrade, type Quality } from '@/lib/world/quality'
import { placeIdFromPath } from '@/lib/world/route'
import { Effects } from './Effects'
import { Lights } from './Lights'
import { LookDriver } from './LookDriver'
import { disposeMaterials } from './materials'
import { OverviewCamera } from './OverviewCamera'
import { Planet } from './Planet'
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
 * canvas, so the theme and the route are read here and handed in as props.
 * It stays hidden until its first frame is drawn, and drops to low quality
 * for good if frames run long.
 */
export function WorldCanvas({ districts, quality: initialQuality, reducedMotion, onReady, onFail }: WorldCanvasProps) {
  const { look } = useTheme()
  const placeOpen = placeIdFromPath(usePathname()) !== null
  const [quality, setQuality] = useState(initialQuality)
  const [drawn, setDrawn] = useState(false)
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (!canvas) return
    const lost = () => onFail()
    canvas.addEventListener('webglcontextlost', lost)
    return () => canvas.removeEventListener('webglcontextlost', lost)
  }, [canvas, onFail])

  // The shared materials outlive any one mesh; they go when the world does.
  useEffect(() => disposeMaterials, [])

  return (
    <div aria-hidden className="fixed inset-0 z-[1]" style={{ visibility: drawn ? 'visible' : 'hidden' }}>
      <Canvas
        dpr={[1, MAX_DPR[quality]]}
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
        {quality === 'high' ? <FrameWatch onSlow={() => setQuality('low')} /> : null}
        <LookDriver look={look} placeOpen={placeOpen} reducedMotion={reducedMotion} />
        <OverviewCamera />
        <Lights />
        <SkyDome night={look === 'night'} reducedMotion={reducedMotion} />
        <Planet districts={districts} quality={quality} />
        {quality === 'high' ? <Effects /> : null}
      </Canvas>
    </div>
  )
}
