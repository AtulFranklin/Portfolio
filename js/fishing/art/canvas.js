// sizes, colors and canvas helpers for the fishing game

/* ---- layout, in game units ---- */
export const W = 800;
export const H = 500;
export const ICE_Y = 150; // water level
export const ICE_BACK = 104;
export const ICE_EDGE = 122;
export const HOLE = { x: 520, y: 150, rx: 36, ry: 9 };
export const SHAFT_L = HOLE.x - HOLE.rx;
export const SHAFT_R = HOLE.x + HOLE.rx;
export const ROD_TIP = { x: 520, y: 48 };
export const SIZE = {
  tuna: { w: 64, h: 30 },
  grouper: { w: 104, h: 52 },
  swordfish: { w: 150, h: 40 },
  shark: { w: 230, h: 84 },
  eel: { w: 160, h: 24 },
  jelly: { w: 56, h: 78 },
  trash: { w: 44, h: 56 },
};
// mouth distance from the middle of the fish
export const MOUTH = { tuna: 30, grouper: 50, swordfish: 46 };

/* ---- style ---- */
export const INK = "#14202b";
export const TAU = Math.PI * 2;
export const GAME_FONT = '"VT323", monospace';
const OUTLINE = 2.5;

/* ---- helpers ---- */
export function setInk(g, w) {
  g.strokeStyle = INK;
  g.lineWidth = w || OUTLINE;
  g.lineJoin = "round";
  g.lineCap = "round";
}

export function ellipse(g, x, y, rx, ry, rot) {
  g.beginPath();
  g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU);
}

export function fillAndOutline(g, fill, w) {
  g.fillStyle = fill;
  g.fill();
  setInk(g, w);
  g.stroke();
}

// random looking, but the same for the same n
export function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

export function ease(p) {
  return 1 - (1 - p) ** 3;
}

// line with an ink outline
export function drawLimb(g, pts, w, color) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.lineJoin = "round";
  g.lineCap = "round";
  g.strokeStyle = INK;
  g.lineWidth = w + OUTLINE * 2;
  g.stroke();
  g.strokeStyle = color;
  g.lineWidth = w;
  g.stroke();
}

/* ---- offscreen cache ---- */
// still parts are drawn once per zoom level, then copied
const CACHE_LIMIT = 30;
const cache = new Map();

function canvasScale(g) {
  const { a, b } = g.getTransform();
  const scale = Math.sqrt(a * a + b * b);
  return clamp(Math.ceil(scale * 4) / 4, 0.25, 4);
}

export function drawCached(g, name, x, y, w, h, draw) {
  const scale = canvasScale(g);
  const key = `${name}@${scale}`;
  if (!cache.has(key)) {
    if (cache.size > CACHE_LIMIT) cache.clear();
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const context = canvas.getContext("2d");
    context.scale(canvas.width / w, canvas.height / h);
    context.translate(-x, -y);
    draw(context);
    cache.set(key, canvas);
  }
  g.drawImage(cache.get(key), x, y, w, h);
}
