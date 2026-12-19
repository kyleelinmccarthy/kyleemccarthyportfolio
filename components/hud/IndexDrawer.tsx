'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { site } from '@/content/site'

interface IndexDrawerValue {
  open: boolean
  setOpen(open: boolean): void
  /** Close the drawer and hand focus back to the control that opens it, whichever is showing. */
  dismiss(): void
  /** An opener says where focus goes back to when the drawer closes; returns its unregistering. */
  register(target: FocusTarget): () => void
}

/** Where focus goes back to: an opener's own button, or (for one inside a menu that has closed) the menu's. */
type FocusTarget = () => HTMLElement | null

/** Whether an element is laid out (not inside something hidden at this width, nor a closed menu). */
const shown = (el: HTMLElement) => el.getClientRects().length > 0

// Outside a provider the index is just a list in the page: closed, and inert.
const fallback: IndexDrawerValue = {
  open: false,
  setOpen() {},
  dismiss() {},
  register: () => () => {},
}

const IndexDrawerContext = createContext<IndexDrawerValue>(fallback)

const isIndexHash = () => window.location.hash === '#index'

/** Holds whether the index drawer is open, and opens it for `#index` in the URL. */
export function IndexDrawerProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  // In the order the openers mounted: the header's own button before the one in the phone's menu.
  const targets = useRef(new Set<FocusTarget>())

  useEffect(() => {
    if (isIndexHash()) setOpen(true)
    const onHash = () => {
      if (isIndexHash()) setOpen(true)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const dismiss = useCallback(() => {
    setOpen(false)
    for (const target of targets.current) {
      const el = target()
      if (el && shown(el)) return el.focus()
    }
  }, [])

  const register = useCallback((target: FocusTarget) => {
    targets.current.add(target)
    return () => {
      targets.current.delete(target)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, dismiss])

  const value = useMemo(() => ({ open, setOpen, dismiss, register }), [open, dismiss, register])
  return <IndexDrawerContext.Provider value={value}>{children}</IndexDrawerContext.Provider>
}

export function useIndexDrawer(): IndexDrawerValue {
  return useContext(IndexDrawerContext)
}

/**
 * The header's control for the list of every place (`site.indexLabel`), on the home page. One inside a menu passes
 * `returnFocus`: the menu has closed by the time the drawer does, so focus goes back to the menu's own button.
 */
export function IndexButton({ className = '', returnFocus }: { className?: string; returnFocus?: FocusTarget }) {
  const { open, setOpen, register } = useIndexDrawer()
  const self = useRef<HTMLButtonElement>(null)
  const back = useRef(returnFocus)
  back.current = returnFocus
  useEffect(() => register(() => (back.current ? back.current() : self.current)), [register])
  return (
    <button
      ref={self}
      type="button"
      aria-expanded={open}
      aria-controls="index"
      onClick={() => setOpen(!open)}
      className={className}
    >
      {site.indexLabel}
    </button>
  )
}
