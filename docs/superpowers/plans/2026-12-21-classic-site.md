# The classic site: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A traditional, multi-page portfolio at `/classic`, built from the planet's own content, with a way in from the planet and a way back.

**Architecture:** A new route group `app/(classic)/classic/` sits beside `(world)` and shares only the root layout (fonts, theme init, JSON-LD, analytics). Its configuration lives in `content/classic.ts`. Pure logic (paths, grouping, the mapping between the two sites) lives in `lib/classic/`, and presentation lives in `components/classic/`. Every page reads the existing `content/*.ts`. Links between the two sites are plain `<a>` (full page loads).

**Tech Stack:** Next 15 App Router, React 19, TypeScript, Tailwind 3.4, Vitest + Testing Library (jsdom), Playwright + axe. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-21-classic-site-design.md` (approved by Kylee on 2026-12-21). Read it before any task.

## Global Constraints

- No new runtime or dev dependencies. No framer-motion: reveals are CSS plus one IntersectionObserver hook.
- Nothing under `app/(classic)` or `components/classic` may reach `three`, `@react-three/fiber` or `components/world` (checked with `tests/unit/importGraph.ts`).
- Base path: `/classic`. Pages: `home` `/classic`, `projects` `/classic/projects`, `experience` `/classic/experience`, `about` `/classic/about`, `art` `/classic/art`, `contact` `/classic/contact`. Project pages are at `/classic/projects/<slug>`.
- Every link between the planet and the classic site is a plain `<a href>`, never `next/link`.
- Theme: reuse `lib/theme.ts`, `ThemeProvider` and the `kym-theme` sessionStorage key. With nothing stored, `/classic` and anything under it start at `night`, and the planet follows the clock.
- The CSP in `next.config.mjs` is not changed.
- `[slug]` uses `dynamicParams = false`. Unknown classic paths render the classic 404 via the root `app/not-found.tsx`.
- Text contrast is at least WCAG AA (4.5:1) in both themes, enforced by a unit test.
- `prefers-reduced-motion: reduce` disables every transform and transition the classic site adds.
- Copy: no em-dashes, no "not X, it's Y" lines, never the word "matters", no punchline endings, no kids' names. New wording lives in `content/classic.ts`, under a `DRAFT` comment.
- Entry line, word for word: "Prefer a more traditional website? View that here." with only "here" linked.
- Git: work on `dev`. Commit messages carry **no** `Co-Authored-By` or AI-attribution trailer (a hook rejects them). Never push.
- Tests that open a browser run muted (Task 12 adds `--mute-audio` to Playwright's launch args).

## Review Focus

1. **JavaScript off**: every classic page is fully readable, and reveal content is visible (it is hidden only under `html[data-js]`). The phone menu is a native `<details>`. Test in Task 12.
2. **Trailing slash or query string** (`/classic/projects/beacon/`, `/places/beacon?district=works`): both link mappers normalise them and still find the right target. Test in Task 4.
3. **Blocked storage** (sessionStorage throws): the return pop-up still shows and still closes (it just isn't remembered), and the theme still resolves. Test in Task 6.
4. **A project with no hero image, no links, no placard and no facts** (e.g. `onboarding`): the card and the page render with no empty boxes or dangling labels. Test in Task 8.
5. **A 360px-wide phone**: no horizontal scroll on any classic page, including the long project names ("Jimothy & Pidge: Shenanigans in Seattle") and the stack chips. Test in Task 12.

---

### Task 1: Classic configuration and paths

**Files:**
- Create: `content/classic.ts`
- Create: `lib/classic/paths.ts`
- Test: `tests/unit/classic/config.test.ts`

**Interfaces:**
- Produces:
  - `type ClassicPageId = 'home' | 'projects' | 'experience' | 'about' | 'art' | 'contact'`
  - `interface ClassicPage { id: ClassicPageId; label: string; path: string; title: string; description: string; planetHref: string }`
  - `export const classic` with: `basePath: '/classic'`, `pages: readonly ClassicPage[]` (nav order as listed above), `featured: readonly string[]`, `projectGroups: readonly DistrictId[]`, `copy`, `copyOverrides`, `entry`, `returnPopup: { enabled: boolean; delayMs: number; storageKey: string }`
  - `lib/classic/paths.ts`: `CLASSIC_BASE: string`, `isClassicPath(pathname: string | null | undefined): boolean`, `classicPage(id: ClassicPageId): ClassicPage`, `classicProjectPath(slug: string): string`, `normalisePath(pathname: string): string` (strips the query, hash and trailing slash, keeps `/`)

Values to put in `content/classic.ts` (all copy is DRAFT and goes under one `/** DRAFT for Kylee's review */` comment):

- Page `path` values: as in Global Constraints. `label` values: Home, Projects, Experience, About, Art, Contact.
- `title`: home `site.name`. projects `'Projects'`. experience, about and contact reuse `profileSection(id).title` (`'Work history'`, `'About me'`, `'Get in touch'`). art `'Art & design'`.
- `description`: home `site.description`. experience and about reuse `profileSection(id).description`. projects: `'Everything Kylee McCarthy has built: benefits platforms and internal tools at work, indie games, and apps for her family.'` art: `'Kylee McCarthy’s drawings, paintings and digital art, and the tattoo designs she has drawn for people.'` contact: `'Email, LinkedIn, GitHub and the résumé of Kylee McCarthy, in Saratoga Springs, UT, and a form that reaches her inbox.'`
- `planetHref`: home `/`, projects `/`, experience `/experience`, about `/places/home`, art `/places/art`, contact `/places/post`.
- `featured`: `['beacon', '403hq', 'aura', 'kingdoms-and-crowns', 'eliminated', 'dnd4noobs']`
- `projectGroups`: `['works', 'frenzy', 'hours']`
- `copy`: `{ interactive: 'Interactive version', featured: 'Featured projects', allProjects: 'All projects', experience: 'Experience', fullHistory: 'Full work history', aboutTeaser: 'About me', artTeaser: 'Art & design', moreAbout: 'More about me', seeArt: 'See the art', projectsLede: 'Work I’ve built at National Benefit Services, games from my studio, and apps for my family.', previous: 'Previous', next: 'Next', backToProjects: 'All projects', menu: 'Menu', footerNote: 'Built from the same words as the planet.', notFoundTitle: 'Nothing here', notFoundBody: 'That page doesn’t exist. The projects are all listed on one page.', formHeading: 'Send me a message', formSent: 'Sent. I’ll write back.' }`
- `copyOverrides`: `{ aboutLede: 'The projects and the art each have their own page. This is the background behind both.' }`
- `entry`: `{ before: 'Prefer a more traditional website? View that ', link: 'here', after: '.' }`
- `returnPopup`: `{ enabled: true, delayMs: 1500, storageKey: 'kym-classic-return-closed', text: 'Want the interactive version?', link: 'Explore the planet', close: 'Close' }`

- [ ] **Step 1: Write the failing tests** in `tests/unit/classic/config.test.ts`:
  - `every page path is the base path or under it, and ids and paths are unique`: `classic.pages.every(p => p.path === CLASSIC_BASE || p.path.startsWith(CLASSIC_BASE + '/'))`, with Set sizes equal to `pages.length`.
  - `featured slugs all exist in projects`, and `projectGroups are real district ids, each once`.
  - `isClassicPath`: true for `/classic`, `/classic/`, `/classic/art`, `/classic/projects/beacon?x=1`. False for `/`, `/classical`, `/places/art`, `null`.
  - `normalisePath`: `'/classic/projects/beacon/?a=1#b'` gives `'/classic/projects/beacon'`, and `'/'` gives `'/'`.
  - `the copy has no em-dash and never says "matters"`: walk every string in `classic.copy`, `copyOverrides`, `entry`, `returnPopup` and each page's title and description. Expect none to contain `—` or match `/\bmatters\b/i`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/classic/config.test.ts`. Expected: FAIL (modules missing).
