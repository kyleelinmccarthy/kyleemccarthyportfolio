/** Global site facts — single source of truth for metadata, JSON-LD, footer. */
export const site = {
  name: 'Kylee McCarthy',
  credential: 'MS',
  title: 'Kylee McCarthy — Technology Leader, Builder & Designer',
  shortTitle: 'Kylee McCarthy',
  // What a search result and a link preview show. Keep it in the same voice as
  // the landing headline — it used to be résumé statistics.
  description:
    'There’s always a better way, and I enjoy trying to find it. Kylee McCarthy — full-stack engineer with a design specialty. Benefits platforms, games, and art.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://kyleemccarthy.com',
  locale: 'en_US',
  location: 'Saratoga Springs, UT',
  jobTitle: 'Director of Technology Operations',
  // The line under the name on the home page.
  roleLine: 'Director of Technology Operations · Builder · Artist',
  email: 'kyleelinmccarthy@gmail.com',
  linkedin: 'https://www.linkedin.com/in/kylee-mccarthy-ms-706499123/',
  // The account that hosts this site's repository.
  github: 'https://github.com/kyleelinmccarthy',
  // The control that opens the list of every place, in the header.
  indexLabel: 'Navigation',
  // The control that starts the tour, in the header.
  tourLabel: 'Take the tour',
  resumePath: '/Kylee-McCarthy-Resume.pdf',
  portraitAlt: 'Portrait of Kylee McCarthy',
} as const

export type Site = typeof site
