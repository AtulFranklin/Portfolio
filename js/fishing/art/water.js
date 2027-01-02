// water, seabed and everything that moves around it
import { H, HOLE, ICE_EDGE, ICE_Y, SHAFT_L, SHAFT_R, TAU, W, drawCached, ellipse, seeded } from "./canvas.js";
import { drawSky, iceFace, iceTop, icicles, shaft } from "./scenery.js";

/* ---- water ---- */
function drawWater(g) {
  const gr = g.createLinearGradient(0, ICE_Y, 0, H);
  gr.addColorStop(0, "#6fb3d6");
  gr.addColorStop(0.4, "#4a8fbf");
  gr.addColorStop(1, "#1f4e79");
  g.fillStyle = gr;
  g.fillRect(0, ICE_Y, W, H - ICE_Y);

  // shade under ice
  const sg = g.createLinearGradient(0, ICE_Y, 0, ICE_Y + 40);
  sg.addColorStop(0, "rgba(16,48,82,0.32)");
  sg.addColorStop(1, "rgba(16,48,82,0)");
  g.fillStyle = sg;
  g.fillRect(0, ICE_Y, W, 40);
  // glow under hole
  const hg = g.createRadialGradient(HOLE.x, ICE_Y, 4, HOLE.x, ICE_Y + 20, 110);
  hg.addColorStop(0, "rgba(220,244,255,0.5)");
  hg.addColorStop(1, "rgba(220,244,255,0)");
  g.fillStyle = hg;
  g.fillRect(HOLE.x - 120, ICE_Y, 240, 130);

  // seabed
  g.fillStyle = "#183f63";
  g.beginPath();
  g.moveTo(0, H);
  g.lineTo(0, 488);
  g.bezierCurveTo(120, 480, 220, 492, 340, 486);
  g.bezierCurveTo(460, 480, 560, 490, 680, 484);
  g.bezierCurveTo(740, 481, 780, 486, 800, 484);
  g.lineTo(800, H);
  g.closePath();
  g.fill();
  rock(g, 70, 490, 26, 14);
  rock(g, 96, 493, 14, 8);
  rock(g, 300, 491, 20, 11);
  rock(g, 640, 488, 30, 15);
  rock(g, 676, 492, 13, 7);
  g.fillStyle = "rgba(120,170,200,0.25)";
  for (let i = 0; i < 26; i++) {
    ellipse(g, seeded(i + 70) * W, 490 + seeded(i + 90) * 9, 2 + seeded(i) * 2, 1.2);
    g.fill();
  }
}

function rock(g, x, y, rx, ry) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, Math.PI, TAU);
  g.closePath();
  g.fillStyle = "#24527c";
  g.fill();
  g.strokeStyle = "rgba(20,32,43,0.55)";
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = "rgba(160,200,225,0.25)";
  g.beginPath();
  g.ellipse(x - rx * 0.3, y - ry * 0.6, rx * 0.35, ry * 0.18, -0.2, 0, TAU);
  g.fill();
}

function staticScene(g) {
  drawSky(g);
  iceTop(g);
  drawWater(g);
  shaft(g);
  iceFace(g, -4, SHAFT_L);
  iceFace(g, SHAFT_R, W + 4);
  icicles(g, 0, SHAFT_L);
  icicles(g, SHAFT_R, W);
}

/* ---- animated ambience ---- */
function weeds(g, t) {
  const xs = [36, 52, 210, 228, 410, 560, 590, 742, 760];
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i];
    const h = 34 + seeded(i + 20) * 34;
    const sw = Math.sin(t * 1.2 + i * 1.7) * 7;
    g.beginPath();
    g.moveTo(x - 4, 494);
    for (let k = 1; k <= 4; k++) {
      const y = 494 - (h * k) / 4;
      g.lineTo(x - 4 + (4 - k) + (sw * k * k) / 16 + Math.sin(k * 1.4 + i) * 3, y);
    }
    for (let k = 4; k >= 0; k--) {
      const y = 494 - (h * k) / 4;
      g.lineTo(x + 4 - k * 0.9 + (sw * k * k) / 16 + Math.sin(k * 1.4 + i) * 3, y);
    }
    g.closePath();
    g.fillStyle = i % 2 ? "#2e7466" : "#25645a";
    g.fill();
    g.strokeStyle = "rgba(20,32,43,0.5)";
    g.lineWidth = 1.8;
    g.lineJoin = "round";
    g.stroke();
  }
}

