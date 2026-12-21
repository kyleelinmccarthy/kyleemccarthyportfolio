import { Frame } from '@/components/hud/Frame'
import { SkyBackdrop } from '@/components/hud/SkyBackdrop'
import { NotFoundSwitch } from '@/components/NotFoundSwitch'
import { ClassicNotFound } from '@/components/classic/ClassicNotFound'
import { ClassicShell } from '@/components/classic/ClassicShell'
import PlaceNotFound from './(world)/places/[id]/not-found'

/**
 * Next renders an unmatched URL (including an unknown place, since the place
 * route has dynamicParams off) with this file, not with the route segment's own
 * not-found, and outside any route group's layout. So the planet's version brings
 * the sky and frame itself, and the classic version brings its own shell.
 * NotFoundSwitch picks by address.
 */
export default function NotFound() {
  return (
    <NotFoundSwitch
      planet={
        <div className="text-ink">
          <SkyBackdrop />
          <Frame />
          <PlaceNotFound />
        </div>
      }
      classic={
        <ClassicShell>
          <ClassicNotFound />
        </ClassicShell>
      }
    />
  )
}
