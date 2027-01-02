// splash, zap, snap, score text
import { GAME_FONT, INK, TAU, clamp, ease, ellipse, fillAndOutline, seeded, setInk } from "./canvas.js";
import { drawWorm } from "./props.js";

/* ---- effects ---- */
export function drawSplash(g, x, y, p) {
  p = clamp(p, 0, 1);
  const al = p < 0.65 ? 1 : (1 - p) / 0.35;
  g.save();
  g.globalAlpha = al;
  // ring
  ellipse(g, x, y, 20 + ease(p) * 44, 5 + ease(p) * 9);
  g.strokeStyle = "rgba(255,255,255,0.85)";
  g.lineWidth = 3 * (1 - p) + 0.5;
  g.stroke();
  // jets
  const lift = Math.sin(Math.min(1, p * 1.5) * Math.PI);
  for (let i = 0; i < 5; i++) {
    const off = i - 2;
    const h = (44 - Math.abs(off) * 10) * lift;
    if (h < 3) continue;
    const ln = off * 0.32;
    const w = 7 - Math.abs(off) * 1.2;
    const bx = x + off * 11;
    const tx = bx + ln * h;
    const ty = y - h;
    g.beginPath();
    g.moveTo(bx - w, y);
    g.quadraticCurveTo(bx + ln * h * 0.4 - w * 0.4, y - h * 0.55, tx, ty);
    g.quadraticCurveTo(bx + ln * h * 0.4 + w * 0.4, y - h * 0.55, bx + w, y);
    g.closePath();
    fillAndOutline(g, "#d9f1fb", 2);
    g.beginPath();
    g.moveTo(bx - w * 0.4, y - 3);
    g.quadraticCurveTo(bx + ln * h * 0.4 - w * 0.2, y - h * 0.5, tx - ln * 3, ty + 6);
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 1.4;
    g.stroke();
    const r = 2.6 + (2 - Math.abs(off)) * 0.6;
    ellipse(g, tx + ln * 6, ty - 5 - (1 - lift) * 6, r, r * 1.1);
    fillAndOutline(g, "#d9f1fb", 1.6);
  }
  // foam
  for (let i = 0; i < 8; i++) {
    const r = (4.5 + seeded(i + 20) * 2.5) * (1 - p * 0.6);
    ellipse(g, x + (i - 3.5) * 8.5, y + 1 + Math.abs(i - 3.5) * 0.4, r, r * 0.8);
    fillAndOutline(g, "#ffffff", 1.6);
  }

  // droplets
  const tt = p * 0.9;

  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + (seeded(i + 1) - 0.5) * 2.2;
    const v = 140 + seeded(i + 2) * 120;
    const dx = Math.cos(a) * v * tt;
    const dy = Math.sin(a) * v * tt + 300 * tt * tt;
    const r = (2.4 + seeded(i + 3) * 2.6) * (1 - p * 0.5);
    if (y + dy > y + 4) continue;
    ellipse(g, x + dx, y + dy, r, r * 1.15);
    g.fillStyle = "#d9f1fb";
    g.fill();
    setInk(g, 1.6);
    g.stroke();
    g.fillStyle = "#ffffff";
    g.fillRect(x + dx - r * 0.4, y + dy - r * 0.5, r * 0.45, r * 0.45);
  }
  g.restore();
}

export function drawZap(g, x, y, p) {
  p = clamp(p, 0, 1);
  const al = p < 0.7 ? 1 : (1 - p) / 0.3;
  const seed = Math.floor(p * 14);
  g.save();
  g.globalAlpha = al;
  // flash
  const fr = 20 + ease(p) * 50;
  const gr = g.createRadialGradient(x, y, 0, x, y, fr);
  gr.addColorStop(0, "rgba(255,255,220,0.95)");
  gr.addColorStop(0.4, "rgba(255,230,90,0.55)");
  gr.addColorStop(1, "rgba(255,230,90,0)");
  g.fillStyle = gr;
  ellipse(g, x, y, fr, fr);
  g.fill();
  // bolts
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + seeded(seed + i) * 0.5;
    const r = 18 + ease(p) * 34 + seeded(seed * 3 + i) * 10;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6);
    for (let k = 1; k <= 3; k++) {
      const rr = 6 + ((r - 6) * k) / 3;
      const j = k < 3 ? (seeded(seed + i * 5 + k) - 0.5) * 0.7 : 0;
      g.lineTo(x + Math.cos(a + j) * rr, y + Math.sin(a + j) * rr);
    }
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.stroke();
    g.strokeStyle = "#ffe14d";
    g.lineWidth = 2.6;
    g.stroke();
  }
  // core
  ellipse(g, x, y, 7 * (1 - p * 0.5), 7 * (1 - p * 0.5));
  g.fillStyle = "#fffbe0";
  g.fill();
  setInk(g, 2);
  g.stroke();
  g.restore();
}

export function drawSnap(g, x, y, p) {
  p = clamp(p, 0, 1);
  const al = p < 0.6 ? 1 : (1 - p) / 0.4;
  const e = ease(p);
  g.save();
  g.globalAlpha = al;
  // burst star
  const sr = 10 + e * 22;
  g.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16 + p * 0.6;
    const r1 = i % 2 ? sr * 0.45 : sr;
    if (i === 0) g.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
    else g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
  }
  g.closePath();
  fillAndOutline(g, "#fff3c4", 2.2);
  // speed lines
  g.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + 0.2;
    const r1 = sr + 4 + e * 10;
    const r2 = r1 + 10 * (1 - p) + 4;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
    g.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2);
    setInk(g, 2.4);
    g.stroke();
  }
  // loose line ends
  g.lineWidth = 1.6;
  g.strokeStyle = "rgba(15,26,34,0.9)";
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1;
    const ex = x + s * (6 + e * 26);
    const ey = y + (i ? 1 : -1) * e * 18;
    g.beginPath();
    g.moveTo(x + s * 3, y + (i ? 6 : -6));
    g.bezierCurveTo(x + s * 12, ey - 10 * s, ex + s * 8, ey + 6, ex, ey);
    g.arc(ex - s * 3, ey, 3, i ? 0 : Math.PI, i ? Math.PI * 1.6 : Math.PI * 2.6, !!i);
    g.stroke();
  }
  g.restore();
}

export function drawPopText(g, text, x, y, p) {
  p = clamp(p, 0, 1);
  const al = p < 0.65 ? 1 : (1 - p) / 0.35;
  const sc = p < 0.15 ? 0.6 + (p / 0.15) * 0.6 : 1.2 - Math.min(1, (p - 0.15) / 0.15) * 0.2;
  g.save();
  g.globalAlpha = al;
  g.translate(x, y - ease(p) * 42);
  g.scale(sc, sc);
  g.font = `34px ${GAME_FONT}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.strokeText(text, 0, 0);
  g.fillStyle = "#ffe27a";
  g.fillText(text, 0, 0);
  g.restore();
}

export function drawWormIcon(g, x, y, s) {
  s = s || 1;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  drawWorm(
    g,
    [
      [-11, 3],
      [-6, -4],
      [-1, 3],
      [4, -4],
      [9, 1],
      [11, -2],
    ],
    4.4,
  );
  g.fillStyle = INK;
  g.fillRect(9.2, -3.6, 1.6, 1.6);
  g.restore();
}
