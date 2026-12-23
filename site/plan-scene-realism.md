# Plan: a more lifelike 3D scene at the same frame cost

**Status:** plan only, nothing is implemented. Written 2026-12-23 on branch `scene-realism` (from `main`, `15020ff`).
**Reader:** the context that implements it. You need no other conversation; everything you need is here or in the files named here.

## 1. The task

The owner of this CV site asked for the 3D part of the page to become much more lifelike, more interesting and more professional, without slowing the page down.

The themes stay: deep space with a ringed planet and a satellite, the career graph in the hero, a steel throwing star and a dusk landscape behind the contact section. The work is in *how they are made*: surface, light, edges and motion.

Three rules decide every trade-off:

1. **Frame cost must not rise.** Section 3 has the numbers, section 4 the tool that checks them.
2. **It stays a background.** Text on it keeps a contrast of at least 4.5:1.
3. **Recognisable beats physically exact.** The owner rejected a correctly backlit planet because its rings did not look like rings.

### What the owner has already decided

- No torn or ridge-shaped section edges. No italics. The film-title name stays as it is.
- The planet's rings pass visibly **in front of** the globe.
- "More professional" means better executed, not emptier. Do not remove elements.
- Do not add new objects on your own. Ideas for new objects are in section 13 and need the owner's yes.
- The throwing star stays flat, holed, without rings around it, and nearly face-on.

### Before you start

- Read `README.md` ("The 3D scene") and `site/plan.md` from "Professional redesign (fourth revision" to the end.
- Follow `/Users/megant/Works/cv/.claude/skills/clean-oop/SKILL.md`: one entity per file, `public`/`private` written on every member, `type` for data, comments that say why.
- Scene code: `site/src/scripts/scene/`. Paths below are relative to it unless they start with `site/` or `/`.
- `/Users/megant/Works/cv/.design-review/` is a local folder that git ignores. It holds the measuring tools (`tools/`) and pictures of today's state (`scene-realism/before-*.png`), and of three trials (`trial-*.png`).

## 2. What is wrong today

Seen in close-ups at 1440 × 900, 2x.

| Object | What gives it away | Cause in the code |
|---|---|---|
| Whole picture | Stair-steps along ridges, wings and the star | Only 2 samples per pixel on dense screens (`painting/film-painter.ts`) |
| Planet, shape | The globe is egg-shaped | It sits near the edge of a 45° view, which stretches a sphere there. In the close-up it is 737 px wide and 668 px high |
| Planet, surface | Two blurred tones in soft waves, like jelly; no storms, no fine structure | Bands are two sine waves bent by two octaves of value noise (`cosmos/planet/shaders/globe.fragment.glsl.ts`) |
| Rings | Brown and murky | The colour is multiplied by `density`, then blended with an alpha that is `density` again, so brightness falls with its square (`ring.fragment.glsl.ts`) |
| Moons | Ragged grey dots | No edge smoothing, no surface (`moon.fragment.glsl.ts`) |
| Throwing star | **The weakest object and the largest (about 230 px).** Looks like blue plastic | Each bevel is one flat face with one normal, so it mirrors one colour. The surroundings it mirrors are smooth and bright. The brushing is a sunburst from the hole |
| Satellite | Olive-green box, dark wings; a small dark triangle in the dish | Gold foil lit almost only by the blue fill light, because the sun is behind it. The end of the dish's neck pokes through the tilted dish (`satellite-geometry.ts`, `addDish`) |
| Landscape, outline | Ridges made of straight segments | 200 evenly spaced columns: a segment is about 11 px long at the horizon, 34 px at mid distance and 100 px near the camera |
| Landscape, ground | The near third is a smooth dark blur | One baked texel is 0.27 units, about 29 px at distance 10; nothing finer is added |
| Gas | Soft blotches | 5 octaves in a buffer 288 px tall, computed again every frame although it moves imperceptibly |

## 3. Performance: what is measured

Apple M1 Pro, headless Chrome on the real GPU, `?fx=2`. Milliseconds per frame, CPU and GPU together (`tools/bench.mjs`). 60 fps allows 16.7.

**Today (mean):**

| Viewport | hero | stacks | work | page end |
|---|---|---|---|---|
| 1440 × 900 at 2x | 7.3 | 6.2 | 6.3 | 8.8 |
| 2560 × 1300 at 2x | 10.3 | 9.6 | 10.1 | 12.3 |
| 390 × 844 at 3x | 3.2 | 4.1 | 3.8 | 4.3 |

