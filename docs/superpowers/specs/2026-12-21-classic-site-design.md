# The classic site: a traditional portfolio beside the planet

Date: 2026-12-21. Status: draft, for Kylee's approval.

## Intent

The portfolio is an interactive 3D planet. Some visitors (a hiring manager on a work laptop, someone on an old phone, someone in a hurry) would rather read a normal website. Kylee wants a second, traditional portfolio for them, reached from the planet by the line **"Prefer a more traditional website? View that here."**, with "here" as the link. It should look like her sibling sites (Tiny Frenzy Games, dnd4noobs, Kingdoms & Crowns, ChemTree Games) and be organised like https://manishtamang.com/. It should include everything the planet has, professional and personal. From the traditional site, a visitor can always go back to the interactive planet through a small pop-up.

Success: a hiring manager who never touches the planet still sees her role, work history, every project, skills, résumé and a way to contact her within a click or two. Both sites stay in step because they read the same words.

Principles she asked for: SOLID, DRY, KISS, configurability, dynamic (data-driven), scalability, security, and a sturdy long-term architecture.

## Goals

- A multi-page traditional portfolio at **`/classic`**, inside the existing Next.js app.
- Every page is built from the existing `content/*.ts` files. A project, role or blurb is written once and shows on both sites.
- The entry line appears on the planet in four places (below).
- A dismissible pop-up on the classic site offers the way back to the planet, pointing to the matching place where there is one.
- The look is **Planet night** (her choice): see Look.

## Non-goals

- No blog, guestbook, "uses" page, Spotify widget, view counters or webring from the reference site. She did not ask for them, and each would need new content or a third-party service.
- No new content. Words that only the classic site needs (nav labels, section headings, the pop-up) are new and marked DRAFT for her review. Everything else is the planet's existing copy.
- A few shared lines describe the planet itself (`about.lede` mentions "the portfolio page" and "the library"; the contact copy says "Send me a letter" and "letter box"). The classic site does not reuse those. It uses replacements kept in `content/classic.ts` under `copyOverrides`, marked DRAFT. Every other shared line is read as it is.
- No CMS or database. Content stays in typed TS files.

## Anti-goals (fails even if it works)

- The classic site loads three.js, the planet canvas, or any of its chunks. It has to be fast and work where WebGL does not.
- Content forked into a second copy that drifts from the planet.
- Copy that reads as AI-written (see the voice rules in `content/` comments and the "plain and specific" brief: no em-dashes, no "not X, it's Y", no "matters", no punchline endings).
- A blocking modal that gets in the way of reading.
- Kids' names anywhere, in copy, file names or alt text.

## Constraints

- Stack as it is: Next 15 App Router, React 19, Tailwind 3.4, TypeScript, Vitest, Playwright plus axe. **No new runtime dependencies** (no framer-motion: reveals are CSS plus one small IntersectionObserver hook).
- Pages are statically generated, like the rest of the site. The CSP in `next.config.mjs` stays as it is, and the classic site must not need any new source in it.
- Contact goes through the existing `/api/contact` route (Turnstile, rate limit, Resend). No new API routes.
- Accessibility at least matches the planet: WCAG 2.1 AA, skip link, focus rings, reduced motion honoured, axe clean in e2e, token contrast unit-tested.
- Work happens on `dev`. `main` is production and is pushed only when Kylee asks.

## Approaches

Where it lives (Kylee chose the first):

1. **Same app, `/classic` route (chosen).** A new route group beside `(world)` that reads the same content. One deploy, one contact pipeline, one set of security headers, and nothing to keep in sync. The cost is that the two sites share a build, so a break in one can block deploying the other.
2. Same app on a subdomain (e.g. `classic.kyleemccarthy.com`) through a rewrite. Same code as 1, plus DNS and Vercel domain work, and cross-subdomain theme sharing. No gain for a visitor.
3. A separate app. Fully independent, but every project and role would be copied by hand. This rules out the DRY goal.

Structure (Kylee chose the first): **several pages** like the reference, with a page per project, rather than one long page.

Look (Kylee chose the first): **Planet night**, over "Studio gold" (ChemTree/K&C charcoal and engraved serif) and "Frenzy bright" (Tiny Frenzy navy, orange and hand lettering).

## Architecture

### Route group

