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
  why: 'I’m a full-stack developer, and design is my specialty. I build the database and the screens people use. At work that means benefits portals and internal tools. At home it’s games, art and apps for my family.',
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

export const lead = {
  eyebrow: 'The day job',
  statement: 'I lead a twenty-person technology department.',
  context:
    'My team delivers about five times what it used to, and there are fewer of us every year. Help desk volume is the lowest we have on record and satisfaction is the highest. Those numbers belong to the team. My part was changing how work moves through the department.',
  figures: [
    { value: '200', label: 'backlog items my team delivers a year, up from about 40' },
    { value: '20', label: 'people in the department I lead' },
    { value: '1 → 14', label: 'enterprise projects since 2023' },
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
 * The proof under the headline on the home page: three of the figures above,
 * the ones that say "a leader who delivers" at a glance (what the team
 * delivers, how many people she leads, how much of it she built herself).
 * The values are the figures' own; the labels are shortened from theirs to
 * read in a moment. The arrival counts the numbers up (`lib/arrival.ts`).
 */
export const proof = [
  { value: lead.figures[0].value, label: 'backlog items a year, up from ~40' },
  { value: lead.figures[1].value, label: 'people I lead' },
  { value: build.figures[0].value, label: 'enterprise platforms I built' },
] as const

/** The words of the arrival's own control. */
export const arrivalCopy = {
  skip: 'Skip intro',
} as const

/** The visible label on the résumé download (from the old nav button). */
export const resumeLabel = 'Kylee’s Résumé'
