// small helpers shared by the other files

// text safe to put in HTML
export function esc(text) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, (char) => entities[char]);
}

export const isPhone = () => window.matchMedia("(max-width: 720px)").matches;
export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
export const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

// resolves when every web animation ended or was cancelled
export const finished = (animations) => Promise.allSettled(animations.map((animation) => animation.finished));

// stops page scroll behind a popup, other files listen to "modal"
export function setModalOpen(open) {
  document.body.classList.toggle("modal-open", open);
  window.dispatchEvent(new CustomEvent("modal", { detail: open }));
}

// storage throws in some private windows
export function readStorage(storage, key) {
  try {
    return window[storage].getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(storage, key, value) {
  try {
    window[storage].setItem(key, value);
  } catch {
    // nothing to do, the value is just not remembered
  }
}
