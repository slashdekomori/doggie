(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     Elements
     ------------------------------------------------------------------------ */

  const html = document.documentElement;
  const app = document.getElementById("app");
  const stage = document.getElementById("stage");
  const rig = document.getElementById("rig");
  const spinner = document.getElementById("spinner");
  const petZone = document.getElementById("petZone");
  const sadImg = document.getElementById("sadImg");
  const happyImg = document.getElementById("happyImg");
  const cursor = document.getElementById("cursor");
  const flash = document.getElementById("flash");
  const hintTilt = document.getElementById("hintTilt");
  const hintPet = document.getElementById("hintPet");
  const moodValue = document.getElementById("moodValue");
  const cardStatus = document.getElementById("cardStatus");
  const statusEl = document.getElementById("status");
  const teleYaw = document.getElementById("teleYaw");
  const telePitch = document.getElementById("telePitch");

  /* ------------------------------------------------------------------------
     Constants + state
     ------------------------------------------------------------------------ */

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
  let flashTimer = null;
  let moodTween = 0;
  let spinToken = 0;
  let keyboardMode = false;
  let lastFrame = 0;
  let lastTelemetry = { yaw: "", pitch: "" };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  /* ------------------------------------------------------------------------
     Layout
     ------------------------------------------------------------------------ */

  function computeLayout() {
    const rect = stage.getBoundingClientRect();
    layout.w = rig.offsetWidth || 372;
    layout.h = rig.offsetHeight || 521;
    layout.cx = rect.left + rect.width / 2;
    layout.cy = rect.top + rect.height / 2;
    app.style.setProperty("--card-h", `${layout.h}px`);
    app.style.setProperty("--orbit-d", `${Math.round(layout.h * 1.34)}px`);
    app.style.setProperty("--s", (layout.w / 372).toFixed(4));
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

  /* ------------------------------------------------------------------------
     Rendering
     ------------------------------------------------------------------------ */

  function formatAngle(value) {
    const sign = value < -0.05 ? "\u2212" : "+";
    return `${sign}${Math.abs(value).toFixed(1).padStart(4, "0")}°`;
  }

  function frame(now) {
    const dt = Math.min(Math.max((now - lastFrame) / 1000, 0.001), 0.05);
    lastFrame = now;

    // Ease the card toward the pointer.
    const tiltK = 1 - Math.exp(-dt * 10.5);
    view.x += (view.tx - view.x) * tiltK;
    view.y += (view.ty - view.y) * tiltK;
    if (Math.abs(view.tx - view.x) < 0.0003) view.x = view.tx;
    if (Math.abs(view.ty - view.y) < 0.0003) view.y = view.ty;

    // Pat wobble: springs toward a decaying kick.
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

    app.style.setProperty("--rx", `${pitch.toFixed(3)}deg`);
    app.style.setProperty("--ry", `${yaw.toFixed(3)}deg`);
    app.style.setProperty("--nx", view.x.toFixed(4));
    app.style.setProperty("--ny", view.y.toFixed(4));
    app.style.setProperty("--gx", `${(50 + view.x * 44).toFixed(2)}%`);
    app.style.setProperty("--gy", `${(50 + view.y * 44).toFixed(2)}%`);
    app.style.setProperty("--pet-rock", (pet.rock * 2.5).toFixed(3));
    app.style.setProperty("--pet-lift", pet.lift.toFixed(3));
    app.style.setProperty("--pet-glow", pet.glow.toFixed(3));

    const yawText = formatAngle(yaw);
    const pitchText = formatAngle(pitch);
    if (yawText !== lastTelemetry.yaw) {
      lastTelemetry.yaw = yawText;
      teleYaw.textContent = yawText;
    }
    if (pitchText !== lastTelemetry.pitch) {
      lastTelemetry.pitch = pitchText;
      telePitch.textContent = pitchText;
    }

    window.requestAnimationFrame(frame);
  }

  function animateMoodValue(from, to) {
    window.cancelAnimationFrame(moodTween);
    if (REDUCED.matches) {
      moodValue.textContent = String(to);
      return;
    }
    const start = performance.now();
    const duration = 760;
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      moodValue.textContent = String(Math.round(from + (to - from) * eased));
      if (progress < 1) moodTween = window.requestAnimationFrame(step);
    };
    moodTween = window.requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------------
     Hints, mood, state
     ------------------------------------------------------------------------ */

  function refreshHintTilt() {
    let text;
    if (REDUCED.matches) text = "MOTION REDUCED";
    else if (COARSE.matches) text = "DRAG TO TILT";
    else text = "MOVE TO INSPECT";
    if (hintTilt.textContent !== text) hintTilt.textContent = text;
  }

  function refreshHintPet() {
    let text;
    if (state === "spinning") {
      text = "GOOD GIRL…";
    } else if (state === "happy") {
      text = COARSE.matches
        ? "SHE’S HAPPY — TAP OUTSIDE TO RESET"
        : "SHE’S HAPPY — MOVE OFF THE CARD TO RESET";
    } else if (state === "petting") {
      text = "KEEP WIGGLING…";
    } else {
      text = COARSE.matches
        ? "WIGGLE OR TAP HER HEAD TO PET"
        : "WIGGLE OVER HER HEAD TO PET";
    }
    if (hintPet.textContent !== text) hintPet.textContent = text;
  }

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
    app.dataset.state = next;
    if (next !== "sad" && next !== "petting") {
      cursor.classList.remove("is-pet", "is-patting");
    }
    refreshHintPet();
    refreshGlow();
  }

  function syncMoodUi(next) {
    const happy = next === "happy";
    happyImg.setAttribute("aria-hidden", String(!happy));
    sadImg.setAttribute("aria-hidden", String(happy));
    petZone.setAttribute("aria-disabled", String(happy));
    petZone.setAttribute("aria-label", happy ? "She is happy" : "Pat her head");
    petZone.dataset.progress = "0";
    moodValue.textContent = happy ? "100" : "12";
    cardStatus.textContent = happy ? "MOOD 100%" : "MOOD 012%";
  }

  function setMood(next) {
    if (mood === next) {
      syncMoodUi(next);
      return;
    }
    const previous = mood;
    mood = next;
    app.dataset.mood = next;
    syncMoodUi(next);
    animateMoodValue(previous === "happy" ? 100 : 12, next === "happy" ? 100 : 12);
  }

  /* ------------------------------------------------------------------------
     Reset timers
     ------------------------------------------------------------------------ */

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

  /* ------------------------------------------------------------------------
     Petting detection
     ------------------------------------------------------------------------ */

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

    // A pause starts a fresh sequence.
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
      // Keep track of the furthest point reached in this stroke.
      if ((x - pat.refX) * pat.dir > 0) pat.refX = x;

      // A full reversal counts as one pat.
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

  /* ------------------------------------------------------------------------
     Spin + reveal
     ------------------------------------------------------------------------ */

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

    app.classList.add("is-spinning");

    // The card is edge-on/back-facing around the middle of the turn,
    // so swap the sticker while it cannot be seen.
    spinSwapTimer = window.setTimeout(() => {
      spinSwapTimer = null;
      if (token === spinToken && state === "spinning") setMood("happy");
    }, SPIN_MS * 0.5);

    // Fallback in case animationend never fires (e.g. throttled tab).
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

    app.classList.remove("is-spinning");
    setState("happy");
    updateTiltTarget();

    // Little landing flash.
    window.clearTimeout(flashTimer);
    flash.classList.remove("is-on");
    // Force a reflow so the animation can restart on repeated plays.
    void flash.offsetWidth;
    flash.classList.add("is-on");
    flashTimer = window.setTimeout(() => {
      flash.classList.remove("is-on");
      flashTimer = null;
    }, 780);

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

  /* ------------------------------------------------------------------------
     Cursor
     ------------------------------------------------------------------------ */

  function hideCursor() {
    cursor.classList.remove("is-visible", "is-pet", "is-patting");
  }

  function updateCursor(event) {
    if (!FINE.matches || event.pointerType === "touch") return;

    html.classList.add("has-cursor");
    cursor.classList.add("is-visible");
    cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;

    const target = event.target;
    const overPet =
      target instanceof Element &&
      !!target.closest("#petZone") &&
      (state === "sad" || state === "petting");

    cursor.classList.toggle("is-pet", overPet);
    cursor.classList.toggle("is-patting", overPet && state === "petting" && pat.active);
  }

  /* ------------------------------------------------------------------------
     Global pointer + focus events
     ------------------------------------------------------------------------ */

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") {
        if (pointer.touching) {
          pointer.x = event.clientX;
          pointer.y = event.clientY;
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
      pointer.inside = true;
      pointer.overCard = pointOverCard(pointer.x, pointer.y);

      updateTiltTarget();
      updateCursor(event);

      if (state === "happy") {
        if (pointer.overCard) cancelReset();
        else scheduleReset(RESET_LEAVE_MS);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType === "touch") {
        cancelReset();
        pointer.type = "touch";
        pointer.touching = true;
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.overCard = pointOverCard(pointer.x, pointer.y);
        pointer.inside = pointer.overCard;
        updateTiltTarget();
        if (state === "happy" && !pointer.overCard) scheduleReset(160);
        return;
      }

      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.inside = true;
      pointer.overCard = pointOverCard(pointer.x, pointer.y);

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

  window.addEventListener("pointerup", onTouchRelease, { passive: true });
  window.addEventListener("pointercancel", onTouchRelease, { passive: true });

  html.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "touch") return;

    pointer.inside = false;
    pointer.overCard = false;
    updateTiltTarget();
    hideCursor();
    petZone.classList.remove("is-hovering");

    if (state === "sad" || state === "petting") endPatTrack();
    if (state === "happy") scheduleReset(RESET_LEAVE_MS);
  });

  window.addEventListener("blur", () => {
    pointer.inside = false;
    pointer.touching = false;
    pointer.overCard = false;
    updateTiltTarget();
    hideCursor();
    petZone.classList.remove("is-hovering");

    if (state === "sad" || state === "petting") endPatTrack();
    if (state === "happy") scheduleReset(RESET_LEAVE_MS);
  });

  /* ------------------------------------------------------------------------
     Pet zone events
     ------------------------------------------------------------------------ */

  petZone.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch") return;
    if (state !== "sad" && state !== "petting") return;

    petZone.classList.add("is-hovering");
    startPatTrack(event);
    refreshGlow();
  });

  petZone.addEventListener("pointerdown", (event) => {
    if (state !== "sad" && state !== "petting") return;
    startPatTrack(event);
  });

  petZone.addEventListener("pointermove", onPetMove);

  petZone.addEventListener("pointerleave", () => {
    petZone.classList.remove("is-hovering");
    if (state === "happy" || state === "spinning") return;
    endPatTrack();
  });

  petZone.addEventListener("pointerup", (event) => {
    if (event.pointerType === "touch") endPatTrack();
  });

  petZone.addEventListener("pointercancel", () => {
    if (state !== "spinning") endPatTrack();
  });

  petZone.addEventListener("click", (event) => {
    if (state !== "sad" && state !== "petting") return;
    const viaKeyboard = event.detail === 0;
    triggerSpin(viaKeyboard ? "keyboard" : event.pointerType === "touch" ? "tap" : "click");
  });

  petZone.addEventListener("blur", () => {
    if (state === "happy" && keyboardMode) scheduleReset(180);
  });

  spinner.addEventListener("animationend", (event) => {
    if (event.animationName === "card-spin" && state === "spinning") finishSpin();
  });

  /* ------------------------------------------------------------------------
     Media query changes
     ------------------------------------------------------------------------ */

  function onMediaChange() {
    refreshHintTilt();
    refreshHintPet();

    if (!FINE.matches) {
      hideCursor();
      html.classList.remove("has-cursor");
    }
    if (REDUCED.matches) {
      pet.rockTarget = 0;
      pet.liftTarget = 0;
    }
    updateTiltTarget();
  }

  [FINE, COARSE, REDUCED].forEach((query) => {
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", onMediaChange);
    } else if (typeof query.addListener === "function") {
      query.addListener(onMediaChange);
    }
  });

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */

  function init() {
    pointer.type = FINE.matches ? "mouse" : "touch";
    computeLayout();

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(computeLayout);
      observer.observe(stage);
    }
    window.addEventListener("resize", computeLayout);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(computeLayout).catch(() => {});
    }

    refreshHintTilt();
    refreshHintPet();
    syncMoodUi("sad");
    refreshGlow();
    updateTiltTarget();

    lastFrame = performance.now();
    window.requestAnimationFrame((now) => {
      lastFrame = now;
      window.requestAnimationFrame(frame);
    });
  }

  init();
})();
