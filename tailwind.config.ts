import type { Config } from 'tailwindcss'

/**
 * Design tokens at the Tailwind layer. The tiny planet's colours (ink, muted,
 * on-ink, glass, edge, line, accent) resolve per theme through the CSS
 * variables in globals.css, so components never carry a raw hex.
 *
 * The legacy block further down belongs to the retired "house" site and goes
 * with it in Task 10.
 */

// --accent is a plain colour, so opacity modifiers (bg-accent/40) are done
// with color-mix. Tailwind swaps <alpha-value> for the modifier, or 1.
const accent = 'color-mix(in srgb, var(--accent) calc(<alpha-value> * 100%), transparent)'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './content/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Planet tokens, per theme (see globals.css).
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        'on-ink': 'var(--on-ink)',
        glass: 'var(--glass)',
        edge: 'var(--edge)',
        line: 'var(--line)',
        accent,
        // LEGACY (retired house site): raw palette.
        blackberry: '#12121C',
        cream: '#E9D5BD',
        terracotta: {
          700: '#771606',
          600: '#A62E1A',
          500: '#BF4D3A',
          300: '#D87F63', // derived — dark-mode accent TEXT (6.32:1 on blackberry)
        },
        // LEGACY semantic colours, theme-aware (resolved in globals.css)
        surface: 'rgb(var(--surface) / <alpha-value>)',
        'surface-raised': 'rgb(var(--surface-raised) / <alpha-value>)',
        fg: 'rgb(var(--fg) / <alpha-value>)',
        'fg-muted': 'rgb(var(--fg-muted) / <alpha-value>)',
        'accent-strong': 'rgb(var(--accent-strong) / <alpha-value>)',
        rule: 'rgb(var(--rule) / <alpha-value>)',
        fill: 'rgb(var(--fill) / <alpha-value>)',
        'fill-fg': 'rgb(var(--fill-fg) / <alpha-value>)',
        decor: 'rgb(var(--decor) / <alpha-value>)',
        // Sticky-note palette — see the note in globals.css.
        'note-1': 'rgb(var(--note-1) / <alpha-value>)',
        'note-2': 'rgb(var(--note-2) / <alpha-value>)',
        'note-3': 'rgb(var(--note-3) / <alpha-value>)',
        'note-4': 'rgb(var(--note-4) / <alpha-value>)',
        'note-5': 'rgb(var(--note-5) / <alpha-value>)',
        'note-6': 'rgb(var(--note-6) / <alpha-value>)',
        'note-ink': 'rgb(var(--note-ink) / <alpha-value>)',
        'book-1': 'rgb(var(--book-1) / <alpha-value>)',
        'book-2': 'rgb(var(--book-2) / <alpha-value>)',
        'book-3': 'rgb(var(--book-3) / <alpha-value>)',
        'book-4': 'rgb(var(--book-4) / <alpha-value>)',
        'book-5': 'rgb(var(--book-5) / <alpha-value>)',
        'book-6': 'rgb(var(--book-6) / <alpha-value>)',
        'book-foil': 'rgb(var(--book-foil) / <alpha-value>)',
        card: 'rgb(var(--card) / <alpha-value>)',
        'card-ink': 'rgb(var(--card-ink) / <alpha-value>)',
        'card-rule': 'rgb(var(--card-rule) / <alpha-value>)',
        'card-margin': 'rgb(var(--card-margin) / <alpha-value>)',
        'card-error': 'rgb(var(--card-error) / <alpha-value>)',
      },
      fontFamily: {
        // Wired by next/font in app/layout.tsx -> CSS variables
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
        // LEGACY names, kept resolving until the house site is deleted.
        serif: ['var(--font-display)', 'system-ui', 'sans-serif'],
        gyg: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sac: ['var(--font-display)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Fluid scale (clamp)
        label: ['0.8125rem', { lineHeight: '1.2', letterSpacing: '0.12em' }],
        'fluid-hero': ['clamp(2.75rem, 7vw, 6rem)', { lineHeight: '1.02' }],
        'fluid-h2': ['clamp(2rem, 4vw, 3.25rem)', { lineHeight: '1.08' }],
        'fluid-stat': ['clamp(2.25rem, 3.5vw, 3.25rem)', { lineHeight: '1' }],
        'fluid-quote': ['clamp(1.75rem, 4vw, 3rem)', { lineHeight: '1.25' }],
      },
      maxWidth: {
        prose: '68ch',
      },
      ringColor: {
        focus: accent,
      },
      keyframes: {
        'grow-bar': { from: { transform: 'scaleY(0)' }, to: { transform: 'scaleY(1)' } },
      },
      animation: {
        'grow-bar': 'grow-bar 1.2s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.16, 1, 0.3, 1)',
        'in-out': 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
    },
  },
  plugins: [],
}

export default config
