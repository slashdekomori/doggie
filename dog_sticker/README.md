# Doggie sticker

A freestanding die-cut sticker widget (no card frame). Same interactions as the card version, rendered on a transparent background. No framework, no build step.

![Doggie sticker demo](demo.gif)

## Embed

Copy `doggie-sticker.js` and `assets/` into your site, then add:

```html
<doggie-sticker></doggie-sticker>
<script src="doggie-sticker.js"></script>
```

The widget uses a Shadow DOM, so its styles stay isolated from the host page.

## Options

- `--doggie-sticker-width` — sticker width (default `320px`; it shrinks to fit narrower containers). Example: `<doggie-sticker style="--doggie-sticker-width: 200px"></doggie-sticker>`.
- `sad-src` / `happy-src` — override the default sticker images. By default they resolve relative to `doggie-sticker.js` (`assets/sad-sticker.png`, `assets/happy-sticker.png`).

## Controls

- **Move the pointer over the sticker** — it leans toward the cursor with layered depth, moving holo sheen, and a shifting ground shadow. On touch, drag on the sticker to tilt it.
- **Wiggle over her head/ears** — thirteen quick direction reversals count as pats; each pat pops a `*pat* xN` counter at a random spot around her head. On the thirteenth, the sticker spins 360° (showing its plain white sticker backing on the reverse) and flips from sad to happy.
- **Click, tap, or press Enter/Space on her head** — fallback for the same trick.
- **Stay on the sticker** — she stays happy while the pointer remains over it. Move off it (or tap outside on touch) to reset to sad: the happy sticker peels away, revealing the sad one underneath.

Honors `prefers-reduced-motion`: tilt, spin, and looping motion are disabled; patting swaps the mood instantly.

## Demo

Open `index.html` directly, or serve the folder locally:

```sh
python3 -m http.server 4173
# http://localhost:4173/dog_sticker/
```

## Files

- `doggie-sticker.js` — the `<doggie-sticker>` custom element (markup, styles, behavior).
- `assets/` — sticker images used by the widget.
- `index.html` — minimal demo page.
- `demo.gif` — animated preview of the interactions.
