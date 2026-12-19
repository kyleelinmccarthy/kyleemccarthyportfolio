import type { Project } from './types'

export const workIntro = {
  label: 'Work',
  heading: "What I've Built",
  subheading:
    'Fourteen enterprise platforms since 2023, ten of them built by me, while leading the twenty-person department that ships the rest.',
} as const

export const projects: Project[] = [
  {
    slug: '403hq',
    name: '403HQ',
    descriptor: 'Client Portal · Two Deployments · ~10,000 Employees Each',
    status: 'production',
    headline: 'A big client put their contract out to bid, so I built them a portal in six weeks. They stayed.',
    problem:
      'One of our biggest clients put their contract out for bid. Nothing out there did what they needed, and we only had a few weeks to fix that.',
    built:
      'I built the portal from scratch: five kinds of users, multi-factor sign-in, content the client can update themselves, and the kind of security a big employer expects. Then a second client wanted one too, so I gave it their own branding, plan rules and tweaks.',
    outcome:
      'It was production-ready in six weeks, and we kept the client. Going live took a little longer, since it waited on the client’s schedule and a few rounds of testing between their team and ours. Both portals are live now, with about 10,000 employees each, and the next client who wants one gets a head start.',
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
    descriptor: 'Accessibility Toolbar · One Script Tag',
    status: 'production',
    headline: 'We were paying for an accessibility plugin on every site, so I built our own.',
    problem:
      'We paid accessiBe $800 a year for each site. We only had two sites back then, but more were coming, and the bill would grow with every one.',
    built:
      'AURA is an accessibility toolbar that works on any of our sites with one script tag. Visitors pick a profile, like seizure safe, ADHD friendly or keyboard navigation, and the page adjusts to fit them.',
    outcome:
      'We cancelled the accessiBe licence. AURA runs on more than 15 sites now, and adding another one costs us nothing.',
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
    headline: 'I got tired of tracking our work in three different tools, so I built one that does it all.',
    problem:
      'Our work was spread across Azure DevOps, GitHub Enterprise and ServiceDesk Plus. Everyone was constantly jumping between them, and leadership couldn’t get a clear picture of what was going on.',
    built:
      'Beacon pulls all three into one place. It helps us plan work before it starts, uses AI to check every pull request against our engineering standards, and feeds those reviews into performance scorecards. It also keeps track of our technology assets and what depends on what, scores compliance, puts together SOC audit evidence for each project, and checks every site for ADA compliance.',
    outcome:
      'We dropped the project tracker subscription, and now everyone looks in the same place. Code an AI helped write gets reviewed just as hard as code a person wrote.',
    sinceLaunch:
      'I still maintain it and keep adding to it. Lately that’s been cybersecurity and SOC audit tools for IT, roadmaps, project and asset management, and the pull request pipeline.',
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
    descriptor: 'Remote Engagement Platform · Eleven Multiplayer Games',
    status: 'production',
    headline: 'Nobody liked our team engagement tool, so I built eleven games people actually want to play.',
    problem:
      'We’re a fully remote company, and we were paying for AhaSlides. Hardly anyone used it, everyone shared one login, and nobody found it fun.',
    built:
      'Eleven browser-based multiplayer games with live polls and quizzes over SignalR, behind Microsoft SSO so access follows the identity infrastructure already in place. The first version was built in weeks.',
    outcome: 'We cancelled AhaSlides, more people join in now, and nobody has to share a login anymore.',
    sinceLaunch:
      'I still maintain it, and it keeps growing. A Halloween game and a Christmas game both came in as requests, and each was built, tested and rolled out in two weeks or less.',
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
    headline: 'Our hiring take-home: candidates get a realistic codebase and a support ticket to work through.',
    problem:
      'Hiring needed a way to tell whether a candidate was ready for the work we actually do: vague reports from users, code they did not write, and data that does not behave.',
    built:
      'A small internal tool, built on the department’s own project template, that syncs regional account exports into a CRM. It comes with seeded data, a working web app and API, tests, and a support queue of forty tickets. The candidate is assigned one of them, written the way users really write them.',
    outcome:
      'There’s no write-up to send. Candidates walk us through it on a call: what they found, what they changed, and how they made sure it worked. They’re welcome to use AI coding agents. We care about what they found and how they got there.',
    stack: ['.NET', 'Next.js', 'EF Core'],
    isPersonal: false,
  },
  {
    slug: 'nbs-website',
    name: 'NBS Website',
    descriptor: 'Company Site · 66 Pages Rebuilt',
    status: 'production',
    headline: 'I rebuilt our company’s 66-page website and set it up so marketing can edit it themselves.',
    problem:
      "The public site was dated WordPress that didn't reflect the product or the brand, and marketing couldn't change a word without a developer.",
    built:
      'A full replacement in Next.js and .NET across 66 pages, restructured around participants, sponsors and advisors, with the CMS marketing had been asking for for years.',
    outcome:
      'Marketing updates the site on their own now. AURA runs here too, if you want to see it in action.',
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
    headline: 'I’m replacing the recordkeeping system our whole business runs on.',
    problem:
      'FIS Relius is a licensed vendor platform sitting underneath 403(b), 457 and FICA Alternative administration.',
    built:
      'An in-house replacement spanning 616 endpoints and 194 entities, sharing the headless forms, upload and onboarding packages rather than duplicating them.',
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
    headline: 'One onboarding service that every app can use, so we only build it once.',
    problem:
      'Client onboarding was heading toward separate implementations in the website and in Paragon.',
    built:
      'A multi-tenant onboarding service published as a headless package, so every consumer shares one implementation.',
    stack: ['.NET', 'Clean Architecture', 'Multi-tenancy'],
    isPersonal: false,
  },
  {
    slug: 'arc-modules',
    name: 'Arc Modules',
    descriptor: 'Plan Administration · Independently Deployable Services',
    status: 'building',
    headline: 'Plan administration, split into small services any of our apps can use.',
    problem:
      'FIS Relius, the licensed platform behind Non-ERISA plan administration, is being retired, and whatever replaces it has to serve every NBS application rather than just one.',
    built:
      'A set of independently deployable services (authorization, plan administration, a CRM adapter over Dynamics, and a staff portal), each owning its own data and reachable by any NBS application through one gateway. Every API contract is written and reviewed before the code, and the build fails when the code drifts from it.',
    stack: ['.NET', 'Next.js', 'Azure Service Bus', 'API Management', 'Dynamics 365'],
    isPersonal: false,
  },
  {
    slug: 'kingdoms-and-crowns',
    name: 'Kingdoms & Crowns',
    descriptor: 'Homeschool Planner · With a 3D Game Built In',
    status: 'beta',
    headline: 'I homeschool my kids, so I built us a planner where finishing schoolwork unlocks a 3D game.',
    problem:
      'Our homeschool plans were scattered across curriculum sites and paper, and none of it was made for the kids actually doing the work.',
    built:
      'It plans out a full week for each kid. Parents set the subjects, link their curriculum sites and add their own assignments. Kids work through them on a timer that keeps going across tabs and devices, and earn rewards for staying on task. Finished quests earn time in the Realm, a low-poly 3D world inside the app, where every deed builds something new in the hero’s village and there’s a lost crown to win back.',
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
    headline: 'My friend’s tattoo studio needed a website as good as their work, so I built one.',
    problem:
      'A friend of mine owns a tattoo studio, and their old website didn’t show off how good their work is.',
    built:
      'A new site with booking, artist profiles, a gallery and aftercare info. It all runs on a CMS, so they can keep it up to date themselves.',
    outcome: 'Nobody asked me to. I just wanted to help a friend.',
    links: [{ url: 'https://ember-tattoo-web.vercel.app', capture: 'hero' }],
    media: { hero: { src: '/media/ember-tattoo/hero.jpg', alt: 'The Ember Tattoo & Piercing studio home page' } },
    stack: ['Next.js', 'CMS', 'Vercel'],
    isPersonal: true,
  },
  {
    slug: 'the-budget',
    name: 'The Budget',
    descriptor: 'Budgeting App · Planned Around Paydays',
    status: 'production',
    headline: 'We don’t get paid on the first of the month, so I built a budget that plans around paydays.',
    problem:
      'Every budgeting app I tried was built around the calendar month, and that’s not when our money comes in.',
    built:
      'So I built one that works by pay period. It covers cash flow, accounts, expenses, debts and school funds, plus a gift planner, shopping and meals.',
    outcome: 'There’s a public demo you can try. Everything in it is made up, and it resets every Monday.',
    links: [
      { url: 'https://the-budget-demo.kyleelinmccarthy.workers.dev/login', label: 'Try the demo', capture: 'hero' },
    ],
    captureClick: 'Explore as Person 1',
    media: {
      hero: {
        src: '/media/the-budget/hero.jpg',
        alt: 'The Budget’s demo in dark mode on its Cash Flow page: a timeline with one column per paycheck, each listing the bills that paycheck covers, such as rent, gas, internet and a car loan, with totals at the foot',
      },
    },
    stack: ['Next.js', 'TypeScript'],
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
