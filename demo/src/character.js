import { mapPointerToCharacter, neutralMotion, stepMotion } from "./motion.js";

const copyNeutral = () => ({ ...neutralMotion });

export function createCharacterController(root, { onStateChange } = {}) {
  if (!(root instanceof HTMLElement)) {
    throw new TypeError("A character root element is required.");
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0, y: 0, visible: false };
  const center = { x: 0, y: 0 };
  let current = copyNeutral();
  let manuallyEnabled = true;
  let animationFrame = 0;
  let blinkTimer = 0;
  let blinkEndTimer = 0;
  let lastFrame = performance.now();
  let destroyed = false;

  const isActive = () => manuallyEnabled && !reducedMotion.matches && !document.hidden;

  function announceState() {
    const state = reducedMotion.matches ? "reduced" : manuallyEnabled ? "active" : "paused";
    root.dataset.motionState = state;
    onStateChange?.(state);
  }

  function measure() {
    const rect = root.getBoundingClientRect();
    center.x = rect.left + rect.width / 2;
    center.y = rect.top + rect.height * 0.42;
  }

  function render(motion) {
    root.style.setProperty("--head-x", `${motion.headX.toFixed(3)}px`);
    root.style.setProperty("--head-y", `${motion.headY.toFixed(3)}px`);
    root.style.setProperty("--head-rotate", `${motion.headRotate.toFixed(3)}deg`);
    root.style.setProperty("--pupil-x", `${motion.pupilX.toFixed(3)}px`);
    root.style.setProperty("--pupil-y", `${motion.pupilY.toFixed(3)}px`);
  }

  function cancelBlink() {
    window.clearTimeout(blinkTimer);
    window.clearTimeout(blinkEndTimer);
    root.classList.remove("is-blinking");
  }

  function scheduleBlink() {
    cancelBlink();
    if (!isActive()) return;

    const delay = 2600 + Math.random() * 2800;
    blinkTimer = window.setTimeout(() => {
      root.classList.add("is-blinking");
      blinkEndTimer = window.setTimeout(() => {
        root.classList.remove("is-blinking");
        scheduleBlink();
      }, 150);
    }, delay);
  }

  function frame(now) {
    if (!isActive() || destroyed) {
      animationFrame = 0;
      return;
    }

    const target = mapPointerToCharacter(pointer, center);
    current = stepMotion(current, target, now - lastFrame);
    lastFrame = now;
    render(current);
    animationFrame = window.requestAnimationFrame(frame);
  }

  function start() {
    if (!isActive() || animationFrame || destroyed) return;
    measure();
    lastFrame = performance.now();
    animationFrame = window.requestAnimationFrame(frame);
    scheduleBlink();
  }

  function stop({ reset = true } = {}) {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    cancelBlink();
    if (reset) {
      pointer.visible = false;
      current = copyNeutral();
      render(current);
    }
  }

  function syncState() {
    announceState();
    if (isActive()) start();
    else stop();
  }

  function handlePointerMove(event) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.visible = true;
  }

  function handlePointerOut(event) {
    if (event.relatedTarget === null) pointer.visible = false;
  }

  function handleBlur() {
    pointer.visible = false;
  }

  function handleVisibility() {
    pointer.visible = false;
    syncState();
  }

  function setEnabled(enabled) {
    manuallyEnabled = Boolean(enabled);
    syncState();
  }

  const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
  resizeObserver?.observe(root);
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("pointerout", handlePointerOut, { passive: true });
  window.addEventListener("blur", handleBlur);
  window.addEventListener("resize", measure, { passive: true });
  window.addEventListener("scroll", measure, { passive: true });
  document.addEventListener("visibilitychange", handleVisibility);
  reducedMotion.addEventListener("change", syncState);

  announceState();
  start();

  return {
    setEnabled,
    destroy() {
      destroyed = true;
      stop();
      resizeObserver?.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerout", handlePointerOut);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
      document.removeEventListener("visibilitychange", handleVisibility);
      reducedMotion.removeEventListener("change", syncState);
    },
  };
}
