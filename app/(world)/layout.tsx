import { Frame } from '@/components/hud/Frame'
import { SkyBackdrop } from '@/components/hud/SkyBackdrop'

/**
 * The planet's pages. The theme provider is in the root layout. The canvas
 * mounts here in Task 11, between the sky and the frame.
 */
export default function WorldLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-ink">
      <a
        href="#main"
        className="glass fixed left-3 top-3 z-[100] -translate-y-[200%] px-4 py-2.5 font-semibold text-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <SkyBackdrop />
      <Frame />
      {children}
    </div>
  )
}
