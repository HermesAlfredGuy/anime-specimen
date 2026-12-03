# Specimen 05 — design notes

## Intent

Anime.js v5's headline is a visual editor for the web. The obvious demo is a features grid; the better one is a single specimen that behaves like the editor: one composition, one timeline, scrubbable, with the engine doing all the drawing.

The page should feel like a printed type specimen that happens to move — technical chrome, one enormous wordmark, nothing else competing.

## Art direction

| Decision | Choice | Why |
| --- | --- | --- |
| Ground | `#08080a`, near-black | The type is the only light source; vermilion reads as ink, not neon |
| Ink | `#efeade` bone, not white | Warm paper white against a cold ground; avoids the clinical #fff-on-#000 look |
| Accent | `#ff4a1c` vermilion, used at ~3% of pixels | Marks time (playhead, active phase, tag) and nothing decorative |
| Display | **Anton**, 18.6vw, `line-height .8` | Poster condensed; letterforms stay legible under 3D rotation, which a wide grotesk would not |
| Meta | **JetBrains Mono** 9–10px, `letter-spacing .28em` | Spec-sheet voice: keyframe times, phase names, readout |
| Frame | 16px inset hairline + corner ticks | Reads as a specimen sheet rather than a landing page |
| Depth | perspective 1400px, per-letter `translateZ` 40–110, shadow 0 26px 60px | Letters sit in space; the grid floor sells the plane without fog or bloom |

## Motion

One 3.6 s pass, five keyframed phases:

1. **0.0–0.94 Assemble** — letters rise from `translateY 115%`, `rotateX −88°`, opacity 0, `stagger(60)`, `outExpo`.
2. **0.9–1.5 Rotate** — each glyph its own attitude: `rotateY [−30, 22, −8, 26, −18]`, `rotateZ` ±1.5, `translateZ` 40–110, `translateX` ±8, `stagger(42)`.
3. **1.5–2.1 Compress** — rotation unwinds, letters stack with `translateY (i−2)×13`, scale .94.
4. **2.1–2.7 Snap** — back to origin, scale 1.06, `rotateX −15°`, `outBack(1.7)`.
5. **2.7–3.3 Settle** — scale 1, `outElastic`; accent rule draws underneath.

The whole pass is a pure function of `t`: the scrubber calls `timeline.seek(t)`, so any frame is reproducible — that is also how the QA stills and the MP4 are rendered (`?still=1&t=`).

Easing is swappable live (Expo / Back / Elastic); the timeline is rebuilt and re-seeked, mirroring the editor's live-edit promise.

## Phone

Wordmark 21vw, tag hidden, header collapses to `SPECIMEN 05 / ANIME.JS V5`, phase row wraps, controls become two rows (play + scrubber, readout + ease). Verified at 390×844 with no horizontal overflow.

## Checks

- Desktop stills at 0.4 / 1.2 / 2.3 / 3.2 s reviewed for legibility and 3D coherence (8.5–9/10 after fixes).
- Phone still at 1.2 s reviewed; overflow measured `scrollWidth == innerWidth`.
- Playhead position verified against pixel measurement (fill ends at 33.3% at t=1.2).