**Trials, at the page end (the most expensive stop).** These were throwaway builds; their code is not in the repository.

| Trial | 1440 × 900 at 2x | 2560 × 1300 at 2x | Verdict |
|---|---|---|---|
| Today | 9.1–9.7 | 12.3–12.7 | |
| Packed float picture buffer, 2 samples | **7.9–8.5** | not measured | saves about 1.2 ms |
| Packed float picture buffer, 4 samples | 9.8–10.1 | **10.0** | smoother edges; +0.7 ms on a laptop screen, −2.5 ms on a large one |
| Land grid 420 × 150, columns denser in the middle | 9.7 (today, same run: 9.5–9.7) | not measured | free within noise; clearly better ridges |
| Land drawn before the sky, so hidden sky is skipped | 9.1 | not measured | at most 0.5 ms: **not worth its complexity, do not do it** |
| Gas computed once instead of every frame | no difference beyond noise | not measured | do it for the picture (section 7), not for speed on this GPU |

In the hero, packed buffer with 4 samples and the finer grid together cost the same as today (7.17 ms each).

What follows from this:

- The packed buffer pays for the new shading. It comes first.
- The machine's load matters more than any single change. While other programs were loading the machine, the same build measured 13–18 ms instead of 7–9. **Never compare against the table above; always compare two builds in the same session** (section 4).
- One 316 ms frame was seen once while scrolling. Three attempts in fresh browsers did not reproduce it. Watch the `max` value; do not hunt it unless it returns.
- Safari, iOS, Android and Intel or AMD GPUs are untested, today and in these trials.

### Budget for every phase

| | Limit |
|---|---|
| Frame cost | At most 5 % over `main` at every stop, measured side by side |
| Main-thread tasks over 50 ms | None beyond the one that `main` already has while loading |
| Scene JavaScript, gzipped | 161 kB today, at most 171 kB |
| Network | No new requests: no textures, models or environment maps. Everything is computed |
| One-time GPU work | In strips over several frames (section 6), never in one long frame |

**Principle: bake once, look up per frame.** The land already works this way. The plan extends it to the planet, the gas and a shared noise texture.

## 4. Phase 0: the comparison tool

1. Build `main` as the fixed reference, outside the checkout:

   ```sh
   cd /Users/megant/Works/cv
   git worktree add ../cv-baseline main
   cd ../cv-baseline/site && npm ci && npm run build
   ```

2. The comparison tool is `/Users/megant/Works/cv/.design-review/tools/ab.mjs`. It is already there and tested. That folder is not in git, so here is the source in case it is missing:

   ```js
   #!/usr/bin/env node
   // Compares the frame cost of two running builds in one session: old, new, new, old.
   //   node ab.mjs <oldUrl> <newUrl> [size] [stops] [limit]
   // The last line is the verdict: "RESULT: ok", "RESULT: FAIL" or "RESULT: NOISY" (run it again).
   import { execFileSync } from 'node:child_process';
   import { dirname, join } from 'node:path';
   import { fileURLToPath } from 'node:url';

   const [oldUrl, newUrl, size = '1440x900@2', stops = 'top,end', limit = '1.05'] = process.argv.slice(2);
   const bench = join(dirname(fileURLToPath(import.meta.url)), 'bench.mjs');
   const run = (base) => {
     const args = [bench, '--base', base, '--sizes', size, '--stops', stops, '--hold', '2200', '--scroll', '500', '--json'];
     return JSON.parse(execFileSync('node', args, { encoding: 'utf8' }))[0].hold;
   };
   const [old1, new1, new2, old2] = [oldUrl, newUrl, newUrl, oldUrl].map(run);
   let verdict = 'ok';
   for (const stop of Object.keys(old1)) {
     const ms = (hold) => hold[stop].costMs.mean;
     const before = (ms(old1) + ms(old2)) / 2;
     const after = (ms(new1) + ms(new2)) / 2;
     const spread = Math.abs(ms(old1) - ms(old2)) / before;
     console.log(`${stop}: old ${before.toFixed(2)} ms, new ${after.toFixed(2)} ms, ratio ${(after / before).toFixed(3)}, old runs differ by ${(spread * 100).toFixed(0)} %`);
     if (spread > 0.12) verdict = 'NOISY';
     else if (after / before > Number(limit) && verdict === 'ok') verdict = 'FAIL';
   }
   console.log(`RESULT: ${verdict}`);
   ```

