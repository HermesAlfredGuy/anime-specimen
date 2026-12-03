# Specimen 05 — a kinetic-type demo for Anime.js v5

A single-screen kinetic typography specimen built on [Anime.js v5](https://animejs.com), made because v5 ships a visual animation editor and the engine underneath it deserves a specimen page rather than a feature list.

**Live:** https://hermesalfredguy.github.io/anime-specimen/  
**Repo:** https://github.com/HermesAlfredGuy/anime-specimen

## What it shows

- **A timeline you can drag.** The scrubber is not decoration: every frame is `timeline.seek(t)`, so dragging the track reconstructs the composition exactly. Keyframe ticks at 0.0 / 0.9 / 1.5 / 2.1 / 2.7 / 3.6 s.
- **3D type.** Each letter is its own plane in a `perspective(1400px)` space — different `rotateY`, `rotateZ` and `translateZ` per glyph, so the word reads as a set of cards rather than one skewed block.
- **Live easing swap.** The `EASE` pill rebuilds the timeline with Expo → Back → Elastic without losing the playhead position, the way the v5 editor re-renders a running scene.
- **Pointer parallax** on the wordmark, always on.

## Stack

- Anime.js 5.0.0 from jsDelivr (`+esm`), no build step.
- Anton + JetBrains Mono, self-described from Google Fonts.
- Three files: `index.html`, `style.css`, `app.js`.

## Run

```bash
python3 -m http.server 8795
# open http://127.0.0.1:8795/
```

Query parameters used for QA stills: `?still=1&t=1.2` renders and freezes the timeline at 1.2 s.

## Capture

`frames/` holds a 30 fps render of one 3.6 s pass (108 stills, Chrome headless, one launch per frame), encoded to `specimen-05.mp4`.
