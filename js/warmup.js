// first scroll in a new browser froze while the gpu prepared each effect
// slides an invisible copy of the page through the screen behind the startup clock
import { nextFrame, wait } from "./utils.js";

const SCROLL_PAUSE = 200;
let lastScroll = -SCROLL_PAUSE;

// waits while the clock spins, the page scrolls or another tab is open
async function waitForQuiet() {
  const isSpinning = () => document.documentElement.classList.contains("spinning");
  const isScrolling = () => performance.now() - lastScroll < SCROLL_PAUSE;
  while (document.hidden || isSpinning() || isScrolling()) await wait(100);
}

function copyOfPage() {
  const copy = document.querySelector("main").cloneNode(true);
  copy.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
  copy.querySelectorAll(".reveal").forEach((element) => element.classList.add("in"));
  return copy;
}

export async function warmUp() {
  window.addEventListener("scroll", () => (lastScroll = performance.now()), { passive: true });
  const stage = document.createElement("div");
  stage.className = "warmup";
  stage.inert = true;
  const copy = copyOfPage();
  stage.append(copy);
  document.body.append(stage);

  const step = window.innerHeight / 3; // small steps, effects differ by where they land on screen
  for (let top = step; top < copy.offsetHeight; top += step) {
    await waitForQuiet();
    copy.style.translate = `0 ${-top}px`;
    // painted twice, sections fade in on the real page too
    stage.classList.add("is-bare");
    await nextFrame();
    stage.classList.remove("is-bare");
    await nextFrame();
  }
  stage.remove();
}
