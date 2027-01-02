// sizes and positions of the flying book, in px and degrees

const PAGE_RATIO = 0.7; // page width / height
const SMALLEST_BOOK = 14; // thickness

export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const between = (from, to, amount) => from + (to - from) * amount;
const toDegrees = (radians) => (radians * 180) / Math.PI;

// without the scrollbar
const viewWidth = () => document.documentElement.clientWidth;
const viewHeight = () => window.innerHeight;

/* ---- where the flight starts ---- */

// book lying in the pile
export function pileStart(button) {
  const box = button.getBoundingClientRect();
  const style = getComputedStyle(button);
  const matrix = new DOMMatrix(style.transform);
  return {
    button,
    x: box.left + box.width / 2,
    y: box.top + box.height / 2,
    length: button.offsetWidth,
    thickness: button.offsetHeight,
    tilt: toDegrees(Math.atan2(matrix.b, matrix.a)),
    faceDepth: parseFloat(style.getPropertyValue("--bk-d")),
  };
}

// no pile book, grows out of a list row or the middle of the screen
export function rectStart(rect) {
  const box = rect ?? { left: viewWidth() / 2, top: viewHeight() / 2, width: 0, height: 0 };
  return {
    x: box.left + box.width / 2,
    y: box.top + box.height / 2,
    width: box.width,
    height: box.height,
    length: 560,
    thickness: 56,
  };
}

/* ---- size of the open book ---- */

// same proportions as the book in the pile
function bookThickness(start, height) {
  return Math.max(SMALLEST_BOOK, Math.min(height * 0.16, (height * start.thickness) / start.length));
}

// shift: how far right the book moves so the spread ends up centred
export function readerSize(start) {
  const top = 70; // close pill
  const bottom = 78; // page controls
  const room = viewHeight() - top - bottom;
  const widest = Math.min(viewWidth() - 96, 1200) / 2;
  const fitting = Math.max(300, Math.min(viewHeight() * 0.84, room, widest / PAGE_RATIO));
  const height = Math.floor(fitting / 2) * 2;
  const width = Math.round(height * PAGE_RATIO);
  return {
    width,
    height,
    thickness: bookThickness(start, height),
    shift: width / 2,
    x: Math.round(viewWidth() / 2),
    y: Math.round(top + room / 2),
    zoom: height / 560,
  };
}

// phones, left page may hang off the screen
export function phoneSize(start) {
  const height = Math.max(200, Math.min(viewHeight() * 0.64, 560, (viewWidth() - 56) / PAGE_RATIO));
  const width = height * PAGE_RATIO;
  return { ...phonePlace(width), width, height, thickness: bookThickness(start, height), zoom: 1 };
}

export function phonePlace(width) {
  return {
    shift: clamp(viewWidth() / 2 - 16 - width / 2, 0, width / 2),
    x: viewWidth() / 2,
    y: viewHeight() / 2 + Math.min(18, viewHeight() * 0.02),
  };
}

/* ---- poses: start, lifted, turning, facing, opened ---- */

const upright = { tilt: 0, scale: 1, spinY: 0, spinX: 0, spinZ: 0 };

// lies on its back with the spine towards the screen
function pilePoses(start, size) {
  const scale = start.length / size.height;
  const depth = size.width * scale;
  // angle that shows as much of the top and end as the pile does
  const slant = toDegrees(Math.asin(Math.min(0.5, start.faceDepth / depth)));
  return {
    start: {
      x: start.x,
      y: start.y,
      z: -depth / 2,
      tilt: start.tilt,
      scale,
      spinY: -slant,
      spinX: 90 - slant,
      spinZ: -90,
    },
    lifted: {
      x: start.x - 16,
      y: start.y + 6,
      z: -depth / 2 + 40,
      tilt: start.tilt - 1.6,
      scale: scale * 1.03,
      spinY: -slant - 5,
      spinX: 90 - slant - 9,
      spinZ: -90,
    },
    rise: Math.min(70, viewHeight() * 0.08),
    turn: { spinY: -22, spinX: 38, spinZ: -38 },
  };
}

// small upright book over the clicked row
function rectPoses(start, size) {
  const rowScale = Math.max(start.width / size.width, start.height / size.height) * 0.9;
  const scale = start.width ? clamp(rowScale, 0.08, 0.3) : 0.22;
  return {
    start: { ...upright, x: start.x, y: start.y, z: -size.thickness / 2, tilt: -5, scale },
    lifted: {
      x: start.x,
      y: start.y - 8,
      z: 30 * size.zoom,
      tilt: -6,
      scale: scale * 1.12,
      spinY: -10,
      spinX: 8,
      spinZ: 0,
    },
    rise: Math.min(50, viewHeight() * 0.06),
    turn: { spinY: -20, spinX: 12, spinZ: 0 },
  };
}

export function flightPoses(start, size) {
  const { start: closed, lifted, rise, turn } = start.button ? pilePoses(start, size) : rectPoses(start, size);
  const facing = { ...upright, x: size.x, y: size.y, z: -size.thickness / 2 };
  const turning = {
    x: between(lifted.x, facing.x, 0.55),
    y: between(lifted.y, facing.y, 0.55) - rise,
    z: 140 * size.zoom,
    tilt: -3,
    scale: between(lifted.scale, 1, 0.6),
    ...turn,
  };
  return { start: closed, lifted, turning, facing, opened: { ...facing, x: size.x + size.shift } };
}

/* ---- css transforms ---- */

// same list for every pose, so the browser can interpolate it
export function bookTransform(pose, size) {
  return [
    `translate3d(${pose.x - size.width / 2}px, ${pose.y - size.height / 2}px, ${pose.z}px)`,
    `rotate(${pose.tilt}deg)`,
    `scale(${pose.scale})`,
    `rotateY(${pose.spinY}deg)`,
    `rotateX(${pose.spinX}deg)`,
    `rotateZ(${pose.spinZ}deg)`,
  ].join(" ");
}

// 0 is closed, -180 is flat open
export const coverTransform = (angle, size) => `translateZ(${size.thickness / 2}px) rotateY(${angle}deg)`;