3. Serve both builds. `serve-bg.sh` stops whatever already listens on the port, so check first that both are free:

   ```sh
   lsof -nP -iTCP:4481-4482 -sTCP:LISTEN     # must print nothing
   /Users/megant/Works/cv/.design-review/tools/serve-bg.sh /Users/megant/Works/cv-baseline/site/dist 4481
   /Users/megant/Works/cv/.design-review/tools/serve-bg.sh /Users/megant/Works/cv/site/dist 4482
   ```

4. After every phase, one after the other (they share one GPU, so never in parallel; each takes about a minute):

   ```sh
   cd /Users/megant/Works/cv/.design-review/tools
   node ab.mjs http://127.0.0.1:4481 http://127.0.0.1:4482
   node ab.mjs http://127.0.0.1:4481 http://127.0.0.1:4482 2560x1300@2 end
   node ab.mjs http://127.0.0.1:4481 http://127.0.0.1:4482 390x844@3m
   ```

   A phase that fails is made cheaper before the next one starts.

**Do the phases in this order, one commit each.** After each one: `cd site && npm run check && npm run build`, the comparison, then close-ups to look at. The page can ship after any phase.

## 5. Phase 1: a cheaper, cleaner picture buffer

*Tried in a throwaway build: it works, the console stays empty and the colours look the same in close-ups.*

The picture goes through a multisampled `RGBA16F` buffer. Its alpha is never read. `R11F_G11F_B10F` holds the same linear light in half the memory.

In `painting/`:

- Rename `HalfFloatTarget` to `LightTarget` (`light-target.ts`) and give it the format. With the packed format:

  ```ts
  { type: UnsignedInt101111Type, format: RGBFormat, … }   // both from 'three'; becomes R11F_G11F_B10F
  ```

- Choose the format in `FilmPainter.tryCreate`. Packed targets need `EXT_color_buffer_float`. A GPU that has only `EXT_color_buffer_half_float` keeps `RGBA16F`; without this distinction it would lose the film look altogether. Put the question in `gpu-support.ts`, next to `floatBuffersSupported`.
- Use the same format for `BloomPyramid`.
- Leave the gas and the land bake in half floats: they store data in alpha, and the land stores negative numbers, which the packed format cannot hold.
- Keep the sample counts (4, or 2 from pixel ratio 1.4). Phase 8 decides about 4 everywhere.

**Done when:** the comparison is at or under 1.0 at the page end, and the slow gradients of sky and dusk show no steps in a close-up.

## 6. Phase 2: shared parts for baking

**`baking/strip-bake.ts`, class `StripBake`.** Renders a full-screen material into a target in horizontal strips, one per call, using the target's own `scissor` and `scissorTest`. It offers `step(renderer): boolean` (true when finished) and `finish(renderer)`, which does the rest at once. `LandBake` moves onto it, and the planet and the gas use it.

- `SceneStage` steps one strip of one bake per frame, in this order: detail noise, gas, planet (all three before the canvas is shown), then the land 3 s after the start, as today.
- If the contact section comes into view before the land is finished, call `finish`. That is what `Backdrop.bakeLand` does today.
- After `webglcontextrestored` every bake has to run again. Today `landBaked` stays true and the land would stay empty; fix that here.

**`detail/detail-noise.ts`, class `DetailNoise`.** One tiling 256 × 256 `RGBA8` texture with mipmaps and `RepeatWrapping`, rendered once. It gives rock, foil, steel, moons and clouds their fine structure for one lookup each.

| Channel | Content |
|---|---|
| r, g | slope of the noise in x and y, stored as `0.5 + 0.5 * slope` |
| b | the noise itself, 5 octaves |
| a | a second, independent noise, 4 octaves, ridged |

It tiles only if the lattice wraps: hash `mod(cell, period)`, with the period doubling at each octave.

**Done when:** the page looks as before (nothing uses the noise yet), and no task over 50 ms is added while loading (`loadLongTasks` in `bench.mjs`).

## 7. Phase 3: the sky

**Gas, baked.** `GasBuffer` renders once instead of every frame, and covers everything the page can ever see of the sky:

