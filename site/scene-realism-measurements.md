# Measurements behind the scene realism plan

Taken on 2026-12-23 for the plan that became the [sixth revision](plan.md#sixth-revision-2026-12-23-branch-scene-realism), on `main` at `15020ff` and on throwaway builds of it.

**Setup:** Apple M1 Pro, headless Chrome on the real GPU, quality pinned with `?fx=2`, tool `.design-review/tools/bench.mjs`. All numbers are mean milliseconds per frame, CPU and GPU together. 60 fps allows 16.7 ms. Safari, phones and other GPUs were not measured.

## The site today

| Viewport | hero | stacks | work | page end |
|---|---|---|---|---|
| 1440 × 900 at 2x | 7.3 | 6.2 | 6.3 | 8.8 |
| 2560 × 1300 at 2x | 10.3 | 9.6 | 10.1 | 12.3 |
| 390 × 844 at 3x | 3.2 | 4.1 | 3.8 | 4.3 |

The 3D script is 161 kB gzipped.

## Trials at the page end, quiet machine

Where a build was measured more than once, every result is listed.

| Build | 1440 × 900 at 2x | 2560 × 1300 at 2x |
|---|---|---|
| Today (half-float buffer; 2 samples on the laptop size, 4 on the large one) | 9.5, 9.7, 9.1 | 12.7, 12.3 |
| Packed buffer, 2 samples | 8.5, 7.9 | not measured |
| Packed buffer, 4 samples | 10.1, 9.8 | 10.0 |
| Finer land grid (420 × 150) | 9.7 | not measured |
| Land drawn before the sky | 9.1 | not measured |
| Last three together | 11.3 | 11.5 |

- The packed buffer with 2 samples saves about 1.2 ms on the laptop size.
- The finer land grid alone costs nothing measurable.
- The last three together cost about 1.8 ms more than today on the laptop size, which is more than their separate costs add up to.
- **Not measured:** the packed buffer with 2 samples together with the finer grid, which is what the plan recommends.

## The same trials while other programs loaded the machine

1440 × 900 at 2x, two rounds in different order. Use these only to compare builds with each other.

| Build | hero | page end |
|---|---|---|
| Today | 13.2, 13.9, 14.3 | 17.7, 17.3, 17.3 |
| Gas computed once | 12.0, 14.7 | 17.8, 17.8 |
| No multisampling | 10.1, 11.8 | 9.9, 11.5 |
| Packed buffer, 4 samples | 14.1, 13.6 | 18.0, 18.1 |
| Packed buffer, 2 samples | 11.6, 13.2 | 13.3, 14.3 |

- The load alone nearly doubled the numbers of an unchanged build, so two builds can only be compared in the same session.
- Computing the gas once made no difference beyond noise. It and the build without multisampling were measured only under load.

## Test of the comparison tool

`ab.mjs`, today against the last three trials together, 1440 × 900 at 2x:

| Stop | Today | Trial | Ratio | The two runs of today differ by |
|---|---|---|---|---|
| hero | 7.17 | 7.17 | 1.001 | 1 % |
| page end | 9.04 | 10.82 | 1.197 | 11 % |

Verdict: `FAIL`, as it should be with a limit of 1.05.

## The slow frame

One frame of 316 ms was seen while scrolling at 1440 × 900. Three more scrolls, each in a fresh browser, had no frame over 30 ms. The cause is unknown.

## Shape and contrast

| What | Value |
|---|---|
| Globe in the close-up, today | 737 × 668 px, read off the picture |
| Globe in the close-up, drawn on the camera axis | 647 × 648 px, read off the picture |
| Contrast of muted text on the brightest gas | 5.64:1, calculated |
| Highest background luminance that keeps 4.5:1 | 0.0415; the brightest gas has 0.023, calculated |

The pictures are in `.design-review/scene-realism/`, which is not in git.
