# Doggie card

A self-contained 3D sticker card widget. No framework, no build step.

![Card sticker demo](demo.gif)

## Embed

Copy `doggie-card.js` and `assets/` into your site, then add:

```html
<doggie-card></doggie-card>
<script src="doggie-card.js"></script>
```

The widget uses a Shadow DOM, so its styles stay isolated from the host page.

## Options

- `--doggie-card-width` — card width (default `372px`; it shrinks to fit narrower containers). Example: `<doggie-card style="--doggie-card-width: 280px"></doggie-card>`.
- `sad-src` / `happy-src` — override the default sticker images. By default they resolve relative to `doggie-card.js` (`assets/sad-sticker.png`, `assets/happy-sticker.png`).

## Controls

- **Move the pointer over the card** — the card leans toward the cursor with layered depth, moving holo sheen, and a shifting ground shadow. On touch, drag on the card to tilt it.
- **Wiggle over her head/ears** — three quick direction reversals count as a pat. The pips under the cursor fill in; when they are full, the card spins 360° and flips from sad to happy.
- **Click, tap, or press Enter/Space on her head** — fallback for the same trick.
- **Stay on the card** — she stays happy while the pointer remains over the card. Move off it (or tap outside on touch) to reset to sad.

Honors `prefers-reduced-motion`: tilt, spin, and looping motion are disabled; patting swaps the mood instantly.

## Demo

Open `index.html` directly, or serve the folder locally:

```sh
python3 -m http.server 4173
# http://localhost:4173
```

## Files

- `doggie-card.js` — the `<doggie-card>` custom element (markup, styles, behavior).
- `assets/` — sticker images and fonts used by the card.
- `index.html` — minimal demo page.
- `demo.gif` — animated preview of the interactions.
