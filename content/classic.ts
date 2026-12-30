import { profileSection } from '@/lib/profile'
import { site } from './site'
import type { DistrictId } from './types'

/**
 * The traditional site at /classic: which pages it has, which projects it
 * leads with, and the few lines of wording it adds on top of the planet's
 * content. Everything else (projects, résumé, art) is read from the same
 * content files the planet uses.
 */

export type ClassicPageId = 'home' | 'projects' | 'experience' | 'about' | 'art' | 'contact'

export interface ClassicPage {
  id: ClassicPageId
  /** The navigation label. */
  label: string
  path: string
  title: string
  description: string
  /** Where the same content lives on the planet. */
  planetHref: string
}

const experience = profileSection('experience')
const about = profileSection('about')
const contact = profileSection('contact')

/** DRAFT for Kylee's review */
export const classic = {
  basePath: '/classic',
  // In navigation order.
  pages: [
    {
      id: 'home',
      label: 'Home',
      path: '/classic',
      title: site.name,
      description: site.description,
      planetHref: '/',
    },
    {
      id: 'projects',
      label: 'Projects',
      path: '/classic/projects',
      title: 'Projects',
      description:
        'Everything Kylee McCarthy has built: benefits platforms and internal tools at work, indie games, and apps for her family.',
      planetHref: '/',
    },
    {
      id: 'experience',
      label: 'Experience',
      path: '/classic/experience',
      title: experience.title,
      description: experience.description,
      planetHref: '/experience',
    },
    {
      id: 'about',
      label: 'About',
      path: '/classic/about',
      title: about.title,
      description: about.description,
      planetHref: '/places/home',
    },
    {
      id: 'art',
      label: 'Art',
      path: '/classic/art',
      title: 'Art & design',
      description: 'Kylee McCarthy’s drawings, paintings and digital art, and the tattoo designs she has drawn for people.',
      planetHref: '/places/art',
    },
    {
      id: 'contact',
      label: 'Contact',
      path: '/classic/contact',
      title: contact.title,
      description:
        'Email, LinkedIn, GitHub and the résumé of Kylee McCarthy, in Saratoga Springs, UT, and a form that reaches her inbox.',
      planetHref: '/places/post',
    },
  ] as readonly ClassicPage[],
  // Project slugs shown on the home page, in order.
  featured: ['beacon', '403hq', 'aura', 'kingdoms-and-crowns', 'eliminated', 'dnd4noobs'] as readonly string[],
  // The districts the projects page groups by, in order.
  projectGroups: ['works', 'frenzy', 'hours'] as readonly DistrictId[],
  copy: {
    interactive: 'Interactive version',
    featured: 'Selected work',
    // Before a project's name on the link to its page: "Read about Beacon".
    readProject: 'Read about',
    allProjects: 'All projects',
    experience: 'Experience',
    fullHistory: 'Full work history',
    aboutTeaser: 'About me',
    artTeaser: 'Art & design',
    moreAbout: 'More about me',
    seeArt: 'See the art',
    projectsLede: 'Work I’ve built at National Benefit Services, games from my studio, and apps for my family.',
    previous: 'Previous',
    next: 'Next',
    backToProjects: 'All projects',
    moreProjects: 'More projects',
    menu: 'Menu',
    mainNav: 'Main',
    skipToContent: 'Skip to content',
    notFoundTitle: 'Nothing here',
    notFoundBody: 'That page doesn’t exist. The projects are all listed on one page.',
    formHeading: 'Send me a message',
    formSent: 'Sent. I’ll write back.',
  },
  copyOverrides: {
    aboutLede:
      'I’m Kylee McCarthy, Director of Technology Operations at National Benefit Services. I came to engineering from benefits administration, and I still write production code while running the department. Outside work I make art, write, and homeschool my kids.',
  },
  // The ways here from the planet: `button` names the control in its header and phone menu, on every page; the
  // sentence is the greeting's and the home page's, where only `link` is a link.
  entry: { button: 'Traditional site', before: 'Prefer a more traditional website? View that ', link: 'here', after: '.' },
  // The pop-up on the classic site that points back to the planet.
  returnPopup: {
    enabled: true,
    delayMs: 1500,
    storageKey: 'kym-classic-return-closed',
    text: 'Want the interactive version?',
    link: 'Explore the planet',
    close: 'Close',
  },
} as const
