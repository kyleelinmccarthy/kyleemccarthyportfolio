'use client'

import { useLayoutEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { overviewDistance, orbitPose } from '@/lib/world/camera'
import { dirOf } from '@/lib/world/geo'

/** The view on arrival: a little north of the equator, just west of the meridian. */
const OVERVIEW_AT = { lat: 8, lon: -6 }

/**
 * Holds the camera still at the overview, looking at the centre, and pulls
 * back when the screen narrows. A stand-in until the camera rig takes over.
 */
export function OverviewCamera() {
  const camera = useThree((state) => state.camera)
  const aspect = useThree((state) => state.size.width / state.size.height)

  useLayoutEffect(() => {
    const pose = orbitPose(dirOf(OVERVIEW_AT), overviewDistance(aspect))
    camera.position.copy(pose.position)
    camera.quaternion.copy(pose.quaternion)
    camera.up.copy(pose.up)
    camera.updateMatrixWorld()
  }, [camera, aspect])

  return null
}