- [ ] **Step 3: Implement** `content/classic.ts` and `lib/classic/paths.ts` with the values above.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(classic): configuration and paths for the traditional site`

### Task 2: Theme defaults to night on the classic site

**Files:**
- Modify: `lib/theme.ts`
- Test: `tests/unit/theme.test.ts` (extend)

**Interfaces:**
- Consumes: `CLASSIC_BASE` from Task 1.
- Produces: `resolveTheme(opts: { stored: Theme | null; hour: number; classic?: boolean }): Theme`. With no stored choice and `classic` true, it returns `'night'`. `themeInitScript()` keeps its signature.

- [ ] **Step 1: Write the failing tests**:
  - `resolveTheme({ stored: null, hour: 12, classic: true })` is `'night'`. `resolveTheme({ stored: 'day', hour: 23, classic: true })` is `'day'`. `resolveTheme({ stored: null, hour: 12 })` is still `'day'`.
  - `themeInitScript` run with `new Function(script)()` under jsdom, with `window.history.replaceState({}, '', path)` set first and `Date` mocked to noon: `/classic` and `/classic/art` give `data-theme="night"`, `/classical` and `/` give `day`, and a stored `'day'` on `/classic` gives `day`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/theme.test.ts`. Expected: the new cases FAIL.
- [ ] **Step 3: Implement.** Add the `classic` flag to `resolveTheme`. In `themeInitScript`, embed `CLASSIC_BASE` and compute `c=(p===B||p.indexOf(B+'/')===0)` from `location.pathname`, then `t=stored?s:(c?'night':clock)`. In `ThemeProvider`'s fallback branch, pass `classic: isClassicPath(location.pathname)`.
- [ ] **Step 4: Run** `npx vitest run tests/unit/theme.test.ts tests/unit/hud/ThemeProvider.test.tsx`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(theme): the classic site starts at night unless the visitor chose`

### Task 3: Shared pieces lifted out of planet components

**Files:**
- Modify: `lib/artGroups.ts`, `components/panels/GalleryPanel.tsx`
- Modify: `content/projects.ts` (add `projectCopy`), `components/panels/ProjectPanel.tsx`
- Modify: `components/sections/ContactForm.tsx`
- Test: `tests/unit/artGroups.test.ts`, `tests/unit/panels/project.test.tsx`, `tests/unit/panels/contact.test.tsx` (extend)

**Interfaces:**
- Produces:
  - `artMedia(): Array<{ label: string; items: MediaItem[] }>` (the non-empty art groups as `GalleryPanel` builds them now) and `tattooMedia(): MediaItem[]` in `lib/artGroups.ts`
  - `export const projectCopy = { status: Record<ProjectStatus, string>, problem: 'Problem', built: 'What I Built', outcome: 'Outcome', sinceLaunch: 'Since Launch', visit: 'Visit' } as const` in `content/projects.ts`, with the values `ProjectPanel` uses today (`STATUS_WORD` moves here)
  - `projectStatusLabel(project: Project): string` (`statusLabel ?? projectCopy.status[status]`), also in `content/projects.ts`
  - `ContactForm` gains an optional `sentText?: string` prop (default `contact.mailbox.sent`)

- [ ] **Step 1: Write the failing tests**: `tattooMedia()` has one item per `tattooAlt` key, with `src` `/media/tattoo/<slug>.jpg`. `artMedia()` has no empty group. `projectStatusLabel` respects `statusLabel`. `<ContactForm sentText="X" />`, after a mocked successful submit (reuse the existing contact test's mock), shows `X`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/artGroups.test.ts tests/unit/panels`. Expected: the new cases FAIL.
- [ ] **Step 3: Implement**, and switch `GalleryPanel` and `ProjectPanel` over to the lifted pieces. Their rendered output must not change.
- [ ] **Step 4: Run** `npx vitest run`. Expected: the whole unit suite PASSES.
- [ ] **Step 5: Commit** `refactor: lift the art sets, project labels and sent line out of the planet panels`

