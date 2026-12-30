import type { Project, ProjectStatus } from './types'

/** The fixed words around a project: its status, its passage labels and the link fallback. */
export const projectCopy = {
  status: {
    production: 'In production',
    releasing: 'Releasing',
    building: 'Building',
    beta: 'In beta',
    concept: 'Concept',
  } satisfies Record<ProjectStatus, string>,
  problem: 'Problem',
  built: 'What I Built',
  outcome: 'Outcome',
  sinceLaunch: 'Since Launch',
  visit: 'Visit',
} as const

/** The status line for a project: its own wording when it has one, else the word for its status. */
export function projectStatusLabel(project: Project): string {
  return project.statusLabel ?? projectCopy.status[project.status]
}

export const workIntro = {
  label: 'Work',
  heading: "What I've Built",
  subheading:
    'Fourteen enterprise platforms since 2023. I built ten of them myself while leading the twenty-person department that built the rest.',
} as const

export const projects: Project[] = [
  {
    slug: '403hq',
    name: '403HQ',
    descriptor: 'Retirement Plan Portal · Two Clients · About 10,000 Employees Each',
    status: 'production',
    headline: 'A retirement plan portal for two large employers, with about 10,000 employees each. Getting it production-ready in six weeks kept one of our biggest clients with us.',
    problem:
      'One of our biggest clients put their contract out for bid. Nothing on the market did what they needed, and we had six weeks to give them something ready for production.',
    built:
      'Two of us built the portal from scratch: five types of users, multi-factor sign-in, content the client can edit themselves, and the security a large employer expects. A second client asked for one, so a second copy now runs with their branding and plan rules.',
    outcome:
      'It was production-ready in six weeks, and we kept the client. Launch came a little later, on the client’s schedule and after a few rounds of testing between their team and ours. Both portals are live now, and the next client who asks for one starts from a working product.',
    links: [
      { url: 'https://uh403hq.nbsbenefits.com', label: 'UH portal', capture: 'hero' },
      { url: 'https://hidoe403hq.nbsbenefits.com', label: 'DoE portal', capture: 'hawaii-doe' },
    ],
    media: {
      hero: { src: '/media/403hq/hero.jpg', alt: 'The University of Hawaiʻi’s 403HQ home page, under the heading “403(b) Retirement Savings”' },
      gallery: [
        { src: '/media/403hq/hawaii-doe.jpg', alt: 'The same portal as the Hawaiʻi Department of Education has it, with the department’s seal' },
      ],
    },
    stack: ['.NET', 'C#', 'Azure', 'Entra External ID', 'Step-up MFA'],
    isPersonal: false,
  },
  {
    slug: 'aura',
    name: 'AURA',
    descriptor: 'Accessibility Toolbar · Runs on 15+ Sites',
    status: 'production',
    headline: 'An accessibility toolbar any of our websites can add with one line of code. It replaced a plugin we paid for per site.',
    problem:
      'We paid accessiBe $800 a year for each site. We had two sites then and more planned, so the cost would grow with every new one.',
    built:
      'A toolbar that loads from one script tag, whatever the site is built with. Visitors choose a profile, such as seizure safe, ADHD friendly or keyboard navigation, and the page changes to suit them.',
    outcome:
      'We cancelled accessiBe. AURA runs on more than 15 sites now, and adding another one costs nothing.',
    embedNote:
      'AURA lives inside other sites, so it has no page of its own. You can try it on 403HQ or the NBS website.',
    media: {
      hero: {
        src: '/media/aura/hero.jpg',
        alt: 'The National Benefit Services home page with the AURA accessibility panel open down the right side and the Cognitive Disability Profile switched on: the page’s headings, links and buttons are boxed and underlined, and its text is set in a plainer, more widely spaced font',
      },
    },
    stack: ['TypeScript', 'WCAG 2.1 AA'],
    isPersonal: false,
  },
  {
    slug: 'beacon',
    name: 'Beacon',
    descriptor: 'Engineering Operations Platform · Replaced Azure DevOps',
    status: 'production',
    headline: 'The app my department uses to plan, track and review its work. It replaced three separate tools and gave leadership one place to see what’s happening.',
    problem:
      'Our work was split across Azure DevOps, GitHub Enterprise and ServiceDesk Plus. People lost time switching between them, and leadership couldn’t see everything in one place.',
    built:
      'Beacon brings all three together. It covers planning before work starts, AI review of every pull request against our engineering standards, and scorecards built from those reviews. It also tracks our technology assets and what depends on what, scores compliance, collects SOC audit evidence for each project, and checks every site for ADA compliance.',
    outcome:
      'We dropped the Azure DevOps subscription, and the whole department works from one place. Code written with help from AI gets the same review as everything else.',
    sinceLaunch:
      'I still maintain it and add to it. Recent additions are cybersecurity and SOC audit tools for IT, roadmaps, project and asset management, and updates to the pull request pipeline.',
    media: {
      hero: {
        src: '/media/beacon/hero.jpg',
        alt: 'Beacon’s Lighthouse dashboard: active backlogs, GitHub and ServiceDesk project counts, and quick navigation',
      },
    },
    stack: ['.NET', 'Next.js', 'Azure', 'GitHub Actions', 'Claude'],
    isPersonal: false,
  },
  {
    slug: 'ruckus',
    name: 'Ruckus',
    descriptor: 'Team Engagement Platform · Eleven Multiplayer Games',
    status: 'production',
    headline: 'Eleven multiplayer games, plus live polls and quizzes, for team events at a fully remote company. It replaced a paid tool that hardly anyone used.',
    problem:
      'We’re a fully remote company, and we paid for AhaSlides. Few people used it, everyone shared one login, and the activities weren’t much fun.',
    built:
      'Eleven browser games with live polls and quizzes, running in real time over SignalR. Everyone signs in with their Microsoft work account. The first version took a few weeks.',
    outcome: 'We cancelled AhaSlides, more people take part, and nobody shares a login anymore.',
    sinceLaunch:
      'I still maintain it, and people ask for new games. A Halloween game and a Christmas game were each built, tested and released within two weeks of the request.',
    media: {
      hero: {
        src: '/media/ruckus/hero.jpg',
        alt: 'The Ruckus home screen: quick actions to start a game, poll, presentation or quiz, with the live lobby beneath',
      },
      gallery: [
        { src: '/media/ruckus/games.jpg', alt: 'The Ruckus games library' },
        { src: '/media/ruckus/presentation.jpg', alt: 'A live Ruckus presentation session' },
      ],
    },
    stack: ['.NET', 'SignalR', 'Entra ID'],
    isPersonal: false,
  },
  {
    slug: 'syncbridge',
    name: 'SyncBridge',
    descriptor: 'Technical Assessment · Used in Hiring',
    status: 'production',
    statusLabel: 'In use for hiring',
    headline: 'Our take-home assessment for engineering candidates: a small working codebase and one support ticket. It shows us how someone handles the kind of work we do every day.',
    problem:
      'We needed a better way to tell whether a candidate was ready for our day-to-day work: vague reports from users, code someone else wrote, and data that doesn’t behave.',
    built:
      'A small internal tool that syncs regional account exports into a CRM, built on our department’s project template. It comes with seeded data, a working web app and API, tests, and forty support tickets. Each candidate gets one ticket, written the way users really write them.',
    outcome:
      'Candidates don’t send a write-up. They walk us through their work on a call: what they found, what they changed and how they checked it. They’re welcome to use AI coding tools. We want to see how they work through the problem.',
    stack: ['.NET', 'Next.js', 'EF Core'],
    isPersonal: false,
  },
  {
    slug: 'nbs-website',
    name: 'NBS Website',
    descriptor: 'Company Website · 66 Pages',
    status: 'production',
    headline: 'Our company’s public website, rebuilt across all 66 pages. Marketing can now update it without waiting on a developer.',
    problem:
      'The old site ran on dated WordPress, didn’t match the product or the brand, and every text change needed a developer. Clients had been asking for a new site for years.',
    built:
      'A full rebuild in Next.js and .NET, organized around the three groups who use it: participants, plan sponsors and advisors. It has the content editor marketing had wanted for years, and a secure document upload built into the site.',
    outcome:
      'Marketing makes their own updates now, and visitors can upload documents without leaving the site. AURA runs here too, if you want to try it.',
    links: [{ url: 'https://www.nbsbenefits.com', capture: 'hero' }],
    media: {
      hero: { src: '/media/nbs-website/hero.jpg', alt: 'The rebuilt National Benefit Services home page' },
    },
    stack: ['Next.js', '.NET', 'Azure'],
    isPersonal: false,
  },
  {
    slug: 'paragon',
    name: 'Paragon',
    descriptor: 'Recordkeeping Platform · Replacing FIS Relius',
    status: 'building',
    headline: 'An in-house replacement for FIS Relius, the licensed recordkeeping system our plan administration runs on.',
    problem:
      'FIS Relius is a licensed vendor platform underneath our 403(b), 457 and FICA Alternative plan administration, and it’s being retired.',
    built:
      'A replacement with 616 endpoints and 194 entities. It shares the forms, upload and onboarding packages with our other apps, so none of that gets built twice.',
    media: {
      hero: { src: '/media/paragon/hero.jpg', alt: 'The Paragon recordkeeping platform' },
      gallery: [
        { src: '/media/paragon/login.jpg', alt: 'The Paragon sign-in screen' },
        { src: '/media/paragon/dashboard.jpg', alt: 'A Paragon dashboard after signing in' },
      ],
    },
    stack: ['.NET', 'EF Core', 'Azure SQL', 'Clean Architecture'],
    isPersonal: false,
  },
  {
    slug: 'onboarding',
    name: 'Onboarding',
    descriptor: 'Client Onboarding · Multi-Tenant Service',
    status: 'building',
    headline: 'One client onboarding service that all of our apps share, so the website and Paragon don’t each need their own.',
    problem:
      'The website and Paragon were each headed toward their own version of client onboarding.',
    built:
      'An onboarding service that handles many clients at once, published as a package any of our apps can use.',
    stack: ['.NET', 'Clean Architecture', 'Multi-tenancy'],
    isPersonal: false,
  },
  {
    slug: 'arc-modules',
    name: 'Arc Modules',
    descriptor: 'Plan Administration · Independently Deployable Services',
    status: 'building',
    headline: 'Plan administration split into small services that any of our apps can call.',
    problem:
      'FIS Relius, the licensed platform behind our non-ERISA plan administration, is being retired. Whatever replaces it has to serve every NBS app.',
    built:
      'Separate services for authorization, plan administration, a CRM connection to Dynamics, and a staff portal. Each one owns its own data, and any NBS app can reach them through one gateway. Every API contract is written and reviewed before the code, and the build fails if the code stops matching it.',
    stack: ['.NET', 'Next.js', 'Azure Service Bus', 'API Management', 'Dynamics 365'],
    isPersonal: false,
  },
  {
    slug: 'kingdoms-and-crowns',
    name: 'Kingdoms & Crowns',
    descriptor: 'Homeschool Planner · Built-In 3D Game',
    status: 'beta',
    headline: 'A homeschool planner I built for my kids. Finishing schoolwork earns time in a 3D game inside the app, which gives them a reason to stay on task.',
    problem:
      'Our homeschool plans were spread across curriculum websites and paper, and none of it was designed for the kids doing the work.',
    built:
      'It lays out a full week for each child. Parents set the subjects, link curriculum sites and add assignments. Kids work through them on a timer that carries across tabs and devices, and they earn rewards for staying on task. Finished work earns time in the Realm, a low-poly 3D world where each quest adds to the hero’s village, with a lost crown to win back.',
    outcome: 'In beta, invite-only.',
    links: [{ url: 'https://www.kingdomsandcrowns.com' }],
    media: {
      hero: { src: '/media/kingdoms-and-crowns/hero.jpg', alt: "A child's quest log listing today's lessons with start timers and XP rewards" },
      gallery: [
        {
          src: '/media/kingdoms-and-crowns/marketing.jpg',
          alt: 'The Kingdoms & Crowns marketing site: “Be the Hero of Homeschool” over a mountain sunrise, with the three-step explainer beneath',
        },
        {
          src: '/media/kingdoms-and-crowns/realm-village.jpg',
          alt: 'The Realm, the low-poly 3D game inside Kingdoms & Crowns: the demo hero Emma stands on a path through a village of building plots and villagers, with her side quest, spell bar and map round the edges',
        },
        {
          src: '/media/kingdoms-and-crowns/realm-fields.jpg',
          alt: 'In the Realm, Emma walks up the village path under a wooden gateway, a quest marker by the well beside her and villagers at their plots on either side',
        },
        {
          src: '/media/kingdoms-and-crowns/realm-ride.jpg',
          alt: 'In the Realm, the demo hero Noah rides a horse by the village gateway, with villagers at their plots, a river beyond, and a prompt to talk to Miller Tessa',
        },
        { src: '/media/kingdoms-and-crowns/castle.jpg', alt: 'The castle screen, a student’s home base' },
        { src: '/media/kingdoms-and-crowns/tavern.jpg', alt: 'The tavern screen' },
        { src: '/media/kingdoms-and-crowns/trophies.jpg', alt: 'Earned trophies and achievements' },
        { src: '/media/kingdoms-and-crowns/ranks.jpg', alt: 'The ranks screen showing progression tiers' },
        { src: '/media/kingdoms-and-crowns/quest-giver.jpg', alt: 'The parent quest-giver, where assignments are created' },
        { src: '/media/kingdoms-and-crowns/hall-of-legends.jpg', alt: 'The hall of legends, a parent view of each child’s progress' },
      ],
    },
    stack: ['Next.js', 'three.js', 'react-three-fiber', 'Drizzle', 'Turso', 'Vercel'],
    isPersonal: true,
  },
  {
    slug: 'eliminated',
    name: 'Eliminated',
    descriptor: 'Party Game · 4–16 Players · Unity',
    status: 'building',
    statusLabel: 'Coming soon to Steam',
    headline: 'A wholesome party game where everyone dies.',
    problem: 'I wanted to find out whether I could build a game end to end on my own.',
    built:
      'Childhood playground games with elimination-show stakes, run by a sinister Game Master. Nine games for four to sixteen players: solo against bots, on the couch, or online. Lose, and you are neatly boxed up with a little pink bow.',
    media: {
      hero: {
        src: '/media/eliminated/hero.jpg',
        alt: 'The Eliminated Steam capsule: the pink Eliminated logo over a sunny sandy court, where a clown, a capybara with an orange on its head, a fox, a donut and a gift box stand before a giant doll-like Game Master whose eyes cast a pink beam',
      },
      gallery: [
        {
          src: '/media/eliminated/red-light.jpg',
          alt: 'A round of Red Light: the pink-clad Game Master stands small under a bare tree at the far end of a sandy court, while a fox under two stacked gift boxes and a player in a wide-brimmed hat stand at the near end, another gift box beside them',
        },
        {
          src: '/media/eliminated/glass-bridge.jpg',
          alt: 'Glass Bridge: eight characters, among them a witch, a cowboy and a fox, seen from behind on a platform at the start of two parallel lanes of glass panels over a dark void',
        },
        {
          src: '/media/eliminated/keepy-uppy.jpg',
          alt: 'Keepy Uppy: players on a pink striped floor each have a balloon tied to them, seen from above',
        },
        {
          src: '/media/eliminated/mingle.jpg',
          alt: 'Mingle: players spread around a pink and white carousel-tent ring in the middle of a large circular floor, seen from above',
        },
        {
          src: '/media/eliminated/musical-chairs.jpg',
          alt: 'Musical Chairs: players spread over a pink striped arena seen from above, round a ring of green fencing with small wooden chairs inside it',
        },
        {
          src: '/media/eliminated/prop-hunt.jpg',
          alt: 'Prop Hunt: a purple-lit playground at night with swing sets, hedges, trees and teddy bears scattered about, and a small yellow duck and a grey cat among the props',
        },
        {
          src: '/media/eliminated/simon-says.jpg',
          alt: 'Simon Says: the Game Master stands behind a row of five command tiles while a witch, a clown and a fox stand on a pink striped floor',
        },
        {
          src: '/media/eliminated/tag.jpg',
          alt: 'Tag: a snowy arena of low-poly ice peaks and ice blocks, with a cluster of players including a witch, a fox and a cow, and a pale blue player off to one side',
        },
        {
          src: '/media/eliminated/tug-of-war.jpg',
          alt: 'Tug of War: two teams on pink and blue platforms hold either end of a rope that stretches across a dark arena, seen from behind the pink team',
        },
      ],
    },
    stack: ['Unity 6', 'C#'],
    isPersonal: true,
  },
  {
    slug: 'eliminated-site',
    name: 'Eliminated — the website',
    descriptor: 'Marketing Site · Press Kit',
    status: 'production',
    headline: 'The front door for the game.',
    built:
      'A single page covering the games, the powerups, the players and the screenshots, with a downloadable press kit. A static Astro site on Cloudflare with a strict content security policy and no cookies or trackers.',
    links: [{ url: 'https://eliminatedgame.com/', capture: 'hero' }],
    media: {
      hero: {
        src: '/media/eliminated-site/hero.jpg',
        alt: 'The Eliminated website: the pink logo and the line “A wholesome party game where everyone dies.” over a close-up of the game’s characters and the doll-like Game Master, with a “Coming soon to Steam” button and tags for 2–8 players, solo with bots, couch co-op, online and controller plus keyboard',
      },
    },
    stack: ['Astro', 'TypeScript', 'Cloudflare'],
    isPersonal: true,
  },
  {
    slug: 'jimothy-and-pidge',
    name: 'Jimothy & Pidge: Shenanigans in Seattle',
    descriptor: '3D Collect-a-thon Platformer · Unity',
    status: 'building',
    statusLabel: 'In development',
    headline: 'A round raccoon and his pigeon pal take Seattle back from the Terrible Trapper.',
    built:
      'A single-player 3D collect-a-thon in the spirit of the late-90s classics. Jimothy and Pidge free the caged Elder Raccoons, recover stolen treats and face Seattle-flavoured bosses. Every model, animation, shader and song in it is generated by code.',
    media: {
      hero: {
        src: '/media/jimothy-and-pidge/hero.jpg',
        size: [1232, 706],
        alt: 'Key art for Jimothy & Pidge: Shenanigans in Seattle: a fluffy round raccoon with a pigeon perched on its head stands by a green dumpster in front of a brick Seattle storefront, beside the hand-lettered title, with a small raccoon on the shop sign and a pigeon on the title banner',
      },
    },
    stack: ['Unity 6', 'URP', 'C#'],
    isPersonal: true,
  },
  {
    slug: 'tiny-frenzy-games',
    name: 'Tiny Frenzy Games',
    descriptor: 'Studio Site · One Dev',
    status: 'production',
    headline: 'One dev. All the frenzy.',
    built:
      'The home of my one-person game studio: both games, a mailing list for playtest invites, a contact form and a private admin with its own newsletter editor.',
    links: [{ url: 'https://tinyfrenzygames.com/', capture: 'hero' }],
    captureScheme: 'dark',
    media: {
      hero: {
        src: '/media/tiny-frenzy-games/hero.jpg',
        alt: 'The Tiny Frenzy Games home page in its dark theme: on black, a swirling galaxy-coloured tornado logo with a small cream creature swinging from it, the line “One dev. All the frenzy.” and a My Games button',
      },
    },
    stack: ['Next.js', 'Drizzle', 'Neon Postgres', 'Cloudflare Workers'],
    isPersonal: true,
  },
  {
    slug: 'ember-tattoo',
    name: 'Ember Tattoo & Piercing',
    descriptor: 'Studio Site · Booking, Artists, Gallery',
    status: 'production',
    headline: 'A website for my friend’s tattoo and piercing studio, with booking, artist profiles and a gallery the studio keeps up to date themselves.',
    problem:
      'A friend of mine owns a tattoo studio, and their old website didn’t show how good their work is.',
    built:
      'A new site with online booking, artist profiles, a gallery and aftercare instructions. Everything runs through a content editor, so the studio can update it without me.',
    outcome: 'I made it to help a friend’s business. They add new work and artists on their own now.',
    links: [{ url: 'https://ember-tattoo-web.vercel.app', capture: 'hero' }],
    media: { hero: { src: '/media/ember-tattoo/hero.jpg', alt: 'The Ember Tattoo & Piercing studio home page' } },
    stack: ['Next.js', 'CMS', 'Vercel'],
    isPersonal: true,
  },
  {
    slug: 'the-organizer',
    name: 'The Organizer',
    // DRAFT: Kylee's review
    descriptor: 'Household App · Budget, Chores, Meals & Garden',
    status: 'production',
    headline: 'One app for running our house: the budget, chores, meals, shopping and the garden.',
    problem:
      'We used to budget in Excel. Our paydays don’t follow the calendar month, and every budgeting app I tried assumed they did. The first version of this app was a budget planned by paycheck, and I called it The Budget.',
    built:
      'The budget is still in there, matching each expense to the paycheck that will cover it. Since then I’ve added a debt payoff calculator, a short daily chore list for each person, a pantry that suggests meals, shopping lists with deal alerts, a garden tracker and screen time schedules. The parts work together: garden jobs show up in chores, and what we pick goes into the pantry. The kids sign in with their own email and only see chores.',
    outcome:
      'We plan the money and the housework in one place now, and jobs like watering the plants turn up on someone’s list by themselves. You can try the public demo. All of its data is made up, and it resets every Monday.',
    links: [
      { url: 'https://the-organizer-demo.kyleelinmccarthy.workers.dev/login', label: 'Try the demo', capture: 'hero' },
    ],
    captureClick: 'Explore as Person 1',
    captureScheme: 'dark',
    media: {
      hero: {
        src: '/media/the-organizer/hero.jpg',
        alt: 'The Organizer’s demo in dark mode on its budget page: a timeline with one column per paycheck, each listing the bills that paycheck covers',
      },
      gallery: [
        { src: '/media/the-organizer/chores.jpg', alt: 'The Chores page: today’s short list for one person, with how long each job takes, and buttons for a low-energy day and for swapping a job' },
        { src: '/media/the-organizer/garden.jpg', alt: 'The Garden page: a cold-night warning, then the plants that are ready to pick, each with a button to log the harvest' },
        { src: '/media/the-organizer/meals.jpg', alt: 'The Meals page: a pantry list sorted by kind of food, with tabs for recipe ideas, saved recipes and a meal log' },
      ],
    },
    stack: ['Next.js', 'TypeScript', 'Cloudflare Workers', 'Turso', 'Drizzle', 'Workers AI'],
    isPersonal: true,
  },
  {
    slug: 'dnd4noobs',
    name: 'dnd4noobs',
    // DRAFT: Kylee's review
    descriptor: 'Learn-to-Play App · For New Players',
    status: 'beta',
    headline: 'Pip, a little goblin bard, teaches new players to play D&D.',
    problem:
      'My kids and some friends wanted to learn to play D&D, and the rulebook is a lot to hand someone on day one.',
    built:
      'A browser app where Pip helps on every page, the way each player learns best: show me, tell me, let me read, let me try. Players build a legal level-1 hero from the free 5e rules, then play practice adventures that teach checks, talking and turn-by-turn combat. Dungeon Masters can load a campaign pack so players only see the options that fit their game.',
    outcome: 'In beta, invite-only.',
    links: [{ url: 'https://dnd4noobs.com' }],
    stack: ['Next.js', 'Cloudflare Workers', 'D1', 'Drizzle', 'Better Auth', 'Stripe'],
    // DRAFT: Kylee's review
    media: {
      hero: {
        src: '/media/dnd4noobs/hero.jpg',
        alt: 'The dnd4noobs home page in dark mode: Pip, a green goblin bard in a purple hat with a lute, beside “Learn to play tabletop role-playing games.” and a Get started button, with cards for choosing to play or run the game below and a speech box where Pip offers a quick look around',
      },
      gallery: [
        {
          src: '/media/dnd4noobs/learn.jpg',
          alt: 'The “Meet the d20” lesson in dark mode: a short passage about a hero reaching for a ledge, and a Roll 1d20 button with the rolled number beneath it, with Pip in the corner',
        },
        {
          src: '/media/dnd4noobs/create.jpg',
          alt: 'The hero builder in dark mode on its Name step, with its rules and detail settings above, the first seven of nine steps ticked off and “Demo Player” typed as the hero name',
        },
        {
          src: '/media/dnd4noobs/adventure.jpg',
          alt: 'The practice adventure The Lost Lute in dark mode: Pip explains an ability check, a d20 roll plus the Perception bonus, above the elf druid Alyseira’s card; the story shows a trail of muddy prints running from the tavern’s fireplace to the kitchen door, with a Roll Wisdom (perception) button',
        },
      ],
    },
    isPersonal: true,
  },
]
