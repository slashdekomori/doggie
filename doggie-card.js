/* <doggie-card> — self-contained 3D sticker card widget.
 * Usage:
 *   <script src="doggie-card.js"></script>
 *   <doggie-card></doggie-card>
 */
(() => {
  "use strict";

  const SCRIPT_BASE = (() => {
    const s = document.currentScript;
    if (s && s.src) return new URL(".", s.src).href;
    return new URL(".", location.href).href;
  })();

  const FONTS = `
@font-face {
  font-family: "Barlow Condensed";
  src: url("${SCRIPT_BASE}assets/fonts/barlow-condensed-600.woff2") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Barlow Condensed";
  src: url("${SCRIPT_BASE}assets/fonts/barlow-condensed-700.woff2") format("woff2");
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Barlow Condensed";
  src: url("${SCRIPT_BASE}assets/fonts/barlow-condensed-800.woff2") format("woff2");
  font-weight: 800;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "IBM Plex Mono";
  src: url("${SCRIPT_BASE}assets/fonts/ibm-plex-mono-400.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "IBM Plex Mono";
  src: url("${SCRIPT_BASE}assets/fonts/ibm-plex-mono-500.woff2") format("woff2");
  font-weight: 500;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "IBM Plex Mono";
  src: url("${SCRIPT_BASE}assets/fonts/ibm-plex-mono-600.woff2") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}
`;

  const CSS = `
:host {
  --cream: #f3e8d8;
  --cream-2: rgba(243, 232, 216, 0.68);
  --muted: rgba(243, 232, 216, 0.44);
  --faint: rgba(243, 232, 216, 0.2);
  --line: rgba(243, 232, 216, 0.13);
  --brass: #d2a97c;
  --brass-hi: #f0c998;
  --rose: #cc8e80;
  --umber: #2a1b14;

  --display: "Barlow Condensed", "Arial Narrow", "Helvetica Neue", sans-serif;
  --mono: "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace;

  --card-w: 100%;
  --s: 1;
  --nx: 0;
  --ny: 0;
  --rx: 0deg;
  --ry: 0deg;
  --gx: 50%;
  --gy: 50%;
  --pet-rock: 0;
  --pet-lift: 0;
  --pet-glow: 0;

  --noise: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.82' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.85'/%3E%3C/svg%3E");

  display: block;
  position: relative;
  width: min(100%, var(--doggie-card-width, 372px));
  aspect-ratio: 5 / 7;
  isolation: isolate;
  color: var(--cream);
  font-family: var(--mono);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

button {
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  -webkit-tap-highlight-color: transparent;
}

img,
svg {
  display: block;
}

img {
  -webkit-user-drag: none;
  user-select: none;
}

.sprite {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}

.icon {
  width: 1em;
  height: 1em;
  fill: currentColor;
  flex: none;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

.stage {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  perspective: 1500px;
  perspective-origin: 50% 48%;
}

.ground-shadow {
  position: absolute;
  left: 50%;
  top: calc(50% + var(--card-h, 521px) * 0.53);
  z-index: 1;
  width: calc(var(--card-h, 521px) * 0.64);
  height: calc(var(--card-h, 521px) * 0.072);
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0.46) 35%, transparent 72%);
  filter: blur(10px);
  opacity: calc(0.96 - var(--ny) * 0.13);
  transform: translate(-50%, -50%) translateX(calc(var(--nx) * -25px)) rotate(calc(var(--nx) * -2.4deg));
  pointer-events: none;
}
.card-rig {
  position: relative;
  z-index: 3;
  width: var(--card-w);
  aspect-ratio: 5 / 7;
  transform-style: preserve-3d;
}

.float,
.tilt,
.spinner {
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
}

.float {
  animation: float 7.5s ease-in-out infinite;
}

.tilt {
  transform: rotateX(var(--rx)) rotateY(var(--ry));
  will-change: transform;
}

.card-face {
  position: absolute;
  inset: 0;
  border-radius: 1.34em;
  font-family: var(--mono);
  font-size: calc(16px * var(--s));
  line-height: 1.2;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

.card-face--front {
  display: flex;
  flex-direction: column;
  padding: 0.78em 0.86em 0.8em;
  transform: translateZ(0.5px);
}

.card-face--back {
  padding: 0.72em;
  overflow: hidden;
  transform: rotateY(180deg) translateZ(0.5px);
  background:
    radial-gradient(120% 90% at 50% 38%, #3d2b20 0%, #231712 52%, #130d0b 100%);
  color: #ead5b8;
  box-shadow:
    inset 0 0 0 1px rgba(233, 203, 165, 0.26),
    inset 0 0 3em rgba(0, 0, 0, 0.55);
}

.card-surface {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  overflow: hidden;
  background:
    radial-gradient(120% 80% at 16% 0%, rgba(138, 96, 62, 0.5) 0%, transparent 52%),
    radial-gradient(100% 90% at 100% 100%, rgba(96, 56, 38, 0.52) 0%, transparent 56%),
    linear-gradient(152deg, #35261d 0%, #1f1612 36%, #2b1e17 64%, #140e0c 100%);
  box-shadow:
    inset 0 0 0 1px rgba(255, 229, 195, 0.26),
    inset 0 0 0 0.22em rgba(12, 8, 6, 0.68),
    inset 0 0 0 0.28em rgba(236, 197, 151, 0.22),
    inset 0 0 3.2em rgba(0, 0, 0, 0.45);
}

.card-surface__brush {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(102deg, rgba(255, 235, 210, 0.045) 0 1px, transparent 1px 4px);
  mix-blend-mode: overlay;
  opacity: 0.85;
}

.card-surface__vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(90% 70% at 50% 38%, transparent 40%, rgba(0, 0, 0, 0.42) 100%);
}

.card-frame {
  position: absolute;
  inset: 0.43em;
  z-index: 1;
  border: 1px solid rgba(238, 203, 160, 0.24);
  border-radius: 1.04em;
  transform: translateZ(0.45em);
  pointer-events: none;
}
.card-head {
  position: relative;
  z-index: 2;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  height: 2.55em;
  padding: 0 0.22em;
  transform: translateZ(0.65em);
  pointer-events: none;
}

.card-brand {
  display: flex;
  align-items: center;
  gap: 0.62em;
}

.card-brand__mark {
  display: grid;
  place-items: center;
  width: 1.62em;
  height: 1.62em;
  border-radius: 0.42em;
  background: linear-gradient(145deg, #f2cfa2, #bd8d5f);
  color: #261710;
  box-shadow: 0 0.22em 0.5em rgba(0, 0, 0, 0.32), inset 0 0 0 1px rgba(255, 240, 220, 0.35);
}

.card-brand__mark .icon {
  width: 0.95em;
  height: 0.95em;
}

.card-brand__text {
  display: flex;
  flex-direction: column;
  gap: 0.26em;
  line-height: 1;
}

.card-brand__text b {
  font-family: var(--display);
  font-size: 0.82em;
  font-weight: 700;
  letter-spacing: 0.15em;
  color: #f4e7d5;
}

.card-brand__text i {
  font-size: 0.52em;
  font-style: normal;
  font-weight: 500;
  letter-spacing: 0.2em;
  color: rgba(243, 226, 204, 0.52);
}

.card-id {
  display: flex;
  align-items: baseline;
  gap: 0.36em;
  padding-right: 0.1em;
  line-height: 1;
}

.card-id span {
  font-size: 0.5em;
  font-weight: 500;
  letter-spacing: 0.18em;
  color: rgba(243, 226, 204, 0.5);
}

.card-id b {
  font-family: var(--display);
  font-size: 1.16em;
  font-weight: 600;
  letter-spacing: 0.07em;
  color: #f3e4d0;
}
.art {
  position: relative;
  z-index: 2;
  flex: 1 1 auto;
  min-height: 0;
  margin-top: 0.55em;
  border-radius: 0.74em;
}

.art__bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  background:
    radial-gradient(116% 92% at 50% 36%, #fcf2e0 0%, #f4e2c8 46%, #e6cba7 82%, #d2ab82 100%);
  box-shadow:
    inset 0 0 0 1px rgba(74, 45, 24, 0.34),
    inset 0 0 2.6em rgba(104, 64, 30, 0.22);
  pointer-events: none;
}

.art__halo {
  position: absolute;
  left: 50%;
  top: 37%;
  width: 92%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 251, 236, 0.96) 0%, rgba(255, 228, 181, 0.7) 32%, rgba(255, 186, 123, 0.32) 52%, transparent 70%);
  filter: blur(10px);
  opacity: calc(0.55 + var(--pet-glow) * 0.45);
  transform: translate(-50%, -50%) scale(calc(0.9 + var(--pet-glow) * 0.22));
  pointer-events: none;
}

.art__dots {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 48%;
  height: 44%;
  background-image: radial-gradient(rgba(72, 44, 22, 0.26) 0.075em, transparent 0.095em);
  background-size: 0.42em 0.42em;
  -webkit-mask-image: linear-gradient(35deg, #000 4%, transparent 72%);
  mask-image: linear-gradient(35deg, #000 4%, transparent 72%);
  opacity: 0.65;
}

.art__grain {
  position: absolute;
  inset: 0;
  background-image: var(--noise);
  background-size: 170px 170px;
  mix-blend-mode: multiply;
  opacity: 0.14;
}

.art__holo {
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  border-radius: inherit;
  background:
    linear-gradient(
      112deg,
      transparent 22%,
      rgba(255, 255, 255, 0.36) 36%,
      rgba(255, 188, 118, 0.34) 44%,
      rgba(255, 246, 194, 0.32) 50%,
      rgba(150, 224, 214, 0.25) 56%,
      rgba(255, 158, 178, 0.27) 63%,
      transparent 78%
    );
  background-size: 250% 100%;
  background-position: calc(50% + var(--nx) * 46%) 50%;
  mix-blend-mode: overlay;
  opacity: 0.82;
  pointer-events: none;
  transition: opacity 0.6s ease;
}

:host([data-mood="happy"]) .art__holo {
  opacity: 1;
}

.sticker {
  position: absolute;
  left: 50%;
  top: 45.15%;
  z-index: 3;
  width: 81.5%;
  aspect-ratio: 1;
  transform:
    translate3d(-50%, -50%, 1.8em)
    rotate(calc(var(--pet-rock) * 1deg))
    translateY(calc(var(--pet-lift) * -0.16em));
  pointer-events: none;
  will-change: transform;
}

.sticker__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  filter:
    drop-shadow(0 0.36em 0.42em rgba(46, 24, 10, 0.34))
    drop-shadow(0 0.08em 0.07em rgba(46, 24, 10, 0.24));
  transition: opacity 0.32s ease;
}

.sticker__img--sad {
  opacity: 1;
}

.sticker__img--happy {
  opacity: 0;
}

:host([data-mood="happy"]) .sticker__img--sad {
  opacity: 0;
}

:host([data-mood="happy"]) .sticker__img--happy {
  opacity: 1;
}

.sticker__foil {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    108deg,
    transparent 27%,
    rgba(255, 255, 255, 0.46) 38%,
    rgba(255, 178, 128, 0.66) 45%,
    rgba(255, 247, 196, 0.74) 50%,
    rgba(146, 225, 214, 0.56) 56%,
    rgba(255, 152, 180, 0.56) 62%,
    transparent 77%
  );
  background-size: 270% 100%;
  background-position: calc(50% + var(--nx) * 42%) 50%;
  mix-blend-mode: soft-light;
  opacity: 1;
  transition: opacity 0.32s ease;
  -webkit-mask: url("data:image/webp;base64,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") center / contain no-repeat;
  mask: url("data:image/webp;base64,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") center / contain no-repeat;
}

.sticker__foil--happy {
  opacity: 0;
  -webkit-mask-image: url("data:image/webp;base64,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");
  mask-image: url("data:image/webp;base64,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");
}

:host([data-mood="happy"]) .sticker__foil--sad {
  opacity: 0;
}

:host([data-mood="happy"]) .sticker__foil--happy {
  opacity: 1;
}
.pet-zone {
  position: absolute;
  left: 22.5%;
  top: 5.2%;
  z-index: 5;
  width: 54%;
  height: 29%;
  border-radius: 50%;
  outline: none;
  background: transparent;
  cursor: pointer;
  pointer-events: auto;
  touch-action: none;
}

:host([data-state="spinning"]) .pet-zone,
:host([data-state="happy"]) .pet-zone {
  pointer-events: none;
}

.pet-zone:focus-visible {
  outline: none;
}

.pet-marker {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.24s ease;
  pointer-events: none;
}

.pet-zone.is-hovering .pet-marker,
.pet-zone:focus-visible .pet-marker {
  opacity: 1;
}

:host([data-state="spinning"]) .pet-marker {
  opacity: 0 !important;
}

:host([data-state="happy"]) .pet-marker__tag {
  display: none;
}

:host([data-state="happy"]) .pet-marker__ring {
  border-style: solid;
  border-color: rgba(62, 37, 20, 0.5);
  background: transparent;
  box-shadow: none;
  animation: none;
}

.pet-marker__ring {
  position: absolute;
  inset: -1.5%;
  border: 0.1em dashed rgba(62, 37, 20, 0.72);
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(255, 241, 214, 0.14) 0%, transparent 68%);
  box-shadow: 0 0 0 0.45em rgba(255, 238, 204, 0.2), inset 0 0 0.8em rgba(255, 225, 165, 0.3);
  animation: marker-breathe 2.6s ease-in-out infinite;
  transition: border-color 0.2s ease, border-style 0.2s ease;
}

.pet-zone:focus-visible .pet-marker__ring,
:host([data-state="petting"]) .pet-marker__ring {
  border-style: solid;
  border-color: rgba(58, 35, 19, 0.8);
}

.pet-marker__tag {
  position: absolute;
  left: 50%;
  top: calc(100% - 0.1em);
  display: inline-flex;
  align-items: center;
  padding: 0.42em 0.58em 0.4em;
  border-radius: 2em;
  background: #2c1b13;
  font-size: 0.5em;
  line-height: 1;
  transform: translateX(-50%);
  box-shadow: 0 0.5em 1.1em rgba(40, 22, 10, 0.36), inset 0 0 0 1px rgba(240, 205, 160, 0.28);
}

.pips {
  display: inline-flex;
  gap: 0.34em;
}

.pip {
  display: block;
  width: 0.5em;
  height: 0.5em;
  border-radius: 50%;
  background: rgba(247, 234, 215, 0.22);
  box-shadow: inset 0 0 0 1px rgba(247, 234, 215, 0.32);
  transition: background 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
}

.pet-zone[data-progress="1"] .pip:nth-child(1),
.pet-zone[data-progress="2"] .pip:nth-child(-n + 2),
.pet-zone[data-progress="3"] .pip {
  background: var(--brass-hi);
  box-shadow: 0 0 0.5em rgba(240, 200, 150, 0.85);
  transform: scale(1.18);
}
.art__tag {
  position: absolute;
  left: 0.58em;
  top: 0.58em;
  z-index: 4;
  display: inline-flex;
  align-items: center;
  gap: 0.42em;
  padding: 0.42em 0.58em 0.44em 0.5em;
  border-radius: 0.26em;
  background: rgba(43, 27, 19, 0.93);
  color: #f6e6cf;
  font-family: var(--mono);
  font-size: 0.5em;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.17em;
  box-shadow: 0 0.3em 0.6em rgba(40, 22, 10, 0.26), inset 0 0 0 1px rgba(240, 205, 160, 0.24);
  pointer-events: none;
}

.art__tag .icon {
  width: 1em;
  height: 1em;
  color: var(--brass-hi);
}

.art__serial {
  position: absolute;
  right: 0.68em;
  top: 0.84em;
  z-index: 4;
  font-family: var(--mono);
  font-size: 0.5em;
  font-weight: 500;
  line-height: 1;
  letter-spacing: 0.15em;
  color: rgba(65, 40, 22, 0.64);
  pointer-events: none;
}

.art__foot {
  position: absolute;
  bottom: 0.66em;
  z-index: 4;
  font-family: var(--mono);
  font-size: 0.5em;
  font-weight: 500;
  line-height: 1;
  letter-spacing: 0.14em;
  color: rgba(65, 40, 22, 0.72);
  pointer-events: none;
}

.art__foot--left {
  left: 0.68em;
}

.art__foot--right {
  right: 0.68em;
}
.card-foot {
  position: relative;
  z-index: 2;
  display: flex;
  flex: none;
  align-items: center;
  gap: 0.7em;
  height: 3.5em;
  margin-top: 0.6em;
  padding: 0 0.16em 0 0.24em;
  transform: translateZ(0.65em);
  pointer-events: none;
}

.card-title {
  display: grid;
  font-family: var(--display);
  font-size: 2.95em;
  font-weight: 800;
  line-height: 0.8;
  letter-spacing: 0.005em;
  text-transform: uppercase;
  color: #f7ebd9;
  text-shadow: 0 0.05em 0.2em rgba(0, 0, 0, 0.32);
}

.card-title > span {
  grid-area: 1 / 1;
  white-space: nowrap;
  transform-origin: left center;
  transition: opacity 0.32s ease, transform 0.48s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.card-title > span::after {
  content: ".";
  color: var(--brass);
}

.card-title__sad {
  opacity: 1;
  transform: translateY(0);
}

.card-title__happy {
  opacity: 0;
  transform: translateY(0.24em);
}

:host([data-mood="happy"]) .card-title__sad {
  opacity: 0;
  transform: translateY(-0.2em);
}

:host([data-mood="happy"]) .card-title__happy {
  opacity: 1;
  transform: translateY(0);
}

.card-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.42em;
  margin-left: auto;
  font-size: 0.5em;
  font-weight: 500;
  line-height: 1;
  letter-spacing: 0.16em;
  color: rgba(243, 226, 204, 0.54);
  white-space: nowrap;
}

.card-meta b {
  font-weight: 600;
  letter-spacing: 0.11em;
  color: var(--brass-hi);
}

.card-seal {
  flex: none;
  width: 3.7em;
  height: 3.7em;
  color: var(--brass);
  opacity: 0.96;
  transform: rotate(-8deg);
}

.glare {
  position: absolute;
  inset: 0;
  z-index: 3;
  border-radius: inherit;
  background:
    radial-gradient(58% 42% at var(--gx) var(--gy), rgba(255, 246, 224, 0.34) 0%, rgba(255, 234, 198, 0.14) 34%, transparent 68%),
    linear-gradient(114deg, transparent 34%, rgba(255, 255, 255, 0.075) 45%, transparent 56%);
  mix-blend-mode: screen;
  opacity: 0.78;
  transform: translateZ(0.5em);
  pointer-events: none;
}
.card-face--back::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    repeating-linear-gradient(45deg, rgba(212, 172, 123, 0.06) 0 1px, transparent 1px 9px),
    repeating-linear-gradient(-45deg, rgba(212, 172, 123, 0.06) 0 1px, transparent 1px 9px);
  -webkit-mask-image: radial-gradient(80% 70% at 50% 45%, #000 15%, transparent 82%);
  mask-image: radial-gradient(80% 70% at 50% 45%, #000 15%, transparent 82%);
}

.card-face--back::after {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(50% 38% at 50% 43%, rgba(219, 164, 105, 0.22) 0%, transparent 72%);
  pointer-events: none;
}

.back {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  padding: 1.05em 1.05em 1.1em;
  border: 1px solid rgba(226, 191, 146, 0.38);
  border-radius: 0.96em;
}

.back__top {
  display: flex;
  justify-content: space-between;
  width: 100%;
  font-size: 0.5em;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.21em;
  color: rgba(233, 212, 183, 0.72);
}

.back__center {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.95em;
  width: 100%;
}

.back__ring {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 13.2em;
  height: 13.2em;
  border: 1px solid rgba(220, 182, 134, 0.22);
  border-radius: 50%;
  transform: translate(-50%, -55%);
  box-shadow: 0 0 0 0.55em rgba(220, 182, 134, 0.05), inset 0 0 0 0.55em rgba(220, 182, 134, 0.05);
  pointer-events: none;
}

.back__emblem {
  position: relative;
  display: grid;
  place-items: center;
  width: 5.9em;
  height: 5.9em;
  border: 1px solid rgba(232, 200, 158, 0.55);
  border-radius: 1.15em;
  background: linear-gradient(135deg, rgba(210, 169, 124, 0.2), rgba(0, 0, 0, 0.2));
  transform: rotate(45deg);
  box-shadow:
    0 0 0 0.34em rgba(15, 10, 8, 0.55),
    0 0 0 calc(0.34em + 1px) rgba(232, 200, 158, 0.28),
    0 1.1em 2em rgba(0, 0, 0, 0.38);
}

.back__emblem .icon {
  width: 3em;
  height: 3em;
  color: var(--brass-hi);
  transform: rotate(-45deg);
  filter: drop-shadow(0 0.15em 0.3em rgba(0, 0, 0, 0.4));
}

.back__title {
  position: relative;
  margin-top: 0.25em;
  font-family: var(--display);
  font-size: 2.12em;
  font-weight: 800;
  line-height: 0.83;
  letter-spacing: 0.055em;
  text-align: center;
  color: #f2e2cc;
  text-shadow: 0 0.07em 0.25em rgba(0, 0, 0, 0.4);
}

.back__sub {
  position: relative;
  font-size: 0.5em;
  font-weight: 500;
  line-height: 1;
  letter-spacing: 0.28em;
  color: var(--brass);
}

.back__bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.8em;
  width: 100%;
}

.back__barcode {
  flex: none;
  width: 5.5em;
  height: 1.75em;
  background: repeating-linear-gradient(
    90deg,
    #d9bf9c 0 0.12em,
    transparent 0.12em 0.24em,
    #d9bf9c 0.24em 0.3em,
    transparent 0.3em 0.5em,
    #d9bf9c 0.5em 0.68em,
    transparent 0.68em 0.77em
  );
  opacity: 0.72;
}

.back__serial {
  font-size: 0.48em;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: 0.15em;
  text-align: right;
  color: rgba(233, 212, 183, 0.58);
}

@keyframes float {
  0%,
  100% {
    transform: translate3d(0, -4px, 0);
  }
  50% {
    transform: translate3d(0, 5px, 0);
  }
}

@keyframes marker-breathe {
  0%,
  100% {
    box-shadow: 0 0 0 0.45em rgba(255, 238, 204, 0.18), inset 0 0 0.8em rgba(255, 225, 165, 0.28);
  }
  50% {
    box-shadow: 0 0 0 0.72em rgba(255, 238, 204, 0.08), inset 0 0 1.1em rgba(255, 225, 165, 0.5);
  }
}

@keyframes card-spin {
  from {
    transform: rotateY(0deg);
  }
  to {
    transform: rotateY(360deg);
  }
}

@keyframes card-pop {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  24% {
    transform: translate3d(0, -15px, 0) scale(1.035);
  }
  56% {
    transform: translate3d(0, -22px, 0) scale(1.045);
  }
  82% {
    transform: translate3d(0, -7px, 0) scale(1.012);
  }
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes shadow-spin {
  0%,
  100% {
    opacity: 0.95;
    filter: blur(10px);
  }
  36% {
    opacity: 0.38;
    filter: blur(19px);
  }
}
:host(.is-spinning) .spinner {
  animation: card-spin 900ms cubic-bezier(0.62, 0.02, 0.3, 1) both;
}

:host(.is-spinning) .float {
  animation: card-pop 900ms cubic-bezier(0.3, 0.7, 0.3, 1) both;
}

:host(.is-spinning) .ground-shadow {
  animation: shadow-spin 900ms ease both;
}

@media (prefers-reduced-motion: reduce) {
  .float,
  .pet-marker__ring {
    animation: none !important;
  }
  :host(.is-spinning) .spinner,
  :host(.is-spinning) .float,
  :host(.is-spinning) .ground-shadow {
    animation: none !important;
  }
  .card-title > span,
  .art__holo,
  .sticker__img,
  .sticker__foil {
    transition-duration: 0.01ms !important;
  }
}
`;

  const TEMPLATE = `
    <svg class="sprite" aria-hidden="true" focusable="false" width="0" height="0">
      <symbol id="i-paw" viewBox="0 0 24 24">
        <ellipse cx="12" cy="16" rx="4.7" ry="4.1"/>
        <ellipse cx="5.2" cy="11.6" rx="2.1" ry="2.9" transform="rotate(-22 5.2 11.6)"/>
        <ellipse cx="9.25" cy="6.9" rx="2.1" ry="3.15" transform="rotate(-7 9.25 6.9)"/>
        <ellipse cx="14.75" cy="6.9" rx="2.1" ry="3.15" transform="rotate(7 14.75 6.9)"/>
        <ellipse cx="18.8" cy="11.6" rx="2.1" ry="2.9" transform="rotate(22 18.8 11.6)"/>
      </symbol>
      <symbol id="i-spark" viewBox="0 0 24 24">
        <path d="M12 1.4c.62 5.86 4.24 9.48 10.1 10.1-5.86.62-9.48 4.24-10.1 10.1C11.38 15.74 7.76 12.12 1.9 11.5 7.76 10.88 11.38 7.26 12 1.4Z" fill="currentColor"/>
      </symbol>
    </svg>

    <section class="stage" id="stage" aria-label="3D sticker card">
      <div class="ground-shadow" aria-hidden="true"></div>

      <div class="card-rig" id="rig">
        <div class="float">
          <div class="tilt" id="tilt">
            <div class="spinner" id="spinner">

              <article class="card-face card-face--front" id="cardFront" aria-label="Doggie sticker card">
                <div class="card-surface" aria-hidden="true">
                  <span class="card-surface__brush"></span>
                  <span class="card-surface__vignette"></span>
                </div>
                <span class="card-frame" aria-hidden="true"></span>

                <header class="card-head">
                  <div class="card-brand">
                    <span class="card-brand__mark" aria-hidden="true"><svg class="icon"><use href="#i-paw"/></svg></span>
                    <span class="card-brand__text"><b>STICKER</b><i>INSPECTION</i></span>
                  </div>
                  <div class="card-id"><span>NO.</span><b>001</b></div>
                </header>

                <div class="art">
                  <div class="art__bg" aria-hidden="true">
                    <span class="art__halo"></span>
                    <span class="art__dots"></span>
                    <span class="art__grain"></span>
                  </div>
                  <div class="art__holo" aria-hidden="true"></div>

                  <span class="art__tag" aria-hidden="true"><svg class="icon icon--spark"><use href="#i-spark"/></svg>HOLO</span>
                  <span class="art__serial" aria-hidden="true">S—001</span>
                  <span class="art__foot art__foot--left" aria-hidden="true">STICKER / 01</span>
                  <span class="art__foot art__foot--right" aria-hidden="true">MINT CONDITION</span>
                </div>

                <div class="sticker" id="sticker">
                  <img class="sticker__img sticker__img--sad" id="sadImg" width="568" height="568" alt="Die-cut sticker of a sad, dog-eared girl in a grey sweater" draggable="false">
                  <img class="sticker__img sticker__img--happy" id="happyImg" width="568" height="568" alt="Die-cut sticker of the dog-eared girl grinning with a bone in her mouth" aria-hidden="true" draggable="false">
                  <span class="sticker__foil sticker__foil--sad" aria-hidden="true"></span>
                  <span class="sticker__foil sticker__foil--happy" aria-hidden="true"></span>

                  <button class="pet-zone" id="petZone" type="button" data-progress="0" aria-label="Pat her head">
                    <span class="pet-marker" aria-hidden="true">
                      <span class="pet-marker__ring"></span>
                      <span class="pet-marker__tag">
                        <span class="pips">
                          <i class="pip"></i><i class="pip"></i><i class="pip"></i>
                        </span>
                      </span>
                    </span>
                  </button>
                </div>

                <footer class="card-foot">
                  <div class="card-title">
                    <span class="card-title__sad">SAD</span>
                    <span class="card-title__happy">HAPPY</span>
                  </div>
                  <div class="card-meta">
                    <span>DOGGIE</span>
                    <span><b id="cardStatus">MOOD 012%</b></span>
                  </div>
                  <svg class="card-seal" viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                      <path id="sealPath" d="M32,32 m-24.5,0 a24.5,24.5 0 1,1 49,0 a24.5,24.5 0 1,1 -49,0"/>
                    </defs>
                    <circle cx="32" cy="32" r="31" fill="none" stroke="currentColor" stroke-width="1"/>
                    <circle cx="32" cy="32" r="18.5" fill="none" stroke="currentColor" stroke-width=".7" stroke-dasharray="1.4 2.2"/>
                    <text fill="currentColor" font-family="IBM Plex Mono, monospace" font-size="6.8" font-weight="500" letter-spacing="1.5">
                      <textPath href="#sealPath" startOffset="2">GOOD DOG · STICKER LAB · </textPath>
                    </text>
                    <use href="#i-paw" x="23.5" y="24" width="17" height="17" fill="currentColor"/>
                  </svg>
                </footer>

                <div class="glare" aria-hidden="true"></div>
              </article>

              <div class="card-face card-face--back" aria-hidden="true">
                <div class="back">
                  <div class="back__top"><span>DOGGIE</span><span>STICKER LAB</span></div>
                  <div class="back__center">
                    <span class="back__ring"></span>
                    <span class="back__emblem"><svg class="icon"><use href="#i-paw"/></svg></span>
                    <span class="back__title">HANDLE<br>WITH CARE</span>
                    <span class="back__sub">PAT RESPONSIBLY</span>
                  </div>
                  <div class="back__bottom">
                    <span class="back__barcode"></span>
                    <span class="back__serial">NO. 001 — MOOD SERIES</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </section>

    <p class="sr-only" id="status" role="status" aria-live="polite"></p>
  `;

  function ensureFonts() {
    if (document.getElementById("doggie-card-fonts")) return;
    const style = document.createElement("style");
    style.id = "doggie-card-fonts";
    style.textContent = FONTS;
    document.head.appendChild(style);
  }

  function initCard(host) {
    const root = host.shadowRoot;
    const stage = root.getElementById("stage");
    const rig = root.getElementById("rig");
    const spinner = root.getElementById("spinner");
    const petZone = root.getElementById("petZone");
    const sadImg = root.getElementById("sadImg");
    const happyImg = root.getElementById("happyImg");
    const cardStatus = root.getElementById("cardStatus");
    const statusEl = root.getElementById("status");

    const FINE = window.matchMedia("(hover: hover) and (pointer: fine)");
    const COARSE = window.matchMedia("(pointer: coarse)");
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");

    const MAX_YAW = 16;
    const MAX_PITCH = 12;
    const SPIN_MS = 900;
    const RESET_LEAVE_MS = 420;
    const TOUCH_HAPPY_MS = 5200;
    const KEYBOARD_HAPPY_MS = 8000;

    const PAT_STROKE_RATIO = 0.055;
    const PAT_WINDOW_MS = 1400;
    const PAT_PAUSE_MS = 700;
    const PAT_STROKES_NEEDED = 3;

    let state = "sad"; // sad | petting | spinning | happy
    let mood = "sad";

    const layout = { cx: 0, cy: 0, w: 372, h: 521 };
    const view = { tx: 0, ty: 0, x: 0, y: 0 };
    const pet = { glow: 0, glowTarget: 0, rock: 0, rockTarget: 0, lift: 0, liftTarget: 0 };
    const pointer = {
      x: 0,
      y: 0,
      type: FINE.matches ? "mouse" : "touch",
      inside: false,
      touching: false,
      overCard: false,
    };

    const pat = {
      active: false,
      pointerId: null,
      dir: 0,
      entryX: 0,
      refX: 0,
      lastX: 0,
      progress: 0,
      strokes: [],
      lastStrokeT: 0,
    };

    let resetTimer = null;
    let resetAt = 0;
    let spinSwapTimer = null;
    let spinEndTimer = null;
    let patDecayTimer = null;
    let spinToken = 0;
    let keyboardMode = false;
    let lastFrame = 0;
    let rafId = 0;
    let destroyed = false;

    const cleanups = [];
    const on = (target, type, fn, opts) => {
      target.addEventListener(type, fn, opts);
      cleanups.push(() => target.removeEventListener(type, fn, opts));
    };

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    /* ----------------------------------------------------------------------
       Layout
       ---------------------------------------------------------------------- */

    function computeLayout() {
      const rect = host.getBoundingClientRect();
      layout.w = rig.offsetWidth || 372;
      layout.h = rig.offsetHeight || 521;
      layout.cx = rect.left + rect.width / 2;
      layout.cy = rect.top + rect.height / 2;
      host.style.setProperty("--card-h", `${layout.h}px`);
      host.style.setProperty("--s", (layout.w / 372).toFixed(4));
    }

    function pointOverCard(x, y) {
      return (
        Math.abs(x - layout.cx) <= layout.w * 0.57 &&
        Math.abs(y - layout.cy) <= layout.h * 0.54
      );
    }

    function updateTiltTarget() {
      if (state === "spinning" || REDUCED.matches) {
        view.tx = 0;
        view.ty = 0;
        return;
      }

      const isTouch = pointer.type === "touch";
      const active = isTouch ? pointer.touching && pointer.overCard : pointer.inside;

      if (!active) {
        view.tx = 0;
        view.ty = 0;
        return;
      }

      const fx = isTouch ? 0.8 : 1.05;
      const fy = isTouch ? 0.62 : 0.72;

      view.tx = clamp((pointer.x - layout.cx) / Math.max(layout.w * fx, 200), -1, 1);
      view.ty = clamp((pointer.y - layout.cy) / Math.max(layout.h * fy, 190), -1, 1);
    }

    /* ----------------------------------------------------------------------
       Rendering
       ---------------------------------------------------------------------- */

    function frame(now) {
      if (destroyed) return;
      const dt = Math.min(Math.max((now - lastFrame) / 1000, 0.001), 0.05);
      lastFrame = now;

      const tiltK = 1 - Math.exp(-dt * 10.5);
      view.x += (view.tx - view.x) * tiltK;
      view.y += (view.ty - view.y) * tiltK;
      if (Math.abs(view.tx - view.x) < 0.0003) view.x = view.tx;
      if (Math.abs(view.ty - view.y) < 0.0003) view.y = view.ty;

      pet.rockTarget *= Math.exp(-dt * 5.5);
      pet.liftTarget *= Math.exp(-dt * 6.5);
      if (Math.abs(pet.rockTarget) < 0.002) pet.rockTarget = 0;
      if (pet.liftTarget < 0.002) pet.liftTarget = 0;

      const patK = 1 - Math.exp(-dt * 16);
      pet.rock += (pet.rockTarget - pet.rock) * patK;
      pet.lift += (pet.liftTarget - pet.lift) * patK;

      const glowK = 1 - Math.exp(-dt * 8);
      pet.glow += (pet.glowTarget - pet.glow) * glowK;

      const yaw = -view.x * MAX_YAW;
      const pitch = view.y * MAX_PITCH;

      host.style.setProperty("--rx", `${pitch.toFixed(3)}deg`);
      host.style.setProperty("--ry", `${yaw.toFixed(3)}deg`);
      host.style.setProperty("--nx", view.x.toFixed(4));
      host.style.setProperty("--ny", view.y.toFixed(4));
      host.style.setProperty("--gx", `${(50 + view.x * 44).toFixed(2)}%`);
      host.style.setProperty("--gy", `${(50 + view.y * 44).toFixed(2)}%`);
      host.style.setProperty("--pet-rock", (pet.rock * 2.5).toFixed(3));
      host.style.setProperty("--pet-lift", pet.lift.toFixed(3));
      host.style.setProperty("--pet-glow", pet.glow.toFixed(3));

      rafId = window.requestAnimationFrame(frame);
    }

    /* ----------------------------------------------------------------------
       Mood + state
       ---------------------------------------------------------------------- */

    function refreshGlow() {
      if (state === "spinning") {
        pet.glowTarget = 0;
        return;
      }
      if (state === "happy") {
        pet.glowTarget = 0.3;
        return;
      }
      const hovering =
        petZone.classList.contains("is-hovering") || pat.active || pat.progress > 0;
      pet.glowTarget = hovering ? 0.36 + pat.progress * 0.17 : 0;
    }

    function setState(next) {
      state = next;
      host.dataset.state = next;
      refreshGlow();
    }

    function syncMoodUi(next) {
      const happy = next === "happy";
      happyImg.setAttribute("aria-hidden", String(!happy));
      sadImg.setAttribute("aria-hidden", String(happy));
      petZone.setAttribute("aria-disabled", String(happy));
      petZone.setAttribute("aria-label", happy ? "She is happy" : "Pat her head");
      petZone.dataset.progress = "0";
      cardStatus.textContent = happy ? "MOOD 100%" : "MOOD 012%";
    }

    function setMood(next) {
      if (mood === next) {
        syncMoodUi(next);
        return;
      }
      mood = next;
      host.dataset.mood = next;
      syncMoodUi(next);
    }

    /* ----------------------------------------------------------------------
       Reset timers
       ---------------------------------------------------------------------- */

    function cancelReset() {
      if (resetTimer !== null) {
        window.clearTimeout(resetTimer);
        resetTimer = null;
        resetAt = 0;
      }
    }

    function scheduleReset(delay) {
      if (state !== "happy") return;
      const due = performance.now() + delay;
      if (resetTimer !== null) {
        if (due >= resetAt) return;
        window.clearTimeout(resetTimer);
      }
      resetAt = due;
      resetTimer = window.setTimeout(() => {
        resetTimer = null;
        resetAt = 0;
        if (state === "happy") resetToSad();
      }, delay);
    }

    function resetToSad() {
      cancelReset();
      if (state !== "happy") return;

      petZone.classList.remove("is-hovering");
      clearTimeout(patDecayTimer);
      pat.active = false;
      pat.pointerId = null;
      pat.dir = 0;
      pat.strokes = [];
      pat.progress = 0;
      pet.rockTarget = 0;
      pet.liftTarget = 0;
      keyboardMode = false;

      setMood("sad");
      setState("sad");
      updateTiltTarget();
      statusEl.textContent = "She’s sad again. Pat her head to cheer her up.";
    }

    /* ----------------------------------------------------------------------
       Petting detection
       ---------------------------------------------------------------------- */

    function setProgress(count) {
      pat.progress = count;
      petZone.dataset.progress = String(count);
      refreshGlow();
    }

    function clearPatDecay() {
      if (patDecayTimer !== null) {
        window.clearTimeout(patDecayTimer);
        patDecayTimer = null;
      }
    }

    function startPatTrack(event) {
      if (state !== "sad" && state !== "petting") return;

      clearPatDecay();
      const now = performance.now();

      pat.active = true;
      pat.pointerId = event.pointerId;
      pat.dir = 0;
      pat.entryX = event.clientX;
      pat.refX = event.clientX;
      pat.lastX = event.clientX;
      pat.strokes = [];
      pat.lastStrokeT = now;

      if (pat.progress > 0) {
        setProgress(0);
        if (state === "petting") setState("sad");
      }
      refreshGlow();
    }

    function endPatTrack() {
      clearPatDecay();
      pat.active = false;
      pat.pointerId = null;
      pat.dir = 0;
      pat.strokes = [];
      pat.progress = 0;
      petZone.dataset.progress = "0";
      pet.rockTarget = 0;
      pet.liftTarget = 0;
      if (state === "petting") setState("sad");
      refreshGlow();
    }

    function onPetMove(event) {
      if (!pat.active || event.pointerId !== pat.pointerId) return;
      if (state !== "sad" && state !== "petting") return;

      const now = performance.now();
      const x = event.clientX;
      const span = Math.max(7, petZone.offsetWidth * PAT_STROKE_RATIO);

      if (pat.strokes.length && now - pat.lastStrokeT > PAT_PAUSE_MS) {
        pat.strokes = [];
        pat.dir = 0;
        pat.entryX = x;
        pat.refX = x;
        setProgress(0);
        if (state === "petting") setState("sad");
      }

      let counted = false;

      if (pat.dir === 0) {
        if (Math.abs(x - pat.entryX) >= span) {
          pat.dir = Math.sign(x - pat.entryX) || 1;
          pat.refX = x;
        }
      } else {
        if ((x - pat.refX) * pat.dir > 0) pat.refX = x;

        if ((pat.refX - x) * pat.dir >= span) {
          pat.dir = -pat.dir;
          pat.refX = x;
          pat.lastStrokeT = now;
          pat.strokes.push(now);
          pat.strokes = pat.strokes.filter((t) => now - t <= PAT_WINDOW_MS);
          counted = true;
        }
      }

      if (counted) {
        const count = Math.min(PAT_STROKES_NEEDED, pat.strokes.length);
        setProgress(count);
        if (state === "sad") setState("petting");

        if (!REDUCED.matches) {
          pet.rockTarget = pat.dir * (1 + count * 0.14);
          pet.liftTarget = 0.5 + count * 0.18;
        }
        refreshGlow();

        clearPatDecay();
        if (count >= PAT_STROKES_NEEDED) {
          triggerSpin("wiggle");
          return;
        }

        patDecayTimer = window.setTimeout(() => {
          patDecayTimer = null;
          if (state !== "petting" || !pat.active) return;
          pat.strokes = [];
          pat.dir = 0;
          pat.entryX = pat.lastX;
          pat.refX = pat.lastX;
          setProgress(0);
          setState("sad");
        }, PAT_PAUSE_MS);
      }

      pat.lastX = x;
    }

    /* ----------------------------------------------------------------------
       Spin + reveal
       ---------------------------------------------------------------------- */

    function triggerSpin(trigger = "wiggle") {
      if (state === "spinning" || state === "happy") return;

      keyboardMode = trigger === "keyboard";
      cancelReset();
      clearPatDecay();
      window.clearTimeout(spinSwapTimer);
      window.clearTimeout(spinEndTimer);
      spinSwapTimer = null;
      spinEndTimer = null;

      petZone.classList.remove("is-hovering");
      pat.active = false;
      pat.pointerId = null;
      pat.dir = 0;
      pat.strokes = [];
      pat.progress = 0;
      petZone.dataset.progress = "0";
      pet.rockTarget = 0;
      pet.liftTarget = 0;

      view.tx = 0;
      view.ty = 0;

      setState("spinning");

      const token = ++spinToken;

      if (REDUCED.matches) {
        setMood("happy");
        finishSpin();
        return;
      }

      host.classList.add("is-spinning");

      spinSwapTimer = window.setTimeout(() => {
        spinSwapTimer = null;
        if (token === spinToken && state === "spinning") setMood("happy");
      }, SPIN_MS * 0.5);

      spinEndTimer = window.setTimeout(() => {
        spinEndTimer = null;
        if (token === spinToken) finishSpin();
      }, SPIN_MS + 140);
    }

    function finishSpin() {
      if (state !== "spinning") return;

      window.clearTimeout(spinSwapTimer);
      window.clearTimeout(spinEndTimer);
      spinSwapTimer = null;
      spinEndTimer = null;

      if (mood !== "happy") setMood("happy");

      host.classList.remove("is-spinning");
      setState("happy");
      updateTiltTarget();

      statusEl.textContent =
        "She’s happy! Keep your cursor on the card to stay a while, or move off to reset her.";

      const mouseOverCard =
        pointer.type !== "touch" && pointer.inside && pointOverCard(pointer.x, pointer.y);

      if (keyboardMode) {
        scheduleReset(KEYBOARD_HAPPY_MS);
      } else if (pointer.type === "touch") {
        scheduleReset(TOUCH_HAPPY_MS);
      } else if (mouseOverCard) {
        cancelReset();
      } else {
        scheduleReset(RESET_LEAVE_MS);
      }
    }

    /* ----------------------------------------------------------------------
       Global pointer + focus events
       ---------------------------------------------------------------------- */

    on(
      window,
      "pointermove",
      (event) => {
        if (event.pointerType === "touch") {
          if (pointer.touching) {
            pointer.x = event.clientX;
            pointer.y = event.clientY;
            computeLayout();
            pointer.overCard = pointOverCard(pointer.x, pointer.y);
            pointer.inside = pointer.overCard;
            updateTiltTarget();
            if (state === "happy" && pointer.overCard) cancelReset();
          }
          return;
        }

        pointer.type = event.pointerType || "mouse";
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        computeLayout();
        pointer.overCard = pointOverCard(pointer.x, pointer.y);
        pointer.inside = pointer.overCard;

        updateTiltTarget();

        if (state === "happy") {
          if (pointer.overCard) cancelReset();
          else scheduleReset(RESET_LEAVE_MS);
        }
      },
      { passive: true }
    );

    on(
      window,
      "pointerdown",
      (event) => {
        if (event.pointerType === "touch") {
          cancelReset();
          pointer.type = "touch";
          pointer.touching = true;
          pointer.x = event.clientX;
          pointer.y = event.clientY;
          computeLayout();
          pointer.overCard = pointOverCard(pointer.x, pointer.y);
          pointer.inside = pointer.overCard;
          updateTiltTarget();
          if (state === "happy" && !pointer.overCard) scheduleReset(160);
          return;
        }

        pointer.x = event.clientX;
        pointer.y = event.clientY;
        computeLayout();
        pointer.overCard = pointOverCard(pointer.x, pointer.y);
        pointer.inside = pointer.overCard;
        updateTiltTarget();

        if (state === "happy" && !pointer.overCard) scheduleReset(140);
      },
      { passive: true }
    );

    function onTouchRelease(event) {
      if (event.pointerType !== "touch") return;
      pointer.touching = false;
      pointer.inside = false;
      pointer.overCard = false;
      updateTiltTarget();
      if (state === "happy") scheduleReset(TOUCH_HAPPY_MS);
    }

    on(window, "pointerup", onTouchRelease, { passive: true });
    on(window, "pointercancel", onTouchRelease, { passive: true });

    on(document.documentElement, "pointerleave", (event) => {
      if (event.pointerType === "touch") return;

      pointer.inside = false;
      pointer.overCard = false;
      updateTiltTarget();
      petZone.classList.remove("is-hovering");

      if (state === "sad" || state === "petting") endPatTrack();
      if (state === "happy") scheduleReset(RESET_LEAVE_MS);
    });

    on(window, "blur", () => {
      pointer.inside = false;
      pointer.touching = false;
      pointer.overCard = false;
      updateTiltTarget();
      petZone.classList.remove("is-hovering");

      if (state === "sad" || state === "petting") endPatTrack();
      if (state === "happy") scheduleReset(RESET_LEAVE_MS);
    });

    /* ----------------------------------------------------------------------
       Pet zone events
       ---------------------------------------------------------------------- */

    on(petZone, "pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      if (state !== "sad" && state !== "petting") return;

      petZone.classList.add("is-hovering");
      startPatTrack(event);
      refreshGlow();
    });

    on(petZone, "pointerdown", (event) => {
      if (state !== "sad" && state !== "petting") return;
      startPatTrack(event);
    });

    on(petZone, "pointermove", onPetMove);

    on(petZone, "pointerleave", () => {
      petZone.classList.remove("is-hovering");
      if (state === "happy" || state === "spinning") return;
      endPatTrack();
    });

    on(petZone, "pointerup", (event) => {
      if (event.pointerType === "touch") endPatTrack();
    });

    on(petZone, "pointercancel", () => {
      if (state !== "spinning") endPatTrack();
    });

    on(petZone, "click", (event) => {
      if (state !== "sad" && state !== "petting") return;
      const viaKeyboard = event.detail === 0;
      triggerSpin(viaKeyboard ? "keyboard" : event.pointerType === "touch" ? "tap" : "click");
    });

    on(petZone, "blur", () => {
      if (state === "happy" && keyboardMode) scheduleReset(180);
    });

    on(spinner, "animationend", (event) => {
      if (event.animationName === "card-spin" && state === "spinning") finishSpin();
    });

    /* ----------------------------------------------------------------------
       Media query changes
       ---------------------------------------------------------------------- */

    function onMediaChange() {
      if (REDUCED.matches) {
        pet.rockTarget = 0;
        pet.liftTarget = 0;
      }
      updateTiltTarget();
    }

    [FINE, COARSE, REDUCED].forEach((query) => {
      if (typeof query.addEventListener === "function") {
        on(query, "change", onMediaChange);
      } else if (typeof query.addListener === "function") {
        query.addListener(onMediaChange);
        cleanups.push(() => query.removeListener(onMediaChange));
      }
    });

    /* ----------------------------------------------------------------------
       Init
       ---------------------------------------------------------------------- */

    ensureFonts();

    const sadSrc =
      host.getAttribute("sad-src") || new URL("assets/sad-sticker.png", SCRIPT_BASE).href;
    const happySrc =
      host.getAttribute("happy-src") || new URL("assets/happy-sticker.png", SCRIPT_BASE).href;
    if (sadImg.getAttribute("src") !== sadSrc) sadImg.src = sadSrc;
    if (happyImg.getAttribute("src") !== happySrc) happyImg.src = happySrc;

    host.dataset.mood = "sad";
    host.dataset.state = "sad";
    host.classList.remove("is-spinning");
    mood = "sad";
    state = "sad";

    pointer.type = FINE.matches ? "mouse" : "touch";
    computeLayout();

    let observer = null;
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(computeLayout);
      observer.observe(host);
    }
    on(window, "resize", computeLayout);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!destroyed) computeLayout();
      }).catch(() => {});
    }

    syncMoodUi("sad");
    refreshGlow();
    updateTiltTarget();

    lastFrame = performance.now();
    rafId = window.requestAnimationFrame((now) => {
      if (destroyed) return;
      lastFrame = now;
      rafId = window.requestAnimationFrame(frame);
    });

    return function cleanup() {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      cancelReset();
      clearPatDecay();
      window.clearTimeout(spinSwapTimer);
      window.clearTimeout(spinEndTimer);
      if (observer) observer.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }

  class DoggieCard extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({ mode: "open" });
      const style = document.createElement("style");
      style.textContent = CSS;
      root.appendChild(style);
      const holder = document.createElement("div");
      holder.innerHTML = TEMPLATE;
      while (holder.firstChild) root.appendChild(holder.firstChild);
    }

    connectedCallback() {
      if (this._cleanup) return;
      this._cleanup = initCard(this);
    }

    disconnectedCallback() {
      if (!this._cleanup) return;
      this._cleanup();
      this._cleanup = null;
    }
  }

  if (!customElements.get("doggie-card")) {
    customElements.define("doggie-card", DoggieCard);
  }
})();