### Task 4: Grouping projects and linking the two sites

**Files:**
- Create: `lib/classic/projects.ts`, `lib/classic/links.ts`
- Test: `tests/unit/classic/projects.test.ts`, `tests/unit/classic/links.test.ts`

**Interfaces:**
- Consumes: `classic`, `CLASSIC_BASE`, `classicPage`, `classicProjectPath` and `normalisePath` (Task 1), plus `places`, `districts`, `tourStops` and `placeById` from `content/world.ts`, `projects`, and `profileSections`.
- Produces:
  - `interface ProjectSection { id: string; heading?: string; projects: Project[]; notes: Array<{ name: string; summary: string }> }`
  - `interface ProjectGroup { district: District; sections: ProjectSection[] }`
  - `projectGroups(): ProjectGroup[]`: in `classic.projectGroups` order. Within a group, its `tourStops` are walked in order. A project place adds its project to the current section (the first section has `id` equal to the district id and no heading). A collection place starts a new section with `id = place.id` and `heading = place.name`, holding its `{project}` items as projects and its `{name, summary}` items as notes.
  - `projectGroup(slug: string): DistrictId | undefined`: the district of the group holding the project.
  - `projectBySlug(slug: string): Project | undefined`, and `neighbours(slug): { previous?: Project; next?: Project }` within the project's group, in group order.
  - `classicHrefFor(planetPath: string): string`. The path is normalised first. `/` goes to `/classic`. A profile section path goes to the classic page with the same id. `/places/<id>` goes by its place's `content.kind`: `project` to `classicProjectPath(slug)`, `collection` to `/classic/projects#<placeId>`, `about` to `/classic/about`, `principles` to `/classic/about#work-philosophy`, `interests` to `/classic/about#off-the-clock`, `gallery` to `/classic/art#art` or `/classic/art#tattoo-designs`, and `contact` to `/classic/contact`. Anything else goes to `/classic`.
  - `planetHrefFor(classicPath: string): string`. The path is normalised first. A classic page goes to its `planetHref`. `/classic/projects/<slug>` goes to the place showing that project, or to the collection place that holds it. Anything else goes to `/`.

