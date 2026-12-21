import type { ReactNode } from 'react'
import { classic } from '@/content/classic'
import { ClassicFooter } from './ClassicFooter'
import { ClassicNav } from './ClassicNav'
import { ReturnPopup } from './ReturnPopup'
import './classic.css'

/**
 * The frame of every classic page: skip link, nav, <main>, footer and the
 * pop-up back to the planet. `data-site="classic"` sits on this root div (never
 * on <html>), which is what scopes the classic colours. The layout and the
 * classic 404 both use it.
 */
export function ClassicShell({ children }: { children: ReactNode }) {
  return (
    <div data-site="classic" className="flex min-h-screen flex-col font-sans">
      <a
        href="#main"
        className="fixed left-3 -top-24 z-[100] rounded-full bg-c-gold px-5 py-2.5 font-semibold text-c-on-gold focus:top-3"
      >
        {classic.copy.skipToContent}
      </a>
      <ClassicNav />
      <main id="main" className="flex-1">
        {children}
      </main>
      <ClassicFooter />
      <ReturnPopup />
    </div>
  )
}