```
app/
  (world)/…                      the planet, unchanged except for the entry links
  (classic)/
    classic/
      layout.tsx                 classic shell: nav, footer, back-to-planet pop-up. No WorldLoader.
      page.tsx                   Home
      projects/page.tsx          all projects, grouped
      projects/[slug]/page.tsx   one project (generateStaticParams from content/projects.ts)
      experience/page.tsx        work history, education, skills, résumé
      about/page.tsx             background, work philosophy, off the clock
      art/page.tsx               art and tattoo designs
      contact/page.tsx           links and the contact form
      [...missing]/page.tsx      calls notFound() for any unknown /classic path
```

The root layout (fonts, theme init, JSON-LD, analytics) is shared. The `(world)` layout, which mounts the planet, is not, so nothing from the planet loads on `/classic`. A unit test using the existing `tests/unit/importGraph.ts` checks that no module under `app/(classic)` or `components/classic` reaches `three`, `@react-three/fiber` or `components/world`.

### One place for the classic site's configuration: `content/classic.ts`

Everything a person might want to change without touching components:

- `basePath: '/classic'` and the page list (id, label, path, title, description) in nav order. The nav, footer, sitemap and metadata are all generated from this list. Adding a page means adding an entry and a route file.
- `featured`: the project slugs shown on Home, in order.
- `projectGroups`: the order of the project groups and their headings.
- The classic-only copy (DRAFT): nav labels, section headings, the pop-up's words, the entry line's words, and `copyOverrides` for the planet-specific lines named under Non-goals.
- Feature flags with defaults: `returnPopup.enabled`, `returnPopup.delayMs`.

The folder name `classic` and `basePath` have to agree. A test checks that every configured page has a route file, so renaming means changing both, and the test catches a mismatch.

### Data comes from the content that already exists

| Classic page | Reads |
| --- | --- |
| Home | `site`, `hero` (content/about.ts), `proof`, `lead`/`build` figures, featured `projects`, the newest `milestones` |
| Projects | `projects`, `onTheGo` ("Currently building"), grouped by district |
| Project page | `projects` (descriptor, problem, built, outcome, sinceLaunch, facts, stack, links, media), `caseStudies` placards |
| Experience | `employer`, `milestones` (newest first), `education` and `growth` (content/timeline.ts), `skills`, `summary`, `resumeLabel`, résumé path |
| About | `about` (with its lede from `copyOverrides`), `lead`, `build`, `principles`, `offTheClock` (which already covers the pets) |
| Art | `artAlt` via `groupArt`, `artIntro`, `tattooAlt`, `tattooIntro` |
| Contact | `site` links, `contact` copy, `ContactForm` |

**Project groups come from the planet.** Each project's group (Professional, Indie Game Dev, Personal Projects) is the district of the place that shows it in `content/world.ts`. Projects shown only inside a collection place, such as "Currently building", take that place's district. A small pure function in `lib/classic/` does the lookup. A test checks that every project lands in exactly one group, so a project added to the planet appears on the classic site in the right group with no extra step.

### Linking the two sites

`lib/classic/routes.ts` holds two pure functions, both tested:

- `classicHrefFor(planetPath)`: `/places/beacon` → `/classic/projects/beacon`; `/places/art` and `/places/tattoo-designs` → `/classic/art`; `/places/home`, `/places/work-philosophy`, `/places/off-the-clock` → `/classic/about` (with an anchor); `/places/post` and `/contact` → `/classic/contact`; `/experience` → `/classic/experience`; `/about` → `/classic/about`; anything else → `/classic`.
- `planetHrefFor(classicPath)`: the reverse, used by the pop-up. A project page goes to that project's place, the art page to the art place, and so on. Home goes to `/`.

The mapping is derived from `places` and `profileSections` where it can be, and the few hand-written cases sit in one table.

### Reused, not rebuilt

- `ContactForm` and `/api/contact`, as they are.
- `Gallery` and `groupArt` for art.
- `StackChips`.
- The tattoo items are built inline, unexported, in `components/panels/GalleryPanel.tsx`. They move into a shared helper (`tattooItems()` beside `groupArt` in `lib/artGroups.ts`), and both sites call it.
- `ResumeButton` (`components/profile/parts.tsx`) carries HUD panel styling, so the classic site gets its own button that reads the same `site.resumePath` and `resumeLabel`.
- `NameLogo` (her signature) for the name in the classic nav and hero.

