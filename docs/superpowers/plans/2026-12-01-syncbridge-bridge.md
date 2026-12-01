# SyncBridge landmark Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the SyncBridge card its own place on the planet: a stone arch footbridge landmark in the Professional Projects district, then ship `dev` to `main` and production.

**Architecture:** A new kit-built landmark component (`Bridge`) registered under model key `bridge`; a new `Place` appended to `content/world.ts`; a guide line. Every planet-wide sweep (footprint, budgets, tour, labels) picks the place up from data, so no special-casing.

**Tech Stack:** Next.js 16, React Three Fiber, the landmark kit (`components/world/models/kit.tsx`), Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-01-syncbridge-bridge-design.md`

## Global Constraints

- Colours only from `landmark` (`content/sky.ts`) and `district.color`, mixed with `blend`; no hex in the component.
- Solid geometry within the place's allowed radius (1.3 at lat 39, lon −15) and 2.6 tall; ≤ `TRIANGLE_BUDGET` triangles and ≤ `DRAW_BUDGET` draws.
- Front faces +Z. Glass for windows, `Lit` for lamps; nothing else glows.
- No copy or prop may reveal the take-home's answer.
- Commits carry no attribution trailers (the repo's hook rejects them).

## Review Focus

- Height range ends (0.9 and 1.3): lamps and arch still stand on their parts — covered by `describeLandmark('bridge')`, which mounts both ends.
- Reduced motion: the landmark holds still — no motion helpers are used except the water's own rings.
- Planet totals with a 21st place: `landmarks.test.tsx` sums every place against `PLANET_TRIANGLE_BUDGET` / `PLANET_DRAW_BUDGET`; if over, raise the budget constant deliberately with its reason, not by trimming other landmarks.
- The d20 egg's resting spot and the tour/camera rig read `places`: their existing tests must still pass with the new place.
- Day/dusk/night close-ups at 14:00, 18:00, 23:00 per the README checklist.

---

### Task 1: The `Bridge` landmark

**Files:**
- Create: `components/world/models/Bridge.tsx`
- Modify: `components/world/models/registry.ts` (import, `bridge: Bridge`), `content/types.ts` (`ModelKey` gains `'bridge'`)
- Test: `tests/unit/world/landmark.bridge.test.tsx` (`describeLandmark('bridge')`)

**Interfaces:**
- Produces: `export function Bridge({ place, district }: ModelProps)` with `Bridge.heights = [0.9, 1.3] as const` and `Bridge.shadow` (number ≤ the allowed radius).

- [ ] Write `landmark.bridge.test.tsx` containing `describeLandmark('bridge')`; it fails (no place uses the key yet, and the key is unknown).
- [ ] Add the key and the component: arch over a Z-running stream (`Water` in a stone rim), parapets with coping, abutments, end steps, a lamp at each end at the place's height, export crates on the left bank, a kiosk with a `Window` and a district-blue door on the right bank, a ticket on the near lamp post, shrubs/reeds.
- [ ] Commit with Task 2 (the landmark test cannot pass until a place uses the key).

### Task 2: The place, the guide line, the README table

**Files:**
- Modify: `content/world.ts` (append `{ id: 'syncbridge', district: 'works', name: 'SyncBridge', descriptor: 'The hiring take-home', at: { lat: 39, lon: -15 }, model: 'bridge', height: 1.0, content: { kind: 'project', slug: 'syncbridge' } }`), `content/guide.ts` (`syncbridge` line from the spec), `components/world/models/README.md` (regenerate the footprint table from `footprintTable(places)`).
- Test: the existing unit suite (`world/content` "shows every project exactly once" now passes; `landmarks.test.tsx`; tour, labels, index, d20, rig tests).

- [ ] Run `npx vitest run tests/unit`; expected: all pass. Fix any test that pins the place count or tour order by updating it to the new data.
- [ ] `npx tsc --noEmit` passes.
- [ ] Commit: `feat: SyncBridge gets its landmark, a stone footbridge over a stream`.

### Task 3: Close-up review

- [ ] `npm run build && npm run start`; open `/places/syncbridge`; screenshot at 14:00, 18:00 and 23:00 and from the side; walk the README checklist; fix and re-shoot until it passes. Screenshots go under `docs/superpowers/review/` (git-ignored).
- [ ] Run the e2e suite (`npx playwright test`); expected: pass.
- [ ] Commit fixes.

### Task 4: Branches, merge, push, deploy

- [ ] CI (`.github/workflows/ci.yml`) runs on pushes to `main` and `dev`.
- [ ] Tag `tiny-planet` as `archive/tiny-planet`, push the tag, delete the branch.
- [ ] Push `dev`; fast-forward `main` to `dev`; push `main` (Vercel deploys `main`).
- [ ] Confirm the production deploy serves the new place (`https://www.kyleemccarthy.com/places/syncbridge`).
- [ ] Only `main` and `dev` remain, locally and on GitHub; no extra worktrees.