- The sky moves `9 / 320` of a view height per screen scrolled. With 12 screens on a laptop and 18 on a phone, that is 0.35 and 0.5 view heights.
- Baked area in view heights: width `aspect + 0.12`; height `1 + screens * 9 / 320 + 0.12`. The margin covers the camera's float and turn.
- Resolution 400 px per view height (288 today). Bake again only when the aspect ratio or the page length changes by more than 2 %.
- `sky.fragment` then reads `(skyPosition - rect.xy) / rect.zw` instead of `vUv`.

Spend the freed work on structure: 7 octaves, a second level of domain warping, thin branching dust lanes with a harder edge on one side, and a faint grain of unresolved stars inside the band. The gas no longer streams; at today's 0.008 units per second nobody sees it.

**Stars** (`cosmos/stars/`):

- Bright stars look like soft blobs. Give them a small hard core and a much fainter halo.
- Spread the brightness by a power law: many faint ones, very few bright ones.
- Take colours from star temperatures (3,000–12,000 K) instead of a list of seven tints.
- Keep the spikes on two stars instead of five, and out of the hero copy.

**Contrast limit.** Muted text (`#94a5ac`) needs a background luminance of at most **0.0415** for 4.5:1. The brightest gas today has 0.023. Keep the gas, bloom included, under **0.030**. Check it with `pixel.mjs --region … --fg "#94a5ac"` on the hero, `#stacks` and `#contact`.

**Done when:** the band reads as a galaxy seen from inside and not as fog, and the contrast check passes.

## 8. Phase 4: the planet

### 8.1 A round globe

*Tried in a throwaway build: the globe becomes 647 × 648 px in the close-up. See `trial-planet-round.png`.*

Draw the planet in the middle of the view and move the finished picture to its place. A sphere on the axis of the camera projects to a circle.

In the vertex shaders of globe, rings, moons and halo, after `gl_Position` is set:

```glsl
gl_Position.xy += uShift * gl_Position.w;   // uShift: where the planet is, in view units from -1 to 1
```

In `Cosmos.placePlanet`:

```ts
planet.group.position.set(0, 0, -PLANET.depth);
planet.shift.set(x - tx / (halfH * aspect), y - drift / halfH);
```

- `Planet.update` no longer needs its `atan2` correction: the planet is always seen from the same angle. `frame.rotation.x` stays at `TIP`.
- **Side effect, seen in the trial.** The planet used to be seen about 29° from the side. Seen head-on, the shadowed side of the globe almost disappears, the rings look narrower and lean more. Restore the familiar look:
  - turn the light by the same angle: `PlanetLight.DIRECTION` from `(0.38, 0.32, 0.87)` to about `(0.75, 0.32, 0.58)` (calculated, not tried);
  - open the rings and level them: try `TIP` 0.30 and `ROLL` 0.20 (a guess to start from), and compare with `before-planet-page-end.png`.
- The rings now end in another place. Check that they stay clear of the year labels in the hero.
- three can no longer cull it. Hide the group when `shift` puts all of it, moons included (3.4 radii), outside the view.

### 8.2 A baked surface

New: `planet-surface-bake.ts`, its material and its shader. Target: 1024 × 512 `RGBA8` with mipmaps (512 × 256 on phones), longitude by latitude. The globe is about 131 px in radius in the buffer, so 1024 texels round the equator match the pixels.

| Channel | Content |
|---|---|
| r | tone, dark belt to pale zone |
| g | warmth, blue-grey to sand |
| b | cloud height, for relief |
| a | storms |

How to compute it, with 3D noise on the unit sphere so there is no seam and no pinch at the poles:

1. **Bands.** 9–11 belts of uneven width from a small seeded table, with fairly sharp edges, calmer towards the poles. No sine waves.
2. **Turbulence.** Move the sample point along the curl of a noise field in 6–8 small steps before reading the bands. Strong at the belt edges, weak inside. This is what turns waves into eddies and filaments.
3. **Storms.** One large oval in the southern belt with a swirl inside and a pale collar, and a chain of 5–7 small white ovals on one latitude.
4. **Streaks.** Fine noise stretched 8:1 along the latitude.

### 8.3 The globe shader

- **Drift.** Neighbouring bands move in opposite directions. Read the surface twice, half a cycle apart, and cross-fade, so the shear never winds up. Two lookups replace two 3D noises, so this should not cost more than today.
- **Seam.** Longitude jumps from 1 to 0, and the mipmap choice would draw a line there. Use the coordinate with the smaller derivative:

  ```glsl
  float a = fract(lon);
  float b = fract(lon + 0.5) - 0.5;
  float u = fwidth(a) <= fwidth(b) + 1e-4 ? a : b;
  ```

