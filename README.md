# Doggie

Two self-contained dog sticker widgets, no framework, no build step:

- [`card_sticker/`](card_sticker/) — the dog inside the 3D "Sticker Inspection" card (`<doggie-card>`).
- [`dog_sticker/`](dog_sticker/) — just the freestanding die-cut dog sticker, no card (`<doggie-sticker>`).

Each folder is self-contained: widget JS, `assets/`, a minimal demo `index.html`, and its own README with embed instructions.

## Quick preview

Open `card_sticker/index.html` or `dog_sticker/index.html` in a browser, or serve the repo root:

```sh
python3 -m http.server 4173
# http://localhost:4173/card_sticker/
# http://localhost:4173/dog_sticker/
```