- [ ] **Step 1: Write the failing tests**:
  - `every project appears in exactly one group section` (count over all groups equals `projects.length`, with no duplicates).
  - The `works` group's last section has `id: 'on-the-go'` and `heading: 'Currently building'`, holds `paragon`, `onboarding` and `arc-modules`, and has the note `Tech Processes`.
  - `neighbours('beacon').next?.slug === '403hq'`, and the first project in a group has no `previous`.
  - Round trip: for every project slug, `planetHrefFor(classicProjectPath(slug))` is a place path whose `classicHrefFor` is the same project path, or `/classic/projects#on-the-go` for collection-only projects.
  - `classicHrefFor('/places/beacon/?district=works')` is `'/classic/projects/beacon'`. `classicHrefFor('/places/nope')` is `'/classic'`. `classicHrefFor('/experience')` is `'/classic/experience'`. `planetHrefFor('/classic/projects/beacon/')` is `'/places/beacon'`. `planetHrefFor('/classic/art')` is `'/places/art'`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/classic`. Expected: FAIL.
- [ ] **Step 3: Implement** both modules as pure functions, with no React and no DOM.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(classic): project groups from the planet's districts, and links between the two sites`

### Task 5: Classic tokens and stylesheet

**Files:**
- Create: `lib/classic/tokens.ts`, `components/classic/classic.css`
- Modify: `tailwind.config.ts` (add the `c-*` colours), `app/globals.css` (overscroll rule only)
- Test: `tests/unit/classic/tokens.test.ts`

**Interfaces:**
- Produces: `classicTokens: Record<'day' | 'night', { bg: string; surface: string; raised: string; ink: string; muted: string; gold: string; onGold: string; tints: Record<DistrictId, string> }>`, as CSS variables `--c-bg --c-surface --c-raised --c-ink --c-muted --c-gold --c-on-gold --c-tint-<district>`, declared under `[data-site='classic']` (day) and `[data-theme='night'] [data-site='classic']` (night) in `classic.css`. Tailwind gets `c-bg`, `c-surface`, `c-raised`, `c-ink`, `c-muted`, `c-gold` and `c-on-gold` as `var(...)`.

Starting values (tune only if the contrast test fails):
- night: bg `#070B22`, surface `#111845`, raised `#1A2260`, ink `#F2F0FF`, muted `#BAC1EE`, gold `#F2C14E`, onGold `#12163A`. Tints are the district colours from `content/world.ts`.
- day: bg `#F4F7FF`, surface `#FFFFFF`, raised `#EAF0FF`, ink `#16193A`, muted `#1E274B`, gold `#8A5A0B`, onGold `#FFFFFF`. Tints are darkened versions of the district colours that reach 4.5:1 on bg and surface.

`classic.css` also holds: the page background (a faint radial gold and indigo glow over `--c-bg`), the reveal rule `html[data-js] [data-reveal]:not([data-shown]) { opacity: 0; transform: translateY(16px) }` with a transition on `cubic-bezier(0.22,1,0.36,1)`, a `@media (prefers-reduced-motion: reduce)` block that sets `transform: none; transition: none` for everything under `[data-site='classic']`, and the card hover lift (2px, `@media (hover: hover)` only). `app/globals.css` gets `html:has([data-site='classic']), html:has([data-site='classic']) body { overscroll-behavior: auto; }` so the classic site scrolls like a normal page.

- [ ] **Step 1: Write the failing tests**: in both themes, `ink` and `muted` on `bg`, `surface` and `raised` reach at least 4.5. `gold` on `bg` reaches at least 4.5. `onGold` on `gold` reaches at least 4.5. Every tint on `bg` and `surface` reaches at least 4.5. Every `classicTokens` value matches the hex declared in `classic.css` (read the file, as `tests/unit/tokens.test.ts` does). Put the contrast helper (WCAG relative luminance) in the test file, unless `tests/unit/tokens.test.ts` already exports one, in which case reuse it.
- [ ] **Step 2: Run** `npx vitest run tests/unit/classic/tokens.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the tokens, the CSS and the Tailwind colours.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(classic): Planet night tokens, tested for contrast`

### Task 6: The shell: nav, footer, return pop-up, reveal, layout