function rays(g, t) {
  const a = 0.09 + Math.sin(t * 0.7) * 0.035;
  g.save();
  g.fillStyle = `rgba(235,250,255,${a.toFixed(3)})`;
  g.beginPath();
  g.moveTo(HOLE.x - 30, ICE_Y);
  g.lineTo(HOLE.x + 30, ICE_Y);
  g.lineTo(HOLE.x + 120 + Math.sin(t * 0.5) * 14, H);
  g.lineTo(HOLE.x - 80 + Math.sin(t * 0.5) * 14, H);
  g.closePath();
  g.fill();
  for (let i = 0; i < 4; i++) {
    const x = [120, 270, 650, 740][i];
    const w = 18 + i * 4;
    const k = 0.045 + Math.sin(t * 0.9 + i * 2.1) * 0.025;
    g.fillStyle = `rgba(235,250,255,${Math.max(0, k).toFixed(3)})`;
    g.beginPath();
    g.moveTo(x, ICE_Y);
    g.lineTo(x + w, ICE_Y);
    g.lineTo(x + w + 70, H - 40);
    g.lineTo(x + 30, H - 40);
    g.closePath();
    g.fill();
  }
  g.restore();
}

function bubbles(g, t) {
  g.lineWidth = 1.3;
  for (let i = 0; i < 16; i++) {
    const sp = 16 + seeded(i + 3) * 22;
    const y = H - 12 - ((t * sp + seeded(i + 7) * 400) % 340);
    if (y < ICE_Y + 8) continue;
    const x = seeded(i) * W + Math.sin(t * 1.6 + i) * 4;
    const r = 1.4 + seeded(i + 11) * 2.4;
    ellipse(g, x, y, r, r);
    g.strokeStyle = "rgba(230,248,255,0.6)";
    g.stroke();
    g.fillStyle = "rgba(255,255,255,0.7)";
    g.fillRect(x - r * 0.45, y - r * 0.55, r * 0.4, r * 0.4);
  }
}

function snow(g, t) {
  g.fillStyle = "rgba(255,255,255,0.95)";
  for (let i = 0; i < 30; i++) {
    const x = (seeded(i) * W + t * (6 + seeded(i + 1) * 8) + Math.sin(t * 0.8 + i) * 8) % W;
    const y = ((seeded(i + 2) * 110 + t * (10 + seeded(i + 3) * 10)) % 112) - 4;
    const r = 1.1 + seeded(i + 4) * 1.4;
    ellipse(g, x, y, r, r);
    g.fill();
  }
}

export function drawBackground(g, t) {
  drawCached(g, "bg", 0, 0, W, H, staticScene);
  rays(g, t);
  weeds(g, t);
  bubbles(g, t);
  snow(g, t);
}

/* ---- surface overlay ---- */
function surfaceStatic(g) {
  iceFace(g, -4, SHAFT_L);
  iceFace(g, SHAFT_R, W + 4);
  icicles(g, 0, SHAFT_L);
  icicles(g, SHAFT_R, W);
}

export function drawSurface(g, t) {
  drawCached(g, "surf", 0, ICE_EDGE - 4, W, 44, surfaceStatic);
  // water in the hole
  g.save();
  ellipse(g, HOLE.x, HOLE.y, HOLE.rx - 1, HOLE.ry);
  g.fillStyle = "rgba(200,236,252,0.28)";
  g.fill();
  g.strokeStyle = "rgba(240,250,255,0.9)";
  g.lineWidth = 1.6;
  g.stroke();
  for (let k = 0; k < 2; k++) {
    const p = (t * 0.55 + k * 0.5) % 1;
    ellipse(g, HOLE.x, HOLE.y, (HOLE.rx - 4) * (0.25 + p * 0.75), HOLE.ry * (0.25 + p * 0.75));
    g.strokeStyle = `rgba(255,255,255,${(0.6 * (1 - p)).toFixed(3)})`;
    g.lineWidth = 1.2;
    g.stroke();
  }
  g.restore();
}
