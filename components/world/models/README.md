# Building a landmark

Every place on the planet has a landmark, modelled in code from the kit in
`kit.tsx`. This is how to build one so that it holds up close. The bar, from
the spec: **a close-up screenshot of any landmark should look like a frame
from a stylised anime film, not a toy.** The first sketch was rejected as
"childish/cartoony": blocky toy shapes, thick black outlines, primary colours.
The kit makes the better result the easy one; these rules keep it that way.

`GenericModel.tsx` is the worked example. Read it before starting.

## The frame you are working in

- Model units. The ground is y = 0, +Y is up, and **+Z is the front**: south,
  toward the camera as it arrives. Put the door, the sign, the face on +Z.
- `OnGround` (in `Places.tsx`) scales a landmark by `MODEL_SCALE` (0.088 world
  units per model unit) and stands it on its place.
- **Footprint:** stay within **1.3** model units of the origin across the
  ground and no taller than **2.6** (`FOOTPRINT` in the kit). Trees and city
  blocks keep clear of that circle. In development, `Footprint` (wrapped
  round every landmark by `Places`) warns in the console if any vertex leaves
  it.
- **Height:** build to `place.height` (in `content/world.ts`). The camera's
  framing (`focusPose`) and the label above the landmark are placed from it,
  so a landmark much shorter or taller than its place says will be framed
  badly. If the design needs another height, change the place's `height`.
- A landmark is a component taking `{ place, district }` (`ModelProps`),
  registered under its model key in `registry.ts`.

## The rules

1. **Proportions before detail.** Block out the main masses first and look
   at them from the camera. Real objects have proportions: doors about twice
   as tall as wide, storeys about 0.45–0.5 units here, roofs a third of a small
   building's height. A wrong mass cannot be saved by detail.
2. **Bevel every edge a real object has.** The parts do this by default
   (`Block` 0.04, round parts 0.03, plates 0.012). Do not turn bevels off to
   make something look crisp; make the bevel smaller. The bevels carry the
   edge light, which is most of what lifts a shape from a toy block.
3. **Three levels of detail on every landmark:**
   - the **main mass** (walls, a tower, a tent, a mountain);
   - **secondary forms**: roofs, doors, windows, trim bands, frames, steps,
     railings;
   - **small props that reward a close-up**: a lamp, a sign, a planter, a
     cat, a mailbox flag.
   A landmark with only the first level is a toy.
4. **Colour only from the `landmark` palette** (`content/sky.ts`) **and the
   district's colour** (`district.color`). Never a hex value in a component.
   Mix them with `blend(a, b, k)`: a light wall is the district colour blended
   toward `cream`; a deep roof or door is it blended toward `indigo`. Use the
   pure district colour sparingly, for accents. Blend toward `indigo`, never
   toward black, to darken.
5. **The front faces +Z**, and the landmark should also read from the sides
   and back: the camera can circle it.
6. **Stay in the footprint** (1.3 round, 2.6 tall).
7. **Windows are `Glass`** (a `Window` has it already): sky by day, lit at
   night. **Things that shine use `Lit`**: lamps, signs, screens. Nothing
   else glows; the bloom is for things that are actually bright.
8. **Three things come free; do not fight them.** Every landmark stands in a
   soft contact shadow, every kit surface is painted a little deeper and
   cooler at the ground and lighter toward the top, and every window pane
   follows the time of day. Do not paint fake shadows or gradients on top.

## Which part to reach for

All parts take `at` (where their origin goes) and `rot` (Euler angles in
radians), a `color`, and `outline={false}` to drop the line.

| Part | For | Origin (`at`) |
| --- | --- | --- |
| `Block({ size, bevel? })` | walls, slabs, trim, posts, steps: anything boxy | centre |
| `Tube({ top, bottom, height, sides? })` | towers, columns, posts, pipes, drums; `sides` ≤ 8 makes a faceted prism with a face to the front | base centre |
| `Peak({ radius, height, sides? })` | spires, turret roofs, cones, peaks; `sides` 4 is a pyramid | base centre |
| `Blob({ radius, squash? })` | shrubs, heads, knobs, foliage, rounded bodies | centre |
| `Turned({ profile })` | anything round and shaped: vases, pots, bells, domes, finials. `profile` is (distance from the axis, height) pairs from bottom to top, starting and ending on the axis; every corner is softened for you | axis at y = 0 |
| `Roof({ size, style?, overhang?, courses? })` | pitched roofs over a rectangle `[width, rise, depth]`: `gable` (ridge left–right, the default), `hip`, `shed` (lean-to rising to the back). Gable and shed roofs get tile courses and a ridge cap | middle of the underside (the wall top) |
| `Extruded({ shape, depth })` | shaped plates: stars, crowns, signs, awnings' scalloped edges, letters. `shape` is an outline in XY; `starOutline` and `roundedRectOutline` make common ones. (Named `shape`, not `outline`, because `outline` is the line switch on every part.) | centre, facing +Z |
| `Glass({ size, day?, lit? })` | a window pane: by day the palette's cool `glass` with the sky in it (darker toward the bottom, one soft diagonal highlight, tinted warm at sunset), warming through dusk into the `lit` glow at night, which blooms | centre |
| `Lit({ size })` | a lamp, a lit sign or a screen: the same glow day and night, brightening as the light falls. Use `landmark.lit` | centre |
| `Window({ size: [w, h], frame?, glass?, bars?, sill? })` | a framed `Glass` pane with glazing bars and a sill; `glass` is its night glow | middle of the opening on the wall's face; stands out toward its +Z |
| `Door({ size: [w, h], color, frame? })` | a panelled door in a frame with a knob and a step | middle of the threshold on the wall's face |
| `Picture({ src, size: [w, h], lit? })` | a real image on a surface (capsule art, a painting). Shows a neutral plate until it loads, or if it never does. `lit` for a backlit sign | centre, facing +Z |

