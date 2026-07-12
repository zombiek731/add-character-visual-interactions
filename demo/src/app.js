import { createCharacterController } from "./character.js";

const character = document.querySelector("[data-character]");
const motionToggle = document.querySelector("[data-motion-toggle]");
const motionLabel = document.querySelector("[data-motion-label]");
const form = document.querySelector("[data-demo-form]");
const formStatus = document.querySelector("[data-form-status]");
let motionEnabled = true;

const controller = createCharacterController(character, {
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

motionToggle.addEventListener("click", () => {
  motionEnabled = !motionEnabled;
  controller.setEnabled(motionEnabled);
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

window.addEventListener("pagehide", () => controller.destroy(), { once: true });
