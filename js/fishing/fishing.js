// the fishing game as the retro computer sees it: loop, size and input
import { readStorage, writeStorage } from "../utils.js";
import { H, W, clamp } from "./art/canvas.js";
import { drawThumbnail } from "./art/thumbnail.js";
import { drawGame } from "./draw-game.js";
import { Game } from "./game.js";
import { pauseSound, resumeSound, setSoundEnabled, soundEnabled, stopAllSound, unlockSound } from "./sounds.js";

const BEST_KEY = "atulos-fishing-best";
// prettier-ignore
const KEYS = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right",
};

const best = () => Number(readStorage("localStorage", BEST_KEY)) || 0;

// onState gets the score and phase whenever they change
function create(canvas, { onState }) {
  const g = canvas.getContext("2d");
  const game = new Game({ best: best(), onBest: (score) => writeStorage("localStorage", BEST_KEY, score) });
  const listeners = new AbortController(); // removes every listener at once
  let view = null;
  let frame = 0;
  let lastTime = 0;
  let isPaused = false;
  let lastSummary = "";

  /* ---- loop ---- */

  function loop(time) {
    const seconds = lastTime ? (time - lastTime) / 1000 : 0;
    lastTime = time;
    game.update(clamp(seconds, 0, 0.05));
    reportState();
    draw();
    frame = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (frame || isPaused || document.hidden) return;
    lastTime = 0;
    frame = requestAnimationFrame(loop);
  }

  function stopLoop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function reportState() {
    const summary = game.summary;
    const text = JSON.stringify(summary);
    if (text === lastSummary) return;
    lastSummary = text;
    onState(summary);
  }

  /* ---- size ---- */

  // fills the window, keeps the 8:5 shape of the game
  function fit() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) {
      view = null;
      return;
    }
    const pixelRatio = Math.min(2, window.devicePixelRatio);
    const scale = Math.min(width / W, height / H);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    view = { width, height, pixelRatio, scale, left: (width - W * scale) / 2, top: (height - H * scale) / 2 };
    draw();
  }

  function draw() {
    if (view) drawGame(g, game, view);
  }

  /* ---- input ---- */

  function movePointer(event) {
    if (!view) return;
    const box = canvas.getBoundingClientRect();
    game.setPointer({
      x: (event.clientX - box.left - view.left) / view.scale,
      y: (event.clientY - box.top - view.top) / view.scale,
    });
  }

  function onPointerDown(event) {
    movePointer(event);
    canvas.focus({ preventScroll: true });
  }

  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const isDown = event.type === "keydown";
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === "m") {
      event.preventDefault();
      if (isDown && !event.repeat) setSoundEnabled(!soundEnabled());
    } else if (KEYS[key]) {
      event.preventDefault();
      game.keys[KEYS[key]] = isDown;
    }
  }

  function onTabChange() {
    if (document.hidden) {
      stopLoop();
      pauseSound();
    } else if (!isPaused) {
      startLoop();
      resumeSound();
    }
  }

  function listen(target, names, handler) {
    for (const name of names) target.addEventListener(name, handler, { signal: listeners.signal });
  }
  listen(canvas, ["pointermove"], movePointer);
  listen(canvas, ["pointerdown"], onPointerDown);
  listen(canvas, ["keydown", "keyup"], onKey);
  listen(canvas, ["blur"], () => (game.keys = {}));
  listen(document, ["visibilitychange"], onTabChange);

  const resizeObserver = new ResizeObserver(fit);
  resizeObserver.observe(canvas.parentNode);
  fit();
  startLoop();

  return {
    newGame() {
      unlockSound();
      game.start();
      canvas.focus({ preventScroll: true });
      reportState();
      draw();
    },
    pause() {
      isPaused = true;
      stopLoop();
      pauseSound();
    },
    resume() {
      isPaused = false;
      startLoop();
      resumeSound();
    },
    destroy() {
      stopLoop();
      stopAllSound();
      listeners.abort();
      resizeObserver.disconnect();
    },
  };
}

export const fishing = {
  id: "fishing",
  name: "Fishing",
  blurb: "Drop a worm through the ice and reel in what bites.",
  help: [
    "Move the mouse to lower the hook.",
    "Tuna 10, Grouper 30.",
    "Sharks and swordfish cut the line. Eels, jellyfish and trash cans end the game.",
    "Press M to mute or unmute.",
  ],
  reasons: {
    jelly: "A jellyfish zapped the line.",
    eel: "An eel got the hook.",
    trash: "You snagged a trash can.",
    worms: "Out of worms.",
  },
  best,
  drawThumbnail,
  create,
};
