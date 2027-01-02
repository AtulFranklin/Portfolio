// numbers and math of the fishing game
import { H, ICE_Y, clamp } from "./art/canvas.js";

export const MAX_WORMS = 30;
export const POINTS = { tuna: 10, grouper: 30 };
export const TUNA_CHANCE = 0.9;

// highest and lowest point of the hook
export const HOOK_TOP = ICE_Y + 14;
export const HOOK_BOTTOM = H - 18;
export const HOOK_SIDE = 70;

// game units per second, [slowest, fastest]
export const SPEED = {
  tuna: [70, 105],
  grouper: [55, 80],
  eel: [90, 140],
  jelly: [45, 75],
  trash: [50, 85],
  shark: [240, 320],
  swordfish: [300, 380],
};
export const DRAG = { tuna: 1, grouper: 0.88 }; // hook speed with a fish on it

// how hazards bob up and down, [speed, height]
export const WOBBLE = { eel: [2.2, 10], jelly: [1.6, 14], trash: [0.9, 6], shark: [1.2, 3], swordfish: [1.7, 2] };

// cutters slice the line, the others end the game on touch
export const HAZARDS = ["jelly", "trash", "eel", "shark", "swordfish"];
export const isCutter = (kind) => kind === "shark" || kind === "swordfish";
export const isDrifter = (kind) => kind === "jelly" || kind === "trash";

// seconds before a hazard first shows up
export const FIRST_HAZARD = { jelly: [5, 6.5], trash: [6.5, 8], eel: [10, 12], shark: [15, 16.5], swordfish: [20, 22] };

export const random = (min, max) => min + Math.random() * (max - min);
export const mix = (from, to, amount) => from + (to - from) * amount;

// seconds until the next hazard of a kind, shorter as difficulty goes from 0 to 1
export function hazardGap(kind, difficulty) {
  if (kind === "shark") return mix(random(11, 16), random(7, 8.5), difficulty);
  if (kind === "swordfish") return mix(random(11, 16), random(6.5, 8.5), difficulty);
  const gaps = { jelly: [3.9, 5.4], trash: [5.3, 7.3], eel: [9, 12] };
  return random(...gaps[kind]) * (1 - 0.55 * difficulty);
}

/* ---- collision math ---- */

// distance from a point to a line segment
export function segmentDistance(x1, y1, x2, y2, px, py) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = dx * dx + dy * dy;
  const along = length ? clamp(((px - x1) * dx + (py - y1) * dy) / length, 0, 1) : 0;
  return Math.hypot(x1 + along * dx - px, y1 + along * dy - py);
}

export function inEllipse(px, py, { x, y, rx, ry }) {
  return ((px - x) / rx) ** 2 + ((py - y) / ry) ** 2 <= 1;
}

// scales the ellipse to a circle first
export function segmentHitsEllipse(x1, y1, x2, y2, { x, y, rx, ry }) {
  return segmentDistance((x1 - x) / rx, (y1 - y) / ry, (x2 - x) / rx, (y2 - y) / ry, 0, 0) <= 1;
}
