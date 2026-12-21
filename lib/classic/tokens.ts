import type { DistrictId } from '@/content/types'

/**
 * The classic site's colours, "Planet night": the planet's night sky, a gold
 * accent, and each district's colour as the tint of its section. Night tints
 * are the planet's own district colours (content/world.ts). Day tints are
 * darkened versions of them, so they still read as the same district but reach
 * 4.5:1 on the page and on cards.
 *
 * `components/classic/classic.css` declares the same hex values as CSS
 * variables; a test keeps the two in step and checks every pairing for contrast.
 */
export interface ClassicPalette {
  bg: string
  surface: string
  raised: string
  ink: string
  muted: string
  gold: string
  /** Text on a gold button. */
  onGold: string
  tints: Record<DistrictId, string>
}

export const classicTokens: Record<'day' | 'night', ClassicPalette> = {
  night: {
    bg: '#070B22',
    surface: '#111845',
    raised: '#1A2260',
    ink: '#F2F0FF',
    muted: '#BAC1EE',
    gold: '#F2C14E',
    onGold: '#12163A',
    tints: { works: '#4C7DFF', frenzy: '#FF6FA3', hours: '#FF9B54', studio: '#8B6CFF', home: '#2EC4B6' },
  },
  day: {
    bg: '#F4F7FF',
    surface: '#FFFFFF',
    raised: '#EAF0FF',
    ink: '#16193A',
    muted: '#1E274B',
    gold: '#8A5A0B',
    onGold: '#FFFFFF',
    tints: { works: '#2F57D6', frenzy: '#C2185B', hours: '#A84B00', studio: '#6A4BD8', home: '#0A7A70' },
  },
}
