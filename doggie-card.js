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
  -webkit-mask-image: var(--foil-mask);
  mask-image: var(--foil-mask);
  -webkit-mask-mode: alpha;
  mask-mode: alpha;
  -webkit-mask-size: contain;
  mask-size: contain;
  -webkit-mask-position: center;
  mask-position: center;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
}


.sticker__foil--sad {
  --foil-mask: url("data:image/png;base64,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");
}

.sticker__foil--happy {
  --foil-mask: url("data:image/png;base64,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");
  opacity: 0;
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