Where a planet component carries planet-only styling (glass plates, HUD fonts and sizes), the classic site gets its own presentational component, and both read the same data. Small shared pieces are lifted into `components/shared/` only when both sites use them. Nothing is copied.

## The planet's entry line

The words are Kylee's: **"Prefer a more traditional website? View that here."**, with "here" linked. The link goes to `classicHrefFor(currentPath)`, so a visitor on the Beacon place lands on Beacon's classic page. One `ClassicLink` component renders it everywhere, taking its words from `content/classic.ts`.

1. **Home, under the headline**: in the header block below `Proof` (`components/hud/Header.tsx`). It gives way with the headline when the camera comes close, as the headline does now.
2. **Every page, small corner**: a quiet line in the frame on place pages and the profile pages (/about, /experience, /contact), placed so it does not collide with the view readout or the tour bar.
3. **Phone menu**: an item in `ProfileNav`'s phone menu.
4. **No-WebGL fallback**: shown prominently over the poster when the canvas cannot run (`Poster` / `WorldLoader`'s fallback path), since that visitor gets the least from the planet.

## The way back: a pop-up on the classic site

A small card in the bottom-right corner, **not a modal**: "Want the interactive version? Explore the planet", with a link to `planetHrefFor(currentPath)` and a close button. It appears shortly after the page loads (`delayMs`, default about 1.5s), slides in (it just appears under reduced motion), and is announced politely to screen readers without stealing focus. Closing it hides it for the rest of the visit (sessionStorage, like the theme). Whether the pop-up shows or not, the nav and footer keep a permanent "Interactive version" link, so the way back never depends on it.

## Look: Planet night

Built from the planet's own palette so the two read as one brand, with the sibling sites' house style.

- **Base (dark, the default)**: the planet's night sky from `content/sky.ts` (`looks.night`: top `#04071A`, mid `#0D1340`, bot `#252F78`). Ink is `#F2F0FF`, muted `#BAC1EE`, the same as the planet's night tokens. Cards sit a step lighter, with a hairline edge `rgba(170,185,255,0.3)`.
- **Accent**: a warm gold for primary buttons, rules and focus glow (exact value to be tuned for AA contrast, near the planet's city light `#8A6A22`, lifted).
- **Section tints**: the district colours from `content/world.ts`: Professional `#4C7DFF`, Indie Game Dev `#FF6FA3`, Personal `#FF9B54`, Art `#8B6CFF`, About `#2EC4B6`. They appear as eyebrow labels, card top edges and soft glows, never as body text on dark unless they pass contrast.
- **Light mode**: the planet's afternoon sky and day tokens (ink `#16193A`).
- **Type**: Bricolage Grotesque for headings, DM Sans for body, DM Mono for eyebrows and dates (tracked uppercase, as on the planet), and her signature (`NameLogo`) for the name. All are already loaded, so there are no new font files.
- **Shape and motion**: rounded cards (about 12 to 20px), pill buttons, soft layered shadows plus an accent glow on hover, a 2 to 4px lift on hover where hover exists, staggered fade-up reveals with ease `cubic-bezier(0.22,1,0.36,1)`, a sparkle or star ornament on section dividers, and a faint radial glow in the page background, like a night sky. All motion is off under `prefers-reduced-motion`.
- **Layout**: content max width about 1200px and prose about 70ch. A sticky top nav with the signature on the left, page links, the theme toggle, and "Interactive version". On phones the links fold into a menu. The footer has her links, the résumé, the "Interactive version" link and the year.

Tokens are CSS variables scoped under a `data-site="classic"` attribute on the classic layout's root, so they cannot leak into the planet's HUD. They live in one stylesheet (`app/(classic)/classic/classic.css`) and are mirrored in `lib/classic/tokens.ts` for the contrast test, as `lib/tokens.ts` is for the planet.

### Theme

The classic site reuses the planet's theme system (`lib/theme.ts`, `ThemeProvider`, `kym-theme` in sessionStorage), so a visitor's choice carries between the two sites in one visit. With no choice made, the classic site starts **dark** (the house style is dark-first), where the planet goes by the visitor's clock.

The theme init script is emitted once, by the root layout both sites share, and `ThemeProvider` reads the theme once per page load and never again. So:

- `themeInitScript()` writes the classic base path (from `content/classic.ts`) into its string and, with nothing stored, picks night when `location.pathname` is under it, and the clock elsewhere.
- Every link between the two sites (the entry line, the pop-up, "Interactive version" in the nav and footer) is a plain `<a>`, a full page load, never a `next/link` client move. The theme is then resolved fresh on arrival, and leaving the planet drops its WebGL context and memory. A unit test checks that `ClassicLink` and the pop-up render plain anchors.

## Pages

- **Home**: the signature name, role line and the headline "There's always a better way, and I enjoy trying to find it.", the `why` paragraph, two buttons (Résumé, Get in touch), and the portrait. Then the three proof figures, featured projects as cards, a short experience strip (current role and a link to the full history), and teasers for About and Art.
- **Projects**: groups in `projectGroups` order, each with its district tint. Cards show the hero image, name, descriptor, status badge (from `status` / `statusLabel`) and stack chips. "Currently building" closes the Professional group.
- **Project page**: hero media at its own shape (the `size` rule from `MediaItem`), descriptor, status, facts, links ("Visit" and the like), the problem, what was built, the outcome and what has been added since launch, the case-study placard where one exists, the gallery, and previous/next links within the group.
- **Experience**: the summary, the employer heading and tenure, the roles as a vertical timeline (newest first, with dates and points), the figures, education, the skill groups with their notes, and the résumé download.
- **About**: the "How I ended up here" story, the day job and still building blocks with figures, Work philosophy, and Off the clock.
- **Art**: the art groups and tattoo designs in the existing gallery, with its alt text and lightbox.
- **Contact**: email, LinkedIn, GitHub, résumé, location, and the letter box form.

### Not found

Next renders every unmatched URL with the root `app/not-found.tsx`, outside any group's layout (that file's comment explains why). A segment's own `not-found.tsx` would never show for an unknown `/classic/...` address. So the root not-found becomes a small switch: a client component reads `usePathname()` and renders the classic 404 (bringing its own minimal classic shell, as the planet's brings the sky and frame) under the classic base path, and the planet's 404 everywhere else. Unknown project slugs go the same way: `[slug]` keeps `dynamicParams = false`.