- **Relief.** Tilt the normal a little by the slope of channel b. It shows only near the terminator, which is right.
- **Light.** Darken towards the limb, and tint the terminator warm in a narrow strip.
- **Ring shadow.** Three samples instead of one, spread wider the further the ring is from the surface.
- **Night side.** A trace of sand-coloured light from the rings on the half that faces their lit side.

### 8.4 A halo of air

New `planet-halo.ts`: a flat ring facing the camera, from radius 1 to 1.2, additive, drawn after the globe and before the rings. Its light falls off as `exp(-(d - 1.0) / 0.03)` and is strongest on the sunlit side. Its light goes through `emit()`, like every additive thing in the cosmos.

### 8.5 Rings and moons

- **Brightness.** Do not multiply the colour by `density`; let alpha alone carry it. Replace the alpha with an optical depth: `alpha = 1.0 - exp(-tau / max(abs(dot(up, v)), 0.15))`.
- **Colour.** From dirty brown to ice: cream in the dense middle, grey outside, slightly darker inside. Store the tint next to the density in the profile texture.
- **Shimmer.** Give the profile texture mipmaps, so thin ringlets do not flicker as the planet moves.
- **Shadow.** A soft edge, a little warmer where it fades.
- **Moons.** Fade the last pixel of the edge as the globe does, add a real terminator, and take dark plains and relief from `DetailNoise`.

**Done when:** in a close-up the globe's width and height differ by less than 2 %, eddies and the oval are visible at normal size, the rings are brighter than the shadowed side of the globe, and the near arc still passes in front.

## 9. Phase 5: the throwing star

It is the largest object on the page, so it gets the most care. Metal is recognised by **contrast**: dark areas right beside bright ones, moving as it turns.

1. **Hollow-ground bevel.** Add an attribute `aBevel` to `ShurikenGeometry`: 0 at the cutting edge, 1 where the bevel meets the flat. Bend the normal across it in the shader, as a grinding wheel leaves it. Each bevel then shows a gradient instead of one colour.
2. **Two fine lines.** A thin bright line along the cutting edge and a softer one where bevel meets flat. Width about 1 px, from `fwidth(aBevel)`.
3. **Darker, sharper surroundings.** In `surroundings()`, reduce the soft light (`uSoft`), narrow the horizon band and give it a hard lower edge. Add the planet as a small pale spot up on the right, where it really is.
4. **Straight grinding marks.** Replace the sunburst with fine parallel lines along one direction of the plate, and stretch the highlight across them.
5. **Use.** From `DetailNoise`: uneven roughness, a few faint scratches, blued steel in the middle that gives way to bare steel at the edges and around the hole. Keep it subtle: a well-kept tool, not a rusty find.
6. **Thickness.** A soft dark ring inside the hole.

**Done when:** `pixel.mjs` shows the plate clearly darker than today, the brightest point of one bevel at least four times as bright as its darkest, and a burst (`shoot.mjs --burst 4`) shows light running along the blades.

## 10. Phase 6: the satellite

- **Light.** Light it from the front right, like the planet. Move the direction in `planet-light.ts` to `scene-light.ts` as the light of the near bodies, and let both use it. Update the comment there and the README, which say that one sun lights everything.
- **Foil.** Crinkle the normal with `DetailNoise` so the foil breaks into many small bright and dark facets. Gold on the body, silver on one face. This is what makes a satellite read as real.
- **Wings.** Three panels per wing with a narrow gap and a visible hinge, a thin silver frame, cells with a slight difference in tone from one to the next, and a blue sheen at a glancing angle.
- **Dish.** Give the rim a thickness. End the neck a little below the dish, so it no longer pokes through.
- **Body.** A few small boxes, a star tracker and two short antennas. Stay under 3,000 triangles and keep it one mesh.
- **Contact shadow.** Store a darkening value per vertex where parts meet: under the dish, at the booms.

**Done when:** it reads as a satellite at its normal 120 px, the body is gold and not green, and the dark triangle is gone.

## 11. Phase 7: the landscape