**Files:**
- Create: `components/classic/ClassicShell.tsx` (imports `./classic.css`), `components/classic/ClassicNav.tsx`, `components/classic/ClassicFooter.tsx`, `components/classic/ReturnPopup.tsx`, `components/classic/Reveal.tsx`, `components/classic/ui.tsx` (presentational pieces: `Section`, `Eyebrow`, `Card`, `Button`, `Divider`, `Figures`, `ResumeButton`)
- Create: `app/(classic)/classic/layout.tsx`
- Test: `tests/unit/classic/shell.test.tsx`, `tests/unit/classic/boundary.test.ts`

**Interfaces:**
- Consumes: Tasks 1, 4 and 5. `NameLogo` and `ThemeToggle` (with `bare` and the classic classes). `readStored` and the matching write function from `lib/deviceStorage.ts`.
- Produces:
  - `ClassicShell({ children }: { children: ReactNode })`: a root `<div data-site="classic">` with the skip link, `ClassicNav`, `<main id="main">`, `ClassicFooter` and `ReturnPopup`. The layout and the classic 404 (Task 11) both use it.
  - `Reveal({ as?, children, delay? })`: sets `data-reveal`, and adds `data-shown` once the element intersects (IntersectionObserver, `threshold: 0.1`, then disconnects). Without IntersectionObserver, it shows at once.
  - `ui.tsx`: `Section({ id?, tint?: DistrictId, eyebrow?, title, children })` (an `h2`, or the `h1` when `level={1}`), `Card({ href?, tint?, children })`, `Button({ href, variant: 'primary' | 'ghost', external?, download?, children })` (external adds `EXTERNAL_LINK` from `lib/profile.ts` and screen-reader text `profileCopy.contact.newTab`), `Figures({ figures })`, `ResumeButton()` (reads `site.resumePath` and `resumeLabel`), and `Divider()` (a hairline with a ✦ in the middle, `aria-hidden`).

Behaviour to pin:
- `ClassicNav`: the signature links to `/classic`. Links come from `classic.pages`, with `aria-current="page"` on the current one (usePathname plus `normalisePath`; a project page marks Projects). Then `ThemeToggle`, then a plain `<a>` reading `classic.copy.interactive` to `planetHrefFor(pathname)`. At 820px and below, the links, the toggle and the interactive link fold into a native `<details>` with summary `classic.copy.menu`.
- `ClassicFooter`: the contact links via `contactLinks(site)`, `ResumeButton`, the interactive `<a>`, `© <current year> Kylee McCarthy`, and `classic.copy.footerNote`.
- `ReturnPopup`: renders nothing if `classic.returnPopup.enabled` is false. Otherwise, after `delayMs`, it shows unless `readStored('session', storageKey) === '1'`. It is an `<aside aria-label={returnPopup.text}>` inside a polite live region, holding the text, a plain `<a>` to `planetHrefFor(pathname)`, and a close `<button aria-label={returnPopup.close}>`. Closing stores `'1'` and hides it. It is fixed bottom-right, never takes focus, slides in (no slide under reduced motion), and has `z-index` below the nav's `<details>` menu.

