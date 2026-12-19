import type { Principle } from './types'

/** Her three principles. Rewritten in her voice on 2026-12-18, at her request. */
export const principles: { eyebrow: string; heading: string; items: Principle[] } = {
  eyebrow: 'How I work',
  heading: 'Three things',
  // No lede. There was one, and it was a summary of the three principles
  // sitting directly beneath it — saying the same thing twice, badly.
  items: [
    {
      title: 'Keep moving',
      body: 'When I get stuck, I write. Real pencil, real paper, whatever’s in my head. Or I go find someone and talk it through. Once it’s out of my head, the block usually breaks.',
    },
    {
      title: 'Anything can change',
      body: 'I don’t buy “if it isn’t broke, don’t fix it.” There’s almost always a better way to do something. The real question is whether it’s the most important thing to work on right now. If it is, I’m happy to scrap what we have and start over.',
    },
    {
      title: 'AI is a tool',
      body: 'AI itself doesn’t worry me much. People using it greedily or carelessly do. I see it the way people once saw computers, the internet and Google: something really useful. In the hands of people who use it well and honestly, it helps them do more, and it doesn’t have to replace anyone.',
    },
  ],
}
