import type { Principle } from './types'

/**
 * Her work philosophy: three ideas, from her own originals, in plain words. Rewritten on 2026-12-21 at her request
 * (the place was "Three things" until then).
 */
export const principles: { eyebrow: string; heading: string; items: Principle[] } = {
  eyebrow: 'How I approach the job',
  heading: 'Work philosophy',
  items: [
    {
      title: 'Keep moving',
      body: 'When I’m stuck, I write down whatever I’m thinking with a pencil and paper, or I talk it through with someone. Getting it out of my head is usually what gets me going again.',
    },
    {
      title: 'Look for a better way',
      body: 'I don’t agree with “if it isn’t broke, don’t fix it.” Almost anything can be improved. Whether we change something depends on whether it’s the top priority right now. If it is, I’m comfortable replacing what we have.',
    },
    {
      title: 'Use AI as a tool',
      body: 'I don’t think AI itself is the problem. People using it greedily or carelessly are. Like computers and the internet before it, it’s a useful tool, and people who use it well and honestly can get more done without it replacing anyone.',
    },
  ],
}
