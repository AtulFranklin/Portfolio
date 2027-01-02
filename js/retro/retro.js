// ATUL-OS, the retro computer in the why hire section
import { Fullscreen } from "./fullscreen.js";
import { Machine } from "./machine.js";

const CLOCK_INTERVAL = 10000;

export function setupRetro() {
  const root = document.querySelector(".rt-inline");
  // the copy is taken before the inline one is used
  const fullscreen = new Fullscreen(
    document.querySelector(".rt-dlg"),
    root.querySelector(".rt-monitor").cloneNode(true),
  );
  const inline = new Machine(root);

  document.querySelectorAll("[data-retro-open]").forEach((button) => {
    button.addEventListener("click", () => fullscreen.open());
  });
  pauseUnseenGame(inline);
  closeGamesOnPhones([inline, fullscreen]);

  updateClocks();
  setInterval(updateClocks, CLOCK_INTERVAL);
}

// the inline game waits while off screen or behind a popup
function pauseUnseenGame({ root, games }) {
  let onScreen = false;
  let covered = false;
  const update = () => games.setPaused(!onScreen || covered);

  new IntersectionObserver((entries) => {
    onScreen = entries.at(-1).isIntersecting;
    update();
  }).observe(root);
  window.addEventListener("modal", (event) => {
    covered = event.detail;
    update();
  });
}

// the games need a mouse, css hides them on phones
function closeGamesOnPhones(machines) {
  window.matchMedia("(max-width: 720px)").addEventListener("change", ({ matches }) => {
    if (matches) machines.forEach((machine) => machine.closeGames());
  });
}

function updateClocks() {
  const now = new Date();
  const day = now.toLocaleDateString("en-US", { weekday: "short" });
  const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const today = now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  setText(".rt-clock", `${day} ${time}`);
  setText(".rt-today", today);
}

function setText(selector, text) {
  document.querySelectorAll(selector).forEach((element) => {
    if (element.textContent !== text) element.textContent = text;
  });
}
