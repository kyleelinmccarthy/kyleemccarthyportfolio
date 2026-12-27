import type { Degree, Milestone } from './types'

/** Where all of the roles below were held, and for how long, as the résumé heads them. */
export const employer = {
  name: 'National Benefit Services, LLC',
  where: 'Remote',
  tenure: '9 years in technology, 11 with the company',
} as const

/**
 * The career arc, oldest first: the Home panel tells it in that order, the
 * Experience panel newest first. Dates, titles and points are the résumé's,
 * so nothing here is inferred; the growth numbers below carry the proof of
 * what changed.
 */
export const milestones: Milestone[] = [
  {
    from: 'Mar 2015',
    to: 'May 2016',
    title: 'Benefits Specialist',
    detail: 'Started administering benefits for employer clients.',
    points: ['Administered benefits for a portfolio of employer clients.'],
  },
  {
    from: 'May 2016',
    to: 'Jul 2017',
    title: 'Assistant Account Manager',
    detail:
      'Taught myself VB, JavaScript and REST APIs and automated the manual parts of the job without being asked to. The automation made the role redundant.',
    points: [
      'Taught myself VB, JavaScript and REST APIs and automated the manual parts of the job without being asked to. The automation made the role redundant and leadership moved me into Information Systems.',
    ],
  },
  {
    from: 'Jul 2017',
    to: 'Nov 2019',
    title: 'Information Systems Analyst',
    detail:
      'Moved into IS and earned a project lead role within a year, owning the full lifecycle on C# MVC applications.',
    points: [
      'Earned a project lead role within a year, owning the full development lifecycle on C# MVC applications and replacing manual spreadsheet workflows with T-SQL stored procedures.',
    ],
  },
  {
    from: 'Nov 2019',
    to: 'Nov 2022',
    title: 'Information Systems Analyst Lead',
    detail:
      'Led a team of analysts and built the documentation and governance frameworks the department buildout was based on.',
    points: [
      'Led a team of analysts across project pipelines and quality standards, and built the early documentation and governance frameworks the later department buildout was based on.',
    ],
  },
  {
    from: 'Nov 2022',
    title: 'Director of Technology Operations',
    detail:
      'Leading a 20-person department across software engineering, help desk and our Azure cloud. I brought in AI-assisted development, set the standards we work by and coach our new supervisors. I still build, too.',
    points: [
      'Moved the department to AI-assisted development and wrote the review, testing and documentation standards that go with it. None of them existed before. Built the AI code review that checks every pull request against them.',
      'Set up how the department works: a design system, a starter project every new app begins from, and a versioned standards plugin enforced in CI/CD. Documentation is part of finishing the work, so decisions outlast the people who made them.',
      'Mentored newly promoted supervisors into leading their own teams, ran performance reviews, and built the take-home assessment we use to hire engineers.',
      'Staff and business users are the most satisfied they’ve been since we started measuring, and help desk volume is the lowest on record.',
      'Delivery grew from about 40 backlog items a year to 200. Enterprise projects went from 1 completed in 2023 to 14, with 9 in production and 5 in active development. Personally built 10 of the 14, and 7 of those are live.',
      'Made the case to build instead of buy and retired three licensed products: the project tracker, the accessibility vendor and the employee engagement tool. The recordkeeping platform is next.',
    ],
  },
]

/** Project completions per year — the curve that animates in. */
export const growth = {
  label: 'Backlog items the department delivered each year',
  series: [
    { period: 'Inherited', value: 40 },
    { period: 'Year one', value: 130 },
    { period: 'Year two', value: 200 },
  ],
  note: 'The jump came from changing how we work: AI-assisted development, shared standards and coaching for new supervisors. Enterprise projects followed, from 1 completed to 14, with 9 in production and 5 in development. The team did the work.',
} as const

/** Education, most recent first, from the résumé. */
export const education: readonly Degree[] = [
  { degree: 'M.S. Technology Management', school: 'Western Governors University', year: '2022' },
  { degree: 'B.S. Marketing Management', school: 'Western Governors University', year: '2020' },
]
