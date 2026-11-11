import { artIntro, tattooIntro } from './art'
import { offTheClock } from './interests'

// Moved to art.ts; re-exported so the retired library still compiles.
export { artAlt, tattooAlt } from './art'

/** Prose for the standalone /room page — the personal side of the site. */
export const room = {
  intro: {
    // No eyebrow. "The other room" was a label for a room you are standing in.
    heading: 'Welcome to the library.',
    lede: 'The rest of the site is what I do for work. This is everything else — the apps I have built, the games I am making, some of my art, and a little of what the rest of my life looks like when I am not building, developing or drawing.',
  },
  projects: {
    heading: 'Built after hours',
    // No lede. The shelf is right underneath it and every book says what it is.
    hint: 'Pull one off the shelf.',
  },
  art: {
    heading: artIntro.heading,
    lede: artIntro.lede,
    hint: 'A volume per medium — take one down.',
  },
  tattoo: {
    heading: tattooIntro.heading,
    lede: tattooIntro.lede,
  },
  offTheClock,
  sayHi: {
    heading: 'Say hi',
    body: 'Games, art, books, tabletop, or anything tech. If any of this sounds fun, I want to hear from you — the mailbox works from in here too.',
  },
} as const
