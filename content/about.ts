/**
 * Who Kylee is, in her words: the headline and lead paragraph, the "about"
 * prose, the day-job block and the still-building block. The career timeline,
 * growth figures and education live in timeline.ts.
 */

/**
 * The landing scene's headline and lead paragraph (also the OG image headline).
 *
 * Register borrowed from the portfolios Kylee pointed at — bek.is, marco.fyi,
 * destroytoday, joelcalifa. They all open with one or two short sentences: a
 * descriptor or a conviction, never a résumé, never a number. Elaboration comes
 * after, and stays brief.
 *
 * The voice is hers, from her own prose: short declaratives, concrete, no
 * throat-clearing, willing to state a plain conclusion without hedging it.
 * Grown up, not changed.
 *
 * Do not put statistics here. The scenes below carry them.
 */
export const hero = {
  headline: 'There’s always a better way, and I enjoy trying to find it.',
  why: 'At work I build benefits portals and internal tools, and I run the department that builds the rest. At home I make games, art and apps for my family.',
} as const

// Written as Kylee talking about herself, not as a résumé with
// paragraphs around it — the facts and figures are all still here, but they
// arrive as things she is telling you rather than as achievements listed.
export const about = {
  // Runs straight into the wordmark beneath it, so it has to read as the
  // first half of a sentence: "Hello, I'm" / "Kylee McCarthy".
  eyebrow: 'Hello, I’m',
  lede: 'The work itself is on the portfolio page, and the personal side is in the library. This is the background behind both.',
  arc: {
    heading: 'How I ended up here',
    lede: 'I did not set out to be an engineer. I started in benefits administration, got annoyed at how much of the job was copying things between systems, and taught myself enough to stop doing that by hand. The automation made my own role redundant, which turned out to be the best thing that could have happened.',
  },
} as const

/**
 * How she leads, in the order she tells it (2026-12-27): new tools, clear ways of working, coaching, and a happier
 * team, with more getting done as the result of those, never the headline.
 */
export const lead = {
  eyebrow: 'How I lead',
  statement: 'I lead a 20-person department, and most of my time goes into the people and how we work.',
  context:
    'I moved us to AI-assisted development and wrote the standards that go with it, for code review, testing and documentation. None of those existed before. Every new app starts from the same starter project and design system, and documentation is part of finishing the work. I coach our newer supervisors as they learn to run their own teams. Our staff and the people we support are the happiest we’ve measured, help desk tickets are the lowest on record, and the department gets about five times as much done in a year. That’s the team’s work. My part was giving them better tools and a clearer way to do it.',
  figures: [
    { value: 'Highest', label: 'staff and user satisfaction we’ve recorded' },
    { value: 'Lowest', label: 'help desk volume we’ve recorded' },
    { value: '5×', label: 'the work the department delivers in a year, from about 40 backlog items to 200' },
  ],
} as const

export const build = {
  eyebrow: 'Still building',
  // Directing a department has not stopped her writing the code — that is the
  // point of this block, and the figures underneath are the evidence.
  statement: 'I still write production code.',
  context:
    'Six of the platforms I’ve built use AI in production, and all of them have to pass audits. Documents go in as PDFs and images and come back as structured data that matches a set schema. Each result has a confidence score, which decides whether it posts on its own, waits for a person to check it, or gets rejected.',
  // `project` names the project a figure is about, so a page can link to it.
  figures: [
    { value: '10 of 14', label: 'enterprise platforms I built myself' },
    { value: '7 of 10', label: 'of those live in production, and I still maintain them' },
    { value: '15+', label: 'sites running AURA, the accessibility toolbar I built, at no extra cost', project: 'aura' },
    { value: '6 weeks', label: 'kickoff to a production-ready client portal that kept the contract', project: '403hq' },
  ],
} as const

/**
 * The proof under the headline on the home page: how her team is doing, as results of how she leads (her choice,
 * 2026-12-27): satisfaction, help desk volume, then what gets delivered. The values are `lead`'s own; the labels are
 * shortened to read in a moment. The arrival counts up any number in a value (`lib/arrival.ts`); a word just shows.
 */
export const proof = [
  { value: lead.figures[0].value, label: 'team and user satisfaction on record' },
  { value: lead.figures[1].value, label: 'help desk volume on record' },
  { value: lead.figures[2].value, label: 'more work delivered a year' },
] as const

/** The words of the arrival's own control. */
export const arrivalCopy = {
  skip: 'Skip intro',
} as const

/** The visible label on the résumé download (from the old nav button). */
export const resumeLabel = 'Kylee’s Résumé'
