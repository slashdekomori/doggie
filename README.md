# Sticker Lab

A single-page 3D sticker inspection card. No framework, no build step.

## Run

Open `index.html` directly, or serve the folder locally:

```sh
python3 -m http.server 4173
# http://localhost:4173
```

## Controls

- **Move the pointer** — the card leans toward the cursor with layered depth, moving holo sheen, and a shifting ground shadow. On touch, drag on the card to tilt it.
- **Wiggle over her head/ears** — three quick direction reversals count as a pat. The pips under the cursor fill in; when they are full, the card spins 360° and flips from sad to happy.
- **Click, tap, or press Enter/Space on her head** — fallback for the same trick.
- **Stay on the card** — she stays happy while the pointer remains over the card. Move off it (or tap outside on touch) to reset to sad.

## Details

- `assets/sad-sticker.png` and `assets/happy-sticker.png` are transparent die-cut versions generated from the original `sad.webp` and `happy.webp`; the originals are untouched.
- Fonts are self-hosted in `assets/fonts/` (Barlow Condensed + IBM Plex Mono), so the page works offline.
- Honors `prefers-reduced-motion`: tilt, spin, and looping motion are disabled; patting swaps the mood instantly.
- Files: `index.html`, `styles.css`, `app.js`, `assets/`.
