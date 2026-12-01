# SyncBridge landmark — design

Approved by Kylee on 2026-12-01 ("looks good", stone arch footbridge).

## Intent

SyncBridge is the department's hiring take-home: a small internal tool that
syncs regional account exports into a CRM, with one vague user ticket for the
candidate to work. It is one of the ten platforms Kylee built and is in use,
so it gets its own place on the planet like every other production project.
The landmark should say "data crossing from one system to another" at a glance.

## Goals / non-goals / anti-goals

- Goal: a landmark that meets the modelling README's bar (a stylised anime
  frame, not a toy), three levels of detail, inside the full 1.3 footprint and
  the triangle and draw budgets.
- Non-goal: new kit parts. Everything is built from the existing kit.
- Anti-goal: anything on the card, the guide line or the model that gives
  away the take-home's answer. The site is public and candidates can read it.

## Approaches

1. **Stone arch footbridge over a stream (chosen).** Reads as crossing from one
   bank to another; suits the cel-shaded look; room for props on both banks.
2. Rope suspension bridge. Playful, but thin cables do not read at this scale.
3. Covered wooden bridge. Readable from far off, but reads as another house.

## Design

- **Place:** `syncbridge`, district `works`, at lat 39, lon −15 (15° from its
  nearest neighbour, so the full footprint and no neighbour shrinks), model
  key `bridge`, height 1.0. Appended to `places` so the seeded scenery of the
  existing places is disturbed as little as possible.
- **Main mass:** a stone arch bridge running left–right (X) over a stream that
  runs front to back (Z), so the camera, arriving from +Z, sees the arch's side
  and the water passing under it.
- **Secondary forms:** voussoir ring and parapets with coping, the banks'
  stone abutments, a timber-edged deck, steps or ramps down at each end,
  stones rimming the water.
- **Props:** a lamp post at each end (`Lit`), crates of exports stacked on the
  left bank, a small office kiosk with a lit window on the right bank (the
  CRM side), a ticket pinned to the near lamp post, shrubs and reeds.
- **Colour:** stone from the `landmark` palette; the district blue only as an
  accent (the kiosk door, the crate labels).
- **Height:** the lamp tops stand at the place's height, built through
  `heightWithin` with `Bridge.heights = [0.9, 1.3]`.
- **Copy:** the card is in `content/projects.ts` (describes the exercise, never
  the bug). Guide line: "My hiring take-home: a real-feeling internal tool and
  one vague ticket. Candidates walk us through what they found."

## Left to the builder

Exact proportions, the arch's profile, part choice and the triangle spend,
judged at the close-up review (README "Reviewing a close-up").