- [ ] **Step 1: Write the failing tests** (`vi.useFakeTimers()`; mock `next/navigation`'s `usePathname`):
  - The pop-up is absent before 1500ms and present after. Its link `href` is `/places/beacon` on `/classic/projects/beacon`. Pressing close hides it, and a re-render does not bring it back. With `sessionStorage.getItem` throwing, it still shows and still closes. With `enabled: false` (via `vi.mock` of the config) it never renders.
  - Nav: `aria-current` is on Projects at `/classic/projects/aura`. The interactive link is an `HTMLAnchorElement` whose `href` ends in `/places/aura`, and the element was not rendered by `next/link` (assert there is no `data-next-link`, or assert the module does not import `next/link` with `importsOf`).
  - Boundary: `threePackages(clientPackages('app/(classic)/classic/layout.tsx'))` is `[]`, and no file reachable from it is under `components/world/` (extend `clientPackages`'s walk, or add a small `reachableFiles(entry)` helper beside it in `tests/unit/importGraph.ts`).
- [ ] **Step 2: Run** `npx vitest run tests/unit/classic`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement** the components and `app/(classic)/classic/layout.tsx` (`export default function ClassicLayout({ children }) { return <ClassicShell>{children}</ClassicShell> }`).
- [ ] **Step 4: Run** `npx vitest run`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(classic): the shell, with its nav, footer and the way back to the planet`

### Task 7: Metadata helper and the Home page

**Files:**
- Create: `lib/classic/metadata.ts`, `app/(classic)/classic/page.tsx`, `components/classic/ProjectCard.tsx`
- Test: `tests/unit/classic/home.test.tsx`, `tests/unit/classic/metadata.test.ts`

**Interfaces:**
- Consumes: Tasks 1, 3, 4 and 6, plus `shareImage` from `lib/shareImage.ts`.
- Produces:
  - `classicMetadata(id: ClassicPageId): Metadata` (shaped like `profileMetadata`: `title` is the page label, except home uses `{ absolute: site.title }`, with `description`, `alternates.canonical: page.path`, and `openGraph`/`twitter` carrying `shareImage`).
  - `projectMetadata(project: Project): Metadata` (title is the project name, description is `project.headline`, canonical is `classicProjectPath(slug)`, the OG image is the project hero when it has one, else `shareImage`).
  - `ProjectCard({ project, tint })`: a link to `classicProjectPath(slug)`, the hero image at 16:10 (or a tinted panel with the project's initial when there is no hero), name, descriptor, `projectStatusLabel`, and `StackChips` limited to the first 4.

Home content, in order: the hero (eyebrow `site.roleLine`, `h1` with `NameLogo` and screen-reader text `site.name`, `hero.headline`, `hero.why`, `ResumeButton`, a `Button` to the contact page, and the portrait `/kylee-portrait-2026.webp` with `site.portraitAlt`), `Figures` with `proof`, `Divider`, "Featured projects" (the cards for `classic.featured`, each tinted by `projectGroup`, plus the "All projects" link), "Experience" (the current role from `newestFirst(milestones)[0]` with `roleDates`, `employer.name`, its `detail`, and the "Full work history" link), then two teaser cards ("About me" with `lead.statement`, and "Art & design" with `artIntro`'s lede and one art image).

- [ ] **Step 1: Write the failing tests**: Home renders exactly one `h1`, containing `site.name`. It shows `hero.headline`, every `proof` value, and one card per featured slug in config order. The résumé link has `download` and `href` equal to `site.resumePath`. `classicMetadata('projects').alternates.canonical === '/classic/projects'`. `projectMetadata(beacon).openGraph.images[0]` is Beacon's hero `src`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/classic`. Expected: FAIL.
- [ ] **Step 3: Implement.** The page exports `metadata = classicMetadata('home')`.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(classic): the home page`

### Task 8: Projects index and project pages

**Files:**
- Create: `app/(classic)/classic/projects/page.tsx`, `app/(classic)/classic/projects/[slug]/page.tsx`, `components/classic/ProjectDetail.tsx`
- Test: `tests/unit/classic/projects-pages.test.tsx`

**Interfaces:**
- Consumes: `projectGroups`, `projectBySlug` and `neighbours` (Task 4), `ProjectCard` and `projectMetadata` (Task 7), `projectCopy` and `projectStatusLabel` (Task 3), `caseStudies` and `placardCopy`, `Gallery`, `StackChips`.
- Produces: `generateStaticParams()` returns `projects.map(p => ({ slug: p.slug }))`, with `export const dynamicParams = false`, and `generateMetadata` uses `projectMetadata`. On an unknown slug (defensive), the page calls `notFound()`.

The index: an `h1` "Projects", `classic.copy.projectsLede`, then one `Section` per group (`id={district.id}`, `tint`, eyebrow `district.name`, title `district.blurb`). Each group section renders its `ProjectSection`s as card grids, with a sub-heading (`h3`, `id={section.id}`) where `heading` is set, and notes as plain cards with no link.

The detail page: a back link to `/classic/projects`, eyebrow (the district name), `h1` (the name), descriptor, the status pill, links as `Button external` (label `link.label ?? projectCopy.visit`), the hero image at its own shape when `size` is set (else 16:10), `headline` as the lead, then the passages under `projectCopy` labels (each only when present), the facts as a definition list, the placard from `caseStudies` as a `<details>`, the `Gallery`, `StackChips` in full, and previous and next cards from `neighbours`.

- [ ] **Step 1: Write the failing tests**: the index renders one section per `classic.projectGroups` entry, with an `id` matching the district, and every project name appears once. `ProjectDetail` for `beacon` shows its headline, its passages and its links (with the new-tab text). `ProjectDetail` for a project with no media, links or facts (use `onboarding`, or a fixture made from it with those fields removed) renders no `img`, no empty `dl`, and none of the labels for missing passages. `generateStaticParams()` covers every project.
- [ ] **Step 2: Run** `npx vitest run tests/unit/classic`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(classic): the projects page and a page for each project`

### Task 9: Experience and About pages

**Files:**
- Create: `app/(classic)/classic/experience/page.tsx`, `app/(classic)/classic/about/page.tsx`, `components/classic/Timeline.tsx`
- Test: `tests/unit/classic/experience-about.test.tsx`

**Interfaces:**
- Consumes: `summary` and `skills` (`content/profile.ts`). `employer`, `milestones`, `growth` and `education` (`content/timeline.ts`). `about`, `lead` and `build` (`content/about.ts`). `principles` and `offTheClock`. `roleDates` and `newestFirst` (`lib/profile.ts`). `classic.copyOverrides.aboutLede`.

Experience: `h1` `classicPage('experience').title`, then `summary`, `ResumeButton`, `employer.name`, `employer.where` and `employer.tenure`, a `Timeline` of `newestFirst(milestones)` (title, `roleDates`, the points as a list, with the current role marked by the gold dot), `Figures` from `lead.figures` and `build.figures`, `growth.label` with its series as figures and `growth.note`, Education, and Skills (one card per group, items as chips, and the `note` when present).

About: `h1` `classicPage('about').title`, `about.eyebrow`, then `copyOverrides.aboutLede` (never `about.lede`), `about.arc.heading` and `about.arc.lede`, the day job (`lead.eyebrow`, `lead.statement`, `lead.context`), still building (`build.*`), a `Section id="work-philosophy"` with `principles.heading`, `principles.eyebrow` and the three items, and a `Section id="off-the-clock"` with `offTheClock.heading` and its items.

- [ ] **Step 1: Write the failing tests**: on Experience, the first role listed is `Director of Technology Operations` with `Nov 2022 – Present`. Every skill group heading and every degree appear. About contains `#work-philosophy` and `#off-the-clock`, shows `copyOverrides.aboutLede`, and does **not** contain `about.lede`'s text.
- [ ] **Step 2: Run** `npx vitest run tests/unit/classic`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(classic): experience and about pages`

### Task 10: Art and Contact pages, sitemap, and the route-file check

**Files:**
- Create: `app/(classic)/classic/art/page.tsx`, `app/(classic)/classic/contact/page.tsx`
- Modify: `app/sitemap.ts`
- Test: `tests/unit/classic/art-contact.test.tsx`, `tests/unit/classic/routes.test.ts`

**Interfaces:**
- Consumes: `artMedia` and `tattooMedia` (Task 3), `artIntro` and `tattooIntro`, `Gallery` (variant `wall`), `contactLinks(site)`, `ContactForm` with `sentText={classic.copy.formSent}`, and `contact.mailbox.hint`.

Art: `h1` `classicPage('art').title`, a `Section id="art"` with `artIntro` and one `Gallery` per `artMedia()` group, then a `Section id="tattoo-designs"` with `tattooIntro` and `Gallery items={tattooMedia()}`.

Contact: `h1` `classicPage('contact').title`, the contact links (with `site.location` under `profileCopy.contact.location`), then a form section headed `classic.copy.formHeading` with `contact.mailbox.hint` and `ContactForm`.

Sitemap: append every `classic.pages` path and every `classicProjectPath(slug)`, with priority 0.6.

- [ ] **Step 1: Write the failing tests**:
  - Art has `#art` and `#tattoo-designs`, and the image count equals the art count plus the tattoo count.
  - Contact renders the email link and the form heading, and does not contain "Send me a letter".
  - `routes.test.ts`: for every `classic.pages` entry, a `page.tsx` exists at `app/(classic)` + `path` (`existsSync`). `sitemap()` contains every classic page and project URL.
- [ ] **Step 2: Run** `npx vitest run tests/unit/classic`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(classic): art and contact pages, and the classic pages in the sitemap`

### Task 11: The 404 picks the right site

**Files:**
- Create: `components/NotFoundSwitch.tsx` (client), `components/classic/ClassicNotFound.tsx`
- Modify: `app/not-found.tsx`
- Test: `tests/unit/classic/notfound.test.tsx`

**Interfaces:**
- Consumes: `isClassicPath` (Task 1) and `ClassicShell` (Task 6).
- Produces: `NotFoundSwitch({ planet, classic }: { planet: ReactNode; classic: ReactNode })` renders `classic` when `isClassicPath(usePathname())`, else `planet`. `app/not-found.tsx` passes its current JSX as `planet` and `<ClassicShell><ClassicNotFound /></ClassicShell>` as `classic`, so the planet's 404 is unchanged and stays server-rendered. `ClassicNotFound` shows an `h1` with `classic.copy.notFoundTitle`, `notFoundBody`, and a `Button` to `/classic/projects`.

- [ ] **Step 1: Write the failing tests**: with `usePathname` mocked to `/classic/projects/nope`, the classic copy renders. With `/places/nope`, the planet node renders.
- [ ] **Step 2: Run** `npx vitest run tests/unit/classic/notfound.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npx vitest run`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(classic): unknown classic addresses get the classic 404`

### Task 12: The way in from the planet, and the browser tests

**Files:**
- Create: `components/hud/ClassicLink.tsx`
- Modify: `components/hud/Header.tsx` (home: under `<Proof />`, inside the `data-gives-way` block), `app/(world)/layout.tsx` (corner variant), `components/hud/ProfileNav.tsx` (an item in `.profile-menu-phone`), `components/world/WorldLoader.tsx` (the poster variant when `status === 'failed'`)
- Modify: `playwright.config.ts` (`use.launchOptions: { args: ['--mute-audio'] }`), `tests/e2e/a11y.spec.ts` (classic routes)
- Create: `tests/e2e/classic.spec.ts`
- Test: `tests/unit/hud/ClassicLink.test.tsx`

**Interfaces:**
- Consumes: `classicHrefFor` (Task 4) and `classic.entry` (Task 1).
- Produces: `ClassicLink({ variant }: { variant: 'header' | 'corner' | 'menu' | 'poster' })`, a client component. It renders `{entry.before}<a href={classicHrefFor(pathname)}>{entry.link}</a>{entry.after}` with a plain `<a>`. The `corner` variant returns null on `/` (home already has the header one) and is hidden at 820px and below (the phone menu has it). The `menu` variant renders only the link, with text `entry.before + entry.link + entry.after` styled as a `profile-menu-link`. The `poster` variant is a large glass card centered over the poster. Builder's call: where exactly the corner sits. It must not overlap the header nav, `#view-readout`, the tour bar or the legend on `/places/beacon` and `/about` at 1280×800.

- [ ] **Step 1: Write the failing unit tests**: on `/places/beacon`, the header variant's link has `href` `/classic/projects/beacon`, and the paragraph's text is exactly `Prefer a more traditional website? View that here.`. The corner variant renders nothing on `/`. The link is an anchor not rendered by `next/link`.
- [ ] **Step 2: Write `tests/e2e/classic.spec.ts`** (import `test` and `expect` from `./canvas`):
  - Every classic page and three project pages return 200 with one `h1`. No request URL matches `/three|react-three|WorldCanvas/`, and no `<canvas>` exists.
  - From `/places/beacon`, clicking "here" lands on `/classic/projects/beacon`. After 1.5s the pop-up's "Explore the planet" leads back to `/places/beacon`. On `/classic`, closing the pop-up and reloading keeps it closed.
  - With nothing stored at 12:00 (`page.clock.setFixedTime`), `/classic` has `data-theme="night"` and `/` has `day`.
  - `/classic/projects/nope` and `/classic/nope` return 404 and show `classic.copy.notFoundTitle`.
  - In the mobile project: the menu opens and reaches Contact. On `/classic`, `/classic/projects`, `/classic/projects/jimothy-and-pidge` and `/classic/experience`, `document.documentElement.scrollWidth <= window.innerWidth`.
  - With `javaScriptEnabled: false` on `/classic/projects`, the first project card is visible (opacity 1).
  - On `/classic/contact`, the form submits with the test Turnstile keys and shows `classic.copy.formSent`.
  - No `securitypolicyviolation` events on `/classic` and `/classic/contact`.
  - Add the seven classic page paths and `/classic/projects/beacon` to `a11y.spec.ts`'s sweep in both themes. Classic pages have no `#labels`, so use a settled check that waits only for `data-theme`.
- [ ] **Step 3: Run** `npx vitest run tests/unit/hud/ClassicLink.test.tsx`. Expected: FAIL.
- [ ] **Step 4: Implement** `ClassicLink` and the four placements.
- [ ] **Step 5: Run the full verification**: `npm run typecheck && npm run lint && npx vitest run && npx playwright test`. Expected: all PASS. The e2e suite builds the site itself (a cold build takes a few minutes). If an existing e2e test flakes (the hover-grace test at `tests/e2e/world.spec.ts` is known to), re-run it alone before treating it as broken.
- [ ] **Step 6: Commit** `feat: the way in from the planet to the classic site, and its browser tests`

---

## After the last task

Kylee reviews it in her own browser (`npm run dev`, then http://localhost:3000/classic). Do not open or drive her screen. List for her the DRAFT wording in `content/classic.ts` and the calls in the spec's "Calls made for Kylee", including the featured project pick. Nothing is pushed until she asks.
