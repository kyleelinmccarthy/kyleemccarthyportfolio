'use client'

import type { Theme } from '@/lib/theme'
import { useTheme } from './ThemeProvider'

/** The HUD button's own look; a menu's item (`bare`) brings its own. */
const PLATE =
  'glass inline-flex items-center px-3 py-[8px] leading-none text-ink transition-transform hover:-translate-y-px'

/** A sun or a crescent moon, drawn in the button's own colour. */
function ThemeIcon({ theme }: { theme: Theme }) {
  return (
    <svg
      aria-hidden
      data-icon={theme}
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="inline-block align-middle"
    >
      {theme === 'day' ? (
        <>
          <circle cx="12" cy="12" r="4.2" fill="currentColor" />
          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5" />
        </>
      ) : (
        <path d="M20.5 14.2A8.6 8.6 0 0 1 9.8 3.5a8.6 8.6 0 1 0 10.7 10.7Z" fill="currentColor" />
      )}
    </svg>
  )
}

/** Shows the theme it will switch to: a moon by day, a sun at night. Its name, and its tooltip, say so in words. */
export function ThemeToggle({ className = '', bare = false }: { className?: string; bare?: boolean }) {
  const { theme, setTheme } = useTheme()
  const next = theme === 'day' ? 'night' : 'day'

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next}`}
      title={`Switch to ${next}`}
      className={bare ? className : `${PLATE} ${className}`}
    >
      <ThemeIcon theme={next} />
    </button>
  )
}
