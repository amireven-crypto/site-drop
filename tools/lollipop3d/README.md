# PIXELPOP 3D candy kit (source)

- `candy.js` – shared Three.js kit (swirl/stripe textures, rounded candy discs, glossy material).
- `bg.js` – live background (bundled to `assets/js/lollipop-bg.js` with `esbuild src/bg.js --bundle --minify --format=iife`).
- `logo.js` + `render-logo.js` – offline 3D render of the wordmark and mark (PNG files in `assets/brand/`).
- `gen_svg.py`, `gen_wordmark.py` – crisp SVG versions (favicon, static fallback background, wordmark SVG).

Three.js r170 is bundled into `assets/js/lollipop-bg.js` (MIT licence).