Identical parts share one geometry automatically (a cache keyed by their
parameters), so repeat a window twenty times freely. Sizes that differ by
less than 0.0001 share.

Round parts pick their own number of sides from their size (`roundSides`:
about 15 for a pot, 20 for a tower, up to 40 for a big dome); pass `sides`
only to make something deliberately faceted (8 or fewer) or smoother.

Do not scale a kit part, or a group of them, to size it: the outline and the
bevels scale with it. Give the part its real size instead.

## Outlines

Lines are thin and dark indigo (`terrain.outline`), never black, never thick.
Every part draws its own: a copy of the part drawn on its back faces, a fixed
width (`OUTLINE.part`, 0.009 units, about a pixel and a half at a place)
outside the surface. Where two parts meet, the line shows the seam.

| Parts | How the line is made |
| --- | --- |
| `Block`, `Tube`, `Peak`, `Turned`, `Roof`, `Lit`, `Glass` | the part's own geometry pushed out along its normals in the vertex shader (`outlineShellMaterial`). Exactly even, for long, thin, flat or hollow parts too, because every edge is bevelled and the normals are continuous (a `Block` is a chamfered box whose chamfers carry its faces' normals, `chamferedBox`) |
| `Blob` | a scaled copy, `outlineScale(radius, width)` per axis: a sphere's offset is a bigger sphere |
| `Extruded` | a second extrusion grown by the line's width: its flat-shaded sides would crack a pushed line |
| `Picture` | none (it sits on a frame you build) |

`outlineScale` is the rule for compact convex parts outside the kit (the
scatter's trees use the same idea).

Use `outline={false}` for tiny details (glazing bars, door panels, hangers)
and faces set flush into another part: a line on everything turns into noise.

## What every landmark gets for free

- **A contact shadow.** `Places` draws a soft round shadow under every
  landmark (`ContactShadow`): the ground multiplied toward the look's shade
  colour, so blue-violet by day and nearly gone at night, solid in the middle
  and fading to nothing at the edge, bent to follow the planet's curve. It is
  the footprint's size by default (1.04). A model sets its own radius, or
  none, with a property on its component: `MyLandmark.shadow = 0.8`, or
  `MyLandmark.shadow = false` for something that floats.
- **Painted surfaces.** Every kit surface is a little deeper and cooler at
  the ground and a little lighter toward the top (about 7 percent from the
  ground to 2.2 units up, `PAINT`), measured in the landmark's own space, so
  it reads as painted rather than as flat CG. It never brightens anything past
  white, so it never feeds the bloom.
- **Glass that follows the day.** See `Glass` above. Window glass reads as
  glass by day and as lit windows at night without the landmark doing
  anything.

## Motion

Wrap moving parts in `Bob` (float up and down), `Spin` (turn about the
upright) or `Sway` (rock about an axis: flags, tails, signs). Each turns its
children about its own origin, placed by its `at`, so build the children
around the pivot. They run from the shared clock, `lookUniforms.time`, which
stands still under reduced motion, so they stop with it. For any other
motion, read `lookUniforms.time.value` in `useFrame`; never a clock of your
own.

## Batching and the budget

`Places` wraps every landmark in `Batched`: once it has mounted, its still kit
parts are merged into one mesh per material, so a landmark of a hundred parts
and their outlines draws in about twenty calls. Anything inside `Bob`, `Spin`
or `Sway` stays live, and so does a `Picture`. The consequence: **a
landmark's parts must not change after mounting.** Anything that moves or
changes goes inside a motion helper (or is drawn outside the kit).

The world is drawn on phones and in software in the tests, and nineteen
landmarks add up. The generic building is about 12,000 triangles with its
outlines; aim for no more than about 20,000 per landmark. Spend triangles
where the camera looks (the front, the silhouette), use `outline={false}`
on tiny details, and prefer one well-proportioned part over three small ones.

## Materials and disposal

The kit's materials are shared (`celMaterial`, `outlineShellMaterial`,
`outlineMaterial`, `glowMaterial`, `glassMaterial`, `contactShadowMaterial` in
`../materials.ts`). Every mesh that uses
one passes `dispose={null}`, or react-three-fiber frees the shared material
under every other landmark when one unmounts. The kit's parts already do.
Geometry and materials a landmark makes itself, outside the kit, it disposes
of on unmount (`useEffect` cleanup).

## Reviewing a close-up

Build the site (`npm run build && npm run start`), fix the clock and open the
place: `/places/<id>` once the canvas wrapper reports
`data-rig-mode="focus"`. Look at it at 14:00, 18:00 and 23:00, at full
quality (do not set `window.__worldRenderScale`). Then check:

- [ ] It says what it is without its label.
- [ ] The masses are in proportion; nothing looks like a stack of toy blocks.
- [ ] Every edge a real object has is bevelled and catches a soft highlight.
- [ ] Lines are thin and even, indigo, not black; no line is doubled or broken.
- [ ] Shadows are coloured (blue by day, violet at sunset, indigo at night).
- [ ] All three levels of detail are there, and the props reward a close look.
- [ ] Colours are from the palette and the district colour; nothing reads as a
      flat primary.
- [ ] By day the windows read as glass with the sky in it, not as coloured
      rectangles; at dusk they start to warm; at night they glow and catch the
      bloom, and nothing else does.
- [ ] It sits in its contact shadow: grounded by day, not floating.
- [ ] It reads from the sides and back as the camera circles.
- [ ] It stays in its footprint (no console warning in development), stands
      on the ground, and nothing floats or pokes through.
- [ ] It holds still under reduced motion.