1. **Finer ridges** *(grid tried: free within noise)*. In `LAND`, 420 columns; in `Backdrop.LAND_ROWS`, 150 rows for `large`. Phones keep 200 × 64. 420 × 150 stays under 65,536 vertices. In `LandGridGeometry`, put the columns closer together in the middle:

   ```ts
   const t = (i / (cols - 1)) * 2 - 1;
   grid[o] = Math.sinh(3 * t) / Math.sinh(3);
   ```

   The columns stay fixed in the world, so nothing morphs while scrolling.

2. **Sharper bake.** 2048 × 1024 on large screens, 1024 × 512 on phones, in strips. Add one finer octave of ridges and steeper, eroded flanks: subtract height where the slope of the large shape is high.
3. **Second baked texture**, `RGBA8`, same size: openness to the sky (dark valleys, light crests), rock layers, snow, and one free channel. One more lookup per pixel.
4. **Near ground.** Tilt the normal with `DetailNoise` at two scales, fading out by distance 40. Rock where it is steep, scree where it is flat.
5. **Snow** on the high, gentle slopes, taking the warm light. It lifts the ridges from the dark without lights of its own.
6. **Mist in the valleys.** Haze that thins with height, computed along the view ray in closed form in `land.fragment`, with no extra pass. The ridges then stand in layers.
7. **Clouds.** Two or three thin streaks low over the horizon in `horizon-glow.fragment`, lit from below, from two lookups in `DetailNoise`. They drift very slowly.
8. **Dusk that deepens.** While the contact section scrolls in, move the glow from amber to a deeper red and let the stars come up. Only uniforms change, driven by the existing `rise`. The baked shadows stay, so the sun itself must not move.

Keep the veil in `sections.css` (`.contact::before`) as it is.

**Done when:** no straight segment longer than about 15 px is visible on a ridge, the near ground has texture, and the page end still passes the comparison.

## 12. Phase 8: finish

1. **Edges.** Compare 4 samples at every pixel ratio against the budget. In the trials that cost about 1.7 ms more than 2 samples on a laptop screen. If the comparison still passes at the page end, use 4 everywhere. If not, keep 2 on dense screens and say so in the report.
2. **Quality steps.** They still change only resolution and bloom. If the lowest step looks poor, lower its resolution before adding shader variants. `?fx=0` draws straight to an 8-bit canvas: check every new material there.
3. **Reduced motion.** One still frame. No drift, no clouds moving, and the storm visible in that frame.
4. **Final check through the real backend.** The static test server sends no Content-Security-Policy, so it hides errors:

   ```sh
   cd /Users/megant/Works/cv/backend && PORT=4600 deno task start
   ```

   Then `shoot.mjs --base http://127.0.0.1:4600` for both languages at 390 × 844, 820 × 1180, 1440 × 900 at 2x and 2560 × 1300, plus `--reduced` and `--query fx=0`. The `"console"` list must be empty every time. Stop the backend afterwards.
5. **Documents.** Update "The 3D scene" in `README.md`, and add a "Sixth revision" to `site/plan.md` with the final measurements.
6. **Clean up.** `git worktree remove ../cv-baseline`. Delete this file once its content is in `site/plan.md`.
7. **Show the owner** before-and-after pictures of all five objects before merging. Taste is the owner's call.

## 13. Only with the owner's yes

Not part of this plan. Default: no.

| Idea | Effect | Cost and risk |
|---|---|---|
| A still lake in the valley that mirrors the dusk | The strongest single picture at the end of the page | Medium: a few extra lookups per water pixel; it lies behind the footer text |
| A faint aurora over the mountains | More colour and movement | Medium: large transparent area; competes with the text |
| A larger planet in the hero | More presence | Low cost, but it reaches into the year labels of the graph |

## 14. Pitfalls in this code

- Every `ShaderMaterial` that draws into the picture ends with `#include <colorspace_fragment>`. Bakes store data, so they must not have it.
- Opaque bodies in the cosmos are flagged `transparent`, so they are drawn after the stars and cover them.
- three sorts by the nearest group first. `Cosmos.setDrawOrder` gives all groups of a part one number; run it over new groups too.
- `Backdrop` clears the depth buffer between cosmos and land. The glow relies on the depth test to stay behind the mountains.
- A backtick inside a GLSL comment ends the template string.
- Set the clear colour again after every `setRenderTarget`.
- Elements with `data-anchor` must not be moved by CSS transforms.
- Shader code in this plan is a sketch that has not been compiled, except where a phase says it was tried.
