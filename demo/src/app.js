import { createCharacterController } from "./character.js";
import { mapPointerToCharacter } from "./motion.js";

const character = document.querySelector("[data-character]");
const motionToggle = document.querySelector("[data-motion-toggle]");
const motionLabel = document.querySelector("[data-motion-label]");
const form = document.querySelector("[data-demo-form]");
const formStatus = document.querySelector("[data-form-status]");
let motionEnabled = true;

const captureParams = new URLSearchParams(window.location.search);
const captureFrame = Number.parseInt(captureParams.get("frame") ?? "0", 10);
const captureFrameCount = Math.max(1, Number.parseInt(captureParams.get("frames") ?? "32", 10));

function renderCaptureFrame() {
  document.documentElement.classList.add("is-capture");
  const phase = (captureFrame / captureFrameCount) * Math.PI * 2;
  const pointer = {
    x: 245 + Math.cos(phase) * 175,
    y: 305 + Math.sin(phase * 2) * 115,
    visible: true,
  };
  const motion = mapPointerToCharacter(pointer, { x: 250, y: 265 });
  const blinkPhase = captureFrame % 16;

  character.style.setProperty("--head-x", `${motion.headX}px`);
  character.style.setProperty("--head-y", `${motion.headY}px`);
  character.style.setProperty("--head-rotate", `${motion.headRotate}deg`);
  character.style.setProperty("--pupil-x", `${motion.pupilX}px`);
  character.style.setProperty("--pupil-y", `${motion.pupilY}px`);
  character.style.setProperty("--left-wing-rotate", `${2 - Math.sin(phase * 2) * 7}deg`);
  character.style.setProperty("--right-wing-rotate", `${-2 + Math.sin(phase * 2) * 7}deg`);
  character.classList.toggle("is-blinking", blinkPhase === 7 || blinkPhase === 8);

  const pointerMarker = document.createElement("div");
  pointerMarker.className = "capture-pointer";
  pointerMarker.style.left = `${pointer.x}px`;
  pointerMarker.style.top = `${pointer.y}px`;
  document.body.append(pointerMarker);

  const captureBadge = document.createElement("div");
  captureBadge.className = "capture-badge";
  captureBadge.textContent = blinkPhase === 7 || blinkPhase === 8
    ? "Layered blink"
    : "Pointer tracking";
  document.body.append(captureBadge);
}

const controller = captureParams.get("capture") === "1" ? null : createCharacterController(character, {
  onStateChange(state) {
    const labels = {
      active: "Following your pointer",
      paused: "Motion paused",
      reduced: "Reduced motion respected",
    };
    motionLabel.textContent = labels[state];
    motionToggle.textContent = state === "paused" ? "Resume character" : "Pause character";
    motionToggle.disabled = state === "reduced";
  },
});

if (captureParams.get("capture") === "1") renderCaptureFrame();

motionToggle.addEventListener("click", () => {
  motionEnabled = !motionEnabled;
  controller?.setEnabled(motionEnabled);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const submitButton = form.querySelector("button[type='submit']");
  submitButton.disabled = true;
  submitButton.textContent = "Checking…";
  formStatus.textContent = "";

  window.setTimeout(() => {
    submitButton.disabled = false;
    submitButton.textContent = "Enter the studio";
    formStatus.textContent = "Demo sign-in completed. The character never touched the form logic.";
    formStatus.focus();
  }, 650);
});

window.addEventListener("pagehide", () => controller?.destroy(), { once: true });