Each page sets its own metadata (title, description, canonical, Open Graph with the site's share image), generated from `content/classic.ts`. Every classic path goes into `app/sitemap.ts`. Both sites are indexable, each with its own canonical. The classic pages carry the same text as plain HTML, which helps search engines.

## Security

- No new endpoints, secrets or third-party origins. The CSP is unchanged, and an e2e test checks the classic pages load with no CSP violations.
- External links use `rel="noopener noreferrer"` and say they open in a new tab, as the profile does now.
- Project slugs in `[slug]` come only from `generateStaticParams`, with `dynamicParams = false`, so unknown slugs 404 and nothing user-supplied is rendered.
- Contact keeps Turnstile, the zod schema and the rate limit.

## Testing

- **Unit**: the theme init script (night under the base path with nothing stored, the clock elsewhere, a stored choice wins everywhere); the root not-found picks the classic 404 under the base path; the route mapping both ways for every place and page; project grouping (each project in exactly one group); the config's pages match route files; classic token contrast (AA) in both themes; the import-graph boundary; the pop-up (shows after the delay, closes, stays closed for the visit, respects the flag); `ClassicLink` resolves the right target on the planet.
- **E2E (Playwright, muted)**: every classic page renders with an h1 and passes axe in both themes; no WebGL canvas or three chunk is requested on `/classic`; the entry line takes a visitor from a planet place to the matching classic page and back through the pop-up; phone viewport nav; contact form submits with test keys; unknown project slug gives the 404.

## Left to the builder

- The exact gold value and card surface steps, within AA contrast.
- Breakpoints, spacing scale and card grid columns.
- Whether a planet component is reused directly or a classic presentational twin is made, as long as data is not duplicated.
- The exact placement of the corner line on planet pages, so it collides with nothing.
- How the phone nav menu is built, as long as it is keyboard and screen-reader complete.

## Calls made for Kylee (to confirm or reverse)

- The address is `/classic`.
- The classic site defaults to dark, and a theme choice carries between the two sites for the visit.
- The pop-up appears after about 1.5 seconds, bottom right, and once closed stays closed for the visit.
- Both sites are indexed by search engines.
- The planet-specific lines ("the portfolio page… the library", "Send me a letter") get classic replacements, DRAFT.
- No separate pets section: Off the clock already says "Two dogs, three cats and some fish.", and `content/pets.ts` holds only the sounds they make on the planet.
- No blog, guestbook or "uses" page.
