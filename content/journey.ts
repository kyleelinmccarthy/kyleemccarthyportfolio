import { about, build, lead } from './about'

/**
 * The retired scroll-driven journey. The prose now lives in about.ts; this
 * file only keeps the old site compiling until it is deleted.
 */
export const journey = {
  about,
  lead,
  build,
  // The closing scene. It used to be a hiring-funnel close ("Let's get to work")
  // on a site that is a showcase — so it now points at the work instead of
  // asking for a meeting, and the door sits directly beneath it.
  // Reached by "Send me a letter", so it is not the place to sell the work
  // again — the person is already here and already interested. No body
  // either: contact.body says the same thing better, and said it twice on
  // the same screen.
  talk: {
    heading: 'Drop me a line.',
  },
} as const
