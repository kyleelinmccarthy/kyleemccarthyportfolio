import { SkyBackdrop } from '@/components/hud/SkyBackdrop'

/**
 * What stands where the canvas would be: before the 3D code arrives, without
 * WebGL, and after the canvas fails. For now it is the CSS sky; Task 18 adds a
 * picture of the planet.
 */
export function Poster() {
  return (
    <div data-testid="world-poster" aria-hidden className="fixed inset-0 z-0">
      <SkyBackdrop />
    </div>
  )
}
